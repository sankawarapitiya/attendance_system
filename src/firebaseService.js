const fs = require('fs');
const path = require('path');
const https = require('https');
const { GoogleAuth } = require('google-auth-library');
const { initializeApp, cert, getApps, deleteApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const {
  dbGet,
  dbRun,
  dbAll,
  getUnsyncedAttendance,
  markAttendanceCloudSynced,
  getUnsyncedEmployees,
  markEmployeesCloudSynced,
  getCloudSyncStats,
  getAttendanceByDateRange,
  insertAttendanceFromCloud,
  getSystemUsersByOrg,
  saveSystemUser,
  getShiftsByOrg,
  getHolidaysByOrg,
  upsertWorkingShiftFromCloud,
  upsertHolidayFromCloud,
  markShiftsCloudSynced,
  markHolidaysCloudSynced,
  getLeaveCategories,
  getLeaveCategoryById,
  saveLeaveCategory,
  deleteLeaveCategory,
  getLeaveTypesByCategory,
  saveLeaveType,
  deleteLeaveType,
  initializeEmployeeLeaveBalances,
  assignLeaveCategoryToEmployees,
  getEmployeeLeaveBalances,
  saveEmployeeLeaveBalance,
  getOrganizationLeaveBalances,
  upsertLeaveCategoryFromCloud,
  upsertLeaveBalancesFromCloud,
  markLeaveCategoriesCloudSynced,
  markEmployeeBalancesCloudSynced,
  upsertEmployeesFromCloud,
  upsertSystemUsersFromCloud,
  upsertLeaveRequestsFromCloud,
  getSettingsMap,
  upsertSettings,
  PARTITION_SETTING_KEYS,
  getPartitionSettingsMap,
  upsertPartitionSettings,
  getPartitionById,
  savePartition,
  getAllTerminals,
  getEmployeeGroups,
  getLeaveRequests,
  upsertTerminalFromCloud,
  upsertEmployeeGroupFromCloud,
  markSystemUsersCloudSynced,
  markEmployeeGroupsCloudSynced
} = require('./db');

const CREDENTIALS_DIR = path.join(process.cwd(), 'data', 'credentials');
const DEFAULT_KEY_PATH = path.join(CREDENTIALS_DIR, 'firebase-service-account.json');

/**
 * Converts a native JavaScript value to the Firestore REST API Value format.
 */
function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(val)) {
      return { timestampValue: val };
    }
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

/**
 * Converts a JavaScript object into a Firestore document fields map.
 */
function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

class FirebaseService {
  constructor() {
    this.app = null;
    this.firestore = null;
    this.keyData = null;
    this.authClient = null;
    this.httpsAgent = new https.Agent({ keepAlive: true, timeout: 30000 });
    this.isOnline = false;
    this.isSyncing = false;
    this.writesSavedCount = 0;
    this.stopRequested = false;
    this.pausedByUser = false;
    this.activeRestReq = null;
    this.quotaExceeded = false;
    this.quotaExceededUntil = null;
    this.lastError = null;
    this.lastSyncTime = null;
    this.initPromise = null;
    this.wsBroadcast = null;
    this.syncProgress = {
      isSyncing: false,
      state: 'IDLE', // 'IDLE', 'STARTING', 'SYNCING', 'COMPLETED', 'OFFLINE', 'QUOTA_EXHAUSTED', 'ERROR'
      uploadedCount: 0,
      totalPending: 0,
      percent: 0,
      message: 'Cloud sync engine idle',
      currentBatch: 0,
      totalBatches: 0,
      updatedAt: new Date().toISOString()
    };
  }

  setWsBroadcast(fn) {
    this.wsBroadcast = fn;
  }

  notify(type, payload) {
    if (this.wsBroadcast) {
      try {
        this.wsBroadcast({ type, data: payload });
      } catch (e) {}
    }
  }

  /**
   * Initializes the Firebase credentials and clients.
   */
  async init() {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        if (!fs.existsSync(CREDENTIALS_DIR)) {
          fs.mkdirSync(CREDENTIALS_DIR, { recursive: true });
        }

        if (fs.existsSync(DEFAULT_KEY_PATH)) {
          const raw = fs.readFileSync(DEFAULT_KEY_PATH, 'utf8');
          const parsed = JSON.parse(raw);
          await this._setupApp(parsed);
          console.log(`[FIREBASE] Initialized with project: ${parsed.project_id} (${parsed.client_email})`);
        } else {
          console.log('[FIREBASE] No service account key found at:', DEFAULT_KEY_PATH);
        }
      } catch (err) {
        console.warn('[FIREBASE] Initialization notice:', err.message);
        this.lastError = err.message;
        this.isOnline = false;
      }
    })();

    return this.initPromise;
  }

  /**
   * Internal helper to construct and initialize Firebase Admin & REST Auth clients.
   */
  async _setupApp(serviceAccount) {
    if (!serviceAccount || !serviceAccount.project_id || !serviceAccount.private_key) {
      throw new Error('Invalid service account key: missing project_id or private_key');
    }

    // Clean up any existing app instances
    const apps = getApps();
    for (const a of apps) {
      try { await deleteApp(a); } catch (e) {}
    }

    this.app = initializeApp({
      credential: cert(serviceAccount)
    }, 'speedface-firebase-app-' + Date.now());

    this.firestore = getFirestore(this.app);
    this.firestore.settings({ ignoreUndefinedProperties: true });

    this.authClient = new GoogleAuth({
      credentials: {
        client_email: serviceAccount.client_email,
        private_key: serviceAccount.private_key,
        project_id: serviceAccount.project_id
      },
      scopes: ['https://www.googleapis.com/auth/datastore']
    });

    this.keyData = {
      project_id: serviceAccount.project_id,
      client_email: serviceAccount.client_email,
      private_key_id: serviceAccount.private_key_id
    };

    // Non-blocking ping test
    this.testConnection().catch(() => {});

    // Start real-time Firestore leave requests listener for the currently active partition
    this.getOrganizationConfig().then(cfg => {
      this.startLeaveRequestsListener(cfg.orgId || 'DSOFFICE_LUNUGAMWEHERA');
    }).catch(() => {
      this.startLeaveRequestsListener();
    });
  }

  /**
   * Retrieves a cached or fresh OAuth2 access token for the Firestore REST API.
   */
  async _getAccessToken() {
    if (!this.authClient) {
      if (fs.existsSync(DEFAULT_KEY_PATH)) {
        const raw = fs.readFileSync(DEFAULT_KEY_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        this.authClient = new GoogleAuth({
          credentials: {
            client_email: parsed.client_email,
            private_key: parsed.private_key,
            project_id: parsed.project_id
          },
          scopes: ['https://www.googleapis.com/auth/datastore']
        });
      } else {
        throw new Error('No Firebase service account credentials found');
      }
    }
    const client = await this.authClient.getClient();
    const tokenRes = await client.getAccessToken();
    return tokenRes.token;
  }

  _isUserAbortError(err) {
    if (this.stopRequested) return true;
    if (!err) return false;
    if (err.code === 'SYNC_STOPPED') return true;
    const msg = String(err.message || '');
    return /aborted by user|stopped by user/i.test(msg);
  }

  /**
   * Performs an atomic multi-document commit using the official Firestore REST API.
   * This eliminates gRPC stream stalls on Windows and returns instant HTTP status codes.
   */
  async _commitRestWrites(writes) {
    if (!writes || writes.length === 0) return { success: true, count: 0 };
    if (this.stopRequested) {
      const abortErr = new Error('Cloud sync aborted by user');
      abortErr.code = 'SYNC_STOPPED';
      throw abortErr;
    }
    const token = await this._getAccessToken();
    if (this.stopRequested) {
      const abortErr = new Error('Cloud sync aborted by user');
      abortErr.code = 'SYNC_STOPPED';
      throw abortErr;
    }
    const projectId = this.keyData?.project_id;
    if (!projectId) throw new Error('Project ID missing');

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;
    const bodyStr = JSON.stringify({ writes });

    return new Promise((resolve, reject) => {
      const req = https.request(url, {
        method: 'POST',
        agent: this.httpsAgent,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyStr)
        },
        timeout: 15000
      }, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          this.activeRestReq = null;
          if (res.statusCode >= 200 && res.statusCode < 300) {
            this.quotaExceeded = false;
            this.quotaExceededUntil = null;
            return resolve({ success: true, statusCode: res.statusCode, raw });
          }

          let parsed = null;
          try { parsed = JSON.parse(raw); } catch (e) {}

          // Check for Quota Exceeded (RESOURCE_EXHAUSTED)
          if (res.statusCode === 429 || parsed?.error?.status === 'RESOURCE_EXHAUSTED') {
            this.quotaExceeded = true;
            // Set 15-minute quiet backoff window
            this.quotaExceededUntil = Date.now() + 60 * 1000;
            const quotaErr = new Error('Google Cloud Firestore daily write quota reached (Spark Free Plan limit: 20,000 writes/day). Local punches remain 100% safe in SQLite.');
            quotaErr.code = 'QUOTA_EXHAUSTED';
            quotaErr.statusCode = 429;
            return reject(quotaErr);
          }

          const err = new Error(parsed?.error?.message || `Firestore REST commit returned HTTP ${res.statusCode}`);
          err.statusCode = res.statusCode;
          return reject(err);
        });
      });

      this.activeRestReq = req;

      req.on('timeout', () => {
        this.activeRestReq = null;
        req.destroy(new Error('Firestore REST request timed out (15s)'));
      });

      req.on('error', (err) => {
        this.activeRestReq = null;
        reject(err);
      });

      req.write(bodyStr);
      req.end();
    });
  }

  /**
   * Tests connection to Firestore with a fast REST read ping.
   */
  async testConnection() {
    await this.init();
    if (!this.keyData) {
      throw new Error('Firebase is not initialized. Please upload a service account key.');
    }

    try {
      const start = Date.now();
      const token = await this._getAccessToken();
      const projectId = this.keyData.project_id;
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/_system_health/ping`;

      await new Promise((resolve, reject) => {
        const req = https.get(url, {
          agent: this.httpsAgent,
          headers: { 'Authorization': `Bearer ${token}` },
          timeout: 6000
        }, (res) => {
          let raw = '';
          res.on('data', chunk => raw += chunk);
          res.on('end', () => resolve({ statusCode: res.statusCode, raw }));
        });
        req.on('error', reject);
        req.on('timeout', () => req.destroy(new Error('Connection timeout (6s)')));
      });

      const latencyMs = Date.now() - start;
      this.isOnline = true;
      this.lastError = null;

      this.notify('FIREBASE_STATUS_UPDATE', {
        online: true,
        latencyMs,
        projectId: this.keyData.project_id,
        quotaExceeded: this.quotaExceeded
      });

      return {
        success: true,
        online: true,
        latencyMs,
        projectId: this.keyData.project_id,
        clientEmail: this.keyData.client_email,
        quotaExceeded: this.quotaExceeded
      };
    } catch (err) {
      this.isOnline = false;
      this.lastError = err.message;
      this.notify('FIREBASE_STATUS_UPDATE', { online: false, error: err.message });
      throw new Error(`Firestore connection test failed: ${err.message}`);
    }
  }

  /**
   * Saves a new service account JSON file and activates it.
   */
  async saveServiceAccountKey(keyInput) {
    let parsed;
    if (typeof keyInput === 'string') {
      try {
        parsed = JSON.parse(keyInput.trim());
      } catch (e) {
        throw new Error('Provided key is not valid JSON: ' + e.message);
      }
    } else if (typeof keyInput === 'object' && keyInput !== null) {
      parsed = keyInput;
    } else {
      throw new Error('Invalid key format. Expected JSON string or object.');
    }

    if (!parsed.project_id || !parsed.private_key || !parsed.client_email) {
      throw new Error('Incomplete Service Account key. Must include project_id, private_key, and client_email.');
    }

    if (!fs.existsSync(CREDENTIALS_DIR)) {
      fs.mkdirSync(CREDENTIALS_DIR, { recursive: true });
    }

    // Write file securely
    fs.writeFileSync(DEFAULT_KEY_PATH, JSON.stringify(parsed, null, 2), 'utf8');

    // Update settings
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_service_account_path', ?)`, [DEFAULT_KEY_PATH]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_project_id', ?)`, [parsed.project_id]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_client_email', ?)`, [parsed.client_email]);

    // Reset quota flag on new credentials
    this.quotaExceeded = false;
    this.quotaExceededUntil = null;

    // Re-initialize
    await this._setupApp(parsed);

    return {
      success: true,
      projectId: parsed.project_id,
      clientEmail: parsed.client_email
    };
  }

  /**
   * Generates a clean, alphanumeric, Firestore-compliant organization partition ID.
   */
  slugifyOrganization(name) {
    if (!name) return 'ORG_DEFAULT';
    const slug = String(name)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return slug || 'ORG_DEFAULT';
  }

  /**
   * Automatically pairs the local system with Google Cloud Firestore under the organization partition.
   * Auto-derives the partition ID from the Display Name if not explicitly provided.
   * Registers organization metadata in Firestore (organizations/{orgId}) and syncs employees.
   */
  async pairOrganization(params = {}) {
    await this.init();

    const current = await this.getOrganizationConfig();
    let orgName = (params.orgName !== undefined ? params.orgName : current.orgName).trim();
    if (!orgName) orgName = current.orgName || 'General Organization';

    let orgId = (params.orgId !== undefined && params.orgId.trim())
      ? params.orgId.trim().toUpperCase()
      : this.slugifyOrganization(orgName);

    // If active cryptographic license is installed, partition code is locked to the active license
    try {
      const { getStoredLicenseStatus } = require('./licenseService');
      const lic = await getStoredLicenseStatus();
      if (lic && lic.valid && lic.payload?.orgId && lic.payload.orgId !== '*' && lic.payload.orgId !== 'ALL') {
        const hasMultiOrg = Array.isArray(lic.payload?.features) && lic.payload.features.includes('multi_organization_partitioning');
        if (!hasMultiOrg) {
          orgId = String(lic.payload.orgId).trim().toUpperCase();
        }
        if (lic.payload.orgName && !params.orgName) {
          orgName = String(lic.payload.orgName).trim();
        }
      }
    } catch (e) {}

    // Save active partition pointers to SQLite settings and org-scoped settings to partition_settings
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_org_id', ?)`, [orgId]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_org_name', ?)`, [orgName]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('org_name', ?)`, [orgName]);

    // Ensure cloud sync and autoSync are enabled for Option 1
    const enabled = params.enabled !== undefined ? Boolean(params.enabled) : true;
    const autoSync = params.autoSync !== undefined ? Boolean(params.autoSync) : true;
    const intervalSeconds = params.intervalSeconds ? Math.max(15, parseInt(params.intervalSeconds, 10) || 60) : (current.intervalSeconds || 60);

    // Adjustable Attendance Cloud Sync Date Range (partition-scoped)
    const rawRangeMode = String(
      params.syncRangeMode !== undefined ? params.syncRangeMode : (current.syncRangeMode || 'rolling')
    ).trim().toLowerCase();
    const syncRangeMode = ['latest', 'rolling', 'custom', 'all'].includes(rawRangeMode) ? rawRangeMode : 'rolling';
    const rawDaysBack = params.syncDaysBack !== undefined ? parseInt(params.syncDaysBack, 10) : (current.syncDaysBack || 7);
    const syncDaysBack = Math.min(365, Math.max(1, isNaN(rawDaysBack) ? 7 : rawDaysBack));
    const syncStartDate = params.syncStartDate !== undefined
      ? String(params.syncStartDate || '').trim().slice(0, 10)
      : (current.syncStartDate || '');
    const syncEndDate = params.syncEndDate !== undefined
      ? String(params.syncEndDate || '').trim().slice(0, 10)
      : (current.syncEndDate || '');
    const syncLatestOnTime = params.syncLatestOnTime !== undefined
      ? Boolean(params.syncLatestOnTime)
      : (current.syncLatestOnTime !== undefined ? current.syncLatestOnTime : true);

    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_enabled', ?)`, [enabled ? '1' : '0']);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_auto_sync', ?)`, [autoSync ? '1' : '0']);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_interval', ?)`, [String(intervalSeconds)]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_range_mode', ?)`, [syncRangeMode]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_days_back', ?)`, [String(syncDaysBack)]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_start_date', ?)`, [syncStartDate]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_end_date', ?)`, [syncEndDate]);
    await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_sync_latest_on_time', ?)`, [syncLatestOnTime ? '1' : '0']);

    await upsertPartitionSettings(orgId, {
      firestore_org_name: orgName,
      org_name: orgName,
      firestore_enabled: enabled ? '1' : '0',
      firestore_auto_sync: autoSync ? '1' : '0',
      firestore_sync_interval: String(intervalSeconds),
      firestore_sync_range_mode: syncRangeMode,
      firestore_sync_days_back: String(syncDaysBack),
      firestore_sync_start_date: syncStartDate,
      firestore_sync_end_date: syncEndDate,
      firestore_sync_latest_on_time: syncLatestOnTime ? '1' : '0'
    });
    await savePartition({ org_id: orgId, org_name: orgName }).catch(() => {});

    const nowIso = new Date().toISOString();
    const stats = await getCloudSyncStats(orgId);
    let cloudPaired = false;
    let cloudError = null;

    // If Firebase credentials exist, automatically pair with Firestore cloud partition
    if (this.keyData?.project_id) {
      try {
        const projectId = this.keyData.project_id;
        const orgPayload = {
          organizationId: orgId,
          organizationName: orgName,
          status: 'ACTIVE',
          systemVersion: 'SpeedFace-V5L v5.0',
          pairedAt: nowIso,
          lastSeenAt: nowIso,
          updatedAt: nowIso,
          totalEmployees: stats.total_employees || 0,
          totalAttendance: stats.total_attendance || 0,
          deviceIp: '192.168.10.15'
        };

        const write = [{
          update: {
            name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}`,
            fields: toFirestoreFields(orgPayload)
          }
        }];

        await this._commitRestWrites(write);
        cloudPaired = true;
        this.isOnline = true;
        console.log(`[FIREBASE] Automatically paired with Cloud Organization: "${orgName}" (Partition: organizations/${orgId})`);

        // Never auto-push other partitions' employees on pairing; only sync this partition's own employees if explicitly requested
        if (params.uploadExistingEmployees === true) {
          this.syncEmployees({ orgId, orgName, forceAll: true }).catch(() => {});
        }

      } catch (err) {
        if (err.code === 'QUOTA_EXHAUSTED' || err.statusCode === 429) {
          this.quotaExceeded = true;
          cloudPaired = true; // Staged locally, ready to stream when daily quota lifts
          cloudError = 'Daily Firestore write quota reached (Spark Free Plan). Local configuration paired; cloud upload will resume when quota resets.';
        } else {
          cloudError = err.message;
        }
      }
    }

    const updatedStatus = await this.getStatus();
    this.notify('FIREBASE_STATUS_UPDATE', updatedStatus);

    return {
      success: true,
      paired: cloudPaired,
      orgId,
      orgName,
      cloudError,
      message: cloudPaired
        ? `Successfully paired with Cloud Organization: "${orgName}" (Partition: organizations/${orgId})`
        : `Organization configured as "${orgName}" (${orgId}). Staged locally for cloud sync.`,
      status: updatedStatus
    };
  }

  /**
   * Read-only lookup of organization display name & metadata from Firestore (performs 0 writes).
   */
  async fetchOrganizationMetadataFromCloud(orgId) {
    await this.init();
    if (!this.firestore || !orgId || orgId === 'ALL') return null;
    const cleanOrg = String(orgId).trim().toUpperCase();
    try {
      const [orgSnap, cfgSnap] = await Promise.all([
        this.firestore.doc(`organizations/${cleanOrg}`).get().catch(() => null),
        this.firestore.doc(`organizations/${cleanOrg}/settings/system_config`).get().catch(() => null)
      ]);
      const orgData = (orgSnap && orgSnap.exists) ? orgSnap.data() : null;
      const cfgData = (cfgSnap && cfgSnap.exists) ? cfgSnap.data() : null;
      const orgName = (cfgData && (cfgData.org_name || cfgData.firestore_org_name)) ||
                      (orgData && (orgData.organizationName || orgData.orgName)) ||
                      null;
      return {
        exists: Boolean(orgData || cfgData),
        orgId: cleanOrg,
        orgName: orgName ? String(orgName).trim() : null,
        orgData,
        cfgData
      };
    } catch (err) {
      console.warn(`[FIREBASE] Read-only metadata fetch warning for ${cleanOrg}:`, err.message);
      return null;
    }
  }

  /**
   * Resolves configured Organization details from partition_settings / organization_partitions / settings.
   */
  async getOrganizationConfig(requestedOrgId = null) {
    const orgIdRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const enabledRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_enabled'`);
    const autoSyncRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_auto_sync'`);
    const intervalRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_interval'`);
    const rangeModeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_range_mode'`);
    const daysBackRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_days_back'`);
    const startDateRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_start_date'`);
    const endDateRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_end_date'`);
    const latestOnTimeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_sync_latest_on_time'`);

    let orgId = (requestedOrgId && requestedOrgId !== 'ALL' && requestedOrgId !== 'all')
      ? String(requestedOrgId).trim().toUpperCase()
      : (orgIdRow && orgIdRow.value ? orgIdRow.value.trim() : '').toUpperCase();
    if (!orgId) {
      orgId = 'DSOFFICE_LUNUGAMWEHERA';
    }

    const partSettings = await getPartitionSettingsMap(orgId, [
      'firestore_org_name', 'org_name', 'firestore_enabled', 'firestore_auto_sync', 'firestore_sync_interval',
      'firestore_sync_range_mode', 'firestore_sync_days_back', 'firestore_sync_start_date', 'firestore_sync_end_date',
      'firestore_sync_latest_on_time'
    ]).catch(() => ({}));
    const partRow = await getPartitionById(orgId).catch(() => null);

    const orgName = partSettings.firestore_org_name ||
                    partSettings.org_name ||
                    (partRow && partRow.org_name) ||
                    orgId.replace(/_/g, ' ');

    const enabledVal = partSettings.firestore_enabled !== undefined ? partSettings.firestore_enabled : (enabledRow ? enabledRow.value : '1');
    const autoSyncVal = partSettings.firestore_auto_sync !== undefined ? partSettings.firestore_auto_sync : (autoSyncRow ? autoSyncRow.value : '1');
    const intervalVal = partSettings.firestore_sync_interval !== undefined ? partSettings.firestore_sync_interval : (intervalRow ? intervalRow.value : '60');
    const rangeModeVal = partSettings.firestore_sync_range_mode !== undefined ? partSettings.firestore_sync_range_mode : (rangeModeRow ? rangeModeRow.value : 'rolling');
    const daysBackVal = partSettings.firestore_sync_days_back !== undefined ? partSettings.firestore_sync_days_back : (daysBackRow ? daysBackRow.value : '7');
    const startDateVal = partSettings.firestore_sync_start_date !== undefined ? partSettings.firestore_sync_start_date : (startDateRow ? startDateRow.value : '');
    const endDateVal = partSettings.firestore_sync_end_date !== undefined ? partSettings.firestore_sync_end_date : (endDateRow ? endDateRow.value : '');
    const latestOnTimeVal = partSettings.firestore_sync_latest_on_time !== undefined ? partSettings.firestore_sync_latest_on_time : (latestOnTimeRow ? latestOnTimeRow.value : '1');

    const enabled = enabledVal !== '0';
    const autoSync = autoSyncVal !== '0';
    const intervalSeconds = parseInt(intervalVal, 10);
    const syncRangeMode = ['latest', 'rolling', 'custom', 'all'].includes(String(rangeModeVal).trim().toLowerCase())
      ? String(rangeModeVal).trim().toLowerCase()
      : 'rolling';
    const parsedDaysBack = parseInt(daysBackVal, 10);
    const syncDaysBack = Math.min(365, Math.max(1, isNaN(parsedDaysBack) ? 7 : parsedDaysBack));
    const syncStartDate = String(startDateVal || '').trim().slice(0, 10);
    const syncEndDate = String(endDateVal || '').trim().slice(0, 10);
    const syncLatestOnTime = latestOnTimeVal !== '0';

    return {
      orgId,
      orgName,
      enabled,
      autoSync,
      intervalSeconds: isNaN(intervalSeconds) ? 60 : Math.max(15, intervalSeconds),
      syncRangeMode,
      syncDaysBack,
      syncStartDate,
      syncEndDate,
      syncLatestOnTime
    };
  }

  _getLocalYmd(dateObj = new Date()) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /**
   * Resolves the effective attendance sync date range (local YYYY-MM-DD, timezone-safe).
   * Modes:
   *  - 'rolling': Last N days (startDate = today - (N-1) days, endDate = null so today's live punches always upload)
   *  - 'custom': Explicit startDate..endDate (endDate optional -> open through today)
   *  - 'all': Entire local attendance history (startDate = null, endDate = null)
   */
  resolveSyncDateRange(orgConfig = {}, overrides = {}) {
    const todayYmd = this._getLocalYmd(new Date());

    // Explicit caller date override (e.g. manual Two-Way Date Range sync)
    if (overrides && (overrides.startDate || overrides.endDate)) {
      let s = overrides.startDate ? String(overrides.startDate).trim().slice(0, 10) : null;
      let e = overrides.endDate ? String(overrides.endDate).trim().slice(0, 10) : null;
      if (s && e && s > e) {
        const tmp = s; s = e; e = tmp;
      }
      return {
        mode: 'custom',
        daysBack: null,
        startDate: s,
        endDate: e,
        effectiveEndDate: e || todayYmd,
        label: s && e ? `${s} → ${e}` : (s ? `From ${s}` : `Up to ${e}`)
      };
    }

    const rawMode = String(
      (overrides && overrides.syncRangeMode) || orgConfig.syncRangeMode || 'rolling'
    ).trim().toLowerCase();
    const mode = ['latest', 'rolling', 'custom', 'all'].includes(rawMode) ? rawMode : 'rolling';
    const syncLatestOnTime = (overrides && overrides.syncLatestOnTime !== undefined)
      ? Boolean(overrides.syncLatestOnTime)
      : (orgConfig.syncLatestOnTime !== undefined ? Boolean(orgConfig.syncLatestOnTime) : true);

    if (mode === 'latest') {
      return {
        mode: 'latest',
        daysBack: 1,
        startDate: todayYmd,
        endDate: null,
        includeToday: todayYmd,
        syncLatestOnTime: true,
        effectiveEndDate: todayYmd,
        label: `Latest Records On Time (${todayYmd} / Live)`
      };
    }

    if (mode === 'all') {
      return {
        mode: 'all',
        daysBack: null,
        startDate: null,
        endDate: null,
        includeToday: null,
        syncLatestOnTime,
        effectiveEndDate: todayYmd,
        label: 'All Historical Records'
      };
    }

    if (mode === 'custom') {
      const defaultStart = `${todayYmd.slice(0, 7)}-01`;
      let s = (orgConfig.syncStartDate && /^\d{4}-\d{2}-\d{2}$/.test(orgConfig.syncStartDate))
        ? orgConfig.syncStartDate
        : defaultStart;
      let e = (orgConfig.syncEndDate && /^\d{4}-\d{2}-\d{2}$/.test(orgConfig.syncEndDate))
        ? orgConfig.syncEndDate
        : null;
      if (s && e && s > e) {
        const tmp = s; s = e; e = tmp;
      }
      const includeToday = (syncLatestOnTime && e && e < todayYmd) ? todayYmd : null;
      return {
        mode: 'custom',
        daysBack: null,
        startDate: s,
        endDate: e,
        includeToday,
        syncLatestOnTime,
        effectiveEndDate: includeToday ? todayYmd : (e || todayYmd),
        label: e
          ? (includeToday ? `${s} → ${e} + Live Today` : `${s} → ${e}`)
          : `${s} → Today`
      };
    }

    // Default: 'rolling' window (Last N days)
    const rawDays = (overrides && overrides.daysBack !== undefined && overrides.daysBack !== null)
      ? parseInt(overrides.daysBack, 10)
      : parseInt(orgConfig.syncDaysBack, 10);
    const daysBack = Math.min(365, Math.max(1, isNaN(rawDays) ? 7 : rawDays));
    const startDt = new Date();
    startDt.setDate(startDt.getDate() - (daysBack - 1));
    const startDate = this._getLocalYmd(startDt);

    return {
      mode: 'rolling',
      daysBack,
      startDate,
      endDate: null,
      includeToday: syncLatestOnTime ? todayYmd : null,
      syncLatestOnTime,
      effectiveEndDate: todayYmd,
      label: daysBack === 1 ? `Latest Records On Time (${startDate})` : `Last ${daysBack} Days (${startDate} → Today)`
    };
  }

  _resetStaleSyncLockIfNeeded() {
    if (this.isSyncing && this.syncStartTime && (Date.now() - this.syncStartTime > 120000)) {
      console.warn('[FIREBASE] Detected stale sync lock (>120s); resetting isSyncing to IDLE.');
      this.isSyncing = false;
      this.syncProgress.isSyncing = false;
      this.syncProgress.state = 'IDLE';
    }
  }

  /**
   * Returns complete real-time status of Firebase Firestore connection & sync stats (scoped to requestedOrgId).
   */
  async getStatus(requestedOrgId = null) {
    this._resetStaleSyncLockIfNeeded();
    const orgConfig = await this.getOrganizationConfig(requestedOrgId);
    const statsOrg = (requestedOrgId === 'ALL' || requestedOrgId === 'all') ? null : orgConfig.orgId;
    const syncDateRange = this.resolveSyncDateRange(orgConfig);
    const stats = await getCloudSyncStats(statsOrg, syncDateRange);
    const isConfigured = fs.existsSync(DEFAULT_KEY_PATH) && !!this.keyData;

    return {
      configured: isConfigured,
      online: this.isOnline,
      quotaExceeded: this.quotaExceeded,
      quotaExceededUntil: this.quotaExceededUntil,
      option1Active: true,
      quotaResetEstimate: '12:30 PM local (07:00 UTC)',
      isSyncing: this.isSyncing,
      pausedByUser: Boolean(this.pausedByUser),
      syncProgress: this.syncProgress,
      projectId: this.keyData?.project_id || null,
      clientEmail: this.keyData?.client_email || null,
      orgId: orgConfig.orgId,
      orgName: orgConfig.orgName,
      enabled: orgConfig.enabled,
      autoSync: orgConfig.autoSync,
      intervalSeconds: orgConfig.intervalSeconds,
      syncRangeMode: orgConfig.syncRangeMode,
      syncDaysBack: orgConfig.syncDaysBack,
      syncStartDate: orgConfig.syncStartDate,
      syncEndDate: orgConfig.syncEndDate,
      syncLatestOnTime: orgConfig.syncLatestOnTime,
      syncDateRange,
      stats: {
        totalAttendance: stats.total_attendance || 0,
        syncedAttendance: stats.synced_attendance || 0,
        pendingAttendance: stats.pending_attendance || 0,
        inRangeTotal: stats.in_range_total || 0,
        outOfRangePending: stats.out_of_range_pending || 0,
        writesSaved: this.writesSavedCount || 0,
        lastCloudSyncedAt: stats.last_cloud_synced_at || this.lastSyncTime || null,
        totalEmployees: stats.total_employees || 0,
        syncedEmployees: stats.synced_employees || 0
      },
      lastError: this.lastError
    };
  }

  /**
   * Helper to format punch times for safe deterministic document IDs.
   * e.g. "2026-09-15 08:30:00" -> "20260915_083000"
   */
  _formatPunchKey(punchTimeStr) {
    if (!punchTimeStr) return '0';
    return String(punchTimeStr).replace(/[^0-9]/g, '_');
  }

  /**
   * Uploads un-synced attendance punch records from local SQLite to Firestore via REST API.
   * OFFLINE-FIRST: If connection fails or quota is full, records remain untouched in SQLite with synced_to_cloud = 0.
   */
  async syncPendingAttendance(options = {}) {
    this._resetStaleSyncLockIfNeeded();
    if (options.force) {
      this.pausedByUser = false;
      this.stopRequested = false;
    } else if (this.pausedByUser) {
      return {
        success: false,
        paused: true,
        stopped: true,
        message: 'Cloud upload is paused by user',
        syncProgress: this.syncProgress
      };
    }
    if (this.isSyncing) {
      if (!this.stopRequested && !this.pausedByUser) {
        this._pendingUploadRequested = true;
      }
      return { success: false, inProgress: true, message: 'Sync already in progress (queued for next tick)', syncProgress: this.syncProgress };
    }

    await this.init();

    if (!this.keyData) {
      return { success: false, offline: true, error: 'Firebase is not configured' };
    }

    const orgConfig = await this.getOrganizationConfig(options.orgId);
    if (!orgConfig.enabled && !options.force) {
      return { success: false, message: 'Cloud sync is disabled in settings' };
    }

    // Check if within quota cooldown
    const inQuotaCooldown = Boolean(this.quotaExceeded && this.quotaExceededUntil && Date.now() < this.quotaExceededUntil && !options.force);

    const orgId = (options.orgId || orgConfig.orgId || 'ORG_DEFAULT').trim().toUpperCase();
    const orgName = options.orgName || orgConfig.orgName || 'General Organization';
    const dateRange = this.resolveSyncDateRange(orgConfig, options);
    // 50 records per batch provides rapid ~400ms REST commits and smooth UI updates
    const batchSize = Math.min(100, Math.max(20, options.limit || 50));

    this.isSyncing = true;
    this.stopRequested = false;
    this.syncStartTime = Date.now();
    let totalUploaded = 0;
    let batchesProcessed = 0;

    const initialStats = await getCloudSyncStats(orgId, dateRange);
    const totalPendingCount = initialStats.pending_attendance || 0;
    const totalToUpload = options.limit ? Math.min(options.limit, totalPendingCount) : totalPendingCount;

    this.syncProgress = {
      isSyncing: true,
      state: 'SYNCING',
      direction: 'upload',
      action: 'UPLOADING',
      uploadedCount: 0,
      totalPending: totalPendingCount,
      percent: 0,
      dateRange,
      message: `Starting cloud upload to ${orgId} (${dateRange.label})...`,
      currentBatch: 0,
      totalBatches: Math.ceil(totalToUpload / batchSize) || 1,
      updatedAt: new Date().toISOString()
    };
    this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

    try {
      const projectId = this.keyData.project_id;

      while (true) {
        if (this.stopRequested) {
          console.log(`[FIREBASE] Cloud sync stop requested. Breaking batch loop.`);
          break;
        }

        // 1. Fetch pending records from local SQLite strictly inside configured date range
        const pending = await getUnsyncedAttendance(batchSize, orgId, dateRange);
        if (!pending || pending.length === 0) {
          break; // All pending records have been uploaded
        }

        if (this.stopRequested) {
          console.log(`[FIREBASE] Cloud sync stop requested. Breaking batch loop.`);
          break;
        }

        // 2. Prepare Firestore REST writes with Differential Pre-Check
        const writes = [];
        const syncedIds = [];
        const alreadySyncedIds = [];
        const nowIso = new Date().toISOString();

        // Build mapping of docId -> rec with strict partition ownership check
        const docIdToRec = {};
        for (const rec of pending) {
          const recOrg = String(rec.org_id || '').trim().toUpperCase();
          if (!recOrg || recOrg !== orgId) {
            // Strict tenant safety: never upload a record belonging to a different partition
            continue;
          }
          const rawUserId = String(rec.user_id || '').trim();
          const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F-\x9F\/]/g, '_').trim() || 'USER';
          const punchKey = this._formatPunchKey(rec.punch_time);
          const docId = `${recOrg}_${cleanUserId}_${punchKey}`;
          docIdToRec[docId] = { rec, recOrg };
        }
        if (Object.keys(docIdToRec).length === 0) {
          break;
        }

        // Differential Pre-Check: Check which document IDs already exist in Firestore
        const cloudExistingDocIds = new Set();
        if (this.firestore) {
          try {
            const docRefs = Object.entries(docIdToRec).map(([id, item]) => this.firestore.doc(`organizations/${item.recOrg}/attendance/${id}`));
            const docSnapshots = await this.firestore.getAll(...docRefs, { fieldMask: ['id'] });
            docSnapshots.forEach(snap => {
              if (snap.exists) cloudExistingDocIds.add(snap.id);
            });
          } catch (checkErr) {
            console.warn('[FIREBASE] Differential pre-check warning (falling back to direct write):', checkErr.message);
          }
        }

        if (this.stopRequested) {
          console.log(`[FIREBASE] Cloud sync stop requested after pre-check. Breaking batch loop.`);
          break;
        }

        for (const [docId, item] of Object.entries(docIdToRec)) {
          const { rec, recOrg } = item;
          if (cloudExistingDocIds.has(docId)) {
            // Document already exists in Firestore! Skip write!
            alreadySyncedIds.push(rec.id);
            this.writesSavedCount = (this.writesSavedCount || 0) + 1;
            continue;
          }

          // Document does not exist in cloud, prepare write
          const rawUserId = String(rec.user_id || '').trim();
          const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F-\x9F\/]/g, '_').trim() || 'USER';
          const punchEpoch = Date.parse(rec.punch_time) || Date.now();
          const punchIso = new Date(punchEpoch).toISOString();
          const punchDate = rec.punch_time ? String(rec.punch_time).slice(0, 10) : punchIso.slice(0, 10);

          const payload = {
            id: docId,
            organizationId: recOrg,
            organizationName: recOrg === orgId ? orgName : recOrg.replace(/_/g, ' '),
            userId: cleanUserId,
            rawUserId: rawUserId,
            employeeName: rec.employee_name || '',
            department: rec.department || 'General',
            role: rec.role || 'Staff',
            serviceId: rec.employee_service_id || '',
            cardNo: rec.card_no || '',
            punchTime: rec.punch_time,
            punchIso,
            punchEpoch,
            punchDate,
            verifyMode: rec.verify_mode !== undefined ? rec.verify_mode : 15,
            verifyName: rec.verify_name || 'Biometric',
            punchState: rec.punch_state !== undefined ? rec.punch_state : 0,
            punchStateName: rec.punch_state_name || 'Punch',
            workCode: rec.work_code || 0,
            temperature: rec.temperature !== null ? rec.temperature : null,
            maskStatus: rec.mask_status !== null ? rec.mask_status : null,
            deviceIp: rec.device_ip || '192.168.10.15',
            deviceSn: rec.device_sn || '',
            source: rec.source || 'DIRECT_SYNC',
            syncedAt: nowIso
          };

          writes.push({
            update: {
              name: `projects/${projectId}/databases/(default)/documents/organizations/${recOrg}/attendance/${docId}`,
              fields: toFirestoreFields(payload)
            }
          });
          syncedIds.push(rec.id);
        }

        // 3. Mark pre-existing records as synced locally immediately (0 cloud writes consumed)
        if (alreadySyncedIds.length > 0) {
          await markAttendanceCloudSynced(alreadySyncedIds);
          totalUploaded += alreadySyncedIds.length;
          console.log(`[FIREBASE] Saved ${alreadySyncedIds.length} cloud writes (already backed up in cloud).`);
        }

        // 4. Commit truly new batch writes to Firestore REST API
        if (writes.length > 0) {
          if (this.stopRequested) {
            console.log(`[FIREBASE] Cloud sync stop requested before commit. Breaking batch loop.`);
            break;
          }
          if (inQuotaCooldown) {
            console.log(`[FIREBASE] Daily write quota in cooldown; ${writes.length} new punch(es) safely queued in local SQLite.`);
            break;
          }
          await this._commitRestWrites(writes);
          await markAttendanceCloudSynced(syncedIds);
          totalUploaded += syncedIds.length;
        }
        batchesProcessed++;

        if (this.stopRequested) {
          console.log(`[FIREBASE] Cloud sync stop requested after batch. Breaking batch loop.`);
          break;
        }

        const percent = totalToUpload > 0 ? Math.min(100, Math.round((totalUploaded / totalToUpload) * 100)) : 100;
        this.syncProgress = {
          isSyncing: true,
          state: 'SYNCING',
          direction: 'upload',
          action: 'UPLOADING',
          uploadedCount: totalUploaded,
          totalPending: Math.max(0, totalPendingCount - totalUploaded),
          percent,
          message: `Uploaded ${totalUploaded} of ${totalToUpload} punches (${percent}%)...`,
          currentBatch: batchesProcessed,
          totalBatches: Math.ceil(totalToUpload / batchSize) || 1,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        // If batch was smaller than requested or per-call limit reached, break
        if (pending.length < batchSize || (options.limit && totalUploaded >= options.limit)) {
          break;
        }
      }

      // Check if user requested stop during loop
      if (this.stopRequested) {
        this.isSyncing = false;
        const currentStats = await getCloudSyncStats(orgId, dateRange);
        const pendingLeft = currentStats.pending_attendance || 0;
        this.syncProgress = {
          isSyncing: false,
          state: 'STOPPED',
          pausedByUser: this.pausedByUser,
          uploadedCount: totalUploaded,
          totalPending: pendingLeft,
          percent: totalToUpload > 0 ? Math.round((totalUploaded / totalToUpload) * 100) : 0,
          message: `Cloud sync stopped by user (${totalUploaded} uploaded, ${pendingLeft} queued in local SQLite).`,
          currentBatch: batchesProcessed,
          totalBatches: Math.ceil(totalToUpload / batchSize) || 1,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        if (totalUploaded > 0) {
          await dbRun(`
            INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
            VALUES ('CLOUD_SYNC', 'STOPPED', ?, ?, ?)
          `, [totalUploaded, totalToUpload, `Cloud sync stopped by user after uploading ${totalUploaded} punches. Local records safe.`]);
        }

        return {
          success: true,
          stopped: true,
          uploadedCount: totalUploaded,
          batchesProcessed,
          remainingPending: pendingLeft,
          orgId,
          syncProgress: this.syncProgress
        };
      }

      // 5. Update Organization Document metadata once at end of sync run
      const nowIso = new Date().toISOString();
      try {
        const orgMetaWrite = [{
          update: {
            name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}`,
            fields: toFirestoreFields({
              organizationId: orgId,
              organizationName: orgName,
              lastSyncAt: nowIso,
              updatedAt: nowIso
            })
          }
        }];
        await this._commitRestWrites(orgMetaWrite).catch(() => {});
      } catch (e) {}

      this.isOnline = true;
      this.quotaExceeded = false;
      this.quotaExceededUntil = null;
      this.lastError = null;
      this.lastSyncTime = nowIso;

      this.syncProgress = {
        isSyncing: false,
        state: 'COMPLETED',
        direction: null,
        action: 'IN_SYNC',
        uploadedCount: totalUploaded,
        totalPending: Math.max(0, totalPendingCount - totalUploaded),
        percent: 100,
        message: `Cloud sync complete: ${totalUploaded} punches uploaded to Firestore!`,
        currentBatch: batchesProcessed,
        totalBatches: batchesProcessed,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      // Log success in sync_logs
      if (totalUploaded > 0) {
        await dbRun(`
          INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
          VALUES ('CLOUD_SYNC', 'SUCCESS', ?, ?, ?)
        `, [totalUploaded, totalUploaded, `Uploaded ${totalUploaded} attendance punches to Firestore for ${orgId}`]);
      }

      const remainingStats = await getCloudSyncStats(orgId, dateRange);

      return {
        success: true,
        uploadedCount: totalUploaded,
        batchesProcessed,
        remainingPending: remainingStats.pending_attendance || 0,
        outOfRangePending: remainingStats.out_of_range_pending || 0,
        dateRange,
        orgId,
        syncProgress: this.syncProgress
      };
    } catch (err) {
      if (this._isUserAbortError(err)) {
        this.isSyncing = false;
        const currentStats = await getCloudSyncStats(orgId, dateRange);
        const pendingLeft = currentStats.pending_attendance || 0;
        this.syncProgress = {
          isSyncing: false,
          state: 'STOPPED',
          pausedByUser: this.pausedByUser,
          uploadedCount: totalUploaded,
          totalPending: pendingLeft,
          percent: totalToUpload > 0 ? Math.round((totalUploaded / totalToUpload) * 100) : 0,
          message: `Cloud sync stopped by user (${totalUploaded} uploaded, ${pendingLeft} queued in local SQLite).`,
          currentBatch: batchesProcessed,
          totalBatches: Math.ceil(totalToUpload / batchSize) || 1,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        return {
          success: true,
          stopped: true,
          uploadedCount: totalUploaded,
          batchesProcessed,
          remainingPending: pendingLeft,
          orgId,
          syncProgress: this.syncProgress
        };
      }

      // Intelligently handle Google Cloud Firestore Daily Quota Exceeded (429 RESOURCE_EXHAUSTED)
      if (err.code === 'QUOTA_EXHAUSTED' || err.statusCode === 429) {
        this.quotaExceeded = true;
        this.quotaExceededUntil = Date.now() + 60 * 1000;
        this.isOnline = true;
        this.lastError = 'Google Cloud Firestore daily write quota reached (Spark Free Plan limit: 20,000 writes/day). Local punches remain 100% safe in SQLite.';

        console.warn(`[FIREBASE] ${this.lastError}`);

        this.syncProgress = {
          isSyncing: false,
          state: 'QUOTA_EXHAUSTED',
          uploadedCount: totalUploaded,
          totalPending: totalPendingCount - totalUploaded,
          percent: 0,
          message: this.lastError,
          currentBatch: batchesProcessed,
          totalBatches: 0,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        await dbRun(`
          INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
          VALUES ('CLOUD_SYNC', 'QUOTA_EXHAUSTED', 0, 0, ?)
        `, [this.lastError]);

        return {
          success: false,
          quotaExceeded: true,
          uploadedCount: totalUploaded,
          error: this.lastError,
          syncProgress: this.syncProgress
        };
      }

      // OFFLINE RESILIENCE: Catch error, leave records with synced_to_cloud = 0 in SQLite
      this.isOnline = false;
      this.lastError = err.message;
      console.warn(`[FIREBASE] Offline / Sync notice: ${err.message}. Local punches safely queued.`);

      this.syncProgress = {
        isSyncing: false,
        state: 'OFFLINE',
        uploadedCount: totalUploaded,
        totalPending: totalPendingCount - totalUploaded,
        percent: 0,
        message: `Cloud sync paused (${err.message}). Local punches safe.`,
        currentBatch: batchesProcessed,
        totalBatches: 0,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('CLOUD_SYNC', 'OFFLINE', 0, 0, ?)
      `, [`Cloud sync paused (system offline or connection error: ${err.message})`]);

      return {
        success: false,
        offline: true,
        uploadedCount: totalUploaded,
        error: err.message,
        syncProgress: this.syncProgress
      };
    } finally {
      const wasStopped = this.stopRequested || this.pausedByUser;
      this.isSyncing = false;
      this.stopRequested = false;
      if (wasStopped) {
        this._pendingUploadRequested = false;
      } else if (this._pendingUploadRequested) {
        this._pendingUploadRequested = false;
        setTimeout(() => this.syncPendingAttendance(options).catch(() => {}), 200);
      }
    }
  }

  /**
   * Two-Way Synchronization for Selected Date Range.
   * - Pulls attendance from Firestore: organizations/{orgId}/attendance where punchDate between startDate & endDate
   *   and inserts any missing punches into local SQLite (insertAttendanceFromCloud).
   * - Pushes local SQLite attendance for that date range up to Firestore.
   * - Supports directions: 'two_way' (default), 'upload', 'download'.
   */
  async twoWaySync(options = {}) {
    this._resetStaleSyncLockIfNeeded();
    if (this.isSyncing) {
      return { success: false, message: 'Sync already in progress', syncProgress: this.syncProgress };
    }

    await this.init();

    if (!this.keyData) {
      return { success: false, offline: true, error: 'Firebase credentials are not configured' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const orgName = options.orgName || orgConfig.orgName || 'General Organization';
    const direction = options.direction || 'two_way'; // 'two_way', 'upload', 'download'

    const today = new Date().toISOString().slice(0, 10);
    let startDate = (options.startDate || today).slice(0, 10);
    let endDate = (options.endDate || today).slice(0, 10);

    if (startDate > endDate) {
      const tmp = startDate;
      startDate = endDate;
      endDate = tmp;
    }

    this.pausedByUser = false;
    this.isSyncing = true;
    this.stopRequested = false;
    this.syncStartTime = Date.now();

    this.syncProgress = {
      isSyncing: true,
      state: 'SYNCING',
      direction: (direction === 'upload') ? 'upload' : 'download',
      action: (direction === 'upload') ? 'UPLOADING' : 'DOWNLOADING',
      startDate,
      endDate,
      downloaded: 0,
      newInserted: 0,
      uploaded: 0,
      percent: 5,
      message: `Starting ${direction === 'two_way' ? 'two-way' : direction} sync for ${startDate} to ${endDate}...`,
      updatedAt: new Date().toISOString()
    };
    this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

    let downloadedCount = 0;
    let newInsertedCount = 0;
    let totalUploaded = 0;
    const projectId = this.keyData.project_id;

    try {
      // -------------------------------------------------------------
      // PHASE 1: DOWNLOAD FROM FIRESTORE (if 'two_way' or 'download')
      // -------------------------------------------------------------
      if (direction === 'two_way' || direction === 'download') {
        this.syncProgress.direction = 'download';
        this.syncProgress.action = 'DOWNLOADING';
        this.syncProgress.message = `Querying Firestore partition (${orgId}) for ${startDate} to ${endDate}...`;
        this.syncProgress.percent = 15;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        const attCol = this.firestore.collection(`organizations/${orgId}/attendance`);
        const snapshot = await attCol
          .where('punchDate', '>=', startDate)
          .where('punchDate', '<=', endDate)
          .get();

        const cloudRecords = [];
        const cloudDocIds = new Set();
        snapshot.forEach(doc => {
          cloudDocIds.add(doc.id);
          const d = doc.data();
          cloudRecords.push({
            user_id: d.rawUserId || d.userId,
            punch_time: d.punchTime,
            verify_mode: d.verifyMode !== undefined ? d.verifyMode : 15,
            verify_name: d.verifyName || 'Biometric',
            punch_state: d.punchState !== undefined ? d.punchState : 0,
            punch_state_name: d.punchStateName || 'Punch',
            work_code: d.workCode || 0,
            temperature: d.temperature !== undefined ? d.temperature : null,
            mask_status: d.maskStatus !== undefined ? d.maskStatus : null,
            device_ip: d.deviceIp || 'Cloud Firestore',
            device_sn: d.deviceSn || '',
            source: d.source || 'CLOUD_SYNC',
            org_id: (d.organizationId || orgId).trim().toUpperCase()
          });
        });

        downloadedCount = cloudRecords.length;

        if (cloudRecords.length > 0) {
          this.syncProgress.message = `Merging ${cloudRecords.length} cloud records into local SQLite...`;
          this.syncProgress.percent = 35;
          this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

          const insertRes = await insertAttendanceFromCloud(cloudRecords, orgId);
          newInsertedCount = insertRes.inserted;
        }

        this.syncProgress.downloaded = downloadedCount;
        this.syncProgress.newInserted = newInsertedCount;
        this.syncProgress.percent = (direction === 'download') ? 95 : 50;
        this.syncProgress.message = `Downloaded ${downloadedCount} records from Firestore (${newInsertedCount} new inserted locally).`;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
      }

      // Check stop flag
      if (this.stopRequested) {
        throw new Error('Sync stopped by user');
      }

      // -------------------------------------------------------------
      // PHASE 2: UPLOAD LOCAL TO FIRESTORE (if 'two_way' or 'upload')
      // -------------------------------------------------------------
      if (direction === 'two_way' || direction === 'upload') {
        this.syncProgress.direction = 'upload';
        this.syncProgress.action = 'UPLOADING';
        this.syncProgress.message = `Gathering local records for ${startDate} to ${endDate}...`;
        this.syncProgress.percent = (direction === 'upload') ? 15 : 55;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        const localRecords = await getAttendanceByDateRange(startDate, endDate, false, orgId);
        const totalToUpload = localRecords.length;
        const batchSize = 50;

        for (let i = 0; i < localRecords.length; i += batchSize) {
          if (this.stopRequested) break;

          const batch = localRecords.slice(i, i + batchSize);
          const writes = [];
          const syncedIds = [];
          const nowIso = new Date().toISOString();

          const alreadySyncedIds = [];
          for (const rec of batch) {
            const recOrg = String(rec.org_id || '').trim().toUpperCase();
            if (!recOrg || recOrg !== orgId) {
              continue;
            }
            const rawUserId = String(rec.user_id || '').trim();
            const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F-\x9F\/]/g, '_').trim() || 'USER';
            const punchKey = this._formatPunchKey(rec.punch_time);
            const docId = `${orgId}_${cleanUserId}_${punchKey}`;

            // If already present in cloud from Phase 1, skip write!
            if (typeof cloudDocIds !== 'undefined' && cloudDocIds.has(docId)) {
              alreadySyncedIds.push(rec.id);
              this.writesSavedCount = (this.writesSavedCount || 0) + 1;
              continue;
            }

            const punchEpoch = Date.parse(rec.punch_time) || Date.now();
            const punchIso = new Date(punchEpoch).toISOString();
            const punchDate = rec.punch_time ? String(rec.punch_time).slice(0, 10) : punchIso.slice(0, 10);

            const payload = {
              id: docId,
              organizationId: orgId,
              organizationName: orgName,
              userId: cleanUserId,
              rawUserId: rawUserId,
              employeeName: rec.employee_name || '',
              department: rec.department || 'General',
              role: rec.role || 'Staff',
              serviceId: rec.employee_service_id || '',
              cardNo: rec.card_no || '',
              punchTime: rec.punch_time,
              punchIso,
              punchEpoch,
              punchDate,
              verifyMode: rec.verify_mode !== undefined ? rec.verify_mode : 15,
              verifyName: rec.verify_name || 'Biometric',
              punchState: rec.punch_state !== undefined ? rec.punch_state : 0,
              punchStateName: rec.punch_state_name || 'Punch',
              workCode: rec.work_code || 0,
              temperature: rec.temperature !== null ? rec.temperature : null,
              maskStatus: rec.mask_status !== null ? rec.mask_status : null,
              deviceIp: rec.device_ip || '192.168.10.15',
              deviceSn: rec.device_sn || '',
              source: rec.source || 'DIRECT_SYNC',
              syncedAt: nowIso
            };

            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/attendance/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
            syncedIds.push(rec.id);
          }

          if (this.stopRequested) break;
          await this._commitRestWrites(writes);
          await markAttendanceCloudSynced(syncedIds);
          totalUploaded += syncedIds.length;
          if (this.stopRequested) break;

          const uploadPercent = Math.min(45, Math.round((totalUploaded / (totalToUpload || 1)) * 45));
          this.syncProgress.uploaded = totalUploaded;
          this.syncProgress.percent = (direction === 'upload') ? Math.round((totalUploaded / (totalToUpload || 1)) * 100) : (50 + uploadPercent);
          this.syncProgress.message = `Uploaded ${totalUploaded} of ${totalToUpload} punches to Firestore...`;
          this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        }
      }

      if (this.stopRequested) {
        const abortErr = new Error('Sync stopped by user');
        abortErr.code = 'SYNC_STOPPED';
        throw abortErr;
      }

      // -------------------------------------------------------------
      // PHASE 3: METADATA & FINALIZATION
      // -------------------------------------------------------------
      const nowIso = new Date().toISOString();
      this.isOnline = true;
      this.lastSyncTime = nowIso;
      this.lastError = null;

      // Update organization document lastSyncAt
      try {
        const orgMetaWrite = [{
          update: {
            name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}`,
            fields: toFirestoreFields({
              organizationId: orgId,
              organizationName: orgName,
              lastSyncAt: nowIso,
              updatedAt: nowIso
            })
          }
        }];
        await this._commitRestWrites(orgMetaWrite).catch(() => {});
      } catch (e) {}

      let summaryMsg = '';
      if (direction === 'two_way') {
        summaryMsg = `Two-way sync complete for ${startDate} to ${endDate}: ${totalUploaded} uploaded to cloud, ${downloadedCount} verified in cloud (${newInsertedCount} new local records added).`;
      } else if (direction === 'upload') {
        summaryMsg = `Upload complete for ${startDate} to ${endDate}: ${totalUploaded} punches uploaded to Firestore.`;
      } else {
        summaryMsg = `Download complete for ${startDate} to ${endDate}: ${downloadedCount} punches retrieved from cloud (${newInsertedCount} new local records added).`;
      }

      this.syncProgress = {
        isSyncing: false,
        state: 'COMPLETED',
        direction,
        startDate,
        endDate,
        downloaded: downloadedCount,
        newInserted: newInsertedCount,
        uploaded: totalUploaded,
        percent: 100,
        message: summaryMsg,
        updatedAt: nowIso
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      // Record in sync_logs
      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('TWO_WAY_CLOUD_SYNC', 'SUCCESS', ?, ?, ?)
      `, [totalUploaded + newInsertedCount, totalUploaded + downloadedCount, summaryMsg]);

      return {
        success: true,
        direction,
        startDate,
        endDate,
        downloaded: downloadedCount,
        newInserted: newInsertedCount,
        uploaded: totalUploaded,
        orgId,
        message: summaryMsg,
        syncProgress: this.syncProgress
      };
    } catch (err) {
      if (this._isUserAbortError(err)) {
        const currentStats = await getCloudSyncStats(orgId).catch(() => ({ pending_attendance: 0 }));
        const pendingLeft = currentStats.pending_attendance || 0;
        this.syncProgress = {
          isSyncing: false,
          state: 'STOPPED',
          pausedByUser: this.pausedByUser,
          direction,
          startDate,
          endDate,
          downloaded: downloadedCount,
          newInserted: newInsertedCount,
          uploaded: totalUploaded,
          totalPending: pendingLeft,
          percent: 0,
          message: `Cloud sync stopped by user (${totalUploaded} uploaded, ${pendingLeft} queued in local SQLite).`,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        return {
          success: true,
          stopped: true,
          direction,
          startDate,
          endDate,
          downloaded: downloadedCount,
          newInserted: newInsertedCount,
          uploaded: totalUploaded,
          orgId,
          syncProgress: this.syncProgress
        };
      }

      this.isOnline = false;
      this.lastError = err.message;

      this.syncProgress = {
        isSyncing: false,
        state: 'ERROR',
        direction,
        startDate,
        endDate,
        downloaded: downloadedCount,
        newInserted: newInsertedCount,
        uploaded: totalUploaded,
        percent: 0,
        message: `Sync failed: ${err.message}`,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('TWO_WAY_CLOUD_SYNC', 'ERROR', 0, 0, ?)
      `, [`Two-way sync failed for ${startDate} - ${endDate}: ${err.message}`]);

      return {
        success: false,
        direction,
        startDate,
        endDate,
        downloaded: downloadedCount,
        newInserted: newInsertedCount,
        uploaded: totalUploaded,
        error: err.message,
        syncProgress: this.syncProgress
      };
    } finally {
      this.isSyncing = false;
      this.stopRequested = false;
    }
  }

  /**
   * Syncs employee registry to Firestore: organizations/{orgId}/employees/{userId} via REST API.
   * Supports forceAll option to push all local employees to newly configured organization partitions.
   */
  async syncEmployees(options = {}) {
    await this.init();

    if (!this.keyData) {
      return { success: false, offline: true, error: 'Firebase is not configured' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'ORG_DEFAULT').trim().toUpperCase();
    const orgName = options.orgName || orgConfig.orgName || 'General Organization';
    const direction = options.direction || 'two_way'; // 'two_way', 'upload', 'download'
    const forceAll = options.forceAll === true;

    try {
      let downloadedCount = 0;

      // 1. Download from Cloud Firestore if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        try {
          const empSnapshot = await this.firestore.collection(`organizations/${orgId}/employees`).get();
          if (!empSnapshot.empty) {
            const empList = empSnapshot.docs.map(d => d.data());
            const empRes = await upsertEmployeesFromCloud(empList, orgId);
            downloadedCount = empRes.inserted || 0;
          }
        } catch (downErr) {
          console.warn('[FIREBASE] Employee cloud download warning:', downErr.message);
        }
      }

      if (direction === 'download') {
        return {
          success: true,
          count: downloadedCount,
          downloaded: downloadedCount,
          uploaded: 0,
          orgId
        };
      }
      let query;
      let params = [];
      if (options.userId) {
        query = `SELECT e.*, c.name as leave_category_name FROM employees e LEFT JOIN leave_categories c ON COALESCE(e.leave_category_id, 1) = c.id WHERE e.user_id = ? AND UPPER(TRIM(e.org_id)) = ?`;
        params.push(String(options.userId).trim(), orgId);
      } else if (forceAll) {
        query = `SELECT e.*, c.name as leave_category_name FROM employees e LEFT JOIN leave_categories c ON COALESCE(e.leave_category_id, 1) = c.id WHERE UPPER(TRIM(e.org_id)) = ? ORDER BY e.user_id ASC`;
        params.push(orgId);
      } else {
        query = `SELECT e.*, c.name as leave_category_name FROM employees e LEFT JOIN leave_categories c ON COALESCE(e.leave_category_id, 1) = c.id WHERE UPPER(TRIM(e.org_id)) = ? AND (e.synced_to_cloud = 0 OR e.synced_to_cloud IS NULL) LIMIT 400`;
        params.push(orgId);
      }
      const employees = await dbAll(query, params);

      if (!employees || employees.length === 0) {
        return { success: true, count: 0, downloaded: downloadedCount, uploaded: 0, message: 'No pending employees to sync', orgId };
      }

      const batchSize = 100;
      let totalSynced = 0;
      const projectId = this.keyData.project_id;
      const nowIso = new Date().toISOString();

      for (let i = 0; i < employees.length; i += batchSize) {
        if (this.stopRequested) {
          console.log(`[FIREBASE] Employee sync stop requested.`);
          break;
        }

        const slice = employees.slice(i, i + batchSize);
        const writes = [];
        const syncedUserIds = [];

        for (const emp of slice) {
          const rawUserId = String(emp.user_id || '').trim();
          const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F\/]/g, '_').trim() || 'USER';

          const payload = {
            userId: cleanUserId,
            rawUserId: rawUserId,
            organizationId: orgId,
            organizationName: orgName,
            name: emp.name || '',
            department: emp.department || 'General',
            role: emp.role || 'Staff',
            title: emp.title || '',
            firstName: emp.first_name || '',
            lastName: emp.last_name || '',
            employeeServiceId: emp.employee_service_id || '',
            cardNo: emp.card_no || '',
            email: emp.email || '',
            phone: emp.phone || '',
            nic: emp.nic || '',
            gender: emp.gender || '',
            birthday: emp.birthday || '',
            appointmentDate: emp.appointment_date || '',
            employmentStatus: emp.employment_status || 'Active',
            isActive: emp.is_active === 1,
            shiftId: emp.shift_id || 1,
            userGroup: emp.user_group || '',
            orderById: emp.order_by_id || null,
            leaveCategoryId: emp.leave_category_id || 1,
            leaveCategoryName: emp.leave_category_name || 'Permanent',
            photoUrl: emp.photo || null,
            syncedAt: nowIso
          };

          writes.push({
            update: {
              name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/employees/${cleanUserId}`,
              fields: toFirestoreFields(payload)
            }
          });
          syncedUserIds.push(emp.user_id);
        }

        await this._commitRestWrites(writes);
        await markEmployeesCloudSynced(syncedUserIds, orgId);
        totalSynced += syncedUserIds.length;
      }

      return {
        success: true,
        count: totalSynced,
        downloaded: downloadedCount,
        uploaded: totalSynced,
        stopped: this.stopRequested,
        orgId
      };
    } catch (err) {
      console.warn(`[FIREBASE] Employee sync notice: ${err.message}`);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Immediately stops active cloud synchronization.
   * Local SQLite records remain 100% untouched and safely queued for future upload.
   */
  async stopSync() {
    const wasSyncing = Boolean(this.isSyncing);
    this.pausedByUser = true;
    this.stopRequested = wasSyncing || Boolean(this.activeRestReq);
    this._pendingUploadRequested = false;

    // Abort active in-flight HTTP request if any
    if (this.activeRestReq) {
      try {
        const abortErr = new Error('Cloud sync aborted by user');
        abortErr.code = 'SYNC_STOPPED';
        this.activeRestReq.destroy(abortErr);
      } catch (e) {}
      this.activeRestReq = null;
    }

    const orgConfig = await this.getOrganizationConfig().catch(() => ({ orgId: null }));
    const dateRange = this.resolveSyncDateRange(orgConfig);
    const currentStats = await getCloudSyncStats(orgConfig.orgId || null, dateRange);
    const pendingLeft = currentStats.pending_attendance || 0;

    this.isSyncing = false;
    this.syncProgress = {
      isSyncing: false,
      state: 'STOPPED',
      pausedByUser: true,
      uploadedCount: this.syncProgress.uploadedCount || 0,
      totalPending: pendingLeft,
      percent: this.syncProgress.percent || 0,
      message: `Cloud upload stopped & auto-sync paused by user (${pendingLeft} records safely kept in local SQLite).`,
      currentBatch: this.syncProgress.currentBatch || 0,
      totalBatches: this.syncProgress.totalBatches || 0,
      updatedAt: new Date().toISOString()
    };

    this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

    await dbRun(`
      INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
      VALUES ('CLOUD_SYNC', 'STOPPED', 0, 0, 'Cloud sync stopped by user. Local records 100% safe.')
    `).catch(() => {});

    return {
      success: true,
      wasSyncing,
      pausedByUser: true,
      message: 'Cloud upload stopped and auto-upload paused. Local records 100% safe.',
      syncProgress: this.syncProgress
    };
  }

  /**
   * Sync system users to Firestore under organizations/{orgId}/system_users/{uid}
   */
  async syncSystemUsersToCloud(orgId) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const users = await getSystemUsersByOrg(targetOrg);
    if (!users || users.length === 0) return { success: true, count: 0, orgId: targetOrg, collection: 'system_users' };

    const writes = [];
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    for (const u of users) {
      writes.push({
        update: {
          name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/system_users/${u.uid}`,
          fields: toFirestoreFields({
            uid: u.uid,
            email: u.email,
            username: u.username,
            displayName: u.display_name,
            role: u.role,
            orgId: u.org_id,
            phone: u.phone || '',
            passwordHash: u.password_hash || '',
            isActive: Boolean(u.is_active),
            updatedAt: nowIso
          })
        }
      });
    }

    if (writes.length > 0) {
      await this._commitRestWrites(writes);
    }
    return { success: true, count: users.length, orgId: targetOrg, collection: 'system_users' };
  }

  /**
   * Save or update an individual system user in Firestore under organizations/{orgId}/system_users/{uid}
   */
  async saveSystemUserToCloud(user) {
    if (!user || !user.uid) return { success: false, error: 'Invalid user payload' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = user.org_id || user.orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    const write = {
      update: {
        name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/system_users/${user.uid}`,
        fields: toFirestoreFields({
          uid: user.uid,
          email: user.email || '',
          username: user.username || '',
          displayName: user.display_name || user.displayName || user.username || 'User',
          role: user.role || 'staff',
          orgId: targetOrg,
          phone: user.phone || '',
          passwordHash: user.password_hash || user.password || '',
          isActive: user.is_active !== undefined ? Boolean(user.is_active) : true,
          updatedAt: nowIso
        })
      }
    };

    try {
      await this._commitRestWrites([write]);
      return { success: true, uid: user.uid, orgId: targetOrg, collection: 'system_users' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete an individual system user from Firestore organizations/{orgId}/system_users/{uid}
   */
  async deleteSystemUserFromCloud(orgId, uid) {
    if (!uid) return { success: false, error: 'User UID is required' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const projectId = this.keyData.project_id;

    const write = {
      delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/system_users/${uid}`
    };

    try {
      await this._commitRestWrites([write]);
      return { success: true, uid, orgId: targetOrg, collection: 'system_users' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  // =========================================================================
  // MOBILE APP USERS MANAGEMENT (organizations/{orgId}/mobile_app_users)
  // =========================================================================

  /**
   * Lists mobile app users from Firestore organizations/{orgId}/mobile_app_users
   * enriched with local SQLite employee profile metadata. Filters out internal docs (e.g. _app_update).
   */
  async getMobileAppUsers(orgId = null) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    const snap = await this.firestore.collection(`organizations/${targetOrg}/mobile_app_users`).get();

    // Load local employees for metadata enrichment (name, service ID, dept, email)
    let empById = new Map();
    let empByServiceId = new Map();
    try {
      const emps = await dbAll(`SELECT user_id, name, employee_service_id, department, role, email, phone FROM employees`);
      for (const e of (emps || [])) {
        if (e.user_id) empById.set(String(e.user_id).trim(), e);
        if (e.employee_service_id) empByServiceId.set(String(e.employee_service_id).trim().toUpperCase(), e);
      }
    } catch (e) {}

    const users = [];
    for (const doc of snap.docs) {
      // Skip system/metadata docs like _app_update
      if (!doc.id || doc.id.startsWith('_')) continue;

      const d = doc.data() || {};
      const fpId = String(d.fingerprintId || d.fingerprint_id || d.rawUserId || (/^\d+$/.test(doc.id) ? doc.id : '')).trim();
      const matchedEmp = (fpId && empById.get(fpId))
        || (d.employeeServiceId && empByServiceId.get(String(d.employeeServiceId).trim().toUpperCase()))
        || empById.get(doc.id)
        || null;

      const rawPin = d.pin !== undefined && d.pin !== null ? String(d.pin).trim() : '';
      const hasPin = rawPin.length > 0;
      const isEnabled = d.isMobileEnabled !== undefined
        ? Boolean(d.isMobileEnabled)
        : (String(d.status || 'active').toLowerCase() !== 'disabled');
      const status = isEnabled ? 'active' : 'disabled';
      const locationTrackingEnabled = Boolean(d.locationTrackingEnabled === true);
      const lastLocation = d.lastLocation && typeof d.lastLocation === 'object' ? d.lastLocation : null;
      const locationUpdatedAt = d.locationUpdatedAt || lastLocation?.updatedAt || null;
      const locationPermissionStatus = d.locationPermissionStatus || 'unknown';

      users.push({
        docId: doc.id,
        uid: String(d.uid || doc.id),
        fingerprintId: fpId || '',
        rawUserId: String(d.rawUserId || fpId || ''),
        fullName: d.fullName || (matchedEmp ? matchedEmp.name : '') || `User #${fpId || doc.id}`,
        employeeServiceId: d.employeeServiceId || (matchedEmp ? matchedEmp.employee_service_id : '') || '',
        department: d.department || (matchedEmp ? matchedEmp.department : '') || 'General',
        designation: d.designation || (matchedEmp ? matchedEmp.role : '') || 'Staff',
        email: d.email || (matchedEmp ? matchedEmp.email : '') || '',
        phone: d.phone || (matchedEmp ? matchedEmp.phone : '') || '',
        role: String(d.role || 'employee').toLowerCase(),
        isMobileEnabled: isEnabled,
        locationTrackingEnabled,
        lastLocation,
        locationUpdatedAt,
        locationPermissionStatus,
        status,
        hasPin,
        pinLength: rawPin.length,
        pinSetAt: d.pinSetAt || null,
        attendanceLinked: d.attendanceLinked !== undefined ? Boolean(d.attendanceLinked) : Boolean(fpId),
        registeredVia: d.registeredVia || (doc.id !== fpId && fpId ? 'mobile_auth' : 'pin_registry'),
        isAuthRecord: Boolean(fpId && doc.id !== fpId),
        orgId: String(d.orgId || targetOrg).trim().toUpperCase(),
        updatedAt: d.updatedAt || null,
        createdAt: d.createdAt || null
      });
    }

    // Sort: active first, then by numeric fingerprintId or name
    users.sort((a, b) => {
      if (a.isMobileEnabled !== b.isMobileEnabled) return a.isMobileEnabled ? -1 : 1;
      const aNum = parseInt(a.fingerprintId, 10);
      const bNum = parseInt(b.fingerprintId, 10);
      if (!isNaN(aNum) && !isNaN(bNum) && aNum !== bNum) return aNum - bNum;
      return String(a.fullName || '').localeCompare(String(b.fullName || ''));
    });

    const nowMs = Date.now();
    const stats = {
      total: users.length,
      active: users.filter(u => u.isMobileEnabled).length,
      disabled: users.filter(u => !u.isMobileEnabled).length,
      pinSet: users.filter(u => u.hasPin).length,
      trackingEnabled: users.filter(u => u.locationTrackingEnabled).length,
      liveRecent: users.filter(u => {
        if (!u.locationTrackingEnabled || !u.locationUpdatedAt) return false;
        const ts = new Date(u.locationUpdatedAt).getTime();
        return Number.isFinite(ts) && (nowMs - ts) <= 15 * 60 * 1000;
      }).length
    };

    return { success: true, orgId: targetOrg, users, stats };
  }

  /**
   * Enroll a new mobile app user or update an existing record in organizations/{orgId}/mobile_app_users/{docId}
   */
  async saveMobileAppUser(orgId, userData = {}) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || userData.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const targetOrgName = orgConfig.orgName || 'General Organization';

    const fpId = String(userData.fingerprintId || userData.fingerprint_id || userData.rawUserId || '').trim();
    const rawDocId = String(userData.docId || fpId || userData.uid || '').trim();
    if (!rawDocId) {
      return { success: false, error: 'Employee Biometric ID (Fingerprint ID) is required' };
    }
    if (rawDocId.startsWith('_') || rawDocId.includes('/')) {
      return { success: false, error: 'Invalid Mobile App User document ID' };
    }

    const docRef = this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${rawDocId}`);
    const existingSnap = await docRef.get();
    const existing = existingSnap.exists ? (existingSnap.data() || {}) : null;

    // Optional employee enrichment from SQLite
    let empRow = null;
    if (fpId) {
      try {
        empRow = await dbGet(`SELECT user_id, name, employee_service_id, department, role, email, phone FROM employees WHERE user_id = ?`, [fpId]);
      } catch (e) {}
    }

    const allowedRoles = ['employee', 'manager', 'admin'];
    const cleanRole = allowedRoles.includes(String(userData.role || '').toLowerCase())
      ? String(userData.role).toLowerCase()
      : (existing?.role || 'employee');

    const isEnabled = userData.isMobileEnabled !== undefined
      ? Boolean(userData.isMobileEnabled)
      : (existing ? Boolean(existing.isMobileEnabled !== false && existing.status !== 'disabled') : true);

    // Disabled by default for both existing and newly enrolled mobile users unless explicitly turned on
    const locationTrackingEnabled = userData.locationTrackingEnabled !== undefined
      ? Boolean(userData.locationTrackingEnabled)
      : Boolean(existing?.locationTrackingEnabled === true);

    const nowIso = new Date().toISOString();
    const effectiveFpId = fpId || String(existing?.fingerprintId || existing?.fingerprint_id || rawDocId).trim();

    const payload = {
      uid: String(existing?.uid || rawDocId),
      rawUserId: effectiveFpId,
      fingerprintId: effectiveFpId,
      fingerprint_id: effectiveFpId,
      attendanceQueryId: effectiveFpId,
      attendanceLinked: Boolean(effectiveFpId),
      fullName: String(userData.fullName ?? existing?.fullName ?? empRow?.name ?? '').trim() || `User #${effectiveFpId}`,
      employeeServiceId: String(userData.employeeServiceId ?? existing?.employeeServiceId ?? empRow?.employee_service_id ?? '').trim(),
      department: String(userData.department ?? existing?.department ?? empRow?.department ?? 'General').trim() || 'General',
      designation: String(userData.designation ?? existing?.designation ?? empRow?.role ?? 'Staff').trim() || 'Staff',
      email: String(userData.email ?? existing?.email ?? empRow?.email ?? '').trim(),
      phone: String(userData.phone ?? existing?.phone ?? empRow?.phone ?? '').trim(),
      role: cleanRole,
      isMobileEnabled: isEnabled,
      locationTrackingEnabled,
      status: isEnabled ? 'active' : 'disabled',
      orgId: targetOrg,
      orgName: existing?.orgName || targetOrgName,
      updatedAt: nowIso
    };

    if (!existing) {
      payload.createdAt = nowIso;
      payload.registeredVia = 'web_dashboard';
    }

    // Handle PIN update or clear
    const cleanPin = userData.pin !== undefined && userData.pin !== null ? String(userData.pin).trim() : '';
    if (userData.clearPin === true) {
      payload.pin = '';
      payload.pinSetAt = null;
    } else if (cleanPin.length > 0) {
      if (!/^\d{4,6}$/.test(cleanPin)) {
        return { success: false, error: 'Mobile PIN must be 4 to 6 numeric digits' };
      }
      payload.pin = cleanPin;
      payload.pinSetAt = nowIso;
    }

    await docRef.set(payload, { merge: true });

    const finalPinPresent = userData.clearPin === true
      ? false
      : (cleanPin.length > 0 || Boolean(existing?.pin && String(existing.pin).trim().length > 0));

    return {
      success: true,
      docId: rawDocId,
      orgId: targetOrg,
      isNew: !existing,
      user: {
        ...payload,
        docId: rawDocId,
        pin: undefined,
        hasPin: finalPinPresent,
        pinSetAt: payload.pinSetAt !== undefined ? payload.pinSetAt : (existing?.pinSetAt || null)
      }
    };
  }

  /**
   * Toggle mobile app access (isMobileEnabled + status) for a single mobile user
   */
  async toggleMobileAppUserStatus(orgId, docId, enabled) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }
    const cleanId = String(docId || '').trim();
    if (!cleanId || cleanId.startsWith('_') || cleanId.includes('/')) {
      return { success: false, error: 'Invalid Mobile App User document ID' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const isEnabled = Boolean(enabled);
    const nowIso = new Date().toISOString();

    await this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${cleanId}`).set({
      isMobileEnabled: isEnabled,
      status: isEnabled ? 'active' : 'disabled',
      updatedAt: nowIso
    }, { merge: true });

    return {
      success: true,
      docId: cleanId,
      orgId: targetOrg,
      isMobileEnabled: isEnabled,
      status: isEnabled ? 'active' : 'disabled'
    };
  }

  /**
   * Toggle live GPS location tracking (locationTrackingEnabled) for a single mobile user
   */
  async setMobileUserLocationTracking(orgId, docId, enabled) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }
    const cleanId = String(docId || '').trim();
    if (!cleanId || cleanId.startsWith('_') || cleanId.includes('/')) {
      return { success: false, error: 'Invalid Mobile App User document ID' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const isTracking = Boolean(enabled);
    const nowIso = new Date().toISOString();

    await this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${cleanId}`).set({
      locationTrackingEnabled: isTracking,
      updatedAt: nowIso
    }, { merge: true });

    return {
      success: true,
      docId: cleanId,
      orgId: targetOrg,
      locationTrackingEnabled: isTracking
    };
  }

  /**
   * Bulk enable or disable GPS location tracking across all (or selected) mobile app users
   */
  async bulkSetMobileUsersLocationTracking(orgId, enabled, docIds = null) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const isTracking = Boolean(enabled);
    const nowIso = new Date().toISOString();

    const colRef = this.firestore.collection(`organizations/${targetOrg}/mobile_app_users`);
    let targetIds = [];
    if (Array.isArray(docIds) && docIds.length > 0) {
      targetIds = docIds.map(id => String(id || '').trim()).filter(id => id && !id.startsWith('_') && !id.includes('/'));
    } else {
      const snap = await colRef.get();
      for (const doc of snap.docs) {
        if (doc.id && !doc.id.startsWith('_')) {
          targetIds.push(doc.id);
        }
      }
    }

    let updatedCount = 0;
    const CHUNK = 400;
    for (let i = 0; i < targetIds.length; i += CHUNK) {
      const slice = targetIds.slice(i, i + CHUNK);
      const batch = this.firestore.batch();
      for (const id of slice) {
        batch.set(colRef.doc(id), {
          locationTrackingEnabled: isTracking,
          updatedAt: nowIso
        }, { merge: true });
        updatedCount++;
      }
      await batch.commit();
    }

    return {
      success: true,
      orgId: targetOrg,
      locationTrackingEnabled: isTracking,
      updatedCount
    };
  }

  /**
   * Fetch a mobile user's daily GPS route log + current lastLocation snapshot
   */
  async getMobileUserLocationHistory(orgId, docId, dateStr) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }
    const cleanId = String(docId || '').trim();
    if (!cleanId || cleanId.startsWith('_') || cleanId.includes('/')) {
      return { success: false, error: 'Invalid Mobile App User document ID' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const now = new Date();
    const fallbackDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const cleanDate = (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim()))
      ? String(dateStr).trim()
      : fallbackDate;

    const [userSnap, logSnap] = await Promise.all([
      this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${cleanId}`).get(),
      this.firestore.doc(`organizations/${targetOrg}/mobile_location_logs/${cleanId}_${cleanDate}`).get()
    ]);

    const userData = userSnap.exists ? (userSnap.data() || {}) : {};
    const logData = logSnap.exists ? (logSnap.data() || {}) : null;
    const points = Array.isArray(logData?.points) ? logData.points : [];

    return {
      success: true,
      orgId: targetOrg,
      docId: cleanId,
      date: cleanDate,
      user: {
        docId: cleanId,
        fullName: userData.fullName || logData?.fullName || `User #${cleanId}`,
        fingerprintId: userData.fingerprintId || userData.rawUserId || logData?.fingerprintId || cleanId,
        department: userData.department || logData?.department || 'General',
        locationTrackingEnabled: Boolean(userData.locationTrackingEnabled === true),
        locationPermissionStatus: userData.locationPermissionStatus || 'unknown',
        lastLocation: userData.lastLocation || null,
        locationUpdatedAt: userData.locationUpdatedAt || userData.lastLocation?.updatedAt || null
      },
      firstSeenAt: logData?.firstSeenAt || (points[0]?.ts || null),
      lastSeenAt: logData?.lastSeenAt || (points[points.length - 1]?.ts || null),
      pointsCount: points.length,
      points
    };
  }

  /**
   * Delete a mobile app user document from organizations/{orgId}/mobile_app_users/{docId}
   */
  async deleteMobileAppUser(orgId, docId) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }
    const cleanId = String(docId || '').trim();
    if (!cleanId || cleanId.startsWith('_') || cleanId.includes('/')) {
      return { success: false, error: 'Cannot delete system or invalid document ID' };
    }

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = String(orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    await this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${cleanId}`).delete();

    return { success: true, docId: cleanId, orgId: targetOrg };
  }

  /**
   * Synchronize system users from Cloud Firestore into local SQLite.
   * If orgId is provided, syncs that partition. If 'ALL' or empty, discovers all partitions in Firestore.
   */
  async syncSystemUsersFromCloud(orgId = null) {
    await this.init();
    if (!this.firestore) return { success: false, error: 'Firebase is not initialized or offline' };

    const orgConfig = await this.getOrganizationConfig();
    const defaultOrg = (orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    const targetOrgs = new Set();
    if (orgId && typeof orgId === 'string' && orgId.trim() && orgId.trim().toUpperCase() !== 'ALL') {
      targetOrgs.add(orgId.trim().toUpperCase());
    } else {
      try {
        const orgDocs = await this.firestore.collection('organizations').get();
        if (!orgDocs.empty) {
          orgDocs.forEach(d => {
            if (d.id && d.id.trim()) targetOrgs.add(d.id.trim().toUpperCase());
          });
        }
      } catch (e) {
        console.warn('[FIREBASE] Failed listing organizations collection, using default org:', e.message);
      }
      targetOrgs.add(defaultOrg);
    }

    let totalUsersCount = 0;
    const syncedOrgs = [];
    const allUsers = [];

    for (const org of targetOrgs) {
      try {
        const snap = await this.firestore.collection(`organizations/${org}/system_users`).get();
        if (!snap.empty) {
          const usersList = [];
          snap.forEach(doc => {
            const data = doc.data();
            usersList.push({
              uid: data.uid || doc.id,
              username: data.username,
              email: data.email,
              displayName: data.displayName || data.display_name,
              role: data.role,
              orgId: data.orgId || data.org_id || org,
              phone: data.phone || '',
              passwordHash: data.passwordHash || data.password_hash || data.password || '',
              isActive: data.isActive !== undefined ? data.isActive : data.is_active,
              firebaseUid: data.firebaseUid || data.firebase_uid || null
            });
          });

          if (usersList.length > 0) {
            const res = await upsertSystemUsersFromCloud(usersList, org);
            totalUsersCount += (res.inserted || usersList.length);
            allUsers.push(...usersList);
            syncedOrgs.push({ org, count: usersList.length });
          }
        }
      } catch (err) {
        console.error(`[FIREBASE] Error syncing system_users for org "${org}":`, err.message);
      }
    }

    return {
      success: true,
      count: totalUsersCount,
      orgs: syncedOrgs,
      totalUsers: allUsers.length
    };
  }


  /**
   * Synchronize Working Shifts for an organization partition (two-way, upload, or download).
   * Firestore path: organizations/{orgId}/working_shifts/{shiftId}
   */
  async syncWorkingShifts(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way'; // 'two_way', 'upload', 'download'
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    let downloadedCount = 0;
    let uploadedCount = 0;

    try {
      // 1. Download from Cloud if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        const snapshot = await this.firestore.collection(`organizations/${orgId}/working_shifts`).get();
        if (!snapshot.empty) {
          for (const doc of snapshot.docs) {
            const data = doc.data();
            await upsertWorkingShiftFromCloud(data, orgId);
            downloadedCount++;
          }
        }
      }

      // 2. Upload local shifts to Cloud if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const localShifts = await getShiftsByOrg(orgId);
        if (localShifts && localShifts.length > 0) {
          const writes = [];
          const syncedIds = [];
          for (const s of localShifts) {
            const docId = `shift_${s.id}`;
            const payload = {
              id: s.id,
              name: s.name,
              startTime: s.start_time,
              endTime: s.end_time,
              gracePeriodMins: s.grace_period_mins,
              monthlyGraceDays: s.monthly_grace_days,
              lateCoverEnd: Boolean(s.late_cover_end),
              halfDayHours: s.half_day_hours,
              lateHalfDayHours: s.late_half_day_hours,
              fullDayHours: s.full_day_hours,
              workDays: s.work_days || '1,2,3,4,5',
              color: s.color || '#2563eb',
              isDefault: Boolean(s.is_default),
              monthlyShortLeaves: s.monthly_short_leaves,
              morningShortLeaveStart: s.morning_short_leave_start || '09:00',
              morningShortLeaveEnd: s.morning_short_leave_end || '10:00',
              eveningShortLeaveStart: s.evening_short_leave_start || '14:45',
              eveningShortLeaveEnd: s.evening_short_leave_end || '16:15',
              disallowGraceAndShortLeaveSameDay: Boolean(s.disallow_grace_and_short_leave_same_day),
              otMinMins: s.ot_min_mins,
              otStepMins: s.ot_step_mins,
              enableMorningGrace: Boolean(s.enable_morning_grace),
              enableShortLeave: Boolean(s.enable_short_leave),
              enableHalfDayCalc: Boolean(s.enable_half_day_calc),
              enableOvertime: Boolean(s.enable_overtime),
              rulePriority: s.rule_priority || 'morning_grace,short_leave,half_day,overtime',
              organizationId: orgId,
              syncedAt: nowIso
            };

            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/working_shifts/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
            syncedIds.push(s.id);
          }

          if (writes.length > 0) {
            await this._commitRestWrites(writes);
            await markShiftsCloudSynced(syncedIds);
            uploadedCount = syncedIds.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloadedCount,
        uploadedCount
      };
    } catch (err) {
      console.warn(`[FIREBASE] Working shifts sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Synchronize Holidays for an organization partition (two-way, upload, or download).
   * Firestore path: organizations/{orgId}/holidays/{holidayDocId}
   */
  async syncHolidays(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    let downloadedCount = 0;
    let uploadedCount = 0;

    try {
      // 1. Download from Cloud if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        const snapshot = await this.firestore.collection(`organizations/${orgId}/holidays`).get();
        if (!snapshot.empty) {
          for (const doc of snapshot.docs) {
            const data = doc.data();
            await upsertHolidayFromCloud(data, orgId);
            downloadedCount++;
          }
        }
      }

      // 2. Upload local holidays to Cloud if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const localHolidays = await getHolidaysByOrg(orgId);
        if (localHolidays && localHolidays.length > 0) {
          const writes = [];
          const syncedIds = [];
          for (const h of localHolidays) {
            const cleanName = (h.name || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
            const docId = `h_${h.holiday_date}_${cleanName}`;
            const payload = {
              id: h.id,
              name: h.name,
              holidayDate: h.holiday_date,
              holidayType: h.holiday_type || 'Public Holiday',
              bankHoliday: Boolean(h.bank_holiday),
              publicHoliday: Boolean(h.public_holiday),
              mercantileHoliday: Boolean(h.mercantile_holiday),
              isRecurring: Boolean(h.is_recurring),
              organizationId: orgId,
              syncedAt: nowIso
            };

            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/holidays/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
            syncedIds.push(h.id);
          }

          if (writes.length > 0) {
            for (let i = 0; i < writes.length; i += 100) {
              const chunk = writes.slice(i, i + 100);
              await this._commitRestWrites(chunk);
            }
            await markHolidaysCloudSynced(syncedIds);
            uploadedCount = syncedIds.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloadedCount,
        uploadedCount
      };
    } catch (err) {
      console.warn(`[FIREBASE] Holidays sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Consolidated two-way sync for Shifts and Holidays under an organization partition
   */
  async twoWaySyncShiftsAndHolidays(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';

    this.notify('SHIFTS_HOLIDAYS_SYNC_STATUS', {
      isSyncing: true,
      orgId,
      direction,
      message: `Starting ${direction === 'two_way' ? 'two-way' : direction} sync for shifts & holidays (${orgId})...`
    });

    const shiftRes = await this.syncWorkingShifts({ orgId, direction });
    const holidayRes = await this.syncHolidays({ orgId, direction });

    const totalDownloaded = (shiftRes.downloadedCount || 0) + (holidayRes.downloadedCount || 0);
    const totalUploaded = (shiftRes.uploadedCount || 0) + (holidayRes.uploadedCount || 0);

    const message = `Cloud sync complete for ${orgId}: ${totalUploaded} items uploaded, ${totalDownloaded} items downloaded.`;

    await dbRun(`
      INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
      VALUES ('SHIFTS_HOLIDAYS_SYNC', 'SUCCESS', ?, ?, ?)
    `, [totalUploaded + totalDownloaded, totalUploaded + totalDownloaded, message]).catch(() => {});

    this.notify('SHIFTS_HOLIDAYS_SYNC_STATUS', {
      isSyncing: false,
      orgId,
      direction,
      shifts: shiftRes,
      holidays: holidayRes,
      message
    });

    return {
      success: true,
      orgId,
      direction,
      shifts: shiftRes,
      holidays: holidayRes,
      message
    };
  }

  /**
   * Save or update an individual working shift in Firestore under organizations/{orgId}/working_shifts/shift_{id}
   */
  async pushWorkingShiftToCloud(shift, orgId) {
    if (!shift || !shift.id) return { success: false, error: 'Invalid shift payload' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || shift.org_id || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();
    const docId = `shift_${shift.id}`;

    const payload = {
      id: shift.id,
      name: shift.name,
      startTime: shift.start_time,
      endTime: shift.end_time,
      gracePeriodMins: shift.grace_period_mins,
      monthlyGraceDays: shift.monthly_grace_days,
      lateCoverEnd: Boolean(shift.late_cover_end),
      halfDayHours: shift.half_day_hours,
      lateHalfDayHours: shift.late_half_day_hours,
      fullDayHours: shift.full_day_hours,
      workDays: shift.work_days || '1,2,3,4,5',
      color: shift.color || '#2563eb',
      isDefault: Boolean(shift.is_default),
      monthlyShortLeaves: shift.monthly_short_leaves,
      morningShortLeaveStart: shift.morning_short_leave_start || '09:00',
      morningShortLeaveEnd: shift.morning_short_leave_end || '10:00',
      eveningShortLeaveStart: shift.evening_short_leave_start || '14:45',
      eveningShortLeaveEnd: shift.evening_short_leave_end || '16:15',
      disallowGraceAndShortLeaveSameDay: Boolean(shift.disallow_grace_and_short_leave_same_day),
      otMinMins: shift.ot_min_mins,
      otStepMins: shift.ot_step_mins,
      enableMorningGrace: Boolean(shift.enable_morning_grace),
      enableShortLeave: Boolean(shift.enable_short_leave),
      enableHalfDayCalc: Boolean(shift.enable_half_day_calc),
      enableOvertime: Boolean(shift.enable_overtime),
      rulePriority: shift.rule_priority || 'morning_grace,short_leave,half_day,overtime',
      organizationId: targetOrg,
      syncedAt: nowIso
    };

    const write = {
      update: {
        name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/working_shifts/${docId}`,
        fields: toFirestoreFields(payload)
      }
    };

    try {
      await this._commitRestWrites([write]);
      await markShiftsCloudSynced([shift.id]);
      return { success: true, id: shift.id, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete a working shift from Firestore
   */
  async deleteWorkingShiftFromCloud(shiftId, orgId) {
    if (!shiftId) return { success: false, error: 'Shift ID is required' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const docId = `shift_${shiftId}`;

    const write = {
      delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/working_shifts/${docId}`
    };

    try {
      await this._commitRestWrites([write]);
      return { success: true, shiftId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Save or update an individual holiday in Firestore under organizations/{orgId}/holidays/{docId}
   */
  async pushHolidayToCloud(holiday, orgId) {
    if (!holiday || !holiday.holiday_date) return { success: false, error: 'Invalid holiday payload' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || holiday.org_id || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();
    const cleanName = (holiday.name || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
    const docId = `h_${holiday.holiday_date}_${cleanName}`;

    const payload = {
      id: holiday.id,
      name: holiday.name,
      holidayDate: holiday.holiday_date,
      holidayType: holiday.holiday_type || 'Public Holiday',
      bankHoliday: Boolean(holiday.bank_holiday),
      publicHoliday: Boolean(holiday.public_holiday),
      mercantileHoliday: Boolean(holiday.mercantile_holiday),
      isRecurring: Boolean(holiday.is_recurring),
      organizationId: targetOrg,
      syncedAt: nowIso
    };

    const write = {
      update: {
        name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/holidays/${docId}`,
        fields: toFirestoreFields(payload)
      }
    };

    try {
      await this._commitRestWrites([write]);
      if (holiday.id) {
        await markHolidaysCloudSynced([holiday.id]);
      }
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete a holiday from Firestore
   */
  async deleteHolidayFromCloud(holiday, orgId) {
    if (!holiday || !holiday.holiday_date) return { success: false, error: 'Invalid holiday data' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const cleanName = (holiday.name || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
    const docId = `h_${holiday.holiday_date}_${cleanName}`;

    const write = {
      delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/holidays/${docId}`
    };

    try {
      await this._commitRestWrites([write]);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Verify Firebase ID Token if provided from Firebase Client Auth SDK
   */
  async verifyFirebaseToken(idToken) {
    if (!idToken) return { success: false, error: 'No token provided' };
    await this.init();
    try {
      const { getAuth } = require('firebase-admin/auth');
      const auth = getAuth(this.app);
      const decoded = await auth.verifyIdToken(idToken);
      return { success: true, decoded };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }


  /**
   * Synchronize Leave Categories and their configured Leave Types for an organization partition.
   * Firestore path: organizations/{orgId}/leave_categories/category_{id}
   */
  async syncLeaveManagement(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    let downloadedCount = 0;
    let uploadedCount = 0;

    try {
      // 1. Download from Cloud if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        const snapshot = await this.firestore.collection(`organizations/${orgId}/leave_categories`).get();
        if (!snapshot.empty) {
          for (const doc of snapshot.docs) {
            const data = doc.data();
            await upsertLeaveCategoryFromCloud(data, orgId);
            downloadedCount++;
          }
        }
      }

      // 2. Upload local leave categories & nested types to Cloud if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const localCats = await getLeaveCategories(orgId);
        if (localCats && localCats.length > 0) {
          const writes = [];
          const syncedIds = [];

          for (const c of localCats) {
            const docId = `category_${c.id}`;
            const payload = {
              id: c.id,
              name: c.name,
              description: c.description || '',
              color: c.color || '#2563eb',
              isDefault: Boolean(c.is_default),
              organizationId: orgId,
              leaveTypes: (c.leave_types || []).map(t => ({
                id: t.id,
                name: t.name,
                code: t.code,
                daysAllowed: t.days_allowed,
                carryForwardDays: t.carry_forward_days,
                isPaid: Boolean(t.is_paid),
                color: t.color,
                description: t.description || '',
                workCoverMode: t.work_cover_mode || 'optional',
                work_cover_mode: t.work_cover_mode || 'optional'
              })),
              syncedAt: nowIso
            };

            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/leave_categories/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
            syncedIds.push(c.id);
          }

          if (writes.length > 0) {
            await this._commitRestWrites(writes);
            await markLeaveCategoriesCloudSynced(syncedIds);
            uploadedCount = syncedIds.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloadedCount,
        uploadedCount
      };
    } catch (err) {
      console.warn(`[FIREBASE] Leave categories sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Synchronize Employee Leave Balances for an organization partition.
   * Firestore path: organizations/{orgId}/leave_balances/{cleanUserId}
   * Also mirrors to root leave_balances/{cleanUserId} for mobile app direct query.
   */
  async _getPendingDaysMap(year, orgId, userId = null) {
    const yrStr = String(parseInt(year, 10) || new Date().getFullYear());
    const params = [yrStr];
    let sql = `
      SELECT user_id, leave_type_id, SUM(COALESCE(days_requested, 0)) as pending_days
      FROM leave_requests
      WHERE UPPER(status) IN ('PENDING', 'AWAITING_CONFIRMATION')
        AND (start_date IS NULL OR start_date = '' OR substr(start_date, 1, 4) = ?)
    `;
    if (orgId) {
      sql += ` AND (UPPER(org_id) = ? OR org_id IS NULL OR org_id = '')`;
      params.push(String(orgId).trim().toUpperCase());
    }
    if (userId) {
      sql += ` AND user_id = ?`;
      params.push(String(userId).replace(/^emp_/, '').trim());
    }
    sql += ` GROUP BY user_id, leave_type_id`;

    const pendingRows = await dbAll(sql, params).catch((err) => {
      console.warn('[FIREBASE] Failed querying pending leave days:', err.message);
      return [];
    });
    const pendingMap = new Map();
    (pendingRows || []).forEach(r => {
      const uid = String(r.user_id || '').trim();
      pendingMap.set(`${uid}_${r.leave_type_id}`, parseFloat(r.pending_days) || 0);
    });
    return pendingMap;
  }

  _buildLeaveBalancePayload(eb, orgId, year, pendingMap, nowIso) {
    const rawUserId = String(eb.user_id || '').trim();
    const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F\/]/g, '_').trim() || 'USER';
    const resolvedYear = parseInt(eb.year ?? year, 10) || new Date().getFullYear();

    return {
      cleanUserId,
      payload: {
        userId: cleanUserId,
        rawUserId,
        name: eb.name || '',
        department: eb.department || '',
        organizationId: orgId,
        year: resolvedYear,
        leaveCategoryId: eb.leave_category_id,
        leaveCategoryName: eb.leave_category_name,
        leaveCategoryColor: eb.leave_category_color,
        balances: (eb.balances || []).map(b => {
          const pendingDays = pendingMap.get(`${rawUserId}_${b.leave_type_id}`) || 0;
          return {
            leaveTypeId: b.leave_type_id,
            leaveTypeName: b.leave_type_name,
            code: b.leave_type_code,
            allocatedDays: b.allocated_days,
            carriedForwardDays: b.carried_forward_days || 0.0,
            usedDays: b.used_days,
            remainingDays: b.remaining_days,
            pendingDays,
            notes: b.notes || '',
            color: b.leave_type_color,
            isPaid: Boolean(b.type_is_paid),
            workCoverMode: b.work_cover_mode || 'optional'
          };
        }),
        updatedAt: nowIso
      }
    };
  }

  async _syncAffectedBalances(affectedBalances = []) {
    if (!Array.isArray(affectedBalances) || affectedBalances.length === 0) return;
    for (const item of affectedBalances) {
      if (!item || !item.userId) continue;
      try {
        await this.syncSingleEmployeeBalance(item.userId, item.year, item.orgId);
      } catch (err) {
        console.warn(`[FIREBASE] Affected balance sync notice (${item.userId}):`, err.message);
      }
    }
  }

  async syncEmployeeLeaves(options = {}) {
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const year = parseInt(options.year, 10) || new Date().getFullYear();
    const projectId = this.keyData ? this.keyData.project_id : null;
    const nowIso = new Date().toISOString();

    let uploadedCount = 0;

    try {
      const empBalances = await getOrganizationLeaveBalances(orgId, year);
      if (!empBalances || empBalances.length === 0) {
        return { success: true, count: 0, message: 'No employee leave balances to sync' };
      }

      const pendingMap = await this._getPendingDaysMap(year, orgId);

      const batchSize = 50;
      for (let i = 0; i < empBalances.length; i += batchSize) {
        if (this.stopRequested) break;
        const slice = empBalances.slice(i, i + batchSize);
        const builtItems = slice.map(eb => this._buildLeaveBalancePayload(eb, orgId, year, pendingMap, nowIso));
        const balanceIds = [];
        for (const eb of slice) {
          (eb.balances || []).forEach(b => {
            if (b.id) balanceIds.push(b.id);
          });
        }

        if (this.firestore) {
          try {
            const batch = this.firestore.batch();
            for (const { cleanUserId, payload } of builtItems) {
              batch.set(this.firestore.doc(`organizations/${orgId}/leave_balances/${cleanUserId}`), payload, { merge: true });
              batch.set(this.firestore.doc(`leave_balances/${cleanUserId}`), payload, { merge: true });
            }
            await batch.commit();
            if (balanceIds.length > 0) {
              await markEmployeeBalancesCloudSynced(balanceIds);
            }
            uploadedCount += slice.length;
            continue;
          } catch (batchErr) {
            console.warn('[FIREBASE] Admin batch balance sync notice, fallback to REST:', batchErr.message);
          }
        }

        if (projectId) {
          const writes = [];
          for (const { cleanUserId, payload } of builtItems) {
            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/leave_balances/${cleanUserId}`,
                fields: toFirestoreFields(payload)
              }
            });
            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/leave_balances/${cleanUserId}`,
                fields: toFirestoreFields(payload)
              }
            });
          }

          if (writes.length > 0) {
            await this._commitRestWrites(writes);
            if (balanceIds.length > 0) {
              await markEmployeeBalancesCloudSynced(balanceIds);
            }
            uploadedCount += slice.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        year,
        uploadedCount
      };
    } catch (err) {
      console.warn(`[FIREBASE] Employee leaves sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Synchronize a single employee's leave balance to Firestore.
   * Path: organizations/{orgId}/leave_balances/{cleanUserId} & leave_balances/{cleanUserId}
   */
  async syncSingleEmployeeBalance(userId, year, orgId) {
    if (!userId) return { success: false, error: 'No userId provided' };
    await this.init();
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const rawUserId = String(userId).replace(/^emp_/, '').trim();
    const empBal = await getEmployeeLeaveBalances(rawUserId, yr);
    if (!empBal) return { success: false, error: `No balance found for user ${rawUserId}` };

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = (orgId || empBal.org_id || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const nowIso = new Date().toISOString();

    const pendingMap = await this._getPendingDaysMap(yr, targetOrg, rawUserId);
    const { cleanUserId, payload } = this._buildLeaveBalancePayload(empBal, targetOrg, yr, pendingMap, nowIso);

    if (this.firestore) {
      try {
        const batch = this.firestore.batch();
        batch.set(this.firestore.doc(`organizations/${targetOrg}/leave_balances/${cleanUserId}`), payload, { merge: true });
        batch.set(this.firestore.doc(`leave_balances/${cleanUserId}`), payload, { merge: true });
        await batch.commit();
        return { success: true, cleanUserId, orgId: targetOrg };
      } catch (adminErr) {
        console.warn('[FIREBASE] Admin batch single balance save notice, fallback to REST:', adminErr.message);
      }
    }

    if (this.keyData) {
      const projectId = this.keyData.project_id;
      const writes = [
        {
          update: {
            name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/leave_balances/${cleanUserId}`,
            fields: toFirestoreFields(payload)
          }
        },
        {
          update: {
            name: `projects/${projectId}/databases/(default)/documents/leave_balances/${cleanUserId}`,
            fields: toFirestoreFields(payload)
          }
        }
      ];
      try {
        await this._commitRestWrites(writes);
        return { success: true, cleanUserId, orgId: targetOrg };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    return { success: false, error: 'Firebase not ready' };
  }

  /**
   * Consolidated two-way sync for the full Leave Management System
   * (Categories, Configured Types, and Employee Balances)
   */
  async twoWaySyncLeaveSystem(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const year = parseInt(options.year, 10) || new Date().getFullYear();

    this.notify('LEAVE_SYNC_STATUS', {
      isSyncing: true,
      orgId,
      direction,
      message: `Starting ${direction === 'two_way' ? 'two-way' : direction} sync for leave management (${orgId})...`
    });

    const categoryRes = await this.syncLeaveManagement({ orgId, direction });
    let balanceRes = { success: true, uploadedCount: 0, downloadedCount: 0 };
    if (direction === 'two_way' || direction === 'upload') {
      balanceRes = await this.syncEmployeeLeaves({ orgId, year });
    }

    const totalDownloaded = categoryRes.downloadedCount || 0;
    const totalUploaded = (categoryRes.uploadedCount || 0) + (balanceRes.uploadedCount || 0);

    const message = `Leave cloud sync complete for ${orgId}: ${totalUploaded} items uploaded, ${totalDownloaded} items downloaded.`;

    await dbRun(`
      INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
      VALUES ('LEAVE_MANAGEMENT_SYNC', 'SUCCESS', ?, ?, ?)
    `, [totalUploaded + totalDownloaded, totalUploaded + totalDownloaded, message]).catch(() => {});

    this.notify('LEAVE_SYNC_STATUS', {
      isSyncing: false,
      orgId,
      direction,
      categories: categoryRes,
      balances: balanceRes,
      message
    });

    return {
      success: true,
      orgId,
      direction,
      categories: categoryRes,
      balances: balanceRes,
      message
    };
  }

  /**
   * Save or update an individual leave category in Firestore
   */
  async pushLeaveCategoryToCloud(category, orgId) {
    if (!category || !category.id) return { success: false, error: 'Invalid category payload' };
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || category.org_id || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();
    const docId = `category_${category.id}`;

    const types = await getLeaveTypesByCategory(category.id);

    const payload = {
      id: category.id,
      name: category.name,
      description: category.description || '',
      color: category.color || '#2563eb',
      isDefault: Boolean(category.is_default),
      organizationId: targetOrg,
      leaveTypes: (types || []).map(t => ({
        id: t.id,
        name: t.name,
        code: t.code,
        daysAllowed: t.days_allowed,
        carryForwardDays: t.carry_forward_days,
        isPaid: Boolean(t.is_paid),
        color: t.color,
        description: t.description || '',
        workCoverMode: t.work_cover_mode || 'optional',
        work_cover_mode: t.work_cover_mode || 'optional'
      })),
      syncedAt: nowIso
    };

    const write = {
      update: {
        name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/leave_categories/${docId}`,
        fields: toFirestoreFields(payload)
      }
    };

    try {
      await this._commitRestWrites([write]);
      await markLeaveCategoriesCloudSynced([category.id]);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete an individual leave category from Firestore
   */
  async deleteLeaveCategoryFromCloud(categoryId, orgId) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = (orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData.project_id;
    const docId = `category_${categoryId}`;

    const write = {
      delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/leave_categories/${docId}`
    };

    try {
      await this._commitRestWrites([write]);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Start real-time Firestore listener for organization leave requests.
   * Immediately ingests any mobile-submitted or cloud-updated leave requests into SQLite,
   * updates balances, and broadcasts live WebSocket events to all open desktop client browsers.
   */
  async switchActivePartition(newOrgId) {
    if (!newOrgId || newOrgId === 'ALL') return;
    const cleanId = String(newOrgId).trim().toUpperCase();
    this.orgId = cleanId;
    this.startLeaveRequestsListener(cleanId);
    console.log(`[FIREBASE] Switched active cloud partition to: ${cleanId}`);
  }

  startLeaveRequestsListener(orgId = 'DSOFFICE_LUNUGAMWEHERA') {
    if (this._leaveRequestsUnsub) {
      try { this._leaveRequestsUnsub(); } catch (_) {}
      this._leaveRequestsUnsub = null;
    }
    if (!this.firestore) {
      console.warn('[FIREBASE] Firestore not initialized, cannot start leave_requests listener.');
      return;
    }

    const targetOrg = (orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    try {
      this._leaveRequestsUnsub = this.firestore
        .collection(`organizations/${targetOrg}/leave_requests`)
        .onSnapshot(async (snapshot) => {
          const docChanges = snapshot.docChanges();
          if (!docChanges || docChanges.length === 0) return;

          const toUpsert = [];
          for (const change of docChanges) {
            if (change.type === 'added' || change.type === 'modified') {
              const data = change.doc.data();
              toUpsert.push({ docId: change.doc.id, ...data });
            }
          }

          if (toUpsert.length > 0) {
            try {
              const res = await upsertLeaveRequestsFromCloud(toUpsert, targetOrg);
              console.log(`[FIREBASE] Real-time leave_requests ingested ${res.inserted || toUpsert.length} change(s) for ${targetOrg}`);

              if (res.affectedBalances && res.affectedBalances.length > 0) {
                await this._syncAffectedBalances(res.affectedBalances);
              }

              // Broadcast live WebSocket event to all connected desktop web clients
              this.notify('LEAVE_REQUEST_UPDATED', {
                count: toUpsert.length,
                latest: toUpsert[toUpsert.length - 1],
                orgId: targetOrg
              });
            } catch (err) {
              console.warn('[FIREBASE] Real-time leave_requests upsert warning:', err.message);
            }
          }
        }, (err) => {
          console.warn('[FIREBASE] Real-time leave_requests listener error:', err.message);
        });

      console.log(`[FIREBASE] Real-time leave_requests listener active for ${targetOrg}`);
    } catch (err) {
      console.warn('[FIREBASE] Failed to start real-time leave_requests listener:', err.message);
    }
  }

  /**
   * Save / Sync Single Leave Request to Firestore across both organization partition and root mirror.
   * Path: organizations/{orgId}/leave_requests/req_{id} & leave_requests/req_{id}
   */
  _buildLeaveRequestPayload(request, targetOrg, nowIso) {
    const cleanUserId = String(request.user_id || request.rawUserId || request.userId || '').replace(/^emp_/, '').trim();
    const startDate = request.start_date || request.startDate;
    const endDate = request.end_date || request.endDate || startDate;
    const days = parseFloat(request.days_requested ?? request.daysRequested ?? request.totalDays ?? request.days) || 1.0;
    const leaveTypeId = request.leave_type_id || request.leaveTypeId;
    const leaveTypeName = request.leave_type_name || request.leaveTypeName || '';
    const leaveTypeCode = request.leave_type_code || request.leaveTypeCode || '';
    const leaveColor = request.leave_type_color || request.leaveTypeColor || request.leaveColor || '#2563eb';
    const dayType = request.day_type || request.dayType || 'FULL_DAY';
    const emergencyContact = request.emergency_contact || request.emergencyContact || '';
    const qualifyingDate = request.qualifying_date || request.qualifyingDate || null;
    const compSource = request.compensatory_source_type || request.compensatorySourceType || null;
    const workCoverUserId = request.work_cover_user_id || request.workCoverUserId || null;
    const workCoverUserName = request.work_cover_user_name || request.workCoverUserName || null;
    const actionBy = request.action_by || request.actionBy || '';
    const actionAt = request.action_at || request.actionAt || null;
    const actionRemarks = request.action_remarks || request.actionRemarks || '';
    const statusRaw = String(request.status || 'PENDING').trim();

    return {
      cleanUserId,
      payload: {
        id: request.id,
        requestId: request.id,
        numericId: request.id,
        userId: cleanUserId,
        user_id: cleanUserId,
        rawUserId: cleanUserId,
        employeeName: request.employee_name || request.employeeName || request.userName || '',
        userName: request.employee_name || request.employeeName || request.userName || '',
        employeeServiceId: request.employee_service_id || request.employeeServiceId || '',
        department: request.employee_department || request.department || 'General',
        leaveTypeId,
        leave_type_id: leaveTypeId,
        leaveTypeName,
        leave_type_name: leaveTypeName,
        leaveTypeCode,
        leave_type_code: leaveTypeCode,
        leaveTypeColor: leaveColor,
        leaveColor,
        startDate,
        start_date: startDate,
        endDate,
        end_date: endDate,
        daysRequested: days,
        days_requested: days,
        totalDays: days,
        dayType,
        day_type: dayType,
        reason: request.reason || '',
        emergencyContact,
        emergency_contact: emergencyContact,
        qualifyingDate,
        qualifying_date: qualifyingDate,
        compensatorySourceType: compSource,
        compensatory_source_type: compSource,
        workCoverUserId,
        work_cover_user_id: workCoverUserId,
        workCoverUserName,
        work_cover_user_name: workCoverUserName,
        stage1Bypassed: Boolean(request.stage1_bypassed || request.stage1Bypassed),
        stage1_bypassed: (request.stage1_bypassed || request.stage1Bypassed) ? 1 : 0,
        status: statusRaw.toLowerCase(),
        status_upper: statusRaw.toUpperCase(),
        actionBy,
        action_by: actionBy,
        actionAt,
        action_at: actionAt,
        actionRemarks,
        action_remarks: actionRemarks,
        approvedBy: request.approved_by || request.approvedBy || '',
        approvedById: request.approved_by_id || request.approvedById || '',
        approvedAt: request.approved_at || request.approvedAt || '',
        approvalRemarks: request.approval_remarks || request.approvalRemarks || '',
        confirmedBy: request.confirmed_by || request.confirmedBy || '',
        confirmedById: request.confirmed_by_id || request.confirmedById || '',
        confirmedAt: request.confirmed_at || request.confirmedAt || '',
        confirmationRemarks: request.confirmation_remarks || request.confirmationRemarks || '',
        deptApprover1Id: request.dept_approver_1_id || request.deptApprover1Id || '',
        deptApprover1Name: request.dept_approver_1_name || request.deptApprover1Name || '',
        deptApprover2Id: request.dept_approver_2_id || request.deptApprover2Id || '',
        deptApprover2Name: request.dept_approver_2_name || request.deptApprover2Name || '',
        organizationId: targetOrg,
        org_id: targetOrg,
        updatedAt: nowIso
      }
    };
  }

  async saveRbacPolicyToCloud(policy, orgId) {
    await this.init();
    if (!this.firestore || !policy) return { success: false, error: 'Firestore not initialized' };
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    try {
      await this.firestore.doc(`organizations/${targetOrg}/settings/rbac_policy`).set(
        {
          orgId: targetOrg,
          version: policy.version || 1,
          matrix: policy.matrix || {},
          updatedAt: policy.updatedAt || new Date().toISOString(),
          updatedBy: policy.updatedBy || 'Administrator',
        },
        { merge: true }
      );
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async fetchRbacPolicyFromCloud(orgId) {
    await this.init();
    if (!this.firestore) return null;
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    try {
      const snap = await this.firestore.doc(`organizations/${targetOrg}/settings/rbac_policy`).get();
      return snap.exists ? snap.data() : null;
    } catch {
      return null;
    }
  }

  async syncAllDepartmentsToCloud(orgId) {
    await this.init();
    if (!this.firestore) return { success: false, error: 'Firestore not initialized' };
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    try {
      const { getDepartments, parseApproverIds, parseApproverNames } = require('./db');
      const allDepts = await getDepartments(targetOrg, { includeMembers: false });
      const normalizedList = (allDepts || []).map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code || '',
        description: d.description || '',
        color: d.color || '#2563eb',
        approver1Id: d.approver_1_id ? String(d.approver_1_id) : '',
        approver1Name: d.approver_1_name || '',
        approver1Ids: parseApproverIds(d.approver_1_ids || d.approver_1_id),
        approver1Names: parseApproverNames(d.approver_1_names || d.approver_1_name),
        approver2Id: d.approver_2_id ? String(d.approver_2_id) : '',
        approver2Name: d.approver_2_name || '',
        approver2Ids: parseApproverIds(d.approver_2_ids || d.approver_2_id),
        approver2Names: parseApproverNames(d.approver_2_names || d.approver_2_name),
        employeeCount: Number(d.employee_count || 0),
        orgId: targetOrg,
        updatedAt: new Date().toISOString(),
      }));

      const batch = this.firestore.batch();
      for (const item of normalizedList) {
        const docId = `dept_${item.id || String(item.name).toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
        batch.set(this.firestore.doc(`organizations/${targetOrg}/departments/${docId}`), item, { merge: true });
      }
      const dirPayload = {
        orgId: targetOrg,
        departments: normalizedList,
        updatedAt: new Date().toISOString(),
      };
      // Mirror full directory to settings/departments_directory, mobile_app_users/_departments_directory, and root org doc
      batch.set(
        this.firestore.doc(`organizations/${targetOrg}/settings/departments_directory`),
        dirPayload,
        { merge: true }
      );
      batch.set(
        this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/_departments_directory`),
        dirPayload,
        { merge: true }
      );
      batch.set(
        this.firestore.doc(`organizations/${targetOrg}`),
        { departmentsDirectory: normalizedList, updatedAt: dirPayload.updatedAt },
        { merge: true }
      );
      await batch.commit();
      return { success: true, count: normalizedList.length };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async twoWaySyncDepartments(orgId) {
    await this.init();
    if (!this.firestore) return { success: false, downloaded: 0, uploaded: 0 };
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const { getDepartments, saveDepartment } = require('./db');
    let downloaded = 0;
    try {
      // 1. Pull any departments created from Mobile App (_departments_directory or settings/departments_directory)
      let cloudDepts = [];
      const mobDirSnap = await this.firestore
        .doc(`organizations/${targetOrg}/mobile_app_users/_departments_directory`)
        .get()
        .catch(() => null);
      if (mobDirSnap && mobDirSnap.exists && Array.isArray(mobDirSnap.data()?.departments)) {
        cloudDepts = mobDirSnap.data().departments;
      } else {
        const setDirSnap = await this.firestore
          .doc(`organizations/${targetOrg}/settings/departments_directory`)
          .get()
          .catch(() => null);
        if (setDirSnap && setDirSnap.exists && Array.isArray(setDirSnap.data()?.departments)) {
          cloudDepts = setDirSnap.data().departments;
        }
      }

      const localDepts = await getDepartments(targetOrg, { includeMembers: false });
      const localByName = new Map((localDepts || []).map((d) => [String(d.name || '').trim().toLowerCase(), d]));

      for (const cd of cloudDepts) {
        const cName = String(cd?.name || '').trim();
        if (!cName) continue;
        if (!localByName.has(cName.toLowerCase())) {
          await saveDepartment({
            orgId: targetOrg,
            name: cName,
            code: cd.code || '',
            description: cd.description || '',
            color: cd.color || '#2563eb',
            approver1Ids: cd.approver1Ids || cd.approver1Id || null,
            approver1Names: cd.approver1Names || cd.approver1Name || null,
            approver2Ids: cd.approver2Ids || cd.approver2Id || null,
            approver2Names: cd.approver2Names || cd.approver2Name || null,
          });
          downloaded++;
        }
      }

      // 2. Push authoritative merged departments list + non-General employee department assignments to Cloud
      const pushRes = await this.syncAllDepartmentsToCloud(targetOrg);
      const { dbAll } = require('./db');
      const assignedEmps = await dbAll(
        `SELECT user_id, COALESCE(NULLIF(TRIM(department), ''), 'General') AS department
         FROM employees
         WHERE (UPPER(COALESCE(org_id, ?)) = ? OR org_id IS NULL OR org_id = '')
           AND LOWER(TRIM(COALESCE(department, 'General'))) != 'general'`,
        [targetOrg, targetOrg]
      );
      if (assignedEmps && assignedEmps.length > 0) {
        const batch = this.firestore.batch();
        const nowIso = new Date().toISOString();
        for (const emp of assignedEmps) {
          const uid = String(emp.user_id).trim();
          if (!uid) continue;
          batch.set(
            this.firestore.doc(`organizations/${targetOrg}/employees/${uid}`),
            { department: emp.department, syncedAt: nowIso },
            { merge: true }
          );
          batch.set(
            this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${uid}`),
            { department: emp.department, updatedAt: nowIso },
            { merge: true }
          );
        }
        await batch.commit().catch(() => {});
      }

      return { success: true, downloaded, uploaded: pushRes.count || 0 };
    } catch (err) {
      return { success: false, error: err.message, downloaded, uploaded: 0 };
    }
  }

  async syncEmployeeDepartmentToCloud(userIds = [], departmentName, orgId) {
    await this.init();
    if (!this.firestore || !Array.isArray(userIds) || userIds.length === 0) return { success: false };
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const cleanDept = String(departmentName || 'General').trim();
    try {
      const batch = this.firestore.batch();
      for (const rawUid of userIds) {
        const uid = String(rawUid).replace(/^emp_/, '').trim();
        if (!uid) continue;
        batch.set(
          this.firestore.doc(`organizations/${targetOrg}/employees/${uid}`),
          { department: cleanDept, syncedAt: new Date().toISOString() },
          { merge: true }
        );
        batch.set(
          this.firestore.doc(`organizations/${targetOrg}/mobile_app_users/${uid}`),
          { department: cleanDept, updatedAt: new Date().toISOString() },
          { merge: true }
        );
      }
      await batch.commit();
      await this.syncAllDepartmentsToCloud(targetOrg);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async saveDepartmentToCloud(dept, orgId) {
    if (!dept || !dept.name) return { success: false, error: 'Invalid department' };
    await this.init();
    if (!this.firestore) return { success: false, error: 'Firestore not initialized' };
    const targetOrg = String(orgId || dept.org_id || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const docId = `dept_${dept.id || String(dept.name).toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    const { parseApproverIds, parseApproverNames } = require('./db');
    const a1IdStr = dept.approver_1_id || dept.approver1Id || '';
    const a1NameStr = dept.approver_1_name || dept.approver1Name || '';
    const a2IdStr = dept.approver_2_id || dept.approver2Id || '';
    const a2NameStr = dept.approver_2_name || dept.approver2Name || '';
    const payload = {
      id: dept.id || docId,
      name: dept.name,
      code: dept.code || '',
      description: dept.description || '',
      color: dept.color || '#2563eb',
      approver1Id: a1IdStr,
      approver1Name: a1NameStr,
      approver1Ids: parseApproverIds(dept.approver_1_ids || dept.approver1Ids || a1IdStr),
      approver1Names: parseApproverNames(dept.approver_1_names || dept.approver1Names || a1NameStr),
      approver2Id: a2IdStr,
      approver2Name: a2NameStr,
      approver2Ids: parseApproverIds(dept.approver_2_ids || dept.approver2Ids || a2IdStr),
      approver2Names: parseApproverNames(dept.approver_2_names || dept.approver2Names || a2NameStr),
      orgId: targetOrg,
      updatedAt: new Date().toISOString(),
    };
    try {
      await this.firestore.doc(`organizations/${targetOrg}/departments/${docId}`).set(payload, { merge: true });
      await this.syncAllDepartmentsToCloud(targetOrg);
      return { success: true, docId };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async deleteDepartmentFromCloud(deptId, orgId) {
    await this.init();
    if (!this.firestore) return { success: false };
    const targetOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const docId = `dept_${deptId}`;
    try {
      await this.firestore.doc(`organizations/${targetOrg}/departments/${docId}`).delete();
      await this.syncAllDepartmentsToCloud(targetOrg);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async saveLeaveRequestToCloud(request) {
    if (!request || !request.id) return { success: false, error: 'Invalid leave request object' };
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = (request.org_id || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const projectId = this.keyData ? this.keyData.project_id : 'officeattendancesystem-ddae3';
    const docId = `req_${request.id}`;
    const nowIso = new Date().toISOString();
    const { cleanUserId, payload } = this._buildLeaveRequestPayload(request, targetOrg, nowIso);
    const reqYear = parseInt((request.start_date || request.startDate || '').substring(0, 4), 10) || new Date().getFullYear();

    const syncBalanceAsync = () => {
      this.syncSingleEmployeeBalance(cleanUserId, reqYear, targetOrg).catch(e => {
        console.warn('[FIREBASE] Background balance sync on saveLeaveRequest error:', e.message);
      });
    };

    if (this.firestore) {
      try {
        const batch = this.firestore.batch();
        batch.set(this.firestore.doc(`organizations/${targetOrg}/leave_requests/${docId}`), payload, { merge: true });
        batch.set(this.firestore.doc(`leave_requests/${docId}`), payload, { merge: true });
        await batch.commit();
        await dbRun(`UPDATE leave_requests SET sync_status = 'SYNCED', cloud_synced_at = CURRENT_TIMESTAMP WHERE id = ?`, [request.id]);
        syncBalanceAsync();
        return { success: true, docId, orgId: targetOrg };
      } catch (adminErr) {
        console.warn('[FIREBASE] Admin batch save notice, fallback to REST:', adminErr.message);
      }
    }

    const writes = [
      {
        update: {
          name: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/leave_requests/${docId}`,
          fields: toFirestoreFields(payload)
        }
      },
      {
        update: {
          name: `projects/${projectId}/databases/(default)/documents/leave_requests/${docId}`,
          fields: toFirestoreFields(payload)
        }
      }
    ];

    try {
      await this._commitRestWrites(writes);
      await dbRun(`UPDATE leave_requests SET sync_status = 'SYNCED', cloud_synced_at = CURRENT_TIMESTAMP WHERE id = ?`, [request.id]);
      syncBalanceAsync();
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete Leave Request from Firestore across both organization partition and root mirror.
   */
  async deleteLeaveRequestFromCloud(orgId, requestId) {
    let actualOrg = orgId;
    let actualId = requestId;
    if (typeof orgId === 'number' || (typeof orgId === 'string' && /^\d+$/.test(orgId))) {
      actualId = orgId;
      actualOrg = requestId || 'DSOFFICE_LUNUGAMWEHERA';
    }
    const cleanId = String(actualId || '').replace(/^req_/, '').trim();
    if (!cleanId) return { success: false, error: 'Invalid requestId' };

    await this.init();
    const targetOrg = (actualOrg || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const docId = `req_${cleanId}`;

    if (this.firestore) {
      try {
        const batch = this.firestore.batch();
        batch.delete(this.firestore.doc(`organizations/${targetOrg}/leave_requests/${docId}`));
        batch.delete(this.firestore.doc(`leave_requests/${docId}`));
        await batch.commit();
        return { success: true, docId, orgId: targetOrg };
      } catch (adminErr) {
        console.warn('[FIREBASE] Admin batch delete notice, fallback to REST:', adminErr.message);
      }
    }

    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const projectId = this.keyData.project_id;
    const writes = [
      {
        delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/leave_requests/${docId}`
      },
      {
        delete: `projects/${projectId}/databases/(default)/documents/leave_requests/${docId}`
      }
    ];

    try {
      await this._commitRestWrites(writes);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Resets cloud sync flags in local SQLite database so all records can be re-synced.
   * Useful when switching organization partitions or re-populating Firestore.
   */
  async resetCloudSync(scope = 'all', orgId = null, options = {}) {
    const cleanOrg = (orgId && orgId !== 'ALL' && orgId !== 'all') ? String(orgId).trim().toUpperCase() : null;
    const orgConfig = await this.getOrganizationConfig(cleanOrg);
    const dateRange = options.allHistory ? { mode: 'all', startDate: null, endDate: null, label: 'All Historical Records' } : this.resolveSyncDateRange(orgConfig, options);

    if (scope === 'attendance' || scope === 'all') {
      const conds = [];
      const params = [];
      if (cleanOrg) {
        conds.push(`UPPER(TRIM(org_id)) = ?`);
        params.push(cleanOrg);
      }
      if (dateRange && dateRange.startDate) {
        conds.push(`substr(punch_time, 1, 10) >= ?`);
        params.push(dateRange.startDate);
      }
      if (dateRange && dateRange.endDate) {
        conds.push(`substr(punch_time, 1, 10) <= ?`);
        params.push(dateRange.endDate);
      }
      const whereClause = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
      await dbRun(`UPDATE attendance_records SET synced_to_cloud = 0, cloud_synced_at = NULL ${whereClause}`, params);
    }
    if (scope === 'employees' || scope === 'all') {
      if (cleanOrg) {
        await dbRun(`UPDATE employees SET synced_to_cloud = 0, cloud_synced_at = NULL WHERE UPPER(TRIM(org_id)) = ?`, [cleanOrg]);
      } else {
        await dbRun(`UPDATE employees SET synced_to_cloud = 0, cloud_synced_at = NULL`);
      }
    }
    // Also clear quota flag so a fresh attempt is permitted
    this.quotaExceeded = false;
    this.quotaExceededUntil = null;
    const stats = await getCloudSyncStats(cleanOrg, dateRange);
    return {
      success: true,
      dateRange,
      message: `Reset cloud sync status for ${scope}${cleanOrg ? ` (${cleanOrg})` : ''} [${dateRange.label}]. Records queued for cloud upload.`,
      stats
    };
  }

/**
   * Synchronize System & Organization Settings with Cloud Firestore
   * Firestore path: organizations/{orgId}/settings/system_config
   */
  async syncSettings(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig(options.orgId);
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way'; // 'two_way', 'upload', 'download'
    const docRef = this.firestore.doc(`organizations/${orgId}/settings/system_config`);

    const keysToSync = PARTITION_SETTING_KEYS;

    let downloaded = 0;
    let uploaded = 0;

    try {
      if (direction === 'two_way' || direction === 'download') {
        const docSnap = await docRef.get();
        if (docSnap.exists) {
          const cloudData = docSnap.data();
          const settingsToUpsert = {};
          keysToSync.forEach(k => {
            if (cloudData[k] !== undefined && cloudData[k] !== null) {
              settingsToUpsert[k] = String(cloudData[k]);
            }
          });
          if (Object.keys(settingsToUpsert).length > 0) {
            await upsertPartitionSettings(orgId, settingsToUpsert);
            const resolvedName = settingsToUpsert.org_name || settingsToUpsert.firestore_org_name;
            if (resolvedName) {
              await savePartition({ org_id: orgId, org_name: resolvedName }).catch(() => {});
            }
            // Keep legacy settings table mirrored ONLY if this orgId is the active partition
            const activeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
            if (activeRow && String(activeRow.value || '').trim().toUpperCase() === orgId) {
              await upsertSettings(settingsToUpsert);
            }
            downloaded = Object.keys(settingsToUpsert).length;
          }
        }
      }

      if (direction === 'two_way' || direction === 'upload') {
        // Strictly read ONLY partition-scoped settings for orgId (never upload another org's global settings!)
        const localSettings = await getPartitionSettingsMap(orgId, keysToSync);
        if (Object.keys(localSettings).length > 0) {
          const nowIso = new Date().toISOString();
          const payload = {
            ...localSettings,
            organizationId: orgId,
            updatedAt: nowIso
          };
          if (direction === 'upload') {
            // Replace cloud settings document with current partition settings
            await docRef.set(payload);
          } else {
            await docRef.set(payload, { merge: true });
          }
          uploaded = Object.keys(localSettings).length;
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloaded,
        uploaded,
        message: `Settings synchronized (${direction}): ${downloaded} downloaded, ${uploaded} uploaded.`
      };
    } catch (err) {
      console.error('[FIREBASE] syncSettings error:', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Saves a partition's signed license key to Cloud Firestore under:
   *  - organizations/{orgId}/settings/license (dedicated license doc)
   *  - organizations/{orgId} (root partition metadata mirror)
   */
  async savePartitionLicenseToCloud(orgId, licenseString, verificationResult = null) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }

    const cleanOrg = String(orgId || '').trim().toUpperCase();
    const cleanKey = String(licenseString || '').trim();
    if (!cleanOrg || !cleanKey) {
      return { success: false, error: 'Organization ID and license key are required' };
    }

    try {
      const { verifyLicense } = require('./licenseService');
      const check = verificationResult || verifyLicense(cleanKey, cleanOrg);
      const payload = check?.payload || {};
      const nowIso = new Date().toISOString();

      const licDoc = {
        organizationId: cleanOrg,
        orgName: payload.orgName || cleanOrg.replace(/_/g, ' '),
        licenseKey: cleanKey,
        licenseId: payload.licenseId || null,
        plan: payload.plan || 'Standard Edition',
        validFrom: payload.validFrom || null,
        validUntil: payload.validUntil || null,
        durationDays: payload.durationDays || null,
        issuedAt: payload.issuedAt || nowIso,
        status: check?.status || (check?.valid ? 'ACTIVE' : 'EXPIRED'),
        valid: Boolean(check?.valid),
        updatedAt: nowIso
      };

      await this.firestore.doc(`organizations/${cleanOrg}/settings/license`).set(licDoc, { merge: true });
      await this.firestore.doc(`organizations/${cleanOrg}`).set({
        organizationId: cleanOrg,
        licenseKey: cleanKey,
        licenseId: licDoc.licenseId,
        licensePlan: licDoc.plan,
        licenseValidFrom: licDoc.validFrom,
        licenseValidUntil: licDoc.validUntil,
        licenseStatus: licDoc.status,
        licenseUpdatedAt: nowIso,
        updatedAt: nowIso
      }, { merge: true });

      console.log(`[FIREBASE] Saved license (${licDoc.licenseId || 'KEY'}, validUntil=${licDoc.validUntil || 'N/A'}) to cloud partition: ${cleanOrg}`);
      return { success: true, orgId: cleanOrg, license: licDoc };
    } catch (err) {
      console.warn(`[FIREBASE] savePartitionLicenseToCloud(${cleanOrg}) notice:`, err.message);
      return { success: false, error: err.message, orgId: cleanOrg };
    }
  }

  /**
   * Two-way synchronizes a partition's signed license between Cloud Firestore
   * (organizations/{orgId}/settings/license) and local SQLite (organization_partitions + settings).
   */
  async syncPartitionLicense(options = {}) {
    await this.init();
    if (!this.firestore) {
      return { success: false, error: 'Firebase Firestore is not configured or offline' };
    }

    const orgConfig = await this.getOrganizationConfig(options.orgId);
    const orgId = String(options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way'; // 'two_way', 'upload', 'download'

    const { verifyLicense, invalidateLicenseCache } = require('./licenseService');
    const { getPartitionLicense, savePartitionLicense } = require('./db');

    const isBetterLicense = (candidate, current) => {
      if (!candidate || !candidate.payload) return false;
      if (!current || !current.payload) return true;
      if (candidate.valid && !current.valid) return true;
      if (!candidate.valid && current.valid) return false;
      const candUntil = String(candidate.payload.validUntil || '');
      const currUntil = String(current.payload.validUntil || '');
      if (candUntil !== currUntil) return candUntil > currUntil;
      const candIssued = String(candidate.payload.issuedAt || '');
      const currIssued = String(current.payload.issuedAt || '');
      return candIssued > currIssued;
    };

    try {
      // 1. Read local license for this partition (fallback to active global license if matching orgId)
      let localKey = await getPartitionLicense(orgId);
      if (!localKey) {
        const activeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
        const activeOrg = String(activeRow?.value || '').trim().toUpperCase();
        const sysRow = await dbGet(`SELECT value FROM settings WHERE key = 'system_license_data'`);
        if (sysRow?.value && (!activeOrg || activeOrg === orgId)) {
          const sysCheck = verifyLicense(sysRow.value, orgId);
          const licOrg = String(sysCheck?.payload?.orgId || '').trim().toUpperCase();
          if (!licOrg || licOrg === orgId || licOrg === '*' || licOrg === 'ALL') {
            localKey = sysRow.value;
          }
        }
      }
      const localCheck = localKey ? verifyLicense(localKey, orgId) : null;

      // 2. Read cloud license from organizations/{orgId}/settings/license (fallback to partition root doc)
      let cloudKey = null;
      if (direction === 'two_way' || direction === 'download' || direction === 'upload') {
        const licSnap = await this.firestore.doc(`organizations/${orgId}/settings/license`).get();
        if (licSnap.exists && licSnap.data()?.licenseKey) {
          cloudKey = String(licSnap.data().licenseKey).trim();
        } else {
          const orgSnap = await this.firestore.doc(`organizations/${orgId}`).get();
          if (orgSnap.exists && orgSnap.data()?.licenseKey) {
            cloudKey = String(orgSnap.data().licenseKey).trim();
          }
        }
      }
      const cloudCheck = cloudKey ? verifyLicense(cloudKey, orgId) : null;

      let downloaded = 0;
      let uploaded = 0;

      // 3. Download cloud license -> local SQLite when cloud has a valid/newer license
      if ((direction === 'two_way' || direction === 'download') && cloudKey && cloudCheck && cloudCheck.payload) {
        const shouldAdoptCloud = (direction === 'download' && cloudCheck.valid)
          || isBetterLicense(cloudCheck, localCheck);

        if (shouldAdoptCloud && cloudKey !== localKey) {
          await savePartitionLicense(orgId, cloudKey);
          const activeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
          const activeOrg = String(activeRow?.value || '').trim().toUpperCase();
          if (!activeOrg || activeOrg === orgId) {
            await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('system_license_data', ?)`, [cloudKey]);
            await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('system_license_status', ?)`, [cloudCheck.status || 'ACTIVE']);
          }
          invalidateLicenseCache();
          downloaded = 1;
          localKey = cloudKey;
          console.log(`[FIREBASE] Downloaded cloud license for partition ${orgId} (validUntil=${cloudCheck.payload.validUntil}, status=${cloudCheck.status}).`);
        }
      }

      // 4. Upload local license -> Cloud Firestore when local has a license and cloud is missing or older
      if ((direction === 'two_way' || direction === 'upload') && localKey && localCheck && localCheck.payload) {
        const shouldUpload = direction === 'upload'
          || !cloudKey
          || isBetterLicense(localCheck, cloudCheck);

        if (shouldUpload && (direction === 'upload' || localKey !== cloudKey)) {
          const upRes = await this.savePartitionLicenseToCloud(orgId, localKey, localCheck);
          if (upRes.success) uploaded = 1;
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloaded,
        uploaded,
        message: downloaded > 0
          ? `License updated from cloud partition (${orgId}).`
          : (uploaded > 0 ? `License uploaded to cloud partition (${orgId}).` : `License already in sync for ${orgId}.`)
      };
    } catch (err) {
      console.warn(`[FIREBASE] syncPartitionLicense(${orgId}) notice:`, err.message);
      return { success: false, orgId, error: err.message };
    }
  }

  /**
   * Complete Disaster Recovery / Restore Database from Cloud Partition
   * Restores all metadata and attendance logs from a selected start date
   */
  async restoreDatabaseFromCloud(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const fromDate = (options.fromDate || '2026-01-01').slice(0, 10);
    const includeMetadata = options.includeMetadata !== false;
    const includeAttendance = options.includeAttendance !== false;

    const results = {
      settings: 0,
      shifts: 0,
      holidays: 0,
      leaveCategories: 0,
      employees: 0,
      systemUsers: 0,
      attendance: 0
    };

    this.isSyncing = true;
    this.syncProgress = {
      isSyncing: true,
      state: 'RESTORING',
      percent: 5,
      message: `Connecting to Cloud Partition ${orgId}...`,
      updatedAt: new Date().toISOString()
    };
    this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

    try {
      if (includeMetadata) {
        // 1. Settings & Partition License
        this.syncProgress.message = 'Restoring system settings and license from cloud...';
        this.syncProgress.percent = 10;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const setRes = await this.syncSettings({ orgId, direction: 'download' });
        results.settings = setRes.downloaded || 0;
        const licRestoreRes = await this.syncPartitionLicense({ orgId, direction: 'download' });
        results.license = licRestoreRes.downloaded || 0;

        // 2. Working Shifts
        this.syncProgress.message = 'Restoring working shifts from cloud...';
        this.syncProgress.percent = 20;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const shiftRes = await this.syncWorkingShifts({ orgId, direction: 'download' });
        results.shifts = shiftRes.downloaded || 0;

        // 3. Holidays
        this.syncProgress.message = 'Restoring holidays from cloud...';
        this.syncProgress.percent = 30;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const holRes = await this.syncHolidays({ orgId, direction: 'download' });
        results.holidays = holRes.downloaded || 0;

        // 4. Leave Categories & Types
        this.syncProgress.message = 'Restoring leave categories and policies from cloud...';
        this.syncProgress.percent = 40;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const leaveRes = await this.syncLeaveManagement({ orgId, direction: 'download' });
        results.leaveCategories = leaveRes.downloaded || 0;

        // 5. Employees Directory
        this.syncProgress.message = 'Restoring employee directory from cloud...';
        this.syncProgress.percent = 50;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const empSnapshot = await this.firestore.collection(`organizations/${orgId}/employees`).get();
        if (!empSnapshot.empty) {
          const empList = empSnapshot.docs.map(d => d.data());
          const empRes = await upsertEmployeesFromCloud(empList, orgId);
          results.employees = empRes.inserted || 0;
        }

        // 6. System Users
        this.syncProgress.message = 'Restoring system users from cloud...';
        this.syncProgress.percent = 60;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        const usersSnapshot = await this.firestore.collection(`organizations/${orgId}/system_users`).get();
        if (!usersSnapshot.empty) {
          const usersList = usersSnapshot.docs.map(d => d.data());
          const usersRes = await upsertSystemUsersFromCloud(usersList, orgId);
          results.systemUsers = usersRes.inserted || 0;
        }
      }

      if (includeAttendance) {
        // 7. Attendance Logs from selected date
        this.syncProgress.message = `Restoring attendance logs from ${fromDate} to today...`;
        this.syncProgress.percent = 70;
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

        const attCol = this.firestore.collection(`organizations/${orgId}/attendance`);
        const snapshot = await attCol
          .where('punchDate', '>=', fromDate)
          .orderBy('punchDate', 'asc')
          .get();

        if (!snapshot.empty) {
          const cloudRecords = [];
          snapshot.forEach(doc => {
            const d = doc.data();
            cloudRecords.push({
              user_id: d.rawUserId || d.userId,
              punch_time: d.punchTime,
              verify_mode: d.verifyMode !== undefined ? d.verifyMode : 15,
              verify_name: d.verifyName || 'Biometric',
              punch_state: d.punchState !== undefined ? d.punchState : 0,
              punch_state_name: d.punchStateName || 'Punch',
              work_code: d.workCode || 0,
              temperature: d.temperature !== undefined ? d.temperature : null,
              mask_status: d.maskStatus !== undefined ? d.maskStatus : null,
              device_ip: d.deviceIp || 'Cloud Firestore',
              device_sn: d.deviceSn || '',
              source: d.source || 'CLOUD_RESTORE',
              org_id: (d.organizationId || orgId).trim().toUpperCase()
            });
          });

          this.syncProgress.message = `Inserting ${cloudRecords.length} attendance logs into SQLite...`;
          this.syncProgress.percent = 85;
          this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

          const insertRes = await insertAttendanceFromCloud(cloudRecords, orgId);
          results.attendance = insertRes.inserted || 0;
        }
      }

      this.syncProgress = {
        isSyncing: false,
        state: 'COMPLETE',
        percent: 100,
        message: `Database restored from cloud successfully! Restored ${results.employees} employees, ${results.shifts} shifts, ${results.holidays} holidays, and ${results.attendance} attendance logs (From: ${fromDate}).`,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      return {
        success: true,
        orgId,
        fromDate,
        results,
        message: `Cloud Disaster Recovery complete! Restored ${results.employees} employees, ${results.settings} settings, and ${results.attendance} attendance logs.`
      };
    } catch (err) {
      console.error('[FIREBASE] restoreDatabaseFromCloud error:', err.message);
      this.syncProgress = {
        isSyncing: false,
        state: 'ERROR',
        percent: 0,
        message: `Restore failed: ${err.message}`,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
      return { success: false, error: err.message };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Consolidated two-way cloud-first sync for system users
   */
  async twoWaySyncSystemUsers(orgId) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const targetOrg = orgId || (await this.getOrganizationConfig()).orgId || 'DSOFFICE_LUNUGAMWEHERA';

    // 1. Download from Cloud Firestore first
    const pullRes = await this.syncSystemUsersFromCloud(targetOrg);

    // 2. Upload any local users to Cloud
    const pushRes = await this.syncSystemUsersToCloud(targetOrg);

    return {
      success: (pullRes.success !== false) && (pushRes.success !== false),
      downloaded: pullRes.count || 0,
      uploaded: pushRes.count || 0,
      orgId: targetOrg
    };
  }

  /**
   * Synchronize Terminals Fleet for an organization partition (two-way, upload, or download).
   * Firestore path: organizations/{orgId}/terminals/term_{cleanIp}
   */
  async syncTerminals(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    let downloaded = 0;
    let uploaded = 0;

    try {
      // 1. Download from Cloud Firestore if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        const snap = await this.firestore.collection(`organizations/${orgId}/terminals`).get();
        if (!snap.empty) {
          for (const doc of snap.docs) {
            const data = doc.data();
            await upsertTerminalFromCloud(data, orgId);
            downloaded++;
          }
        }
      }

      // 2. Upload local terminals strictly belonging to orgId if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const terminals = await getAllTerminals(orgId);
        if (terminals && terminals.length > 0) {
          const writes = [];
          for (const t of terminals) {
            const cleanIp = String(t.ip || '').replace(/[^0-9a-zA-Z]/g, '_');
            const docId = `term_${cleanIp}`;
            const payload = {
              name: t.name,
              ip: t.ip,
              port: t.port || 4370,
              commKey: t.comm_key || '0',
              model: t.model || 'Auto-Detect',
              serialNumber: t.serial_number || '',
              firmware: t.firmware || '',
              location: t.location || '',
              isEnabled: Boolean(t.is_enabled),
              autoSync: Boolean(t.auto_sync),
              status: t.status || 'OFFLINE',
              userCount: t.user_count || 0,
              logCount: t.log_count || 0,
              organizationId: orgId,
              updatedAt: nowIso
            };
            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/terminals/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
          }
          if (writes.length > 0) {
            await this._commitRestWrites(writes);
            uploaded = writes.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloaded,
        uploaded
      };
    } catch (err) {
      console.warn(`[FIREBASE] Terminals sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Synchronize user-defined employee groups for an organization partition (two-way, upload, or download).
   * Firestore path: organizations/{orgId}/employee_groups/group_{groupId}
   */
  async syncEmployeeGroups(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    let downloaded = 0;
    let uploaded = 0;

    try {
      // 1. Download from Cloud Firestore if 'two_way' or 'download'
      if (direction === 'two_way' || direction === 'download') {
        const snap = await this.firestore.collection(`organizations/${orgId}/employee_groups`).get();
        if (!snap.empty) {
          for (const doc of snap.docs) {
            const data = doc.data();
            await upsertEmployeeGroupFromCloud(data, orgId);
            downloaded++;
          }
        }
      }

      // 2. Upload local employee groups to Cloud Firestore if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const groups = await getEmployeeGroups(orgId);
        if (groups && groups.length > 0) {
          const writes = [];
          const groupIds = [];
          for (const g of groups) {
            const docId = `group_${g.id}`;
            const payload = {
              id: g.id,
              name: g.name,
              description: g.description || '',
              color: g.color || '#3b82f6',
              organizationId: orgId,
              updatedAt: nowIso
            };
            writes.push({
              update: {
                name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/employee_groups/${docId}`,
                fields: toFirestoreFields(payload)
              }
            });
            groupIds.push(g.id);
          }
          if (writes.length > 0) {
            await this._commitRestWrites(writes);
            await markEmployeeGroupsCloudSynced(groupIds);
            uploaded = groupIds.length;
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloaded,
        uploaded
      };
    } catch (err) {
      console.warn(`[FIREBASE] Employee groups sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Delete an Employee from Cloud Firestore (and optionally their cloud attendance records)
   * Firestore path: organizations/{orgId}/employees/{cleanUserId}
   */
  async deleteEmployeeFromCloud(userId, orgId = null, deleteAttendance = false) {
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = (orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const cleanUserId = String(userId || '').replace(/[\x00-\x1F\x7F-\x9F\/]/g, '_').trim();
    if (!cleanUserId) return { success: false, error: 'Invalid userId' };

    try {
      if (this.firestore) {
        await this.firestore.doc(`organizations/${targetOrg}/employees/${cleanUserId}`).delete();
        if (deleteAttendance) {
          const attSnap = await this.firestore
            .collection(`organizations/${targetOrg}/attendance`)
            .where('userId', '==', cleanUserId)
            .get();
          if (!attSnap.empty) {
            const chunks = [];
            let batch = this.firestore.batch();
            let count = 0;
            attSnap.docs.forEach(doc => {
              batch.delete(doc.ref);
              count++;
              if (count === 450) {
                chunks.push(batch.commit());
                batch = this.firestore.batch();
                count = 0;
              }
            });
            if (count > 0) chunks.push(batch.commit());
            await Promise.all(chunks);
          }
        }
        return { success: true, userId: cleanUserId, orgId: targetOrg };
      }

      const projectId = this.keyData.project_id;
      await this._commitRestWrites([{
        delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/employees/${cleanUserId}`
      }]);
      return { success: true, userId: cleanUserId, orgId: targetOrg };
    } catch (err) {
      console.warn(`[FIREBASE] Delete employee (${cleanUserId}) notice: ${err.message}`);
      return { success: false, error: err.message, orgId: targetOrg };
    }
  }

  /**
   * Delete a Biometric Terminal from Cloud Firestore
   * Firestore path: organizations/{orgId}/terminals/term_{cleanIp}
   */
  async deleteTerminalFromCloud(terminalIp, orgId = null) {
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = (orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const cleanIp = String(terminalIp || '').replace(/[^0-9a-zA-Z]/g, '_');
    if (!cleanIp) return { success: false, error: 'Invalid terminal IP' };
    const docId = `term_${cleanIp}`;

    try {
      if (this.firestore) {
        await this.firestore.doc(`organizations/${targetOrg}/terminals/${docId}`).delete();
        return { success: true, docId, orgId: targetOrg };
      }

      const projectId = this.keyData.project_id;
      await this._commitRestWrites([{
        delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/terminals/${docId}`
      }]);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      console.warn(`[FIREBASE] Delete terminal (${docId}) notice: ${err.message}`);
      return { success: false, error: err.message, orgId: targetOrg };
    }
  }

  /**
   * Delete an Employee Group from Cloud Firestore
   * Firestore path: organizations/{orgId}/employee_groups/group_{groupId}
   */
  async deleteEmployeeGroupFromCloud(groupId, orgId = null) {
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };

    const orgConfig = await this.getOrganizationConfig();
    const targetOrg = (orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const docId = `group_${groupId}`;

    try {
      if (this.firestore) {
        await this.firestore.doc(`organizations/${targetOrg}/employee_groups/${docId}`).delete();
        return { success: true, docId, orgId: targetOrg };
      }

      const projectId = this.keyData.project_id;
      await this._commitRestWrites([{
        delete: `projects/${projectId}/databases/(default)/documents/organizations/${targetOrg}/employee_groups/${docId}`
      }]);
      return { success: true, docId, orgId: targetOrg };
    } catch (err) {
      console.warn(`[FIREBASE] Delete employee group (${docId}) notice: ${err.message}`);
      return { success: false, error: err.message, orgId: targetOrg };
    }
  }

  /**
   * Synchronize Leave Requests for an organization partition (two-way, upload, or download).
   * Firestore path: organizations/{orgId}/leave_requests/req_{requestId}
   */
  async syncLeaveRequests(options = {}) {
    await this.init();
    if (!this.keyData && !this.firestore) return { success: false, error: 'Firebase is not configured' };
    const orgConfig = await this.getOrganizationConfig();
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const direction = options.direction || 'two_way';
    const projectId = this.keyData ? this.keyData.project_id : null;
    const nowIso = new Date().toISOString();

    let downloaded = 0;
    let uploaded = 0;

    try {
      // 1. Download from Cloud Firestore if 'two_way' or 'download'
      if ((direction === 'two_way' || direction === 'download') && this.firestore) {
        const snap = await this.firestore.collection(`organizations/${orgId}/leave_requests`).get();
        if (!snap.empty) {
          const reqList = snap.docs.map(d => ({ docId: d.id, ...d.data() }));
          const res = await upsertLeaveRequestsFromCloud(reqList, orgId);
          downloaded = res.inserted || 0;
          if (res.affectedBalances && res.affectedBalances.length > 0) {
            await this._syncAffectedBalances(res.affectedBalances);
          }
        }
      }

      // 2. Upload local leave requests to Cloud Firestore if 'two_way' or 'upload'
      if (direction === 'two_way' || direction === 'upload') {
        const requests = await getLeaveRequests({ orgId, limit: 500 });
        if (requests && requests.length > 0) {
          const batchSize = 50;
          for (let i = 0; i < requests.length; i += batchSize) {
            if (this.stopRequested) break;
            const slice = requests.slice(i, i + batchSize);
            const built = slice.map(r => ({
              id: r.id,
              docId: `req_${r.id}`,
              payload: this._buildLeaveRequestPayload(r, orgId, nowIso).payload
            }));

            let committed = false;
            if (this.firestore) {
              try {
                const batch = this.firestore.batch();
                for (const item of built) {
                  batch.set(this.firestore.doc(`organizations/${orgId}/leave_requests/${item.docId}`), item.payload, { merge: true });
                  batch.set(this.firestore.doc(`leave_requests/${item.docId}`), item.payload, { merge: true });
                }
                await batch.commit();
                committed = true;
              } catch (adminErr) {
                console.warn('[FIREBASE] Admin batch leave_requests upload notice, fallback to REST:', adminErr.message);
              }
            }

            if (!committed && projectId) {
              const writes = [];
              for (const item of built) {
                writes.push({
                  update: {
                    name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/leave_requests/${item.docId}`,
                    fields: toFirestoreFields(item.payload)
                  }
                });
                writes.push({
                  update: {
                    name: `projects/${projectId}/databases/(default)/documents/leave_requests/${item.docId}`,
                    fields: toFirestoreFields(item.payload)
                  }
                });
              }
              if (writes.length > 0) {
                await this._commitRestWrites(writes);
                committed = true;
              }
            }

            if (committed) {
              const ids = built.map(item => item.id).filter(Boolean);
              if (ids.length > 0) {
                await dbRun(
                  `UPDATE leave_requests SET sync_status = 'SYNCED', cloud_synced_at = CURRENT_TIMESTAMP WHERE id IN (${ids.map(() => '?').join(',')})`,
                  ids
                );
              }
              uploaded += slice.length;
            }
          }
        }
      }

      return {
        success: true,
        orgId,
        direction,
        downloaded,
        uploaded
      };
    } catch (err) {
      console.warn(`[FIREBASE] Leave requests sync notice: ${err.message}`);
      return { success: false, error: err.message, orgId };
    }
  }

  /**
   * Internal helper for two-way attendance sync, supporting write-minimization and cloud-first deduplication.
   */
  async twoWaySyncAttendance(options = {}) {
    await this.init();
    if (!this.keyData) return { success: false, error: 'Firebase credentials missing' };

    const orgConfig = await this.getOrganizationConfig(options.orgId);
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const orgName = options.orgName || orgConfig.orgName || 'General Organization';
    const direction = options.direction || 'two_way'; // 'two_way', 'download', 'upload'
    const projectId = this.keyData.project_id;
    const nowIso = new Date().toISOString();

    const today = new Date().toISOString().slice(0, 10);
    const startDate = (options.startDate || today).slice(0, 10);
    const endDate = (options.endDate || today).slice(0, 10);

    let downloadedCount = 0;
    let newInsertedCount = 0;
    let totalUploaded = 0;
    let writesSavedCount = 0;

    const cloudDocIds = new Set();

    // 1. Download from Cloud Firestore for date range
    if (direction === 'two_way' || direction === 'download') {
      const attCol = this.firestore.collection(`organizations/${orgId}/attendance`);
      const snapshot = await attCol
        .where('punchDate', '>=', startDate)
        .where('punchDate', '<=', endDate)
        .get();

      const cloudRecords = [];
      snapshot.forEach(doc => {
        cloudDocIds.add(doc.id);
        const d = doc.data();
        cloudRecords.push({
          user_id: d.rawUserId || d.userId,
          punch_time: d.punchTime,
          verify_mode: d.verifyMode !== undefined ? d.verifyMode : 15,
          verify_name: d.verifyName || 'Biometric',
          punch_state: d.punchState !== undefined ? d.punchState : 0,
          punch_state_name: d.punchStateName || 'Punch',
          work_code: d.workCode || 0,
          temperature: d.temperature !== undefined ? d.temperature : null,
          mask_status: d.maskStatus !== undefined ? d.maskStatus : null,
          device_ip: d.deviceIp || 'Cloud Firestore',
          device_sn: d.deviceSn || '',
          source: d.source || 'CLOUD_SYNC',
          org_id: (d.organizationId || orgId).trim().toUpperCase()
        });
      });

      downloadedCount = cloudRecords.length;

      // Insert new cloud punches into SQLite with explicit orgId
      if (cloudRecords.length > 0) {
        const insertRes = await insertAttendanceFromCloud(cloudRecords, orgId);
        newInsertedCount = insertRes.inserted || 0;
      }
    }

    // 2. Upload local records strictly belonging to orgId AND within startDate..endDate (skipped when direction === 'download')
    if (direction === 'two_way' || direction === 'upload') {
      const localRecords = await getAttendanceByDateRange(startDate, endDate, false, orgId);
      const unsyncedFallback = await getUnsyncedAttendance(500, orgId, { startDate, endDate });
      const combinedMap = new Map();
      localRecords.forEach(r => combinedMap.set(r.id, r));
      unsyncedFallback.forEach(r => combinedMap.set(r.id, r));
      const allRecordsToConsider = Array.from(combinedMap.values()).filter(
        r => String(r.org_id || '').trim().toUpperCase() === orgId
      );

      const batchSize = 50;
      for (let i = 0; i < allRecordsToConsider.length; i += batchSize) {
        if (this.stopRequested) break;
        const batch = allRecordsToConsider.slice(i, i + batchSize);
        const writes = [];
        const syncedIds = [];
        const alreadyInCloudIds = [];

        for (const rec of batch) {
          const rawUserId = String(rec.user_id || '').trim();
          const cleanUserId = rawUserId.replace(/[\x00-\x1F\x7F-\x9F\/]/g, '_').trim() || 'USER';
          const punchKey = this._formatPunchKey(rec.punch_time);
          const docId = `${orgId}_${cleanUserId}_${punchKey}`;

          // If punch already exists in cloud, skip billable write!
          if (cloudDocIds.has(docId)) {
            alreadyInCloudIds.push(rec.id);
            writesSavedCount++;
            continue;
          }

          const punchEpoch = Date.parse(rec.punch_time) || Date.now();
          const punchIso = new Date(punchEpoch).toISOString();
          const punchDate = rec.punch_time ? String(rec.punch_time).slice(0, 10) : punchIso.slice(0, 10);

          const payload = {
            id: docId,
            organizationId: orgId,
            organizationName: orgName,
            userId: cleanUserId,
            rawUserId: rawUserId,
            employeeName: rec.employee_name || '',
            department: rec.department || 'General',
            role: rec.role || 'Staff',
            serviceId: rec.employee_service_id || '',
            cardNo: rec.card_no || '',
            punchTime: rec.punch_time,
            punchIso,
            punchEpoch,
            punchDate,
            verifyMode: rec.verify_mode !== undefined ? rec.verify_mode : 15,
            verifyName: rec.verify_name || 'Biometric',
            punchState: rec.punch_state !== undefined ? rec.punch_state : 0,
            punchStateName: rec.punch_state_name || 'Punch',
            workCode: rec.work_code || 0,
            temperature: rec.temperature !== null ? rec.temperature : null,
            maskStatus: rec.mask_status !== null ? rec.mask_status : null,
            deviceIp: rec.device_ip || '192.168.10.15',
            deviceSn: rec.device_sn || '',
            source: rec.source || 'DIRECT_SYNC',
            syncedAt: nowIso
          };

          writes.push({
            update: {
              name: `projects/${projectId}/databases/(default)/documents/organizations/${orgId}/attendance/${docId}`,
              fields: toFirestoreFields(payload)
            }
          });
          syncedIds.push(rec.id);
        }

        if (alreadyInCloudIds.length > 0) {
          await markAttendanceCloudSynced(alreadyInCloudIds);
        }

        if (writes.length > 0) {
          if (this.stopRequested) break;
          await this._commitRestWrites(writes);
          await markAttendanceCloudSynced(syncedIds);
          totalUploaded += syncedIds.length;
        }
        if (this.stopRequested) break;
      }
    }

    this.writesSavedCount = (this.writesSavedCount || 0) + writesSavedCount;

    return {
      success: true,
      orgId,
      startDate,
      endDate,
      downloaded: downloadedCount,
      newInserted: newInsertedCount,
      uploaded: totalUploaded,
      writesSaved: writesSavedCount
    };
  }

  /**
   * Master Cloud-First Bidirectional Synchronization across all operational domains:
   * 1. Settings & Terminal Fleet
   * 2. System Users (admin, manager, staff)
   * 3. Metadata (employees, groups, shifts, holidays, leave policies & requests)
   * 4. Attendance Records
   *
   * Guaranteed Cloud-First: checks and merges cloud updates first, then uploads new local diffs.
   * Highly optimized for multi-server deployments and Google Cloud Firestore free-tier quotas.
   */
  async syncAllCloudFirst(options = {}) {
    this._resetStaleSyncLockIfNeeded();
    if (this.isSyncing) {
      return { success: false, inProgress: true, message: 'Sync already in progress', syncProgress: this.syncProgress };
    }

    await this.init();

    if (!this.keyData) {
      return { success: false, offline: true, error: 'Firebase credentials are not configured' };
    }

    const orgConfig = await this.getOrganizationConfig(options.orgId);
    const orgId = (options.orgId || orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const orgName = options.orgName || orgConfig.orgName || 'General Organization';
    const reason = options.reason || 'MANUAL';
    const force = Boolean(options.force);
    const isBackgroundReason = (reason === 'BACKGROUND_TIMER' || reason === 'AUTO' || reason === 'LIVE_SYNC');
    if (isBackgroundReason && this.pausedByUser && !force) {
      return {
        success: false,
        paused: true,
        stopped: true,
        message: 'Cloud sync is paused by user',
        syncProgress: this.syncProgress
      };
    }
    if (force || reason === 'MANUAL') {
      this.pausedByUser = false;
    }
    const rawDir = String(options.direction || options.forceDirection || 'two_way').trim().toLowerCase();
    const direction = ['download', 'upload', 'two_way'].includes(rawDir) ? rawDir : 'two_way';
    const isDownloadOnly = direction === 'download';

    if (!orgConfig.enabled && !force) {
      return { success: false, message: 'Cloud Firestore sync is disabled in settings' };
    }

    if (!isDownloadOnly && this.quotaExceeded && this.quotaExceededUntil && Date.now() < this.quotaExceededUntil && !force) {
      return { success: false, quotaExceeded: true, message: 'In Firestore quota backoff cooldown' };
    }

    this.isSyncing = true;
    this.stopRequested = false;
    this.syncStartTime = Date.now();

    const summary = {
      settings: { downloaded: 0, uploaded: 0 },
      license: { downloaded: 0, uploaded: 0 },
      terminals: { downloaded: 0, uploaded: 0 },
      systemUsers: { downloaded: 0, uploaded: 0 },
      employees: { downloaded: 0, uploaded: 0 },
      employeeGroups: { downloaded: 0, uploaded: 0 },
      shifts: { downloaded: 0, uploaded: 0 },
      holidays: { downloaded: 0, uploaded: 0 },
      leaveCategories: { downloaded: 0, uploaded: 0 },
      leaveBalances: { downloaded: 0, uploaded: 0 },
      leaveRequests: { downloaded: 0, uploaded: 0 },
      attendance: { downloaded: 0, newInserted: 0, uploaded: 0, writesSaved: 0 }
    };

    const updateProgress = (percent, message, dir = 'download') => {
      if (this.stopRequested) return;
      this.syncProgress = {
        isSyncing: true,
        state: 'SYNCING',
        direction: dir,
        action: dir === 'upload' ? 'UPLOADING' : 'DOWNLOADING',
        percent,
        message,
        summary,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
    };

    try {
      updateProgress(5, `Starting ${isDownloadOnly ? 'Cloud Download' : 'Cloud-First Master Sync'} for ${orgName} (${orgId})...`);

      // ----------------------------------------------------------------------
      // PHASE 1: SETTINGS & TERMINALS (Cloud-First)
      // ----------------------------------------------------------------------
      updateProgress(10, `${isDownloadOnly ? 'Downloading' : 'Checking & synchronizing'} system settings and terminal fleet...`);
      const setRes = await this.syncSettings({ orgId, direction });
      summary.settings.downloaded = setRes.downloaded || 0;
      summary.settings.uploaded = setRes.uploaded || 0;

      const licRes = await this.syncPartitionLicense({ orgId, direction });
      summary.license.downloaded = licRes.downloaded || 0;
      summary.license.uploaded = licRes.uploaded || 0;

      const termRes = await this.syncTerminals({ orgId, direction });
      summary.terminals.downloaded = termRes.downloaded || 0;
      summary.terminals.uploaded = termRes.uploaded || 0;

      if (this.stopRequested) throw new Error('Sync stopped by user');

      // ----------------------------------------------------------------------
      // PHASE 2: SYSTEM USERS (Cloud-First)
      // ----------------------------------------------------------------------
      updateProgress(25, `${isDownloadOnly ? 'Downloading' : 'Checking & synchronizing'} system users (admin, manager, staff)...`);
      if (isDownloadOnly) {
        const pullUsers = await this.syncSystemUsersFromCloud(orgId);
        summary.systemUsers.downloaded = pullUsers.count || 0;
        summary.systemUsers.uploaded = 0;
      } else if (direction === 'upload') {
        const pushUsers = await this.syncSystemUsersToCloud(orgId);
        summary.systemUsers.downloaded = 0;
        summary.systemUsers.uploaded = pushUsers.count || 0;
      } else {
        const userRes = await this.twoWaySyncSystemUsers(orgId);
        summary.systemUsers.downloaded = userRes.downloaded || 0;
        summary.systemUsers.uploaded = userRes.uploaded || 0;
      }

      if (this.stopRequested) throw new Error('Sync stopped by user');

      // ----------------------------------------------------------------------
      // PHASE 3: METADATA (Employees, Groups, Shifts, Holidays, Leave System)
      // ----------------------------------------------------------------------
      updateProgress(40, `${isDownloadOnly ? 'Downloading' : 'Checking & synchronizing'} employee profiles and metadata...`);
      const empRes = await this.syncEmployees({ orgId, direction });
      summary.employees.downloaded = empRes.downloaded || 0;
      summary.employees.uploaded = isDownloadOnly ? 0 : (empRes.uploaded || 0);

      const grpRes = await this.syncEmployeeGroups({ orgId, direction });
      summary.employeeGroups.downloaded = grpRes.downloaded || 0;
      summary.employeeGroups.uploaded = grpRes.uploaded || 0;

      await this.twoWaySyncDepartments(orgId).catch(() => {});

      updateProgress(55, `${isDownloadOnly ? 'Downloading' : 'Checking & synchronizing'} working shifts and public holidays...`);
      const shiftRes = await this.syncWorkingShifts({ orgId, direction });
      summary.shifts.downloaded = shiftRes.downloadedCount || 0;
      summary.shifts.uploaded = shiftRes.uploadedCount || 0;

      const holRes = await this.syncHolidays({ orgId, direction });
      summary.holidays.downloaded = holRes.downloadedCount || 0;
      summary.holidays.uploaded = holRes.uploadedCount || 0;

      updateProgress(70, `${isDownloadOnly ? 'Downloading' : 'Checking & synchronizing'} leave policies, balances, and requests...`);
      const leaveRes = await this.twoWaySyncLeaveSystem({ orgId, direction });
      summary.leaveCategories.downloaded = leaveRes.categories?.downloadedCount || 0;
      summary.leaveCategories.uploaded = leaveRes.categories?.uploadedCount || 0;
      summary.leaveBalances.downloaded = leaveRes.balances?.downloadedCount || 0;
      summary.leaveBalances.uploaded = leaveRes.balances?.uploadedCount || 0;

      const reqRes = await this.syncLeaveRequests({ orgId, direction });
      summary.leaveRequests.downloaded = reqRes.downloaded || 0;
      summary.leaveRequests.uploaded = reqRes.uploaded || 0;

      if (this.stopRequested) throw new Error('Sync stopped by user');

      // ----------------------------------------------------------------------
      // PHASE 4: ATTENDANCE RECORDS (Cloud-First / Download-Only, scoped to configured Date Range)
      // ----------------------------------------------------------------------
      const dateRange = this.resolveSyncDateRange(orgConfig, options);
      const today = this._getLocalYmd(new Date());
      const startDate = (dateRange.startDate || '2000-01-01').slice(0, 10);
      const endDate = (dateRange.effectiveEndDate || today).slice(0, 10);

      updateProgress(80, `Downloading cloud attendance punches (${dateRange.label})...`, 'download');
      if (!isDownloadOnly) {
        updateProgress(90, `Uploading local attendance records (${dateRange.label})...`, 'upload');
      }
      const attRes = await this.twoWaySyncAttendance({ orgId, orgName, startDate, endDate, direction });
      summary.attendance.downloaded = attRes.downloaded || 0;
      summary.attendance.newInserted = attRes.newInserted || 0;
      summary.attendance.uploaded = attRes.uploaded || 0;
      summary.attendance.writesSaved = attRes.writesSaved || 0;

      if (this.stopRequested) {
        const abortErr = new Error('Sync stopped by user');
        abortErr.code = 'SYNC_STOPPED';
        throw abortErr;
      }

      // ----------------------------------------------------------------------
      // PHASE 5: TOUCH CLOUD METADATA (ONLY WHEN UPLOADING) & PERSIST LOG
      // ----------------------------------------------------------------------
      const nowIso = new Date().toISOString();
      this.isOnline = true;
      this.lastSyncTime = nowIso;
      this.lastError = null;

      if (!isDownloadOnly) {
        try {
          const orgMetaWrite = [{
            update: {
              name: `projects/${this.keyData.project_id}/databases/(default)/documents/organizations/${orgId}`,
              fields: toFirestoreFields({
                organizationId: orgId,
                organizationName: orgName,
                lastSyncAt: nowIso,
                updatedAt: nowIso
              })
            }
          }];
          await this._commitRestWrites(orgMetaWrite).catch(() => {});
        } catch (e) {}
      }

      const totalItemsDownloaded = 
        summary.settings.downloaded + summary.terminals.downloaded + summary.systemUsers.downloaded +
        summary.employees.downloaded + summary.employeeGroups.downloaded + summary.shifts.downloaded +
        summary.holidays.downloaded + summary.leaveCategories.downloaded + summary.leaveBalances.downloaded +
        summary.leaveRequests.downloaded + summary.attendance.newInserted;

      const totalItemsUploaded =
        summary.settings.uploaded + summary.terminals.uploaded + summary.systemUsers.uploaded +
        summary.employees.uploaded + summary.employeeGroups.uploaded + summary.shifts.uploaded +
        summary.holidays.uploaded + summary.leaveCategories.uploaded + summary.leaveBalances.uploaded +
        summary.leaveRequests.uploaded + summary.attendance.uploaded;

      const completeMsg = `Cloud-first master sync completed successfully (${reason}): ${totalItemsDownloaded} items downloaded/verified from cloud (${summary.attendance.newInserted} new local punches), ${totalItemsUploaded} items uploaded to cloud. Saved ${summary.attendance.writesSaved} billable writes.`;

      this.syncProgress = {
        isSyncing: false,
        state: 'COMPLETED',
        direction: null,
        action: 'IN_SYNC',
        percent: 100,
        message: completeMsg,
        summary,
        totalItemsDownloaded,
        totalItemsUploaded,
        updatedAt: nowIso
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('MASTER_CLOUD_FIRST_SYNC', 'SUCCESS', ?, ?, ?)
      `, [totalItemsDownloaded + totalItemsUploaded, totalItemsDownloaded + totalItemsUploaded, completeMsg]).catch(() => {});

      return {
        success: true,
        orgId,
        direction,
        reason,
        message: completeMsg,
        summary,
        syncedRecords: summary.attendance.downloaded || 0,
        syncedAttendance: summary.attendance.newInserted || 0,
        syncedEmployees: summary.employees.downloaded || 0,
        totalItemsDownloaded,
        totalItemsUploaded,
        syncProgress: this.syncProgress
      };
    } catch (err) {
      if (this._isUserAbortError(err)) {
        const currentStats = await getCloudSyncStats(orgId).catch(() => ({ pending_attendance: 0 }));
        const pendingLeft = currentStats.pending_attendance || 0;
        this.syncProgress = {
          isSyncing: false,
          state: 'STOPPED',
          pausedByUser: this.pausedByUser,
          totalPending: pendingLeft,
          percent: 0,
          message: `Cloud sync stopped by user (${pendingLeft} records safely kept in local SQLite).`,
          summary,
          updatedAt: new Date().toISOString()
        };
        this.notify('CLOUD_SYNC_STATUS', this.syncProgress);
        return {
          success: true,
          stopped: true,
          reason,
          summary,
          syncProgress: this.syncProgress
        };
      }

      this.lastError = err.message;
      this.syncProgress = {
        isSyncing: false,
        state: 'ERROR',
        percent: 0,
        message: `Sync failed: ${err.message}`,
        summary,
        updatedAt: new Date().toISOString()
      };
      this.notify('CLOUD_SYNC_STATUS', this.syncProgress);

      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('MASTER_CLOUD_FIRST_SYNC', 'ERROR', 0, 0, ?)
      `, [`Master cloud-first sync failed (${reason}): ${err.message}`]).catch(() => {});

      return {
        success: false,
        error: err.message,
        reason,
        summary,
        syncProgress: this.syncProgress
      };
    } finally {
      this.isSyncing = false;
      this.stopRequested = false;
    }
  }
}

const firebaseService = new FirebaseService();

module.exports = {
  firebaseService,
  FirebaseService
};
