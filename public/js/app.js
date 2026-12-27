// Default Print & PDF Options (Top Level Constant)
const DEFAULT_PRINT_OPTIONS = {
  pageSize: 'a4-landscape', // 'a4-landscape' | 'a4-portrait' | 'letter-landscape' | 'letter-portrait' | 'legal-landscape' | 'legal-portrait' | 'a3-landscape'
  margin: 'normal',         // 'compact' | 'normal' | 'wide' | 'zero'
  fontScale: 'standard',    // 'compact' | 'standard' | 'large'
  colorMode: 'color',       // 'color' | 'ink-saver'
  repeatHeaders: true,      // repeat <thead> on every page
  showLetterhead: true,     // organization info / logo
  showHeaderMeta: true,     // date range & timestamp badge
  showSignatures: true,     // 3 signature blocks at bottom
  sig1Title: 'Prepared By',
  sig1Sub: 'HR / Attendance Officer',
  sig2Title: 'Checked & Verified By',
  sig2Sub: 'Head of Department',
  sig3Title: 'Authorized Approval',
  sig3Sub: 'Director / General Manager',
  bookScope: 'all'          // 'all' | 'selected'
};

// Default Employee Registry Columns Definition
const EMPLOYEE_COLUMNS_DEF = [
  { key: 'select', label: 'Select', default: true, required: true },
  { key: 'expand', label: 'Dossier', default: true, required: true },
  { key: 'user_id', label: 'FingerPrint ID', default: true },
  { key: 'service_id', label: 'Service ID', default: true },
  { key: 'nic', label: 'NIC Number', default: true },
  { key: 'name', label: 'Full Name & Photo', default: true },
  { key: 'gender', label: 'Gender', default: true },
  { key: 'department', label: 'Department', default: true },
  { key: 'role', label: 'Role / Designation', default: true },
  { key: 'group', label: 'User Group', default: true },
  { key: 'employment_status', label: 'Employment Status', default: true },
  { key: 'appointment_date', label: 'Appointment Date', default: false },
  { key: 'birthday', label: 'Birthday & Age', default: false },
  { key: 'phone', label: 'Mobile / Phone', default: true },
  { key: 'email', label: 'Email Address', default: false },
  { key: 'card_no', label: 'RFID / Card No', default: false },
  { key: 'shift', label: 'Assigned Shift', default: true },
  { key: 'leave_category', label: 'Leave Category', default: true },
  { key: 'punches', label: 'Punches & Last Seen', default: true },
  { key: 'status', label: 'Active Status', default: true },
  { key: 'actions', label: 'Actions', default: true, required: true }
];

function getSavedEmpColumns() {
  try {
    const raw = localStorage.getItem('speedface_emp_columns_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      const res = {};
      EMPLOYEE_COLUMNS_DEF.forEach(c => {
        res[c.key] = c.required ? true : (parsed[c.key] !== undefined ? Boolean(parsed[c.key]) : c.default);
      });
      return res;
    }
  } catch (e) {}
  const def = {};
  EMPLOYEE_COLUMNS_DEF.forEach(c => { def[c.key] = c.default; });
  return def;
}

function saveEmpColumns(cols) {
  try {
    localStorage.setItem('speedface_emp_columns_v1', JSON.stringify(cols));
  } catch (e) {}
}

// Default Report Table Columns Definition (Top Level Constant)
const REPORT_COLUMNS_DEF = {
  daily_leaves: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-date', label: 'Date', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-checkin', label: 'Check-In', default: true },
    { key: 'col-checkout', label: 'Check-Out', default: true },
    { key: 'col-worked', label: 'Worked Time', default: true },
    { key: 'col-ot', label: 'Overtime (Hours)', default: true },
    { key: 'col-leave-req', label: 'Leave Requested', default: true },
    { key: 'col-leave-stat', label: 'Leave Status', default: true },
    { key: 'col-status', label: 'Daily Status / Remarks', default: true }
  ],
  daily: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-date', label: 'Date', default: true },
    { key: 'col-day', label: 'Day of Week', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-checkin', label: 'Check-In (First Punch)', default: true },
    { key: 'col-checkout', label: 'Check-Out (Last Punch)', default: true },
    { key: 'col-worked', label: 'Worked Time', default: true },
    { key: 'col-ot', label: 'Overtime (Hours)', default: true },
    { key: 'col-status', label: 'Daily Status Badge', default: true }
  ],
  weekly_all: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-sched', label: 'Scheduled Days', default: true },
    { key: 'col-present', label: 'Days Present', default: true },
    { key: 'col-absent', label: 'Days Absent', default: true },
    { key: 'col-half', label: 'Half Days', default: true },
    { key: 'col-late', label: 'Late / Grace', default: true },
    { key: 'col-worked', label: 'Total Worked Time', default: true },
    { key: 'col-ot', label: 'Total OT (Hours)', default: true },
    { key: 'col-rate', label: 'Attendance Rate %', default: true }
  ],
  monthly_all: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-workdays', label: 'Month Work Days', default: true },
    { key: 'col-present', label: 'Days Present', default: true },
    { key: 'col-absent', label: 'Days Absent', default: true },
    { key: 'col-half', label: 'Half Days', default: true },
    { key: 'col-grace', label: 'Grace Used (X/2)', default: true },
    { key: 'col-shortleave', label: 'Short Leaves (Y/2)', default: true },
    { key: 'col-worked', label: 'Total Worked Time', default: true },
    { key: 'col-ot', label: 'Total OT (Hours)', default: true },
    { key: 'col-rate', label: 'Attendance Rate %', default: true }
  ],
  timesheet: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-date', label: 'Date', default: true },
    { key: 'col-day', label: 'Day of Week', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-checkin', label: 'Check-In (First Punch)', default: true },
    { key: 'col-checkout', label: 'Check-Out (Last Punch)', default: true },
    { key: 'col-punches', label: 'Punches Count', default: true },
    { key: 'col-worked', label: 'Worked Duration', default: true },
    { key: 'col-ot', label: 'Overtime (Hours)', default: true },
    { key: 'col-status', label: 'Daily Status Badge', default: true }
  ],
  monthly_matrix: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-shift', label: 'Shift Name', default: true },
    { key: 'col-totals', label: 'Month Summary & Totals', default: true }
  ],
  duty_leave: [
    { key: 'col-idx', label: '# (Row Number)', default: true },
    { key: 'col-date', label: 'Duty Date & Day', default: true },
    { key: 'col-uid', label: 'User ID', default: true },
    { key: 'col-emp', label: 'Employee Name', default: true },
    { key: 'col-dept', label: 'Department', default: true },
    { key: 'col-duty-type', label: 'Duty Type & Duration', default: true },
    { key: 'col-reason', label: 'Duty Purpose & Work Cover', default: true },
    { key: 'col-leave-stat', label: 'Approval Status', default: true },
    { key: 'col-shift', label: 'Shift', default: true },
    { key: 'col-checkin', label: 'Check-In (Biometric)', default: true },
    { key: 'col-checkout', label: 'Check-Out (Biometric)', default: true },
    { key: 'col-punches', label: 'Punches', default: true },
    { key: 'col-worked', label: 'On-Site Worked Time', default: true },
    { key: 'col-status', label: 'Attendance & Duty Remarks', default: true }
  ]
};

// Immediate global window bindings so inline onclicks never encounter ReferenceError
window.openPrintOptionsModal = window.openPrintOptionsModal || function() {
  const modal = document.getElementById('printOptionsModal');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
};
window.closePrintOptionsModal = window.closePrintOptionsModal || function() {
  const modal = document.getElementById('printOptionsModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
};
window.toggleReportColumnsMenu = window.toggleReportColumnsMenu || function(e) {
  if (e) {
    if (e.stopPropagation) e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }
  const menu = document.getElementById('reportColumnsMenu');
  if (menu) {
    const isOpen = menu.style.display === 'block';
    if (isOpen) {
      menu.style.display = 'none';
    } else {
      menu.style.display = 'block';
      if (typeof renderReportColumnSelector === 'function') {
        renderReportColumnSelector();
      }
    }
  }
};
window.closeReportColumnsMenu = window.closeReportColumnsMenu || function() {
  const menu = document.getElementById('reportColumnsMenu');
  if (menu) menu.style.display = 'none';
};

function getLocalYmd(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLocalYm(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// State Management
const state = {
  currentTab: 'tab-dashboard',
  recordsView: 'daily', // 'daily' or 'punches'
  userLogin: {
    fingerprintId: '',
    month: getLocalYm(),
    data: null,
    loading: false
  },
  daily: {
    date: getLocalYmd(),
    statusFilter: 'all',
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 1
  },
  report: {
    type: 'daily', // 'daily' | 'daily_leaves' | 'weekly' | 'monthly' | 'multi_month' | 'duty_leave'
    scope: 'all',  // 'all' | 'single' | 'monthly_matrix' | 'monthly_book'
    userId: '',
    date: getLocalYmd(),
    weekDate: getLocalYmd(),
    month: getLocalYm(),
    months: [getLocalYm()],
    multiMonthYear: new Date().getFullYear(),
    dutyPeriodMode: 'month', // 'month' | 'range'
    dutyStartDate: getLocalYm() + '-01',
    dutyEndDate: getLocalYmd(),
    dutyStatus: 'active',
    dutyAttendanceFilter: 'all',
    search: '',
    group: 'all',
    activeOnly: true,
    data: null,
    columns: {}
  },
  employeesFilter: 'all',
  employeeGroups: [],
  empRegistry: {
    rawList: [],
    filteredList: [],
    searchQuery: '',
    statusFilter: 'all',
    deptFilter: 'all',
    roleFilter: 'all',
    statusTypeFilter: 'all',
    shiftFilter: 'all',
    genderFilter: 'all',
    cardFilter: 'all',
    activityFilter: 'all',
    groupFilter: 'all',
    sortBy: 'user_id_asc',
    currentPage: 1,
    pageSize: 25,
    expandedRows: new Set(),
    selectedUserIds: new Set(),
    columns: getSavedEmpColumns()
  },
  records: {
    page: 1,
    limit: 50,
    totalPages: 1,
    total: 0,
    search: '',
    startDate: '',
    endDate: '',
    verifyMode: 'all',
    punchState: 'all',
    quickDate: 'all'
  },
  shifts: [],
  holidays: [],
  device: {
    ip: '192.168.10.15',
    port: 4370,
    online: false
  },
  org: {
    org_name: 'National Institute of Fisheries and Nautical Engineering',
    org_subtitle: 'Head Office - Human Resources & Attendance Division',
    org_address: 'Crow Island, Mattakkuliya, Colombo 15, Sri Lanka',
    org_phone: '+94 11 252 0451 / 071 813 4698',
    org_email: 'info@nifne.ac.lk',
    org_website: 'www.nifne.ac.lk',
    org_footer: 'SpeedFace-V5L Automated Biometric Attendance & Payroll System'
  },
  reportPageSize: 'a4-landscape',
  printOptions: { ...DEFAULT_PRINT_OPTIONS },
  deviceSyncing: false,
  cloudSyncing: false,
  ws: null
};
window.state = state;

function getApiAuthHeaders(extra = {}) {
  const org = getActiveOrgFilter();
  if (window.RBAC && typeof window.RBAC.getAuthHeaders === 'function') {
    const h = window.RBAC.getAuthHeaders(extra);
    if (org) h['x-organization-id'] = org;
    return h;
  }
  return Object.assign({}, extra, org ? { 'x-organization-id': org } : {});
}

function getActiveOrgFilter() {
  if (window.RBAC && window.RBAC.getUser() && !window.RBAC.isSuperAdmin()) {
    const uOrg = window.RBAC.getUser()?.orgId;
    if (uOrg) return String(uOrg).trim().toUpperCase();
  }
  if (state.selectedOrgPartition && state.selectedOrgPartition !== 'undefined' && state.selectedOrgPartition !== 'null') {
    return String(state.selectedOrgPartition).trim().toUpperCase();
  }
  const saved = localStorage.getItem('speedface_cloud_org_id');
  if (saved && saved !== 'undefined' && saved !== 'null') {
    return String(saved).trim().toUpperCase();
  }
  if (state.currentUser && state.currentUser.orgId) {
    return String(state.currentUser.orgId).trim().toUpperCase();
  }
  return 'DSOFFICE_LUNUGAMWEHERA';
}

function syncAllPartitionBadges(targetOrgId, orgName = null) {
  const cleanOrg = String(targetOrgId || getActiveOrgFilter()).trim().toUpperCase();
  const displayName = orgName || cleanOrg;

  // Update all single-ID badges and label elements across all tabs & modals
  const badgeIds = [
    'shiftsOrgPartitionBadge',
    'shiftsOrgPathSpan',
    'leaveOrgPartitionBadge',
    'leaveOrgPathSpan',
    'settingsOrgIdDisplay',
    'twoWayOrgIdDisplay',
    'fbPairedOrgIdText',
    'displayUserOrgId',
    'modalLicOrgId',
    'restoreModalPartitionBadge'
  ];
  badgeIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = cleanOrg;
  });

  document.querySelectorAll('.active-partition-text').forEach(el => {
    el.textContent = cleanOrg;
  });

  const heroOrgName = document.getElementById('settingsOrgNameDisplay');
  if (heroOrgName && displayName) {
    heroOrgName.textContent = displayName;
  }

  const settingsInput = document.getElementById('settingFirestoreOrgId');
  if (settingsInput) {
    settingsInput.value = cleanOrg;
  }

  const loginOrgInput = document.getElementById('inputLoginOrgId');
  if (loginOrgInput && cleanOrg !== 'ALL') {
    loginOrgInput.value = cleanOrg;
  }
}

let recordsRequestSeq = 0;

function resetFrontendPartitionCaches(targetOrgId, orgName = null) {
  const cleanOrg = String(targetOrgId || getActiveOrgFilter()).trim().toUpperCase();
  const displayName = orgName || cleanOrg.replace(/_/g, ' ');

  // Invalidate any in-flight attendance records requests from the previous partition
  recordsRequestSeq++;

  // Reset pagination, search, & registry caches immediately so old partition data never flashes
  if (state.records) {
    state.records.page = 1;
    state.records.total = 0;
    state.records.totalPages = 1;
    state.records.search = '';
  }
  if (state.daily) {
    state.daily.page = 1;
    state.daily.total = 0;
    state.daily.totalPages = 1;
    state.daily.statusFilter = 'all';
  }
  const recSearchEl = document.getElementById('recordSearchInput');
  if (recSearchEl) recSearchEl.value = '';
  const dailyBody = document.getElementById('dailyTableBody');
  if (dailyBody) {
    dailyBody.innerHTML = `<tr><td colspan="12" class="text-center py-4 text-muted">Loading attendance records for ${escapeHtml(displayName)}...</td></tr>`;
  }
  const punchesBody = document.getElementById('recordsTableBody');
  if (punchesBody) {
    punchesBody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">Loading punch records for ${escapeHtml(displayName)}...</td></tr>`;
  }
  const empBody = document.getElementById('employeesTableBody');
  if (empBody) {
    empBody.innerHTML = `<tr><td colspan="18" class="text-center py-4 text-muted">Loading employees for ${escapeHtml(displayName)}...</td></tr>`;
  }
  const liveFeed = document.getElementById('liveFeedList');
  if (liveFeed) {
    liveFeed.innerHTML = `<div class="feed-empty">Loading live activity for ${escapeHtml(displayName)}...</div>`;
  }
  ['countTotal', 'countPresent', 'countAbsent', 'countLate'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '0';
  });
  const pagInfo = document.getElementById('paginationInfo');
  if (pagInfo) pagInfo.textContent = 'Showing 0 to 0 of 0';
  if (state.empRegistry) {
    state.empRegistry.rawList = [];
    state.empRegistry.filteredList = [];
    state.empRegistry.currentPage = 1;
    state.empRegistry.deptFilter = 'all';
    state.empRegistry.roleFilter = 'all';
    state.empRegistry.shiftFilter = 'all';
    state.empRegistry.groupFilter = 'all';
    if (state.empRegistry.expandedRows && typeof state.empRegistry.expandedRows.clear === 'function') {
      state.empRegistry.expandedRows.clear();
    }
    if (state.empRegistry.selectedUserIds && typeof state.empRegistry.selectedUserIds.clear === 'function') {
      state.empRegistry.selectedUserIds.clear();
    }
  }
  state.shifts = [];
  state.holidays = [];
  state.employeeGroups = [];
  if (state.report) {
    state.report.data = null;
    state.report.userId = '';
  }
  if (state.userLogin) {
    state.userLogin.data = null;
    const ulRes = document.getElementById('userLoginResultContainer');
    const ulPlaceholder = document.getElementById('userLoginPlaceholder');
    if (ulRes) ulRes.style.display = 'none';
    if (ulPlaceholder) ulPlaceholder.style.display = 'block';
  }
  state.org = {
    org_name: displayName,
    org_subtitle: '',
    org_address: '',
    org_phone: '',
    org_email: '',
    org_website: '',
    org_footer: 'SpeedFace-V5L Automated Biometric Attendance & Payroll System',
    org_logo: ''
  };

  // Reset module-level caches if defined
  if (typeof terminalsCache !== 'undefined') terminalsCache = [];
  if (typeof orgUsersList !== 'undefined') orgUsersList = [];
  if (typeof mobileAppUsersList !== 'undefined') mobileAppUsersList = [];
  if (typeof cachedLicenseStatus !== 'undefined') cachedLicenseStatus = null;

  // Clear cloud adapter in-memory cache when running in Cloud Mode
  if (window.IS_CLOUD_MODE && typeof window.refreshCloudData === 'function') {
    window.refreshCloudData().catch(() => {});
  }
}

async function loadPartitionSettings() {
  const org = getActiveOrgFilter();
  try {
    const q = (org && org !== 'ALL') ? `?orgId=${encodeURIComponent(org)}` : '';
    const sRes = await fetch(`/api/settings${q}`, { headers: getApiAuthHeaders() });
    const sData = await sRes.json();
    if (sData.success && sData.settings) {
      const s = sData.settings;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val !== undefined && val !== null ? val : '';
      };
      const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val !== undefined && val !== null ? val : '';
      };

      if (s.device_ip !== undefined) {
        setVal('settingIp', s.device_ip);
        setText('devIpVal', s.device_ip);
        setText('miniDeviceIp', s.device_ip);
      }
      if (s.device_port !== undefined) setVal('settingPort', s.device_port);
      if (s.network_interface) {
        const ifaceSelect = document.getElementById('settingNetworkInterface');
        if (ifaceSelect) {
          const opt = Array.from(ifaceSelect.options).find(o => o.value === s.network_interface);
          if (opt) ifaceSelect.value = s.network_interface;
        }
      }
      if (s.network_interface_ip !== undefined) setVal('settingNetworkInterfaceIp', s.network_interface_ip);
      if (typeof updateInterfaceSubnetBadge === 'function') updateInterfaceSubnetBadge();

      if (s.auto_sync_interval !== undefined) setVal('settingInterval', s.auto_sync_interval);
      const chkAuto = document.getElementById('settingAutoSyncEnabled');
      if (chkAuto && s.auto_sync_enabled !== undefined) {
        chkAuto.checked = s.auto_sync_enabled !== 'false';
      }

      state.org.org_name = s.org_name || '';
      state.org.org_subtitle = s.org_subtitle || '';
      state.org.org_address = s.org_address || '';
      state.org.org_phone = s.org_phone || '';
      state.org.org_email = s.org_email || '';
      state.org.org_website = s.org_website || '';
      state.org.org_footer = s.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System';
      state.org.org_logo = s.org_logo || '';

      setVal('settingOrgNameTab', state.org.org_name);
      setText('settingsOrgNameDisplay', state.org.org_name || org);
      setVal('settingOrgSubtitleTab', state.org.org_subtitle);
      setVal('settingOrgWebsiteTab', state.org.org_website);
      setVal('settingOrgAddressTab', state.org.org_address);
      setVal('settingOrgPhoneTab', state.org.org_phone);
      setVal('settingOrgEmailTab', state.org.org_email);
      setVal('settingOrgFooterTab', state.org.org_footer);

      if (s.session_idle_timeout_mins !== undefined && typeof setIdleTimeout === 'function') {
        setIdleTimeout(s.session_idle_timeout_mins, false);
      }

      if (typeof prepareReportForPrint === 'function') {
        prepareReportForPrint();
      }
    }
  } catch (err) {
    console.warn('[PARTITION] Failed loading partition settings:', err.message);
  }
}

async function initHeaderOrgPartitionSwitcher() {
  const syncBtn = document.getElementById('btnSyncActivePartitionNow');
  const loginSelect = document.getElementById('selectLoginOrgId');
  const loginInput = document.getElementById('inputLoginOrgId');
  const btnToggleCustom = document.getElementById('btnToggleCustomOrgId');

  // Toggle custom partition input in login modal
  btnToggleCustom?.addEventListener('click', () => {
    if (loginInput && loginSelect) {
      if (loginInput.style.display === 'none') {
        loginInput.style.display = 'block';
        loginSelect.style.display = 'none';
        btnToggleCustom.textContent = '← Choose Enrolled Partition';
        loginInput.focus();
      } else {
        loginInput.style.display = 'none';
        loginSelect.style.display = 'block';
        btnToggleCustom.textContent = '+ Custom Partition';
      }
    }
  });

  // Sync topbar dropdown through the single PartitionManager controller (no duplicate change listener!)
  if (window.PartitionManager) {
    await window.PartitionManager.fetchPartitions();
    window.PartitionManager.populateDropdowns();
  }
  syncAllPartitionBadges(getActiveOrgFilter());

  if (syncBtn && !syncBtn.dataset.syncBound) {
    syncBtn.dataset.syncBound = 'true';
    syncBtn.addEventListener('click', async () => {
      const activeOrg = getActiveOrgFilter();
      showToast(`Downloading cloud data for partition "${activeOrg}"...`, 'info', 3000);
      syncBtn.disabled = true;
      const svg = syncBtn.querySelector('svg');
      if (svg) svg.classList.add('spin');

      try {
        const res = await fetch('/api/firebase/sync-all', {
          method: 'POST',
          headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ orgId: activeOrg, direction: 'download', forceDirection: 'download', reason: 'TOPBAR_DOWNLOAD' })
        });
        const data = await res.json();
        if (data.success) {
          showToast(`✅ Downloaded partition "${activeOrg}": ${data.syncedRecords || 0} records, ${data.syncedEmployees || 0} employees.`, 'success', 5000);
          await refreshAllPartitionData();
          if (window.PartitionManager) {
            await window.PartitionManager.fetchPartitions();
            window.PartitionManager.populateDropdowns();
          }
        } else {
          showToast(`Sync error: ${data.error || 'Failed to sync'}`, 'error', 5000);
        }
      } catch (err) {
        showToast(`Sync request failed: ${err.message}`, 'error', 5000);
      } finally {
        syncBtn.disabled = false;
        if (svg) svg.classList.remove('spin');
      }
    });
  }
}

async function triggerPartitionReload(targetOrgId, orgName = null, switchData = null) {
  if (!targetOrgId) return;
  const cleanOrgId = String(targetOrgId).trim().toUpperCase();
  const resolvedName = orgName || switchData?.orgName || cleanOrgId;

  state.selectedOrgPartition = cleanOrgId;
  state.activePartition = cleanOrgId;
  localStorage.setItem('speedface_cloud_org_id', cleanOrgId);

  // For super_admin, keep user display orgName updated without clobbering tenant isolation
  if (state.currentUser && (state.currentUser.role || '').toLowerCase() !== 'super_admin') {
    state.currentUser.orgId = cleanOrgId;
    state.currentUser.orgName = resolvedName;
    try {
      localStorage.setItem('speedface_auth_user', JSON.stringify(state.currentUser));
    } catch (e) {}
  }

  // 1. Immediately clear all stale caches from the previous partition
  resetFrontendPartitionCaches(cleanOrgId, resolvedName);

  // 2. Update every partition label, badge, and dropdown across the UI
  syncAllPartitionBadges(cleanOrgId, resolvedName);
  if (window.PartitionManager) {
    window.PartitionManager.setActivePartition(cleanOrgId);
    window.PartitionManager.populateDropdowns(null, resolvedName);
  }

  // 3. Reload ALL system domains for the newly active partition
  await refreshAllPartitionData();
}
window.triggerPartitionReload = triggerPartitionReload;

async function switchOrganizationPartitionUI(targetOrgId, orgName, options = {}) {
  if (!targetOrgId) return;
  if (window.PartitionManager && typeof window.PartitionManager.switchPartition === 'function') {
    return window.PartitionManager.switchPartition(targetOrgId, {
      force: Boolean(options.force),
      orgName: orgName || null
    });
  }
  await triggerPartitionReload(targetOrgId, orgName, null);
}
window.switchOrganizationPartitionUI = switchOrganizationPartitionUI;

async function refreshAllPartitionData() {
  // Phase 1: Partition settings & global chrome (letterhead, dashboard, live feed, license, terminals, cloud status)
  await Promise.all([
    loadPartitionSettings().catch(() => {}),
    loadDashboardStats().catch(() => {}),
    loadLiveFeed().catch(() => {}),
    (typeof loadTodayPreview === 'function' ? loadTodayPreview() : Promise.resolve()).catch(() => {}),
    loadLicenseStatus().catch(() => {}),
    loadTerminals().catch(() => {}),
    loadFirebaseStatus().catch(() => {})
  ]);

  // Phase 2: All operational domain stores (so switching to ANY tab immediately shows the new partition's data)
  await Promise.all([
    loadEmployees().catch(() => {}),
    loadEmployeeGroups().catch(() => {}),
    loadShiftsAndHolidays().catch(() => {}),
    loadRecords().catch(() => {}),
    (typeof populateReportEmployeeDropdown === 'function' ? populateReportEmployeeDropdown() : Promise.resolve()).catch(() => {}),
    (typeof loadLeaveCategories === 'function' ? loadLeaveCategories() : Promise.resolve()).catch(() => {}),
    (typeof loadLeaveManagement === 'function' ? loadLeaveManagement() : Promise.resolve()).catch(() => {}),
    (typeof loadLeaveRequests === 'function' ? loadLeaveRequests() : Promise.resolve()).catch(() => {}),
    (typeof loadLeaveRequestStats === 'function' ? loadLeaveRequestStats() : Promise.resolve()).catch(() => {}),
    (typeof loadOrganizationUsers === 'function' ? loadOrganizationUsers() : Promise.resolve()).catch(() => {}),
    (typeof loadMobileAppUsers === 'function' ? loadMobileAppUsers() : Promise.resolve()).catch(() => {}),
    (typeof loadDataResetSummary === 'function' ? loadDataResetSummary() : Promise.resolve()).catch(() => {}),
    (window.MaintenanceModule && typeof window.MaintenanceModule.loadStatus === 'function'
      ? window.MaintenanceModule.loadStatus()
      : Promise.resolve()).catch(() => {})
  ]);

  if (state.currentTab === 'tab-reports' && typeof loadReportData === 'function') {
    await loadReportData().catch(() => {});
  }

  if (typeof updateStopSyncButtonsUI === 'function') {
    updateStopSyncButtonsUI();
  }
}


// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  if (window.IS_CLOUD_MODE) {
    console.log('[APP] Running in Cloud Mode - Biometric terminal access disabled. All data loaded from Google Cloud Firestore.');
  }
  initPrintOptions();
  initNavigation();
  initDashboard();
  initRecordsTable();
  initReports();
  initEmployees();
  initOrgSettingsTabForm();
  initShiftsAndHolidays();
  initDeviceControl();
  initGuide();
  if (!window.IS_CLOUD_MODE) {
    initWebSocket();
  }
  loadDeviceControlData();
  updateStopSyncButtonsUI();
  initApiServiceTab();
  initSystemAuth();
  loadLicenseStatus();
  initLicenseManagement();
  initHeaderOrgPartitionSwitcher();
});

// Toast Notifications with smart deduplication & stack limit
const recentToastMap = new Map();

function showToast(message, type = 'info', duration = 4000) {
  if (!message) return;
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const now = Date.now();
  const cleanMsg = String(message).trim();

  // 1. Deduplicate identical toasts within 1500ms
  const lastTime = recentToastMap.get(cleanMsg);
  if (lastTime && (now - lastTime) < 1500) {
    return;
  }
  recentToastMap.set(cleanMsg, now);
  if (recentToastMap.size > 50) {
    for (const [key, t] of recentToastMap.entries()) {
      if (now - t > 10000) recentToastMap.delete(key);
    }
  }

  // 2. If an identical toast is currently visible, don't spawn duplicate
  const existingToasts = Array.from(container.querySelectorAll('.toast:not([data-removing])'));
  for (const existing of existingToasts) {
    if (existing.textContent.trim() === cleanMsg) {
      return;
    }
  }

  // 3. If a success or error toast arrives, dismiss pending in-progress 'info' toasts
  if (type === 'success' || type === 'error') {
    existingToasts.forEach(existing => {
      if (existing.classList.contains('info')) {
        existing.dataset.removing = 'true';
        existing.style.opacity = '0';
        existing.style.transform = 'translateX(30px)';
        existing.style.transition = 'all 0.2s ease';
        setTimeout(() => existing.remove(), 200);
      }
    });
  }

  // 4. Limit to at most 3 simultaneous toasts to prevent screen clutter
  const activeToasts = container.querySelectorAll('.toast:not([data-removing])');
  if (activeToasts.length >= 3) {
    const oldest = activeToasts[0];
    oldest.dataset.removing = 'true';
    oldest.style.opacity = '0';
    oldest.style.transform = 'translateX(30px)';
    oldest.style.transition = 'all 0.2s ease';
    setTimeout(() => oldest.remove(), 200);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.style.cursor = 'pointer';
  toast.title = 'Click to dismiss';
  toast.innerHTML = `<span>${message}</span>`;

  // Click to dismiss immediately
  toast.addEventListener('click', () => {
    toast.dataset.removing = 'true';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 200);
  });

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.dataset.removing) return;
    toast.dataset.removing = 'true';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// 1. Navigation & Tabs
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // Mobile Navigation Drawer Toggle & Backdrop
  const mobileToggle = document.getElementById('btnToggleMobileSidebar');
  const sidebar = document.querySelector('.sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  mobileToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar?.classList.toggle('open');
    backdrop?.classList.toggle('active');
  });

  backdrop?.addEventListener('click', () => {
    sidebar?.classList.remove('open');
    backdrop?.classList.remove('active');
  });

  document.getElementById('btnViewAllLogs')?.addEventListener('click', () => {
    switchTab('tab-records');
  });

  document.getElementById('btnSyncHeader')?.addEventListener('click', triggerManualSync);
  document.getElementById('btnStopSyncHeader')?.addEventListener('click', stopAllSync);
  document.getElementById('quickSyncBtn')?.addEventListener('click', triggerManualSync);
}

function switchTab(tabId) {
  // Role-based tab protection
  const user = state.currentUser;
  const role = user ? (user.role || 'staff').toLowerCase() : 'guest';

  if (!user && ['tab-device', 'tab-api', 'tab-shifts', 'tab-leave', 'tab-employees', 'tab-settings'].includes(tabId)) {
    showToast('🔑 Please sign in to access this section.', 'warning');
    const modalLogin = document.getElementById('modalSystemLogin');
    if (modalLogin) modalLogin.style.display = 'flex';
    return;
  }

  const adminOnlyTabs = ['tab-device', 'tab-api', 'tab-settings'];
  if (adminOnlyTabs.includes(tabId) && role !== 'admin') {
    showToast('🛡️ Access Restricted: Administrator privileges required for System Settings & Device Control.', 'warning');
    return;
  }

  if (role === 'staff' && ['tab-device', 'tab-api', 'tab-shifts', 'tab-leave', 'tab-employees', 'tab-settings'].includes(tabId)) {
    showToast('👤 Staff accounts have access to Dashboard, Logs, and Timesheets only.', 'warning');
    return;
  }

  state.currentTab = tabId;

  // Auto-close mobile sidebar drawer upon selecting a tab
  document.querySelector('.sidebar')?.classList.remove('open');
  document.getElementById('sidebarBackdrop')?.classList.remove('active');

  document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
  document.querySelector(`[data-tab="${tabId}"]`)?.classList.add('active');

  document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
  const activeContent = document.getElementById(tabId);
  if (activeContent) activeContent.classList.add('active');

  // Title update
  const titleMap = {
    'tab-dashboard': ['Attendance Dashboard', 'Real-time attendance monitoring for SpeedFace-V5L'],
    'tab-records': ['Attendance Records Explorer', 'Search, filter, and export biometric attendance logs'],
    'tab-reports': ['Attendance & Timesheet Reports', 'Daily, Weekly, and Monthly reports for all enrolled users or individual employee timesheets'],
    'tab-employees': ['Employee Registry', 'Assign names, departments, and working shifts to User IDs'],
    'tab-leave': ['Leave Management & Policies', 'Configure leave categories, quotas, carry-forward policies, and employee leave allocations'],
    'tab-shifts': ['Working Shifts & Holidays Schedule', 'Define shifts, work schedules, grace periods, and official company holidays'],
    'tab-device': ['Biometric Terminals Fleet & Device Control', 'Monitor, test, and sync biometric terminals and manage hardware communication parameters'],
    'tab-guide': ['SpeedFace Setup Assistant', 'Step-by-step terminal network and ADMS push setup'],
    'tab-api': ['API Service & Integration Gateway', 'REST API endpoints for third-party ERP, Payroll, and HR software integration'],
    'tab-settings': ['System Settings, Diagnostics & Cloud Sync', 'Organization partition, cloud sync, system health, backups, database reset, and user access']
  };

  if (titleMap[tabId]) {
    document.getElementById('headerTitle').textContent = titleMap[tabId][0];
    document.getElementById('headerSubtitle').textContent = titleMap[tabId][1];
  }

  // Load relevant data when opening tab
  if (tabId === 'tab-dashboard') loadDashboardStats();
  if (tabId === 'tab-records') loadRecords();
  if (tabId === 'tab-reports') loadReportData();
  if (tabId === 'tab-employees') loadEmployees();
  if (tabId === 'tab-leave') {
    const isRequestsSubtab = document.getElementById('btnSubtabRequests')?.classList.contains('active');
    const isBalancesSubtab = document.getElementById('btnSubtabBalances')?.classList.contains('active');
    if (isRequestsSubtab) {
      loadLeaveRequests();
    } else if (isBalancesSubtab) {
      loadYearlyLeaveBalances();
    } else {
      loadLeaveManagement();
    }
    loadLeaveRequestStats();
  }
  if (tabId === 'tab-shifts') loadShiftsAndHolidays();
  if (tabId === 'tab-device') loadDeviceControlData();
  if (tabId === 'tab-guide') loadGuideIps();
  if (tabId === 'tab-api') initApiServiceTab();
  if (tabId === 'tab-settings') initSettingsTab();
}

// 2. Dashboard
async function initDashboard() {
  await loadDashboardStats();
  await loadLiveFeed();
  // Poll stats every 15s
  setInterval(loadDashboardStats, 15000);
}

async function loadDashboardStats() {
  try {
    const org = getActiveOrgFilter();
    const url = org && org !== 'ALL' ? `/api/stats?orgId=${encodeURIComponent(org)}` : '/api/stats';
    const res = await fetch(url, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    if (!data.success) return;

    const stats = data.stats;
    document.getElementById('statTodayUsers').textContent = stats.todayUniqueUsers ?? stats.presentToday ?? 0;
    document.getElementById('statTodayPunches').textContent = stats.todayRecords ?? stats.todayPunches ?? 0;
    document.getElementById('statTotalRecords').textContent = Number(stats.totalRecords || 0).toLocaleString();

    // Data Coverage & Synced Timeframe Strip
    const empTotalEl = document.getElementById('statTotalEmployees');
    if (empTotalEl) {
      empTotalEl.textContent = Number(stats.totalEmployees || 0).toLocaleString();
    }

    const syncedEl = document.getElementById('statSyncedRecords');
    if (syncedEl) {
      const syncedCount = Number(stats.syncedRecords ?? stats.totalRecords ?? 0);
      const pendingCount = Number(stats.pendingRecords || 0);
      syncedEl.textContent = pendingCount > 0
        ? `${syncedCount.toLocaleString()} synced (${pendingCount.toLocaleString()} pending)`
        : `${syncedCount.toLocaleString()} synced`;
    }

    const lastDateEl = document.getElementById('statLastDataDate');
    if (lastDateEl) {
      if (stats.dataLastDate) {
        const timePart = stats.dataLastTime ? String(stats.dataLastTime).slice(11, 16) : '';
        lastDateEl.textContent = timePart ? `${stats.dataLastDate} (${timePart})` : stats.dataLastDate;
      } else {
        lastDateEl.textContent = 'No data yet';
      }
    }

    const timeframeEl = document.getElementById('statDataTimeframe');
    if (timeframeEl) {
      if (stats.dataFirstDate && stats.dataLastDate) {
        const days = Number(stats.dataTotalDays || 0);
        timeframeEl.textContent = `${stats.dataFirstDate} → ${stats.dataLastDate} (${days.toLocaleString()} ${days === 1 ? 'day' : 'days'})`;
      } else {
        timeframeEl.textContent = 'No synced data';
      }
    }

    // Device online indicator
    const isOnline = Boolean(stats.deviceOnline || stats.syncStatus?.deviceOnline || stats.admsConnected || window.IS_CLOUD_MODE);
    state.device.online = isOnline;
    const devStatusEl = document.getElementById('statDeviceStatus');
    const miniDot = document.getElementById('miniDeviceStatusDot');
    const devSub = document.getElementById('statDeviceSub');
    const devOnlineBadge = document.getElementById('devOnlineBadge');

    if (devStatusEl) {
      if (window.IS_CLOUD_MODE) {
        devStatusEl.textContent = 'Cloud Active';
        devStatusEl.className = 'stat-value text-success';
      } else {
        devStatusEl.textContent = isOnline ? 'Online' : 'Offline / Standby';
        devStatusEl.className = `stat-value ${isOnline ? 'text-success' : 'text-danger'}`;
      }
    }
    if (miniDot) {
      miniDot.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
    }
    if (devSub) {
      if (window.IS_CLOUD_MODE) {
        devSub.textContent = `Firestore: ${stats.orgId || 'DSOFFICE_LUNUGAMWEHERA'} (Cloud Stream)`;
      } else {
        devSub.textContent = isOnline 
          ? `${stats.deviceIp || '192.168.10.15'}:4370 (Connected)` 
          : `${stats.deviceIp || '192.168.10.15'}:4370 (Disconnected)`;
      }
    }
    if (devOnlineBadge) {
      if (window.IS_CLOUD_MODE) {
        devOnlineBadge.className = 'badge badge-in';
        devOnlineBadge.textContent = '☁️ CLOUD LIVE (FIRESTORE)';
      } else {
        devOnlineBadge.className = `badge ${isOnline ? 'badge-in' : 'badge-out'}`;
        devOnlineBadge.textContent = isOnline ? '🟢 ONLINE' : '🔴 OFFLINE';
      }
    }

    if (stats.deviceInfo) {
      const info = stats.deviceInfo;
      if (document.getElementById('devTimeVal') && info.deviceTime) {
        document.getElementById('devTimeVal').textContent = info.deviceTime;
      }
      if (document.getElementById('devUserCountVal') && info.userCounts !== undefined) {
        document.getElementById('devUserCountVal').textContent = `${info.userCounts} users`;
      }
      if (document.getElementById('devLogCountVal') && info.logCounts !== undefined) {
        document.getElementById('devLogCountVal').textContent = `${Number(info.logCounts).toLocaleString()} records`;
      }
      if (document.getElementById('devCapVal') && info.logCapacity !== undefined) {
        document.getElementById('devCapVal').textContent = `${Number(info.logCapacity).toLocaleString()} capacity`;
      }
    }

    // Load today's recent logs
    loadTodayPreview();

    // Keep sidebar terminal status in sync
    if (typeof loadTerminals === 'function') {
      loadTerminals();
    }
  } catch (err) {
    console.error('Failed to load stats:', err);
  }
}

function renderCloudSyncBadge(syncedToCloud, syncedAt) {
  const isSynced = Boolean(syncedToCloud === 1 || window.IS_CLOUD_MODE);
  if (isSynced) {
    const timeTooltip = syncedAt ? `Synced at ${syncedAt}` : 'Real-time Cloud Synced';
    return `<span class="badge-tag badge-cloud-synced" title="Synced to Cloud Firestore (${escapeHtml(timeTooltip)})">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:11px;height:11px;flex-shrink:0;"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><polyline points="9 13 12 16 17 11"/></svg>
      <span>Synced</span>
    </span>`;
  }
  return `<span class="badge-tag badge-cloud-pending" title="Pending Cloud Sync (Stored safely in local database)">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:11px;height:11px;flex-shrink:0;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
    <span>Not Synced</span>
  </span>`;
}
window.renderCloudSyncBadge = renderCloudSyncBadge;

async function loadTodayPreview() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const org = typeof getActiveOrgFilter === 'function' ? getActiveOrgFilter() : null;
    const orgQuery = org && org !== 'ALL' ? `&orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/records?startDate=${today}&endDate=${today}&limit=10${orgQuery}`, {
      headers: { 'x-organization-id': org || '' }
    });
    const data = await res.json();

    const tbody = document.getElementById('todayLogsTableBody');
    if (!tbody) return;
    const badge = document.getElementById('todayActivityBadge');
    if (badge && data.pagination) {
      badge.textContent = `${data.pagination.total} records today`;
    }

    if (!data.records || data.records.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No attendance punches recorded today yet</td></tr>`;
      return;
    }

    tbody.innerHTML = data.records.map((r) => {
      const avatarHtml = r.employee_photo
        ? `<img src="${r.employee_photo}" class="table-avatar-img" alt="Photo" onerror="this.outerHTML='<span class=\\'table-avatar-initial\\'>${String(r.user_id).slice(-2)}</span>'">`
        : `<span class="table-avatar-initial">${String(r.user_id).slice(-2)}</span>`;

      return `
        <tr>
          <td class="font-mono">${formatTimeOnly(r.punch_time)}</td>
          <td><strong>${r.user_id}</strong></td>
          <td>
            <div class="table-user-cell">
              ${avatarHtml}
              <span>${escapeHtml(r.employee_name || 'Unassigned')}</span>
            </div>
          </td>
          <td>${renderVerifyBadge(r.verify_mode, r.verify_name)}</td>
          <td>${renderPunchBadge(r.punch_state, r.punch_state_name)}</td>
          <td>${renderCloudSyncBadge(r.synced_to_cloud, r.cloud_synced_at)}</td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    console.error('Failed to load today preview:', err);
  }
}

async function loadLiveFeed() {
  try {
    const org = getActiveOrgFilter();
    const url = org && org !== 'ALL' ? `/api/records?limit=15&orgId=${encodeURIComponent(org)}` : '/api/records?limit=15';
    const res = await fetch(url, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    const list = document.getElementById('liveFeedList');
    if (!list) return;

    if (data.records && data.records.length > 0) {
      list.innerHTML = '';
      data.records.forEach((p) => {
        const item = createFeedElement(p);
        list.appendChild(item);
      });
    }
  } catch (err) {
    console.error('Failed to load initial live feed:', err);
  }
}

// 3. Attendance Records Explorer
function initRecordsTable() {
  // Search input debounce
  let searchTimeout = null;
  document.getElementById('searchInput').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.records.search = e.target.value;
      state.records.page = 1;
      loadRecords();
    }, 400);
  });

  // Quick date chips
  document.querySelectorAll('.quick-dates .btn-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.quick-dates .btn-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      const dateType = chip.getAttribute('data-date');
      state.records.quickDate = dateType;
      setDatesByQuickType(dateType);
      state.records.page = 1;
      loadRecords();
    });
  });

  // Date inputs
  document.getElementById('dateStart').addEventListener('change', (e) => {
    state.records.startDate = e.target.value;
    clearQuickDateActive();
  });
  document.getElementById('dateEnd').addEventListener('change', (e) => {
    state.records.endDate = e.target.value;
    clearQuickDateActive();
  });

  // Dropdown filters
  document.getElementById('filterVerifyMode').addEventListener('change', (e) => {
    state.records.verifyMode = e.target.value;
  });
  document.getElementById('filterPunchState').addEventListener('change', (e) => {
    state.records.punchState = e.target.value;
  });

  // Action buttons
  document.getElementById('btnFilterApply').addEventListener('click', () => {
    state.records.page = 1;
    loadRecords();
  });

  document.getElementById('btnFilterReset').addEventListener('click', () => {
    state.records.search = '';
    state.records.startDate = '';
    state.records.endDate = '';
    state.records.verifyMode = 'all';
    state.records.punchState = 'all';
    state.records.quickDate = 'all';

    document.getElementById('searchInput').value = '';
    document.getElementById('dateStart').value = '';
    document.getElementById('dateEnd').value = '';
    document.getElementById('filterVerifyMode').value = 'all';
    document.getElementById('filterPunchState').value = 'all';

    document.querySelectorAll('.quick-dates .btn-chip').forEach((c) => c.classList.remove('active'));
    document.querySelector('.quick-dates [data-date="all"]').classList.add('active');

    state.records.page = 1;
    loadRecords();
  });

  // View mode switcher
  document.getElementById('btnModeDaily')?.addEventListener('click', () => {
    state.recordsView = 'daily';
    document.getElementById('btnModeDaily').className = 'btn btn-sm btn-primary';
    document.getElementById('btnModePunches').className = 'btn btn-sm btn-outline';
    document.getElementById('dailyTableWrap').style.display = 'block';
    document.getElementById('recordsTableWrap').style.display = 'none';
    const statsBanner = document.getElementById('dailyStatsBanner');
    if (statsBanner) statsBanner.style.display = 'flex';
    document.getElementById('viewModeHint').innerHTML = '<strong>Daily Attendance:</strong> First punch calculated as Check-In, last punch as Check-Out per day across all employees.';
    const expText = document.getElementById('exportExcelBtnText');
    if (expText) expText.textContent = 'Export Daily (.xlsx)';
    state.daily.page = 1;
    loadRecords();
  });

  document.getElementById('btnModePunches')?.addEventListener('click', () => {
    state.recordsView = 'punches';
    document.getElementById('btnModeDaily').className = 'btn btn-sm btn-outline';
    document.getElementById('btnModePunches').className = 'btn btn-sm btn-primary';
    document.getElementById('dailyTableWrap').style.display = 'none';
    document.getElementById('recordsTableWrap').style.display = 'block';
    const statsBanner = document.getElementById('dailyStatsBanner');
    if (statsBanner) statsBanner.style.display = 'none';
    document.getElementById('viewModeHint').innerHTML = '<strong>Detailed Punch Logs:</strong> Every individual biometric transaction with First In and Last Out designated.';
    const expText = document.getElementById('exportExcelBtnText');
    if (expText) expText.textContent = 'Export Punches (.xlsx)';
    state.records.page = 1;
    loadRecords();
  });

  // Daily Date Picker & Quick Navigator
  const dailyDateInput = document.getElementById('dailyDateInput');
  if (dailyDateInput) {
    dailyDateInput.value = state.daily.date;
    dailyDateInput.addEventListener('change', (e) => {
      if (e.target.value) {
        state.daily.date = e.target.value;
        state.daily.page = 1;
        loadRecords();
      }
    });
  }

  document.getElementById('btnDailyPrevDay')?.addEventListener('click', () => {
    const cur = new Date(state.daily.date + 'T00:00:00');
    cur.setDate(cur.getDate() - 1);
    const prevStr = getLocalYmd(cur);
    state.daily.date = prevStr;
    if (dailyDateInput) dailyDateInput.value = prevStr;
    state.daily.page = 1;
    loadRecords();
  });

  document.getElementById('btnDailyNextDay')?.addEventListener('click', () => {
    const cur = new Date(state.daily.date + 'T00:00:00');
    cur.setDate(cur.getDate() + 1);
    const nextStr = getLocalYmd(cur);
    state.daily.date = nextStr;
    if (dailyDateInput) dailyDateInput.value = nextStr;
    state.daily.page = 1;
    loadRecords();
  });

  document.getElementById('btnDailyToday')?.addEventListener('click', () => {
    const todayStr = getLocalYmd(new Date());
    state.daily.date = todayStr;
    if (dailyDateInput) dailyDateInput.value = todayStr;
    state.daily.page = 1;
    loadRecords();
  });

  // Status Filter Chips
  document.querySelectorAll('[data-daily-filter]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-daily-filter]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.daily.statusFilter = chip.getAttribute('data-daily-filter');
      state.daily.page = 1;
      loadRecords();
    });
  });

  // Pagination buttons
  document.getElementById('btnPrevPage').addEventListener('click', () => {
    if (state.recordsView === 'daily') {
      if (state.daily.page > 1) {
        state.daily.page--;
        loadRecords();
      }
    } else {
      if (state.records.page > 1) {
        state.records.page--;
        loadRecords();
      }
    }
  });

  document.getElementById('btnNextPage').addEventListener('click', () => {
    if (state.recordsView === 'daily') {
      if (state.daily.page < state.daily.totalPages) {
        state.daily.page++;
        loadRecords();
      }
    } else {
      if (state.records.page < state.records.totalPages) {
        state.records.page++;
        loadRecords();
      }
    }
  });

  // Exports
  document.getElementById('btnExportExcel').addEventListener('click', () => triggerExport('xlsx'));
  document.getElementById('btnExportCsv').addEventListener('click', () => triggerExport('csv'));
}

function clearQuickDateActive() {
  document.querySelectorAll('.quick-dates .btn-chip').forEach((c) => c.classList.remove('active'));
}

function setDatesByQuickType(type) {
  const startEl = document.getElementById('dateStart');
  const endEl = document.getElementById('dateEnd');
  const now = new Date();

  function toYmd(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  if (type === 'all') {
    startEl.value = '';
    endEl.value = '';
    state.records.startDate = '';
    state.records.endDate = '';
  } else if (type === 'today') {
    const todayStr = toYmd(now);
    startEl.value = todayStr;
    endEl.value = todayStr;
    state.records.startDate = todayStr;
    state.records.endDate = todayStr;
  } else if (type === 'yesterday') {
    const yest = new Date(now);
    yest.setDate(yest.getDate() - 1);
    const yestStr = toYmd(yest);
    startEl.value = yestStr;
    endEl.value = yestStr;
    state.records.startDate = yestStr;
    state.records.endDate = yestStr;
  } else if (type === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    startEl.value = toYmd(weekAgo);
    endEl.value = toYmd(now);
    state.records.startDate = toYmd(weekAgo);
    state.records.endDate = toYmd(now);
  } else if (type === 'month') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    startEl.value = toYmd(firstDay);
    endEl.value = toYmd(now);
    state.records.startDate = toYmd(firstDay);
    state.records.endDate = toYmd(now);
  }
}

function buildQueryString() {
  const q = new URLSearchParams();
  q.set('page', state.records.page);
  q.set('limit', state.records.limit);
  if (state.records.search) q.set('search', state.records.search);
  if (state.records.startDate) q.set('startDate', state.records.startDate);
  if (state.records.endDate) q.set('endDate', state.records.endDate);
  if (state.records.verifyMode !== 'all') q.set('verifyMode', state.records.verifyMode);
  if (state.records.punchState !== 'all') q.set('punchState', state.records.punchState);
  const org = getActiveOrgFilter();
  if (org && org !== 'ALL') q.set('orgId', org);
  return q.toString();
}

async function loadRecords() {
  if (state.recordsView === 'daily') {
    await loadDailyRecords();
  } else {
    await loadPunchRecords();
  }
}

async function loadDailyRecords() {
  const tbody = document.getElementById('dailyTableBody');
  const reqSeq = ++recordsRequestSeq;
  const reqOrg = getActiveOrgFilter();
  if (tbody) tbody.innerHTML = `<tr><td colspan="12" class="text-center py-4">Loading daily attendance records for all users...</td></tr>`;

  try {
    const q = new URLSearchParams();
    q.set('page', state.daily.page);
    q.set('limit', state.daily.limit);
    if (state.records.search) q.set('search', state.records.search);
    if (state.daily.date) q.set('date', state.daily.date);
    if (state.daily.statusFilter && state.daily.statusFilter !== 'all') {
      q.set('statusFilter', state.daily.statusFilter);
    }

    if (reqOrg && reqOrg !== 'ALL') q.set('orgId', reqOrg);
    const res = await fetch(`/api/records/daily?${q.toString()}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (reqSeq !== recordsRequestSeq || getActiveOrgFilter() !== reqOrg) return;
    if (!data.success) throw new Error(data.error);

    state.daily.total = data.pagination.total;
    state.daily.totalPages = data.pagination.totalPages || 1;

    // Update live counts banner
    if (data.stats) {
      if (document.getElementById('countTotal')) document.getElementById('countTotal').textContent = data.stats.totalEnrolled || 0;
      if (document.getElementById('countPresent')) document.getElementById('countPresent').textContent = data.stats.present || 0;
      if (document.getElementById('countAbsent')) document.getElementById('countAbsent').textContent = data.stats.absent || 0;
      if (document.getElementById('countLate')) document.getElementById('countLate').textContent = data.stats.lateOrGrace || 0;
    }

    renderDailyTable(data.records);
    updatePaginationUI();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="12" class="text-center py-4 text-danger">Error loading daily attendance: ${err.message}</td></tr>`;
  }
}

function renderDailyTable(records) {
  const tbody = document.getElementById('dailyTableBody');
  if (!records || records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" class="text-center py-4 text-muted">No daily attendance records found matching criteria</td></tr>`;
    return;
  }

  const startIdx = (state.daily.page - 1) * state.daily.limit;
  tbody.innerHTML = records.map((r, i) => {
    const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');

    let checkInPill = '';
    if (isAbsent) {
      checkInPill = `<span class="badge-absent">🔴 Absent (No Punch)</span>`;
    } else if (r.check_in_time && r.check_in_time !== '-') {
      checkInPill = `
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="font-mono font-bold" style="color:var(--text-main); font-size:0.9rem;">${r.check_in_time}</span>
          <span class="${r.check_in_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.75rem;">${escapeHtml(r.check_in_label || 'On Time')}</span>
        </div>
      `;
    } else {
      checkInPill = `<span class="text-muted">-</span>`;
    }

    let checkOutPill = '';
    if (isAbsent) {
      checkOutPill = `<span class="text-muted">-</span>`;
    } else if (r.check_out_time && r.check_out_time !== '-') {
      checkOutPill = `
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="font-mono font-bold" style="color:var(--text-main); font-size:0.9rem;">${r.check_out_time}</span>
          <span class="${r.check_out_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.75rem;">${escapeHtml(r.check_out_label || 'Full Day')}</span>
        </div>
      `;
    } else {
      checkOutPill = `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-size:0.75rem;" title="Only 1 punch recorded">Pending / Missing</span>`;
    }

    const dayBadgeClass = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');
    const statusBadgeClass = isAbsent ? 'badge-absent' : (r.daily_badge || 'badge-on-time');

    return `
      <tr>
        <td class="text-muted font-mono">${startIdx + i + 1}</td>
        <td class="font-mono"><strong>${r.date}</strong></td>
        <td><span class="${dayBadgeClass}">${escapeHtml(r.day_name || '')}</span></td>
        <td class="font-mono"><strong>${r.user_id}</strong></td>
        <td>
          <div class="table-user-cell">
            <span class="table-avatar-initial">${String(r.user_id).slice(-2)}</span>
            <span>${escapeHtml(r.employee_name || 'Unassigned')}</span>
          </div>
        </td>
        <td>${escapeHtml(r.department || 'General')}</td>
        <td>
          <span class="badge-shift-pill" title="Assigned Shift">
            <span class="badge-shift-dot" style="background:#1d4ed8;"></span>
            ${escapeHtml(r.shift_name || 'General')}
          </span>
        </td>
        <td>${checkInPill}</td>
        <td>${checkOutPill}</td>
        <td class="font-mono">${r.worked_formatted !== '-' ? `<strong>${r.worked_formatted}</strong>` : '-'}</td>
        <td>
          ${r.ot_hours > 0 ? `
            <span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">
              ⚡ +${r.ot_hours}H OT
            </span>
          ` : '<span class="text-muted">0 H</span>'}
        </td>
        <td>
          <span class="${statusBadgeClass}">
            ${escapeHtml(r.daily_status || (isAbsent ? 'Absent' : 'Present'))}
          </span>
        </td>
      </tr>
    `;
  }).join('');
}

async function loadPunchRecords() {
  const tbody = document.getElementById('recordsTableBody');
  const reqSeq = ++recordsRequestSeq;
  const reqOrg = getActiveOrgFilter();
  if (tbody) tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4">Loading punch records...</td></tr>`;

  try {
    const res = await fetch(`/api/records?${buildQueryString()}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (reqSeq !== recordsRequestSeq || getActiveOrgFilter() !== reqOrg) return;
    if (!data.success) throw new Error(data.error);

    state.records.total = data.pagination.total;
    state.records.totalPages = data.pagination.totalPages || 1;

    renderRecordsTable(data.records);
    updatePaginationUI();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-danger">Error loading records: ${err.message}</td></tr>`;
  }
}

function renderRecordsTable(records) {
  const tbody = document.getElementById('recordsTableBody');
  if (!records || records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">No attendance records found matching the criteria</td></tr>`;
    return;
  }

  const startIdx = (state.records.page - 1) * state.records.limit;
  tbody.innerHTML = records.map((r, i) => {
    const avatarHtml = r.employee_photo
      ? `<img src="${r.employee_photo}" class="table-avatar-img" alt="Photo" onerror="this.outerHTML='<span class=\\'table-avatar-initial\\'>${String(r.user_id).slice(-2)}</span>'">`
      : `<span class="table-avatar-initial">${String(r.user_id).slice(-2)}</span>`;

    const dayBadgeClass = r.day_badge || (r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday'));
    const dayIcon = r.day_icon || (r.day_type === 'WEEKEND' ? '🏖️' : (r.day_type === 'HOLIDAY' ? '🎉' : '💼'));
    const dayLabel = r.day_name || (r.day_type === 'WEEKEND' ? 'Weekend' : (r.day_type === 'HOLIDAY' ? 'Holiday' : 'Weekday'));

    return `
      <tr>
        <td class="text-muted font-mono">${startIdx + i + 1}</td>
        <td class="font-mono"><strong>${formatDateTime(r.punch_time)}</strong></td>
        <td>
          <span class="${dayBadgeClass}" title="${r.day_type_label || ''}">
            ${dayIcon} ${escapeHtml(dayLabel)}
          </span>
        </td>
        <td class="font-mono"><strong>${r.user_id}</strong></td>
        <td>
          <div class="table-user-cell">
            ${avatarHtml}
            <span>${escapeHtml(r.employee_name || 'Unassigned')}</span>
          </div>
        </td>
        <td>${escapeHtml(r.department || 'General')}</td>
        <td>
          <div style="display: flex; flex-direction: column; gap: 3px;">
            <span class="badge-shift-pill" title="Assigned Shift">
              <span class="badge-shift-dot" style="background: ${r.shift_color || '#1d4ed8'};"></span>
              ${escapeHtml(r.shift_name || 'General')}
            </span>
            <span class="${r.punctuality_badge || 'badge-on-time'}">
              ${r.punctuality_icon || '✓'} ${escapeHtml(r.punctuality_label || 'Present')}
            </span>
            ${r.ot_hours > 0 ? `
              <span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;display:inline-flex;align-items:center;gap:4px;width:fit-content;" title="Overtime Approved">
                ⚡ +${r.ot_hours}H OT
              </span>
            ` : ''}
          </div>
        </td>
        <td>${renderVerifyBadge(r.verify_mode, r.verify_name)}</td>
        <td>${renderPunchRoleBadge(r)}</td>
        <td class="font-mono text-muted">${r.device_ip || '192.168.10.15'}</td>
      </tr>
    `;
  }).join('');
}

function updatePaginationUI() {
  const isDaily = state.recordsView === 'daily';
  const page = isDaily ? state.daily.page : state.records.page;
  const limit = isDaily ? state.daily.limit : state.records.limit;
  const total = isDaily ? state.daily.total : state.records.total;
  const totalPages = isDaily ? state.daily.totalPages : state.records.totalPages;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  const unit = isDaily ? 'employees' : 'records';
  document.getElementById('paginationInfo').textContent = `Showing ${start} to ${end} of ${Number(total).toLocaleString()} ${unit}`;
  document.getElementById('pageIndicator').textContent = `Page ${page} of ${totalPages}`;

  document.getElementById('btnPrevPage').disabled = page <= 1;
  document.getElementById('btnNextPage').disabled = page >= totalPages;
}

function triggerExport(format) {
  if (state.recordsView === 'daily') {
    const q = new URLSearchParams();
    if (state.records.search) q.set('search', state.records.search);
    if (state.daily.date) q.set('date', state.daily.date);
    if (state.daily.statusFilter && state.daily.statusFilter !== 'all') {
      q.set('statusFilter', state.daily.statusFilter);
    }
    q.set('format', format);

    showToast(`Generating Daily Attendance ${format.toUpperCase()} export for ${state.daily.date}...`, 'info');
    const org = getActiveOrgFilter(); if (org && org !== 'ALL') q.set('orgId', org);
    window.location.href = `/api/records/daily/export?${q.toString()}`;
  } else {
    const q = new URLSearchParams();
    if (state.records.search) q.set('search', state.records.search);
    if (state.records.startDate) q.set('startDate', state.records.startDate);
    if (state.records.endDate) q.set('endDate', state.records.endDate);
    if (state.records.verifyMode !== 'all') q.set('verifyMode', state.records.verifyMode);
    if (state.records.punchState !== 'all') q.set('punchState', state.records.punchState);
    q.set('format', format);

    showToast(`Generating Punch Logs ${format.toUpperCase()} export...`, 'info');
    const org = getActiveOrgFilter(); if (org && org !== 'ALL') q.set('orgId', org);
    window.location.href = `/api/records/export?${q.toString()}`;
  }
}

// ==========================================
// 3B. Attendance & Timesheet Reports (Daily, Weekly, Monthly)
// ==========================================

// ==========================================
// 3B. Print & PDF Output Configuration Suite
// ==========================================

// Print options defaults are defined at top of file
function loadSavedPrintOptions() {
  try {
    const raw = localStorage.getItem('speedface_print_options');
    if (raw) {
      const parsed = JSON.parse(raw);
      state.printOptions = { ...DEFAULT_PRINT_OPTIONS, ...parsed };
      if (state.printOptions.pageSize) {
        state.reportPageSize = state.printOptions.pageSize;
      }
      return;
    }
  } catch (e) {
    console.warn('Could not load saved print options:', e);
  }
  state.printOptions = { ...DEFAULT_PRINT_OPTIONS };
}

function savePrintOptions() {
  try {
    localStorage.setItem('speedface_print_options', JSON.stringify(state.printOptions));
  } catch (e) {
    console.warn('Could not save print options:', e);
  }
}

function applyAllPrintOptions() {
  if (!state.printOptions) loadSavedPrintOptions();
  const opts = state.printOptions;

  // 1. Page Size & Orientation
  let sizeVal = 'A4 landscape';
  switch (opts.pageSize) {
    case 'a4-portrait': sizeVal = 'A4 portrait'; break;
    case 'letter-landscape': sizeVal = 'letter landscape'; break;
    case 'letter-portrait': sizeVal = 'letter portrait'; break;
    case 'legal-landscape': sizeVal = 'legal landscape'; break;
    case 'legal-portrait': sizeVal = 'legal portrait'; break;
    case 'a3-landscape': sizeVal = 'A3 landscape'; break;
    case 'a4-landscape':
    default: sizeVal = 'A4 landscape'; break;
  }

  // 2. Margins
  let marginVal = '8mm 8mm';
  switch (opts.margin) {
    case 'compact': marginVal = '4mm 5mm'; break;
    case 'wide': marginVal = '14mm 12mm'; break;
    case 'zero': marginVal = '0mm'; break;
    case 'normal':
    default: marginVal = '8mm 8mm'; break;
  }

  const pageRule = `@page { size: ${sizeVal}; margin: ${marginVal}; }`;

  // 3. Font Scale & Table Row Density
  let fontScaleCss = '';
  if (opts.fontScale === 'compact') {
    fontScaleCss = `
      body { font-size: 7pt !important; }
      .data-table th, .matrix-table th { font-size: 6.5pt !important; padding: 2px 3px !important; }
      .data-table td, .matrix-table td { font-size: 6.8pt !important; padding: 2px 3px !important; }
      .emp-book-table th { font-size: 5.8pt !important; padding: 1px 2px !important; }
      .emp-book-table td { font-size: 6pt !important; padding: 1px 2px !important; }
    `;
  } else if (opts.fontScale === 'large') {
    fontScaleCss = `
      body { font-size: 9.5pt !important; }
      .data-table th, .matrix-table th { font-size: 8.5pt !important; padding: 6px 8px !important; }
      .data-table td, .matrix-table td { font-size: 9pt !important; padding: 5px 8px !important; }
      .emp-book-table th { font-size: 7pt !important; padding: 2px 4px !important; }
      .emp-book-table td { font-size: 7.2pt !important; padding: 2px 4px !important; }
    `;
  }

  // 4. Letterhead & Metadata
  let letterheadCss = '';
  if (!opts.showLetterhead) {
    letterheadCss += `
      .print-org-info, .emp-page-org { display: none !important; }
      .print-only-header { border-bottom: none !important; margin-bottom: 4px !important; padding-top: 0 !important; }
      .emp-page-header { border-bottom: none !important; margin-bottom: 2px !important; }
    `;
  }
  if (!opts.showHeaderMeta) {
    letterheadCss += `
      .print-meta-box, .emp-page-meta { display: none !important; }
    `;
  }

  // 5. Signatures
  let signaturesCss = '';
  if (!opts.showSignatures) {
    signaturesCss = `
      .print-only-footer, .emp-page-footer, .print-signatures, .mm-print-signatures { display: none !important; }
    `;
  } else {
    const s1 = opts.sig1Title || 'Prepared By';
    const s1Sub = opts.sig1Sub || 'HR / Attendance Officer';
    const s2 = opts.sig2Title || 'Checked & Verified By';
    const s2Sub = opts.sig2Sub || 'Head of Department';
    const s3 = opts.sig3Title || 'Authorized Approval';
    const s3Sub = opts.sig3Sub || 'Director / General Manager';

    const elS1T = document.getElementById('printSig1Title');
    const elS1S = document.getElementById('printSig1Sub');
    const elS2T = document.getElementById('printSig2Title');
    const elS2S = document.getElementById('printSig2Sub');
    const elS3T = document.getElementById('printSig3Title');
    const elS3S = document.getElementById('printSig3Sub');
    if (elS1T) elS1T.textContent = s1;
    if (elS1S) elS1S.textContent = s1Sub;
    if (elS2T) elS2T.textContent = s2;
    if (elS2S) elS2S.textContent = s2Sub;
    if (elS3T) elS3T.textContent = s3;
    if (elS3S) elS3S.textContent = s3Sub;

    document.querySelectorAll('.records-sig1-title').forEach(el => el.textContent = s1);
    document.querySelectorAll('.records-sig1-sub').forEach(el => el.textContent = s1Sub);
    document.querySelectorAll('.records-sig2-title').forEach(el => el.textContent = s2);
    document.querySelectorAll('.records-sig2-sub').forEach(el => el.textContent = s2Sub);
    document.querySelectorAll('.records-sig3-title').forEach(el => el.textContent = s3);
    document.querySelectorAll('.records-sig3-sub').forEach(el => el.textContent = s3Sub);
  }

  // 6. Ink Saver / Monochrome Mode
  let colorModeCss = '';
  if (opts.colorMode === 'ink-saver') {
    colorModeCss = `
      body { filter: grayscale(100%) !important; }
      .badge-on-time, .badge-late, .badge-absent, .badge-half-day, .badge-short-leave, .badge-tag, .btn-toggle-active {
        background: transparent !important;
        color: #000000 !important;
        border: 1px solid #000000 !important;
        font-weight: 700 !important;
      }
      .data-table th, .matrix-table th {
        background: #f4f4f4 !important;
        color: #000000 !important;
        border-color: #333333 !important;
      }
      .data-table td, .matrix-table td {
        color: #000000 !important;
        border-color: #666666 !important;
      }
      .print-meta-badge {
        background: transparent !important;
        color: #000000 !important;
        border: 1.5px solid #000000 !important;
      }
      .matrix-cell-present, .matrix-cell-late, .matrix-cell-absent, .matrix-cell-halfday, .matrix-cell-shortleave, .matrix-cell-rest {
        color: #000000 !important;
        font-weight: 800 !important;
      }
    `;
  }

  // 7. Repeat Headers
  let repeatHeadersCss = '';
  if (opts.repeatHeaders === false) {
    repeatHeadersCss = `
      .data-table thead, .matrix-table thead, .emp-book-table thead, .mm-print-table thead { display: table-row-group !important; }
    `;
  } else {
    repeatHeadersCss = `
      .data-table thead, .matrix-table thead, .emp-book-table thead, .mm-print-table thead { display: table-header-group !important; }
    `;
  }

  // Inject into dynamicPrintPageStyle
  let styleEl = document.getElementById('dynamicPrintPageStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicPrintPageStyle';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@media print {
    ${pageRule}
    ${fontScaleCss}
    ${letterheadCss}
    ${signaturesCss}
    ${colorModeCss}
    ${repeatHeadersCss}
  }`;

  // Sync toolbar select
  const pSize = document.getElementById('selectReportPageSize');
  if (pSize && pSize.value !== opts.pageSize) {
    pSize.value = opts.pageSize;
  }
}

function applyPrintPageSize(sizeKey) {
  if (!state.printOptions) loadSavedPrintOptions();
  state.printOptions.pageSize = sizeKey;
  state.reportPageSize = sizeKey;
  savePrintOptions();
  applyAllPrintOptions();
}

function prepareRecordsForPrint() {
  const org = state.org || {};
  const elName = document.getElementById('printRecordsOrgName');
  const elSub = document.getElementById('printRecordsOrgSub');
  const elAddr = document.getElementById('printRecordsOrgAddress');
  const elPhone = document.getElementById('printRecordsOrgPhone');
  const elPhoneWrap = document.getElementById('printRecordsOrgPhoneWrap');
  const elEmail = document.getElementById('printRecordsOrgEmail');
  const elEmailWrap = document.getElementById('printRecordsOrgEmailWrap');
  const elWeb = document.getElementById('printRecordsOrgWebsite');
  const elWebWrap = document.getElementById('printRecordsOrgWebsiteWrap');
  const elFooterText = document.getElementById('printRecordsFooterOrgText');

  if (elName) elName.textContent = org.org_name || 'Organization Attendance Report';
  if (elSub) elSub.textContent = org.org_subtitle || '';
  if (elAddr) elAddr.textContent = org.org_address || '';
  if (elPhone) elPhone.textContent = org.org_phone || '';
  if (elPhoneWrap) elPhoneWrap.style.display = org.org_phone ? 'inline' : 'none';
  if (elEmail) elEmail.textContent = org.org_email || '';
  if (elEmailWrap) elEmailWrap.style.display = org.org_email ? 'inline' : 'none';
  if (elWeb) elWeb.textContent = org.org_website || '';
  if (elWebWrap) elWebWrap.style.display = org.org_website ? 'inline' : 'none';
  if (elFooterText) elFooterText.textContent = org.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System';

  const elMainTitle = document.getElementById('printRecordsMainTitle');
  const elBadge = document.getElementById('printRecordsTypeBadge');
  const elPeriod = document.getElementById('printRecordsPeriodRange');
  const elTimestamp = document.getElementById('printRecordsTimestamp');
  const elSubtitle = document.getElementById('printRecordsSubtitle');

  const isDaily = state.recordsView === 'daily';
  if (elBadge) elBadge.textContent = isDaily ? 'Daily Summary' : 'Punch Logs';
  if (elPeriod) {
    if (isDaily) {
      elPeriod.textContent = state.daily.date || new Date().toISOString().split('T')[0];
    } else {
      elPeriod.textContent = (state.records.startDate && state.records.endDate)
        ? `${state.records.startDate} to ${state.records.endDate}`
        : (state.records.quickDate || 'All Records');
    }
  }
  if (elTimestamp) elTimestamp.textContent = new Date().toLocaleString();
  if (elMainTitle) {
    elMainTitle.textContent = isDaily
      ? 'DAILY ATTENDANCE REGISTER (FIRST IN / LAST OUT)'
      : 'DETAILED BIOMETRIC PUNCH AUDIT LOGS';
  }
  if (elSubtitle) {
    if (isDaily) {
      const statFilter = state.daily.statusFilter ? state.daily.statusFilter.toUpperCase() : 'ALL';
      elSubtitle.textContent = `Attendance Date: ${state.daily.date} • Filter: ${statFilter} • Loaded Records: ${state.daily.total || document.querySelectorAll('#dailyTableBody tr').length}`;
    } else {
      elSubtitle.textContent = `Punches Audit Trail • Filter: ${state.records.quickDate || 'All'} • Loaded Records: ${state.records.total || document.querySelectorAll('#recordsTableBody tr').length}`;
    }
  }
}

function applyMonthlyBookPrintScope() {
  if (state.report.scope !== 'monthly_book') {
    document.body.classList.remove('print-single-emp-active');
    return;
  }
  const jumpSelect = document.getElementById('monthlyBookJumpSelect');
  const selectedVal = jumpSelect ? jumpSelect.value : 'all';
  const pages = document.querySelectorAll('.employee-monthly-page');

  if (selectedVal && selectedVal !== 'all') {
    // Single employee selected in Jump to Employee dropdown -> print ONLY that selected employee (all of their month pages)
    document.body.classList.add('print-single-emp-active');
    const matchedPages = [];
    pages.forEach(p => {
      p.classList.remove('print-last-selected-page');
      const match = (p.id === selectedVal) ||
                    (p.dataset.userId && (`emp-page-${p.dataset.userId}` === selectedVal || p.dataset.userId === selectedVal));
      if (match) {
        p.classList.add('print-selected-page');
        p.classList.remove('print-hidden');
        p.style.display = '';
        matchedPages.push(p);
      } else {
        p.classList.remove('print-selected-page');
        p.classList.add('print-hidden');
        p.style.display = 'none';
      }
    });
    if (matchedPages.length > 0) {
      matchedPages[matchedPages.length - 1].classList.add('print-last-selected-page');
    }
  } else {
    // "View All Staff" selected -> print all employee pages
    document.body.classList.remove('print-single-emp-active');
    pages.forEach(p => {
      p.classList.remove('print-selected-page');
      p.classList.remove('print-last-selected-page');
      p.classList.remove('print-hidden');
      p.style.display = '';
    });
  }
}
window.applyMonthlyBookPrintScope = applyMonthlyBookPrintScope;

function renderAllRemainingTableRows() {
  const rows = state.report.activeRows || [];
  const tbody = document.getElementById('reportTableBody');
  if (!tbody || state.report.renderedCount >= rows.length || !state.report.rowRenderer) return;
  const remaining = rows.slice(state.report.renderedCount);
  const frag = document.createElement('tbody');
  frag.innerHTML = remaining.map((r, i) => state.report.rowRenderer(r, state.report.renderedCount + i)).join('');
  while (frag.firstChild) {
    tbody.appendChild(frag.firstChild);
  }
  state.report.renderedCount = rows.length;
  const sentinel = document.getElementById('reportTableScrollSentinel');
  if (sentinel) sentinel.style.display = 'none';
}
window.renderAllRemainingTableRows = renderAllRemainingTableRows;

function formatYmFullTitle(ym) {
  const fullNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const parts = String(ym || '').split('-');
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (!y || !m || m < 1 || m > 12) return String(ym || 'Month');
  return `${fullNames[m - 1]} ${y}`;
}

function computeTimesheetRowsTotals(rows) {
  const todayStr = new Date().toISOString().split('T')[0];
  let totalWorkedMins = 0;
  let totalOtHours = 0;
  let daysPresent = 0;
  let daysAbsent = 0;
  let elapsedWorkDays = 0;
  let scheduledWorkDays = 0;
  let halfDays = 0;
  let graceUsed = 0;
  let shortLeaveUsed = 0;
  let totalPunches = 0;

  (rows || []).forEach(r => {
    totalWorkedMins += r.worked_minutes || 0;
    totalOtHours += r.ot_hours || 0;
    totalPunches += r.punch_count || 0;
    const isFuture = r.date > todayStr;
    if (r.punch_count > 0) {
      daysPresent++;
    } else if (r.daily_status === 'Absent' || (!isFuture && r.day_type === 'WEEKDAY' && r.punch_count === 0)) {
      daysAbsent++;
    }
    if (r.day_type === 'WEEKDAY') {
      scheduledWorkDays++;
      if (!isFuture) elapsedWorkDays++;
    }
    if (r.daily_status && r.daily_status.includes('Half Day')) halfDays++;
    if (r.check_in_status === 'ON_TIME_GRACE' || (r.daily_status && r.daily_status.includes('Grace'))) graceUsed++;
    if (r.daily_status && r.daily_status.includes('Short Leave')) shortLeaveUsed++;
  });

  const hours = Math.floor(totalWorkedMins / 60);
  const mins = totalWorkedMins % 60;
  const baseWorkDays = elapsedWorkDays > 0 ? elapsedWorkDays : scheduledWorkDays;
  const attPct = baseWorkDays > 0 ? ((daysPresent / baseWorkDays) * 100).toFixed(1) + '%' : '0%';

  return {
    monthDays: (rows || []).length,
    scheduledWorkDays,
    elapsedWorkDays,
    daysPresent,
    daysAbsent,
    halfDays,
    graceUsed,
    shortLeaveUsed,
    totalPunches,
    totalWorkedMins,
    totalWorkedFormatted: `${hours}h ${mins}m`,
    totalOtHours: Number(totalOtHours.toFixed(2)),
    attendance_pct: attPct
  };
}

function buildMultiMonthPrintBannerHtml({ badgeLabel, mainTitle, subtitle, periodLabel, genTimestamp, extraStripHtml = '' }) {
  const org = state.org || {};
  return `
    <div class="mm-print-letterhead">
      <div class="mm-print-letterhead-top">
        <div class="print-org-info">
          <h1 class="print-org-name">${escapeHtml(org.org_name || 'Organization Attendance Report')}</h1>
          ${org.org_subtitle ? `<div class="print-org-sub">${escapeHtml(org.org_subtitle)}</div>` : ''}
          <div class="print-org-details">
            ${escapeHtml(org.org_address || '')}
            ${org.org_phone ? ` &bull; Tel: ${escapeHtml(org.org_phone)}` : ''}
            ${org.org_email ? ` &bull; Email: ${escapeHtml(org.org_email)}` : ''}
            ${org.org_website ? ` &bull; Web: ${escapeHtml(org.org_website)}` : ''}
          </div>
        </div>
        <div class="print-meta-box">
          <div class="print-meta-badge">${escapeHtml(badgeLabel)}</div>
          <div style="font-weight: 700; margin-bottom: 2px;">Period: ${escapeHtml(periodLabel)}</div>
          <div>Generated: ${escapeHtml(genTimestamp)}</div>
          <div>System: SpeedFace-V5L Terminal</div>
        </div>
      </div>
      <div class="mm-print-title-bar">
        <h2 class="print-report-title">${escapeHtml(mainTitle)}</h2>
        <div class="print-report-desc">${escapeHtml(subtitle)}</div>
      </div>
    </div>
    ${extraStripHtml}
  `;
}

function buildMultiMonthPrintSignaturesHtml(sectionNote) {
  const org = state.org || {};
  const opts = state.printOptions || DEFAULT_PRINT_OPTIONS;
  return `
    <div class="mm-print-signatures">
      <div class="print-signatures">
        <div class="print-sig-block">
          <div class="print-sig-line"></div>
          <div class="print-sig-title">${escapeHtml(opts.sig1Title || 'Prepared By')}</div>
          <div class="print-sig-sub">${escapeHtml(opts.sig1Sub || 'HR / Attendance Officer')}</div>
        </div>
        <div class="print-sig-block">
          <div class="print-sig-line"></div>
          <div class="print-sig-title">${escapeHtml(opts.sig2Title || 'Checked & Verified By')}</div>
          <div class="print-sig-sub">${escapeHtml(opts.sig2Sub || 'Head of Department')}</div>
        </div>
        <div class="print-sig-block">
          <div class="print-sig-line"></div>
          <div class="print-sig-title">${escapeHtml(opts.sig3Title || 'Authorized Approval')}</div>
          <div class="print-sig-sub">${escapeHtml(opts.sig3Sub || 'Director / General Manager')}</div>
        </div>
      </div>
      <div class="mm-print-footer-note">
        <span>${escapeHtml(org.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System')}</span>
        <span>${escapeHtml(sectionNote || 'Official Record • Confidential')}</span>
      </div>
    </div>
  `;
}

function clearMultiMonthPrintView() {
  document.body.classList.remove('multi-month-paginated-print');
  const container = document.getElementById('multiMonthPrintView');
  if (container) container.innerHTML = '';
}
window.clearMultiMonthPrintView = clearMultiMonthPrintView;

/**
 * Builds paginated Multi-Month print sections inside #multiMonthPrintView:
 * - Every new calendar month starts on a brand-new printed page (break-before: page).
 * - Full Organization Letterhead + Month Period + Table Column Headers are placed inside
 *   <thead> (display: table-header-group), so whenever a month spans multiple pages,
 *   every continuation page automatically breaks with the full header.
 */
function buildMultiMonthPrintView() {
  const container = document.getElementById('multiMonthPrintView');
  const repType = state.report?.type;
  const repScope = state.report?.scope;
  const data = state.report?.data;

  if (!container || repType !== 'multi_month' || !data || repScope === 'monthly_book') {
    clearMultiMonthPrintView();
    return false;
  }

  const genTimestamp = new Date().toLocaleString();
  const sectionsHtml = [];

  if (repScope === 'single') {
    // Group individual employee timesheet rows by calendar month (YYYY-MM)
    const emp = data.employee || {};
    const fullName = [emp.title, emp.employee_name].filter(Boolean).join(' ') || `User ID ${state.report.userId}`;
    const byMonth = new Map();
    (data.timesheet || []).forEach(r => {
      const ym = String(r.date || '').slice(0, 7);
      if (!ym) return;
      if (!byMonth.has(ym)) byMonth.set(ym, []);
      byMonth.get(ym).push(r);
    });
    const monthKeys = Array.from(byMonth.keys()).sort((a, b) => a.localeCompare(b));

    monthKeys.forEach((ym, mIdx) => {
      const rows = byMonth.get(ym) || [];
      const mTitle = formatYmFullTitle(ym);
      const mTot = computeTimesheetRowsTotals(rows);

      const empStripHtml = `
        <div class="mm-print-emp-strip">
          <div>
            <strong>${escapeHtml(fullName)}</strong>
            <span class="font-mono" style="margin-left: 6px;">(ID: ${escapeHtml(emp.user_id || state.report.userId)})</span>
            &bull; Dept: <strong>${escapeHtml(emp.department || 'General')}</strong>
            &bull; Shift: <strong>${escapeHtml(emp.shift_name || 'General Shift')}</strong>
          </div>
          <div class="mm-print-emp-kpis">
            <span>Work: ${mTot.scheduledWorkDays}d</span>
            <span style="color:#15803d;">Pres: ${mTot.daysPresent}d</span>
            <span style="color:#b91c1c;">Abs: ${mTot.daysAbsent}d</span>
            <span>HD: ${mTot.halfDays}</span>
            <span>Grace: ${mTot.graceUsed}</span>
            <span>SL: ${mTot.shortLeaveUsed}</span>
            <span style="color:#1e3a8a;">Worked: ${mTot.totalWorkedFormatted}</span>
            <span style="color:#7e22ce;">OT: +${mTot.totalOtHours}H</span>
            <span style="color:#0369a1;">Rate: ${mTot.attendance_pct}</span>
          </div>
        </div>
      `;

      const bannerHtml = buildMultiMonthPrintBannerHtml({
        badgeLabel: `Month ${mIdx + 1} of ${monthKeys.length}`,
        mainTitle: 'MULTI-MONTH EMPLOYEE TIMESHEET',
        subtitle: `${fullName} • ${mTitle} (Selection: ${data.periodLabel || ym})`,
        periodLabel: mTitle,
        genTimestamp,
        extraStripHtml: empStripHtml
      });

      const colStates = state.report?.columns?.monthly_single || {};
      const prefixKeys = ['col-idx', 'col-date', 'col-day', 'col-shift', 'col-checkin', 'col-checkout'];
      const visiblePrefixSpan = Math.max(1, prefixKeys.filter(k => colStates[k] !== false).length);
      const bodyRowsHtml = rows.map((r, idx) => renderMonthlySingleRow(r, idx)).join('');
      const totalsRowHtml = `
        <tr class="mm-print-totals-row">
          <td colspan="${visiblePrefixSpan}" style="text-align: right; padding-right: 8px;">${escapeHtml(mTitle.toUpperCase())} TOTALS:</td>
          <td class="font-mono text-center" data-col="col-punches">${mTot.totalPunches}</td>
          <td class="font-mono" data-col="col-worked">${mTot.totalWorkedFormatted}</td>
          <td class="font-mono" data-col="col-ot">${mTot.totalOtHours > 0 ? `+${mTot.totalOtHours}H` : '0H'}</td>
          <td data-col="col-status">Present: ${mTot.daysPresent}d &bull; Absent: ${mTot.daysAbsent}d &bull; Rate: ${mTot.attendance_pct}</td>
        </tr>
      `;

      sectionsHtml.push(`
        <section class="mm-print-page" data-month="${ym}">
          <table class="data-table mm-print-table">
            <thead>
              <tr class="mm-print-banner-row">
                <th colspan="10" class="mm-print-banner-cell">${bannerHtml}</th>
              </tr>
              <tr class="mm-print-cols-row">
                <th data-col="col-idx">#</th>
                <th data-col="col-date">Date</th>
                <th data-col="col-day">Day</th>
                <th data-col="col-shift">Shift</th>
                <th data-col="col-checkin">Check-In (First Punch)</th>
                <th data-col="col-checkout">Check-Out (Last Punch)</th>
                <th data-col="col-punches">Punches</th>
                <th data-col="col-worked">Worked Duration</th>
                <th data-col="col-ot">OT (Hours)</th>
                <th data-col="col-status">Daily Status / Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${bodyRowsHtml}
              ${totalsRowHtml}
            </tbody>
          </table>
          ${buildMultiMonthPrintSignaturesHtml(`${mTitle} • Month ${mIdx + 1} of ${monthKeys.length} • Multi-Month Timesheet`)}
        </section>
      `);
    });
  } else if (repScope === 'monthly_matrix') {
    // Split All Days Matrix cleanly by calendar month so each month fits landscape width & starts on a new page
    const allDates = data.dateList || [];
    const records = data.records || [];
    const layout = getMatrixLayout();
    const datesByMonth = new Map();
    allDates.forEach(dStr => {
      const ym = String(dStr || '').slice(0, 7);
      if (!ym) return;
      if (!datesByMonth.has(ym)) datesByMonth.set(ym, []);
      datesByMonth.get(ym).push(dStr);
    });
    const monthKeys = Array.from(datesByMonth.keys()).sort((a, b) => a.localeCompare(b));
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    monthKeys.forEach((ym, mIdx) => {
      const mDates = datesByMonth.get(ym) || [];
      const mTitle = formatYmFullTitle(ym);
      const colSpanTotal = layout === 'proposed' ? mDates.length : (5 + mDates.length + 9);

      const bannerHtml = buildMultiMonthPrintBannerHtml({
        badgeLabel: `Matrix • Month ${mIdx + 1}/${monthKeys.length}`,
        mainTitle: 'MULTI-MONTH ATTENDANCE MATRIX REGISTER',
        subtitle: `${mTitle} • Active Staff: ${records.length} • Full Selection: ${data.periodLabel || ym}`,
        periodLabel: mTitle,
        genTimestamp
      });

      const dayHeadersHtml = mDates.map(dStr => {
        const dObj = new Date(dStr + 'T00:00:00');
        const dName = dayNames[dObj.getDay()] || '';
        const isWeekend = (dObj.getDay() === 0 || dObj.getDay() === 6);
        const dayNum = dStr.slice(8);
        return `
          <th class="matrix-day-th ${isWeekend ? 'matrix-day-weekend-th' : ''}">
            <span class="matrix-day-num">${dayNum}</span>
            <span class="matrix-day-name">${dName}</span>
          </th>
        `;
      }).join('');

      const colsRowHtml = layout === 'proposed'
        ? `<tr class="mm-print-cols-row">${dayHeadersHtml}</tr>`
        : `
          <tr class="mm-print-cols-row">
            <th class="matrix-col-idx" data-col="col-idx">#</th>
            <th class="matrix-col-uid" data-col="col-uid">User ID</th>
            <th class="matrix-col-name" data-col="col-emp">Employee Name</th>
            <th class="matrix-col-dept" data-col="col-dept" style="text-align: left;">Department</th>
            <th class="matrix-col-shift" data-col="col-shift" style="text-align: left;">Shift</th>
            ${dayHeadersHtml}
            <th class="matrix-tot-th matrix-tot-workdays" data-col="col-totals">Work</th>
            <th class="matrix-tot-th matrix-tot-pres" data-col="col-totals" style="color:#15803d;">Pres</th>
            <th class="matrix-tot-th matrix-tot-abs" data-col="col-totals" style="color:#b91c1c;">Abs</th>
            <th class="matrix-tot-th matrix-tot-hd" data-col="col-totals" style="color:#c2410c;">HD</th>
            <th class="matrix-tot-th matrix-tot-grace" data-col="col-totals" style="color:#a16207;">Grace</th>
            <th class="matrix-tot-th matrix-tot-sl" data-col="col-totals" style="color:#0369a1;">SL</th>
            <th class="matrix-tot-th matrix-tot-worked" data-col="col-totals" style="color:#1d4ed8;">Worked</th>
            <th class="matrix-tot-th matrix-tot-ot" data-col="col-totals" style="color:#7e22ce;">OT</th>
            <th class="matrix-tot-th matrix-tot-att" data-col="col-totals" style="color:#0284c7;">Att %</th>
          </tr>
        `;

      const monthRowsHtml = records.map((rec, empIdx) => {
        const days = rec.days || {};
        // Recompute per-month totals accurately for this month's days
        let totalWorkedMins = 0, totalOtHours = 0, daysPresent = 0, daysAbsent = 0, scheduledWorkDays = 0, halfDays = 0, graceUsed = 0, shortLeaveUsed = 0;
        mDates.forEach(dStr => {
          const d = days[dStr];
          if (!d) return;
          totalWorkedMins += d.worked_minutes || 0;
          totalOtHours += d.ot_hours || 0;
          if (d.punch_count > 0) daysPresent++;
          else if (d.daily_status === 'Absent') daysAbsent++;
          if (d.day_type === 'WEEKDAY') scheduledWorkDays++;
          if (d.daily_status && d.daily_status.includes('Half Day')) halfDays++;
          if (d.daily_status && d.daily_status.includes('Grace')) graceUsed++;
          if (d.daily_status && d.daily_status.includes('Short Leave')) shortLeaveUsed++;
        });
        const h = Math.floor(totalWorkedMins / 60);
        const m = totalWorkedMins % 60;
        const attPct = scheduledWorkDays > 0 ? ((daysPresent / scheduledWorkDays) * 100).toFixed(1) + '%' : '0%';
        const monthRec = {
          employee: rec.employee,
          days,
          totals: {
            monthDays: mDates.length,
            scheduledWorkDays,
            daysPresent,
            daysAbsent,
            halfDays,
            graceUsed,
            shortLeaveUsed,
            totalWorkedMins,
            totalWorkedFormatted: `${h}h ${m}m`,
            totalOtHours: Number(totalOtHours.toFixed(2)),
            attendance_pct: attPct
          }
        };
        return layout === 'proposed'
          ? renderMatrixProposedEmployeeRows(monthRec, empIdx, mDates)
          : renderMatrixStandardEmployeeRow(monthRec, empIdx, mDates);
      }).join('');

      sectionsHtml.push(`
        <section class="mm-print-page" data-month="${ym}">
          <table class="data-table matrix-table mm-print-table ${layout === 'proposed' ? 'matrix-layout-proposed' : ''}">
            <thead>
              <tr class="mm-print-banner-row">
                <th colspan="${colSpanTotal}" class="mm-print-banner-cell">${bannerHtml}</th>
              </tr>
              ${colsRowHtml}
            </thead>
            <tbody>
              ${monthRowsHtml}
            </tbody>
          </table>
          ${buildMultiMonthPrintSignaturesHtml(`${mTitle} • Matrix Month ${mIdx + 1} of ${monthKeys.length}`)}
        </section>
      `);
    });
  } else {
    // Scope === 'all' (All Users Summary):
    // Render each selected month on its own new page (with repeating full header on every page break),
    // followed by the Combined Multi-Month Summary on a new page when >1 month is selected.
    const breakdowns = Array.isArray(data.monthlyBreakdowns) && data.monthlyBreakdowns.length > 0
      ? data.monthlyBreakdowns
      : [{ month: data.month || 'SUMMARY', periodLabel: data.periodLabel || 'Multi-Month Summary', records: data.records || [] }];

    const actFilter = state.report.activeOnly ? 'Active Personnel Only' : 'All Personnel (Active & Inactive)';
    const grpFilter = (state.report?.group && state.report.group !== 'all')
      ? (state.report.group === 'unassigned' ? ' • Group: Unassigned' : ` • Group: ${state.report.group}`)
      : '';

    const allSections = breakdowns.map((b, idx) => ({
      key: b.month,
      badge: breakdowns.length > 1 ? `Month ${idx + 1} of ${breakdowns.length}` : 'Monthly Summary',
      title: 'MONTHLY ATTENDANCE & PAYROLL SUMMARY',
      periodLabel: b.periodLabel || formatYmFullTitle(b.month),
      workDaysHeader: 'Month Work Days',
      graceHeader: 'Grace (X/2)',
      slHeader: 'Short Leaves (Y/2)',
      records: b.records || [],
      footerNote: `${b.periodLabel || b.month} • Month ${idx + 1} of ${breakdowns.length}`
    }));

    if (breakdowns.length > 1) {
      allSections.push({
        key: 'COMBINED',
        badge: `Combined (${breakdowns.length} Months)`,
        title: 'COMBINED MULTI-MONTH ATTENDANCE & PAYROLL SUMMARY',
        periodLabel: data.periodLabel || `${breakdowns.length} Selected Months`,
        workDaysHeader: 'Total Work Days',
        graceHeader: 'Grace Used',
        slHeader: 'Short Leaves',
        records: data.records || [],
        footerNote: `Combined Summary • ${data.periodLabel || `${breakdowns.length} Months`}`
      });
    }

    allSections.forEach(sec => {
      const bannerHtml = buildMultiMonthPrintBannerHtml({
        badgeLabel: sec.badge,
        mainTitle: sec.title,
        subtitle: `Roster Scope: ${actFilter}${grpFilter} • Total Staff: ${sec.records.length} • Period: ${sec.periodLabel}`,
        periodLabel: sec.periodLabel,
        genTimestamp
      });
      const rowsHtml = sec.records.map((r, idx) => renderMonthlyAllUsersRow(r, idx)).join('');
      sectionsHtml.push(`
        <section class="mm-print-page" data-month="${escapeHtml(sec.key)}">
          <table class="data-table mm-print-table">
            <thead>
              <tr class="mm-print-banner-row">
                <th colspan="14" class="mm-print-banner-cell">${bannerHtml}</th>
              </tr>
              <tr class="mm-print-cols-row">
                <th data-col="col-idx">#</th>
                <th data-col="col-uid">User ID</th>
                <th data-col="col-emp">Employee Name</th>
                <th data-col="col-dept">Department</th>
                <th data-col="col-shift">Shift</th>
                <th data-col="col-workdays">${sec.workDaysHeader}</th>
                <th data-col="col-present">Days Present</th>
                <th data-col="col-absent">Days Absent</th>
                <th data-col="col-half">Half Days</th>
                <th data-col="col-grace">${sec.graceHeader}</th>
                <th data-col="col-shortleave">${sec.slHeader}</th>
                <th data-col="col-worked">Total Worked Time</th>
                <th data-col="col-ot">Total OT (Hours)</th>
                <th data-col="col-rate">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          ${buildMultiMonthPrintSignaturesHtml(sec.footerNote)}
        </section>
      `);
    });
  }

  if (sectionsHtml.length === 0) {
    clearMultiMonthPrintView();
    return false;
  }

  container.innerHTML = sectionsHtml.join('');
  document.body.classList.add('multi-month-paginated-print');
  if (typeof applyReportColumnStyles === 'function') applyReportColumnStyles();
  return true;
}
window.buildMultiMonthPrintView = buildMultiMonthPrintView;

let isPrintDialogOpen = false;

function triggerPrintDialog() {
  if (isPrintDialogOpen) {
    console.warn('[Print] Print dialog already in progress. Ignoring duplicate trigger.');
    return;
  }
  isPrintDialogOpen = true;

  try {
    const scope = state.report?.scope;
    if (scope === 'monthly_book') {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingBookPages === 'function') renderAllRemainingBookPages();
      if (typeof applyMonthlyBookPrintScope === 'function') applyMonthlyBookPrintScope();
    } else if (state.report?.type === 'multi_month') {
      buildMultiMonthPrintView();
    } else if (scope === 'monthly_matrix' || scope === 'matrix') {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingMatrixRows === 'function') {
        renderAllRemainingMatrixRows();
      }
    } else {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingTableRows === 'function') {
        renderAllRemainingTableRows();
      }
    }
    prepareReportForPrint();
    applyAllPrintOptions();
    window.print();
  } finally {
    // Release debounce lock after safety window
    setTimeout(() => {
      isPrintDialogOpen = false;
    }, 1500);
  }
}
window.triggerPrintDialog = triggerPrintDialog;

function openPrintOptionsModal() {
  if (!state.printOptions) loadSavedPrintOptions();
  const opts = state.printOptions;

  const mPageSize = document.getElementById('modalPrintPageSize');
  const mMargin = document.getElementById('modalPrintMargin');
  const mFontScale = document.getElementById('modalPrintFontScale');
  const mColorMode = document.getElementById('modalPrintColorMode');
  const mRepeat = document.getElementById('modalPrintRepeatHeaders');
  const mLetterhead = document.getElementById('modalPrintShowLetterhead');
  const mMeta = document.getElementById('modalPrintShowMeta');
  const mSigs = document.getElementById('modalPrintShowSignatures');
  const mS1T = document.getElementById('modalPrintSig1Title');
  const mS1S = document.getElementById('modalPrintSig1Sub');
  const mS2T = document.getElementById('modalPrintSig2Title');
  const mS2S = document.getElementById('modalPrintSig2Sub');
  const mS3T = document.getElementById('modalPrintSig3Title');
  const mS3S = document.getElementById('modalPrintSig3Sub');
  const mBookScope = document.getElementById('modalPrintBookScope');

  if (mPageSize) mPageSize.value = opts.pageSize || 'a4-landscape';
  if (mMargin) mMargin.value = opts.margin || 'normal';
  if (mFontScale) mFontScale.value = opts.fontScale || 'standard';
  if (mColorMode) mColorMode.value = opts.colorMode || 'color';
  if (mRepeat) mRepeat.checked = opts.repeatHeaders !== false;
  if (mLetterhead) mLetterhead.checked = opts.showLetterhead !== false;
  if (mMeta) mMeta.checked = opts.showHeaderMeta !== false;
  if (mSigs) mSigs.checked = opts.showSignatures !== false;
  if (mS1T) mS1T.value = opts.sig1Title || 'Prepared By';
  if (mS1S) mS1S.value = opts.sig1Sub || 'HR / Attendance Officer';
  if (mS2T) mS2T.value = opts.sig2Title || 'Checked & Verified By';
  if (mS2S) mS2S.value = opts.sig2Sub || 'Head of Department';
  if (mS3T) mS3T.value = opts.sig3Title || 'Authorized Approval';
  if (mS3S) mS3S.value = opts.sig3Sub || 'Director / General Manager';
  const jumpSelect = document.getElementById('monthlyBookJumpSelect');
  if (mBookScope) {
    if (jumpSelect && jumpSelect.value && jumpSelect.value !== 'all') {
      mBookScope.value = 'selected';
    } else {
      mBookScope.value = opts.bookScope || 'all';
    }
  }

  const modal = document.getElementById('printOptionsModal');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}
window.openPrintOptionsModal = openPrintOptionsModal;

function closePrintOptionsModal() {
  const modal = document.getElementById('printOptionsModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}
window.closePrintOptionsModal = closePrintOptionsModal;

function readPrintOptionsFromModal() {
  const mPageSize = document.getElementById('modalPrintPageSize');
  const mMargin = document.getElementById('modalPrintMargin');
  const mFontScale = document.getElementById('modalPrintFontScale');
  const mColorMode = document.getElementById('modalPrintColorMode');
  const mRepeat = document.getElementById('modalPrintRepeatHeaders');
  const mLetterhead = document.getElementById('modalPrintShowLetterhead');
  const mMeta = document.getElementById('modalPrintShowMeta');
  const mSigs = document.getElementById('modalPrintShowSignatures');
  const mS1T = document.getElementById('modalPrintSig1Title');
  const mS1S = document.getElementById('modalPrintSig1Sub');
  const mS2T = document.getElementById('modalPrintSig2Title');
  const mS2S = document.getElementById('modalPrintSig2Sub');
  const mS3T = document.getElementById('modalPrintSig3Title');
  const mS3S = document.getElementById('modalPrintSig3Sub');
  const mBookScope = document.getElementById('modalPrintBookScope');

  return {
    pageSize: mPageSize ? mPageSize.value : 'a4-landscape',
    margin: mMargin ? mMargin.value : 'normal',
    fontScale: mFontScale ? mFontScale.value : 'standard',
    colorMode: mColorMode ? mColorMode.value : 'color',
    repeatHeaders: mRepeat ? mRepeat.checked : true,
    showLetterhead: mLetterhead ? mLetterhead.checked : true,
    showHeaderMeta: mMeta ? mMeta.checked : true,
    showSignatures: mSigs ? mSigs.checked : true,
    sig1Title: (mS1T && mS1T.value.trim()) ? mS1T.value.trim() : 'Prepared By',
    sig1Sub: (mS1S && mS1S.value.trim()) ? mS1S.value.trim() : 'HR / Attendance Officer',
    sig2Title: (mS2T && mS2T.value.trim()) ? mS2T.value.trim() : 'Checked & Verified By',
    sig2Sub: (mS2S && mS2S.value.trim()) ? mS2S.value.trim() : 'Head of Department',
    sig3Title: (mS3T && mS3T.value.trim()) ? mS3T.value.trim() : 'Authorized Approval',
    sig3Sub: (mS3S && mS3S.value.trim()) ? mS3S.value.trim() : 'Director / General Manager',
    bookScope: mBookScope ? mBookScope.value : 'all'
  };
}

function savePrintOptionsFromModal() {
  state.printOptions = readPrintOptionsFromModal();
  state.reportPageSize = state.printOptions.pageSize;
  savePrintOptions();
  applyAllPrintOptions();

  // If in Monthly Book view, keep Jump to Employee select in sync
  const jumpSelect = document.getElementById('monthlyBookJumpSelect');
  if (jumpSelect && state.report.scope === 'monthly_book') {
    if (state.printOptions.bookScope === 'all' && jumpSelect.value !== 'all') {
      jumpSelect.value = 'all';
      jumpSelect.dispatchEvent(new Event('change'));
    } else if (state.printOptions.bookScope === 'selected' && jumpSelect.value === 'all' && jumpSelect.options.length > 1) {
      jumpSelect.selectedIndex = 1;
      jumpSelect.dispatchEvent(new Event('change'));
    }
  }

  closePrintOptionsModal();
  showToast('Print & PDF options saved successfully', 'success');
}
window.savePrintOptionsFromModal = savePrintOptionsFromModal;

function resetPrintOptionsToDefaults() {
  state.printOptions = { ...DEFAULT_PRINT_OPTIONS };
  state.reportPageSize = state.printOptions.pageSize;
  savePrintOptions();
  openPrintOptionsModal();
  applyAllPrintOptions();
  showToast('Print options reset to defaults', 'info');
}
window.resetPrintOptionsToDefaults = resetPrintOptionsToDefaults;

function executePrintFromModal() {
  savePrintOptionsFromModal();
  if (state.currentTab === 'tab-records') {
    prepareRecordsForPrint();
    applyAllPrintOptions();
    window.print();
  } else {
    triggerPrintDialog();
  }
}
window.executePrintFromModal = executePrintFromModal;

function initPrintOptions() {
  loadSavedPrintOptions();
  applyAllPrintOptions();

  // Toolbar Options Buttons
  document.getElementById('btnOpenPrintOptionsModal')?.addEventListener('click', openPrintOptionsModal);
  document.getElementById('btnMonthlyBookPrintOptions')?.addEventListener('click', openPrintOptionsModal);

  // Modal Actions
  document.getElementById('btnPrintOptionsModalClose')?.addEventListener('click', closePrintOptionsModal);
  document.getElementById('btnModalPrintCancel')?.addEventListener('click', closePrintOptionsModal);
  document.getElementById('btnModalPrintSave')?.addEventListener('click', savePrintOptionsFromModal);
  document.getElementById('btnModalPrintReset')?.addEventListener('click', resetPrintOptionsToDefaults);
  document.getElementById('btnModalPrintExecute')?.addEventListener('click', executePrintFromModal);

  // Close modal when clicking backdrop
  const printModal = document.getElementById('printOptionsModal');
  if (printModal) {
    printModal.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop')) {
        closePrintOptionsModal();
      }
    });
  }

  // Attendance Records Print button
  document.getElementById('btnPrintRecords')?.addEventListener('click', () => {
    prepareRecordsForPrint();
    applyAllPrintOptions();
    window.print();
  });

  // After print: restore any hidden elements and clear multi-month print view
  window.addEventListener('afterprint', () => {
    isPrintDialogOpen = false;
    clearMultiMonthPrintView();
    document.querySelectorAll('.employee-monthly-page').forEach(p => p.style.display = '');
  });
}

function prepareReportForPrint() {
  const org = state.org || {};
  const elName = document.getElementById('printOrgName');
  const elSub = document.getElementById('printOrgSub');
  const elAddr = document.getElementById('printOrgAddress');
  const elPhone = document.getElementById('printOrgPhone');
  const elPhoneWrap = document.getElementById('printOrgPhoneWrap');
  const elEmail = document.getElementById('printOrgEmail');
  const elEmailWrap = document.getElementById('printOrgEmailWrap');
  const elWeb = document.getElementById('printOrgWebsite');
  const elWebWrap = document.getElementById('printOrgWebsiteWrap');
  const elFooterText = document.getElementById('printFooterOrgText');

  if (elName) elName.textContent = org.org_name || 'Organization Attendance Report';
  if (elSub) elSub.textContent = org.org_subtitle || '';
  if (elAddr) elAddr.textContent = org.org_address || '';
  if (elPhone) elPhone.textContent = org.org_phone || '';
  if (elPhoneWrap) elPhoneWrap.style.display = org.org_phone ? 'inline' : 'none';
  if (elEmail) elEmail.textContent = org.org_email || '';
  if (elEmailWrap) elEmailWrap.style.display = org.org_email ? 'inline' : 'none';
  if (elWeb) elWeb.textContent = org.org_website || '';
  if (elWebWrap) elWebWrap.style.display = org.org_website ? 'inline' : 'none';
  if (elFooterText) elFooterText.textContent = org.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System';

  // Metadata
  const repType = state.report.type; // 'daily' | 'weekly' | 'monthly'
  const repScope = state.report.scope; // 'all' | 'single'
  const repData = state.report.data || {};

  let mainTitle = 'COMPANY ATTENDANCE REPORT';
  let badgeLabel = 'Daily Report';
  let periodLabel = state.report.date;

  if (repType === 'daily' || repType === 'daily_leaves') {
    periodLabel = state.report.date;
    badgeLabel = repType === 'daily_leaves' ? 'Daily Status & Leaves' : 'Daily Attendance';
    mainTitle = repScope === 'single'
      ? 'DAILY EMPLOYEE TIMESHEET'
      : (repType === 'daily_leaves' ? 'DAILY ATTENDANCE & LEAVE STATUS REPORT' : 'DAILY ATTENDANCE ROLL-CALL AUDIT REPORT');
  } else if (repType === 'duty_leave') {
    periodLabel = repData.periodLabel || (state.report.dutyPeriodMode === 'range'
      ? `${state.report.dutyStartDate} to ${state.report.dutyEndDate}`
      : state.report.month);
    badgeLabel = 'Duty Leave Report';
    mainTitle = repScope === 'single'
      ? 'EMPLOYEE DUTY LEAVE & ATTENDANCE RECONCILIATION REPORT'
      : 'DUTY LEAVE & BIOMETRIC ATTENDANCE REPORT';
  } else if (repType === 'weekly') {
    periodLabel = repData.periodLabel || `${repData.startDate || state.report.weekDate} to ${repData.endDate || state.report.weekDate}`;
    badgeLabel = 'Weekly Summary';
    mainTitle = repScope === 'single' ? 'WEEKLY EMPLOYEE TIMESHEET' : 'WEEKLY COMPANY ATTENDANCE SUMMARY';
  } else if (repType === 'monthly' || repType === 'multi_month') {
    const isMulti = repType === 'multi_month';
    periodLabel = repData.periodLabel || (isMulti ? (state.report.months || []).join(', ') : state.report.month);
    badgeLabel = isMulti ? 'Multi-Month Report' : 'Monthly Payroll';
    if (repScope === 'monthly_book') {
      badgeLabel = isMulti ? 'Multi-Month Book' : 'Monthly Book';
      mainTitle = isMulti
        ? 'MULTI-MONTH EMPLOYEE ATTENDANCE BOOK (1 PAGE PER USER)'
        : 'MONTHLY EMPLOYEE ATTENDANCE BOOK (1 PAGE PER USER)';
    } else if (repScope === 'monthly_matrix') {
      badgeLabel = isMulti ? 'Multi-Month Matrix' : 'Monthly Matrix';
      mainTitle = isMulti
        ? 'MULTI-MONTH ATTENDANCE REGISTER & MATRIX (ALL DAYS)'
        : 'MONTHLY ATTENDANCE REGISTER & MATRIX (ALL DAYS)';
    } else {
      mainTitle = repScope === 'single'
        ? (isMulti ? 'MULTI-MONTH EMPLOYEE TIMESHEET' : 'MONTHLY EMPLOYEE TIMESHEET')
        : (isMulti ? 'MULTI-MONTH ATTENDANCE & PAYROLL SUMMARY' : 'MONTHLY ATTENDANCE & PAYROLL SUMMARY');
    }
  }

  const elMainTitle = document.getElementById('printReportMainTitle');
  const elBadge = document.getElementById('printReportTypeBadge');
  const elPeriod = document.getElementById('printPeriodRange');
  const elTimestamp = document.getElementById('printReportTimestamp');
  const elSubtitle = document.getElementById('printReportSubtitle');

  if (elMainTitle) elMainTitle.textContent = mainTitle;
  if (elBadge) elBadge.textContent = badgeLabel;
  if (elPeriod) elPeriod.textContent = periodLabel;
  if (elTimestamp) elTimestamp.textContent = new Date().toLocaleString();

  if (elSubtitle) {
    if (repScope === 'single') {
      const emp = repData.employee || {};
      const empName = emp.employee_name || `User ID ${state.report.userId}`;
      const dept = emp.department ? ` (${emp.department})` : '';
      const shift = emp.shift_name ? ` • Shift: ${emp.shift_name}` : '';
      elSubtitle.textContent = `Timesheet for: ${empName}${dept}${shift} • Period: ${periodLabel}`;
    } else if (repScope === 'monthly_book') {
      const tot = repData.totalUsers || repData.users?.length || 0;
      elSubtitle.textContent = `Complete Monthly Timesheet Book • Total Staff: ${tot} • 1 Page Per Person • Period: ${periodLabel}`;
    } else if (repScope === 'monthly_matrix') {
      const tot = repData.totalEnrolled || repData.records?.length || 0;
      elSubtitle.textContent = `All Days Attendance Matrix Register • Total Active Staff: ${tot} • Period: ${periodLabel}`;
    } else {
      const tot = repData.stats?.totalEnrolled || repData.records?.length || 0;
      const actFilter = state.report.activeOnly ? 'Active Personnel Only' : 'All Personnel (Active & Inactive)';
      const grpFilter = (state.report?.group && state.report.group !== 'all')
        ? (state.report.group === 'unassigned' ? ' • Group: Unassigned' : ` • Group: ${state.report.group}`)
        : '';
      elSubtitle.textContent = `Roster Scope: ${actFilter}${grpFilter} • Total Staff: ${tot} • Period: ${periodLabel}`;
    }
  }

  const tabReports = document.getElementById('tab-reports');
  if (tabReports) {
    tabReports.classList.toggle('monthly-matrix-active', repScope === 'monthly_matrix');
    tabReports.classList.toggle('monthly-book-active', repScope === 'monthly_book');
  }

  applyPrintPageSize(state.reportPageSize || 'a4-landscape');
}

async function initReports() {
  if (!state.employeeGroups || state.employeeGroups.length === 0) {
    if (typeof loadEmployeeGroups === 'function') await loadEmployeeGroups().catch(() => {});
  }
  populateReportGroupsDropdown();

  // Populate employee dropdown in background
  populateReportEmployeeDropdown();

  // Initialize Report Column Visibility Selector
  loadSavedReportColumns();
  applyReportColumnStyles();
  renderReportColumnSelector();

  const dateInput = document.getElementById('inputReportDate');
  if (dateInput) dateInput.value = state.report.date;

  const weekInput = document.getElementById('inputReportWeekDate');
  if (weekInput) weekInput.value = state.report.weekDate;

  const monthInput = document.getElementById('inputReportMonth');
  if (monthInput) monthInput.value = state.report.month;

  const dutyMonthInput = document.getElementById('inputDutyLeaveMonth');
  if (dutyMonthInput) dutyMonthInput.value = state.report.month;
  const dutyStartInput = document.getElementById('inputDutyLeaveStart');
  if (dutyStartInput) dutyStartInput.value = state.report.dutyStartDate;
  const dutyEndInput = document.getElementById('inputDutyLeaveEnd');
  if (dutyEndInput) dutyEndInput.value = state.report.dutyEndDate;

  // Period / Report Type Switchers
  const btnDaily = document.getElementById('btnReportTypeDaily');
  const btnDailyLeaves = document.getElementById('btnReportTypeDailyLeaves');
  const btnWeekly = document.getElementById('btnReportTypeWeekly');
  const btnMonthly = document.getElementById('btnReportTypeMonthly');
  const btnMultiMonth = document.getElementById('btnReportTypeMultiMonth');
  const btnDutyLeave = document.getElementById('btnReportTypeDutyLeave');

  function updateTypeUI(activeType) {
    state.report.type = activeType;
    [btnDaily, btnDailyLeaves, btnWeekly, btnMonthly, btnMultiMonth, btnDutyLeave].forEach(b => {
      if (b) b.className = 'btn btn-sm btn-outline';
    });
    if (activeType === 'daily' && btnDaily) btnDaily.className = 'btn btn-sm btn-primary';
    if (activeType === 'daily_leaves' && btnDailyLeaves) btnDailyLeaves.className = 'btn btn-sm btn-primary';
    if (activeType === 'weekly' && btnWeekly) btnWeekly.className = 'btn btn-sm btn-primary';
    if (activeType === 'monthly' && btnMonthly) btnMonthly.className = 'btn btn-sm btn-primary';
    if (activeType === 'multi_month' && btnMultiMonth) btnMultiMonth.className = 'btn btn-sm btn-primary';
    if (activeType === 'duty_leave' && btnDutyLeave) btnDutyLeave.className = 'btn btn-sm btn-primary';

    const pDaily = document.getElementById('ctrlPeriodDaily');
    const pWeekly = document.getElementById('ctrlPeriodWeekly');
    const pMonthly = document.getElementById('ctrlPeriodMonthly');
    const pMultiMonth = document.getElementById('ctrlPeriodMultiMonth');
    const pDutyLeave = document.getElementById('ctrlPeriodDutyLeave');
    const pLeaves = document.getElementById('ctrlLeaveFilter');
    const pDutyFilters = document.getElementById('ctrlDutyLeaveFilters');

    const isDailyMode = (activeType === 'daily' || activeType === 'daily_leaves');
    const isDutyMode = (activeType === 'duty_leave');
    const isMonthLike = (activeType === 'monthly' || activeType === 'multi_month');
    if (pDaily) pDaily.style.display = isDailyMode ? 'flex' : 'none';
    if (pWeekly) pWeekly.style.display = activeType === 'weekly' ? 'flex' : 'none';
    if (pMonthly) pMonthly.style.display = activeType === 'monthly' ? 'flex' : 'none';
    if (pMultiMonth) pMultiMonth.style.display = activeType === 'multi_month' ? 'flex' : 'none';
    if (pDutyLeave) pDutyLeave.style.display = isDutyMode ? 'flex' : 'none';
    if (pLeaves) pLeaves.style.display = isDailyMode ? 'flex' : 'none';
    if (pDutyFilters) pDutyFilters.style.display = isDutyMode ? 'flex' : 'none';

    const btnScopeMatrix = document.getElementById('btnReportScopeMatrix');
    const btnScopeMonthlyBook = document.getElementById('btnReportScopeMonthlyBook');
    if (btnScopeMatrix) btnScopeMatrix.style.display = (isDailyMode || isDutyMode) ? 'none' : 'inline-block';
    if (btnScopeMonthlyBook) btnScopeMonthlyBook.style.display = isMonthLike ? 'inline-block' : 'none';

    if ((isDailyMode || isDutyMode) && (state.report.scope === 'monthly_matrix' || state.report.scope === 'monthly_book')) {
      updateScopeUI('all');
    }

    if (activeType === 'multi_month') {
      renderMultiMonthPicker();
    }

    applyReportColumnStyles();
    renderReportColumnSelector();
  }

  btnDaily?.addEventListener('click', () => {
    updateTypeUI('daily');
    loadReportData();
  });
  btnDailyLeaves?.addEventListener('click', () => {
    updateTypeUI('daily_leaves');
    loadReportData();
  });
  btnWeekly?.addEventListener('click', () => {
    updateTypeUI('weekly');
    loadReportData();
  });
  btnMonthly?.addEventListener('click', () => {
    updateTypeUI('monthly');
    loadReportData();
  });
  btnMultiMonth?.addEventListener('click', () => {
    if (!Array.isArray(state.report.months) || state.report.months.length === 0) {
      state.report.months = [state.report.month || getLocalYm()];
    }
    updateTypeUI('multi_month');
    loadReportData();
  });
  btnDutyLeave?.addEventListener('click', () => {
    if (dutyMonthInput && state.report.month) dutyMonthInput.value = state.report.month;
    updateTypeUI('duty_leave');
    loadReportData();
  });

  // Duty Leave Period & Filter Listeners
  document.getElementById('selectDutyLeavePeriodMode')?.addEventListener('change', (e) => {
    const mode = e.target.value === 'range' ? 'range' : 'month';
    state.report.dutyPeriodMode = mode;
    const mWrap = document.getElementById('ctrlDutyLeaveMonthWrap');
    const rWrap = document.getElementById('ctrlDutyLeaveRangeWrap');
    if (mWrap) mWrap.style.display = mode === 'month' ? 'inline-flex' : 'none';
    if (rWrap) rWrap.style.display = mode === 'range' ? 'inline-flex' : 'none';
    loadReportData();
  });
  dutyMonthInput?.addEventListener('change', (e) => {
    if (e.target.value) {
      state.report.month = e.target.value;
      if (monthInput) monthInput.value = e.target.value;
      loadReportData();
    }
  });
  document.getElementById('btnDutyLeavePrevMonth')?.addEventListener('click', () => {
    const [y, m] = (state.report.month || getLocalYm()).split('-').map(n => parseInt(n, 10));
    const prev = new Date(y, m - 2, 1);
    const ym = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
    state.report.month = ym;
    if (dutyMonthInput) dutyMonthInput.value = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });
  document.getElementById('btnDutyLeaveNextMonth')?.addEventListener('click', () => {
    const [y, m] = (state.report.month || getLocalYm()).split('-').map(n => parseInt(n, 10));
    const next = new Date(y, m, 1);
    const ym = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    state.report.month = ym;
    if (dutyMonthInput) dutyMonthInput.value = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });
  document.getElementById('btnDutyLeaveCurrentMonth')?.addEventListener('click', () => {
    const ym = getLocalYm();
    state.report.month = ym;
    if (dutyMonthInput) dutyMonthInput.value = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });
  document.getElementById('btnDutyLeaveApplyRange')?.addEventListener('click', () => {
    if (dutyStartInput?.value) state.report.dutyStartDate = dutyStartInput.value;
    if (dutyEndInput?.value) state.report.dutyEndDate = dutyEndInput.value;
    loadReportData();
  });
  dutyStartInput?.addEventListener('change', (e) => {
    if (e.target.value) state.report.dutyStartDate = e.target.value;
  });
  dutyEndInput?.addEventListener('change', (e) => {
    if (e.target.value) state.report.dutyEndDate = e.target.value;
  });
  document.getElementById('selectDutyLeaveStatus')?.addEventListener('change', (e) => {
    state.report.dutyStatus = e.target.value || 'active';
    loadReportData();
  });
  document.getElementById('selectDutyLeaveAttendance')?.addEventListener('change', (e) => {
    state.report.dutyAttendanceFilter = e.target.value || 'all';
    loadReportData();
  });

  document.getElementById('selectReportLeaveFilter')?.addEventListener('change', (e) => {
    state.report.leaveFilter = e.target.value;
    loadReportData();
  });

  document.getElementById('selectReportGroup')?.addEventListener('change', async (e) => {
    state.report.group = e.target.value;
    await populateReportEmployeeDropdown();
    loadReportData();
  });

  // Scope Switchers (All Users vs Matrix vs Monthly Book vs Individual Employee)
  const btnScopeAll = document.getElementById('btnReportScopeAll');
  const btnScopeMatrix = document.getElementById('btnReportScopeMatrix');
  const btnScopeMonthlyBook = document.getElementById('btnReportScopeMonthlyBook');
  const btnScopeSingle = document.getElementById('btnReportScopeSingle');

  function updateScopeUI(scope) {
    state.report.scope = scope;
    const tabReports = document.getElementById('tab-reports');
    const tableWrap = document.getElementById('reportTableWrap');
    const matrixWrap = document.getElementById('reportMatrixWrap');
    const bookWrap = document.getElementById('reportMonthlyBookWrap');
    const empSel = document.getElementById('ctrlEmployeeSelector');
    const searchCtrl = document.getElementById('ctrlReportSearch');
    const profCard = document.getElementById('reportEmployeeProfileCard');
    const banner = document.getElementById('reportSummaryCardsBanner');
    const pSize = document.getElementById('selectReportPageSize');

    // Toggle column visibility selector dropdown depending on whether reportTable or matrix is active
    const colDropdown = document.getElementById('btnReportColumnsToggle')?.closest('.dropdown');
    if (colDropdown) {
      colDropdown.style.display = (scope === 'monthly_book') ? 'none' : 'inline-block';
    }

    [btnScopeAll, btnScopeMatrix, btnScopeMonthlyBook, btnScopeSingle].forEach(b => {
      if (b) b.className = 'btn btn-sm btn-outline';
    });

    if (scope === 'monthly_matrix') {
      if (btnScopeMatrix) btnScopeMatrix.className = 'btn btn-sm btn-primary';
      if (tabReports) {
        tabReports.classList.add('monthly-matrix-active');
        tabReports.classList.remove('monthly-book-active');
      }
      if (tableWrap) tableWrap.style.display = 'none';
      if (bookWrap) bookWrap.style.display = 'none';
      if (matrixWrap) matrixWrap.style.display = 'block';
      if (banner) banner.style.display = 'flex';
      if (profCard) profCard.style.display = 'none';
      if (empSel) empSel.style.display = 'none';
      if (searchCtrl) searchCtrl.style.display = 'flex';

      if (pSize) {
        pSize.value = 'a4-landscape';
        state.reportPageSize = 'a4-landscape';
        applyPrintPageSize('a4-landscape');
      }
    } else if (scope === 'monthly_book') {
      if (btnScopeMonthlyBook) btnScopeMonthlyBook.className = 'btn btn-sm btn-primary';
      if (tabReports) {
        tabReports.classList.add('monthly-book-active');
        tabReports.classList.remove('monthly-matrix-active');
      }
      if (tableWrap) tableWrap.style.display = 'none';
      if (matrixWrap) matrixWrap.style.display = 'none';
      if (bookWrap) bookWrap.style.display = 'block';
      if (banner) banner.style.display = 'none';
      if (profCard) profCard.style.display = 'none';
      if (empSel) empSel.style.display = 'none';
      if (searchCtrl) searchCtrl.style.display = 'flex';

      if (pSize) {
        pSize.value = 'a4-landscape';
        state.reportPageSize = 'a4-landscape';
        applyPrintPageSize('a4-landscape');
      }
    } else if (scope === 'all') {
      if (btnScopeAll) btnScopeAll.className = 'btn btn-sm btn-primary';
      if (tabReports) {
        tabReports.classList.remove('monthly-book-active');
        tabReports.classList.remove('monthly-matrix-active');
      }
      if (tableWrap) tableWrap.style.display = 'block';
      if (matrixWrap) matrixWrap.style.display = 'none';
      if (bookWrap) bookWrap.style.display = 'none';
      if (banner) banner.style.display = 'flex';
      if (profCard) profCard.style.display = 'none';
      if (empSel) empSel.style.display = 'none';
      if (searchCtrl) searchCtrl.style.display = 'flex';

      if (pSize && !pSize.dataset.userChanged) {
        pSize.value = 'a4-landscape';
        state.reportPageSize = 'a4-landscape';
        applyPrintPageSize('a4-landscape');
      }
    } else {
      if (btnScopeSingle) btnScopeSingle.className = 'btn btn-sm btn-primary';
      if (tabReports) {
        tabReports.classList.remove('monthly-book-active');
        tabReports.classList.remove('monthly-matrix-active');
      }
      if (tableWrap) tableWrap.style.display = 'block';
      if (matrixWrap) matrixWrap.style.display = 'none';
      if (bookWrap) bookWrap.style.display = 'none';
      if (banner) banner.style.display = 'flex';
      if (empSel) empSel.style.display = 'flex';
      if (searchCtrl) searchCtrl.style.display = 'none';

      const sel = document.getElementById('selectReportEmployee');
      if (sel && sel.value && !state.report.userId) {
        state.report.userId = sel.value;
      }

      if (pSize && !pSize.dataset.userChanged) {
        pSize.value = 'a4-portrait';
        state.reportPageSize = 'a4-portrait';
        applyPrintPageSize('a4-portrait');
      }
    }

    if (scope === 'all' || scope === 'single' || scope === 'monthly_matrix') {
      applyReportColumnStyles();
      renderReportColumnSelector();
    }
  }

  btnScopeAll?.addEventListener('click', () => {
    updateScopeUI('all');
    loadReportData();
  });
  btnScopeMatrix?.addEventListener('click', () => {
    if (state.report.type !== 'monthly' && state.report.type !== 'multi_month') {
      updateTypeUI('monthly');
    }
    const pSize = document.getElementById('selectReportPageSize');
    if (pSize) {
      pSize.value = 'a4-landscape';
      state.reportPageSize = 'a4-landscape';
      applyPrintPageSize('a4-landscape');
    }
    updateScopeUI('monthly_matrix');
    loadReportData();
  });
  btnScopeMonthlyBook?.addEventListener('click', () => {
    if (state.report.type !== 'monthly' && state.report.type !== 'multi_month') {
      updateTypeUI('monthly');
    }
    const pSize = document.getElementById('selectReportPageSize');
    if (pSize) {
      pSize.value = 'a4-landscape';
      state.reportPageSize = 'a4-landscape';
      applyPrintPageSize('a4-landscape');
    }
    updateScopeUI('monthly_book');
    loadReportData();
  });
  btnScopeSingle?.addEventListener('click', () => {
    updateScopeUI('single');
    loadReportData();
  });

  // Daily Navigators
  dateInput?.addEventListener('change', (e) => {
    if (e.target.value) {
      state.report.date = e.target.value;
      loadReportData();
    }
  });
  document.getElementById('btnReportPrevDay')?.addEventListener('click', () => {
    const cur = new Date(state.report.date + 'T00:00:00');
    cur.setDate(cur.getDate() - 1);
    const ymd = cur.toISOString().split('T')[0];
    state.report.date = ymd;
    if (dateInput) dateInput.value = ymd;
    loadReportData();
  });
  document.getElementById('btnReportNextDay')?.addEventListener('click', () => {
    const cur = new Date(state.report.date + 'T00:00:00');
    cur.setDate(cur.getDate() + 1);
    const ymd = cur.toISOString().split('T')[0];
    state.report.date = ymd;
    if (dateInput) dateInput.value = ymd;
    loadReportData();
  });
  document.getElementById('btnReportToday')?.addEventListener('click', () => {
    const ymd = new Date().toISOString().split('T')[0];
    state.report.date = ymd;
    if (dateInput) dateInput.value = ymd;
    loadReportData();
  });

  // Weekly Navigators
  weekInput?.addEventListener('change', (e) => {
    if (e.target.value) {
      state.report.weekDate = e.target.value;
      loadReportData();
    }
  });
  document.getElementById('btnReportPrevWeek')?.addEventListener('click', () => {
    const cur = new Date(state.report.weekDate + 'T00:00:00');
    cur.setDate(cur.getDate() - 7);
    const ymd = cur.toISOString().split('T')[0];
    state.report.weekDate = ymd;
    if (weekInput) weekInput.value = ymd;
    loadReportData();
  });
  document.getElementById('btnReportNextWeek')?.addEventListener('click', () => {
    const cur = new Date(state.report.weekDate + 'T00:00:00');
    cur.setDate(cur.getDate() + 7);
    const ymd = cur.toISOString().split('T')[0];
    state.report.weekDate = ymd;
    if (weekInput) weekInput.value = ymd;
    loadReportData();
  });
  document.getElementById('btnReportCurrentWeek')?.addEventListener('click', () => {
    const ymd = new Date().toISOString().split('T')[0];
    state.report.weekDate = ymd;
    if (weekInput) weekInput.value = ymd;
    loadReportData();
  });

  // Monthly Navigators
  monthInput?.addEventListener('change', (e) => {
    if (e.target.value) {
      state.report.month = e.target.value;
      loadReportData();
    }
  });
  document.getElementById('btnReportPrevMonth')?.addEventListener('click', () => {
    const [y, m] = state.report.month.split('-').map(n => parseInt(n, 10));
    const prev = new Date(y, m - 2, 1);
    const ym = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
    state.report.month = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });
  document.getElementById('btnReportNextMonth')?.addEventListener('click', () => {
    const [y, m] = state.report.month.split('-').map(n => parseInt(n, 10));
    const next = new Date(y, m, 1);
    const ym = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    state.report.month = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });
  document.getElementById('btnReportCurrentMonth')?.addEventListener('click', () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    state.report.month = ym;
    if (monthInput) monthInput.value = ym;
    loadReportData();
  });

  // Multi-Month Picker Controller (supports arbitrary selections across one or more years)
  const MM_SHORT_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mmYearSelect = document.getElementById('selectMultiMonthYear');
  const mmGrid = document.getElementById('multiMonthCheckboxGrid');
  const mmPills = document.getElementById('multiMonthSelectedPills');
  const mmCountLbl = document.getElementById('multiMonthCountLabel');

  function populateMultiMonthYearSelect() {
    if (!mmYearSelect) return;
    const nowYear = new Date().getFullYear();
    const activeYear = parseInt(state.report.multiMonthYear, 10) || nowYear;
    const minY = Math.min(nowYear - 4, activeYear - 1);
    const maxY = Math.max(nowYear + 2, activeYear + 1);
    let html = '';
    for (let y = minY; y <= maxY; y++) {
      html += `<option value="${y}" ${y === activeYear ? 'selected' : ''}>${y}</option>`;
    }
    mmYearSelect.innerHTML = html;
  }

  function renderMultiMonthPicker() {
    populateMultiMonthYearSelect();
    const year = parseInt(state.report.multiMonthYear, 10) || new Date().getFullYear();
    const selectedSet = new Set(Array.isArray(state.report.months) ? state.report.months : []);

    if (mmGrid) {
      mmGrid.innerHTML = MM_SHORT_NAMES.map((mName, idx) => {
        const ym = `${year}-${String(idx + 1).padStart(2, '0')}`;
        const checked = selectedSet.has(ym);
        const inputId = `chkMultiMonth_${ym}`;
        return `
          <label for="${inputId}" class="multi-month-item ${checked ? 'is-selected' : ''}">
            <input type="checkbox" id="${inputId}" name="reportMonths" value="${ym}" ${checked ? 'checked' : ''}>
            <span>${mName} ${year}</span>
          </label>
        `;
      }).join('');
    }

    const sortedMonths = Array.from(selectedSet).sort((a, b) => a.localeCompare(b));
    state.report.months = sortedMonths;

    if (mmCountLbl) {
      mmCountLbl.textContent = sortedMonths.length === 1
        ? '1 month selected'
        : `${sortedMonths.length} months selected`;
    }

    if (mmPills) {
      if (sortedMonths.length === 0) {
        mmPills.innerHTML = `<span style="font-size: 0.78rem; color: #dc2626; font-weight: 600;">Select at least 1 month, then click Load Report.</span>`;
      } else {
        mmPills.innerHTML = sortedMonths.map(ym => {
          const [yStr, mStr] = ym.split('-');
          const mLabel = `${MM_SHORT_NAMES[parseInt(mStr, 10) - 1] || mStr} ${yStr}`;
          return `
            <span class="multi-month-pill">
              ${mLabel}
              <button type="button" class="multi-month-pill-remove" data-remove-ym="${ym}" aria-label="Remove ${mLabel}" title="Remove ${mLabel}">&times;</button>
            </span>
          `;
        }).join('');
      }
    }
  }

  mmGrid?.addEventListener('change', (e) => {
    const chk = e.target.closest('input[type="checkbox"][name="reportMonths"]');
    if (!chk) return;
    const ym = chk.value;
    const set = new Set(Array.isArray(state.report.months) ? state.report.months : []);
    if (chk.checked) set.add(ym);
    else set.delete(ym);
    state.report.months = Array.from(set).sort((a, b) => a.localeCompare(b));
    renderMultiMonthPicker();
  });

  mmPills?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-remove-ym]');
    if (!btn) return;
    const ym = btn.dataset.removeYm;
    state.report.months = (state.report.months || []).filter(m => m !== ym);
    renderMultiMonthPicker();
  });

  mmYearSelect?.addEventListener('change', (e) => {
    state.report.multiMonthYear = parseInt(e.target.value, 10) || new Date().getFullYear();
    renderMultiMonthPicker();
  });

  document.getElementById('btnMultiMonthPrevYear')?.addEventListener('click', () => {
    state.report.multiMonthYear = (parseInt(state.report.multiMonthYear, 10) || new Date().getFullYear()) - 1;
    renderMultiMonthPicker();
  });

  document.getElementById('btnMultiMonthNextYear')?.addEventListener('click', () => {
    state.report.multiMonthYear = (parseInt(state.report.multiMonthYear, 10) || new Date().getFullYear()) + 1;
    renderMultiMonthPicker();
  });

  document.querySelectorAll('[data-mm-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.mmPreset;
      const y = parseInt(state.report.multiMonthYear, 10) || new Date().getFullYear();
      let picked = [];
      if (preset === 'q1') picked = [`${y}-01`, `${y}-02`, `${y}-03`];
      else if (preset === 'q2') picked = [`${y}-04`, `${y}-05`, `${y}-06`];
      else if (preset === 'q3') picked = [`${y}-07`, `${y}-08`, `${y}-09`];
      else if (preset === 'q4') picked = [`${y}-10`, `${y}-11`, `${y}-12`];
      else if (preset === 'year') {
        for (let m = 1; m <= 12; m++) picked.push(`${y}-${String(m).padStart(2, '0')}`);
      } else if (preset === 'last3' || preset === 'last6') {
        const count = preset === 'last6' ? 6 : 3;
        const now = new Date();
        for (let i = count - 1; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          picked.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
        }
        state.report.multiMonthYear = now.getFullYear();
      }
      state.report.months = picked;
      renderMultiMonthPicker();
      loadReportData();
    });
  });

  document.getElementById('btnMultiMonthClear')?.addEventListener('click', () => {
    state.report.months = [];
    renderMultiMonthPicker();
  });

  document.getElementById('btnApplyMultiMonthReport')?.addEventListener('click', () => {
    if (!state.report.months || state.report.months.length === 0) {
      if (typeof showToast === 'function') showToast('Please select at least 1 month first.', 'warning');
      return;
    }
    loadReportData();
  });

  renderMultiMonthPicker();

  // Employee Dropdown
  document.getElementById('selectReportEmployee')?.addEventListener('change', (e) => {
    state.report.userId = e.target.value;
    loadReportData();
  });

  // Search
  document.getElementById('btnReportSearchApply')?.addEventListener('click', () => {
    state.report.search = document.getElementById('inputReportSearch')?.value || '';
    loadReportData();
  });
  document.getElementById('inputReportSearch')?.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      state.report.search = e.target.value;
      loadReportData();
    }
  });

  // Page Size & Orientation Setup
  const pSize = document.getElementById('selectReportPageSize');
  if (pSize) {
    pSize.value = state.reportPageSize || 'a4-landscape';
    applyPrintPageSize(pSize.value);
    pSize.addEventListener('change', (e) => {
      pSize.dataset.userChanged = 'true';
      state.reportPageSize = e.target.value;
      applyPrintPageSize(e.target.value);
    });
  }



  function renderAllRemainingTableRows() {
    const rows = state.report.activeRows || [];
    const tbody = document.getElementById('reportTableBody');
    if (!tbody || state.report.renderedCount >= rows.length || !state.report.rowRenderer) return;
    const remaining = rows.slice(state.report.renderedCount);
    const frag = document.createElement('tbody');
    frag.innerHTML = remaining.map((r, i) => state.report.rowRenderer(r, state.report.renderedCount + i)).join('');
    while (frag.firstChild) {
      tbody.appendChild(frag.firstChild);
    }
    state.report.renderedCount = rows.length;
    const sentinel = document.getElementById('reportTableScrollSentinel');
    if (sentinel) sentinel.style.display = 'none';
  }

  // Ensure print layout and classes are active even if user hits Ctrl+P natively
  window.addEventListener('beforeprint', () => {
    if (state.currentTab === 'tab-records') {
      clearMultiMonthPrintView();
      prepareRecordsForPrint();
      applyAllPrintOptions();
      return;
    }

    const scope = state.report?.scope;
    if (scope === 'monthly_book') {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingBookPages === 'function') renderAllRemainingBookPages();
      if (typeof applyMonthlyBookPrintScope === 'function') applyMonthlyBookPrintScope();
    } else if (state.report?.type === 'multi_month') {
      const mmView = document.getElementById('multiMonthPrintView');
      if (!document.body.classList.contains('multi-month-paginated-print') || !mmView?.children.length) {
        buildMultiMonthPrintView();
      }
    } else if (scope === 'monthly_matrix' || scope === 'matrix') {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingMatrixRows === 'function') {
        renderAllRemainingMatrixRows();
      }
    } else {
      clearMultiMonthPrintView();
      if (typeof renderAllRemainingTableRows === 'function') {
        renderAllRemainingTableRows();
      }
    }
    prepareReportForPrint();
    applyAllPrintOptions();
  });

  window.addEventListener('afterprint', () => {
    isPrintDialogOpen = false;
    clearMultiMonthPrintView();
    document.body.classList.remove('print-single-emp-active');
    if (state.report.scope === 'monthly_book') {
      const jumpSelect = document.getElementById('monthlyBookJumpSelect');
      const selectedVal = jumpSelect ? jumpSelect.value : 'all';
      const pages = Array.from(document.querySelectorAll('.employee-monthly-page'));
      const matched = [];
      pages.forEach(p => {
        p.classList.remove('print-selected-page', 'print-last-selected-page', 'print-hidden');
        if (selectedVal === 'all') {
          p.style.display = '';
        } else {
          const match = (p.id === selectedVal) ||
                        (p.dataset.userId && (`emp-page-${p.dataset.userId}` === selectedVal || p.dataset.userId === selectedVal));
          p.style.display = match ? '' : 'none';
          if (match) matched.push(p);
        }
      });
      if (selectedVal !== 'all' && matched.length > 0) {
        document.body.classList.add('print-single-emp-active');
        matched.forEach(p => p.classList.add('print-selected-page'));
        matched[matched.length - 1].classList.add('print-last-selected-page');
      }
    }
  });

  document.getElementById('btnPrintReport')?.addEventListener('click', triggerPrintDialog);
  document.getElementById('btnMonthlyBookPrintAll')?.addEventListener('click', triggerPrintDialog);

  // Monthly Book toolbar Prev / Next month buttons
  document.getElementById('btnMonthlyBookPrevMonth')?.addEventListener('click', () => {
    document.getElementById('btnReportPrevMonth')?.click();
  });
  document.getElementById('btnMonthlyBookNextMonth')?.addEventListener('click', () => {
    document.getElementById('btnReportNextMonth')?.click();
  });

  // Active Staff Only Filter
  const chkActiveOnly = document.getElementById('checkReportActiveOnly');
  if (chkActiveOnly) {
    chkActiveOnly.checked = state.report.activeOnly !== false;
    chkActiveOnly.addEventListener('change', (e) => {
      state.report.activeOnly = e.target.checked;
      loadReportData();
    });
  }

  // Column Selector Dropdown Controls (Dismiss on Outside Click)
  const btnColToggle = document.getElementById('btnReportColumnsToggle');
  const menuCol = document.getElementById('reportColumnsMenu');
  menuCol?.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', (e) => {
    if (menuCol && menuCol.style.display === 'block') {
      if (!menuCol.contains(e.target) && e.target !== btnColToggle && !btnColToggle?.contains(e.target)) {
        menuCol.style.display = 'none';
      }
    }
  });

  // Export
  document.getElementById('btnExportReportExcel')?.addEventListener('click', () => triggerReportExport('xlsx'));
  document.getElementById('btnExportReportCsv')?.addEventListener('click', () => triggerReportExport('csv'));
}

async function populateReportEmployeeDropdown() {
  const select = document.getElementById('selectReportEmployee');
  if (!select) return;
  try {
    const res = await fetch('/api/employees');
    const data = await res.json();
    if (data.success && data.employees) {
      // Exclude all inactive employees from attendance reports dropdown
      let activeStaff = data.employees.filter(e => e.is_active !== 0);
      if (state.report?.group && state.report.group !== 'all') {
        if (state.report.group === 'unassigned') {
          activeStaff = activeStaff.filter(e => !e.user_group || !String(e.user_group).trim());
        } else {
          activeStaff = activeStaff.filter(e => String(e.user_group || '').toLowerCase() === state.report.group.toLowerCase());
        }
      }
      const sorted = [...activeStaff].sort((a, b) => {
        const idA = parseInt(a.user_id, 10);
        const idB = parseInt(b.user_id, 10);
        if (!isNaN(idA) && !isNaN(idB)) return idA - idB;
        return a.user_id.localeCompare(b.user_id);
      });

      select.innerHTML = sorted.map(e => {
        return `<option value="${e.user_id}">ID ${e.user_id} - ${escapeHtml(e.name || 'Unassigned')} (${escapeHtml(e.department || 'General')})</option>`;
      }).join('');

      if (sorted.length > 0 && (!state.report.userId || !activeStaff.some(e => String(e.user_id) === String(state.report.userId)))) {
        state.report.userId = String(sorted[0].user_id);
      }
    }
  } catch (err) {
    console.error('Failed to populate report employees:', err);
  }
}

async function loadReportData() {
  const tbody = document.getElementById('reportTableBody');
  const matrixBody = document.getElementById('reportMatrixBody');
  if (tbody) tbody.innerHTML = `<tr><td colspan="14" class="text-center py-4">Generating ${state.report.type} report...</td></tr>`;
  if (matrixBody && state.report.scope === 'monthly_matrix') {
    matrixBody.innerHTML = `<tr><td colspan="45" class="text-center py-4">Generating full calendar month attendance matrix...</td></tr>`;
  }

  try {
    const q = new URLSearchParams();
    q.set('type', state.report.type);
    q.set('scope', state.report.scope);

    if (state.report.type === 'daily' || state.report.type === 'daily_leaves') {
      q.set('date', state.report.date);
      if (state.report.leaveFilter && state.report.leaveFilter !== 'all') {
        q.set('statusFilter', state.report.leaveFilter);
      }
    } else if (state.report.type === 'weekly') {
      q.set('startDate', state.report.weekDate);
    } else if (state.report.type === 'monthly') {
      q.set('month', state.report.month);
    } else if (state.report.type === 'multi_month') {
      const selectedMonths = (Array.isArray(state.report.months) && state.report.months.length > 0)
        ? state.report.months
        : [state.report.month || getLocalYm()];
      q.set('months', selectedMonths.join(','));
    } else if (state.report.type === 'duty_leave') {
      const pMode = state.report.dutyPeriodMode || 'month';
      q.set('periodMode', pMode);
      if (pMode === 'range') {
        q.set('startDate', state.report.dutyStartDate || (getLocalYm() + '-01'));
        q.set('endDate', state.report.dutyEndDate || getLocalYmd());
      } else {
        q.set('month', state.report.month || getLocalYm());
      }
      q.set('dutyStatus', state.report.dutyStatus || 'active');
      q.set('attendanceFilter', state.report.dutyAttendanceFilter || 'all');
    }

    if (state.report.group && state.report.group !== 'all') {
      q.set('group', state.report.group);
    }
    if (state.report.scope === 'single') {
      if (state.report.userId) q.set('userId', state.report.userId);
    } else {
      if (state.report.search) q.set('search', state.report.search);
      q.set('activeOnly', state.report.activeOnly !== false ? 'true' : 'false');
    }

    const org = getActiveOrgFilter();
    if (org && org !== 'ALL') q.set('orgId', org);
    const res = await fetch(`/api/reports/data?${q.toString()}`, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    state.report.data = data;

    if (data.periodLabel) {
      const lbl = document.getElementById('reportWeekRangeLabel');
      if (lbl && state.report.type === 'weekly') lbl.textContent = `(${data.startDate} to ${data.endDate})`;
    }

    renderReportKPIBanner(data);
    renderReportProfileBanner(data);
    renderReportTable(data);
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="14" class="text-center py-4 text-danger">Error loading report: ${err.message}</td></tr>`;
    if (matrixBody && state.report.scope === 'monthly_matrix') {
      matrixBody.innerHTML = `<tr><td colspan="45" class="text-center py-4 text-danger">Error loading matrix: ${err.message}</td></tr>`;
    }
  }
}

function renderReportKPIBanner(data) {
  const banner = document.getElementById('reportSummaryCardsBanner');
  if (!banner) return;

  if (state.report.type === 'duty_leave') {
    const stats = data.stats || {};
    banner.innerHTML = `
      <div class="report-kpi-card" style="border-left: 4px solid #4f46e5;">
        <span class="report-kpi-label" style="color: #4f46e5;">🏛️ Duty Leave Days</span>
        <span class="report-kpi-val" style="color: #4f46e5;">${stats.totalDutyDays || 0}</span>
        <span class="report-kpi-sub">${stats.totalRequests || 0} request(s) &bull; ${stats.uniqueEmployees || 0} staff</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
        <span class="report-kpi-label" style="color: #16a34a;">🟢 Approved Duty</span>
        <span class="report-kpi-val" style="color: #16a34a;">${stats.approvedEntries || 0}</span>
        <span class="report-kpi-sub">${stats.pendingEntries || 0} pending / Stage 2</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #0284c7;">
        <span class="report-kpi-label" style="color: #0284c7;">⏱️ With Biometric Punch</span>
        <span class="report-kpi-val" style="color: #0284c7;">${stats.withBiometricPunch || 0}</span>
        <span class="report-kpi-sub">${stats.fullCheckInOut || 0} In+Out &bull; ${stats.singlePunchPartial || 0} 1-Punch</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #7c3aed;">
        <span class="report-kpi-label" style="color: #7c3aed;">🚗 Full Off-Site Duty</span>
        <span class="report-kpi-val" style="color: #7c3aed;">${stats.offSiteNoPunch || 0}</span>
        <span class="report-kpi-sub">0 terminal punches recorded</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #0d9488;">
        <span class="report-kpi-label" style="color: #0d9488;">⌛ On-Site Worked Time</span>
        <span class="report-kpi-val" style="color: #0d9488;">${escapeHtml(stats.totalWorkedFormatted || '0h 0m')}</span>
        <span class="report-kpi-sub">${stats.totalOtHours ? `+${stats.totalOtHours}H OT on duty days` : 'Biometric hours on duty days'}</span>
      </div>
    `;
  } else if (state.report.type === 'daily_leaves') {
    const stats = data.stats || {};
    banner.innerHTML = `
      <div class="report-kpi-card">
        <span class="report-kpi-label">Total Enrolled</span>
        <span class="report-kpi-val">${stats.totalEnrolled || 0}</span>
        <span class="report-kpi-sub">Employees in roster</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
        <span class="report-kpi-label" style="color: #16a34a;">🟢 Present</span>
        <span class="report-kpi-val" style="color: #16a34a;">${stats.present || 0}</span>
        <span class="report-kpi-sub">Punched in today</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #0284c7;">
        <span class="report-kpi-label" style="color: #0284c7;">📋 Approved Leaves</span>
        <span class="report-kpi-val" style="color: #0284c7;">${stats.totalOnLeave || 0}</span>
        <span class="report-kpi-sub">${stats.dutyLeaves || 0} Duty &bull; ${stats.compensatoryLeaves || 0} Comp</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #d97706;">
        <span class="report-kpi-label" style="color: #d97706;">⏳ Pending Requests</span>
        <span class="report-kpi-val" style="color: #d97706;">${stats.pendingLeaves || 0}</span>
        <span class="report-kpi-sub">Awaiting approval</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #dc2626;">
        <span class="report-kpi-label" style="color: #dc2626;">🔴 Absent (No Leave)</span>
        <span class="report-kpi-val" style="color: #dc2626;">${stats.absentNoLeave || 0}</span>
        <span class="report-kpi-sub">Unexcused absence</span>
      </div>
    `;
  } else if (state.report.type === 'daily') {
    const stats = data.stats || {};
    banner.innerHTML = `
      <div class="report-kpi-card">
        <span class="report-kpi-label">Total Enrolled</span>
        <span class="report-kpi-val">${stats.totalEnrolled || 0}</span>
        <span class="report-kpi-sub">Employees in roster</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
        <span class="report-kpi-label" style="color: #16a34a;">🟢 Present</span>
        <span class="report-kpi-val" style="color: #16a34a;">${stats.present || 0}</span>
        <span class="report-kpi-sub">Punched in today</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #dc2626;">
        <span class="report-kpi-label" style="color: #dc2626;">🔴 Absent</span>
        <span class="report-kpi-val" style="color: #dc2626;">${stats.absent || 0}</span>
        <span class="report-kpi-sub">No punches recorded</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #ea580c;">
        <span class="report-kpi-label" style="color: #ea580c;">🟡 Late / Grace</span>
        <span class="report-kpi-val" style="color: #ea580c;">${stats.lateOrGrace || 0}</span>
        <span class="report-kpi-sub">Grace / Late arrivals</span>
      </div>
      <div class="report-kpi-card" style="border-left: 4px solid #9333ea;">
        <span class="report-kpi-label" style="color: #9333ea;">⚡ Overtime (OT)</span>
        <span class="report-kpi-val" style="color: #9333ea;">${stats.otCount || 0}</span>
        <span class="report-kpi-sub">Employees qualified</span>
      </div>
    `;
  } else if (state.report.type === 'weekly') {
    if (state.report.scope === 'single') {
      const tot = data.totals || {};
      banner.innerHTML = `
        <div class="report-kpi-card">
          <span class="report-kpi-label">Scheduled Workdays</span>
          <span class="report-kpi-val">${tot.scheduledWorkDays || 0} Days</span>
          <span class="report-kpi-sub">Monday - Friday</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
          <span class="report-kpi-label" style="color: #16a34a;">Days Present</span>
          <span class="report-kpi-val" style="color: #16a34a;">${tot.daysPresent || 0} Days</span>
          <span class="report-kpi-sub">Worked this week</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #dc2626;">
          <span class="report-kpi-label" style="color: #dc2626;">Days Absent</span>
          <span class="report-kpi-val" style="color: #dc2626;">${tot.daysAbsent || 0} Days</span>
          <span class="report-kpi-sub">Unattended workdays</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #1d4ed8;">
          <span class="report-kpi-label" style="color: #1d4ed8;">Total Worked Time</span>
          <span class="report-kpi-val" style="color: #1d4ed8;">${tot.totalWorkedFormatted || '0h 0m'}</span>
          <span class="report-kpi-sub">Cumulative hours</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #9333ea;">
          <span class="report-kpi-label" style="color: #9333ea;">Approved OT</span>
          <span class="report-kpi-val" style="color: #9333ea;">+${tot.totalOtHours || 0} H</span>
          <span class="report-kpi-sub">Overtime earned</span>
        </div>
      `;
    } else {
      const recs = data.records || [];
      const totalPresentCount = recs.reduce((acc, r) => acc + (r.days_present || 0), 0);
      const totalOtCount = recs.reduce((acc, r) => acc + (r.total_ot_hours || 0), 0);
      banner.innerHTML = `
        <div class="report-kpi-card">
          <span class="report-kpi-label">Total Enrolled</span>
          <span class="report-kpi-val">${data.totalEnrolled || 0}</span>
          <span class="report-kpi-sub">Employees</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #1d4ed8;">
          <span class="report-kpi-label" style="color: #1d4ed8;">Period</span>
          <span class="report-kpi-val" style="font-size: 1rem; color: #1d4ed8;">${data.startDate} &rarr; ${data.endDate}</span>
          <span class="report-kpi-sub">7 calendar days</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
          <span class="report-kpi-label" style="color: #16a34a;">Total Attendance</span>
          <span class="report-kpi-val" style="color: #16a34a;">${totalPresentCount}</span>
          <span class="report-kpi-sub">Person-days present</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #9333ea;">
          <span class="report-kpi-label" style="color: #9333ea;">Total Company OT</span>
          <span class="report-kpi-val" style="color: #9333ea;">+${totalOtCount.toFixed(1)} H</span>
          <span class="report-kpi-sub">All employee OT</span>
        </div>
      `;
    }
  } else if (state.report.type === 'monthly' || state.report.type === 'multi_month') {
    const isMulti = state.report.type === 'multi_month';
    const monthCount = data.monthCount || (Array.isArray(data.months) ? data.months.length : 1);
    if (state.report.scope === 'single') {
      const tot = data.totals || {};
      banner.innerHTML = `
        <div class="report-kpi-card">
          <span class="report-kpi-label">Working Days</span>
          <span class="report-kpi-val">${tot.scheduledWorkDays || 0} Days</span>
          <span class="report-kpi-sub">${tot.monthDays} calendar days${isMulti ? ` (${monthCount} mo)` : ''}</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
          <span class="report-kpi-label" style="color: #16a34a;">Days Present</span>
          <span class="report-kpi-val" style="color: #16a34a;">${tot.daysPresent || 0} Days</span>
          <span class="report-kpi-sub">Attendance: <strong>${tot.attendance_pct || '0%'}</strong></span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #dc2626;">
          <span class="report-kpi-label" style="color: #dc2626;">Days Absent</span>
          <span class="report-kpi-val" style="color: #dc2626;">${tot.daysAbsent || 0} Days</span>
          <span class="report-kpi-sub">Uncovered absences</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #ea580c;">
          <span class="report-kpi-label" style="color: #ea580c;">Grace / Short Leave</span>
          <span class="report-kpi-val" style="color: #ea580c;">${tot.graceUsed || 0}G / ${tot.shortLeaveUsed || 0}SL</span>
          <span class="report-kpi-sub">${isMulti ? `Across ${monthCount} month(s)` : 'Monthly allowances'}</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #1d4ed8;">
          <span class="report-kpi-label" style="color: #1d4ed8;">Total Worked Time</span>
          <span class="report-kpi-val" style="color: #1d4ed8;">${tot.totalWorkedFormatted || '0h 0m'}</span>
          <span class="report-kpi-sub">Regular hours</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #9333ea;">
          <span class="report-kpi-label" style="color: #9333ea;">Approved OT</span>
          <span class="report-kpi-val" style="color: #9333ea;">+${tot.totalOtHours || 0} H</span>
          <span class="report-kpi-sub">Payroll overtime</span>
        </div>
      `;
    } else {
      const recs = data.records || [];
      const totalPresentCount = recs.reduce((acc, r) => acc + (r.days_present !== undefined ? r.days_present : (r.totals?.daysPresent || 0)), 0);
      const totalOtCount = recs.reduce((acc, r) => acc + (r.total_ot_hours !== undefined ? r.total_ot_hours : (r.totals?.totalOtHours || 0)), 0);
      banner.innerHTML = `
        <div class="report-kpi-card">
          <span class="report-kpi-label">Total Enrolled</span>
          <span class="report-kpi-val">${data.totalEnrolled || 0}</span>
          <span class="report-kpi-sub">Employees</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #1d4ed8;">
          <span class="report-kpi-label" style="color: #1d4ed8;">${isMulti ? 'Selected Months' : 'Reporting Month'}</span>
          <span class="report-kpi-val" style="color: #1d4ed8;${isMulti ? ' font-size: 1.02rem;' : ''}">${data.periodLabel || data.month}</span>
          <span class="report-kpi-sub">${isMulti ? `${monthCount} calendar month${monthCount === 1 ? '' : 's'} combined` : 'Full calendar month'}</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #16a34a;">
          <span class="report-kpi-label" style="color: #16a34a;">Total Person-Days</span>
          <span class="report-kpi-val" style="color: #16a34a;">${totalPresentCount}</span>
          <span class="report-kpi-sub">Accumulated attendance</span>
        </div>
        <div class="report-kpi-card" style="border-left: 4px solid #9333ea;">
          <span class="report-kpi-label" style="color: #9333ea;">Company Overtime</span>
          <span class="report-kpi-val" style="color: #9333ea;">+${totalOtCount.toFixed(1)} H</span>
          <span class="report-kpi-sub">Total OT hours</span>
        </div>
      `;
    }
  }
}

function renderReportProfileBanner(data) {
  const card = document.getElementById('reportEmployeeProfileCard');
  if (!card) return;
  if (state.report.scope !== 'single' || !data.employee) {
    card.style.display = 'none';
    return;
  }
  card.style.display = 'block';
  const emp = data.employee;
  const avatarHtml = emp.employee_photo
    ? `<img src="${emp.employee_photo}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid #1d4ed8;" alt="Photo">`
    : `<div style="width: 44px; height: 44px; border-radius: 50%; background: #1d4ed8; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">${String(emp.user_id).slice(-2)}</div>`;

    const fullName = [emp.title, emp.employee_name].filter(Boolean).join(' ') || 'Unassigned';
    card.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          ${avatarHtml}
          <div>
            <h4 style="margin: 0; font-size: 1.15rem; color: #0f172a; font-weight: 800;">
              ${escapeHtml(fullName)}
              <span style="font-size: 0.85rem; font-weight: 600; color: #64748b; margin-left: 6px;">(FingerPrint ID: ${emp.user_id}${emp.employee_service_id ? ` • <span style="color:#1d4ed8;">${escapeHtml(emp.employee_service_id)}</span>` : ''})</span>
            </h4>
            <div style="display: flex; gap: 14px; align-items: center; margin-top: 6px; font-size: 0.82rem; color: #475569; flex-wrap: wrap;">
              ${emp.nic ? `<span>🪪 <strong>NIC:</strong> <span class="font-mono">${escapeHtml(emp.nic)}</span></span>` : ''}
              ${emp.gender ? `<span>👤 <strong>Gender:</strong> ${escapeHtml(emp.gender)}</span>` : ''}
              ${emp.phone ? `<span>📞 <strong>Mobile:</strong> <span class="font-mono">${escapeHtml(emp.phone)}</span></span>` : ''}
              ${emp.employment_status ? `<span>📋 <strong>Status:</strong> ${escapeHtml(emp.employment_status)}</span>` : ''}
              <span>🏢 <strong>Dept:</strong> ${escapeHtml(emp.department || 'General')}</span>
              <span>💼 <strong>Role:</strong> ${escapeHtml(emp.role || 'Staff')}</span>
              <span>⏱️ <strong>Shift:</strong> ${escapeHtml(emp.shift_name || 'General Shift')}</span>
            </div>
          </div>
        </div>
        <div style="text-align: right; font-size: 0.82rem; color: #64748b;">
          <span class="badge-tag" style="background:#f0f9ff;color:#0369a1;border:1px solid #bae6fd;font-weight:700;font-size:0.85rem;">
            ${escapeHtml(data.periodLabel || state.report.date)}
          </span>
        </div>
      </div>
    `;
  }

function renderSingleEmployeePageHtml(u, i, data) {
  const org = state.org || {};
  const genTimestamp = new Date().toLocaleString();
  const emp = u.employee || {};
  const fullTimesheet = u.timesheet || [];
  const fullName = [emp.title, emp.employee_name].filter(Boolean).join(' ') || 'Unassigned';
  const todayStr = new Date().toISOString().split('T')[0];

  // For Multi-Month Book reports, render 1 dedicated A4 page per (Employee × Calendar Month)
  // so every new month starts on a brand-new printed page with its own org header, KPIs, and totals.
  const isMultiMonth = data?.type === 'multi_month';
  let monthGroups = [];
  if (isMultiMonth) {
    const byMonth = new Map();
    fullTimesheet.forEach(r => {
      const ym = String(r.date || '').slice(0, 7);
      if (!ym) return;
      if (!byMonth.has(ym)) byMonth.set(ym, []);
      byMonth.get(ym).push(r);
    });
    const sortedKeys = Array.from(byMonth.keys()).sort((a, b) => a.localeCompare(b));
    if (sortedKeys.length > 0) {
      monthGroups = sortedKeys.map((ym, mIdx) => {
        const mRows = byMonth.get(ym) || [];
        return {
          ym,
          monthTitle: formatYmFullTitle(ym),
          rows: mRows,
          totals: computeTimesheetRowsTotals(mRows),
          badgeLabel: sortedKeys.length > 1
            ? `Monthly Timesheet • Month ${mIdx + 1}/${sortedKeys.length}`
            : 'Monthly Timesheet',
          mIdx,
          totalMonths: sortedKeys.length
        };
      });
    }
  }
  if (monthGroups.length === 0) {
    monthGroups = [{
      ym: data.month || '',
      monthTitle: data.periodLabel || data.month,
      rows: fullTimesheet,
      totals: u.totals || {},
      badgeLabel: 'Monthly Timesheet',
      mIdx: 0,
      totalMonths: 1
    }];
  }

  return monthGroups.map(group => {
    const timesheet = group.rows;
    const totals = group.totals || {};
    const monthTitle = group.monthTitle;
    const pageId = group.mIdx === 0 ? `emp-page-${emp.user_id}` : `emp-page-${emp.user_id}-${group.ym}`;
    let totalPunches = 0;

    const tableRowsHtml = timesheet.map((r, rowIdx) => {
      totalPunches += (r.punch_count || 0);
      const isFuture = r.date > todayStr;
      const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');
      const isWorkingDay = (r.day_type === 'WEEKDAY');

      // 1. Shift Hours column
      let shiftHoursHtml = '';
      if (isWorkingDay) {
        shiftHoursHtml = `<span class="font-mono" style="color: #0369a1; font-weight: 700; font-size: 0.76rem;">${r.shift_start || '08:30'} &ndash; ${r.shift_end || '16:15'}</span>`;
      } else if (r.day_type === 'WEEKEND') {
        shiftHoursHtml = `<span class="badge-weekend emp-book-badge">Weekend Off</span>`;
      } else {
        shiftHoursHtml = `<span class="badge-holiday emp-book-badge">${escapeHtml(r.day_name || 'Holiday')}</span>`;
      }

      // 2. Actual Check-In
      let inHtml = '<span class="text-muted" style="color: #94a3b8;">&mdash;</span>';
      if (r.punch_count > 0 && r.check_in_time && r.check_in_time !== '-') {
        inHtml = `<strong class="font-mono" style="color: #15803d; font-size: 0.8rem;">${r.check_in_time}</strong>`;
      }

      // 3. Actual Check-Out
      let outHtml = '<span class="text-muted" style="color: #94a3b8;">&mdash;</span>';
      if (r.punch_count > 1 && r.check_out_time && r.check_out_time !== '-') {
        outHtml = `<strong class="font-mono" style="color: #15803d; font-size: 0.8rem;">${r.check_out_time}</strong>`;
      } else if (r.punch_count === 1) {
        outHtml = `<span class="badge-tag emp-book-badge" style="background: #fef3c7; color: #92400e; font-size: 0.68rem; font-weight: 700;">Pending Out</span>`;
      }

      // 4. Worked Time
      let workedHtml = '<span class="text-muted" style="color: #94a3b8;">&mdash;</span>';
      if (r.worked_formatted && r.worked_formatted !== '-') {
        workedHtml = `<strong class="font-mono" style="color: #1e3a8a; font-size: 0.8rem;">${r.worked_formatted}</strong>`;
      }

      // 5. Overtime
      let otHtml = '<span class="text-muted" style="color: #94a3b8;">&mdash;</span>';
      if (r.ot_hours > 0) {
        otHtml = `<span class="font-mono" style="color: #7e22ce; font-weight: 700;">+${r.ot_hours}H</span>`;
      }

      // 6. Day badge
      const dayBadge = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');

      // 7. Status & Remarks badge (integrated with Leaves)
      let statusBadge = isAbsent ? (r.leave_status ? 'badge-holiday' : 'badge-absent') : (r.daily_badge || 'badge-on-time');
      let statusText = r.daily_status || (isAbsent ? 'Absent' : 'Present');
      if (isFuture) {
        statusBadge = 'badge-tag';
        statusText = 'Scheduled / Future';
      } else if (r.leave_status === 'APPROVED') {
        statusBadge = r.is_duty_leave || r.is_compensatory_leave ? 'badge-worked-off' : 'badge-holiday';
        statusText = r.daily_status;
      } else if (r.leave_status === 'PENDING') {
        statusBadge = 'badge-late-in';
        statusText = r.daily_status;
      } else if (isAbsent && isWorkingDay) {
        statusBadge = 'badge-absent';
        statusText = '🔴 Absent (No Punch)';
      }

      return `
        <tr>
          <td class="text-muted font-mono" style="text-align: center;">${rowIdx + 1}</td>
          <td class="font-mono" style="text-align: center; font-weight: 700; white-space: nowrap;">${r.date}</td>
          <td style="text-align: center;"><span class="${dayBadge} emp-book-badge">${escapeHtml(r.day_name || '')}</span></td>
          <td style="text-align: center; white-space: nowrap;">${shiftHoursHtml}</td>
          <td style="text-align: center; white-space: nowrap;">${inHtml}</td>
          <td style="text-align: center; white-space: nowrap;">${outHtml}</td>
          <td class="font-mono" style="text-align: center;">${r.punch_count || 0}</td>
          <td style="text-align: center; white-space: nowrap;">${workedHtml}</td>
          <td style="text-align: center; white-space: nowrap;">${otHtml}</td>
          <td style="text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            <span class="${statusBadge} emp-book-badge">${escapeHtml(statusText)}</span>
            ${r.remarks && r.remarks !== r.daily_status ? `<small class="text-muted" style="margin-left:4px; font-size:0.72rem;">${escapeHtml(r.remarks)}</small>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    const footerPageLabel = group.totalMonths > 1
      ? `SpeedFace Terminal &bull; Staff ${i + 1} of ${data.users?.length || 0} &bull; ${escapeHtml(monthTitle)} (Month ${group.mIdx + 1}/${group.totalMonths})`
      : `SpeedFace Terminal &bull; Staff Page ${i + 1} of ${data.users?.length || 0}`;

    return `
      <div class="employee-monthly-page" id="${pageId}" data-user-id="${emp.user_id}" data-month="${escapeHtml(group.ym)}">
        <!-- 1. Compact Organization Header -->
        <div class="emp-page-header">
          <div class="emp-page-org">
            <div class="emp-page-org-name">${escapeHtml(org.org_name || 'Organization Attendance Report')}</div>
            <div class="emp-page-org-sub">${escapeHtml(org.org_subtitle || 'Attendance & Human Resources Division')}</div>
            <div class="emp-page-org-contact">
              ${escapeHtml(org.org_address || '')} 
              ${org.org_phone ? `&bull; Tel: ${escapeHtml(org.org_phone)}` : ''} 
              ${org.org_email ? `&bull; Email: ${escapeHtml(org.org_email)}` : ''}
              ${org.org_website ? `&bull; ${escapeHtml(org.org_website)}` : ''}
            </div>
          </div>
          <div class="emp-page-meta">
            <div class="emp-page-badge">${escapeHtml(group.badgeLabel)}</div>
            <div class="emp-page-month">${escapeHtml(monthTitle)}</div>
            <div class="emp-page-gen-time">Gen: ${genTimestamp}</div>
          </div>
        </div>

        <!-- 2. Employee Profile Strip & Mini Totals -->
        <div class="emp-page-profile-strip">
          <div class="emp-info-col">
            <div class="emp-name-title">
              <strong>${escapeHtml(fullName)}</strong>
              <span class="emp-name-id-meta">(FingerPrint ID: ${emp.user_id}${emp.employee_service_id ? ` &bull; ${escapeHtml(emp.employee_service_id)}` : ''})</span>
            </div>
            <div class="emp-meta-small">
              ${emp.nic ? `<span>NIC: <strong class="font-mono">${escapeHtml(emp.nic)}</strong> &bull; </span>` : ''}
              <span>Dept: <strong>${escapeHtml(emp.department || 'General')}</strong> &bull; </span>
              <span>Role: ${escapeHtml(emp.role || 'Staff')} &bull; </span>
              <span>Shift: <strong>${escapeHtml(emp.shift_name || 'General Shift')}</strong> &bull; </span>
              <span style="color: #0369a1;">Set Shift Hours: <strong class="font-mono">${escapeHtml(emp.shift_start || '08:30')} &ndash; ${escapeHtml(emp.shift_end || '16:15')}</strong> &bull; </span>
              <span style="color: #15803d;">Set In: <strong class="font-mono">${escapeHtml(emp.shift_start || '08:30')}</strong> &bull; </span>
              <span style="color: #b45309;">Set Out: <strong class="font-mono">${escapeHtml(emp.shift_end || '16:15')}</strong></span>
            </div>
          </div>
          <div class="emp-kpi-col">
            <div class="kpi-mini-item"><span class="kpi-label">Work Days</span><span class="kpi-val">${totals.scheduledWorkDays || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Present</span><span class="kpi-val" style="color: #15803d;">${totals.daysPresent || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Absent</span><span class="kpi-val" style="color: #b91c1c;">${totals.daysAbsent || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Half Day</span><span class="kpi-val" style="color: #c2410c;">${totals.halfDays || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Grace (X/2)</span><span class="kpi-val">${totals.graceUsed || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">S-Leave</span><span class="kpi-val">${totals.shortLeaveUsed || 0}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Worked</span><span class="kpi-val">${totals.totalWorkedFormatted || '0h 0m'}</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">OT</span><span class="kpi-val" style="color: #7e22ce;">${totals.totalOtHours || 0}H</span></div>
            <div class="kpi-mini-item"><span class="kpi-label">Rate</span><span class="kpi-val" style="color: #0369a1;">${totals.attendance_pct || '0%'}</span></div>
          </div>
        </div>

        <!-- 3. Calendar Month Timesheet Table -->
        <table class="data-table emp-book-table">
          <colgroup>
            <col style="width: 3.5%;">
            <col style="width: 8.5%;">
            <col style="width: 7.5%;">
            <col style="width: 12.0%;">
            <col style="width: 10.5%;">
            <col style="width: 10.5%;">
            <col style="width: 5.0%;">
            <col style="width: 9.0%;">
            <col style="width: 6.5%;">
            <col style="width: 27.0%;">
          </colgroup>
          <thead>
            <tr>
              <th style="text-align: center;">#</th>
              <th style="text-align: center;">Date</th>
              <th style="text-align: center;">Day</th>
              <th style="text-align: center;">Set Shift Hours</th>
              <th style="text-align: center;">Actual Check-In</th>
              <th style="text-align: center;">Actual Check-Out</th>
              <th style="text-align: center;">Punches</th>
              <th style="text-align: center;">Worked Time</th>
              <th style="text-align: center;">OT (Hours)</th>
              <th style="text-align: left;">Daily Status / Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
          <tfoot>
            <tr class="emp-book-totals-row">
              <td colspan="6" style="text-align: right; font-weight: 800; padding-right: 8px;">CALENDAR MONTH TOTALS:</td>
              <td class="font-mono" style="text-align: center; font-weight: 800;">${totalPunches}</td>
              <td class="font-mono" style="text-align: center; font-weight: 800; color: #1e3a8a;">${totals.totalWorkedFormatted || '0h 0m'}</td>
              <td class="font-mono" style="text-align: center; font-weight: 800; color: #7e22ce;">${totals.totalOtHours > 0 ? `+${totals.totalOtHours}H` : '0H'}</td>
              <td style="font-weight: 700; text-align: left; padding-left: 6px;">
                Present: ${totals.daysPresent || 0}d &bull; Absent: ${totals.daysAbsent || 0}d &bull; Rate: ${totals.attendance_pct || '0%'}
              </td>
            </tr>
          </tfoot>
        </table>

        <!-- 4. Three Sign-off Signature Blocks -->
        <div class="emp-page-footer">
          <div class="print-signatures emp-book-signatures">
            <div class="print-sig-block">
              <div class="print-sig-line"></div>
              <div class="print-sig-title">${escapeHtml(state.printOptions?.sig1Title || 'Prepared By')}</div>
              <div class="print-sig-sub" style="font-size: 6.5pt; color: #64748b;">${escapeHtml(state.printOptions?.sig1Sub || 'HR / Attendance Officer')}</div>
            </div>
            <div class="print-sig-block">
              <div class="print-sig-line"></div>
              <div class="print-sig-title">${escapeHtml(state.printOptions?.sig2Title || 'Checked & Verified By')}</div>
              <div class="print-sig-sub" style="font-size: 6.5pt; color: #64748b;">${escapeHtml(state.printOptions?.sig2Sub || 'Head of Department')}</div>
            </div>
            <div class="print-sig-block">
              <div class="print-sig-line"></div>
              <div class="print-sig-title">${escapeHtml(state.printOptions?.sig3Title || 'Authorized Approval')}</div>
              <div class="print-sig-sub" style="font-size: 6.5pt; color: #64748b;">${escapeHtml(state.printOptions?.sig3Sub || 'Director / General Manager')}</div>
            </div>
          </div>
          <div class="emp-page-footer-note">
            <span>${escapeHtml(org.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System')}</span>
            <span>${footerPageLabel}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderMonthlyBookReport(data) {
  const container = document.getElementById('monthlyBookPagesContainer');
  const countBadge = document.getElementById('monthlyBookCountBadge');
  const periodBadge = document.getElementById('monthlyBookPeriodBadge');
  const jumpSelect = document.getElementById('monthlyBookJumpSelect');
  const sentinel = document.getElementById('monthlyBookScrollSentinel');
  if (!container) return;

  const users = data.users || [];
  state.report.bookUsers = users;
  state.report.bookData = data;
  state.report.bookRenderedCount = 0;

  const numMonths = (data.type === 'multi_month' && Array.isArray(data.months) && data.months.length > 0)
    ? data.months.length
    : 1;
  if (countBadge) {
    countBadge.textContent = numMonths > 1
      ? `${users.length} Staff • ${users.length * numMonths} Month Pages`
      : `${users.length} Staff Pages`;
  }
  if (periodBadge) periodBadge.textContent = data.periodLabel || data.month || 'Month';

  if (jumpSelect) {
    jumpSelect.innerHTML = '<option value="all">View All Staff (All Pages)</option>' +
      users.map((u, i) => {
        const pres = u.totals?.daysPresent || 0;
        const worked = u.totals?.totalWorkedFormatted || '0h';
        const attInfo = pres > 0 ? `• ${pres}d present (${worked})` : '• 0 punches';
        return `
          <option value="emp-page-${u.employee.user_id}">
            [Staff ${i + 1}] ID ${u.employee.user_id} - ${escapeHtml(u.employee.employee_name || 'Unassigned')} ${attInfo}
          </option>
        `;
      }).join('');

    jumpSelect.onchange = (e) => {
      const val = e.target.value;
      if (val === 'all') {
        document.body.classList.remove('print-single-emp-active');
        const pages = document.querySelectorAll('.employee-monthly-page');
        pages.forEach(p => {
          p.classList.remove('print-selected-page', 'print-last-selected-page', 'print-hidden');
          p.style.display = '';
        });
      } else {
        const targetUserId = val.replace('emp-page-', '');
        const targetIndex = state.report.bookUsers.findIndex(u => String(u.employee?.user_id) === String(targetUserId));
        if (targetIndex >= 0 && targetIndex >= state.report.bookRenderedCount) {
          renderBookPagesUpTo(targetIndex + 1);
        }

        document.body.classList.add('print-single-emp-active');
        const pages = Array.from(document.querySelectorAll('.employee-monthly-page'));
        const matched = [];
        pages.forEach(p => {
          p.classList.remove('print-last-selected-page');
          const match = (p.id === val) || (p.dataset.userId && (`emp-page-${p.dataset.userId}` === val || p.dataset.userId === val));
          if (match) {
            p.classList.add('print-selected-page');
            p.classList.remove('print-hidden');
            p.style.display = '';
            matched.push(p);
          } else {
            p.classList.remove('print-selected-page');
            p.classList.add('print-hidden');
            p.style.display = 'none';
          }
        });
        if (matched.length > 0) {
          matched[matched.length - 1].classList.add('print-last-selected-page');
        }
        const target = document.getElementById(val);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  if (users.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; background: #fff; border-radius: 8px; border: 1px dashed #cbd5e1; color: #64748b;">
        No active employees found matching the criteria for ${escapeHtml(data.periodLabel || data.month)}.
      </div>
    `;
    if (sentinel) sentinel.style.display = 'none';
    return;
  }

  container.innerHTML = '';
  // Progressive render: First 2 pages initially for instant loading
  const INITIAL_BOOK_PAGES = 2;
  const initialBatch = users.slice(0, INITIAL_BOOK_PAGES);
  container.innerHTML = initialBatch.map((u, i) => renderSingleEmployeePageHtml(u, i, data)).join('');
  state.report.bookRenderedCount = initialBatch.length;

  if (sentinel) {
    if (state.report.bookRenderedCount < users.length) {
      sentinel.style.display = 'flex';
      sentinel.innerHTML = `<span class="spinner-sm" style="display:inline-block;width:12px;height:12px;border:2px solid #cbd5e1;border-top-color:#2563eb;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;"></span> Showing <strong>${state.report.bookRenderedCount}</strong> of ${users.length} staff pages (Scroll down to load more pages)`;
    } else {
      sentinel.style.display = 'none';
    }
  }

  setupBookInfiniteScroll(container, sentinel);
}

function setupBookInfiniteScroll(container, sentinel) {
  const loadNextBookPages = () => {
    const users = state.report.bookUsers || [];
    if (state.report.bookRenderedCount >= users.length || state.report.isRenderingBook) return;
    state.report.isRenderingBook = true;

    requestAnimationFrame(() => {
      const BATCH = 2;
      const nextBatch = users.slice(state.report.bookRenderedCount, state.report.bookRenderedCount + BATCH);
      if (nextBatch.length > 0) {
        const frag = document.createElement('div');
        frag.innerHTML = nextBatch.map((u, idx) => renderSingleEmployeePageHtml(u, state.report.bookRenderedCount + idx, state.report.bookData)).join('');
        while (frag.firstChild) {
          container.appendChild(frag.firstChild);
        }
        state.report.bookRenderedCount += nextBatch.length;
      }

      if (sentinel) {
        if (state.report.bookRenderedCount < users.length) {
          sentinel.style.display = 'flex';
          sentinel.innerHTML = `<span class="spinner-sm" style="display:inline-block;width:12px;height:12px;border:2px solid #cbd5e1;border-top-color:#2563eb;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;"></span> Showing <strong>${state.report.bookRenderedCount}</strong> of ${users.length} staff pages (Scroll down to load more pages)`;
        } else {
          sentinel.style.display = 'flex';
          sentinel.innerHTML = `<span style="color:#16a34a;font-weight:700;">✓ All ${users.length} staff pages loaded</span>`;
          setTimeout(() => { if (sentinel) sentinel.style.display = 'none'; }, 2500);
        }
      }
      state.report.isRenderingBook = false;
    });
  };

  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.onscroll = () => {
      if (state.report.scope === 'monthly_book' && mainContent.scrollTop + mainContent.clientHeight >= mainContent.scrollHeight - 350) {
        loadNextBookPages();
      }
    };
  }

  window.onscroll = () => {
    if (state.report.scope === 'monthly_book' && window.innerHeight + window.scrollY >= document.body.offsetHeight - 400) {
      loadNextBookPages();
    }
  };

  if (window.IntersectionObserver && sentinel) {
    if (state.report.bookObserver) state.report.bookObserver.disconnect();
    state.report.bookObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && state.report.scope === 'monthly_book') {
        loadNextBookPages();
      }
    }, { rootMargin: '400px' });
    state.report.bookObserver.observe(sentinel);
  }
}

function renderBookPagesUpTo(targetCount) {
  const users = state.report.bookUsers || [];
  const container = document.getElementById('monthlyBookPagesContainer');
  if (!container || state.report.bookRenderedCount >= targetCount) return;

  const toRender = users.slice(state.report.bookRenderedCount, Math.min(targetCount, users.length));
  if (toRender.length > 0) {
    const frag = document.createElement('div');
    frag.innerHTML = toRender.map((u, idx) => renderSingleEmployeePageHtml(u, state.report.bookRenderedCount + idx, state.report.bookData)).join('');
    while (frag.firstChild) {
      container.appendChild(frag.firstChild);
    }
    state.report.bookRenderedCount += toRender.length;
  }
}

function renderAllRemainingBookPages() {
  const users = state.report.bookUsers || [];
  renderBookPagesUpTo(users.length);
}

// State tracking for Matrix Layout (Standard 1-Row vs Proposed Max-Time 2-Row)
function getMatrixLayout() {
  return state.report.matrixLayout || localStorage.getItem('speedface_matrix_layout') || 'standard';
}

function setMatrixLayout(layout) {
  state.report.matrixLayout = layout;
  try {
    localStorage.setItem('speedface_matrix_layout', layout);
  } catch (e) {
    console.warn('Could not save matrix layout preference:', e);
  }

  // Update switcher buttons in UI
  const btnStd = document.getElementById('btnMatrixLayoutStandard');
  const btnProp = document.getElementById('btnMatrixLayoutProposed');
  if (btnStd && btnProp) {
    if (layout === 'proposed') {
      btnStd.className = 'btn btn-sm btn-outline';
      btnStd.style.background = 'transparent';
      btnStd.style.color = '#475569';
      btnProp.className = 'btn btn-sm btn-primary';
      btnProp.style.background = '#1d4ed8';
      btnProp.style.color = '#ffffff';
    } else {
      btnStd.className = 'btn btn-sm btn-primary';
      btnStd.style.background = '#1d4ed8';
      btnStd.style.color = '#ffffff';
      btnProp.className = 'btn btn-sm btn-outline';
      btnProp.style.background = 'transparent';
      btnProp.style.color = '#475569';
    }
  }

  const table = document.getElementById('reportMatrixTable');
  if (table) {
    table.classList.toggle('matrix-layout-proposed', layout === 'proposed');
  }

  // Re-render table if data is loaded
  if (window.lastMatrixReportData) {
    renderMonthlyMatrixTable(window.lastMatrixReportData);
  }
}
window.setMatrixLayout = setMatrixLayout;
window.executeSetMatrixLayout = setMatrixLayout;

// ==========================================
// Monthly All-Days Attendance Matrix Progressive Rendering
// ==========================================
const MATRIX_CHUNK_SIZE = 25;
let matrixInfiniteObserver = null;
let matrixScrollHandler = null;

function resolveMatrixPunchBadge(d) {
  const status = String(d?.daily_status || '');
  if (status.includes('Half Day') || status.includes('Half-Day')) {
    return { badgeClass: 'matrix-badge-hd', badgeText: 'HD' };
  }
  if (status.includes('Duty') || status.includes('Official Duty')) {
    return { badgeClass: 'matrix-badge-dl', badgeText: 'DL' };
  }
  if (status.includes('Compensatory')) {
    return { badgeClass: 'matrix-badge-cl', badgeText: 'CL' };
  }
  if (status.includes('Short Leave')) {
    return { badgeClass: 'matrix-badge-sl', badgeText: 'SL' };
  }
  if (status.includes('Grace')) {
    return { badgeClass: 'matrix-badge-grace', badgeText: 'LT' };
  }
  if (status.includes('Late')) {
    return { badgeClass: 'matrix-badge-lc', badgeText: 'LC' };
  }
  if (status.includes('Approved Leave') || status.includes('Leave (Approved)')) {
    return { badgeClass: 'matrix-badge-lv', badgeText: 'LV' };
  }
  if (status.includes('Pending Leave') || (status.includes('Leave Requested') && status.includes('Pending'))) {
    return { badgeClass: 'matrix-badge-grace', badgeText: 'PL' };
  }
  if (d?.day_type === 'WEEKEND') {
    return { badgeClass: 'matrix-badge-p', badgeText: 'W-WRK' };
  }
  if (d?.day_type === 'HOLIDAY') {
    return { badgeClass: 'matrix-badge-hol', badgeText: 'H-WRK' };
  }
  return { badgeClass: 'matrix-badge-p', badgeText: 'P' };
}

function getVisibleMatrixStandardColSpan(dateList) {
  const colStates = state.report.columns?.monthly_matrix || {};
  let leftCols = 0;
  if (colStates['col-idx'] !== false) leftCols++;
  if (colStates['col-uid'] !== false) leftCols++;
  if (colStates['col-emp'] !== false) leftCols++;
  if (colStates['col-dept'] !== false) leftCols++;
  if (colStates['col-shift'] !== false) leftCols++;
  const totalsCols = colStates['col-totals'] !== false ? 9 : 0;
  return leftCols + (dateList ? dateList.length : 0) + totalsCols;
}

const MATRIX_LEGEND_ITEMS = [
  { code: 'P', label: 'Present', cls: 'matrix-badge-p' },
  { code: 'LC', label: 'Late Covered', cls: 'matrix-badge-lc' },
  { code: 'LT', label: 'Grace', cls: 'matrix-badge-grace' },
  { code: 'SL', label: 'Short Leave', cls: 'matrix-badge-sl' },
  { code: 'HD', label: 'Half Day', cls: 'matrix-badge-hd' },
  { code: 'A', label: 'Absent', cls: 'matrix-badge-a' },
  { code: 'LV', label: 'Leave', cls: 'matrix-badge-lv' },
  { code: 'DL', label: 'Duty Leave', cls: 'matrix-badge-dl' },
  { code: 'CL', label: 'Comp. Leave', cls: 'matrix-badge-cl' },
  { code: 'PL', label: 'Pending Leave', cls: 'matrix-badge-grace' },
  { code: 'OFF', label: 'Weekend', cls: 'matrix-badge-off' },
  { code: 'HOL', label: 'Holiday', cls: 'matrix-badge-hol' },
  { code: 'W-WRK', label: 'Weekend Work', cls: 'matrix-badge-p' },
  { code: 'H-WRK', label: 'Holiday Work', cls: 'matrix-badge-hol' }
];

const MATRIX_LEGEND_INNER_HTML = MATRIX_LEGEND_ITEMS.map(item =>
  `<span class="matrix-legend-item"><span class="matrix-badge ${item.cls}">${item.code}</span><span>${item.label}</span></span>`
).join('');

function renderMatrixRowLegendHtml(colSpan) {
  return `
    <tr class="matrix-row-legend">
      <td colspan="${colSpan}" class="matrix-cell-legend">
        <div class="matrix-legend-inner">
          <span class="matrix-legend-title">Legend:</span>
          ${MATRIX_LEGEND_INNER_HTML}
        </div>
      </td>
    </tr>
  `;
}

function renderMatrixProposedEmployeeRows(rec, i, dateList) {
  const emp = rec.employee || {};
  const tot = rec.totals || {};
  const days = rec.days || {};

  // Row 0: Status Legend Strip on top of each employee block
  const legendHtml = renderMatrixRowLegendHtml(dateList.length);

  // Row 1: Employee Header Banner
  const bannerHtml = `
    <tr class="matrix-row-emp-banner">
      <td colspan="${dateList.length}" class="matrix-cell-emp-banner">
        <div class="matrix-emp-banner-inner">
          <div class="matrix-emp-banner-left">
            <span class="matrix-banner-idx" data-col="col-idx">#${i + 1}</span>
            <span class="matrix-banner-uid" data-col="col-uid"><strong>User ID:</strong> <span class="font-mono font-bold" style="color:#0f172a; font-size:0.92rem;">${emp.user_id}</span></span>
            <span class="matrix-banner-name" data-col="col-emp"><strong>Name:</strong> ${escapeHtml(emp.employee_name || 'Unassigned')}</span>
            <span class="matrix-banner-dept" data-col="col-dept"><strong>Dept:</strong> ${escapeHtml(emp.department || 'General')}</span>
            <span class="matrix-banner-shift" data-col="col-shift"><strong>Shift:</strong> ${escapeHtml(emp.shift_name || 'General')}</span>
          </div>
          <div class="matrix-emp-banner-right" data-col="col-totals">
            <span class="matrix-banner-pill" style="background:#e0f2fe; color:#0369a1;" title="Scheduled Work Days">Work: <strong>${tot.scheduledWorkDays || 0}d</strong></span>
            <span class="matrix-banner-pill" style="background:#dcfce7; color:#15803d;" title="Days Present">Pres: <strong>${tot.daysPresent || 0}d</strong></span>
            <span class="matrix-banner-pill" style="background:#fee2e2; color:#b91c1c;" title="Days Absent">Abs: <strong>${tot.daysAbsent || 0}d</strong></span>
            <span class="matrix-banner-pill" style="background:#ffedd5; color:#c2410c;" title="Half Days">HD: <strong>${tot.halfDays || 0}</strong></span>
            <span class="matrix-banner-pill" style="background:#fef9c3; color:#854d0e;" title="LT - Morning Grace Used">Grace: <strong>${tot.graceUsed || 0}</strong></span>
            <span class="matrix-banner-pill" style="background:#f0f9ff; color:#0284c7;" title="SL - Short Leaves Used">SL: <strong>${tot.shortLeaveUsed || 0}</strong></span>
            <span class="matrix-banner-pill" style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;" title="Total Worked Hours">Worked: <strong>${tot.totalWorkedFormatted || '0h'}</strong></span>
            <span class="matrix-banner-pill" style="background:#f3e8ff; color:#7e22ce;" title="Total Overtime Hours">OT: <strong>${tot.totalOtHours > 0 ? `+${tot.totalOtHours}H` : '0H'}</strong></span>
            <span class="matrix-banner-pill" style="background:#ccfbf1; color:#0f766e;" title="Attendance Rate">Att: <strong>${tot.attendance_pct || '0%'}</strong></span>
          </div>
        </div>
      </td>
    </tr>
  `;

  // Row 2: Calendar Days with Maximum Attendance Time Layout
  const daysCellsHtml = dateList.map(dStr => {
    const d = days[dStr];
    const dObj = new Date(dStr + 'T00:00:00');
    const isWeekend = (dObj.getDay() === 0 || dObj.getDay() === 6);
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dName = dayNames[dObj.getDay()] || '';
    const dayNum = dStr.slice(8);
    const dayTagClass = isWeekend ? 'matrix-max-day-weekend' : (d && d.day_type === 'HOLIDAY' ? 'matrix-max-day-holiday' : '');

    if (!d) {
      return `
        <td class="matrix-cell-max ${isWeekend ? 'matrix-day-weekend' : ''}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <span class="text-muted" style="font-size:1.1rem; line-height:2.2;">-</span>
        </td>
      `;
    }

    if (d.punch_count > 0) {
      const { badgeClass, badgeText } = resolveMatrixPunchBadge(d);

      const inTime = d.check_in_time !== '-' ? d.check_in_time.slice(0, 5) : '--:--';
      const outTime = d.check_out_time !== '-' ? d.check_out_time.slice(0, 5) : '--:--';
      const otDisplay = d.ot_hours > 0 ? `<span class="matrix-ot-badge" style="font-size:0.68rem; font-weight:800;">+${d.ot_hours}H</span>` : '';
      const durDisplay = d.worked_formatted && d.worked_formatted !== '-' ? d.worked_formatted : (d.punch_count > 1 ? '0h 0m' : '-');

      return `
        <td class="matrix-cell-max ${isWeekend ? 'matrix-day-weekend' : ''}" title="${dStr} (${dName}): I: ${d.check_in_time}, O: ${d.check_out_time} • ${escapeHtml(d.daily_status)} • Worked: ${durDisplay}${d.ot_hours > 0 ? ` • OT: +${d.ot_hours}H` : ''}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-max-time-box">
            <div class="matrix-time-in-max" title="Check-In Punch Time">
              <small>I</small> ${inTime}
            </div>
            <div class="matrix-time-out-max" title="Check-Out Punch Time">
              <small>O</small> ${outTime}
            </div>
          </div>
          <div class="matrix-max-badge-row">
            <span class="matrix-badge ${badgeClass}">${badgeText}</span>
            <span class="matrix-max-dur" title="Worked Duration">${durDisplay}</span>
            ${otDisplay}
          </div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Duty') || d.daily_status.includes('Official Duty'))) {
      return `
        <td class="matrix-cell-max" style="background: #eff6ff;" title="${dStr} (${dName}): ${escapeHtml(d.daily_status)}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-dl" style="font-size:0.75rem; padding: 2px 6px;">DUTY LV</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted" style="font-size:0.72rem;">Approved</span></div>
        </td>
      `;
    } else if (d.daily_status && d.daily_status.includes('Compensatory')) {
      return `
        <td class="matrix-cell-max" style="background: #f0fdf4;" title="${dStr} (${dName}): ${escapeHtml(d.daily_status)}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-cl" style="font-size:0.75rem; padding: 2px 6px;">COMP LV</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted" style="font-size:0.72rem;">Approved</span></div>
        </td>
      `;
    } else if (d.daily_status && d.daily_status.includes('Short Leave')) {
      return `
        <td class="matrix-cell-max" style="background: #f0f9ff;" title="${dStr} (${dName}): ${escapeHtml(d.daily_status)}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-sl" style="font-size:0.75rem; padding: 2px 6px;">SL</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted" style="font-size:0.72rem;">Short Lv</span></div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Approved Leave') || d.daily_status.includes('Leave (Approved)'))) {
      return `
        <td class="matrix-cell-max" style="background: #faf5ff;" title="${dStr} (${dName}): ${escapeHtml(d.daily_status)}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-lv" style="font-size:0.75rem; padding: 2px 6px;">LEAVE</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted" style="font-size:0.72rem;">Approved</span></div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Pending Leave') || (d.daily_status.includes('Leave Requested') && d.daily_status.includes('Pending')))) {
      return `
        <td class="matrix-cell-max" style="background: #fffbeb;" title="${dStr} (${dName}): ${escapeHtml(d.daily_status)}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-grace" style="font-size:0.75rem; padding: 2px 6px;">PEND LV</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted" style="font-size:0.72rem;">Pending</span></div>
        </td>
      `;
    } else if (d.day_type === 'WEEKEND') {
      return `
        <td class="matrix-cell-max matrix-day-weekend" title="${dStr} (${dName}): Weekend Off">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-off-max">
            <span class="matrix-badge matrix-badge-off" style="font-size:0.75rem; padding: 2px 6px;">OFF</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted">-</span></div>
        </td>
      `;
    } else if (d.day_type === 'HOLIDAY') {
      return `
        <td class="matrix-cell-max" style="background: #faf5ff;" title="${dStr} (${dName}): ${escapeHtml(d.day_name || 'Holiday')}">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-hol-max">
            <span class="matrix-badge matrix-badge-hol" style="font-size:0.75rem; padding: 2px 6px;">HOL</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted">-</span></div>
        </td>
      `;
    } else {
      return `
        <td class="matrix-cell-max" style="background: #fff5f5;" title="${dStr} (${dName}): Absent (No Punch)">
          <span class="matrix-max-day-tag ${dayTagClass}">${dayNum} ${dName}</span>
          <div class="matrix-time-absent-max">
            <span class="matrix-badge matrix-badge-a" style="font-size:0.75rem; padding: 2px 6px;">ABSENT</span>
          </div>
          <div class="matrix-max-badge-row"><span class="text-muted">-</span></div>
        </td>
      `;
    }
  }).join('');

  return legendHtml + bannerHtml + `<tr class="matrix-row-max-times">${daysCellsHtml}</tr>`;
}

function renderMatrixStandardEmployeeRow(rec, i, dateList) {
  const emp = rec.employee || {};
  const tot = rec.totals || {};
  const days = rec.days || {};

  const legendHtml = renderMatrixRowLegendHtml(getVisibleMatrixStandardColSpan(dateList));

  const dayCellsHtml = dateList.map(dStr => {
    const d = days[dStr];
    const dObj = new Date(dStr + 'T00:00:00');
    const isWeekend = (dObj.getDay() === 0 || dObj.getDay() === 6);

    if (!d) {
      return `<td class="matrix-cell ${isWeekend ? 'matrix-day-weekend' : ''}"><span class="text-muted">-</span></td>`;
    }

    if (d.punch_count > 0) {
      const { badgeClass, badgeText } = resolveMatrixPunchBadge(d);

      const inTime = d.check_in_time !== '-' ? d.check_in_time.slice(0, 5) : '--:--';
      const outTime = d.check_out_time !== '-' ? d.check_out_time.slice(0, 5) : '--:--';
      const timeDisplay = `<span class="matrix-time-in" title="In: ${inTime}"><small style="font-size:0.62rem;color:#15803d;font-weight:700;margin-right:1px;">I</small> ${inTime}</span><span class="matrix-time-sep">-</span><span class="matrix-time-out" title="Out: ${outTime}"><small style="font-size:0.62rem;color:#0369a1;font-weight:700;margin-right:1px;">O</small> ${outTime}</span>`;
      const otDisplay = d.ot_hours > 0 ? `<span class="matrix-ot-badge">+${d.ot_hours}H</span>` : '';
      const durDisplay = d.worked_formatted && d.worked_formatted !== '-' ? d.worked_formatted : (d.punch_count > 1 ? '0h 0m' : '-');

      return `
        <td class="matrix-cell ${isWeekend ? 'matrix-day-weekend' : ''}" title="${dStr}: I: ${d.check_in_time}, O: ${d.check_out_time} • ${escapeHtml(d.daily_status)} • Worked: ${durDisplay}${d.ot_hours > 0 ? ` • OT: +${d.ot_hours}H` : ''}">
          <div class="matrix-cell-sub">
            <span class="matrix-badge ${badgeClass}">${badgeText}</span>
            ${otDisplay}
          </div>
          <div class="matrix-cell-times">${timeDisplay}</div>
          <div class="matrix-cell-dur" title="Worked: ${durDisplay}">${durDisplay}</div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Duty') || d.daily_status.includes('Official Duty'))) {
      return `
        <td class="matrix-cell" style="background: #eff6ff;" title="${dStr}: ${escapeHtml(d.daily_status)}">
          <span class="matrix-badge matrix-badge-dl" style="font-size:0.7rem; padding:1px 4px; border-radius:3px;">DL</span>
          <div class="matrix-cell-empty-line" style="font-size:0.68rem; color:#0284c7;">Duty</div>
        </td>
      `;
    } else if (d.daily_status && d.daily_status.includes('Compensatory')) {
      return `
        <td class="matrix-cell" style="background: #f0fdf4;" title="${dStr}: ${escapeHtml(d.daily_status)}">
          <span class="matrix-badge matrix-badge-cl" style="font-size:0.7rem; padding:1px 4px; border-radius:3px;">CL</span>
          <div class="matrix-cell-empty-line" style="font-size:0.68rem; color:#16a34a;">Comp</div>
        </td>
      `;
    } else if (d.daily_status && d.daily_status.includes('Short Leave')) {
      return `
        <td class="matrix-cell" style="background: #f0f9ff;" title="${dStr}: ${escapeHtml(d.daily_status)}">
          <span class="matrix-badge matrix-badge-sl" style="font-size:0.7rem; padding:1px 4px;">SL</span>
          <div class="matrix-cell-empty-line" style="font-size:0.68rem; color:#0369a1;">Short Lv</div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Approved Leave') || d.daily_status.includes('Leave (Approved)'))) {
      return `
        <td class="matrix-cell" style="background: #faf5ff;" title="${dStr}: ${escapeHtml(d.daily_status)}">
          <span class="matrix-badge matrix-badge-lv" style="font-size:0.7rem; padding:1px 4px;">LV</span>
          <div class="matrix-cell-empty-line" style="font-size:0.68rem; color:#7e22ce;">Leave</div>
        </td>
      `;
    } else if (d.daily_status && (d.daily_status.includes('Pending Leave') || (d.daily_status.includes('Leave Requested') && d.daily_status.includes('Pending')))) {
      return `
        <td class="matrix-cell" style="background: #fffbeb;" title="${dStr}: ${escapeHtml(d.daily_status)}">
          <span class="matrix-badge matrix-badge-grace" style="font-size:0.7rem; padding:1px 4px;">PL</span>
          <div class="matrix-cell-empty-line" style="font-size:0.68rem; color:#a16207;">Pending</div>
        </td>
      `;
    } else if (d.day_type === 'WEEKEND') {
      return `
        <td class="matrix-cell matrix-day-weekend" title="${dStr}: Weekend Off">
          <span class="matrix-badge matrix-badge-off">OFF</span>
          <div class="matrix-cell-empty-line">-</div>
        </td>
      `;
    } else if (d.day_type === 'HOLIDAY') {
      return `
        <td class="matrix-cell" style="background: #faf5ff;" title="${dStr}: ${escapeHtml(d.day_name || 'Holiday')}">
          <span class="matrix-badge matrix-badge-hol">HOL</span>
          <div class="matrix-cell-empty-line">-</div>
        </td>
      `;
    } else {
      return `
        <td class="matrix-cell" style="background: #fff5f5;" title="${dStr}: Absent (No Punch)">
          <span class="matrix-badge matrix-badge-a">A</span>
          <div class="matrix-cell-empty-line">-</div>
        </td>
      `;
    }
  }).join('');

  return legendHtml + `
    <tr class="matrix-row-emp-std">
      <td class="matrix-col-idx text-muted font-mono" data-col="col-idx">${i + 1}</td>
      <td class="matrix-col-uid font-mono" data-col="col-uid">${emp.user_id}</td>
      <td class="matrix-col-name" data-col="col-emp" title="${escapeHtml(emp.employee_name || 'Unassigned')}">
        ${escapeHtml(emp.employee_name || 'Unassigned')}
      </td>
      <td class="matrix-col-dept" data-col="col-dept" style="white-space: nowrap; font-size: 0.73rem;">${escapeHtml(emp.department || 'General')}</td>
      <td class="matrix-col-shift" data-col="col-shift" style="white-space: nowrap; font-size: 0.73rem;">${escapeHtml(emp.shift_name || 'General')}</td>
      ${dayCellsHtml}
      <td class="matrix-tot-td matrix-tot-workdays" data-col="col-totals">${tot.scheduledWorkDays || 0}</td>
      <td class="matrix-tot-td matrix-tot-pres" data-col="col-totals" style="color: #15803d;">${tot.daysPresent || 0}</td>
      <td class="matrix-tot-td matrix-tot-abs" data-col="col-totals" style="color: ${tot.daysAbsent > 0 ? '#b91c1c' : 'var(--text-muted)'};">${tot.daysAbsent || 0}</td>
      <td class="matrix-tot-td matrix-tot-hd" data-col="col-totals">${tot.halfDays || 0}</td>
      <td class="matrix-tot-td matrix-tot-grace" data-col="col-totals">${tot.graceUsed || 0}</td>
      <td class="matrix-tot-td matrix-tot-sl" data-col="col-totals">${tot.shortLeaveUsed || 0}</td>
      <td class="matrix-tot-td matrix-tot-worked" data-col="col-totals" style="color: #1d4ed8; font-weight: 800;">${tot.totalWorkedFormatted || '0h 0m'}</td>
      <td class="matrix-tot-td matrix-tot-ot" data-col="col-totals" style="color: ${tot.totalOtHours > 0 ? '#7e22ce' : 'var(--text-muted)'}; font-weight: 800;">
        ${tot.totalOtHours > 0 ? `+${tot.totalOtHours}H` : '0H'}
      </td>
      <td class="matrix-tot-td matrix-tot-att" data-col="col-totals" style="color: #0284c7; font-weight: 800;">${tot.attendance_pct || '0%'}</td>
    </tr>
  `;
}

function renderMatrixBatch(startIndex, count) {
  if (!window.matrixRenderState) return;
  const { records, dateList, layout } = window.matrixRenderState;
  const tbody = document.getElementById('reportMatrixBody');
  if (!tbody) return;

  const slice = records.slice(startIndex, startIndex + count);
  if (slice.length === 0) return;

  const html = slice.map((rec, idx) => {
    const globalIdx = startIndex + idx;
    if (layout === 'proposed') {
      return renderMatrixProposedEmployeeRows(rec, globalIdx, dateList);
    } else {
      return renderMatrixStandardEmployeeRow(rec, globalIdx, dateList);
    }
  }).join('');

  tbody.insertAdjacentHTML('beforeend', html);
  window.matrixRenderState.renderedCount = startIndex + slice.length;

  applyReportColumnStyles();

  const sentinel = document.getElementById('matrixScrollSentinel');
  if (sentinel) {
    if (window.matrixRenderState.renderedCount >= records.length) {
      sentinel.style.display = 'none';
    } else {
      sentinel.style.display = 'block';
    }
  }
}

function appendNextMatrixChunk() {
  if (!window.matrixRenderState || window.matrixRenderState.loading) return;
  const { renderedCount, records } = window.matrixRenderState;
  if (renderedCount >= records.length) return;

  window.matrixRenderState.loading = true;
  requestAnimationFrame(() => {
    if (window.matrixRenderState) {
      renderMatrixBatch(window.matrixRenderState.renderedCount, MATRIX_CHUNK_SIZE);
      window.matrixRenderState.loading = false;
    }
  });
}

function renderAllRemainingMatrixRows() {
  if (!window.matrixRenderState) return;
  const { renderedCount, records } = window.matrixRenderState;
  if (renderedCount < records.length) {
    renderMatrixBatch(renderedCount, records.length - renderedCount);
  }
  const sentinel = document.getElementById('matrixScrollSentinel');
  if (sentinel) sentinel.style.display = 'none';
}
window.renderAllRemainingMatrixRows = renderAllRemainingMatrixRows;

function setupMatrixInfiniteScroll() {
  const sentinel = document.getElementById('matrixScrollSentinel');
  const scrollWrap = document.getElementById('reportMatrixWrap');
  if (!sentinel || !scrollWrap) return;

  if (matrixInfiniteObserver) {
    matrixInfiniteObserver.disconnect();
    matrixInfiniteObserver = null;
  }
  if (matrixScrollHandler) {
    scrollWrap.removeEventListener('scroll', matrixScrollHandler);
    matrixScrollHandler = null;
  }

  if ('IntersectionObserver' in window) {
    matrixInfiniteObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          appendNextMatrixChunk();
        }
      });
    }, { root: scrollWrap, rootMargin: '300px 0px', threshold: 0.01 });
    matrixInfiniteObserver.observe(sentinel);
  }

  matrixScrollHandler = () => {
    if (scrollWrap.scrollHeight - scrollWrap.scrollTop - scrollWrap.clientHeight < 400) {
      appendNextMatrixChunk();
    }
  };
  scrollWrap.addEventListener('scroll', matrixScrollHandler, { passive: true });
}

function renderMonthlyMatrixTable(data) {
  window.lastMatrixReportData = data;
  const thead = document.getElementById('reportMatrixHead');
  const tbody = document.getElementById('reportMatrixBody');
  if (!thead || !tbody) return;

  const dateList = data.dateList || [];
  const records = data.records || [];
  const layout = getMatrixLayout();

  // Sync switcher buttons
  const btnStd = document.getElementById('btnMatrixLayoutStandard');
  const btnProp = document.getElementById('btnMatrixLayoutProposed');
  if (btnStd && btnProp) {
    if (layout === 'proposed') {
      btnStd.className = 'btn btn-sm btn-outline';
      btnStd.style.background = 'transparent';
      btnStd.style.color = '#475569';
      btnProp.className = 'btn btn-sm btn-primary';
      btnProp.style.background = '#1d4ed8';
      btnProp.style.color = '#ffffff';
    } else {
      btnStd.className = 'btn btn-sm btn-primary';
      btnStd.style.background = '#1d4ed8';
      btnStd.style.color = '#ffffff';
      btnProp.className = 'btn btn-sm btn-outline';
      btnProp.style.background = 'transparent';
      btnProp.style.color = '#475569';
    }
  }

  const table = document.getElementById('reportMatrixTable');
  if (table) {
    table.classList.toggle('matrix-layout-proposed', layout === 'proposed');
  }

  const countBadge = document.getElementById('matrixStaffCountBadge');
  if (countBadge) {
    const grpBadge = (state.report?.group && state.report.group !== 'all')
      ? (state.report.group === 'unassigned' ? ' (Unassigned)' : ` (🏷️ ${state.report.group})`)
      : '';
    countBadge.textContent = `${records.length} Active Staff${grpBadge}`;
  }

  if (records.length === 0) {
    thead.innerHTML = '';
    tbody.innerHTML = `<tr><td colspan="45" class="text-center py-4 text-muted">No attendance records found for this period.</td></tr>`;
    const sentinel = document.getElementById('matrixScrollSentinel');
    if (sentinel) sentinel.style.display = 'none';
    applyReportColumnStyles();
    renderReportColumnSelector();
    return;
  }

  // Build Day Column Headers
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const isMultiMonthMatrix = new Set(dateList.map(d => String(d).slice(0, 7))).size > 1;
  const dayHeadersHtml = dateList.map(dStr => {
    const dObj = new Date(dStr + 'T00:00:00');
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dName = dayNames[dObj.getDay()] || '';
    const isWeekend = (dObj.getDay() === 0 || dObj.getDay() === 6);
    const dayNum = dStr.slice(8);
    const mIdx = parseInt(dStr.slice(5, 7), 10) - 1;
    const monthTagHtml = isMultiMonthMatrix
      ? `<span class="matrix-day-month-tag">${shortMonths[mIdx] || dStr.slice(5, 7)}</span>`
      : '';

    return `
      <th class="matrix-day-th ${isWeekend ? 'matrix-day-weekend-th' : ''}" title="${dStr} (${dName})">
        ${monthTagHtml}
        <span class="matrix-day-num">${dayNum}</span>
        <span class="matrix-day-name">${dName}</span>
      </th>
    `;
  }).join('');

  if (layout === 'proposed') {
    thead.innerHTML = `<tr>${dayHeadersHtml}</tr>`;
  } else {
    thead.innerHTML = `
      <tr>
        <th class="matrix-col-idx" data-col="col-idx">#</th>
        <th class="matrix-col-uid" data-col="col-uid">User ID</th>
        <th class="matrix-col-name" data-col="col-emp">Employee Name</th>
        <th class="matrix-col-dept" data-col="col-dept" style="min-width: 90px; text-align: left;">Department</th>
        <th class="matrix-col-shift" data-col="col-shift" style="min-width: 100px; text-align: left;">Shift</th>
        ${dayHeadersHtml}
        <th class="matrix-tot-th matrix-tot-workdays" data-col="col-totals" title="Scheduled Work Days">Work</th>
        <th class="matrix-tot-th matrix-tot-pres" data-col="col-totals" style="color: #15803d;" title="Days Present">Pres</th>
        <th class="matrix-tot-th matrix-tot-abs" data-col="col-totals" style="color: #b91c1c;" title="Days Absent">Abs</th>
        <th class="matrix-tot-th matrix-tot-hd" data-col="col-totals" style="color: #c2410c;" title="Half Days">HD</th>
        <th class="matrix-tot-th matrix-tot-grace" data-col="col-totals" style="color: #a16207;" title="LT - Morning Grace Days Used">Grace</th>
        <th class="matrix-tot-th matrix-tot-sl" data-col="col-totals" style="color: #0369a1;" title="SL - Short Leaves Used">SL</th>
        <th class="matrix-tot-th matrix-tot-worked" data-col="col-totals" style="color: #1d4ed8; min-width: 72px;" title="Total Worked Hours">Worked</th>
        <th class="matrix-tot-th matrix-tot-ot" data-col="col-totals" style="color: #7e22ce; min-width: 48px;" title="Total Overtime Hours">OT</th>
        <th class="matrix-tot-th matrix-tot-att" data-col="col-totals" style="color: #0284c7; min-width: 48px;" title="Attendance Percentage">Att %</th>
      </tr>
    `;
  }

  tbody.innerHTML = '';
  window.matrixRenderState = {
    records,
    dateList,
    layout,
    renderedCount: 0,
    loading: false
  };

  // Render initial batch (25 employees)
  renderMatrixBatch(0, MATRIX_CHUNK_SIZE);
  setupMatrixInfiniteScroll();
  renderReportColumnSelector();
}

// ==========================================
// Report Table Column Selector Registry & State
// ==========================================

// Column definitions are defined at top level of file

function getCurrentReportViewMode() {
  if (state.report.type === 'duty_leave') return 'duty_leave';
  if (state.report.scope === 'monthly_matrix') return 'monthly_matrix';
  if (state.report.scope === 'single') return 'timesheet';
  if (state.report.type === 'daily_leaves') return 'daily_leaves';
  if (state.report.type === 'daily') return 'daily';
  if (state.report.type === 'weekly') return 'weekly_all';
  if (state.report.type === 'monthly' || state.report.type === 'multi_month') return 'monthly_all';
  return 'daily';
}

function loadSavedReportColumns() {
  try {
    const raw = localStorage.getItem('speedface_report_columns');
    if (raw) {
      state.report.columns = JSON.parse(raw);
      return;
    }
  } catch (e) {
    console.warn('Could not load saved report columns:', e);
  }
  state.report.columns = {};
}

function saveReportColumns() {
  try {
    localStorage.setItem('speedface_report_columns', JSON.stringify(state.report.columns || {}));
  } catch (e) {
    console.warn('Could not save report columns:', e);
  }
}

function applyReportColumnStyles() {
  const viewMode = getCurrentReportViewMode();
  const colDefs = REPORT_COLUMNS_DEF[viewMode] || [];
  const colStates = state.report.columns?.[viewMode] || {};

  let hiddenCss = '';
  let visibleCount = 0;

  colDefs.forEach(col => {
    const isVisible = colStates[col.key] !== false;
    if (isVisible) {
      visibleCount++;
    } else {
      hiddenCss += `
        #reportTable th[data-col="${col.key}"],
        #reportTable td[data-col="${col.key}"],
        #reportMatrixTable th[data-col="${col.key}"],
        #reportMatrixTable td[data-col="${col.key}"],
        #reportMatrixTable [data-col="${col.key}"],
        #multiMonthPrintView .mm-print-table th[data-col="${col.key}"],
        #multiMonthPrintView .mm-print-table td[data-col="${col.key}"],
        #multiMonthPrintView .mm-print-table [data-col="${col.key}"] {
          display: none !important;
        }
      `;
    }
  });

  // For monthly_matrix: dynamically adjust sticky column left offsets and borders
  if (viewMode === 'monthly_matrix') {
    const isIdxVis = colStates['col-idx'] !== false;
    const isUidVis = colStates['col-uid'] !== false;
    const isEmpVis = colStates['col-emp'] !== false;

    // Adjust left offset for User ID if # is hidden
    if (!isIdxVis) {
      hiddenCss += `
        #reportMatrixTable .matrix-col-uid {
          left: 0px !important;
        }
      `;
    }

    // Adjust left offset for Employee Name based on visible preceding sticky columns
    let nameLeft = 0;
    if (isIdxVis) nameLeft += 38;
    if (isUidVis) nameLeft += 70;
    hiddenCss += `
      #reportMatrixTable .matrix-col-name {
        left: ${nameLeft}px !important;
      }
    `;

    // Ensure border-right separator on the rightmost sticky column
    if (!isEmpVis) {
      if (isUidVis) {
        hiddenCss += `
          #reportMatrixTable .matrix-col-uid {
            border-right: 2px solid #94a3b8 !important;
          }
        `;
      } else if (isIdxVis) {
        hiddenCss += `
          #reportMatrixTable .matrix-col-idx {
            border-right: 2px solid #94a3b8 !important;
          }
        `;
      }
    }

    // Keep per-row legend colspan aligned with visible columns in Standard 1-Row layout
    if (window.matrixRenderState && window.matrixRenderState.layout !== 'proposed') {
      const visibleSpan = getVisibleMatrixStandardColSpan(window.matrixRenderState.dateList);
      document.querySelectorAll('#reportMatrixBody .matrix-cell-legend').forEach(td => {
        td.setAttribute('colspan', String(visibleSpan));
      });
    }
  }

  let styleEl = document.getElementById('dynamicReportColumnsStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicReportColumnsStyle';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = hiddenCss;

  // Update badges on buttons (both report header button and matrix toolbar button)
  const badge1 = document.getElementById('reportColumnsBadge');
  const badge2 = document.getElementById('matrixColumnsBadge');
  [badge1, badge2].forEach(badge => {
    if (!badge) return;
    if (visibleCount === colDefs.length) {
      badge.textContent = 'All';
      badge.style.background = '#e2e8f0';
      badge.style.color = '#1e293b';
    } else {
      badge.textContent = `${visibleCount}/${colDefs.length}`;
      badge.style.background = '#dbeafe';
      badge.style.color = '#0369a1';
    }
  });

  // Update subtitle
  const subEl = document.getElementById('reportColumnsSubtitle');
  if (subEl) {
    let modeName = 'Daily Report';
    if (viewMode === 'duty_leave') modeName = 'Duty Leave & Attendance';
    else if (viewMode === 'daily_leaves') modeName = 'Daily Status & Leaves';
    else if (viewMode === 'weekly_all') modeName = 'Weekly Summary';
    else if (viewMode === 'monthly_all') modeName = 'Monthly Payroll Summary';
    else if (viewMode === 'timesheet') modeName = 'Employee Timesheet';
    else if (viewMode === 'monthly_matrix') modeName = 'All Days Matrix';
    subEl.textContent = `${modeName} (${visibleCount}/${colDefs.length} active)`;
  }
}

function renderReportColumnSelector() {
  const listEl = document.getElementById('reportColumnsList');
  if (!listEl) return;
  const viewMode = getCurrentReportViewMode();
  const colDefs = REPORT_COLUMNS_DEF[viewMode] || [];
  const colStates = state.report.columns?.[viewMode] || {};

  listEl.innerHTML = colDefs.map(col => {
    const checked = colStates[col.key] !== false;
    return `
      <label style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.82rem; color: #1e293b; padding: 4px 6px; border-radius: 4px; cursor: pointer; user-select: none; transition: background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='transparent'">
        <span style="display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" class="report-col-chk" data-col-key="${col.key}" ${checked ? 'checked' : ''} style="cursor: pointer; width: 14px; height: 14px;">
          <span style="${checked ? 'font-weight: 600; color: #1e293b;' : 'color: #64748b;'}">${escapeHtml(col.label)}</span>
        </span>
      </label>
    `;
  }).join('');

  listEl.querySelectorAll('.report-col-chk').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const key = e.target.dataset.colKey;
      if (!state.report.columns) state.report.columns = {};
      if (!state.report.columns[viewMode]) state.report.columns[viewMode] = {};
      state.report.columns[viewMode][key] = e.target.checked;
      saveReportColumns();
      applyReportColumnStyles();
      const labelText = e.target.nextElementSibling || e.target.parentElement?.querySelector('span:last-child');
      if (labelText) {
        labelText.style.fontWeight = e.target.checked ? '600' : 'normal';
        labelText.style.color = e.target.checked ? '#1e293b' : '#64748b';
      }
    });
  });

  applyReportColumnStyles();
}

function toggleReportColumnsMenu(e) {
  if (e) {
    if (e.stopPropagation) e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }
  const menuCol = document.getElementById('reportColumnsMenu');
  if (!menuCol) return;

  // Dynamically re-parent menu if opened from another dropdown container
  const triggerBtn = e?.currentTarget || (e?.target ? e.target.closest('button') : null);
  if (triggerBtn && triggerBtn.parentElement && triggerBtn.parentElement.classList.contains('dropdown')) {
    if (menuCol.parentElement !== triggerBtn.parentElement) {
      triggerBtn.parentElement.appendChild(menuCol);
    }
  }

  const isOpen = menuCol.style.display === 'block';
  if (isOpen) {
    menuCol.style.display = 'none';
  } else {
    menuCol.style.display = 'block';
    renderReportColumnSelector();
  }
}
window.toggleReportColumnsMenu = toggleReportColumnsMenu;

function closeReportColumnsMenu() {
  const menuCol = document.getElementById('reportColumnsMenu');
  if (menuCol) menuCol.style.display = 'none';
}
window.closeReportColumnsMenu = closeReportColumnsMenu;

function selectAllReportColumns() {
  const viewMode = getCurrentReportViewMode();
  const colDefs = REPORT_COLUMNS_DEF[viewMode] || [];
  if (!state.report.columns) state.report.columns = {};
  if (!state.report.columns[viewMode]) state.report.columns[viewMode] = {};
  colDefs.forEach(c => state.report.columns[viewMode][c.key] = true);
  saveReportColumns();
  applyReportColumnStyles();
  renderReportColumnSelector();
}
window.selectAllReportColumns = selectAllReportColumns;
window.executeSelectAllReportColumns = selectAllReportColumns;

function resetReportColumns() {
  const viewMode = getCurrentReportViewMode();
  const colDefs = REPORT_COLUMNS_DEF[viewMode] || [];
  if (!state.report.columns) state.report.columns = {};
  if (!state.report.columns[viewMode]) state.report.columns[viewMode] = {};
  colDefs.forEach(c => state.report.columns[viewMode][c.key] = c.default !== false);
  saveReportColumns();
  applyReportColumnStyles();
  renderReportColumnSelector();
  showToast('Columns reset to default', 'info', 2000);
}
window.resetReportColumns = resetReportColumns;
window.executeResetReportColumns = resetReportColumns;

// Global window exposure for robust click handling
window.openPrintOptionsModal = openPrintOptionsModal;
window.closePrintOptionsModal = closePrintOptionsModal;
window.savePrintOptionsFromModal = savePrintOptionsFromModal;
window.resetPrintOptionsToDefaults = resetPrintOptionsToDefaults;
window.executePrintFromModal = executePrintFromModal;
window.triggerPrintDialog = triggerPrintDialog;
window.toggleReportColumnsMenu = toggleReportColumnsMenu;
window.closeReportColumnsMenu = closeReportColumnsMenu;
window.selectAllReportColumns = selectAllReportColumns;
window.resetReportColumns = resetReportColumns;

// ==========================================
// INDIVIDUAL ROW RENDERERS FOR PROGRESSIVE LOADING
// ==========================================
function renderDailyLeaveRow(r, i) {
  const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');
  const checkInPill = isAbsent
    ? `<span class="badge-absent" style="font-size:0.75rem;">🔴 Absent</span>`
    : (r.check_in_time && r.check_in_time !== '-')
      ? `<strong class="font-mono" style="font-size:0.86rem; color: #15803d;">${r.check_in_time}</strong>`
      : `<span class="text-muted">-</span>`;

  const checkOutPill = isAbsent
    ? `<span class="text-muted">-</span>`
    : (r.check_out_time && r.check_out_time !== '-')
      ? `<strong class="font-mono" style="font-size:0.86rem; color: #15803d;">${r.check_out_time}</strong>`
      : `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-size:0.72rem;">Pending</span>`;

  let leaveReqPill = '<span class="text-muted" style="color:#94a3b8;">&mdash;</span>';
  if (r.leave_type_name) {
    const icon = r.is_duty_leave ? '🏛️ ' : (r.is_compensatory_leave ? '⭐ ' : '📋 ');
    leaveReqPill = `<span class="badge-tag" style="background:${r.leave_type_color || '#3b82f6'}20; color:${r.leave_type_color || '#1d4ed8'}; border:1px solid ${r.leave_type_color || '#93c5fd'}; font-weight:700; font-size:0.75rem;">${icon}${escapeHtml(r.leave_type_name)}</span>`;
  }

  let leaveStatusPill = '<span class="text-muted" style="color:#94a3b8;">&mdash;</span>';
  if (r.leave_status === 'APPROVED') {
    leaveStatusPill = `<span class="badge-on-time" style="font-size:0.75rem; background:#dcfce7; color:#15803d; border:1px solid #bbf7d0;">🟢 Approved</span>`;
  } else if (r.leave_status === 'PENDING') {
    leaveStatusPill = `<span class="badge-late-in" style="font-size:0.75rem; background:#fef3c7; color:#b45309; border:1px solid #fde68a;">⏳ Pending</span>`;
  } else if (r.leave_status === 'REJECTED') {
    leaveStatusPill = `<span class="badge-absent" style="font-size:0.75rem; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca;">❌ Rejected</span>`;
  }

  let statusBadgeClass = isAbsent ? (r.leave_status ? 'badge-holiday' : 'badge-absent') : (r.daily_badge || 'badge-on-time');
  if (r.leave_status === 'APPROVED') {
    statusBadgeClass = (r.is_duty_leave || r.is_compensatory_leave) ? 'badge-worked-off' : 'badge-holiday';
  } else if (r.leave_status === 'PENDING') {
    statusBadgeClass = 'badge-late-in';
  }

  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-date" class="font-mono"><strong>${r.date}</strong></td>
      <td data-col="col-uid" class="font-mono"><strong>${r.user_id}</strong></td>
      <td data-col="col-emp"><strong>${escapeHtml(r.employee_name || 'Unassigned')}</strong></td>
      <td data-col="col-dept">${escapeHtml(r.department || 'General')}</td>
      <td data-col="col-shift">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-checkin">${checkInPill}</td>
      <td data-col="col-checkout">${checkOutPill}</td>
      <td data-col="col-worked" class="font-mono">${r.worked_formatted !== '-' ? `<strong>${r.worked_formatted}</strong>` : '-'}</td>
      <td data-col="col-ot">${r.ot_hours > 0 ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">+${r.ot_hours}H</span>` : '<span class="text-muted">0 H</span>'}</td>
      <td data-col="col-leave-req">${leaveReqPill}</td>
      <td data-col="col-leave-stat">${leaveStatusPill}</td>
      <td data-col="col-status">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="${statusBadgeClass}" style="width:fit-content; font-size:0.76rem;">${escapeHtml(r.daily_status || (isAbsent ? 'Absent' : 'Present'))}</span>
          ${r.remarks ? `<span class="text-muted" style="font-size:0.72rem; line-height:1.2;">${escapeHtml(r.remarks)}</span>` : ''}
        </div>
      </td>
    </tr>
  `;
}

function renderDailyStandardRow(r, i) {
  const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');
  const checkInPill = isAbsent
    ? `<span class="badge-absent">🔴 Absent (No Punch)</span>`
    : (r.check_in_time && r.check_in_time !== '-')
      ? `<div style="display:flex; flex-direction:column; gap:2px;">
           <span class="font-mono font-bold" style="color:var(--text-main); font-size:0.88rem;">${r.check_in_time}</span>
           <span class="${r.check_in_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.75rem;">${escapeHtml(r.check_in_label || 'On Time')}</span>
         </div>`
      : `<span class="text-muted">-</span>`;

  const checkOutPill = isAbsent
    ? `<span class="text-muted">-</span>`
    : (r.check_out_time && r.check_out_time !== '-')
      ? `<div style="display:flex; flex-direction:column; gap:2px;">
           <span class="font-mono font-bold" style="color:var(--text-main); font-size:0.88rem;">${r.check_out_time}</span>
           <span class="${r.check_out_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.75rem;">${escapeHtml(r.check_out_label || 'Full Day')}</span>
         </div>`
      : `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-size:0.75rem;">Pending / Missing</span>`;

  const dayBadgeClass = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');
  const statusBadgeClass = isAbsent ? (r.leave_status ? 'badge-holiday' : 'badge-absent') : (r.daily_badge || 'badge-on-time');

  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-date" class="font-mono"><strong>${r.date}</strong></td>
      <td data-col="col-day"><span class="${dayBadgeClass}">${escapeHtml(r.day_name || '')}</span></td>
      <td data-col="col-uid" class="font-mono"><strong>${r.user_id}</strong></td>
      <td data-col="col-emp"><strong>${escapeHtml(r.employee_name || 'Unassigned')}</strong></td>
      <td data-col="col-dept">${escapeHtml(r.department || 'General')}</td>
      <td data-col="col-shift">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-checkin">${checkInPill}</td>
      <td data-col="col-checkout">${checkOutPill}</td>
      <td data-col="col-worked" class="font-mono">${r.worked_formatted !== '-' ? `<strong>${r.worked_formatted}</strong>` : '-'}</td>
      <td data-col="col-ot">${r.ot_hours > 0 ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">⚡ +${r.ot_hours}H OT</span>` : '<span class="text-muted">0 H</span>'}</td>
      <td data-col="col-status">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="${statusBadgeClass}" style="width:fit-content; font-size:0.76rem;">${escapeHtml(r.daily_status || (isAbsent ? 'Absent' : 'Present'))}</span>
          ${r.remarks && r.remarks !== r.daily_status ? `<span class="text-muted" style="font-size:0.72rem; line-height:1.2;">${escapeHtml(r.remarks)}</span>` : ''}
        </div>
      </td>
    </tr>
  `;
}

function renderWeeklySingleRow(r, i) {
  const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');
  const checkInPill = isAbsent
    ? `<span class="badge-absent">🔴 Absent (No Punch)</span>`
    : (r.check_in_time && r.check_in_time !== '-')
      ? `<strong>${r.check_in_time}</strong> <span class="${r.check_in_badge || 'badge-on-time'}" style="font-size:0.75rem;">${escapeHtml(r.check_in_label || 'In')}</span>`
      : `<span class="text-muted">-</span>`;

  const checkOutPill = isAbsent
    ? `<span class="text-muted">-</span>`
    : (r.check_out_time && r.check_out_time !== '-')
      ? `<strong>${r.check_out_time}</strong> <span class="${r.check_out_badge || 'badge-on-time'}" style="font-size:0.75rem;">${escapeHtml(r.check_out_label || 'Out')}</span>`
      : `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-size:0.75rem;">Pending / Missing</span>`;

  const dayBadgeClass = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');
  const statusBadgeClass = isAbsent ? (r.leave_status ? 'badge-holiday' : 'badge-absent') : (r.daily_badge || 'badge-on-time');

  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-date" class="font-mono"><strong>${r.date}</strong></td>
      <td data-col="col-day"><span class="${dayBadgeClass}">${escapeHtml(r.day_name || '')}</span></td>
      <td data-col="col-shift">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-checkin">${checkInPill}</td>
      <td data-col="col-checkout">${checkOutPill}</td>
      <td data-col="col-punches" class="font-mono text-center">${r.punch_count || 0}</td>
      <td data-col="col-worked" class="font-mono">${r.worked_formatted !== '-' ? `<strong>${r.worked_formatted}</strong>` : '-'}</td>
      <td data-col="col-ot">${r.ot_hours > 0 ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">⚡ +${r.ot_hours}H OT</span>` : '<span class="text-muted">0 H</span>'}</td>
      <td data-col="col-status">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="${statusBadgeClass}" style="width:fit-content; font-size:0.76rem;">${escapeHtml(r.daily_status || (isAbsent ? 'Absent' : 'Present'))}</span>
          ${r.remarks && r.remarks !== r.daily_status ? `<span class="text-muted" style="font-size:0.72rem; line-height:1.2;">${escapeHtml(r.remarks)}</span>` : ''}
        </div>
      </td>
    </tr>
  `;
}

function renderWeeklyAllUsersRow(r, i) {
  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-uid" class="font-mono"><strong>${r.user_id}</strong></td>
      <td data-col="col-emp"><strong>${escapeHtml(r.employee_name || 'Unassigned')}</strong></td>
      <td data-col="col-dept">${escapeHtml(r.department || 'General')}</td>
      <td data-col="col-shift">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-sched" class="font-mono text-center">${r.scheduled_days}</td>
      <td data-col="col-present" class="font-mono text-center" style="color: #16a34a; font-weight: 700;">${r.days_present}</td>
      <td data-col="col-absent" class="font-mono text-center" style="color: ${r.days_absent > 0 ? '#dc2626' : 'var(--text-muted)'}; font-weight: 700;">${r.days_absent}</td>
      <td data-col="col-half" class="font-mono text-center">${r.half_days}</td>
      <td data-col="col-late" class="font-mono text-center">${r.late_or_grace}</td>
      <td data-col="col-worked" class="font-mono"><strong>${r.total_worked_formatted}</strong></td>
      <td data-col="col-ot">${r.total_ot_hours > 0 ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">⚡ +${r.total_ot_hours}H OT</span>` : '<span class="text-muted">0 H</span>'}</td>
      <td data-col="col-rate"><span class="badge-tag" style="background:#e0f2fe;color:#0369a1;font-weight:700;">${r.attendance_pct}</span></td>
    </tr>
  `;
}

function renderMonthlySingleRow(r, i) {
  return renderWeeklySingleRow(r, i);
}

function renderMonthlyAllUsersRow(r, i) {
  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-uid" class="font-mono"><strong>${r.user_id}</strong></td>
      <td data-col="col-emp"><strong>${escapeHtml(r.employee_name || 'Unassigned')}</strong></td>
      <td data-col="col-dept">${escapeHtml(r.department || 'General')}</td>
      <td data-col="col-shift">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-workdays" class="font-mono text-center">${r.month_working_days}</td>
      <td data-col="col-present" class="font-mono text-center" style="color: #16a34a; font-weight: 700;">${r.days_present}</td>
      <td data-col="col-absent" class="font-mono text-center" style="color: ${r.days_absent > 0 ? '#dc2626' : 'var(--text-muted)'}; font-weight: 700;">${r.days_absent}</td>
      <td data-col="col-half" class="font-mono text-center">${r.half_days}</td>
      <td data-col="col-grace" class="font-mono text-center">${r.grace_used}</td>
      <td data-col="col-shortleave" class="font-mono text-center">${r.short_leave_used}</td>
      <td data-col="col-worked" class="font-mono"><strong>${r.total_worked_formatted}</strong></td>
      <td data-col="col-ot">${r.total_ot_hours > 0 ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;">⚡ +${r.total_ot_hours}H OT</span>` : '<span class="text-muted">0 H</span>'}</td>
      <td data-col="col-rate"><span class="badge-tag" style="background:#e0f2fe;color:#0369a1;font-weight:700;">${r.attendance_pct}</span></td>
    </tr>
  `;
}

function renderDutyLeaveReportRow(r, i) {
  const dayBadgeClass = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');
  const hasPunch = Number(r.punch_count || 0) > 0;

  const checkInPill = !hasPunch
    ? `<span class="badge-tag" style="background:#f5f3ff; color:#6d28d9; border:1px solid #ddd6fe; font-size:0.74rem; font-weight:600;">🏛️ Off-Site (No Punch)</span>`
    : (r.check_in_time && r.check_in_time !== '-')
      ? `<div style="display:flex; flex-direction:column; gap:2px;">
           <strong class="font-mono" style="font-size:0.86rem; color:#15803d;">${escapeHtml(r.check_in_time)}</strong>
           <span class="${r.check_in_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.72rem;">${escapeHtml(r.check_in_label || 'In')}</span>
         </div>`
      : `<span class="text-muted">-</span>`;

  const checkOutPill = !hasPunch
    ? `<span class="text-muted">&mdash;</span>`
    : (r.check_out_time && r.check_out_time !== '-')
      ? `<div style="display:flex; flex-direction:column; gap:2px;">
           <strong class="font-mono" style="font-size:0.86rem; color:#15803d;">${escapeHtml(r.check_out_time)}</strong>
           <span class="${r.check_out_badge || 'badge-on-time'}" style="width:fit-content; font-size:0.72rem;">${escapeHtml(r.check_out_label || 'Out')}</span>
         </div>`
      : `<span class="badge-tag" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:0.73rem;">Single Punch</span>`;

  let statusPill = `<span class="badge-tag" style="font-size:0.74rem;">${escapeHtml(r.leave_status || '-')}</span>`;
  if (r.leave_status === 'APPROVED') {
    statusPill = `<span class="badge-on-time" style="font-size:0.75rem; background:#dcfce7; color:#15803d; border:1px solid #bbf7d0;">🟢 Approved</span>`;
  } else if (r.leave_status === 'AWAITING_CONFIRMATION') {
    statusPill = `<span class="badge-tag" style="font-size:0.75rem; background:#ede9fe; color:#6d28d9; border:1px solid #c4b5fd; font-weight:700;">🟣 Stage 2 Pending</span>`;
  } else if (r.leave_status === 'PENDING') {
    statusPill = `<span class="badge-late-in" style="font-size:0.75rem; background:#fef3c7; color:#b45309; border:1px solid #fde68a;">⏳ Pending</span>`;
  } else if (r.leave_status === 'REJECTED') {
    statusPill = `<span class="badge-absent" style="font-size:0.75rem; background:#fee2e2; color:#b91c1c; border:1px solid #fecaca;">❌ Rejected</span>`;
  }

  let reconStyle = 'background:#eef2ff; color:#4338ca; border:1px solid #c7d2fe;';
  if (r.reconciliation_code === 'ONSITE_FULL_AND_DUTY') {
    reconStyle = 'background:#dcfce7; color:#15803d; border:1px solid #bbf7d0;';
  } else if (r.reconciliation_code === 'ONSITE_PARTIAL_AND_DUTY') {
    reconStyle = 'background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd;';
  } else if (r.reconciliation_code === 'PENDING_WITH_PUNCH' || r.reconciliation_code === 'PENDING_NO_PUNCH') {
    reconStyle = 'background:#fef3c7; color:#b45309; border:1px solid #fde68a;';
  }

  const isMultiDayReq = r.request_start_date && r.request_end_date && r.request_start_date !== r.request_end_date;
  const rangeHint = isMultiDayReq
    ? `<span class="text-muted" style="font-size:0.71rem;">Span: ${escapeHtml(r.request_start_date)} &rarr; ${escapeHtml(r.request_end_date)} (${r.request_total_days}d)</span>`
    : '';

  const coverHint = r.work_cover_user_name
    ? `<span style="font-size:0.73rem; color:#0369a1; font-weight:600;">🤝 Cover: ${escapeHtml(r.work_cover_user_name)}${r.work_cover_user_id ? ` (#${escapeHtml(String(r.work_cover_user_id))})` : ''}</span>`
    : '';

  return `
    <tr>
      <td data-col="col-idx" class="text-muted font-mono">${i + 1}</td>
      <td data-col="col-date">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <strong class="font-mono">${escapeHtml(r.date)}</strong>
          <span class="${dayBadgeClass}" style="width:fit-content; font-size:0.7rem;">${escapeHtml(r.day_name || '')}</span>
        </div>
      </td>
      <td data-col="col-uid" class="font-mono"><strong>${escapeHtml(r.user_id)}</strong></td>
      <td data-col="col-emp"><strong>${escapeHtml(r.employee_name || 'Unassigned')}</strong></td>
      <td data-col="col-dept">${escapeHtml(r.department || 'General')}</td>
      <td data-col="col-duty-type">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span class="badge-tag" style="background:${r.leave_type_color || '#6366f1'}18; color:${r.leave_type_color || '#4f46e5'}; border:1px solid ${r.leave_type_color || '#a5b4fc'}; font-weight:700; font-size:0.75rem; width:fit-content;">
            🏛️ ${escapeHtml(r.leave_type_name || 'Duty Leave')} &bull; ${escapeHtml(r.duty_duration_label || 'Full Day')}
          </span>
          ${rangeHint}
        </div>
      </td>
      <td data-col="col-reason" style="max-width: 240px; white-space: normal;">
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span style="font-size:0.81rem; color:var(--text-main); line-height:1.3;">${r.reason ? escapeHtml(r.reason) : '<span class="text-muted">&mdash;</span>'}</span>
          ${coverHint}
        </div>
      </td>
      <td data-col="col-leave-stat">
        <div style="display:flex; flex-direction:column; gap:2px;">
          ${statusPill}
          ${r.approver_summary ? `<span class="text-muted" style="font-size:0.7rem;">${escapeHtml(r.approver_summary)}</span>` : ''}
        </div>
      </td>
      <td data-col="col-shift" style="font-size:0.8rem;">${escapeHtml(r.shift_name || 'General')}</td>
      <td data-col="col-checkin">${checkInPill}</td>
      <td data-col="col-checkout">${checkOutPill}</td>
      <td data-col="col-punches" class="font-mono text-center"><strong>${r.punch_count || 0}</strong></td>
      <td data-col="col-worked" class="font-mono">
        ${r.worked_formatted && r.worked_formatted !== '-' ? `<strong>${escapeHtml(r.worked_formatted)}</strong>` : '<span class="text-muted">-</span>'}
        ${r.ot_hours > 0 ? `<div style="margin-top:2px;"><span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;font-size:0.7rem;">+${r.ot_hours}H OT</span></div>` : ''}
      </td>
      <td data-col="col-status">
        <span class="badge-tag" style="${reconStyle} font-weight:700; font-size:0.75rem; white-space:normal; display:inline-block; line-height:1.25;">
          ${escapeHtml(r.reconciliation_status || '-')}
        </span>
      </td>
    </tr>
  `;
}

function initProgressiveTableRender(tbody, sentinel, rowRenderer) {
  const rows = state.report.activeRows || [];
  if (rows.length === 0) {
    const emptyMsg = state.report.type === 'duty_leave'
      ? 'No Duty Leave requests found for the selected period and filters.'
      : 'No attendance records found for this period.';
    tbody.innerHTML = `<tr><td colspan="15" class="text-center py-4 text-muted">${emptyMsg}</td></tr>`;
    if (sentinel) sentinel.style.display = 'none';
    applyReportColumnStyles();
    renderReportColumnSelector();
    return;
  }

  state.report.renderedCount = 0;
  state.report.rowRenderer = rowRenderer;
  tbody.innerHTML = '';

  const CHUNK_SIZE = 40;
  const initialChunk = rows.slice(0, CHUNK_SIZE);
  tbody.innerHTML = initialChunk.map((r, i) => rowRenderer(r, i)).join('');
  state.report.renderedCount = initialChunk.length;

  if (sentinel) {
    if (state.report.renderedCount < rows.length) {
      sentinel.style.display = 'flex';
      sentinel.innerHTML = `<span class="spinner-sm" style="display:inline-block;width:12px;height:12px;border:2px solid #cbd5e1;border-top-color:#2563eb;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;"></span> Showing <strong>${state.report.renderedCount}</strong> of ${rows.length} rows (Scroll for more)`;
    } else {
      sentinel.style.display = 'none';
    }
  }

  applyReportColumnStyles();
  renderReportColumnSelector();
  setupTableInfiniteScroll(tbody, sentinel);
}

function setupTableInfiniteScroll(tbody, sentinel) {
  const tableWrap = document.getElementById('reportTableWrap');
  if (!tableWrap) return;

  const loadNextChunk = () => {
    const rows = state.report.activeRows || [];
    if (state.report.renderedCount >= rows.length || state.report.isRendering) return;
    state.report.isRendering = true;

    requestAnimationFrame(() => {
      const CHUNK_SIZE = 40;
      const nextBatch = rows.slice(state.report.renderedCount, state.report.renderedCount + CHUNK_SIZE);
      if (nextBatch.length > 0 && state.report.rowRenderer) {
        const frag = document.createElement('tbody');
        frag.innerHTML = nextBatch.map((r, i) => state.report.rowRenderer(r, state.report.renderedCount + i)).join('');
        while (frag.firstChild) {
          tbody.appendChild(frag.firstChild);
        }
        state.report.renderedCount += nextBatch.length;
        applyReportColumnStyles();
      }

      if (sentinel) {
        if (state.report.renderedCount < rows.length) {
          sentinel.style.display = 'flex';
          sentinel.innerHTML = `<span class="spinner-sm" style="display:inline-block;width:12px;height:12px;border:2px solid #cbd5e1;border-top-color:#2563eb;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;"></span> Showing <strong>${state.report.renderedCount}</strong> of ${rows.length} rows (Scroll for more)`;
        } else {
          sentinel.style.display = 'flex';
          sentinel.innerHTML = `<span style="color:#16a34a;font-weight:700;">✓ All ${rows.length} records loaded</span>`;
          setTimeout(() => { if (sentinel) sentinel.style.display = 'none'; }, 2500);
        }
      }
      state.report.isRendering = false;
    });
  };

  tableWrap.onscroll = () => {
    if (tableWrap.scrollTop + tableWrap.clientHeight >= tableWrap.scrollHeight - 160) {
      loadNextChunk();
    }
  };

  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.onscroll = () => {
      if (mainContent.scrollTop + mainContent.clientHeight >= mainContent.scrollHeight - 200) {
        loadNextChunk();
      }
    };
  }

  if (window.IntersectionObserver && sentinel) {
    if (state.report.tableObserver) state.report.tableObserver.disconnect();
    state.report.tableObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        loadNextChunk();
      }
    }, { rootMargin: '350px' });
    state.report.tableObserver.observe(sentinel);
  }
}

function renderReportTable(data) {
  const thead = document.getElementById('reportTableHead');
  const tbody = document.getElementById('reportTableBody');
  const sentinel = document.getElementById('reportTableScrollSentinel');
  if (!thead || !tbody) return;

  if (state.report.scope === 'monthly_matrix' || data.scope === 'monthly_matrix') {
    renderMonthlyMatrixTable(data);
    return;
  }

  if (state.report.scope === 'monthly_book' || data.scope === 'monthly_book') {
    renderMonthlyBookReport(data);
    return;
  }

  if (state.report.type === 'duty_leave') {
    thead.innerHTML = `
      <tr>
        <th data-col="col-idx">#</th>
        <th data-col="col-date">Duty Date</th>
        <th data-col="col-uid">User ID</th>
        <th data-col="col-emp">Employee Name</th>
        <th data-col="col-dept">Department</th>
        <th data-col="col-duty-type">Duty Type &amp; Duration</th>
        <th data-col="col-reason">Duty Purpose &amp; Cover</th>
        <th data-col="col-leave-stat">Approval Status</th>
        <th data-col="col-shift">Shift</th>
        <th data-col="col-checkin">Check-In (Biometric)</th>
        <th data-col="col-checkout">Check-Out (Biometric)</th>
        <th data-col="col-punches">Punches</th>
        <th data-col="col-worked">Worked Time</th>
        <th data-col="col-status">Attendance &amp; Duty Remarks</th>
      </tr>
    `;
    state.report.activeRows = data.records || [];
    initProgressiveTableRender(tbody, sentinel, renderDutyLeaveReportRow);
  } else if (state.report.type === 'daily_leaves') {
    thead.innerHTML = `
      <tr>
        <th data-col="col-idx">#</th>
        <th data-col="col-date">Date</th>
        <th data-col="col-uid">User ID</th>
        <th data-col="col-emp">Employee Name</th>
        <th data-col="col-dept">Department</th>
        <th data-col="col-shift">Shift</th>
        <th data-col="col-checkin">Check-In</th>
        <th data-col="col-checkout">Check-Out</th>
        <th data-col="col-worked">Worked Time</th>
        <th data-col="col-ot">OT</th>
        <th data-col="col-leave-req">Leave Requested</th>
        <th data-col="col-leave-stat">Leave Status</th>
        <th data-col="col-status">Daily Status / Remarks</th>
      </tr>
    `;
    state.report.activeRows = data.records || [];
    initProgressiveTableRender(tbody, sentinel, renderDailyLeaveRow);
  } else if (state.report.type === 'daily') {
    thead.innerHTML = `
      <tr>
        <th data-col="col-idx">#</th>
        <th data-col="col-date">Date</th>
        <th data-col="col-day">Day</th>
        <th data-col="col-uid">User ID</th>
        <th data-col="col-emp">Employee Name</th>
        <th data-col="col-dept">Department</th>
        <th data-col="col-shift">Shift</th>
        <th data-col="col-checkin">Check-In (First Punch)</th>
        <th data-col="col-checkout">Check-Out (Last Punch)</th>
        <th data-col="col-worked">Worked Time</th>
        <th data-col="col-ot">OT (Hours)</th>
        <th data-col="col-status">Daily Status / Remarks</th>
      </tr>
    `;
    state.report.activeRows = data.records || [];
    initProgressiveTableRender(tbody, sentinel, renderDailyStandardRow);
  } else if (state.report.type === 'weekly') {
    if (state.report.scope === 'single') {
      thead.innerHTML = `
        <tr>
          <th data-col="col-idx">#</th>
          <th data-col="col-date">Date</th>
          <th data-col="col-day">Day</th>
          <th data-col="col-shift">Shift</th>
          <th data-col="col-checkin">Check-In (First Punch)</th>
          <th data-col="col-checkout">Check-Out (Last Punch)</th>
          <th data-col="col-punches">Punches</th>
          <th data-col="col-worked">Worked Duration</th>
          <th data-col="col-ot">OT (Hours)</th>
          <th data-col="col-status">Daily Status / Remarks</th>
        </tr>
      `;
      state.report.activeRows = data.timesheet || [];
      initProgressiveTableRender(tbody, sentinel, renderWeeklySingleRow);
    } else {
      thead.innerHTML = `
        <tr>
          <th data-col="col-idx">#</th>
          <th data-col="col-uid">User ID</th>
          <th data-col="col-emp">Employee Name</th>
          <th data-col="col-dept">Department</th>
          <th data-col="col-shift">Shift</th>
          <th data-col="col-sched">Scheduled Days</th>
          <th data-col="col-present">Days Present</th>
          <th data-col="col-absent">Days Absent</th>
          <th data-col="col-half">Half Days</th>
          <th data-col="col-late">Late / Grace</th>
          <th data-col="col-worked">Total Worked Time</th>
          <th data-col="col-ot">Total OT (Hours)</th>
          <th data-col="col-rate">Attendance %</th>
        </tr>
      `;
      state.report.activeRows = data.records || [];
      initProgressiveTableRender(tbody, sentinel, renderWeeklyAllUsersRow);
    }
  } else if (state.report.type === 'monthly' || state.report.type === 'multi_month') {
    const isMulti = state.report.type === 'multi_month';
    if (state.report.scope === 'single') {
      thead.innerHTML = `
        <tr>
          <th data-col="col-idx">#</th>
          <th data-col="col-date">Date</th>
          <th data-col="col-day">Day</th>
          <th data-col="col-shift">Shift</th>
          <th data-col="col-checkin">Check-In (First Punch)</th>
          <th data-col="col-checkout">Check-Out (Last Punch)</th>
          <th data-col="col-punches">Punches</th>
          <th data-col="col-worked">Worked Duration</th>
          <th data-col="col-ot">OT (Hours)</th>
          <th data-col="col-status">Daily Status / Remarks</th>
        </tr>
      `;
      state.report.activeRows = data.timesheet || [];
      initProgressiveTableRender(tbody, sentinel, renderMonthlySingleRow);
    } else {
      thead.innerHTML = `
        <tr>
          <th data-col="col-idx">#</th>
          <th data-col="col-uid">User ID</th>
          <th data-col="col-emp">Employee Name</th>
          <th data-col="col-dept">Department</th>
          <th data-col="col-shift">Shift</th>
          <th data-col="col-workdays">${isMulti ? 'Total Work Days' : 'Month Work Days'}</th>
          <th data-col="col-present">Days Present</th>
          <th data-col="col-absent">Days Absent</th>
          <th data-col="col-half">Half Days</th>
          <th data-col="col-grace">${isMulti ? 'Grace Used' : 'Grace (X/2)'}</th>
          <th data-col="col-shortleave">${isMulti ? 'Short Leaves' : 'Short Leaves (Y/2)'}</th>
          <th data-col="col-worked">Total Worked Time</th>
          <th data-col="col-ot">Total OT (Hours)</th>
          <th data-col="col-rate">Attendance %</th>
        </tr>
      `;
      state.report.activeRows = data.records || [];
      initProgressiveTableRender(tbody, sentinel, renderMonthlyAllUsersRow);
    }
  }
}

async function triggerReportExport(format) {
  const q = new URLSearchParams();
  q.set('type', state.report.type);
  q.set('scope', state.report.scope);
  q.set('format', format);

  if (state.report.type === 'daily' || state.report.type === 'daily_leaves') {
    q.set('date', state.report.date);
    if (state.report.leaveFilter && state.report.leaveFilter !== 'all') {
      q.set('statusFilter', state.report.leaveFilter);
    }
  } else if (state.report.type === 'weekly') {
    q.set('startDate', state.report.weekDate);
  } else if (state.report.type === 'monthly') {
    q.set('month', state.report.month);
  } else if (state.report.type === 'multi_month') {
    const selectedMonths = (Array.isArray(state.report.months) && state.report.months.length > 0)
      ? state.report.months
      : [state.report.month || getLocalYm()];
    q.set('months', selectedMonths.join(','));
  } else if (state.report.type === 'duty_leave') {
    const pMode = state.report.dutyPeriodMode || 'month';
    q.set('periodMode', pMode);
    if (pMode === 'range') {
      q.set('startDate', state.report.dutyStartDate || (getLocalYm() + '-01'));
      q.set('endDate', state.report.dutyEndDate || getLocalYmd());
    } else {
      q.set('month', state.report.month || getLocalYm());
    }
    q.set('dutyStatus', state.report.dutyStatus || 'active');
    q.set('attendanceFilter', state.report.dutyAttendanceFilter || 'all');
  }

  if (state.report.group && state.report.group !== 'all') {
    q.set('group', state.report.group);
  }
  if (state.report.scope === 'single') {
    if (state.report.userId) q.set('userId', state.report.userId);
  } else {
    if (state.report.search) q.set('search', state.report.search);
    q.set('activeOnly', state.report.activeOnly !== false ? 'true' : 'false');
  }

  showToast(`Generating ${state.report.type.toUpperCase()} Report ${format.toUpperCase()} export...`, 'info');
  const org = getActiveOrgFilter();
  if (org && org !== 'ALL') q.set('orgId', org);

  try {
    const res = await fetch(`/api/reports/export?${q.toString()}`, {
      headers: { 'x-organization-id': org || '' }
    });
    if (!res.ok) {
      let errMsg = `Export failed (HTTP ${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.error) errMsg = errJson.error;
      } catch (_) {}
      throw new Error(errMsg);
    }
    const blob = await res.blob();
    const disp = res.headers.get('Content-Disposition') || '';
    const match = disp.match(/filename="?([^";]+)"?/i);
    const filename = match && match[1]
      ? match[1]
      : `${state.report.type}_report.${format === 'csv' ? 'csv' : 'xlsx'}`;
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  } catch (err) {
    showToast(`Export error: ${err.message}`, 'error');
  }
}

// ==========================================
// USER DEFINED EMPLOYEE GROUPS UI LOGIC
// ==========================================

function populateReportGroupsDropdown() {
  const select = document.getElementById('selectReportGroup');
  if (!select) return;
  const currentVal = state.report?.group || 'all';
  let optHtml = '<option value="all">All Groups</option><option value="unassigned">-- Unassigned --</option>';
  (state.employeeGroups || []).forEach(g => {
    optHtml += `<option value="${escapeHtml(g.name)}" ${g.name.toLowerCase() === currentVal.toLowerCase() ? 'selected' : ''}>🏷️ ${escapeHtml(g.name)} (${g.member_count || 0})</option>`;
  });
  select.innerHTML = optHtml;
  if (currentVal) select.value = currentVal;
}
window.populateReportGroupsDropdown = populateReportGroupsDropdown;


async function loadEmployeeGroups() {
  try {
    const org = getActiveOrgFilter();
    const url = org && org !== 'ALL' ? `/api/employee-groups?orgId=${encodeURIComponent(org)}` : '/api/employee-groups';
    const res = await fetch(url, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    if (data.success) {
      state.employeeGroups = data.groups || [];
    }
  } catch (err) {
    console.warn('Failed to load employee groups:', err.message);
  }

  // Populate #filterEmpGroup
  const filterSelect = document.getElementById('filterEmpGroup');
  if (filterSelect) {
    const curVal = filterSelect.value;
    let optHtml = '<option value="all">All Groups</option><option value="unassigned">-- Unassigned --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}">🏷️ ${escapeHtml(g.name)} (${g.member_count || 0})</option>`;
    });
    filterSelect.innerHTML = optHtml;
    if (curVal) filterSelect.value = curVal;
  }

  // Populate #bulkGroupSelect
  const bulkSelect = document.getElementById('bulkGroupSelect');
  if (bulkSelect) {
    let optHtml = '<option value="">-- Select Group --</option>';
    optHtml += '<option value="__clear__" style="color: #ef4444; font-weight: 700;">❌ -- Remove Group (Clear) --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}">🏷️ ${escapeHtml(g.name)} (${g.member_count || 0} members)</option>`;
    });
    bulkSelect.innerHTML = optHtml;
  }

  // Populate #modalUserGroup
  const modalSelect = document.getElementById('modalUserGroup');
  if (modalSelect) {
    const curVal = modalSelect.value;
    let optHtml = '<option value="">-- No Group Assigned --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}" ${(g.name||'').toLowerCase() === curVal.toLowerCase() ? 'selected' : ''}>🏷️ ${escapeHtml(g.name)}</option>`;
    });
    modalSelect.innerHTML = optHtml;
    if (curVal) modalSelect.value = curVal;
  }

  // Populate #selectReportGroup in Reports tab
  populateReportGroupsDropdown();
}

function renderGroupsList() {
  const container = document.getElementById('groupsListContainer');
  const countBadge = document.getElementById('countGroupsList');
  if (countBadge) countBadge.textContent = (state.employeeGroups || []).length;
  if (!container) return;

  if (!state.employeeGroups || state.employeeGroups.length === 0) {
    container.innerHTML = `<div class="text-center py-4 text-muted" style="font-size: 0.85rem;">No custom groups created yet. Use the form above to add your first user group.</div>`;
    return;
  }

  container.innerHTML = state.employeeGroups.map(g => {
    const color = g.color || '#3b82f6';
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; transition: all 0.15s;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="width: 14px; height: 14px; border-radius: 50%; background: ${color}; display: inline-block; flex-shrink: 0; box-shadow: 0 0 0 2px ${color}30;"></span>
          <div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <strong style="font-size: 0.88rem; color: #0f172a;">${escapeHtml(g.name)}</strong>
              <span class="badge" style="background: ${color}18; color: ${color}; font-weight: 700; font-size: 0.72rem; padding: 1px 7px; border-radius: 9999px;">
                ${g.member_count || 0} staff
              </span>
            </div>
            ${g.description ? `<div style="font-size: 0.78rem; color: #64748b; margin-top: 2px;">${escapeHtml(g.description)}</div>` : ''}
          </div>
        </div>
        <div style="display: flex; gap: 6px;">
          <button type="button" class="btn btn-sm btn-outline" onclick="window.editEmployeeGroup(${g.id})" style="padding: 2px 8px; font-size: 0.74rem;">✏️ Edit</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="window.deleteEmployeeGroupConfirm(${g.id}, '${escapeHtml(g.name).replace(/'/g, "\\\\'")}')" style="padding: 2px 8px; font-size: 0.74rem; color: #ef4444; border-color: #fca5a5;">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function openManageGroupsModal() {
  const modal = document.getElementById('modalManageGroups');
  if (!modal) return;
  resetGroupForm();
  renderGroupsList();
  modal.classList.add('active');
}

function closeManageGroupsModal() {
  const modal = document.getElementById('modalManageGroups');
  if (modal) modal.classList.remove('active');
}

function resetGroupForm() {
  const form = document.getElementById('formSaveEmployeeGroup');
  if (form) form.reset();
  const idEl = document.getElementById('inputGroupId');
  if (idEl) idEl.value = '';
  const colorEl = document.getElementById('inputGroupColor');
  if (colorEl) colorEl.value = '#3b82f6';
  const hexEl = document.getElementById('inputGroupColorHex');
  if (hexEl) hexEl.textContent = '#3b82f6';
  const titleEl = document.getElementById('groupFormTitle');
  if (titleEl) titleEl.textContent = '+ Create New Group';
  const cancelBtn = document.getElementById('btnCancelEditGroup');
  if (cancelBtn) cancelBtn.style.display = 'none';
  const saveBtn = document.getElementById('btnSaveGroup');
  if (saveBtn) saveBtn.textContent = 'Save Group';
}

function editEmployeeGroup(id) {
  const group = (state.employeeGroups || []).find(g => g.id === id);
  if (!group) return;
  const idEl = document.getElementById('inputGroupId');
  if (idEl) idEl.value = group.id;
  const nameEl = document.getElementById('inputGroupName');
  if (nameEl) nameEl.value = group.name;
  const descEl = document.getElementById('inputGroupDesc');
  if (descEl) descEl.value = group.description || '';
  const colorEl = document.getElementById('inputGroupColor');
  if (colorEl) colorEl.value = group.color || '#3b82f6';
  const hexEl = document.getElementById('inputGroupColorHex');
  if (hexEl) hexEl.textContent = group.color || '#3b82f6';
  const titleEl = document.getElementById('groupFormTitle');
  if (titleEl) titleEl.textContent = '✏️ Edit Group: ' + group.name;
  const cancelBtn = document.getElementById('btnCancelEditGroup');
  if (cancelBtn) cancelBtn.style.display = 'inline-block';
  const saveBtn = document.getElementById('btnSaveGroup');
  if (saveBtn) saveBtn.textContent = 'Update Group';
}

async function deleteEmployeeGroupConfirm(id, name) {
  if (!confirm(`Are you sure you want to delete the group "${name}"?\\nEmployees assigned to this group will become unassigned.`)) return;
  try {
    showToast(`Deleting group "${name}"...`, 'info');
    const res = await fetch(`/api/employee-groups/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast(`Group "${name}" deleted!`, 'success');
      await loadEmployeeGroups();
      renderGroupsList();
      await loadEmployees();
    } else {
      showToast(data.error || 'Failed to delete group', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function updateEmpSelectionBar() {
  if (!state.empRegistry.selectedUserIds) {
    state.empRegistry.selectedUserIds = new Set();
  }
  const selectedCount = state.empRegistry.selectedUserIds.size;
  const bar = document.getElementById('empSelectionBar');
  const countDisplay = document.getElementById('empSelectedCountDisplay');
  if (countDisplay) countDisplay.textContent = selectedCount;
  if (bar) {
    bar.style.display = selectedCount > 0 ? 'flex' : 'none';
  }

  const bulkGroupCount = document.getElementById('bulkGroupSelectedCount');
  if (bulkGroupCount) bulkGroupCount.textContent = selectedCount;

  const bulkShiftCount = document.getElementById('bulkShiftSelectedCount');
  if (bulkShiftCount) bulkShiftCount.textContent = selectedCount;

  // Header checkbox synchronization
  const selectAll = document.getElementById('empSelectAllPage');
  if (selectAll) {
    const pageItems = typeof getEmpPageItems === 'function' ? getEmpPageItems() : [];
    if (pageItems.length === 0) {
      selectAll.checked = false;
      selectAll.indeterminate = false;
    } else {
      const pageSelected = pageItems.filter(e => state.empRegistry.selectedUserIds.has(String(e.user_id))).length;
      if (pageSelected === pageItems.length) {
        selectAll.checked = true;
        selectAll.indeterminate = false;
      } else if (pageSelected > 0) {
        selectAll.checked = false;
        selectAll.indeterminate = true;
      } else {
        selectAll.checked = false;
        selectAll.indeterminate = false;
      }
    }
  }
}
window.updateEmpSelectionBar = updateEmpSelectionBar;

function renderBulkGroupPickerList(query = '') {
  const container = document.getElementById('bulkGroupPickerList');
  if (!container) return;
  const q = String(query || '').toLowerCase().trim();
  const rawList = state.empRegistry.rawList || [];
  const filtered = q
    ? rawList.filter(e =>
        String(e.name || '').toLowerCase().includes(q) ||
        String(e.user_id || '').toLowerCase().includes(q) ||
        String(e.department || '').toLowerCase().includes(q) ||
        String(e.user_group || '').toLowerCase().includes(q)
      )
    : rawList;

  if (filtered.length === 0) {
    container.innerHTML = '<div class="text-muted text-center py-2" style="font-size:0.8rem;">No employees matching search</div>';
    return;
  }

  container.innerHTML = filtered.map(emp => {
    const uId = String(emp.user_id);
    const isChecked = state.empRegistry.selectedUserIds && state.empRegistry.selectedUserIds.has(uId);
    const grpBadge = emp.user_group
      ? `<span class="badge" style="background:#0284c718; color:#0284c7; font-size:0.7rem; padding:1px 6px; border-radius:8px;">🏷️ ${escapeHtml(emp.user_group)}</span>`
      : '<span class="text-muted" style="font-size:0.7rem;">Unassigned</span>';
    return `
      <label style="display:flex; align-items:center; justify-content:space-between; padding:5px 8px; border-radius:4px; font-size:0.82rem; cursor:pointer; background:#fff; border:1px solid #e2e8f0; margin-bottom:2px;">
        <span style="display:flex; align-items:center; gap:8px;">
          <input type="checkbox" class="bulk-group-picker-chk" data-userid="${uId}" ${isChecked ? 'checked' : ''} style="cursor:pointer; width:15px; height:15px;">
          <span>
            <strong style="color:#0f172a;">${escapeHtml(emp.name || 'Unassigned')}</strong>
            <span class="font-mono text-muted" style="font-size:0.75rem; margin-left:4px;">#${uId}</span>
            <span class="text-muted" style="font-size:0.75rem; margin-left:6px;">(${escapeHtml(emp.department || 'General')})</span>
          </span>
        </span>
        ${grpBadge}
      </label>
    `;
  }).join('');

  container.querySelectorAll('.bulk-group-picker-chk').forEach(chk => {
    chk.addEventListener('change', () => {
      const uId = String(chk.getAttribute('data-userid'));
      if (chk.checked) {
        state.empRegistry.selectedUserIds.add(uId);
      } else {
        state.empRegistry.selectedUserIds.delete(uId);
      }
      updateEmpSelectionBar();
      updateBulkGroupPickerCount();
      // Also update table checkbox if on current page
      const tableChk = document.querySelector(`.emp-row-select[data-userid="${uId}"]`);
      if (tableChk) tableChk.checked = chk.checked;
    });
  });

  updateBulkGroupPickerCount();
}

function updateBulkGroupPickerCount() {
  const badge = document.getElementById('bulkGroupPickerSelectedBadge');
  if (badge) badge.textContent = (state.empRegistry.selectedUserIds && state.empRegistry.selectedUserIds.size) || 0;
}

function updateBulkGroupScopeVisibility() {
  const scope = document.getElementById('bulkGroupScope')?.value;
  const deptWrap = document.getElementById('bulkGroupDeptWrap');
  const pickerWrap = document.getElementById('bulkGroupPickerWrap');
  if (deptWrap) deptWrap.style.display = scope === 'dept' ? 'block' : 'none';
  if (pickerWrap) {
    pickerWrap.style.display = (scope === 'pick' || scope === 'selected') ? 'block' : 'none';
    if (scope === 'pick' || scope === 'selected') renderBulkGroupPickerList();
  }
}

function openBulkGroupModal() {
  const modal = document.getElementById('modalBulkGroup');
  if (!modal) return;
  
  if (!state.empRegistry.selectedUserIds) {
    state.empRegistry.selectedUserIds = new Set();
  }
  const selectedCount = state.empRegistry.selectedUserIds.size;
  const filteredCount = (state.empRegistry.filteredList || []).length;

  const countSpan = document.getElementById('bulkGroupFilteredCount');
  if (countSpan) countSpan.textContent = filteredCount;

  const selCountSpan = document.getElementById('bulkGroupSelectedCount');
  if (selCountSpan) selCountSpan.textContent = selectedCount;

  const scopeSel = document.getElementById('bulkGroupScope');
  if (scopeSel) {
    const optSelected = scopeSel.querySelector('option[value="selected"]');
    if (optSelected) {
      optSelected.textContent = `Selected Employees (${selectedCount} selected)`;
      optSelected.disabled = selectedCount === 0;
    }
    // Default to 'selected' if employees are selected, otherwise 'filtered'
    scopeSel.value = selectedCount > 0 ? 'selected' : 'filtered';
  }

  const deptSelect = document.getElementById('bulkGroupDeptSelect');
  if (deptSelect) {
    const depts = Array.from(new Set(state.empRegistry.rawList.map(e => (e.department || '').trim()).filter(Boolean))).sort();
    deptSelect.innerHTML = depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  }

  const bulkSelect = document.getElementById('bulkGroupSelect');
  if (bulkSelect) {
    let optHtml = '<option value="">-- Select Group --</option>';
    optHtml += '<option value="__clear__" style="color: #ef4444; font-weight: 700;">❌ -- Remove Group (Clear) --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}">🏷️ ${escapeHtml(g.name)} (${g.member_count || 0} members)</option>`;
    });
    bulkSelect.innerHTML = optHtml;
  }

  updateBulkGroupScopeVisibility();
  modal.classList.add('active');
}

function closeBulkGroupModal() {
  const modal = document.getElementById('modalBulkGroup');
  if (modal) modal.classList.remove('active');
}

async function openAddEmployeeModal() {
  // Compute next suggested user ID
  const ids = (state.empRegistry.rawList || [])
    .map(e => parseInt(e.user_id, 10))
    .filter(n => !isNaN(n) && n > 0);
  const maxId = ids.length > 0 ? Math.max(...ids) : 0;
  const nextId = maxId + 1;

  const userIdInput = document.getElementById('modalUserId');
  if (userIdInput) {
    userIdInput.value = nextId;
    userIdInput.readOnly = false;
    userIdInput.style.background = '';
  }

  document.getElementById('modalServiceId').value = '';
  document.getElementById('modalNic').value = '';
  document.getElementById('modalTitleSelect').value = '';
  document.getElementById('modalName').value = '';
  const fnEl = document.getElementById('modalFirstName'); if (fnEl) fnEl.value = '';
  const lnEl = document.getElementById('modalLastName'); if (lnEl) lnEl.value = '';
  const cardEl = document.getElementById('modalCardNo'); if (cardEl) cardEl.value = '';
  const ordEl = document.getElementById('modalOrderById'); if (ordEl) ordEl.value = '';
  document.getElementById('modalGender').value = '';
  document.getElementById('modalBirthday').value = '';
  document.getElementById('modalAppointmentDate').value = '';
  document.getElementById('modalStatus').value = 'Permanent';
  _populateEmployeeDeptAndRoleDropdowns('General', 'Staff');
  document.getElementById('modalEmail').value = '';
  document.getElementById('modalPhone').value = '';

  const grpSelect = document.getElementById('modalUserGroup');
  if (grpSelect) {
    let optHtml = '<option value="">-- No Group Assigned --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}">🏷️ ${escapeHtml(g.name)}</option>`;
    });
    grpSelect.innerHTML = optHtml;
    grpSelect.value = '';
  }

  const orgSelect = document.getElementById('modalOrgId');
  if (orgSelect) {
    const activeOrg = (getActiveOrgFilter() || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const targetOrg = (activeOrg && activeOrg !== 'ALL') ? activeOrg : 'DSOFFICE_LUNUGAMWEHERA';
    if (!Array.from(orgSelect.options).some(o => o.value === targetOrg)) {
      const opt = document.createElement('option');
      opt.value = targetOrg;
      opt.textContent = targetOrg;
      orgSelect.appendChild(opt);
    }
    const role = String(state.currentUser?.role || '').toLowerCase();
    const canChooseOrg = !state.currentUser || role === 'admin' || role === 'super_admin' || (window.RBAC && window.RBAC.isSuperAdmin());
    if (!canChooseOrg && state.currentUser?.orgId && state.currentUser.orgId !== 'ALL') {
      const userOrg = String(state.currentUser.orgId).trim().toUpperCase();
      if (!Array.from(orgSelect.options).some(o => o.value === userOrg)) {
        const opt = document.createElement('option');
        opt.value = userOrg;
        opt.textContent = userOrg;
        orgSelect.appendChild(opt);
      }
      orgSelect.value = userOrg;
      orgSelect.disabled = true;
    } else {
      orgSelect.value = targetOrg;
      orgSelect.disabled = false;
    }
  }

  if (!state.shifts || state.shifts.length === 0) {
    await loadShifts().catch(() => {});
  }
  if (!state.leaveCategories || state.leaveCategories.length === 0) {
    await loadLeaveCategories().catch(() => {});
  }

  const leaveSelect = document.getElementById('modalLeaveCategoryId');
  if (leaveSelect) {
    if (state.leaveCategories && state.leaveCategories.length > 0) {
      leaveSelect.innerHTML = state.leaveCategories.map((c) => `
        <option value="${c.id}" ${c.is_default ? 'selected' : ''}>
          ${escapeHtml(c.name)} ${c.is_default ? '(Default)' : ''}
        </option>
      `).join('');
    } else {
      leaveSelect.innerHTML = '<option value="1">Permanent (Default)</option>';
    }
  }

  const shiftSelect = document.getElementById('modalShiftId');
  if (shiftSelect) {
    if (state.shifts && state.shifts.length > 0) {
      shiftSelect.innerHTML = state.shifts.map((s) => `
        <option value="${s.id}">
          ${escapeHtml(s.name)} (${s.start_time} - ${s.end_time})
        </option>
      `).join('');
    } else {
      shiftSelect.innerHTML = '<option value="1">General Shift</option>';
    }
  }

  const chkActive = document.getElementById('modalIsActive');
  if (chkActive) chkActive.checked = true;

  const photoImg = document.getElementById('modalPhotoImg');
  const photoPlaceholder = document.getElementById('modalPhotoPlaceholder');
  const photoData = document.getElementById('modalPhotoData');
  const btnRemovePhoto = document.getElementById('btnRemovePhoto');
  if (photoImg) { photoImg.src = ''; photoImg.style.display = 'none'; }
  if (photoPlaceholder) { photoPlaceholder.style.display = 'block'; photoPlaceholder.textContent = '👤'; }
  if (photoData) photoData.value = '';
  if (btnRemovePhoto) btnRemovePhoto.style.display = 'none';

  document.getElementById('modalTitle').textContent = '+ Add New Employee';

  const modalDeleteBtn = document.getElementById('btnModalDeleteEmployee');
  if (modalDeleteBtn) modalDeleteBtn.style.display = 'none';

  const btnSave = document.getElementById('btnModalSave');
  if (btnSave) {
    btnSave.style.display = 'inline-flex';
    btnSave.disabled = false;
    btnSave.style.opacity = '1';
  }

  const modal = document.getElementById('employeeModal');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
  }
}
window.openAddEmployeeModal = openAddEmployeeModal;

function initEmployeeGroupsUI() {
  // Add Employee Button
  document.getElementById('btnAddEmployee')?.addEventListener('click', openAddEmployeeModal);

  // Manage Groups buttons
  document.getElementById('btnManageEmpGroups')?.addEventListener('click', openManageGroupsModal);
  document.getElementById('btnManageGroupsClose')?.addEventListener('click', closeManageGroupsModal);
  document.getElementById('btnManageGroupsDone')?.addEventListener('click', closeManageGroupsModal);
  document.getElementById('modalManageGroupsBackdrop')?.addEventListener('click', closeManageGroupsModal);

  // Selection Bar Action Buttons
  document.getElementById('btnBarAssignGroup')?.addEventListener('click', openBulkGroupModal);
  document.getElementById('btnBarAssignShift')?.addEventListener('click', () => {
    if (typeof openBulkShiftModal === 'function') openBulkShiftModal();
  });
  document.getElementById('btnBarAssignLeave')?.addEventListener('click', () => {
    if (typeof openBulkLeaveModal === 'function') openBulkLeaveModal();
  });
  document.getElementById('btnEmpDeselectAll')?.addEventListener('click', () => {
    state.empRegistry.selectedUserIds.clear();
    document.querySelectorAll('.emp-row-select').forEach(chk => { chk.checked = false; });
    const selectAll = document.getElementById('empSelectAllPage');
    if (selectAll) selectAll.checked = false;
    updateEmpSelectionBar();
  });

  // Color picker sync
  document.getElementById('inputGroupColor')?.addEventListener('input', (e) => {
    const hex = document.getElementById('inputGroupColorHex');
    if (hex) hex.textContent = e.target.value;
  });

  // Cancel edit
  document.getElementById('btnCancelEditGroup')?.addEventListener('click', resetGroupForm);

  // Save group form
  document.getElementById('formSaveEmployeeGroup')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const idVal = document.getElementById('inputGroupId').value;
    const name = document.getElementById('inputGroupName').value.trim();
    const description = document.getElementById('inputGroupDesc').value.trim();
    const color = document.getElementById('inputGroupColor').value;
    const org = getActiveOrgFilter();

    try {
      showToast('Saving employee group...', 'info');
      const res = await fetch('/api/employee-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: idVal ? parseInt(idVal, 10) : undefined,
          name,
          description,
          color,
          org_id: org
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Group "${data.group.name}" saved!`, 'success');
        resetGroupForm();
        await loadEmployeeGroups();
        renderGroupsList();
        await loadEmployees();
      } else {
        showToast(data.error || 'Failed to save group', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Bulk Group Assignment
  document.getElementById('btnOpenBulkGroupModal')?.addEventListener('click', openBulkGroupModal);
  document.getElementById('btnBulkGroupClose')?.addEventListener('click', closeBulkGroupModal);
  document.getElementById('btnBulkGroupCancel')?.addEventListener('click', closeBulkGroupModal);
  document.getElementById('modalBulkGroupBackdrop')?.addEventListener('click', closeBulkGroupModal);

  document.getElementById('bulkGroupScope')?.addEventListener('change', updateBulkGroupScopeVisibility);

  // Picker search
  document.getElementById('bulkGroupPickerSearch')?.addEventListener('input', (e) => {
    renderBulkGroupPickerList(e.target.value);
  });

  // Picker select all & clear
  document.getElementById('btnBulkGroupPickAll')?.addEventListener('click', () => {
    const container = document.getElementById('bulkGroupPickerList');
    if (!container) return;
    container.querySelectorAll('.bulk-group-picker-chk').forEach(chk => {
      chk.checked = true;
      state.empRegistry.selectedUserIds.add(String(chk.getAttribute('data-userid')));
    });
    updateEmpSelectionBar();
    updateBulkGroupPickerCount();
  });

  document.getElementById('btnBulkGroupPickClear')?.addEventListener('click', () => {
    const container = document.getElementById('bulkGroupPickerList');
    if (!container) return;
    container.querySelectorAll('.bulk-group-picker-chk').forEach(chk => {
      chk.checked = false;
      state.empRegistry.selectedUserIds.delete(String(chk.getAttribute('data-userid')));
    });
    updateEmpSelectionBar();
    updateBulkGroupPickerCount();
  });

  document.getElementById('formBulkGroup')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rawGroup = document.getElementById('bulkGroupSelect').value;
    if (!rawGroup) {
      showToast('Please select a group to assign', 'warning');
      return;
    }
    const groupName = rawGroup === '__clear__' ? '' : rawGroup;
    const scope = document.getElementById('bulkGroupScope').value;
    const org = getActiveOrgFilter();

    let payload = { group_name: groupName, org_id: org };
    if (scope === 'selected' || scope === 'pick') {
      const selected = Array.from(state.empRegistry.selectedUserIds || []);
      if (selected.length === 0) {
        showToast('Please select at least one employee', 'warning');
        return;
      }
      payload.user_ids = selected;
    } else if (scope === 'filtered') {
      payload.user_ids = (state.empRegistry.filteredList || []).map(emp => emp.user_id);
    } else if (scope === 'dept') {
      payload.department = document.getElementById('bulkGroupDeptSelect').value;
    }

    try {
      showToast('Assigning group to employees...', 'info');
      const res = await fetch('/api/employees/assign-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Updated employees!', 'success');
        closeBulkGroupModal();
        await loadEmployeeGroups();
        await loadEmployees();
        state.empRegistry.selectedUserIds.clear();
        updateEmpSelectionBar();
      } else {
        showToast(data.error || 'Failed to assign group', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Quick add group button in employeeModal
  document.getElementById('btnQuickAddGroup')?.addEventListener('click', async () => {
    const name = prompt('Enter new user group name (e.g. Field Officers, Drivers):');
    if (!name || !name.trim()) return;
    try {
      const org = getActiveOrgFilter();
      const res = await fetch('/api/employee-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), color: '#0284c7', org_id: org })
      });
      const data = await res.json();
      if (data.success && data.group) {
        showToast(`Group "${data.group.name}" created!`, 'success');
        await loadEmployeeGroups();
        const select = document.getElementById('modalUserGroup');
        if (select) select.value = data.group.name;
      } else {
        showToast(data.error || 'Failed to create group', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

window.editEmployeeGroup = editEmployeeGroup;
window.deleteEmployeeGroupConfirm = deleteEmployeeGroupConfirm;
window.openManageGroupsModal = openManageGroupsModal;
window.closeManageGroupsModal = closeManageGroupsModal;
window.openBulkGroupModal = openBulkGroupModal;
window.closeBulkGroupModal = closeBulkGroupModal;

// 4. Employees Management
async function initEmployees() {
  initEmployeeGroupsUI();
  document.getElementById('btnSyncUsers')?.addEventListener('click', async () => {
    showToast('Refreshing users from SpeedFace device...', 'info');
    await triggerManualSync();
    await loadEmployees();
  });

  document.getElementById('btnExportEmployeesExcel')?.addEventListener('click', () => {
    const org = getActiveOrgFilter();
    const orgParam = (org && org !== 'ALL') ? `&orgId=${encodeURIComponent(org)}` : '';
    showToast(`Generating Employees Excel export for partition "${org}"...`, 'info');
    window.location.href = `/api/employees/export?format=xlsx${orgParam}`;
  });

  document.getElementById('btnExportEmployeesCsv')?.addEventListener('click', () => {
    const org = getActiveOrgFilter();
    const orgParam = (org && org !== 'ALL') ? `&orgId=${encodeURIComponent(org)}` : '';
    showToast(`Generating Employees CSV export for partition "${org}"...`, 'info');
    window.location.href = `/api/employees/export?format=csv${orgParam}`;
  });

  // Employee Upload / Import Handlers
  document.getElementById('btnUploadEmployees')?.addEventListener('click', () => openEmployeeUploadModal());
  document.getElementById('btnEmployeeUploadModalClose')?.addEventListener('click', closeEmployeeUploadModal);
  document.getElementById('btnEmployeeUploadCancel')?.addEventListener('click', closeEmployeeUploadModal);
  document.getElementById('employeeUploadModalBackdrop')?.addEventListener('click', closeEmployeeUploadModal);

  const empDropzone = document.getElementById('employeeUploadDropzone');
  const empFileInput = document.getElementById('inputEmployeeUpload');
  const empBrowseBtn = document.getElementById('btnBrowseEmployeeFile');

  empBrowseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    empFileInput?.click();
  });

  empDropzone?.addEventListener('click', () => {
    empFileInput?.click();
  });

  empFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleEmployeeFileSelected(file);
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    empDropzone?.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      empDropzone.style.borderColor = 'var(--primary)';
      empDropzone.style.background = '#eff6ff';
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    empDropzone?.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      empDropzone.style.borderColor = '#cbd5e1';
      empDropzone.style.background = '#f8fafc';
    });
  });

  empDropzone?.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const file = dt?.files?.[0];
    if (file) handleEmployeeFileSelected(file);
  });

  document.getElementById('btnEmployeeUploadConfirm')?.addEventListener('click', async () => {
    await confirmEmployeesImport();
  });

  document.getElementById('btnPushAllToDevice')?.addEventListener('click', async () => {
    showToast('Syncing all employee names and roles to SpeedFace terminal...', 'info');
    try {
      const res = await fetch('/api/employees/sync-all', {
        method: 'POST',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ orgId: getActiveOrgFilter() })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Synced ${data.count} employees to terminal!`, 'success');
      } else {
        showToast(data.error || 'Sync failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Employee Directory: Sync to Cloud (Google Cloud Firestore)
  document.getElementById('btnSyncEmployeesToCloud')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnSyncEmployeesToCloud');
    if (btn && btn.disabled) return;
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `
        <span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span>
        <span>Syncing to Cloud...</span>
      `;
    }

    try {
      showToast('Syncing employee directory to Google Cloud Firestore...', 'info');
      if (window.IS_CLOUD_MODE && window.refreshCloudData) {
        await window.refreshCloudData();
        await loadEmployees();
        showToast('Employee directory refreshed from Google Cloud Firestore!', 'success');
      } else {
        const res = await fetch('/api/firebase/sync-employees', {
          method: 'POST',
          headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ forceAll: true, orgId: getActiveOrgFilter() })
        });
        const data = await res.json();
        if (data.success) {
          const count = data.count || data.uploaded || data.total || 0;
          showToast(`Successfully synced ${count} employee(s) to Cloud Firestore!`, 'success');
          await loadEmployees();
          if (typeof loadFirebaseStatus === 'function') {
            await loadFirebaseStatus();
          }
        } else {
          showToast(data.error || 'Failed to sync employees to cloud', 'error');
        }
      }
    } catch (err) {
      showToast('Cloud sync error: ' + err.message, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  });

  // Employee Status Filter Chips (All, Active, Inactive)
  const filterAll = document.getElementById('filterEmpStatusAll');
  const filterActive = document.getElementById('filterEmpStatusActive');
  const filterInactive = document.getElementById('filterEmpStatusInactive');

  function updateEmpFilterUI(filter) {
    state.employeesFilter = filter;
    state.empRegistry.statusFilter = filter;
    state.empRegistry.currentPage = 1;
    [filterAll, filterActive, filterInactive].forEach(btn => btn?.classList.remove('active'));
    if (filter === 'all' && filterAll) filterAll.classList.add('active');
    if (filter === 'active' && filterActive) filterActive.classList.add('active');
    if (filter === 'inactive' && filterInactive) filterInactive.classList.add('active');
    applyEmployeeFilters();
    renderEmployeesTable();
  }

  filterAll?.addEventListener('click', () => updateEmpFilterUI('all'));
  filterActive?.addEventListener('click', () => updateEmpFilterUI('active'));
  filterInactive?.addEventListener('click', () => updateEmpFilterUI('inactive'));

  // Live Debounced Search Input
  let empSearchTimeout = null;
  document.getElementById('empSearchInput')?.addEventListener('input', (e) => {
    clearTimeout(empSearchTimeout);
    empSearchTimeout = setTimeout(() => {
      state.empRegistry.searchQuery = e.target.value.trim();
      state.empRegistry.currentPage = 1;
      applyEmployeeFilters();
      renderEmployeesTable();
    }, 200);
  });

  // Toggle Advanced Filters Drawer
  document.getElementById('btnToggleEmpAdvancedFilter')?.addEventListener('click', () => {
    const panel = document.getElementById('empAdvancedFilterPanel');
    if (!panel) return;
    const isHidden = panel.style.display === 'none' || !panel.style.display;
    panel.style.display = isHidden ? 'flex' : 'none';
  });

  // Advanced Filter Change Listeners
  const bindFilterSelect = (id, key) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      state.empRegistry[key] = e.target.value;
      state.empRegistry.currentPage = 1;
      applyEmployeeFilters();
      renderEmployeesTable();
    });
  };

  bindFilterSelect('filterEmpDept', 'deptFilter');
  bindFilterSelect('filterEmpRole', 'roleFilter');
  bindFilterSelect('filterEmpStatusType', 'statusTypeFilter');
  bindFilterSelect('filterEmpShift', 'shiftFilter');
  bindFilterSelect('filterEmpGender', 'genderFilter');
  bindFilterSelect('filterEmpCard', 'cardFilter');
  bindFilterSelect('filterEmpActivity', 'activityFilter');
  bindFilterSelect('filterEmpGroup', 'groupFilter');
  bindFilterSelect('filterEmpSort', 'sortBy');

  // Reset Filters
  document.getElementById('btnResetEmpFilters')?.addEventListener('click', () => {
    const searchInput = document.getElementById('empSearchInput');
    if (searchInput) searchInput.value = '';
    state.empRegistry.searchQuery = '';
    state.empRegistry.statusFilter = 'all';
    state.empRegistry.deptFilter = 'all';
    state.empRegistry.roleFilter = 'all';
    state.empRegistry.statusTypeFilter = 'all';
    state.empRegistry.shiftFilter = 'all';
    state.empRegistry.genderFilter = 'all';
    state.empRegistry.cardFilter = 'all';
    state.empRegistry.activityFilter = 'all';
    state.empRegistry.sortBy = 'user_id_asc';
    state.empRegistry.currentPage = 1;

    const resetVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    resetVal('filterEmpDept', 'all');
    resetVal('filterEmpRole', 'all');
    resetVal('filterEmpStatusType', 'all');
    resetVal('filterEmpShift', 'all');
    resetVal('filterEmpGender', 'all');
    resetVal('filterEmpCard', 'all');
    resetVal('filterEmpActivity', 'all');
    resetVal('filterEmpGroup', 'all');
    state.empRegistry.groupFilter = 'all';
    resetVal('filterEmpSort', 'user_id_asc');

    [filterAll, filterActive, filterInactive].forEach(btn => btn?.classList.remove('active'));
    if (filterAll) filterAll.classList.add('active');

    applyEmployeeFilters();
    renderEmployeesTable();
    showToast('Employee filters reset', 'info');
  });

  // Apply Button inside Drawer
  document.getElementById('btnApplyEmpFilters')?.addEventListener('click', () => {
    state.empRegistry.currentPage = 1;
    applyEmployeeFilters();
    renderEmployeesTable();
    showToast('Filters applied', 'success');
  });

  // Page Size Selector
  document.getElementById('empPageSizeSelect')?.addEventListener('change', (e) => {
    state.empRegistry.pageSize = e.target.value;
    state.empRegistry.currentPage = 1;
    renderEmployeesTable();
  });

  // Expand / Collapse All Rows Toggle
  document.getElementById('btnToggleExpandAll')?.addEventListener('click', () => {
    const pageItems = getEmpPageItems();
    const allExpanded = pageItems.length > 0 && pageItems.every(emp => state.empRegistry.expandedRows.has(emp.user_id));
    if (allExpanded) {
      pageItems.forEach(emp => state.empRegistry.expandedRows.delete(emp.user_id));
      const lbl = document.getElementById('btnToggleExpandAllText');
      if (lbl) lbl.textContent = 'Expand All';
    } else {
      pageItems.forEach(emp => state.empRegistry.expandedRows.add(emp.user_id));
      const lbl = document.getElementById('btnToggleExpandAllText');
      if (lbl) lbl.textContent = 'Collapse All';
    }
    renderEmployeesTable();
  });

  // Pagination Navigation Buttons
  document.getElementById('btnEmpFirstPage')?.addEventListener('click', () => {
    if (state.empRegistry.currentPage > 1) {
      state.empRegistry.currentPage = 1;
      renderEmployeesTable();
    }
  });

  document.getElementById('btnEmpPrevPage')?.addEventListener('click', () => {
    if (state.empRegistry.currentPage > 1) {
      state.empRegistry.currentPage--;
      renderEmployeesTable();
    }
  });

  document.getElementById('btnEmpNextPage')?.addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(state.empRegistry.filteredList.length / getEmpPageSizeNum()));
    if (state.empRegistry.currentPage < totalPages) {
      state.empRegistry.currentPage++;
      renderEmployeesTable();
    }
  });

  document.getElementById('btnEmpLastPage')?.addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(state.empRegistry.filteredList.length / getEmpPageSizeNum()));
    if (state.empRegistry.currentPage < totalPages) {
      state.empRegistry.currentPage = totalPages;
      renderEmployeesTable();
    }
  });

  // Auto-close Column Selector menu on click outside
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('empColumnsMenu');
    const toggleBtn = document.getElementById('btnEmpColumnsToggle');
    if (menu && menu.style.display === 'block') {
      if (!menu.contains(e.target) && !toggleBtn?.contains(e.target)) {
        menu.style.display = 'none';
      }
    }
  });

  // Photo Upload Handlers
  const photoInput = document.getElementById('modalPhotoInput');
  const photoImg = document.getElementById('modalPhotoImg');
  const photoPlaceholder = document.getElementById('modalPhotoPlaceholder');
  const photoData = document.getElementById('modalPhotoData');
  const btnRemovePhoto = document.getElementById('btnRemovePhoto');

  photoInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        const maxDim = 480;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const resizedBase64 = canvas.toDataURL('image/jpeg', 0.85);

        photoImg.src = resizedBase64;
        photoImg.style.display = 'block';
        photoPlaceholder.style.display = 'none';
        photoData.value = resizedBase64;
        btnRemovePhoto.style.display = 'inline-block';
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  btnRemovePhoto?.addEventListener('click', () => {
    photoImg.src = '';
    photoImg.style.display = 'none';
    photoPlaceholder.style.display = 'block';
    photoData.value = '';
    if (photoInput) photoInput.value = '';
    btnRemovePhoto.style.display = 'none';
  });

  // Modal handlers
  document.getElementById('btnModalClose')?.addEventListener('click', closeEmployeeModal);
  document.getElementById('btnModalCancel')?.addEventListener('click', closeEmployeeModal);
  document.getElementById('employeeModal')?.querySelector('.modal-backdrop')?.addEventListener('click', closeEmployeeModal);

  // Delete Employee Confirmation Modal Handlers
  document.getElementById('btnDeleteModalClose')?.addEventListener('click', closeDeleteEmployeeModal);
  document.getElementById('btnCancelDeleteEmp')?.addEventListener('click', closeDeleteEmployeeModal);
  document.getElementById('deleteEmployeeModal')?.querySelector('.modal-backdrop')?.addEventListener('click', closeDeleteEmployeeModal);

  document.getElementById('btnConfirmDeleteEmp')?.addEventListener('click', async () => {
    if (!currentDeleteEmp) return;
    const userId = currentDeleteEmp.user_id;
    const deleteFromDevice = document.getElementById('checkDeleteFromDevice')?.checked !== false;
    const deleteAttendance = document.getElementById('checkDeleteAttendance')?.checked === true;

    const btn = document.getElementById('btnConfirmDeleteEmp');
    const btnText = document.getElementById('btnConfirmDeleteEmpText');
    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Deleting...';

    try {
      showToast(`Deleting employee ${userId}...`, 'info');
      const res = await fetch(`/api/employees/${userId}`, {
        method: 'DELETE',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ deleteFromDevice, deleteAttendance, orgId: getActiveOrgFilter() })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Employee ${userId} deleted successfully`, 'success');
        closeDeleteEmployeeModal();
        closeEmployeeModal();
        await loadEmployees();
        await loadDashboardStats();
        await populateReportEmployeeDropdown();
      } else {
        showToast(data.error || 'Failed to delete employee', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = 'Delete Employee';
    }
  });

  document.getElementById('employeeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btnSave = document.getElementById('btnModalSave');
    if (btnSave) {
      btnSave.disabled = true;
      btnSave.style.opacity = '0.7';
    }
    const syncToDevice = document.getElementById('modalSyncDevice')?.checked ?? true;
    const rawOrgVal = document.getElementById('modalOrgId')?.value || getActiveOrgFilter() || '';
    const orgId = (rawOrgVal && rawOrgVal !== 'ALL') ? rawOrgVal : '';
    const userId = document.getElementById('modalUserId').value;
    const leaveCatId = parseInt(document.getElementById('modalLeaveCategoryId')?.value, 10) || 1;
    const payload = {
      user_id: userId,
      employee_service_id: document.getElementById('modalServiceId').value,
      nic: document.getElementById('modalNic').value,
      title: document.getElementById('modalTitleSelect').value,
      name: document.getElementById('modalName').value,
      first_name: document.getElementById('modalFirstName')?.value ?? '',
      last_name: document.getElementById('modalLastName')?.value ?? '',
      card_no: document.getElementById('modalCardNo')?.value ?? '',
      order_by_id: document.getElementById('modalOrderById')?.value ?? '',
      gender: document.getElementById('modalGender').value,
      birthday: document.getElementById('modalBirthday').value,
      appointment_date: document.getElementById('modalAppointmentDate').value,
      employment_status: document.getElementById('modalStatus').value,
      department: document.getElementById('modalDept').value,
      role: document.getElementById('modalRole').value,
      user_group: document.getElementById('modalUserGroup')?.value || '',
      shift_id: parseInt(document.getElementById('modalShiftId')?.value, 10) || 1,
      leave_category_id: leaveCatId,
      org_id: orgId,
      email: document.getElementById('modalEmail').value,
      phone: document.getElementById('modalPhone').value,
      photo: document.getElementById('modalPhotoData').value,
      is_active: document.getElementById('modalIsActive')?.checked ? 1 : 0,
      syncToDevice
    };

    try {
      showToast(syncToDevice ? 'Updating & syncing with biometric terminal...' : 'Saving employee...', 'info');
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Employee updated successfully!', 'success');
        // Clear cached leave balances so the newly assigned category balances are fetched fresh
        if (state.empRegistry && state.empRegistry.leaveBalances) {
          delete state.empRegistry.leaveBalances[userId];
        }
        closeEmployeeModal();
        await loadEmployees();
        // If this row was expanded, refresh its leave chips immediately
        if (typeof loadDossierLeaveBalances === 'function' && state.empRegistry?.expandedRows?.has(userId)) {
          loadDossierLeaveBalances(userId);
        }
        loadDashboardStats().catch(() => {});
        populateReportEmployeeDropdown().catch(() => {});
      } else {
        showToast(data.error || 'Failed to save', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btnSave) {
        btnSave.disabled = false;
        btnSave.style.opacity = '1';
      }
    }
  });
}

// Calculate age from birthday string (e.g. '1976.03.18' or '1976-03-18')
function calculateAge(birthdayStr) {
  if (!birthdayStr) return null;
  const clean = String(birthdayStr).trim().replace(/[.\/]/g, '-');
  const d = new Date(clean);
  if (isNaN(d.getTime())) return null;
  const diffMs = Date.now() - d.getTime();
  const ageDate = new Date(diffMs);
  const age = Math.abs(ageDate.getUTCFullYear() - 1970);
  return (age > 0 && age < 120) ? age : null;
}

function getEmpPageSizeNum() {
  const size = state.empRegistry.pageSize;
  if (size === 'all') return Math.max(1, (state.empRegistry.filteredList || []).length);
  return parseInt(size, 10) || 25;
}

function getEmpPageItems() {
  const list = state.empRegistry.filteredList || [];
  if (state.empRegistry.pageSize === 'all') return list;
  const size = getEmpPageSizeNum();
  const start = (state.empRegistry.currentPage - 1) * size;
  return list.slice(start, start + size);
}

function renderEmpColumnSelector() {
  const container = document.getElementById('empColumnsList');
  if (!container) return;
  const cols = state.empRegistry.columns || {};

  container.innerHTML = EMPLOYEE_COLUMNS_DEF.map(c => {
    const isChecked = cols[c.key] !== false;
    const isRequired = Boolean(c.required);
    return `
      <label style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; color: #334155; cursor: ${isRequired ? 'not-allowed' : 'pointer'}; padding: 4px 6px; border-radius: 4px; transition: background 0.1s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
        <span style="display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" class="emp-col-chk" data-col="${c.key}" ${isChecked ? 'checked' : ''} ${isRequired ? 'disabled' : ''} style="cursor: pointer; accent-color: #1d4ed8;">
          <span style="${isRequired ? 'font-weight: 600; color: #1e293b;' : ''}">${escapeHtml(c.label)}</span>
        </span>
        ${isRequired ? '<span style="font-size: 0.68rem; background: #e2e8f0; color: #475569; padding: 1px 4px; border-radius: 4px; font-weight: 600;">Fixed</span>' : ''}
      </label>
    `;
  }).join('');

  container.querySelectorAll('.emp-col-chk:not([disabled])').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const colKey = e.target.getAttribute('data-col');
      state.empRegistry.columns[colKey] = e.target.checked;
      saveEmpColumns(state.empRegistry.columns);
      updateEmpColumnsBadge();
      renderEmployeesTable();
    });
  });

  updateEmpColumnsBadge();
}

function updateEmpColumnsBadge() {
  const badge = document.getElementById('empColumnsCountBadge');
  if (!badge) return;
  const cols = state.empRegistry.columns || {};
  let count = 0;
  EMPLOYEE_COLUMNS_DEF.forEach(c => {
    if (cols[c.key] !== false) count++;
  });
  badge.textContent = count;
}

function executeSelectAllEmpColumns() {
  EMPLOYEE_COLUMNS_DEF.forEach(c => {
    state.empRegistry.columns[c.key] = true;
  });
  saveEmpColumns(state.empRegistry.columns);
  updateEmpColumnsBadge();
  renderEmpColumnSelector();
  renderEmployeesTable();
}
window.executeSelectAllEmpColumns = executeSelectAllEmpColumns;

function executeResetEmpColumns() {
  const def = {};
  EMPLOYEE_COLUMNS_DEF.forEach(c => { def[c.key] = c.default; });
  state.empRegistry.columns = def;
  saveEmpColumns(state.empRegistry.columns);
  updateEmpColumnsBadge();
  renderEmpColumnSelector();
  renderEmployeesTable();
}
window.executeResetEmpColumns = executeResetEmpColumns;

function applyEmployeeFilters() {
  const reg = state.empRegistry;
  let list = [...(reg.rawList || [])];

  // 1. Status Filter (All, Active, Inactive)
  if (reg.statusFilter === 'active') {
    list = list.filter(e => e.is_active !== 0);
  } else if (reg.statusFilter === 'inactive') {
    list = list.filter(e => e.is_active === 0);
  }

  // 2. Search Query (debounced across multiple fields)
  if (reg.searchQuery) {
    const q = reg.searchQuery.toLowerCase().trim();
    list = list.filter(e => {
      return (
        String(e.user_id || '').toLowerCase().includes(q) ||
        String(e.employee_service_id || '').toLowerCase().includes(q) ||
        String(e.nic || '').toLowerCase().includes(q) ||
        String(e.name || '').toLowerCase().includes(q) ||
        String(e.first_name || '').toLowerCase().includes(q) ||
        String(e.last_name || '').toLowerCase().includes(q) ||
        String(e.department || '').toLowerCase().includes(q) ||
        String(e.role || '').toLowerCase().includes(q) ||
        String(e.phone || '').toLowerCase().includes(q) ||
        String(e.email || '').toLowerCase().includes(q) ||
        String(e.card_no || '').toLowerCase().includes(q) ||
        String(e.user_group || '').toLowerCase().includes(q)
      );
    });
  }

  // 3. Department
  if (reg.deptFilter && reg.deptFilter !== 'all') {
    list = list.filter(e => String(e.department || '').toLowerCase() === reg.deptFilter.toLowerCase());
  }

  // 4. Role
  if (reg.roleFilter && reg.roleFilter !== 'all') {
    list = list.filter(e => String(e.role || '').toLowerCase() === reg.roleFilter.toLowerCase());
  }

  // 5. Employment Status Type
  if (reg.statusTypeFilter && reg.statusTypeFilter !== 'all') {
    list = list.filter(e => String(e.employment_status || '').toLowerCase() === reg.statusTypeFilter.toLowerCase());
  }

  // 6. Assigned Shift
  if (reg.shiftFilter && reg.shiftFilter !== 'all') {
    list = list.filter(e => String(e.shift_id || 1) === String(reg.shiftFilter));
  }

  // 7. Gender
  if (reg.genderFilter && reg.genderFilter !== 'all') {
    list = list.filter(e => String(e.gender || '').toLowerCase() === reg.genderFilter.toLowerCase());
  }

  // 8. RFID Card
  if (reg.cardFilter === 'has_card') {
    list = list.filter(e => e.card_no && String(e.card_no).trim() !== '' && String(e.card_no).trim() !== '0');
  } else if (reg.cardFilter === 'no_card') {
    list = list.filter(e => !e.card_no || String(e.card_no).trim() === '' || String(e.card_no).trim() === '0');
  }

  // User Defined Group Filter
  if (reg.groupFilter && reg.groupFilter !== 'all') {
    if (reg.groupFilter === 'unassigned') {
      list = list.filter(e => !e.user_group || String(e.user_group).trim() === '');
    } else {
      list = list.filter(e => String(e.user_group || '').toLowerCase() === reg.groupFilter.toLowerCase());
    }
  }

  // 9. Activity
  if (reg.activityFilter === 'has_punches') {
    list = list.filter(e => (e.total_punches || 0) > 0);
  } else if (reg.activityFilter === 'no_punches') {
    list = list.filter(e => (e.total_punches || 0) === 0);
  }

  // 10. Sort By
  const sort = reg.sortBy || 'user_id_asc';
  list.sort((a, b) => {
    switch (sort) {
      case 'user_id_asc':
        return (parseInt(a.user_id, 10) || 0) - (parseInt(b.user_id, 10) || 0) || String(a.user_id).localeCompare(String(b.user_id));
      case 'user_id_desc':
        return (parseInt(b.user_id, 10) || 0) - (parseInt(a.user_id, 10) || 0) || String(b.user_id).localeCompare(String(a.user_id));
      case 'name_asc':
        return String(a.name || '').localeCompare(String(b.name || ''));
      case 'name_desc':
        return String(b.name || '').localeCompare(String(a.name || ''));
      case 'service_id_asc':
        return String(a.employee_service_id || '').localeCompare(String(b.employee_service_id || ''));
      case 'punches_desc':
        return (b.total_punches || 0) - (a.total_punches || 0);
      case 'punches_asc':
        return (a.total_punches || 0) - (b.total_punches || 0);
      case 'last_seen_desc':
        return String(b.last_seen || '').localeCompare(String(a.last_seen || ''));
      case 'appointment_desc':
        return String(b.appointment_date || '').localeCompare(String(a.appointment_date || ''));
      default:
        return (parseInt(a.user_id, 10) || 0) - (parseInt(b.user_id, 10) || 0);
    }
  });

  reg.filteredList = list;

  // Active filter count calculation
  let activeFilterCount = 0;
  if (reg.statusFilter !== 'all') activeFilterCount++;
  if (reg.searchQuery) activeFilterCount++;
  if (reg.deptFilter !== 'all') activeFilterCount++;
  if (reg.roleFilter !== 'all') activeFilterCount++;
  if (reg.statusTypeFilter !== 'all') activeFilterCount++;
  if (reg.shiftFilter !== 'all') activeFilterCount++;
  if (reg.genderFilter !== 'all') activeFilterCount++;
  if (reg.cardFilter !== 'all') activeFilterCount++;
  if (reg.activityFilter !== 'all') activeFilterCount++;
  if (reg.groupFilter && reg.groupFilter !== 'all') activeFilterCount++;

  const badge = document.getElementById('empActiveFiltersBadge');
  if (badge) {
    if (activeFilterCount > 0) {
      badge.textContent = activeFilterCount;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }

  const filterText = document.getElementById('empActiveFiltersText');
  if (filterText) {
    filterText.textContent = activeFilterCount > 0 ? `${activeFilterCount} filter(s) currently active` : 'No active filters';
  }

  const summary = document.getElementById('empResultSummary');
  if (summary) {
    const totalRaw = (reg.rawList || []).length;
    if (list.length === totalRaw) {
      summary.textContent = `Showing all ${totalRaw} employees`;
    } else {
      summary.textContent = `Showing ${list.length} of ${totalRaw} employees (Filtered)`;
    }
  }
}

function updateEmpPaginationUI(startIdx, endIdx, total, curPage, totalPages) {
  const info = document.getElementById('empPaginationInfo');
  if (info) {
    const rawTotal = (state.empRegistry.rawList || []).length;
    if (total === 0) {
      info.textContent = 'Showing 0 of 0 employees';
    } else if (total === rawTotal) {
      info.textContent = `Showing ${startIdx + 1} to ${endIdx} of ${total} employees (Page ${curPage} of ${totalPages})`;
    } else {
      info.textContent = `Showing ${startIdx + 1} to ${endIdx} of ${total} employees (Filtered from ${rawTotal} total)`;
    }
  }

  const btnFirst = document.getElementById('btnEmpFirstPage');
  const btnPrev = document.getElementById('btnEmpPrevPage');
  const btnNext = document.getElementById('btnEmpNextPage');
  const btnLast = document.getElementById('btnEmpLastPage');

  if (btnFirst) btnFirst.disabled = (curPage <= 1);
  if (btnPrev) btnPrev.disabled = (curPage <= 1);
  if (btnNext) btnNext.disabled = (curPage >= totalPages);
  if (btnLast) btnLast.disabled = (curPage >= totalPages);

  const pagesWrap = document.getElementById('empPaginationPages');
  if (pagesWrap) {
    if (totalPages <= 1) {
      pagesWrap.innerHTML = '';
      return;
    }

    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (curPage > 3) pages.push('...');
      const start = Math.max(2, curPage - 1);
      const end = Math.min(totalPages - 1, curPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (curPage < totalPages - 2) pages.push('...');
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }

    pagesWrap.innerHTML = pages.map(p => {
      if (p === '...') return `<span class="pagination-ellipsis">&hellip;</span>`;
      const isActive = p === curPage;
      return `<button type="button" class="pagination-num-btn ${isActive ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }).join('');

    pagesWrap.querySelectorAll('.pagination-num-btn').forEach(b => {
      b.addEventListener('click', () => {
        const pageNum = parseInt(b.getAttribute('data-page'), 10);
        if (pageNum && pageNum !== state.empRegistry.currentPage) {
          state.empRegistry.currentPage = pageNum;
          renderEmployeesTable();
        }
      });
    });
  }
}

function renderEmployeesTable() {
  const tbody = document.getElementById('employeesTableBody');
  const headRow = document.getElementById('employeesTableHeadRow');
  if (!tbody) return;

  const cols = state.empRegistry.columns || {};
  const activeCols = EMPLOYEE_COLUMNS_DEF.filter(c => cols[c.key] !== false);
  const visibleColCount = activeCols.length;

  // Set sticky offset properties for table
  const hasSelect = activeCols.some(c => c.key === 'select');
  const hasExpand = activeCols.some(c => c.key === 'expand');
  const empTable = document.getElementById('employeesTable');
  if (empTable) {
    const expandLeft = hasSelect ? 40 : 0;
    const nameLeft = (hasSelect ? 40 : 0) + (hasExpand ? 44 : 0);
    empTable.style.setProperty('--sticky-expand-left', `${expandLeft}px`);
    empTable.style.setProperty('--sticky-name-left', `${nameLeft}px`);
  }

  // Render Table Headers
  if (headRow) {
    headRow.innerHTML = activeCols.map(c => {
      let align = 'left';
      let stickyClass = '';
      if (c.key === 'select') {
        return `<th data-col="select" class="col-sticky-select" style="text-align: center; width: 40px; min-width: 40px; max-width: 40px;"><input type="checkbox" id="empSelectAllPage" style="cursor: pointer; width: 16px; height: 16px;" title="Select all on this page"></th>`;
      }
      if (c.key === 'expand') { align = 'center'; stickyClass = 'col-sticky-expand'; }
      if (c.key === 'name') { stickyClass = 'col-sticky-name'; }
      if (c.key === 'actions') align = 'center';
      if (c.key === 'gender') align = 'center';
      if (c.key === 'group') align = 'center';
      if (c.key === 'status') align = 'center';
      return `<th data-col="${c.key}" class="${stickyClass}" style="text-align:${align};">${escapeHtml(c.label)}</th>`;
    }).join('');
  }

  const list = state.empRegistry.filteredList || [];
  const total = list.length;
  const pageSize = getEmpPageSizeNum();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // Keep currentPage in valid bounds
  if (state.empRegistry.currentPage > totalPages) {
    state.empRegistry.currentPage = totalPages;
  }
  if (state.empRegistry.currentPage < 1) {
    state.empRegistry.currentPage = 1;
  }
  const curPage = state.empRegistry.currentPage;
  const pageItems = getEmpPageItems();

  // Update Expand All button text
  const expandBtnText = document.getElementById('btnToggleExpandAllText');
  if (expandBtnText) {
    const allExpanded = pageItems.length > 0 && pageItems.every(emp => state.empRegistry.expandedRows.has(emp.user_id));
    expandBtnText.textContent = allExpanded ? 'Collapse All' : 'Expand All';
  }

  // If no records found
  if (pageItems.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="${visibleColCount}" class="text-center py-5">
          <div style="font-size: 1.1rem; font-weight: 600; color: #475569; margin-bottom: 6px;">No employees matching criteria</div>
          <div class="text-muted" style="font-size: 0.85rem; margin-bottom: 12px;">Try adjusting your search query or reset the filters.</div>
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('btnResetEmpFilters')?.click()">Reset All Filters</button>
        </td>
      </tr>
    `;
    updateEmpPaginationUI(0, 0, 0, 1, 1);
    return;
  }

  // Render Rows
  const rowsHtml = [];
  pageItems.forEach((emp) => {
    const isExpanded = state.empRegistry.expandedRows.has(emp.user_id);
    const isActive = emp.is_active !== 0;
    const cleanTitle = (emp.title && String(emp.title).trim() !== '-') ? String(emp.title).trim() : '';
    const displayName = [cleanTitle, emp.name].filter(Boolean).join(' ') || 'Unassigned';
    const age = calculateAge(emp.birthday);

    const avatarHtml = emp.photo
      ? `<img src="${emp.photo}" class="table-avatar-img" alt="Photo" onerror="this.outerHTML='<span class=\\'table-avatar-initial\\'>${String(emp.user_id).slice(-2)}</span>'">`
      : `<span class="table-avatar-initial">${String(emp.user_id).slice(-2)}</span>`;

    const genderBadge = emp.gender === 'Male'
      ? `<span class="badge-tag" style="background:#eff6ff;color:#2563eb;font-weight:600;">Male ♂</span>`
      : (emp.gender === 'Female' ? `<span class="badge-tag" style="background:#fdf2f8;color:#db2777;font-weight:600;">Female ♀</span>` : '<span class="text-muted">-</span>');

    const statusBadge = emp.employment_status === 'Permanent'
      ? `<span class="badge-on-time" style="font-size:0.75rem;">Permanent</span>`
      : (emp.employment_status ? `<span class="badge-tag" style="font-size:0.75rem;">${escapeHtml(emp.employment_status)}</span>` : '<span class="text-muted">-</span>');

    const activeBadge = isActive
      ? `<button class="btn-toggle-active" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-newstatus="0" style="border:1px solid #bbf7d0; background:#f0fdf4; color:#16a34a; font-weight:700; font-size:0.75rem; padding:3px 8px; border-radius:12px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:all 0.15s;" title="Click to mark Inactive">
          <span style="display:inline-block; width:7px; height:7px; border-radius:50%; background:#22c55e;"></span> Active
        </button>`
      : `<button class="btn-toggle-active" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-newstatus="1" style="border:1px solid #e2e8f0; background:#f8fafc; color:#64748b; font-weight:700; font-size:0.75rem; padding:3px 8px; border-radius:12px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:all 0.15s;" title="Click to mark Active">
          <span style="display:inline-block; width:7px; height:7px; border-radius:50%; background:#94a3b8;"></span> Inactive
        </button>`;

    // Build cells according to activeCols
    const cellsHtml = activeCols.map(c => {
      switch (c.key) {
        case 'select': {
          const isChecked = state.empRegistry.selectedUserIds && state.empRegistry.selectedUserIds.has(String(emp.user_id));
          return `
            <td class="col-sticky-select" data-col="select" style="text-align: center; width: 40px; min-width: 40px; max-width: 40px;">
              <input type="checkbox" class="emp-row-select" data-userid="${emp.user_id}" ${isChecked ? 'checked' : ''} style="cursor: pointer; width: 16px; height: 16px;">
            </td>
          `;
        }
        case 'expand':
          return `
            <td class="col-sticky-expand" data-col="expand" style="text-align: center; width: 44px;">
              <button type="button" class="emp-expand-btn ${isExpanded ? 'expanded' : ''}" data-userid="${emp.user_id}" title="${isExpanded ? 'Collapse Dossier' : 'Expand Full Dossier'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </td>
          `;
        case 'user_id':
          return `<td data-col="user_id" class="font-mono"><strong>${emp.user_id}</strong></td>`;
        case 'service_id':
          return `<td data-col="service_id" class="font-mono" style="font-weight:600; color:var(--primary);">${escapeHtml(emp.employee_service_id || '-')}</td>`;
        case 'nic':
          return `<td data-col="nic" class="font-mono text-muted" style="font-size:0.85rem;">${escapeHtml(emp.nic || '-')}</td>`;
        case 'name':
          return `
            <td class="col-sticky-name" data-col="name">
              <div class="table-user-cell">
                ${avatarHtml}
                <div>
                  <div class="cell-primary">${escapeHtml(displayName)}</div>
                  ${emp.department || emp.role ? `<div class="cell-sub">${escapeHtml(emp.department || 'General')} • ${escapeHtml(emp.role || 'Staff')}</div>` : ''}
                </div>
              </div>
            </td>
          `;
        case 'gender':
          return `<td data-col="gender" style="text-align: center;">${genderBadge}</td>`;
        case 'department':
          return `<td data-col="department"><span class="cell-primary">${escapeHtml(emp.department || 'General')}</span></td>`;
        case 'role':
          return `<td data-col="role"><span class="cell-primary">${escapeHtml(emp.role || 'Staff')}</span></td>`;
        case 'group': {
          const gName = emp.user_group && String(emp.user_group).trim();
          if (gName) {
            const grpObj = (state.employeeGroups || []).find(g => (g.name || '').toLowerCase() === gName.toLowerCase());
            const gColor = grpObj?.color || '#0284c7';
            return `
              <td data-col="group" style="text-align: center;">
                <span class="badge" style="background: ${gColor}18; color: ${gColor}; border: 1px solid ${gColor}45; font-weight: 700; padding: 3px 8px; border-radius: 12px; font-size: 0.75rem; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;">
                  <span style="width: 6px; height: 6px; border-radius: 50%; background: ${gColor}; display: inline-block;"></span>
                  ${escapeHtml(gName)}
                </span>
              </td>
            `;
          }
          return `<td data-col="group" style="text-align: center;"><span class="text-muted" style="font-size:0.8rem;">-</span></td>`;
        }
        case 'employment_status':
          return `<td data-col="employment_status">${statusBadge}</td>`;
        case 'appointment_date':
          return `<td data-col="appointment_date" class="font-mono text-muted" style="font-size:0.85rem;">${escapeHtml(emp.appointment_date || '-')}</td>`;
        case 'birthday':
          return `
            <td data-col="birthday">
              <div class="font-mono" style="font-size:0.85rem;">${escapeHtml(emp.birthday || '-')}</div>
              ${age ? `<div class="cell-sub text-muted">${age} yrs</div>` : ''}
            </td>
          `;
        case 'phone':
          return `
            <td data-col="phone" class="font-mono">
              ${emp.phone ? `<a href="tel:${escapeHtml(emp.phone)}" style="color:inherit; text-decoration:none;">${escapeHtml(emp.phone)}</a>` : '<span class="text-muted">-</span>'}
            </td>
          `;
        case 'email':
          return `
            <td data-col="email">
              ${emp.email ? `<a href="mailto:${escapeHtml(emp.email)}" style="color:#1d4ed8; text-decoration:none;">${escapeHtml(emp.email)}</a>` : '<span class="text-muted">-</span>'}
            </td>
          `;
        case 'card_no':
          return `
            <td data-col="card_no" class="font-mono">
              ${emp.card_no && String(emp.card_no).trim() !== '' && String(emp.card_no).trim() !== '0' ? `<span class="badge-tag">💳 ${escapeHtml(emp.card_no)}</span>` : '<span class="text-muted">-</span>'}
            </td>
          `;
        case 'shift':
          return `
            <td data-col="shift">
              <span class="badge-shift-pill" title="${emp.shift_start || ''} - ${emp.shift_end || ''}">
                <span class="badge-shift-dot" style="background: ${emp.shift_color || '#1d4ed8'};"></span>
                ${escapeHtml(emp.shift_name || 'General Shift')}
              </span>
            </td>
          `;
        case 'leave_category': {
          const empCat = (state.leaveCategories || []).find(c => c.id === (emp.leave_category_id || 1));
          const catName = emp.leave_category_name || (empCat ? empCat.name : 'Permanent');
          const catColor = emp.leave_category_color || (empCat ? empCat.color : '#2563eb');
          return `
            <td data-col="leave_category">
              <span class="badge" style="background: ${catColor}15; color: ${catColor}; border: 1px solid ${catColor}40; font-weight: 600; padding: 3px 9px; border-radius: 12px; font-size: 0.76rem; display: inline-flex; align-items: center; gap: 5px;">
                <span style="width: 7px; height: 7px; border-radius: 50%; background: ${catColor}; display: inline-block;"></span>
                ${escapeHtml(catName)}
              </span>
            </td>
          `;
        }
        case 'punches':
          return `
            <td data-col="punches">
              <div class="cell-primary"><span class="badge-tag">${emp.total_punches || 0} punches</span></div>
              <div class="cell-sub text-muted" style="font-family:monospace; font-size:0.75rem;">${emp.last_seen ? emp.last_seen.slice(0, 16) : 'Never'}</div>
            </td>
          `;
        case 'status':
          return `<td data-col="status" style="text-align: center;">${activeBadge}</td>`;
        case 'actions':
          return `
            <td data-col="actions" style="text-align: center;">
              <div style="display: flex; gap: 4px; align-items: center; justify-content: center;">
                <button type="button" class="btn btn-sm btn-outline btn-edit-emp" data-userid="${emp.user_id}" data-emp='${JSON.stringify(emp).replace(/'/g, "&apos;")}'>
                  Edit
                </button>
                <button type="button" class="btn btn-sm btn-outline btn-sync-single" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-role="${escapeHtml(emp.role || 'Staff')}" title="Sync this user to SpeedFace device">
                  Sync
                </button>
                <button type="button" class="btn btn-sm btn-outline btn-delete-emp" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-dept="${escapeHtml(emp.department || '')}" data-role="${escapeHtml(emp.role || '')}" title="Delete this employee" style="color: #ef4444; border-color: #fca5a5;">
                  Delete
                </button>
              </div>
            </td>
          `;
        default:
          return `<td>-</td>`;
      }
    }).join('');

    rowsHtml.push(`
      <tr class="emp-table-row ${isExpanded ? 'emp-row-expanded' : ''}" style="${!isActive ? 'opacity: 0.7; background: #fafafa;' : ''}">
        ${cellsHtml}
      </tr>
    `);

    // If expanded, insert the Full Employee Dossier child row
    if (isExpanded) {
      rowsHtml.push(`
        <tr class="emp-dossier-row" id="dossier_${emp.user_id}">
          <td colspan="${visibleColCount}">
            <div class="emp-dossier-wrapper">
              <div class="emp-dossier-grid">
                <!-- 1. Personal & Identity Card -->
                <div class="emp-dossier-card">
                  <h4>👤 Personal &amp; Identity</h4>
                  <div class="emp-dossier-list">
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Full Name:</span><span class="emp-dossier-val">${escapeHtml(displayName)}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">First / Last Name:</span><span class="emp-dossier-val">${escapeHtml(emp.first_name || '-')} ${escapeHtml(emp.last_name || '')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">NIC / Identity:</span><span class="emp-dossier-val font-mono">${escapeHtml(emp.nic || '-')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Gender:</span><span class="emp-dossier-val">${emp.gender || '-'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Birthday / Age:</span><span class="emp-dossier-val font-mono">${emp.birthday || '-'}${age ? ` (${age} yrs)` : ''}</span></div>
                  </div>
                </div>

                <!-- 2. Employment & Service Card -->
                <div class="emp-dossier-card">
                  <h4>🏢 Employment &amp; Service</h4>
                  <div class="emp-dossier-list">
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Service ID:</span><span class="emp-dossier-val font-mono">${escapeHtml(emp.employee_service_id || '-')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Department:</span><span class="emp-dossier-val">${escapeHtml(emp.department || 'General')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Designation / Role:</span><span class="emp-dossier-val">${escapeHtml(emp.role || 'Staff')}</span></div>
                <div class="emp-dossier-item"><span class="emp-dossier-label">User Group:</span><span class="emp-dossier-val">${emp.user_group ? `<span class="badge-tag" style="background:#0284c718; color:#0284c7; border:1px solid #0284c740; font-weight:700;">🏷️ ${escapeHtml(emp.user_group)}</span>` : '<span class="text-muted">Unassigned</span>'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Employment Status:</span><span class="emp-dossier-val">${escapeHtml(emp.employment_status || 'Permanent')}</span></div>
                    <div class="emp-dossier-item">
                      <span class="emp-dossier-label">Leave Policy:</span>
                      <span class="emp-dossier-val">
                        ${(() => {
                          const empCat = (state.leaveCategories || []).find(c => c.id === (emp.leave_category_id || 1));
                          const catName = emp.leave_category_name || (empCat ? empCat.name : 'Permanent');
                          const catColor = emp.leave_category_color || (empCat ? empCat.color : '#2563eb');
                          return `<span class="badge" style="background:${catColor}15; color:${catColor}; border:1px solid ${catColor}40; font-weight:600; padding:2px 8px; border-radius:10px; font-size:0.75rem;"><span style="width:6px; height:6px; border-radius:50%; background:${catColor}; display:inline-block; margin-right:4px;"></span>${escapeHtml(catName)}</span>`;
                        })()}
                      </span>
                    </div>
                    <div class="emp-dossier-item">
                      <span class="emp-dossier-label">Leave Balances:</span>
                      <span class="emp-dossier-val" id="dossierLeaveBal_${emp.user_id}">
                        ${(() => {
                          const cached = state.empRegistry.leaveBalances && state.empRegistry.leaveBalances[emp.user_id];
                          if (cached && typeof renderLeaveBalanceChips === 'function') {
                            return renderLeaveBalanceChips(cached);
                          }
                          return `<span class="text-muted" style="font-size:0.75rem;">Loading balances...</span>`;
                        })()}
                      </span>
                    </div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Appointment Date:</span><span class="emp-dossier-val font-mono">${escapeHtml(emp.appointment_date || '-')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Order Rank:</span><span class="emp-dossier-val font-mono">${escapeHtml(emp.order_by_id || '-')}</span></div>
                  </div>
                </div>

                <!-- 3. Terminal & Biometrics Card -->
                <div class="emp-dossier-card">
                  <h4>⚡ Biometrics &amp; Shift</h4>
                  <div class="emp-dossier-list">
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Fingerprint User ID:</span><span class="emp-dossier-val font-mono"><strong>${emp.user_id}</strong></span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Assigned Shift:</span><span class="emp-dossier-val">${escapeHtml(emp.shift_name || 'General Shift')}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Shift Hours:</span><span class="emp-dossier-val font-mono">${emp.shift_start || '08:30'} - ${emp.shift_end || '16:30'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">RFID Badge No:</span><span class="emp-dossier-val font-mono">${emp.card_no || 'None'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Total Punches:</span><span class="emp-dossier-val"><span class="badge-tag">${emp.total_punches || 0}</span></span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Last Punch:</span><span class="emp-dossier-val font-mono" style="font-size:0.78rem;">${emp.last_seen || 'Never'}</span></div>
                  </div>
                </div>

                <!-- 4. Contact & Quick Actions Card -->
                <div class="emp-dossier-card">
                  <h4>📞 Contact &amp; Actions</h4>
                  <div class="emp-dossier-list">
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Mobile / Phone:</span><span class="emp-dossier-val font-mono">${emp.phone ? `<a href="tel:${escapeHtml(emp.phone)}">${escapeHtml(emp.phone)}</a>` : '-'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Email:</span><span class="emp-dossier-val">${emp.email ? `<a href="mailto:${escapeHtml(emp.email)}">${escapeHtml(emp.email)}</a>` : '-'}</span></div>
                    <div class="emp-dossier-item"><span class="emp-dossier-label">Active Status:</span><span class="emp-dossier-val">${isActive ? '🟢 Active' : '⚪ Inactive'}</span></div>
                  </div>
                  <div class="emp-dossier-actions">
                    <button type="button" class="btn btn-sm btn-outline btn-dossier-logs" data-userid="${emp.user_id}" title="View Attendance Logs for User ${emp.user_id}">
                      📋 View Logs
                    </button>
                    <button type="button" class="btn btn-sm btn-outline btn-dossier-report" data-userid="${emp.user_id}" title="Generate Individual Timesheet Report">
                      📊 Timesheet
                    </button>
                    <button type="button" class="btn btn-sm btn-outline btn-dossier-edit" data-userid="${emp.user_id}" data-emp='${JSON.stringify(emp).replace(/'/g, "&apos;")}'>
                      ✏️ Edit Details
                    </button>
                    <button type="button" class="btn btn-sm btn-primary btn-dossier-sync" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-role="${escapeHtml(emp.role || 'Staff')}">
                      🔄 Sync to Device
                    </button>
                    <button type="button" class="btn btn-sm btn-outline btn-delete-emp" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-dept="${escapeHtml(emp.department || '')}" data-role="${escapeHtml(emp.role || '')}" style="color: #ef4444; border-color: #fca5a5;" title="Delete this employee">
                      🗑️ Delete Employee
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      `);
    }
  });

  tbody.innerHTML = rowsHtml.join('');

  // Update Pagination Controls
  const startIdx = state.empRegistry.pageSize === 'all' ? 0 : (curPage - 1) * pageSize;
  const endIdx = state.empRegistry.pageSize === 'all' ? total : Math.min(startIdx + pageSize, total);
  updateEmpPaginationUI(startIdx, endIdx, total, curPage, totalPages);

  // Attach event listeners to rows and buttons
  attachEmployeeRowListeners();
}

function attachEmployeeRowListeners() {
  // Trigger leave balances loader for any currently expanded rows
  if (state.empRegistry.expandedRows && state.empRegistry.expandedRows.size > 0) {
    state.empRegistry.expandedRows.forEach(uId => {
      loadDossierLeaveBalances(uId);
    });
  }

  // Expand button listener
  document.querySelectorAll('.emp-expand-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const userId = btn.getAttribute('data-userid');
      if (state.empRegistry.expandedRows.has(userId)) {
        state.empRegistry.expandedRows.delete(userId);
      } else {
        state.empRegistry.expandedRows.add(userId);
      }
      renderEmployeesTable();
    });
  });

  // Edit employee button listener
  document.querySelectorAll('.btn-edit-emp, .btn-dossier-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      let emp = null;
      const uId = btn.getAttribute('data-userid');
      if (uId && state.empRegistry?.rawList) {
        emp = state.empRegistry.rawList.find(x => String(x.user_id) === String(uId));
      }
      if (!emp) {
        try {
          const raw = btn.getAttribute('data-emp');
          if (raw) emp = JSON.parse(raw);
        } catch (parseErr) {
          console.error('Error parsing data-emp attribute:', parseErr);
        }
      }
      if (emp) {
        openEmployeeModal(emp);
      } else {
        showToast('Could not load employee details for editing', 'error');
      }
    });
  });

  // Active toggle button listener
  document.querySelectorAll('.btn-toggle-active').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const userId = btn.getAttribute('data-userid');
      const name = btn.getAttribute('data-name');
      const newStatus = btn.getAttribute('data-newstatus');
      const statusLabel = newStatus === '1' ? 'Active' : 'Inactive';
      btn.disabled = true;
      btn.style.opacity = '0.5';

      try {
        const res = await fetch(`/api/employees/${userId}/toggle-active`, {
          method: 'POST',
          headers: getApiAuthHeaders()
        });
        const data = await res.json();
        if (data.success) {
          showToast(`User ${userId} (${name || 'Employee'}) marked as ${statusLabel}`, 'success');
          await loadEmployees();
          await populateReportEmployeeDropdown();
        } else {
          showToast(data.error || 'Failed to update status', 'error');
          btn.disabled = false;
          btn.style.opacity = '1';
        }
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
        btn.style.opacity = '1';
      }
    });
  });

  // Single sync button listener
  document.querySelectorAll('.btn-sync-single, .btn-dossier-sync').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const userId = btn.getAttribute('data-userid');
      const name = btn.getAttribute('data-name');
      const role = btn.getAttribute('data-role');

      showToast(`Syncing User ${userId} (${name || 'Employee'}) to SpeedFace...`, 'info');
      try {
        const res = await fetch('/api/employees', {
          method: 'POST',
          headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ user_id: userId, name, role, org_id: getActiveOrgFilter(), syncToDevice: true })
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message, 'success');
        } else {
          showToast(data.error || 'Sync failed', 'error');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  // Dossier shortcut: Jump to attendance records for this user
  document.querySelectorAll('.btn-dossier-logs').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const uid = btn.getAttribute('data-userid');
      switchTab('tab-records');
      const searchInput = document.getElementById('recordSearchInput');
      if (searchInput) {
        searchInput.value = uid;
        state.records.search = uid;
        state.records.page = 1;
        loadRecords();
      }
    });
  });

  // Dossier shortcut: Jump to report timesheet for this user
  document.querySelectorAll('.btn-dossier-report').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const uid = btn.getAttribute('data-userid');
      switchTab('tab-reports');
      const scopeSingle = document.getElementById('reportScopeSingle');
      const empSelect = document.getElementById('reportEmployeeSelect');
      if (scopeSingle) scopeSingle.checked = true;
      state.report.scope = 'single';
      state.report.userId = uid;
      if (empSelect) empSelect.value = uid;
      loadReportData();
    });
  });

  // Delete employee button listener
  document.querySelectorAll('.btn-delete-emp').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const userId = btn.getAttribute('data-userid');
      const name = btn.getAttribute('data-name');
      const dept = btn.getAttribute('data-dept');
      const role = btn.getAttribute('data-role');
      openDeleteEmployeeModal({ user_id: userId, name, department: dept, role });
    });
  });

  // Employee Row Selection Checkboxes
  document.querySelectorAll('.emp-row-select').forEach(chk => {
    chk.addEventListener('change', (e) => {
      e.stopPropagation();
      const uId = String(chk.getAttribute('data-userid'));
      if (chk.checked) {
        state.empRegistry.selectedUserIds.add(uId);
      } else {
        state.empRegistry.selectedUserIds.delete(uId);
      }
      updateEmpSelectionBar();
    });
  });

  // Table Header Select All Checkbox
  const selectAll = document.getElementById('empSelectAllPage');
  if (selectAll) {
    selectAll.onchange = (e) => {
      const isChecked = e.target.checked;
      const pageItems = getEmpPageItems();
      pageItems.forEach(emp => {
        const uId = String(emp.user_id);
        if (isChecked) {
          state.empRegistry.selectedUserIds.add(uId);
        } else {
          state.empRegistry.selectedUserIds.delete(uId);
        }
      });
      document.querySelectorAll('.emp-row-select').forEach(chk => {
        chk.checked = isChecked;
      });
      updateEmpSelectionBar();
    };
  }

  updateEmpSelectionBar();
}

async function loadEmployees() {
  if (typeof loadEmployeeGroups === 'function' && (!state.employeeGroups || state.employeeGroups.length === 0)) {
    await loadEmployeeGroups().catch(() => {});
  }
  if (!state.leaveCategories || state.leaveCategories.length === 0) {
    await loadLeaveCategories().catch(() => {});
  }
  const tbody = document.getElementById('employeesTableBody');
  if (!state.empRegistry.rawList || state.empRegistry.rawList.length === 0) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="18" class="text-center py-4">Loading employee list...</td></tr>`;
  }

  try {
    const org = getActiveOrgFilter();
    const url = (org && org !== 'ALL') ? `/api/employees?status=all&orgId=${encodeURIComponent(org)}` : '/api/employees?status=all';
    const res = await fetch(url, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    state.empRegistry.rawList = data.employees || [];

    // Update status count chips in card header
    if (data.counts) {
      const elAll = document.getElementById('empCountAll');
      const elAct = document.getElementById('empCountActive');
      const elInact = document.getElementById('empCountInactive');
      if (elAll) elAll.textContent = data.counts.total ?? 0;
      if (elAct) elAct.textContent = data.counts.active ?? 0;
      if (elInact) elInact.textContent = data.counts.inactive ?? 0;
    }

    // Dynamically populate user groups dropdown
    const grpFilterSelect = document.getElementById('filterEmpGroup');
    if (grpFilterSelect) {
      const currentGrp = grpFilterSelect.value;
      let optHtml = '<option value="all">All Groups</option><option value="unassigned">-- Unassigned --</option>';
      (state.employeeGroups || []).forEach(g => {
        optHtml += `<option value="${escapeHtml(g.name)}">🏷️ ${escapeHtml(g.name)} (${g.member_count || 0})</option>`;
      });
      grpFilterSelect.innerHTML = optHtml;
      if (currentGrp) grpFilterSelect.value = currentGrp;
    }

    // Dynamically populate department dropdown
    const deptSelect = document.getElementById('filterEmpDept');
    if (deptSelect) {
      const currentDept = deptSelect.value;
      const depts = Array.from(new Set(state.empRegistry.rawList.map(e => (e.department || '').trim()).filter(Boolean))).sort();
      deptSelect.innerHTML = '<option value="all">All Departments</option>' +
        depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      if (currentDept && depts.includes(currentDept)) deptSelect.value = currentDept;
    }

    // Dynamically populate roles dropdown
    const roleSelect = document.getElementById('filterEmpRole');
    if (roleSelect) {
      const currentRole = roleSelect.value;
      const roles = Array.from(new Set(state.empRegistry.rawList.map(e => (e.role || '').trim()).filter(Boolean))).sort();
      roleSelect.innerHTML = '<option value="all">All Roles</option>' +
        roles.map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');
      if (currentRole && roles.includes(currentRole)) roleSelect.value = currentRole;
    }

    // Dynamically populate shifts dropdown
    const shiftSelect = document.getElementById('filterEmpShift');
    if (shiftSelect && state.shifts && state.shifts.length > 0) {
      const currentShift = shiftSelect.value;
      shiftSelect.innerHTML = '<option value="all">All Shifts</option>' +
        state.shifts.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
      if (currentShift) shiftSelect.value = currentShift;
    }

    // Apply filters and render table
    applyEmployeeFilters();
    renderEmployeesTable();
    renderEmpColumnSelector();
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="18" class="text-center py-4 text-danger">Error loading employees: ${escapeHtml(err.message)}</td></tr>`;
  }
}

async function openEmployeeModal(emp) {
  const userIdInput = document.getElementById('modalUserId');
  if (userIdInput) {
    userIdInput.value = emp.user_id;
    userIdInput.readOnly = true;
    userIdInput.style.background = '';
  }
  document.getElementById('modalServiceId').value = emp.employee_service_id || '';
  document.getElementById('modalNic').value = emp.nic || '';
  const cleanTitle = (emp.title && String(emp.title).trim() !== '-') ? String(emp.title).trim() : '';
  document.getElementById('modalTitleSelect').value = cleanTitle;
  document.getElementById('modalName').value = emp.name || '';
  const fnEl = document.getElementById('modalFirstName'); if (fnEl) fnEl.value = emp.first_name || '';
  const lnEl = document.getElementById('modalLastName'); if (lnEl) lnEl.value = emp.last_name || '';
  const cardEl = document.getElementById('modalCardNo'); if (cardEl) cardEl.value = (emp.card_no && String(emp.card_no).trim() !== '0') ? emp.card_no : '';
  const ordEl = document.getElementById('modalOrderById'); if (ordEl) ordEl.value = (emp.order_by_id && String(emp.order_by_id).trim() !== '-') ? emp.order_by_id : '';
  document.getElementById('modalGender').value = emp.gender || '';
  document.getElementById('modalBirthday').value = emp.birthday || '';
  document.getElementById('modalAppointmentDate').value = emp.appointment_date || '';
  document.getElementById('modalStatus').value = emp.employment_status || 'Permanent';
  _populateEmployeeDeptAndRoleDropdowns(emp.department || 'General', emp.role || 'Staff');
  const grpSelect = document.getElementById('modalUserGroup');
  if (grpSelect) {
    const curVal = emp.user_group || '';
    let optHtml = '<option value="">-- No Group Assigned --</option>';
    (state.employeeGroups || []).forEach(g => {
      optHtml += `<option value="${escapeHtml(g.name)}" ${(g.name||'').toLowerCase() === curVal.toLowerCase() ? 'selected' : ''}>🏷️ ${escapeHtml(g.name)}</option>`;
    });
    if (curVal && !(state.employeeGroups || []).some(g => (g.name||'').toLowerCase() === curVal.toLowerCase())) {
      optHtml += `<option value="${escapeHtml(curVal)}" selected>🏷️ ${escapeHtml(curVal)}</option>`;
    }
    grpSelect.innerHTML = optHtml;
    grpSelect.value = curVal;
  }
  document.getElementById('modalEmail').value = emp.email || '';
  document.getElementById('modalPhone').value = emp.phone || '';

  const orgSelect = document.getElementById('modalOrgId');
  if (orgSelect) {
    const fallbackOrg = getActiveOrgFilter();
    const rawTarget = (emp.org_id || (fallbackOrg && fallbackOrg !== 'ALL' ? fallbackOrg : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    if (!Array.from(orgSelect.options).some(o => o.value === rawTarget)) {
      const opt = document.createElement('option');
      opt.value = rawTarget;
      opt.textContent = rawTarget;
      orgSelect.appendChild(opt);
    }
    const role = String(state.currentUser?.role || '').toLowerCase();
    const canChooseOrg = !state.currentUser || role === 'admin' || role === 'super_admin' || (window.RBAC && window.RBAC.isSuperAdmin());
    if (!canChooseOrg && state.currentUser?.orgId && state.currentUser.orgId !== 'ALL') {
      const userOrg = String(state.currentUser.orgId).trim().toUpperCase();
      if (!Array.from(orgSelect.options).some(o => o.value === userOrg)) {
        const opt = document.createElement('option');
        opt.value = userOrg;
        opt.textContent = userOrg;
        orgSelect.appendChild(opt);
      }
      orgSelect.value = userOrg;
      orgSelect.disabled = true;
    } else {
      orgSelect.value = rawTarget;
      orgSelect.disabled = false;
    }
  }

  const isStaffUser = (state.currentUser && state.currentUser.role === 'staff');
  const btnSaveModal = document.getElementById('btnModalSave');
  if (btnSaveModal) btnSaveModal.style.display = isStaffUser ? 'none' : 'inline-flex';
  const modalDelBtn = document.getElementById('btnModalDeleteEmployee');
  if (modalDelBtn && isStaffUser) modalDelBtn.style.display = 'none';

  const chkActive = document.getElementById('modalIsActive');
  if (chkActive) {
    chkActive.checked = (emp.is_active !== 0);
  }

  // Populate shift select
  if (!state.shifts || state.shifts.length === 0) {
    await loadShifts().catch(() => {});
  }
  // Populate leave category select
  if (!state.leaveCategories || state.leaveCategories.length === 0) {
    await loadLeaveCategories().catch(() => {});
  }

  const leaveSelect = document.getElementById('modalLeaveCategoryId');
  if (leaveSelect) {
    const selectedCatId = Number(emp.leave_category_id || 1);
    if (state.leaveCategories && state.leaveCategories.length > 0) {
      leaveSelect.innerHTML = state.leaveCategories.map((c) => `
        <option value="${c.id}" ${Number(c.id) === selectedCatId ? 'selected' : ''}>
          ${escapeHtml(c.name)} ${c.is_default ? '(Default)' : ''}
        </option>
      `).join('');
      leaveSelect.value = String(selectedCatId);
    } else {
      leaveSelect.innerHTML = '<option value="1">Permanent (Default)</option>';
    }
  }

  const shiftSelect = document.getElementById('modalShiftId');
  if (shiftSelect) {
    const selectedShiftId = Number(emp.shift_id || 1);
    if (state.shifts && state.shifts.length > 0) {
      shiftSelect.innerHTML = state.shifts.map((s) => `
        <option value="${s.id}" ${Number(s.id) === selectedShiftId ? 'selected' : ''}>
          ${escapeHtml(s.name)} (${s.start_time} - ${s.end_time})
        </option>
      `).join('');
      shiftSelect.value = String(selectedShiftId);
    } else {
      shiftSelect.innerHTML = '<option value="1">General Shift</option>';
    }
  }

  const photoImg = document.getElementById('modalPhotoImg');
  const photoPlaceholder = document.getElementById('modalPhotoPlaceholder');
  const photoData = document.getElementById('modalPhotoData');
  const btnRemovePhoto = document.getElementById('btnRemovePhoto');

  if (emp.photo) {
    photoImg.src = emp.photo;
    photoImg.style.display = 'block';
    photoPlaceholder.style.display = 'none';
    photoData.value = emp.photo;
    if (btnRemovePhoto) btnRemovePhoto.style.display = 'inline-block';
  } else {
    photoImg.src = '';
    photoImg.style.display = 'none';
    photoPlaceholder.style.display = 'block';
    photoPlaceholder.textContent = String(emp.user_id).slice(-2);
    photoData.value = '';
    if (btnRemovePhoto) btnRemovePhoto.style.display = 'none';
  }

  document.getElementById('modalTitle').textContent = `Edit User ${emp.user_id} (${emp.name || 'Unassigned'})`;

  // Show Delete button in modal footer for existing employees
  const modalDeleteBtn = document.getElementById('btnModalDeleteEmployee');
  if (modalDeleteBtn) {
    modalDeleteBtn.style.display = 'inline-flex';
    modalDeleteBtn.onclick = () => {
      closeEmployeeModal();
      openDeleteEmployeeModal(emp);
    };
  }

  const modal = document.getElementById('employeeModal');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
  }
}

function closeEmployeeModal() {
  const modal = document.getElementById('employeeModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

// Global reference for employee being deleted
let currentDeleteEmp = null;

function openDeleteEmployeeModal(emp) {
  if (!emp) return;
  currentDeleteEmp = emp;
  const nameEl = document.getElementById('deleteEmpNameDisplay');
  const idEl = document.getElementById('deleteEmpIdDisplay');
  const deptEl = document.getElementById('deleteEmpDeptDisplay');
  const roleEl = document.getElementById('deleteEmpRoleDisplay');

  if (nameEl) nameEl.textContent = emp.name || 'Unnamed Employee';
  if (idEl) idEl.textContent = emp.user_id;
  if (deptEl) deptEl.textContent = emp.department || 'General';
  if (roleEl) roleEl.textContent = emp.role || 'Staff';

  const checkDev = document.getElementById('checkDeleteFromDevice');
  const checkAtt = document.getElementById('checkDeleteAttendance');
  if (checkDev) checkDev.checked = true;
  if (checkAtt) checkAtt.checked = false;

  const modal = document.getElementById('deleteEmployeeModal');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}

function closeDeleteEmployeeModal() {
  const modal = document.getElementById('deleteEmployeeModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
  currentDeleteEmp = null;
}

// ==========================================
// MULTI-TERMINAL MANAGEMENT & FLEET STATUS MONITOR
// ==========================================

let terminalsCache = [];

// ==========================================
// SIDEBAR TERMINALS FLEET STACK STATUS VIEW
// ==========================================

function renderSidebarTerminals(terminalsList, kpi) {
  const stack = document.getElementById('sidebarTerminalsStack');
  const countBadge = document.getElementById('sidebarTerminalsCount');
  if (!stack) return;

  const list = Array.isArray(terminalsList) ? terminalsList : (terminalsCache || []);
  const total = list.length;
  const online = list.filter(t => t.status === 'ONLINE' && t.is_enabled !== 0).length;

  if (countBadge) {
    if (total === 0) {
      countBadge.textContent = '0 Terminals';
      countBadge.className = 'sidebar-terminals-count';
    } else {
      countBadge.textContent = `${online}/${total} Online`;
      if (online === total) {
        countBadge.className = 'sidebar-terminals-count all-online';
      } else if (online === 0) {
        countBadge.className = 'sidebar-terminals-count all-offline';
      } else {
        countBadge.className = 'sidebar-terminals-count has-offline';
      }
    }
  }

  if (total === 0) {
    stack.innerHTML = `
      <div class="sidebar-terminal-empty" onclick="if(typeof switchTab==='function')switchTab('tab-device')" title="Configure biometric terminals">
        <span>No terminals added</span>
        <span class="sidebar-terminal-add-link">+ Add</span>
      </div>
    `;
    return;
  }

  stack.innerHTML = list.map((t, idx) => {
    const isOnline = t.status === 'ONLINE';
    const isSyncing = t.status === 'SYNCING';
    const isConnecting = t.status === 'CONNECTING';
    const isEnabled = t.is_enabled !== 0;

    let dotClass = 'offline';
    let statusText = 'Offline';
    if (!isEnabled) {
      dotClass = 'disabled';
      statusText = 'Disabled';
    } else if (isOnline) {
      dotClass = 'online';
      statusText = 'Online';
    } else if (isSyncing) {
      dotClass = 'syncing';
      statusText = 'Syncing...';
    } else if (isConnecting) {
      dotClass = 'connecting';
      statusText = 'Connecting...';
    }

    const itemClass = !isEnabled ? 'is-disabled' : (isOnline ? 'is-online' : 'is-offline');
    const firstDotId = idx === 0 ? 'id="miniDeviceStatusDot"' : '';
    const firstIpId = idx === 0 ? 'id="miniDeviceIp"' : '';

    const detectedModel = (t.model && t.model !== 'Auto-Detect') ? t.model : '';
    let subMeta = escapeHtml(t.ip || '');
    if (detectedModel) {
      subMeta += ` · ${escapeHtml(detectedModel)}`;
    } else if (t.location) {
      subMeta += ` · ${escapeHtml(t.location)}`;
    }

    const titleAttr = `${escapeHtml(t.name)} (${escapeHtml(t.ip || '')}:${t.port || 4370}) - ${statusText}\nModel: ${escapeHtml(detectedModel || 'Auto-Detect')}\nLocation: ${escapeHtml(t.location || 'N/A')}\nClick to view terminal settings`;

    return `
      <div class="sidebar-terminal-item ${itemClass}" 
           onclick="selectTerminalFromSidebar(${t.id})" 
           title="${titleAttr}">
        <div class="sidebar-terminal-dot ${dotClass}" ${firstDotId}></div>
        <div class="sidebar-terminal-info">
          <div class="sidebar-terminal-name">${escapeHtml(t.name || 'Terminal')}</div>
          <div class="sidebar-terminal-meta" ${firstIpId}>${subMeta}</div>
        </div>
        <button type="button" 
                class="sidebar-terminal-sync-btn" 
                onclick="syncTerminalFromSidebar(event, ${t.id})" 
                title="Sync ${escapeHtml(t.name)} Now">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 12px; height: 12px;"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        </button>
      </div>
    `;
  }).join('');
}
window.renderSidebarTerminals = renderSidebarTerminals;

function selectTerminalFromSidebar(terminalId) {
  if (typeof switchTab === 'function') {
    switchTab('tab-device');
  }
  setTimeout(() => {
    const el = document.querySelector(`.terminal-card[data-terminal-id="${terminalId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
      el.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.4)';
      el.style.borderColor = '#0284c7';
      setTimeout(() => {
        el.style.boxShadow = '';
        el.style.borderColor = '';
      }, 2500);
    }
  }, 100);
}
window.selectTerminalFromSidebar = selectTerminalFromSidebar;

async function syncTerminalFromSidebar(event, terminalId) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const btn = event?.currentTarget;
  const icon = btn?.querySelector('svg');
  if (icon) icon.classList.add('spin');
  try {
    if (typeof syncSingleTerminal === 'function') {
      await syncSingleTerminal(terminalId);
    }
  } finally {
    if (icon) icon.classList.remove('spin');
  }
}
window.syncTerminalFromSidebar = syncTerminalFromSidebar;

async function syncAllTerminalsFromSidebar(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const icon = document.getElementById('quickSyncIcon');
  if (icon) icon.classList.add('spin');
  try {
    if (window.IS_CLOUD_MODE) {
      if (typeof triggerManualSync === 'function') await triggerManualSync();
    } else {
      if (typeof syncAllFleetTerminals === 'function') {
        await syncAllFleetTerminals();
      } else if (typeof triggerManualSync === 'function') {
        await triggerManualSync();
      }
    }
  } finally {
    if (icon) icon.classList.remove('spin');
  }
}
window.syncAllTerminalsFromSidebar = syncAllTerminalsFromSidebar;

async function loadTerminals() {
  const container = document.getElementById('terminalsGrid');
  const statTotal = document.getElementById('fleetStatTotal');
  const statOnline = document.getElementById('fleetStatOnline');
  const statOffline = document.getElementById('fleetStatOffline');
  const statAutoSync = document.getElementById('fleetStatAutoSync');

  try {
    const org = getActiveOrgFilter();
    const orgQ = (org && org !== 'ALL') ? `?orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/terminals${orgQ}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to load terminals');

    terminalsCache = data.terminals || [];
    const kpi = data.kpi || {};

    if (statTotal) statTotal.textContent = `${kpi.total || 0} Machine${(kpi.total || 0) === 1 ? '' : 's'}`;
    if (statOnline) statOnline.textContent = `${kpi.online || 0} Online`;
    if (statOffline) statOffline.textContent = `${kpi.offline || 0} Offline`;
    if (statAutoSync) {
      statAutoSync.textContent = kpi.autoSyncEnabled ? `Every ${kpi.autoSyncInterval || 60}s (Active)` : 'Disabled';
      statAutoSync.style.color = kpi.autoSyncEnabled ? '#0284c7' : '#94a3b8';
    }

    // Always update sidebar terminal status stack
    renderSidebarTerminals(terminalsCache, kpi);

    if (!container) return;

    if (terminalsCache.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px;">
          <div style="font-size: 2rem; margin-bottom: 8px;">📱</div>
          <h4 style="margin: 0 0 6px; color: #1e293b;">No Biometric Terminals Registered</h4>
          <p style="color: #64748b; font-size: 0.88rem; margin: 0 0 16px;">Add your SpeedFace-V5L or ZKTeco devices to monitor and sync attendance.</p>
          <button type="button" class="btn btn-sm btn-primary" onclick="window.openAddTerminalModal()">
            ➕ Add First Terminal
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = terminalsCache.map(t => {
      const isOnline = t.status === 'ONLINE';
      const isSyncing = t.status === 'SYNCING';
      const badgeClass = isOnline ? 'badge-in' : (isSyncing ? 'badge-warning' : 'badge-out');
      const badgeText = isOnline ? '🟢 ONLINE' : (isSyncing ? '🟡 SYNCING' : '🔴 OFFLINE');
      const dotPulse = isOnline ? '<span class="status-dot-pulse"></span> ' : '';

      let lastSeenStr = 'Never';
      if (t.last_seen) {
        try {
          const d = new Date(t.last_seen);
          lastSeenStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (' + d.toLocaleDateString() + ')';
        } catch (e) {}
      }

      let lastSyncStr = 'Never';
      if (t.last_sync) {
        try {
          const d = new Date(t.last_sync);
          lastSyncStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (' + d.toLocaleDateString() + ')';
        } catch (e) {}
      }

      return `
        <div class="terminal-card" data-terminal-id="${t.id}" style="${!t.is_enabled ? 'opacity: 0.65;' : ''}">
          <div class="terminal-card-header">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.25rem;">📱</span>
              <div>
                <strong style="font-size: 0.95rem; color: #0f172a; display: block;">${escapeHtml(t.name)}</strong>
                <div style="font-size: 0.74rem; color: #64748b;">${escapeHtml(t.location || 'Location Not Specified')}</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              ${!t.is_enabled ? '<span class="badge" style="background:#e2e8f0; color:#475569; font-size: 0.7rem;">DISABLED</span>' : ''}
              <span class="badge ${badgeClass}" style="font-weight: 700; font-size: 0.75rem;">${dotPulse}${badgeText}</span>
            </div>
          </div>
          <div class="terminal-card-body">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem;">
              <span style="color: #64748b; font-weight: 600;">IP &amp; TCP Port:</span>
              <span class="font-mono" style="font-weight: 700; background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 4px;">${escapeHtml(t.ip)}:${t.port}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem;">
              <span style="color: #64748b; font-weight: 600;">Hardware Model:</span>
              <span><strong>${escapeHtml(t.model || 'Auto-Detect')}</strong> ${t.serial_number ? '<span class="font-mono text-muted" style="font-size: 0.72rem;">(' + escapeHtml(t.serial_number) + ')</span>' : ''}</span>
            </div>
            ${t.firmware ? `
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem;">
              <span style="color: #64748b; font-weight: 600;">Firmware:</span>
              <span class="font-mono text-muted">${escapeHtml(t.firmware)}</span>
            </div>` : ''}
            <div class="terminal-metrics-row">
              <div>
                <div style="color: #64748b; font-size: 0.72rem; text-transform: uppercase; font-weight: 600;">Enrolled Users</div>
                <div style="font-size: 1.15rem; font-weight: 700; color: #0f172a;">${Number(t.user_count || 0).toLocaleString()}</div>
              </div>
              <div>
                <div style="color: #64748b; font-size: 0.72rem; text-transform: uppercase; font-weight: 600;">Stored Logs</div>
                <div style="font-size: 1.15rem; font-weight: 700; color: #0f172a;">${Number(t.log_count || 0).toLocaleString()}</div>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 0.76rem; color: #64748b; border-top: 1px dashed #e2e8f0; padding-top: 8px;">
              <span>Last Synced: <strong>${lastSyncStr}</strong></span>
              <span>Auto-Sync: <strong>${t.auto_sync ? 'Yes' : 'No'}</strong></span>
            </div>
          </div>
          <div class="terminal-card-footer" style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 6px; flex-wrap: wrap;">
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button class="btn btn-xs btn-primary btn-sync-term" data-id="${t.id}" title="Download records immediately">
                  ⚡ Sync Now
                </button>
                <button class="btn btn-xs btn-outline btn-test-term" data-id="${t.id}" title="Test connection">
                  📡 Test
                </button>
                <button class="btn btn-xs btn-outline btn-time-term" data-id="${t.id}" title="Sync terminal clock">
                  🕒 Time
                </button>
              </div>
              <div style="display: flex; gap: 6px;">
                <button class="btn btn-xs btn-outline btn-edit-term" data-id="${t.id}" title="Edit terminal configuration">
                  ✏️ Edit
                </button>
                <button class="btn btn-xs btn-danger-outline btn-del-term" data-id="${t.id}" title="Delete terminal">
                  🗑️
                </button>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 6px; border-top: 1px dashed #e2e8f0; padding-top: 6px;">
              <button class="btn btn-xs btn-outline btn-copy-emp-term" data-id="${t.id}" data-name="${escapeHtml(t.name)}" title="Copy enrolled employees from system database to this terminal">
                👥 Copy Employees
              </button>
              <button class="btn btn-xs btn-outline btn-clear-logs-term" data-id="${t.id}" data-name="${escapeHtml(t.name)}" data-logs="${t.log_count || 0}" style="border-color: #fca5a5; color: #dc2626;" title="Erase stored attendance records on this terminal's hardware buffer">
                🧹 Erase Device Logs
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Wire action buttons on cards
    container.querySelectorAll('.btn-sync-term').forEach(btn => {
      btn.addEventListener('click', () => syncSingleTerminal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-test-term').forEach(btn => {
      btn.addEventListener('click', () => testSingleTerminal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-time-term').forEach(btn => {
      btn.addEventListener('click', () => timeSyncTerminal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-edit-term').forEach(btn => {
      btn.addEventListener('click', () => openEditTerminalModal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-del-term').forEach(btn => {
      btn.addEventListener('click', () => deleteSingleTerminal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-copy-emp-term').forEach(btn => {
      btn.addEventListener('click', () => openPushEmployeesModal(btn.dataset.id));
    });
    container.querySelectorAll('.btn-clear-logs-term').forEach(btn => {
      btn.addEventListener('click', () => openEraseLogsModal(btn.dataset.id));
    });

  } catch (err) {
    if (container) {
      container.innerHTML = `<div class="alert alert-danger" style="grid-column:1/-1;">Failed to load biometric terminals: ${escapeHtml(err.message)}</div>`;
    }
    renderSidebarTerminals(terminalsCache || []);
  }
}

function setTerminalModelSelectValue(selectEl, modelValue) {
  if (!selectEl) return;
  const cleanVal = String(modelValue || '').trim() || 'Auto-Detect';
  let match = Array.from(selectEl.options).find(opt => opt.value.toLowerCase() === cleanVal.toLowerCase());
  if (!match) {
    const opt = document.createElement('option');
    opt.value = cleanVal;
    opt.textContent = `${cleanVal} (Auto-Detected)`;
    selectEl.appendChild(opt);
    match = opt;
  }
  selectEl.value = match.value;
}

// Modal open/close handlers
function openAddTerminalModal() {
  const modal = document.getElementById('modalTerminalForm');
  if (!modal) return;
  const title = document.getElementById('modalTerminalTitle');
  const form = document.getElementById('formTerminal');
  const testBadge = document.getElementById('terminalModalTestResult');

  if (form) form.reset();
  const idEl = document.getElementById('terminalFormId');
  if (idEl) idEl.value = '';
  const portEl = document.getElementById('terminalFormPort');
  if (portEl) portEl.value = '4370';
  const commEl = document.getElementById('terminalFormCommKey');
  if (commEl) commEl.value = '0';
  const modelEl = document.getElementById('terminalFormModel');
  setTerminalModelSelectValue(modelEl, 'Auto-Detect');
  const enEl = document.getElementById('terminalFormIsEnabled');
  if (enEl) enEl.checked = true;
  const autoEl = document.getElementById('terminalFormAutoSync');
  if (autoEl) autoEl.checked = true;
  if (title) title.textContent = 'Add Biometric Terminal';
  if (testBadge) testBadge.style.display = 'none';

  modal.classList.add('active');
}

async function openEditTerminalModal(id) {
  const modal = document.getElementById('modalTerminalForm');
  if (!modal) return;
  const title = document.getElementById('modalTerminalTitle');
  const testBadge = document.getElementById('terminalModalTestResult');

  let t = terminalsCache.find(x => String(x.id) === String(id));
  if (!t) {
    try {
      const res = await fetch(`/api/terminals/${id}`);
      const data = await res.json();
      if (data.success && data.terminal) {
        t = data.terminal;
      }
    } catch (e) {}
  }

  if (!t) {
    showToast('Terminal not found in cache', 'error');
    return;
  }

  const idEl = document.getElementById('terminalFormId');
  if (idEl) idEl.value = t.id;
  const nameEl = document.getElementById('terminalFormName');
  if (nameEl) nameEl.value = t.name || '';
  const ipEl = document.getElementById('terminalFormIp');
  if (ipEl) ipEl.value = t.ip || '';
  const portEl = document.getElementById('terminalFormPort');
  if (portEl) portEl.value = t.port || 4370;
  const commEl = document.getElementById('terminalFormCommKey');
  if (commEl) commEl.value = t.comm_key || '0';
  const modelEl = document.getElementById('terminalFormModel');
  setTerminalModelSelectValue(modelEl, t.model || 'Auto-Detect');
  const locEl = document.getElementById('terminalFormLocation');
  if (locEl) locEl.value = t.location || '';
  const enEl = document.getElementById('terminalFormIsEnabled');
  if (enEl) enEl.checked = t.is_enabled ? true : false;
  const autoEl = document.getElementById('terminalFormAutoSync');
  if (autoEl) autoEl.checked = t.auto_sync ? true : false;
  if (title) title.textContent = `Edit Terminal: ${t.name}`;
  if (testBadge) testBadge.style.display = 'none';

  modal.classList.add('active');
}

function closeTerminalModal() {
  const modal = document.getElementById('modalTerminalForm');
  if (modal) modal.classList.remove('active');
}

window.openAddTerminalModal = openAddTerminalModal;
window.openEditTerminalModal = openEditTerminalModal;
window.closeTerminalModal = closeTerminalModal;
window.loadTerminals = loadTerminals;
window.syncSingleTerminal = syncSingleTerminal;
window.syncAllFleetTerminals = syncAllFleetTerminals;
window.testSingleTerminal = testSingleTerminal;

async function testSingleTerminal(id) {
  const term = terminalsCache.find(x => String(x.id) === String(id));
  const name = term ? term.name : `Terminal #${id}`;
  try {
    showToast(`Testing connection to ${name}...`, 'info', 2500);
    const res = await fetch(`/api/terminals/${id}/test`, { method: 'POST' });
    const data = await res.json();
    if (data.success && data.online) {
      const idParts = [];
      if (data.model) idParts.push(`Model: ${data.model}`);
      if (data.serialNumber) idParts.push(`SN: ${data.serialNumber}`);
      const idStr = idParts.length > 0 ? ` — ${idParts.join(', ')}` : '';
      showToast(`✓ Connected to ${name} successfully! (IP: ${data.ip || term?.ip}${idStr})`, 'success', 4500);
    } else {
      showToast(`❌ Connection to ${name} failed: ${data.error || 'Reachable test failed'}`, 'error', 5000);
    }
    await loadTerminals();
  } catch (err) {
    showToast(`Test error: ${err.message}`, 'error');
  }
}

async function syncSingleTerminal(id) {
  const term = terminalsCache.find(x => String(x.id) === String(id));
  const name = term ? term.name : `Terminal #${id}`;
  try {
    showToast(`Downloading attendance records from ${name}...`, 'info', 4000);
    const res = await fetch(`/api/terminals/${id}/sync`, { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast(`✓ Synced ${name}! ${data.newRecords || 0} new records inserted. (Total on device: ${data.totalDeviceLogs || 0})`, 'success', 6000);
      await loadTerminals();
      if (typeof loadRecentSyncLogs === 'function') loadRecentSyncLogs();
      if (typeof loadAttendanceRecords === 'function') loadAttendanceRecords();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } else {
      showToast(`Sync failed for ${name}: ${data.error || data.message || 'Error'}`, 'error', 6000);
    }
  } catch (err) {
    showToast(`Sync error: ${err.message}`, 'error');
  }
}

async function timeSyncTerminal(id) {
  const term = terminalsCache.find(x => String(x.id) === String(id));
  const name = term ? term.name : `Terminal #${id}`;
  try {
    showToast(`Synchronizing clock on ${name}...`, 'info', 3000);
    const res = await fetch(`/api/terminals/${id}/time-sync`, { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast(`✓ Clock synchronized successfully on ${name}!`, 'success', 4000);
      await loadTerminals();
    } else {
      showToast(`Failed to sync time on ${name}: ${data.error || 'Error'}`, 'error', 5000);
    }
  } catch (err) {
    showToast(`Time sync error: ${err.message}`, 'error');
  }
}

async function deleteSingleTerminal(id) {
  const term = terminalsCache.find(x => String(x.id) === String(id));
  const name = term ? term.name : `Terminal #${id}`;
  if (!confirm(`Are you sure you want to remove "${name}" from the system?\n\nRecorded attendance logs will remain preserved in the database.`)) return;

  try {
    const res = await fetch(`/api/terminals/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast(`✓ Terminal "${name}" removed`, 'success');
      await loadTerminals();
    } else {
      showToast(data.error || 'Failed to remove terminal', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function syncAllFleetTerminals() {
  try {
    showToast('Starting fleet-wide synchronization across all active terminals...', 'info', 4000);
    const res = await fetch('/api/terminals/sync-all', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast('✓ Fleet synchronization complete!', 'success', 5000);
      await loadTerminals();
      if (typeof loadRecentSyncLogs === 'function') loadRecentSyncLogs();
      if (typeof loadAttendanceRecords === 'function') loadAttendanceRecords();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } else {
      showToast(data.error || data.message || 'Fleet sync failed', 'error');
    }
  } catch (err) {
    showToast('Fleet sync error: ' + err.message, 'error');
  }
}

async function testAllFleetTerminals() {
  try {
    showToast('Pinging all registered biometric terminals...', 'info', 3000);
    const res = await fetch('/api/terminals/test-all', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast(`✓ Fleet ping complete: ${data.online || 0} online, ${data.offline || 0} offline`, 'success', 4000);
      await loadTerminals();
    } else {
      showToast(data.error || 'Fleet ping failed', 'error');
    }
  } catch (err) {
    showToast('Ping error: ' + err.message, 'error');
  }
}

let isTerminalManagementInitialized = false;

function initTerminalManagement() {
  if (isTerminalManagementInitialized) return;
  isTerminalManagementInitialized = true;
  document.getElementById('btnRefreshTerminalsList')?.addEventListener('click', loadTerminals);
  document.getElementById('btnOpenAddTerminalModal')?.addEventListener('click', openAddTerminalModal);
  document.getElementById('btnCloseTerminalModal')?.addEventListener('click', closeTerminalModal);
  document.getElementById('btnCancelTerminalModal')?.addEventListener('click', closeTerminalModal);
  document.getElementById('modalTerminalFormBackdrop')?.addEventListener('click', closeTerminalModal);
  document.getElementById('modalTerminalForm')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalTerminalForm' || e.target.classList.contains('modal-backdrop')) closeTerminalModal();
  });

  document.getElementById('btnTestAllTerminals')?.addEventListener('click', testAllFleetTerminals);
  document.getElementById('btnSyncAllTerminals')?.addEventListener('click', syncAllFleetTerminals);

  // Form submit handler
  document.getElementById('formTerminal')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('terminalFormId')?.value;
    const name = document.getElementById('terminalFormName')?.value.trim();
    const ip = document.getElementById('terminalFormIp')?.value.trim();
    const port = parseInt(document.getElementById('terminalFormPort')?.value, 10) || 4370;
    const commKey = document.getElementById('terminalFormCommKey')?.value.trim() || '0';
    const model = document.getElementById('terminalFormModel')?.value;
    const location = document.getElementById('terminalFormLocation')?.value.trim();
    const isEnabled = document.getElementById('terminalFormIsEnabled')?.checked;
    const autoSync = document.getElementById('terminalFormAutoSync')?.checked;

    const payload = { name, ip, port, comm_key: commKey, model, location, is_enabled: isEnabled, auto_sync: autoSync };
    const btnSave = document.getElementById('btnSaveTerminal');
    const origHtml = btnSave ? btnSave.innerHTML : 'Save';

    try {
      if (btnSave) {
        btnSave.disabled = true;
        btnSave.innerHTML = '<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;"></span> Saving...';
      }

      const url = id ? `/api/terminals/${id}` : '/api/terminals';
      const method = id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        showToast(data.message || 'Terminal saved successfully!', 'success');
        closeTerminalModal();
        await loadTerminals();
      } else {
        showToast(data.error || 'Failed to save terminal', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btnSave) {
        btnSave.disabled = false;
        btnSave.innerHTML = origHtml;
      }
    }
  });

  // Modal in-form connection test
  document.getElementById('btnModalTestTerminal')?.addEventListener('click', async () => {
    const ip = document.getElementById('terminalFormIp')?.value.trim();
    const port = parseInt(document.getElementById('terminalFormPort')?.value, 10) || 4370;
    const badge = document.getElementById('terminalModalTestResult');

    if (!ip) {
      showToast('Please enter an IP address to test', 'warning');
      return;
    }

    if (badge) {
      badge.style.display = 'block';
      badge.style.background = '#eff6ff';
      badge.style.color = '#1d4ed8';
      badge.style.border = '1px solid #bfdbfe';
      badge.innerHTML = '<span class="spin" style="width:10px;height:10px;border:2px solid #1d4ed8;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Testing TCP connection to ' + ip + ':' + port + '...';
    }

    try {
      const res = await fetch('/api/device/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, port })
      });
      const data = await res.json();

      if (data.success && data.online) {
        if (data.model) {
          const modelEl = document.getElementById('terminalFormModel');
          setTerminalModelSelectValue(modelEl, data.model);
        }
        const detailParts = [`Machine reachable at ${ip}:${port}`];
        if (data.model) detailParts.push(`Detected Model: ${data.model}`);
        if (data.serialNumber) detailParts.push(`SN: ${data.serialNumber}`);
        if (data.firmware) detailParts.push(`FW: ${data.firmware}`);
        if (badge) {
          badge.style.background = '#dcfce7';
          badge.style.color = '#15803d';
          badge.style.border = '1px solid #bbf7d0';
          badge.textContent = `✓ Connection Successful! ${detailParts.join(' | ')}`;
        }
      } else {
        if (badge) {
          badge.style.background = '#fee2e2';
          badge.style.color = '#991b1b';
          badge.style.border = '1px solid #fecaca';
          badge.textContent = `❌ Connection Failed: ${data.error || 'Machine unreachable'}`;
        }
      }
    } catch (err) {
      if (badge) {
        badge.style.background = '#fee2e2';
        badge.style.color = '#991b1b';
        badge.textContent = '❌ Test Error: ' + err.message;
      }
    }
  });
}


// 5. Device Control & Diagnostics
let isDeviceControlInitialized = false;
async function initDeviceControl() {
  if (isDeviceControlInitialized) return;
  isDeviceControlInitialized = true;
  initTerminalManagement();
  document.getElementById('btnTestConn')?.addEventListener('click', testDeviceConnection);
  document.getElementById('btnActionSync')?.addEventListener('click', triggerManualSync);
  document.getElementById('btnActionStopSync')?.addEventListener('click', stopDeviceSync);
  initTimeSync();
  initFleetEmployeeAndLogManagement();
  document.getElementById('btnActionReboot')?.addEventListener('click', rebootDevice);

  // Network Interface change & refresh handlers
  document.getElementById('settingNetworkInterface')?.addEventListener('change', () => {
    updateInterfaceSubnetBadge();
  });

  document.getElementById('btnRefreshInterfaces')?.addEventListener('click', async () => {
    showToast('Scanning network adapters...', 'info');
    await loadNetworkInterfaces();
    showToast('Network adapters updated!', 'success');
  });

  // Device Connection Settings Form
  document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ifaceSelect = document.getElementById('settingNetworkInterface');
    const selectedIfaceName = ifaceSelect ? ifaceSelect.value : '';
    const selectedIfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || '';

    const elSettingIp = document.getElementById('settingIp');
    const elSettingPort = document.getElementById('settingPort');
    const payload = {
      device_ip: elSettingIp ? elSettingIp.value : undefined,
      device_port: elSettingPort ? elSettingPort.value : undefined,
      network_interface: selectedIfaceName,
      network_interface_ip: selectedIfaceIp,
      auto_sync_interval: document.getElementById('settingInterval')?.value || '60',
      auto_sync_enabled: document.getElementById('settingAutoSyncEnabled')?.checked !== false
    };

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...payload, orgId: getActiveOrgFilter() })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Device connection & network settings saved successfully!', 'success');
        loadDeviceControlData();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Organization & Report Letterhead Settings Form
  document.getElementById('orgSettingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      org_name: document.getElementById('settingOrgName')?.value || '',
      org_subtitle: document.getElementById('settingOrgSubtitle')?.value || '',
      org_website: document.getElementById('settingOrgWebsite')?.value || '',
      org_address: document.getElementById('settingOrgAddress')?.value || '',
      org_phone: document.getElementById('settingOrgPhone')?.value || '',
      org_email: document.getElementById('settingOrgEmail')?.value || '',
      org_footer: document.getElementById('settingOrgFooter')?.value || ''
    };

    try {
      showToast('Saving organization details...', 'info');
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...payload, orgId: getActiveOrgFilter() })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Organization details saved successfully!', 'success');
        state.org = { ...state.org, ...payload };
        prepareReportForPrint();
      } else {
        showToast(data.error || 'Failed to save organization settings', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Data Backup & Reset Handlers
  document.getElementById('btnDownloadBackup')?.addEventListener('click', () => {
    window.location.href = '/api/device/backup-download';
    showToast('Preparing full database backup JSON download...', 'info');
  });

  const resetModal = document.getElementById('resetDataModal');
  const confirmInput = document.getElementById('inputResetConfirmText');
  const confirmBtn = document.getElementById('btnConfirmResetData');
  const hintEl = document.getElementById('resetConfirmHint');
  const chkAtt = document.getElementById('chkResetAttendance');
  const chkEmp = document.getElementById('chkResetEmployees');
  const chkLog = document.getElementById('chkResetSyncLogs');
  const chkTerm = document.getElementById('chkClearTerminalLogs');
  const panelTermReset = document.getElementById('resetTerminalSelectionPanel');
  const listTermReset = document.getElementById('resetTerminalsList');
  const noticeTermReset = document.getElementById('resetTerminalsCountNotice');

  function populateResetTerminalsList() {
    if (!listTermReset) return;
    if (!terminalsCache || terminalsCache.length === 0) {
      const devIp = document.getElementById('settingIp')?.value || '192.168.10.15';
      listTermReset.innerHTML = `
        <label style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.82rem; padding: 6px 10px; border-radius: 6px; background: #fff; border: 1px solid #fed7d7; cursor: pointer; margin: 0;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" class="chk-reset-term-item" value="1" data-name="Default Terminal" checked style="cursor: pointer;">
            <span><strong>Default SpeedFace Terminal</strong> <span class="font-mono text-muted" style="font-size: 0.74rem;">(${escapeHtml(devIp)}:4370)</span></span>
          </div>
          <span class="badge" style="font-size: 0.7rem; background: #fee2e2; color: #991b1b;">Single Terminal</span>
        </label>
      `;
    } else {
      listTermReset.innerHTML = terminalsCache.map(t => {
        const logCount = Number(t.log_count || 0).toLocaleString();
        return `
          <label style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.82rem; padding: 6px 10px; border-radius: 6px; background: #fff; border: 1px solid #fed7d7; cursor: pointer; margin: 0;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" class="chk-reset-term-item" value="${t.id}" data-name="${escapeHtml(t.name)}" checked style="cursor: pointer;">
              <span><strong>${escapeHtml(t.name)}</strong> <span class="font-mono text-muted" style="font-size: 0.74rem;">(${escapeHtml(t.ip)}:${t.port})</span></span>
            </div>
            <span class="badge" style="font-size: 0.7rem; background: #fee2e2; color: #991b1b;">${logCount} logs</span>
          </label>
        `;
      }).join('');
    }

    listTermReset.querySelectorAll('.chk-reset-term-item').forEach(cb => {
      cb.addEventListener('change', () => {
        updateResetTerminalsCountNotice();
        updateResetModalValidation();
      });
    });

    updateResetTerminalsCountNotice();
  }

  function updateResetTerminalsCountNotice() {
    if (!noticeTermReset) return;
    const checkedItems = Array.from(document.querySelectorAll('.chk-reset-term-item:checked'));
    const totalCount = document.querySelectorAll('.chk-reset-term-item').length;
    if (checkedItems.length === 0) {
      noticeTermReset.textContent = '⚠️ No terminals selected. Select at least 1 terminal, or uncheck "Wipe Punch Logs".';
      noticeTermReset.style.color = '#dc2626';
    } else {
      noticeTermReset.textContent = `✓ ${checkedItems.length} of ${totalCount} terminal(s) selected for hardware buffer wipe.`;
      noticeTermReset.style.color = '#15803d';
    }
  }

  document.getElementById('btnResetSelectAllTerminals')?.addEventListener('click', () => {
    document.querySelectorAll('.chk-reset-term-item').forEach(cb => cb.checked = true);
    updateResetTerminalsCountNotice();
    updateResetModalValidation();
  });

  document.getElementById('btnResetDeselectAllTerminals')?.addEventListener('click', () => {
    document.querySelectorAll('.chk-reset-term-item').forEach(cb => cb.checked = false);
    updateResetTerminalsCountNotice();
    updateResetModalValidation();
  });

  function updateResetModalValidation() {
    if (!confirmBtn || !confirmInput) return;
    const hasCheckedItem = Boolean((chkAtt && chkAtt.checked) || (chkEmp && chkEmp.checked) || (chkLog && chkLog.checked) || (chkTerm && chkTerm.checked));
    const isTextMatch = (confirmInput.value.trim().toUpperCase() === 'RESET');

    if (!hasCheckedItem) {
      confirmBtn.disabled = true;
      if (hintEl) {
        hintEl.textContent = '⚠️ Please select at least one item above to reset.';
        hintEl.style.color = '#dc2626';
      }
      return;
    }

    if (chkTerm && chkTerm.checked) {
      const checkedTermCount = document.querySelectorAll('.chk-reset-term-item:checked').length;
      if (checkedTermCount === 0) {
        confirmBtn.disabled = true;
        if (hintEl) {
          hintEl.textContent = '⚠️ Please select at least one physical terminal to wipe, or uncheck Wipe Punch Logs.';
          hintEl.style.color = '#dc2626';
        }
        return;
      }
    }

    if (!isTextMatch) {
      confirmBtn.disabled = true;
      if (hintEl) {
        hintEl.textContent = 'Type RESET in capital letters to enable data wipe.';
        hintEl.style.color = '#64748b';
      }
      return;
    }

    // Both conditions valid
    confirmBtn.disabled = false;
    if (hintEl) {
      hintEl.textContent = '✅ Confirmation verified. Click the button to permanently wipe selected data.';
      hintEl.style.color = '#16a34a';
    }
  }

  document.getElementById('btnOpenResetModal')?.addEventListener('click', async () => {
    if (!resetModal) return;
    // Reset inputs
    if (confirmInput) confirmInput.value = '';
    if (chkAtt) chkAtt.checked = true;
    if (chkEmp) chkEmp.checked = true;
    if (chkLog) chkLog.checked = false;
    if (chkTerm) chkTerm.checked = false;
    if (panelTermReset) panelTermReset.style.display = 'none';

    // Populate multiple terminals list
    populateResetTerminalsList();

    // Refresh summary counts
    await loadDataResetSummary();

    updateResetModalValidation();
    resetModal.classList.add('active');
    setTimeout(() => confirmInput?.focus(), 100);
  });

  function closeResetModal() {
    resetModal?.classList.remove('active');
  }

  document.getElementById('btnResetDataModalClose')?.addEventListener('click', closeResetModal);
  document.getElementById('btnResetDataModalCancel')?.addEventListener('click', closeResetModal);
  document.getElementById('resetDataModalBackdrop')?.addEventListener('click', closeResetModal);

  confirmInput?.addEventListener('input', updateResetModalValidation);
  chkAtt?.addEventListener('change', updateResetModalValidation);
  chkEmp?.addEventListener('change', updateResetModalValidation);
  chkLog?.addEventListener('change', updateResetModalValidation);
  chkTerm?.addEventListener('change', () => {
    if (panelTermReset) {
      panelTermReset.style.display = chkTerm.checked ? 'block' : 'none';
    }
    updateResetTerminalsCountNotice();
    updateResetModalValidation();
  });

  confirmBtn?.addEventListener('click', async () => {
    const isTextMatch = (confirmInput?.value.trim().toUpperCase() === 'RESET');
    if (!isTextMatch) {
      showToast('Please type RESET to confirm data deletion.', 'error');
      return;
    }

    const selectedTermCheckboxes = Array.from(document.querySelectorAll('.chk-reset-term-item:checked'));
    const selectedTermIds = selectedTermCheckboxes.map(cb => cb.value);
    const selectedTermNames = selectedTermCheckboxes.map(cb => cb.dataset.name || `Terminal #${cb.value}`).join(', ');

    const payload = {
      resetAttendance: Boolean(chkAtt?.checked),
      resetEmployees: Boolean(chkEmp?.checked),
      resetSyncLogs: Boolean(chkLog?.checked),
      clearTerminalLogs: Boolean(chkTerm?.checked),
      terminalIds: selectedTermIds,
      confirmText: confirmInput.value.trim()
    };

    if (!payload.resetAttendance && !payload.resetEmployees && !payload.resetSyncLogs && !payload.clearTerminalLogs) {
      showToast('No reset options selected.', 'error');
      return;
    }

    // Hardware wipe confirmation
    if (payload.clearTerminalLogs) {
      if (selectedTermIds.length === 0) {
        showToast('Please select at least one physical terminal to wipe.', 'warning');
        return;
      }
      const hwConfirm = confirm(`WARNING: You have chosen to WIPE attendance logs from ${selectedTermIds.length} PHYSICAL hardware terminal(s):\n\n[ ${selectedTermNames} ]\n\nThis permanently clears the internal punch buffer via CMD_CLEAR_ATTLOG. Are you absolutely certain?`);
      if (!hwConfirm) return;
    }

    const originalBtnText = confirmBtn.innerHTML;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = `
      <span class="spin" style="display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;margin-right:6px;"></span>
      Purging Data...
    `;

    try {
      const res = await fetch('/api/device/reset-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset data');
      }

      closeResetModal();
      showToast(data.message || 'System data reset completed successfully!', 'success', 6000);

      if (data.terminalResult && data.terminalResult.success === false) {
        showToast(`Note: Hardware wipe warning: ${data.terminalResult.error || 'Terminal(s) unreachable'}`, 'warning', 7000);
      }

      // Reload relevant parts of the app
      await Promise.allSettled([
        loadDashboardStats(),
        loadRecords(),
        loadEmployees(),
        loadDeviceControlData(),
        loadTerminals()
      ]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = originalBtnText;
      updateResetModalValidation();
    }
  });

  // Production Diagnostics & System Health Listeners
  document.getElementById('btnRefreshHealth')?.addEventListener('click', async () => {
    showToast('Refreshing system diagnostics...', 'info');
    await loadSystemHealth();
    showToast('Diagnostics updated!', 'success');
  });

  document.getElementById('btnCreateSnapshotNow')?.addEventListener('click', () => {
    createDatabaseSnapshot();
  });

  document.getElementById('btnRefreshServerLogs')?.addEventListener('click', async () => {
    await loadSystemLogs();
    showToast('Logs refreshed!', 'info');
  });

  document.getElementById('btnClearLogView')?.addEventListener('click', () => {
    const consoleEl = document.getElementById('serverLogsConsole');
    if (consoleEl) consoleEl.textContent = 'Log view cleared. Click "Refresh Log" to reload latest entries.';
  });
}

async function loadNetworkInterfaces() {
  const select = document.getElementById('settingNetworkInterface');
  const ipHidden = document.getElementById('settingNetworkInterfaceIp');
  const devInterfaceVal = document.getElementById('devInterfaceVal');
  const guidePcIp = document.getElementById('guidePcIp');
  if (!select) return;

  try {
    const res = await fetch('/api/network-interfaces');
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    const interfaces = data.interfaces || [];
    const savedIface = data.selectedInterface;
    const savedIp = data.selectedInterfaceIp;

    select.innerHTML = '<option value="">-- Auto-Detect (System Default Route) --</option>' +
      interfaces.map((iface) => {
        const isMatch = iface.inSameSubnet ? ' [Recommended: Same Subnet 🎯]' : '';
        return `<option value="${escapeHtml(iface.name)}" data-ip="${escapeHtml(iface.ip)}" data-netmask="${escapeHtml(iface.netmask)}" data-in-subnet="${iface.inSameSubnet ? '1' : '0'}">
          ${escapeHtml(iface.name)} - ${escapeHtml(iface.ip)} (${escapeHtml(iface.netmask)})${isMatch}
        </option>`;
      }).join('');

    // Restore saved or auto-select matching interface
    let matchedOption = null;
    if (savedIface) {
      matchedOption = Array.from(select.options).find(o => o.value === savedIface);
    }
    if (!matchedOption && savedIp) {
      matchedOption = Array.from(select.options).find(o => o.getAttribute('data-ip') === savedIp);
    }
    // If not saved, auto-pick first interface that is in same subnet as device
    if (!matchedOption) {
      matchedOption = Array.from(select.options).find(o => o.getAttribute('data-in-subnet') === '1');
    }

    if (matchedOption) {
      select.value = matchedOption.value;
      const curIp = matchedOption.getAttribute('data-ip') || '';
      if (ipHidden) ipHidden.value = curIp;
      if (devInterfaceVal) devInterfaceVal.textContent = `${matchedOption.value} (${curIp})`;
      if (guidePcIp && curIp) guidePcIp.textContent = curIp;
    } else {
      if (devInterfaceVal) devInterfaceVal.textContent = 'Auto-Detect';
    }

    updateInterfaceSubnetBadge();
  } catch (err) {
    console.warn('Failed to load network interfaces:', err.message);
  }
}

function updateInterfaceSubnetBadge() {
  const select = document.getElementById('settingNetworkInterface');
  const ipHidden = document.getElementById('settingNetworkInterfaceIp');
  const badge = document.getElementById('interfaceSubnetBadge');
  const devInterfaceVal = document.getElementById('devInterfaceVal');
  const guidePcIp = document.getElementById('guidePcIp');
  const devIpInput = document.getElementById('settingIp');
  if (!select || !badge) return;

  const selectedOpt = select.selectedOptions[0];
  if (!selectedOpt || !selectedOpt.value) {
    if (ipHidden) ipHidden.value = '';
    if (devInterfaceVal) devInterfaceVal.textContent = 'Auto-Detect (Default)';
    badge.innerHTML = '<span class="badge-tag" style="background:#f1f5f9;color:#475569;">Using OS default gateway routing to communicate with device</span>';
    return;
  }

  const ifaceName = selectedOpt.value;
  const ifaceIp = selectedOpt.getAttribute('data-ip') || '';
  const inSubnet = selectedOpt.getAttribute('data-in-subnet') === '1';
  if (ipHidden) ipHidden.value = ifaceIp;
  if (devInterfaceVal) devInterfaceVal.textContent = `${ifaceName} (${ifaceIp})`;
  if (guidePcIp && ifaceIp) guidePcIp.textContent = ifaceIp;

  if (inSubnet) {
    badge.innerHTML = `<span class="badge-tag" style="background:#ecfdf5;color:#065f46;font-weight:600;">
      ✅ Optimal: Adapter ${escapeHtml(ifaceIp)} is on the same subnet as terminal (${escapeHtml(devIpInput?.value || '192.168.10.x')})
    </span>`;
  } else {
    badge.innerHTML = `<span class="badge-tag" style="background:#fffbeb;color:#b45309;">
      ⚠️ Note: Adapter IP (${escapeHtml(ifaceIp)}) is on a different subnet than terminal (${escapeHtml(devIpInput?.value || '')}). Ensure router routing exists.
    </span>`;
  }
}

async function loadDeviceControlData() {
  // 0. Load Multi-Terminal Fleet
  await loadTerminals();

  // 1. Load available network interfaces
  await loadNetworkInterfaces();

  // 2. Load partition-scoped settings
  await loadPartitionSettings();

  // Run connection test to populate live device metrics
  if (!window.IS_CLOUD_MODE) {
    testDeviceConnection();
    loadTimeSyncStatus(false);
  }
  loadSyncLogs();
}

async function loadDataResetSummary() {
  try {
    const org = getActiveOrgFilter();
    const orgQ = (org && org !== 'ALL') ? `?orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/device/data-summary${orgQ}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (!data.success) return;

    const attCount = Number(data.attendanceCount || 0).toLocaleString();
    const empCount = Number(data.employeeCount || 0).toLocaleString();
    const logCount = Number(data.syncLogCount || 0).toLocaleString();

    // Card stats
    const elAtt = document.getElementById('resetStatAttCount');
    const elEmp = document.getElementById('resetStatEmpCount');
    const elLog = document.getElementById('resetStatLogCount');
    if (elAtt) elAtt.textContent = attCount;
    if (elEmp) elEmp.textContent = empCount;
    if (elLog) elLog.textContent = logCount;

    // Modal stats
    const mAtt = document.getElementById('modalCountAttendance');
    const mEmp = document.getElementById('modalCountEmployees');
    const mLog = document.getElementById('modalCountSyncLogs');
    if (mAtt) mAtt.textContent = attCount;
    if (mEmp) mEmp.textContent = empCount;
    if (mLog) mLog.textContent = logCount;
  } catch (err) {
    console.error('Failed to load data reset summary:', err);
  }
}

async function testDeviceConnection() {
  if (window.IS_CLOUD_MODE) {
    showToast('In Cloud Version, direct terminal access is disabled. Data is loaded from Google Cloud Firestore.', 'info');
    return;
  }
  const ip = document.getElementById('settingIp')?.value || '192.168.10.15';
  const port = document.getElementById('settingPort')?.value || 4370;
  const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;

  try {
    const res = await fetch('/api/device/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip, port, interfaceIp })
    });
    const data = await res.json();

    const devOnlineBadge = document.getElementById('devOnlineBadge');
    const devStatusEl = document.getElementById('statDeviceStatus');
    const miniDot = document.getElementById('miniDeviceStatusDot');
    const isOnline = Boolean(data.success && data.online !== false);

    if (isOnline) {
      if (devOnlineBadge) {
        devOnlineBadge.className = 'badge badge-in';
        devOnlineBadge.textContent = '🟢 ONLINE';
      }
      if (devStatusEl) {
        devStatusEl.textContent = 'Online';
        devStatusEl.className = 'stat-value text-success';
      }
      if (miniDot) {
        miniDot.className = 'status-indicator online';
      }

      if (document.getElementById('devTimeVal')) document.getElementById('devTimeVal').textContent = data.deviceTime || 'Synced';
      if (document.getElementById('devUserCountVal')) document.getElementById('devUserCountVal').textContent = `${data.userCounts || 0} users`;
      if (document.getElementById('devLogCountVal')) document.getElementById('devLogCountVal').textContent = `${Number(data.logCounts || 0).toLocaleString()} records`;
      if (document.getElementById('devCapVal')) document.getElementById('devCapVal').textContent = `${Number(data.logCapacity || 0).toLocaleString()} capacity`;
      const ifaceMsg = interfaceIp ? ` (via ${interfaceIp})` : '';
      showToast(`Connected to SpeedFace at ${ip}:${port}${ifaceMsg}!`, 'success');
    } else {
      if (devOnlineBadge) {
        devOnlineBadge.className = 'badge badge-out';
        devOnlineBadge.textContent = '🔴 OFFLINE';
      }
      if (devStatusEl) {
        devStatusEl.textContent = 'Offline / Standby';
        devStatusEl.className = 'stat-value text-danger';
      }
      if (miniDot) {
        miniDot.className = 'status-indicator offline';
      }
      if (document.getElementById('devTimeVal')) document.getElementById('devTimeVal').textContent = 'Unreachable';
      showToast(`Could not reach device: ${data.error || 'Connection timed out'}`, 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ==========================================
// 6. Multi-Option Terminal Clock Time Synchronization (Server, Cloud, Manual, Online)
// ===================================================================================
let timeSyncModalInterval = null;
let lastKnownServerDate = null;
let lastKnownCloudDate = null;
let lastKnownOnlineDate = null;
let lastKnownDeviceDate = null;
let activeTimeSyncTerminalId = 'all';

function getSelectedTimeSyncTerminal() {
  const sel = document.getElementById('timeSyncTerminalSelect');
  const val = sel ? sel.value : activeTimeSyncTerminalId;
  if (!val || val === 'all') {
    return { id: 'all', name: 'All Registered Terminals', ip: null, port: null };
  }
  const term = terminalsCache.find(t => String(t.id) === String(val));
  return term || { id: val, name: `Terminal #${val}`, ip: null, port: null };
}

function populateTimeSyncTerminalSelect(preselectId = 'all') {
  const select = document.getElementById('timeSyncTerminalSelect');
  const metaEl = document.getElementById('timeSyncTerminalMeta');
  if (!select) return;

  activeTimeSyncTerminalId = String(preselectId);

  let optionsHtml = '<option value="all">🌐 All Active Terminals (Fleet Broadcast)</option>';
  if (Array.isArray(terminalsCache) && terminalsCache.length > 0) {
    optionsHtml += terminalsCache.map(t => {
      const isOnline = t.status === 'ONLINE';
      const statusIcon = isOnline ? '🟢' : '🔴';
      return `<option value="${t.id}">${statusIcon} ${escapeHtml(t.name)} (${escapeHtml(t.ip)}:${t.port || 4370})</option>`;
    }).join('');
  }

  select.innerHTML = optionsHtml;
  select.value = activeTimeSyncTerminalId;
  if (select.value !== activeTimeSyncTerminalId && terminalsCache.length > 0) {
    select.value = String(terminalsCache[0].id);
    activeTimeSyncTerminalId = select.value;
  }

  updateTimeSyncTerminalMeta();
}

function updateTimeSyncTerminalMeta() {
  const metaEl = document.getElementById('timeSyncTerminalMeta');
  if (!metaEl) return;
  const target = getSelectedTimeSyncTerminal();
  if (target.id === 'all') {
    const activeCount = terminalsCache.filter(t => t.is_enabled).length;
    metaEl.innerHTML = `<span class="badge" style="background:#e0f2fe; color:#0369a1; font-weight:700;">Broadcast Mode: ${activeCount} Active Machine${activeCount === 1 ? '' : 's'}</span>`;
  } else {
    metaEl.innerHTML = `<span class="badge" style="background:#f1f5f9; color:#334155; font-weight:600;">Hardware IP: ${escapeHtml(target.ip || '')}:${target.port || 4370}</span>`;
  }
}


// ==========================================
// Copy Employees to Terminal & Erase Terminal Records
// ==========================================
let activePushEmpTerminalId = 'all';
let activeEraseLogsTerminalId = 'all';

async function openPushEmployeesModal(targetId = 'all') {
  activePushEmpTerminalId = targetId || 'all';
  const modal = document.getElementById('modalPushEmployeesTerminal');
  if (!modal) return;

  const sel = document.getElementById('pushEmpTargetSelect');
  if (sel) {
    sel.innerHTML = '<option value="all">🌐 All Active Terminals (Fleet Broadcast)</option>';
    terminalsCache.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.name} (${t.ip}:${t.port}) - ${t.status || 'UNKNOWN'}`;
      sel.appendChild(opt);
    });
    sel.value = String(activePushEmpTerminalId);
  }

  updatePushEmpTargetMeta();

  // Fetch active employee count
  const badge = document.getElementById('pushEmpCountBadge');
  if (badge) badge.textContent = 'Loading...';
  try {
    const res = await fetch('/api/employees');
    const data = await res.json();
    const count = (data && Array.isArray(data.employees)) ? data.employees.length : (Array.isArray(data) ? data.length : 0);
    if (badge) badge.textContent = `${count} Active Employee${count === 1 ? '' : 's'}`;
  } catch (e) {
    if (badge) badge.textContent = 'Active Employees';
  }

  const statusBox = document.getElementById('pushEmpStatusBox');
  if (statusBox) statusBox.style.display = 'none';

  modal.classList.add('active');
}

function closePushEmployeesModal() {
  const modal = document.getElementById('modalPushEmployeesTerminal');
  if (modal) modal.classList.remove('active');
}

function updatePushEmpTargetMeta() {
  const meta = document.getElementById('pushEmpTargetMeta');
  const sel = document.getElementById('pushEmpTargetSelect');
  if (!meta || !sel) return;

  if (sel.value === 'all') {
    const activeCount = terminalsCache.filter(t => t.is_enabled).length;
    meta.textContent = `Push target: All ${activeCount} active fleet machines in parallel`;
    meta.style.color = '#0284c7';
  } else {
    const t = terminalsCache.find(x => String(x.id) === String(sel.value));
    if (t) {
      meta.textContent = `Push target: ${t.name} [IP ${t.ip}:${t.port}] (${t.model || 'SpeedFace-V5L'})`;
      meta.style.color = '#0284c7';
    } else {
      meta.textContent = '';
    }
  }
}

async function executePushEmployees() {
  const sel = document.getElementById('pushEmpTargetSelect');
  const targetId = sel ? sel.value : 'all';
  const btn = document.getElementById('btnExecutePushEmployees');
  const statusBox = document.getElementById('pushEmpStatusBox');
  const origHtml = btn ? btn.innerHTML : 'Copy Employees Now';

  try {
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Copying to Terminal...';
    }
    if (statusBox) {
      statusBox.style.display = 'block';
      statusBox.style.background = '#eff6ff';
      statusBox.style.border = '1px solid #bfdbfe';
      statusBox.style.color = '#1d4ed8';
      statusBox.innerHTML = '<span class="spin" style="width:12px;height:12px;border:2px solid #1d4ed8;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Connecting to biometric terminal(s) and writing user registers...';
    }

    const endpoint = targetId === 'all' ? '/api/terminals/push-employees-all' : `/api/terminals/${targetId}/push-employees`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.message || 'Successfully copied employees to terminal!';
      showToast(`✓ ${msg}`, 'success', 5000);
      if (statusBox) {
        statusBox.style.background = '#f0fdf4';
        statusBox.style.border = '1px solid #bbf7d0';
        statusBox.style.color = '#15803d';
        statusBox.innerHTML = `<strong>✓ Push Completed!</strong><div style="margin-top:4px;">${escapeHtml(msg)}</div>`;
      }
      await loadTerminals();
    } else {
      throw new Error(data.error || data.message || 'Push failed');
    }
  } catch (err) {
    showToast(`Push error: ${err.message}`, 'error', 5000);
    if (statusBox) {
      statusBox.style.background = '#fef2f2';
      statusBox.style.border = '1px solid #fecaca';
      statusBox.style.color = '#991b1b';
      statusBox.innerHTML = `<strong>❌ Push Failed:</strong><div style="margin-top:4px;">${escapeHtml(err.message)}</div>`;
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

async function openEraseLogsModal(targetId = 'all') {
  activeEraseLogsTerminalId = targetId || 'all';
  const modal = document.getElementById('modalEraseTerminalLogs');
  if (!modal) return;

  const sel = document.getElementById('eraseLogsTargetSelect');
  if (sel) {
    sel.innerHTML = '<option value="all">🌐 All Active Terminals (Fleet Wipe)</option>';
    terminalsCache.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.name} (${t.ip}:${t.port}) - ${Number(t.log_count || 0).toLocaleString()} logs`;
      sel.appendChild(opt);
    });
    sel.value = String(activeEraseLogsTerminalId);
  }

  updateEraseLogsTargetMeta();

  // Reset confirmation checkbox & button
  const chk = document.getElementById('chkConfirmEraseTerminalLogs');
  const btn = document.getElementById('btnExecuteEraseLogs');
  if (chk) chk.checked = false;
  if (btn) {
    btn.disabled = true;
    btn.style.opacity = '0.5';
  }

  const statusBox = document.getElementById('eraseLogsStatusBox');
  if (statusBox) statusBox.style.display = 'none';

  modal.classList.add('active');
}

function closeEraseLogsModal() {
  const modal = document.getElementById('modalEraseTerminalLogs');
  if (modal) modal.classList.remove('active');
}

function updateEraseLogsTargetMeta() {
  const meta = document.getElementById('eraseLogsTargetMeta');
  const sel = document.getElementById('eraseLogsTargetSelect');
  if (!meta || !sel) return;

  if (sel.value === 'all') {
    const totalStored = terminalsCache.reduce((sum, t) => sum + (Number(t.log_count) || 0), 0);
    meta.textContent = `Target: All active fleet terminals (${totalStored.toLocaleString()} stored logs across fleet)`;
  } else {
    const t = terminalsCache.find(x => String(x.id) === String(sel.value));
    if (t) {
      meta.textContent = `Target: ${t.name} [IP ${t.ip}:${t.port}] (${Number(t.log_count || 0).toLocaleString()} logs on device)`;
    } else {
      meta.textContent = '';
    }
  }
}

async function executeEraseLogs() {
  const sel = document.getElementById('eraseLogsTargetSelect');
  const targetId = sel ? sel.value : 'all';
  const chk = document.getElementById('chkConfirmEraseTerminalLogs');
  if (!chk || !chk.checked) {
    showToast('Please check the confirmation box to proceed with wiping records', 'warning');
    return;
  }

  const btn = document.getElementById('btnExecuteEraseLogs');
  const statusBox = document.getElementById('eraseLogsStatusBox');
  const origHtml = btn ? btn.innerHTML : 'Wipe Terminal Records Now';

  try {
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Sending Erase Command...';
    }
    if (statusBox) {
      statusBox.style.display = 'block';
      statusBox.style.background = '#fef2f2';
      statusBox.style.border = '1px solid #fecaca';
      statusBox.style.color = '#991b1b';
      statusBox.innerHTML = '<span class="spin" style="width:12px;height:12px;border:2px solid #991b1b;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Connecting to terminal and executing CMD_CLEAR_ATTLOG...';
    }

    const endpoint = targetId === 'all' ? '/api/terminals/clear-logs-all' : `/api/terminals/${targetId}/clear-logs`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.message || 'Terminal attendance records erased successfully!';
      showToast(`✓ ${msg}`, 'success', 5000);
      if (statusBox) {
        statusBox.style.background = '#f0fdf4';
        statusBox.style.border = '1px solid #bbf7d0';
        statusBox.style.color = '#15803d';
        statusBox.innerHTML = `<strong>✓ Records Erased Successfully!</strong><div style="margin-top:4px;">${escapeHtml(msg)}</div>`;
      }
      await loadTerminals();
    } else {
      throw new Error(data.error || data.message || 'Wipe failed');
    }
  } catch (err) {
    showToast(`Erase error: ${err.message}`, 'error', 5000);
    if (statusBox) {
      statusBox.style.background = '#fef2f2';
      statusBox.style.border = '1px solid #fecaca';
      statusBox.style.color = '#991b1b';
      statusBox.innerHTML = `<strong>❌ Erase Operation Failed:</strong><div style="margin-top:4px;">${escapeHtml(err.message)}</div>`;
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

let isFleetEmployeeAndLogManagementInitialized = false;

function initFleetEmployeeAndLogManagement() {
  if (isFleetEmployeeAndLogManagementInitialized) return;
  isFleetEmployeeAndLogManagementInitialized = true;
  // Toolbar openers
  document.getElementById('btnOpenFleetPushEmployeesModal')?.addEventListener('click', () => openPushEmployeesModal('all'));
  document.getElementById('btnOpenFleetEraseLogsModal')?.addEventListener('click', () => openEraseLogsModal('all'));

  // Copy Employees Modal Listeners
  document.getElementById('btnClosePushEmployeesModal')?.addEventListener('click', closePushEmployeesModal);
  document.getElementById('btnCancelPushEmployees')?.addEventListener('click', closePushEmployeesModal);
  document.getElementById('modalPushEmployeesBackdrop')?.addEventListener('click', closePushEmployeesModal);
  document.getElementById('modalPushEmployeesTerminal')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalPushEmployeesTerminal' || e.target.classList.contains('modal-backdrop')) closePushEmployeesModal();
  });
  document.getElementById('pushEmpTargetSelect')?.addEventListener('change', updatePushEmpTargetMeta);
  document.getElementById('btnExecutePushEmployees')?.addEventListener('click', executePushEmployees);

  // Erase Logs Modal Listeners
  document.getElementById('btnCloseEraseLogsModal')?.addEventListener('click', closeEraseLogsModal);
  document.getElementById('btnCancelEraseLogs')?.addEventListener('click', closeEraseLogsModal);
  document.getElementById('modalEraseLogsBackdrop')?.addEventListener('click', closeEraseLogsModal);
  document.getElementById('modalEraseTerminalLogs')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalEraseTerminalLogs' || e.target.classList.contains('modal-backdrop')) closeEraseLogsModal();
  });
  document.getElementById('eraseLogsTargetSelect')?.addEventListener('change', updateEraseLogsTargetMeta);
  document.getElementById('chkConfirmEraseTerminalLogs')?.addEventListener('change', (e) => {
    const btn = document.getElementById('btnExecuteEraseLogs');
    if (btn) {
      btn.disabled = !e.target.checked;
      btn.style.opacity = e.target.checked ? '1' : '0.5';
    }
  });
  document.getElementById('btnExecuteEraseLogs')?.addEventListener('click', executeEraseLogs);
}

window.openPushEmployeesModal = openPushEmployeesModal;
window.openEraseLogsModal = openEraseLogsModal;
window.closePushEmployeesModal = closePushEmployeesModal;
window.closeEraseLogsModal = closeEraseLogsModal;

let isTimeSyncInitialized = false;

function initTimeSync() {
  if (isTimeSyncInitialized) return;
  isTimeSyncInitialized = true;
  document.getElementById('btnActionOnlineSyncTime')?.addEventListener('click', () => syncDeviceTimeOnline(false));
  document.getElementById('btnActionOpenTimeModal')?.addEventListener('click', () => openTerminalTimeModal('all'));
  document.getElementById('btnQuickTimeOptions')?.addEventListener('click', () => openTerminalTimeModal('all'));
  document.getElementById('btnOpenFleetTimeSyncModal')?.addEventListener('click', () => openTerminalTimeModal('all'));

  document.getElementById('btnCloseTimeSyncModal')?.addEventListener('click', closeTimeSyncModal);
  document.getElementById('btnCloseTimeSyncModalBottom')?.addEventListener('click', closeTimeSyncModal);
  document.getElementById('timeSyncModalBackdrop')?.addEventListener('click', closeTimeSyncModal);

  // Terminal selector change listener
  document.getElementById('timeSyncTerminalSelect')?.addEventListener('change', (e) => {
    activeTimeSyncTerminalId = e.target.value;
    updateTimeSyncTerminalMeta();
    loadTimeSyncStatus(true);
  });

  // Mode Tabs
  document.getElementById('tabBtnTimeServer')?.addEventListener('click', () => switchTimeTab('server'));
  document.getElementById('tabBtnTimeCloud')?.addEventListener('click', () => switchTimeTab('cloud'));
  document.getElementById('tabBtnTimeManual')?.addEventListener('click', () => switchTimeTab('manual'));
  document.getElementById('tabBtnTimeOnline')?.addEventListener('click', () => switchTimeTab('online'));
  document.getElementById('tabBtnTimePc')?.addEventListener('click', () => switchTimeTab('server'));

  // Action Triggers
  document.getElementById('btnExecuteServerSync')?.addEventListener('click', syncDeviceTimeServer);
  document.getElementById('btnExecutePcSync')?.addEventListener('click', syncDeviceTimeServer);
  document.getElementById('btnExecuteCloudSync')?.addEventListener('click', syncDeviceTimeCloud);
  document.getElementById('btnExecuteManualSync')?.addEventListener('click', syncDeviceTimeManual);
  document.getElementById('btnExecuteOnlineSync')?.addEventListener('click', syncDeviceTimeOnline);
  document.getElementById('btnRefreshModalTimes')?.addEventListener('click', () => loadTimeSyncStatus(true));

  // Quick Adjustment Buttons for Manual Input
  document.getElementById('btnManualFillNow')?.addEventListener('click', () => {
    fillManualTimeInput(new Date());
  });
  document.getElementById('btnManualFillCloud')?.addEventListener('click', () => {
    fillManualTimeInput(lastKnownCloudDate || new Date());
  });
  document.getElementById('btnManualFillOnline')?.addEventListener('click', () => {
    fillManualTimeInput(lastKnownOnlineDate || new Date());
  });

  document.getElementById('btnAdjustMinus1h')?.addEventListener('click', () => adjustManualTimeInput(-3600));
  document.getElementById('btnAdjustPlus1h')?.addEventListener('click', () => adjustManualTimeInput(3600));
  document.getElementById('btnAdjustMinus5m')?.addEventListener('click', () => adjustManualTimeInput(-300));
  document.getElementById('btnAdjustPlus5m')?.addEventListener('click', () => adjustManualTimeInput(300));
  document.getElementById('btnAdjustMinus1m')?.addEventListener('click', () => adjustManualTimeInput(-60));
  document.getElementById('btnAdjustPlus1m')?.addEventListener('click', () => adjustManualTimeInput(60));
  document.getElementById('btnAdjustMinus10s')?.addEventListener('click', () => adjustManualTimeInput(-10));
  document.getElementById('btnAdjustPlus10s')?.addEventListener('click', () => adjustManualTimeInput(10));
}

function switchTimeTab(tab) {
  const btnServer = document.getElementById('tabBtnTimeServer');
  const btnCloud = document.getElementById('tabBtnTimeCloud');
  const btnManual = document.getElementById('tabBtnTimeManual');
  const btnOnline = document.getElementById('tabBtnTimeOnline');
  const btnPc = document.getElementById('tabBtnTimePc');

  const paneServer = document.getElementById('timePaneServer');
  const paneCloud = document.getElementById('timePaneCloud');
  const paneManual = document.getElementById('timePaneManual');
  const paneOnline = document.getElementById('timePaneOnline');

  [btnServer, btnCloud, btnManual, btnOnline, btnPc].forEach(b => {
    if (b) b.className = 'btn btn-sm btn-outline';
  });
  if (paneServer) paneServer.style.display = 'none';
  if (paneCloud) paneCloud.style.display = 'none';
  if (paneManual) paneManual.style.display = 'none';
  if (paneOnline) paneOnline.style.display = 'none';

  if (tab === 'server' || tab === 'pc') {
    if (btnServer) btnServer.className = 'btn btn-sm btn-primary';
    if (btnPc) btnPc.className = 'btn btn-sm btn-primary';
    if (paneServer) paneServer.style.display = 'block';
  } else if (tab === 'cloud') {
    if (btnCloud) btnCloud.className = 'btn btn-sm btn-primary';
    if (paneCloud) paneCloud.style.display = 'block';
  } else if (tab === 'manual') {
    if (btnManual) btnManual.className = 'btn btn-sm btn-primary';
    if (paneManual) paneManual.style.display = 'block';
    if (!document.getElementById('inputManualDateTime')?.value) {
      fillManualTimeInput(lastKnownCloudDate || lastKnownServerDate || new Date());
    }
  } else if (tab === 'online') {
    if (btnOnline) btnOnline.className = 'btn btn-sm btn-primary';
    if (paneOnline) paneOnline.style.display = 'block';
  }
}

function fillManualTimeInput(date) {
  const input = document.getElementById('inputManualDateTime');
  if (!input) return;
  const d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  input.value = `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}`;
}

function adjustManualTimeInput(secondsDelta) {
  const input = document.getElementById('inputManualDateTime');
  if (!input) return;
  let cur = input.value ? new Date(input.value) : new Date();
  if (isNaN(cur.getTime())) cur = new Date();
  cur = new Date(cur.getTime() + secondsDelta * 1000);
  fillManualTimeInput(cur);
}

function openTerminalTimeModal(targetTerminalId = 'all') {
  const modal = document.getElementById('timeSyncModal');
  if (!modal) return;

  populateTimeSyncTerminalSelect(targetTerminalId);
  fillManualTimeInput(new Date());
  modal.classList.add('active');

  loadTimeSyncStatus(true);

  if (timeSyncModalInterval) clearInterval(timeSyncModalInterval);
  timeSyncModalInterval = setInterval(() => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    const fullStr = now.toLocaleString();

    const serverLive = document.getElementById('modalServerTimeLive');
    const serverSummary = document.getElementById('modalServerTimeSummary');
    if (serverLive) serverLive.textContent = timeStr;
    if (serverSummary) serverSummary.textContent = fullStr;

    const pcLive = document.getElementById('modalPcTimeLive');
    const pcSummary = document.getElementById('modalPcTimeSummary');
    if (pcLive) pcLive.textContent = timeStr;
    if (pcSummary) pcSummary.textContent = fullStr;

    if (lastKnownCloudDate) {
      lastKnownCloudDate = new Date(lastKnownCloudDate.getTime() + 1000);
      const cloudLive = document.getElementById('modalCloudTimeLive');
      const cloudSummary = document.getElementById('modalCloudTimeSummary');
      if (cloudLive) cloudLive.textContent = lastKnownCloudDate.toLocaleTimeString();
      if (cloudSummary) cloudSummary.textContent = lastKnownCloudDate.toLocaleString();
    }
  }, 1000);
}

function openTimeSyncModal() {
  openTerminalTimeModal('all');
}

function closeTimeSyncModal() {
  const modal = document.getElementById('timeSyncModal');
  if (modal) modal.classList.remove('active');
  if (timeSyncModalInterval) {
    clearInterval(timeSyncModalInterval);
    timeSyncModalInterval = null;
  }
}

async function loadTimeSyncStatus(showFeedback = false) {
  const modalDev = document.getElementById('modalDevTimeLive');
  const modalServer = document.getElementById('modalServerTimeLive');
  const modalCloud = document.getElementById('modalCloudTimeLive');
  const modalOnline = document.getElementById('modalOnlineTimeLive');
  const modalBadge = document.getElementById('modalDriftBadge');
  const modalCloudSource = document.getElementById('modalCloudSource');
  const modalOnlineSource = document.getElementById('modalOnlineSource');

  const target = getSelectedTimeSyncTerminal();

  if (showFeedback && modalDev) {
    modalDev.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #0284c7;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Checking...`;
  }

  try {
    const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
    const query = new URLSearchParams({
      terminalId: target.id,
      interfaceIp: interfaceIp || ''
    });
    if (target.ip) query.set('ip', target.ip);
    if (target.port) query.set('port', target.port);

    const res = await fetch(`/api/device/time-status?${query.toString()}`);
    const data = await res.json();

    if (data.success) {
      // 1. Terminal Clock
      if (target.id === 'all') {
        if (modalDev) modalDev.textContent = 'Fleet Broadcast';
        if (modalBadge) {
          modalBadge.style.background = '#e0f2fe';
          modalBadge.style.color = '#0369a1';
          modalBadge.textContent = 'All Terminals Target';
        }
      } else {
        if (modalDev) modalDev.textContent = data.deviceTime || 'Offline / No Comm';
        lastKnownDeviceDate = data.deviceTime ? new Date(data.deviceTime.replace(' ', 'T')) : null;

        // Drift status
        if (modalBadge) {
          if (data.driftStatus === 'IN_SYNC') {
            modalBadge.style.background = '#dcfce7';
            modalBadge.style.color = '#166534';
            modalBadge.textContent = '✓ Perfectly in Sync (0s)';
          } else if (data.driftStatus === 'AHEAD') {
            modalBadge.style.background = '#fef3c7';
            modalBadge.style.color = '#92400e';
            modalBadge.textContent = `⚠️ Ahead by +${data.driftSeconds}s`;
          } else if (data.driftStatus === 'BEHIND') {
            modalBadge.style.background = '#fee2e2';
            modalBadge.style.color = '#991b1b';
            modalBadge.textContent = `⚠️ Behind by ${Math.abs(data.driftSeconds)}s`;
          } else {
            modalBadge.style.background = '#f1f5f9';
            modalBadge.style.color = '#64748b';
            modalBadge.textContent = data.deviceTime ? 'RTC Active' : 'Offline';
          }
        }
      }

      // 2. Server Clock
      if (data.serverTime) {
        lastKnownServerDate = new Date(data.serverTime.iso || data.serverTime.formatted);
        if (modalServer) modalServer.textContent = lastKnownServerDate.toLocaleTimeString();
        const serverSummary = document.getElementById('modalServerTimeSummary');
        if (serverSummary) serverSummary.textContent = data.serverTime.formatted || lastKnownServerDate.toLocaleString();
      }

      // 3. Cloud Clock
      if (data.cloudTime && data.cloudTime.formatted) {
        lastKnownCloudDate = new Date(data.cloudTime.iso || data.cloudTime.formatted);
        if (modalCloud) modalCloud.textContent = lastKnownCloudDate.toLocaleTimeString();
        if (modalCloudSource) modalCloudSource.textContent = data.cloudTime.source || 'Firebase Cloud RTC';
        const cloudSummary = document.getElementById('modalCloudTimeSummary');
        if (cloudSummary) cloudSummary.textContent = data.cloudTime.formatted;
      } else {
        if (modalCloud) modalCloud.textContent = 'Cloud Standby';
      }

      // 4. Online Atomic Clock
      if (data.onlineTime && data.onlineTime.formatted) {
        lastKnownOnlineDate = new Date(data.onlineTime.iso || data.onlineTime.formatted);
        if (modalOnline) modalOnline.textContent = lastKnownOnlineDate.toLocaleTimeString();
        if (modalOnlineSource) modalOnlineSource.textContent = `${data.onlineTime.source} (${data.timeZone || 'Asia/Colombo'})`;
      } else {
        if (modalOnline) modalOnline.textContent = 'NTP Offline';
      }

    } else {
      if (modalDev) modalDev.textContent = 'Error';
      if (modalBadge) {
        modalBadge.style.background = '#fee2e2';
        modalBadge.style.color = '#991b1b';
        modalBadge.textContent = 'Failed to load clock';
      }
    }
  } catch (err) {
    if (modalDev) modalDev.textContent = 'Comm Error';
  }
}

// Execute Server Time Sync
async function syncDeviceTimeServer() {
  const target = getSelectedTimeSyncTerminal();
  const btn = document.getElementById('btnExecuteServerSync');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Syncing Server Time...`;
  }
  showToast(`Synchronizing clock on ${target.name} with Attendance Server time...`, 'info');

  try {
    const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
    const res = await fetch(`/api/terminals/${target.id}/time-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'server', interfaceIp })
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.confirmedDeviceTime
        ? `${target.name} clock synced to Server Time: ${data.confirmedDeviceTime}`
        : (data.message || 'Server time synchronization applied successfully!');
      showToast(msg, 'success', 5000);
      loadTimeSyncStatus(false);
      await loadTerminals();
    } else {
      showToast(data.error || 'Failed to sync server time', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

// Execute Cloud Time Sync
async function syncDeviceTimeCloud() {
  const target = getSelectedTimeSyncTerminal();
  const btn = document.getElementById('btnExecuteCloudSync');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Syncing Cloud Time...`;
  }
  showToast(`Synchronizing clock on ${target.name} with Cloud Atomic RTC...`, 'info');

  try {
    const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
    const res = await fetch(`/api/terminals/${target.id}/time-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'cloud', interfaceIp })
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.confirmedDeviceTime
        ? `${target.name} clock synced to Cloud Time: ${data.confirmedDeviceTime}`
        : (data.message || 'Cloud time synchronization applied successfully!');
      showToast(msg, 'success', 5000);
      loadTimeSyncStatus(false);
      await loadTerminals();
    } else {
      showToast(data.error || 'Failed to sync cloud time', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

// Execute Manual Custom Time Sync
async function syncDeviceTimeManual() {
  const input = document.getElementById('inputManualDateTime');
  const customTime = input?.value;
  if (!customTime) {
    showToast('Please select or specify a valid date and time', 'warning');
    return;
  }

  const target = getSelectedTimeSyncTerminal();
  const btn = document.getElementById('btnExecuteManualSync');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Setting Time...`;
  }
  showToast(`Writing custom time (${customTime}) to ${target.name} hardware registers...`, 'info');

  try {
    const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
    const res = await fetch(`/api/terminals/${target.id}/time-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'manual', customTime, interfaceIp })
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.confirmedDeviceTime
        ? `${target.name} clock updated to: ${data.confirmedDeviceTime}`
        : (data.message || 'Custom time applied successfully to hardware registers!');
      showToast(msg, 'success', 5000);
      loadTimeSyncStatus(false);
      await loadTerminals();
    } else {
      showToast(data.error || 'Failed to apply custom time', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

// Execute Online Atomic NTP Time Sync
async function syncDeviceTimeOnline(showFeedback = true) {
  const target = getSelectedTimeSyncTerminal();
  const btn = document.getElementById('btnExecuteOnlineSync');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn && showFeedback) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Querying NTP Time...`;
  }
  if (showFeedback) showToast(`Synchronizing ${target.name} with Online Atomic NTP servers...`, 'info');

  try {
    const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
    const res = await fetch(`/api/terminals/${target.id}/time-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'online', interfaceIp })
    });
    const data = await res.json();

    if (data.success) {
      const msg = data.confirmedDeviceTime
        ? `${target.name} clock synced to Online NTP Time: ${data.confirmedDeviceTime}`
        : (data.message || 'Online atomic time applied successfully!');
      if (showFeedback) showToast(msg, 'success', 5000);
      loadTimeSyncStatus(false);
      await loadTerminals();
    } else {
      if (showFeedback) showToast(data.error || 'Failed to sync online time', 'error');
    }
  } catch (err) {
    if (showFeedback) showToast(err.message, 'error');
  } finally {
    if (btn && showFeedback) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

// Execute PC Time Sync (Compatibility wrapper)
async function syncDeviceTimePc() {
  return syncDeviceTimeServer();
}

// Alias for compatibility
async function syncDeviceTime() {
  return syncDeviceTimeOnline(false);
}

async function rebootDevice() {
  if (!confirm('Are you sure you want to reboot the SpeedFace terminal?')) return;
  const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;

  showToast('Sending reboot command to SpeedFace...', 'info');
  try {
    const res = await fetch('/api/device/reboot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interfaceIp })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Device is restarting...', 'success');
    } else {
      showToast(data.error || 'Failed to reboot', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadSyncLogs() {
  try {
    const res = await fetch('/api/sync-logs');
    const data = await res.json();
    const tbody = document.getElementById('syncLogsTableBody');

    if (!data.logs || data.logs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No sync logs found</td></tr>`;
      return;
    }

    tbody.innerHTML = data.logs.map((l) => `
      <tr>
        <td class="font-mono text-muted">${formatDateTime(l.created_at)}</td>
        <td><span class="badge-tag">${l.sync_type}</span></td>
        <td><span class="badge-tag ${l.status === 'SUCCESS' ? 'badge-in' : 'badge-out'}">${l.status}</span></td>
        <td><strong>+${l.records_synced || 0}</strong></td>
        <td>${Number(l.total_records || 0).toLocaleString()}</td>
        <td class="text-muted">${escapeHtml(l.message || '')}</td>
      </tr>
    `).join('');
  } catch (err) {}
}

// 6. Manual Sync Trigger
async function triggerManualSync() {
  if (window.IS_CLOUD_MODE) {
    const quickIcon = document.getElementById('quickSyncIcon');
    if (quickIcon) quickIcon.classList.add('spin');
    showToast('Refreshing attendance records from Google Cloud Firestore...', 'info');
    if (window.refreshCloudData) {
      await window.refreshCloudData();
    }
    await loadDashboardStats();
    if (state.currentTab === 'tab-records') await loadRecords();
    if (state.currentTab === 'tab-reports') await loadReportData();
    if (state.currentTab === 'tab-employees') await loadEmployees();
    showToast('Dashboard data refreshed from Google Cloud Firestore!', 'success');
    if (quickIcon) quickIcon.classList.remove('spin');
    return;
  }

  const quickIcon = document.getElementById('quickSyncIcon');
  if (quickIcon) quickIcon.classList.add('spin');
  const ip = document.getElementById('settingIp')?.value || '192.168.10.15';
  const interfaceIp = document.getElementById('settingNetworkInterfaceIp')?.value || null;
  showToast(`Pulling attendance records from SpeedFace (${ip})...`, 'info');

  state.deviceSyncing = true;
  updateStopSyncButtonsUI();

  try {
    const res = await fetch('/api/device/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip, interfaceIp })
    });
    const data = await res.json();

    if (data.success && !data.stopped) {
      showToast(`Sync complete! ${data.newRecords} new records added (Device has ${data.totalDeviceLogs} total logs).`, 'success');
      loadDashboardStats();
      if (state.currentTab === 'tab-records') loadRecords();
      if (state.currentTab === 'tab-employees') loadEmployees();
    } else if (data.stopped) {
      showToast('Machine synchronization was stopped by user.', 'info');
    } else {
      showToast(data.error || 'Sync encountered an issue', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    state.deviceSyncing = false;
    updateStopSyncButtonsUI();
    if (quickIcon) quickIcon.classList.remove('spin');
  }
}

// 6b. Stop Sync Actions & Button State Management
function updateStopSyncButtonsUI() {
  const isSyncing = Boolean(state.deviceSyncing || state.cloudSyncing);
  const btnHeader = document.getElementById('btnStopSyncHeader');
  const btnAction = document.getElementById('btnActionStopSync');
  const btnFb = document.getElementById('btnStopFirestoreSync');
  const btnBanner = document.getElementById('fbLiveSyncStopBtn');

  // Automated live sync - header sync & stop buttons remain permanently hidden
  if (btnHeader) {
    btnHeader.style.display = 'none';
  }

  if (btnAction) {
    btnAction.style.display = 'inline-flex';
    if (state.deviceSyncing) {
      btnAction.className = 'btn btn-danger';
      btnAction.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" style="width:13px;height:13px;"><rect x="4" y="4" width="16" height="16" rx="2"></rect></svg> <span id="btnActionStopSyncText">Stop Active Sync</span>`;
      btnAction.title = 'Halt active machine download';
    } else {
      btnAction.className = 'btn btn-danger-outline';
      btnAction.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" style="width:13px;height:13px;"><rect x="4" y="4" width="16" height="16" rx="2"></rect></svg> <span id="btnActionStopSyncText">Stop Machine Sync</span>`;
      btnAction.title = 'Stop or cancel machine synchronization';
    }
  }

  if (btnFb) {
    btnFb.style.display = 'inline-flex';
    if (state.cloudSyncing) {
      btnFb.className = 'btn btn-sm btn-danger';
      btnFb.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" style="width:12px;height:12px;"><rect x="4" y="4" width="16" height="16" rx="2"></rect></svg> <span id="btnStopFirestoreSyncText">Stop Active Sync</span>`;
      btnFb.title = 'Halt active Firestore cloud upload';
    } else {
      btnFb.className = 'btn btn-sm btn-danger-outline';
      btnFb.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" style="width:12px;height:12px;"><rect x="4" y="4" width="16" height="16" rx="2"></rect></svg> <span id="btnStopFirestoreSyncText">Stop Cloud Sync</span>`;
      btnFb.title = 'Stop or pause Firestore cloud upload';
    }
  }

  if (btnBanner) {
    btnBanner.style.display = 'none';
  }
}

async function stopAllSync() {
  const btn = document.getElementById('btnStopSyncHeader');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Stopping...`;
  }
  showToast('Stopping synchronization (Local punches remain 100% safe)...', 'info');

  try {
    const res = await fetch('/api/sync/stop', {
      method: 'POST',
      headers: typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {}
    });
    const data = await res.json();
    if (data.success) {
      if (!state.deviceSyncing && !state.cloudSyncing) {
        showToast('Sync is currently idle / stopped. All local punches are safe in SQLite.', 'info');
      } else {
        showToast('All synchronization stopped. Local punches are 100% safe.', 'success');
      }
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    state.deviceSyncing = false;
    state.cloudSyncing = false;
    if (btn) btn.disabled = false;
    updateStopSyncButtonsUI();
    loadDashboardStats();
    if (typeof loadFirebaseStatus === 'function') loadFirebaseStatus();
  }
}

async function stopDeviceSync() {
  const btn = document.getElementById('btnActionStopSync');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Stopping...`;
  }
  showToast('Stopping machine synchronization...', 'info');

  try {
    const res = await fetch('/api/device/sync/stop', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      if (!state.deviceSyncing) {
        showToast('Machine sync is currently idle. Terminal is connected and ready.', 'info');
      } else {
        showToast(data.message || 'Machine sync stopped. Local punches are safe.', 'success');
      }
    } else {
      showToast(data.error || 'Could not cancel sync', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    state.deviceSyncing = false;
    if (btn) btn.disabled = false;
    updateStopSyncButtonsUI();
  }
}

async function stopCloudSync() {
  const btnFb = document.getElementById('btnStopFirestoreSync');
  const btnBanner = document.getElementById('fbLiveSyncStopBtn');
  if (btnFb) {
    btnFb.disabled = true;
    btnFb.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Stopping...`;
  }
  if (btnBanner) {
    btnBanner.disabled = true;
    btnBanner.textContent = 'Stopping...';
  }
  showToast('Stopping cloud upload (Local punches remain 100% safe)...', 'info');

  try {
    const res = await fetch('/api/firebase/stop-sync', {
      method: 'POST',
      headers: typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {}
    });
    const data = await res.json();
    if (data.success) {
      state.cloudSyncing = false;
      if (data.syncProgress && typeof updateCloudSyncProgressUI === 'function') {
        updateCloudSyncProgressUI(data.syncProgress);
      }
      if (data.wasSyncing) {
        showToast('Cloud upload stopped and auto-upload paused. Click "Upload Pending Data Now" anytime to resume.', 'success', 5000);
      } else {
        showToast('Cloud auto-upload paused. Local punches remain 100% safe in SQLite.', 'info', 4500);
      }
    }
    await loadFirebaseStatus();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    state.cloudSyncing = false;
    if (btnFb) btnFb.disabled = false;
    if (btnBanner) {
      btnBanner.disabled = false;
      btnBanner.textContent = '⏹️ Stop Sync';
    }
    updateStopSyncButtonsUI();
  }
}

// 7. SpeedFace Setup Guide
async function initGuide() {
  await loadGuideIps();
}

async function loadGuideIps() {
  try {
    const res = await fetch('/api/network-ips');
    const data = await res.json();
    const container = document.getElementById('localIpChips');
    const guidePcIp = document.getElementById('guidePcIp');

    if (data.ips && data.ips.length > 0) {
      container.innerHTML = data.ips.map((item) => `
        <span class="ip-chip font-mono" title="${item.interface}">${item.ip}</span>
      `).join('');

      // Pick first IP as default for guide
      guidePcIp.textContent = data.ips[0].ip;
    }
  } catch (err) {}
}

// 8. Real-Time WebSockets
function updateSidebarLiveIndicator(isLive) {
  const dot = document.getElementById('sidebarLiveDot');
  const text = document.getElementById('sidebarLiveText');
  if (dot) {
    if (isLive) {
      dot.className = 'status-dot-sm live-dot';
      dot.style.background = '#10b981';
    } else {
      dot.className = 'status-dot-sm';
      dot.style.background = '#dc2626';
    }
  }
  if (text) {
    text.textContent = isLive ? 'Live Sync' : 'Reconnecting';
  }
}
window.updateSidebarLiveIndicator = updateSidebarLiveIndicator;

function initWebSocket() {
  if (window.IS_CLOUD_MODE) {
    console.log('[WEBSOCKET] Disabled in Cloud Mode. Using Firestore real-time queries.');
    const banner = document.getElementById('connectionAlertBanner');
    if (banner) banner.style.display = 'none';
    return;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws`;
  let reconnectTimer = null;
  let reconnectDelay = 2000;
  const maxDelay = 15000;
  const banner = document.getElementById('connectionAlertBanner');
  const alertMsg = document.getElementById('connectionAlertMessage');
  const btnRetry = document.getElementById('btnManualReconnect');

  function showDisconnectedBanner(msg) {
    if (banner) {
      banner.style.display = 'flex';
      if (alertMsg) alertMsg.textContent = msg || 'Connection to Attendance Server lost. Attempting to reconnect automatically...';
    }
  }

  function hideDisconnectedBanner() {
    if (banner) {
      banner.style.display = 'none';
    }
  }

  if (btnRetry) {
    btnRetry.onclick = () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectDelay = 2000;
      connect();
    };
  }

  function connect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    try {
      state.ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(getEffectiveAuthToken() || '')}`);
    } catch (e) {
      showDisconnectedBanner('Unable to connect to Attendance Server. Retrying...');
      scheduleReconnect();
      return;
    }

    state.ws.onopen = () => {
      console.log('[WS] Connected to real-time attendance monitor');
      hideDisconnectedBanner();
      reconnectDelay = 2000;
      updateSidebarLiveIndicator(true);
    };

    state.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        handleWebSocketMessage(msg);
      } catch (err) {}
    };

    state.ws.onclose = () => {
      showDisconnectedBanner(`Connection to Attendance Server lost. Reconnecting in ${Math.round(reconnectDelay / 1000)}s...`);
      scheduleReconnect();
      updateSidebarLiveIndicator(false);
    };

    state.ws.onerror = () => {
      try { state.ws.close(); } catch (_) {}
      updateSidebarLiveIndicator(false);
    };
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      reconnectDelay = Math.min(reconnectDelay * 1.5, maxDelay);
      connect();
    }, reconnectDelay);
  }

  connect();
}

let debouncedStatsTimer = null;
function debouncedLoadDashboardStats() {
  if (debouncedStatsTimer) clearTimeout(debouncedStatsTimer);
  debouncedStatsTimer = setTimeout(() => {
    loadDashboardStats();
    debouncedStatsTimer = null;
  }, 400);
}

function handleWebSocketMessage(msg) {
  const activeOrg = getActiveOrgFilter();
  const isOtherPartition = (evOrg) => {
    if (!evOrg || !activeOrg || activeOrg === 'ALL') return false;
    return String(evOrg).trim().toUpperCase() !== String(activeOrg).trim().toUpperCase();
  };

  if (msg.type === 'LIVE_PUNCH') {
    const punch = msg.data;
    if (isOtherPartition(punch?.org_id || punch?.orgId)) return;
    addLivePunchItem(punch);
    debouncedLoadDashboardStats();
    showToast(`Punch detected: User ${punch.user_id} (${punch.verify_name || 'Face Recognition'})`, 'success');
    if (typeof loadTodayPreview === 'function') setTimeout(loadTodayPreview, 800);
  } else if (msg.type === 'ATTENDANCE_CLOUD_SYNCED') {
    if (isOtherPartition(msg.data?.orgId)) return;
    if (typeof loadTodayPreview === 'function') loadTodayPreview();
    if (typeof loadLiveFeed === 'function') loadLiveFeed();
    if (typeof loadFirebaseStatus === 'function') loadFirebaseStatus();
  } else if (msg.type === 'NEW_RECORDS_SYNCED') {
    if (isOtherPartition(msg.data?.orgId)) return;
    showToast(`${msg.data.newCount} new attendance record(s) synced from machine!`, 'info');
    debouncedLoadDashboardStats();
    loadLiveFeed();
    loadTodayPreview();
    if (state.currentTab === 'tab-records') loadRecords();
  } else if (msg.type === 'CLOUD_SYNC_STATUS') {
    if (typeof updateCloudSyncProgressUI === 'function') {
      updateCloudSyncProgressUI(msg.data);
    }
    if (msg.data?.state === 'COMPLETED' && msg.data?.uploadedCount > 0) {
      showToast(msg.data.message || `Uploaded ${msg.data.uploadedCount} punch record(s) to Firestore!`, 'success');
      loadFirebaseStatus();
      if (typeof loadTodayPreview === 'function') loadTodayPreview();
    }
  } else if (msg.type === 'FIREBASE_SYNC_PROGRESS') {
    if (msg.data && msg.data.uploadedCount > 0) {
      showToast(`Uploaded ${msg.data.uploadedCount} punch record(s) to Firebase Firestore!`, 'success');
      if (typeof loadTodayPreview === 'function') loadTodayPreview();
    }
    loadFirebaseStatus();
  } else if (msg.type === 'FIREBASE_STATUS' || msg.type === 'FIREBASE_STATUS_UPDATE') {
    loadFirebaseStatus();
  } else if (msg.type === 'TERMINAL_STATUS' || msg.type === 'FLEET_STATUS') {
    if (typeof loadTerminals === 'function') loadTerminals();
  } else if (msg.type === 'DEVICE_STATUS') {
    const dev = msg.data;
    if (typeof loadTerminals === 'function') loadTerminals();
    const isOnline = Boolean(dev.online);
    state.device.online = isOnline;

    const devStatusEl = document.getElementById('statDeviceStatus');
    const miniDot = document.getElementById('miniDeviceStatusDot');
    const devSub = document.getElementById('statDeviceSub');
    const devOnlineBadge = document.getElementById('devOnlineBadge');

    if (devStatusEl) {
      devStatusEl.textContent = isOnline ? 'Online' : 'Offline / Standby';
      devStatusEl.className = `stat-value ${isOnline ? 'text-success' : 'text-danger'}`;
    }
    if (miniDot) {
      miniDot.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
    }
    if (devSub) {
      devSub.textContent = isOnline 
        ? `${dev.ip || '192.168.10.15'}:4370 (Connected)` 
        : `${dev.ip || '192.168.10.15'}:4370 (Disconnected)`;
    }
    if (devOnlineBadge) {
      devOnlineBadge.className = `badge ${isOnline ? 'badge-in' : 'badge-out'}`;
      devOnlineBadge.textContent = isOnline ? '🟢 ONLINE' : '🔴 OFFLINE';
    }

    if (dev.deviceInfo) {
      const info = dev.deviceInfo;
      if (document.getElementById('devTimeVal') && info.deviceTime) {
        document.getElementById('devTimeVal').textContent = info.deviceTime;
      }
      if (document.getElementById('devUserCountVal') && info.userCounts !== undefined) {
        document.getElementById('devUserCountVal').textContent = `${info.userCounts} users`;
      }
      if (document.getElementById('devLogCountVal') && info.logCounts !== undefined) {
        document.getElementById('devLogCountVal').textContent = `${Number(info.logCounts).toLocaleString()} records`;
      }
      if (document.getElementById('devCapVal') && info.logCapacity !== undefined) {
        document.getElementById('devCapVal').textContent = `${Number(info.logCapacity).toLocaleString()} capacity`;
      }
    }
  } else if (msg.type === 'SYNC_STATUS') {
    const syncData = msg.data || {};
    const isDeviceSyncing = syncData.status === 'SYNCING';
    state.deviceSyncing = isDeviceSyncing;

    updateStopSyncButtonsUI();

    const btnActionSync = document.getElementById('btnActionSync');
    if (isDeviceSyncing) {
      if (btnActionSync) {
        btnActionSync.disabled = true;
        btnActionSync.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Syncing Machine...`;
      }
    } else {
      if (btnActionSync) {
        btnActionSync.disabled = false;
        btnActionSync.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg> Download All Records Now`;
      }
    }

    if (syncData.status === 'STOPPED') {
      showToast(syncData.message || 'Machine sync cancelled by user.', 'info');
    }

    if (syncData.deviceOnline !== undefined) {
      const isOnline = Boolean(syncData.deviceOnline);
      state.device.online = isOnline;
      const devStatusEl = document.getElementById('statDeviceStatus');
      const miniDot = document.getElementById('miniDeviceStatusDot');
      const devOnlineBadge = document.getElementById('devOnlineBadge');

      if (devStatusEl) {
        devStatusEl.textContent = isOnline ? 'Online' : 'Offline / Standby';
        devStatusEl.className = `stat-value ${isOnline ? 'text-success' : 'text-danger'}`;
      }
      if (miniDot) {
        miniDot.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
      }
      if (devOnlineBadge) {
        devOnlineBadge.className = `badge ${isOnline ? 'badge-in' : 'badge-out'}`;
        devOnlineBadge.textContent = isOnline ? '🟢 ONLINE' : '🔴 OFFLINE';
      }
    }
  } else if (msg.type === 'LEAVE_REQUEST_UPDATED') {
    if (typeof loadLeaveRequests === 'function') loadLeaveRequests();
    if (typeof loadLeaveRequestStats === 'function') loadLeaveRequestStats();
    if (document.getElementById('yearlyLeaveBalancesTableBody') && typeof loadYearlyLeaveBalances === 'function') {
      loadYearlyLeaveBalances();
    }
    const item = msg.data?.latest;
    const name = item?.employeeName || item?.userName || (item?.userId ? ('Employee #' + item.userId) : 'Leave Request');
    const status = (item?.status || 'UPDATED').toUpperCase();
    showToast('Leave request updated: ' + name + ' (' + status + ')', 'info');
  }
}

function createFeedElement(p, isNew = false) {
  const item = document.createElement('div');
  item.className = `feed-item ${isNew ? 'feed-item-new' : ''}`;
  const empName = (p.employee_name && p.employee_name !== 'Unassigned') ? p.employee_name : `User ID: ${p.user_id}`;
  const subInfo = (p.employee_name && p.employee_name !== 'Unassigned') ? `ID: ${p.user_id} • ` : '';

  const avatarContent = (p.employee_photo || p.photo)
    ? `<img src="${p.employee_photo || p.photo}" class="feed-avatar-img" alt="Photo" onerror="this.outerHTML='${String(p.user_id).slice(-2)}'">`
    : String(p.user_id).slice(-2);

  const cloudBadge = typeof renderCloudSyncBadge === 'function' ? renderCloudSyncBadge(p.synced_to_cloud, p.cloud_synced_at) : '';

  item.innerHTML = `
    <div class="feed-avatar">${avatarContent}</div>
    <div class="feed-details" style="flex:1;">
      <div class="feed-name-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div class="feed-name">${escapeHtml(empName)}</div>
        ${cloudBadge}
      </div>
      <div class="feed-meta">
        <span>${subInfo}${formatTimeOnly(p.punch_time)}</span>
        <span>•</span>
        <span>${p.verify_name || 'Face Recognition'}</span>
        <span>•</span>
        <span>${p.punch_state_name || 'Check-In'}</span>
      </div>
    </div>
  `;
  return item;
}

function addLivePunchItem(p) {
  const list = document.getElementById('liveFeedList');
  if (!list) return;

  const emptyMsg = list.querySelector('.feed-empty');
  if (emptyMsg) emptyMsg.remove();

  const item = createFeedElement(p, true);
  list.prepend(item);

  // Play subtle audio alert
  playPunchChime();

  // Limit feed to top 20 items
  while (list.children.length > 20) {
    list.removeChild(list.lastChild);
  }
}

function playPunchChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {}
}

// 9. UI Rendering Helpers
function renderVerifyBadge(code, name) {
  const c = parseInt(code, 10);
  if (c === 15 || c === 49 || c === 51) return `<span class="badge-tag badge-face">👤 Face</span>`;
  if (c === 4) return `<span class="badge-tag badge-palm">✋ Palm</span>`;
  if (c === 1) return `<span class="badge-tag badge-finger">👆 Finger</span>`;
  if (c === 2) return `<span class="badge-tag badge-card">💳 Card</span>`;
  if (c === 0 || c === 3) return `<span class="badge-tag badge-pwd">🔑 PIN</span>`;
  return `<span class="badge-tag">${escapeHtml(name || `Mode ${code}`)}</span>`;
}

function renderPunchBadge(stateCode, stateName) {
  const s = parseInt(stateCode, 10);
  if (s === 0) return `<span class="badge-tag badge-in">Check-In</span>`;
  if (s === 1) return `<span class="badge-tag badge-out">Check-Out</span>`;
  if (s === 2) return `<span class="badge-tag badge-palm">Break-Out</span>`;
  if (s === 3) return `<span class="badge-tag badge-palm">Break-In</span>`;
  return `<span class="badge-tag">${escapeHtml(stateName || `State ${stateCode}`)}</span>`;
}

function renderPunchRoleBadge(r) {
  if (r.punch_role === 'CHECK_IN') {
    return `<span class="badge-tag badge-in" style="font-weight:700;" title="First punch of the day: Check-In">🟢 Check-In (First In)</span>`;
  }
  if (r.punch_role === 'CHECK_OUT') {
    return `<span class="badge-tag badge-out" style="font-weight:700;" title="Last punch of the day: Check-Out">🔵 Check-Out (Last Out)</span>`;
  }
  if (r.punch_role === 'INTERMEDIATE') {
    return `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-weight:600;" title="Intermediate punch between first and last">⚪ Log / Break</span>`;
  }
  return renderPunchBadge(r.punch_state, r.punch_state_name);
}

function formatDateTime(str) {
  if (!str) return '-';
  return str.replace('T', ' ').slice(0, 19);
}

function formatTimeOnly(str) {
  if (!str) return '-';
  const parts = str.split(' ');
  return parts.length > 1 ? parts[1] : str;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =========================================================
// 10. Working Shifts & Holidays Module
// =========================================================

async function updateShiftsOrgPartitionUI() {
  const org = getActiveOrgFilter();
  const badge = document.getElementById('shiftsOrgPartitionBadge');
  const span = document.getElementById('shiftsOrgPathSpan');
  if (badge) badge.textContent = org;
  if (span) span.textContent = org;
}

async function triggerShiftsHolidaysSync(direction = 'two_way') {
  const orgId = getActiveOrgFilter();
  const statusText = document.getElementById('shiftsSyncStatusText');
  const icon = document.getElementById('shiftsSyncIcon');
  const btn = document.getElementById(
    direction === 'download' ? 'btnPullShiftsFromCloud' : (direction === 'upload' ? 'btnPushShiftsToCloud' : 'btnTwoWaySyncShifts')
  );

  try {
    if (icon) icon.classList.add('spin');
    if (btn) btn.disabled = true;
    if (statusText) statusText.textContent = `Syncing (${direction})...`;
    showToast(`Synchronizing shifts & holidays with Cloud Partition (${orgId})...`, 'info', 3000);
    updateCloudSyncProgressUI({
      isSyncing: true,
      direction,
      action: direction === 'upload' ? 'UPLOADING' : (direction === 'download' ? 'DOWNLOADING' : 'TWO_WAY'),
      message: direction === 'upload' ? 'Pushing shifts & holidays to cloud...' : (direction === 'download' ? 'Pulling shifts & holidays from cloud...' : 'Two-way syncing shifts & holidays...'),
      percent: 15
    });

    const res = await fetch('/api/firebase/sync-shifts-holidays', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Organization-Id': orgId
      },
      body: JSON.stringify({ orgId, direction })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to sync shifts & holidays');

    const msg = data.message || `Successfully synchronized shifts & holidays under partition "${orgId}"!`;
    if (statusText) statusText.textContent = `✓ Synced just now`;
    showToast(msg, 'success', 4000);

    await loadShiftsAndHolidays();
    if (typeof loadEmployees === 'function') loadEmployees();
  } catch (err) {
    if (statusText) statusText.textContent = `Sync failed`;
    showToast(`Sync notice: ${err.message}`, 'error');
  } finally {
    if (icon) icon.classList.remove('spin');
    if (btn) btn.disabled = false;
  }
}

async function initShiftsAndHolidays() {
  updateShiftsOrgPartitionUI();

  // Multi-Organization Cloud Two-Way Sync event listeners
  document.getElementById('btnTwoWaySyncShifts')?.addEventListener('click', () => triggerShiftsHolidaysSync('two_way'));
  document.getElementById('btnPullShiftsFromCloud')?.addEventListener('click', () => triggerShiftsHolidaysSync('download'));
  document.getElementById('btnPushShiftsToCloud')?.addEventListener('click', () => triggerShiftsHolidaysSync('upload'));

  // Add shift button
  document.getElementById('btnAddNewShift')?.addEventListener('click', () => openShiftModal());
  document.getElementById('btnShiftModalClose')?.addEventListener('click', closeShiftModal);
  document.getElementById('btnShiftModalCancel')?.addEventListener('click', closeShiftModal);

  // Color picker sync
  const shiftColorInput = document.getElementById('shiftModalColor');
  const shiftColorCode = document.getElementById('shiftModalColorCode');
  shiftColorInput?.addEventListener('input', (e) => {
    if (shiftColorCode) shiftColorCode.textContent = e.target.value;
  });

  // Hours input & start time live breakdown hints (e.g. 08:30 + 3.5h -> Leaves at 12:00)
  document.getElementById('shiftModalStart')?.addEventListener('input', updateShiftModalHoursHints);
  document.getElementById('shiftModalFullDay')?.addEventListener('input', updateShiftModalHoursHints);
  document.getElementById('shiftModalHalfDay')?.addEventListener('input', updateShiftModalHoursHints);
  document.getElementById('shiftModalLateHalfDay')?.addEventListener('input', updateShiftModalHoursHints);

  // Enable/Disable toggles for rule modules
  document.getElementById('shiftModalEnableGrace')?.addEventListener('change', syncShiftModalToggles);
  document.getElementById('shiftModalEnableShortLeave')?.addEventListener('change', syncShiftModalToggles);
  document.getElementById('shiftModalEnableHalfDay')?.addEventListener('change', syncShiftModalToggles);
  document.getElementById('shiftModalEnableOt')?.addEventListener('change', syncShiftModalToggles);

  // Shift form submit
  document.getElementById('shiftForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('shiftModalId').value;
    const workDays = Array.from(document.querySelectorAll('input[name="workDay"]:checked'))
      .map((cb) => cb.value)
      .join(',');

    if (!workDays) {
      return showToast('Please select at least one working day for this shift', 'error');
    }

    const payload = {
      name: document.getElementById('shiftModalName').value,
      color: document.getElementById('shiftModalColor').value,
      start_time: document.getElementById('shiftModalStart').value,
      end_time: document.getElementById('shiftModalEnd').value,
      grace_period_mins: parseInt(document.getElementById('shiftModalGrace').value, 10) || 30,
      monthly_grace_days: parseInt(document.getElementById('shiftModalMonthlyGrace').value, 10) || 2,
      late_cover_end: document.getElementById('shiftModalLateCover').checked ? 1 : 0,
      half_day_hours: parseFloat(document.getElementById('shiftModalHalfDay').value) || 3.5,
      late_half_day_hours: parseFloat(document.getElementById('shiftModalLateHalfDay').value) || 4.0,
      full_day_hours: parseFloat(document.getElementById('shiftModalFullDay').value) || 7.75,
      monthly_short_leaves: parseInt(document.getElementById('shiftModalMonthlyShortLeaves').value, 10) || 2,
      morning_short_leave_start: document.getElementById('shiftModalMShortStart').value || '09:00',
      morning_short_leave_end: document.getElementById('shiftModalMShortEnd').value || '10:00',
      evening_short_leave_start: document.getElementById('shiftModalEShortStart').value || '14:45',
      evening_short_leave_end: document.getElementById('shiftModalEShortEnd').value || '16:15',
      disallow_grace_and_short_leave_same_day: document.getElementById('shiftModalDisallowGraceAndShortLeave').checked ? 1 : 0,
      ot_min_mins: parseInt(document.getElementById('shiftModalOtMinMins')?.value, 10) || 60,
      ot_step_mins: parseInt(document.getElementById('shiftModalOtStepMins')?.value, 10) || 15,
      enable_morning_grace: document.getElementById('shiftModalEnableGrace').checked ? 1 : 0,
      enable_short_leave: document.getElementById('shiftModalEnableShortLeave').checked ? 1 : 0,
      enable_half_day_calc: document.getElementById('shiftModalEnableHalfDay').checked ? 1 : 0,
      enable_overtime: document.getElementById('shiftModalEnableOt').checked ? 1 : 0,
      rule_priority: getShiftModalRulePriorityOrder().join(','),
      work_days: workDays,
      is_default: document.getElementById('shiftModalIsDefault').checked ? 1 : 0,
      org_id: getActiveOrgFilter()
    };

    try {
      showToast(id ? 'Updating working shift...' : 'Creating new shift...', 'info');
      const url = id ? `/api/shifts/${id}` : '/api/shifts';
      const method = id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'X-Organization-Id': getActiveOrgFilter()
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Shift saved successfully!', 'success');
        closeShiftModal();
        await loadShifts();
        loadEmployees();
      } else {
        showToast(data.error || 'Failed to save shift', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Add holiday buttons
  document.getElementById('btnAddHoliday')?.addEventListener('click', () => openHolidayModal());
  document.getElementById('btnHolidayModalClose')?.addEventListener('click', closeHolidayModal);
  document.getElementById('btnHolidayModalCancel')?.addEventListener('click', closeHolidayModal);

  // Upload holiday modal handlers
  document.getElementById('btnUploadHolidays')?.addEventListener('click', () => openHolidayUploadModal());
  document.getElementById('btnHolidayUploadModalClose')?.addEventListener('click', closeHolidayUploadModal);
  document.getElementById('btnHolidayUploadCancel')?.addEventListener('click', closeHolidayUploadModal);

  const dropzone = document.getElementById('holidayUploadDropzone');
  const fileInput = document.getElementById('inputHolidayUpload');
  const browseBtn = document.getElementById('btnBrowseHolidayFile');

  browseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput?.click();
  });

  dropzone?.addEventListener('click', () => {
    fileInput?.click();
  });

  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#1d4ed8';
    dropzone.style.background = '#eff6ff';
  });

  dropzone?.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#cbd5e1';
    dropzone.style.background = '#f8fafc';
  });

  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#cbd5e1';
    dropzone.style.background = '#f8fafc';
    if (e.dataTransfer && e.dataTransfer.files.length > 0) {
      handleHolidayFileSelected(e.dataTransfer.files[0]);
    }
  });

  fileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleHolidayFileSelected(e.target.files[0]);
    }
  });

  ['btnDownloadSampleHolidaysCsv', 'btnDownloadSampleHolidaysCsvTop', 'btnDownloadSampleHolidaysCsvDropzone', 'btnDownloadHolidaySampleMain'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      showToast('Downloading official holidays CSV template...', 'info', 2000);
    });
  });

  ['btnDownloadSampleHolidaysXlsx', 'btnDownloadSampleHolidaysXlsxTop', 'btnDownloadSampleHolidaysXlsxDropzone'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      showToast('Downloading official holidays Excel (.xlsx) template...', 'info', 2000);
    });
  });

  document.getElementById('btnHolidayUploadConfirm')?.addEventListener('click', async () => {
    await confirmHolidaysImport();
  });

  // Holiday form submit
  document.getElementById('holidayForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isPublic = document.getElementById('holidayModalPublic')?.checked ? 1 : 0;
    const isBank = document.getElementById('holidayModalBank')?.checked ? 1 : 0;
    const isMerc = document.getElementById('holidayModalMercantile')?.checked ? 1 : 0;
    let computedType = document.getElementById('holidayModalType')?.value || 'Public Holiday';
    if (isPublic && isBank && isMerc) computedType = 'Public, Bank & Mercantile';
    else if (isPublic && isBank) computedType = 'Public & Bank Holiday';
    else if (isPublic && isMerc) computedType = 'Public & Mercantile Holiday';
    else if (isMerc) computedType = 'Mercantile Holiday';
    else if (isBank) computedType = 'Bank Holiday';

    const payload = {
      name: document.getElementById('holidayModalName').value,
      holiday_date: document.getElementById('holidayModalDate').value,
      holiday_type: computedType,
      public_holiday: isPublic,
      bank_holiday: isBank,
      mercantile_holiday: isMerc,
      is_recurring: document.getElementById('holidayModalRecurring').checked ? 1 : 0,
      org_id: getActiveOrgFilter()
    };

    try {
      showToast('Saving holiday...', 'info');
      const res = await fetch('/api/holidays', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Organization-Id': getActiveOrgFilter()
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Holiday saved successfully!', 'success');
        closeHolidayModal();
        await loadHolidays();
      } else {
        showToast(data.error || 'Failed to save holiday', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Bulk shift assignment modal handlers
  document.getElementById('btnOpenBulkShiftModal')?.addEventListener('click', () => openBulkShiftModal());
  document.getElementById('btnBulkShiftModalClose')?.addEventListener('click', closeBulkShiftModal);
  document.getElementById('btnBulkShiftModalCancel')?.addEventListener('click', closeBulkShiftModal);

  document.getElementById('bulkShiftScope')?.addEventListener('change', (e) => {
    const deptWrap = document.getElementById('bulkShiftDeptWrap');
    if (deptWrap) {
      deptWrap.style.display = e.target.value === 'dept' ? 'block' : 'none';
    }
  });

  document.getElementById('bulkShiftForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const shift_id = document.getElementById('bulkShiftSelect').value;
    const scope = document.getElementById('bulkShiftScope').value;
    const department = scope === 'dept' ? document.getElementById('bulkShiftDeptSelect').value : '';
    let user_ids = [];
    if (scope === 'selected') {
      user_ids = Array.from(state.empRegistry.selectedUserIds || []);
      if (user_ids.length === 0) {
        showToast('Please select at least one employee', 'warning');
        return;
      }
    }

    try {
      showToast('Assigning working shift...', 'info');
      const res = await fetch('/api/employees/assign-shift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shift_id, department, user_ids })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Shift assigned!`, 'success');
        closeBulkShiftModal();
        loadEmployees();
        loadShifts();
      } else {
        showToast(data.error || 'Failed to assign shift', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Initial load
  await loadShifts();
  await loadHolidays();
}

async function loadShiftsAndHolidays() {
  updateShiftsOrgPartitionUI();
  await Promise.all([loadShifts(), loadHolidays()]);
}

async function loadShifts() {
  const container = document.getElementById('shiftsContainer');
  if (!container) return;

  try {
    const orgId = getActiveOrgFilter();
    const res = await fetch(`/api/shifts?orgId=${encodeURIComponent(orgId)}`, {
      headers: { 'X-Organization-Id': orgId }
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    state.shifts = data.shifts || [];

    if (state.shifts.length === 0) {
      container.innerHTML = `<div class="text-center py-4 text-muted">No working shifts defined. Click "+ New Shift" to create one.</div>`;
      return;
    }

    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const DEFAULT_SHIFT_RULES = ['morning_grace', 'short_leave', 'half_day', 'overtime'];
    const parseShiftRuleOrder = (raw) => {
      const parts = Array.isArray(raw)
        ? raw
        : String(raw || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      const out = [];
      for (const k of parts) {
        if (DEFAULT_SHIFT_RULES.includes(k) && !out.includes(k)) out.push(k);
      }
      for (const k of DEFAULT_SHIFT_RULES) {
        if (!out.includes(k)) out.push(k);
      }
      return out;
    };

    const buildRuleMeta = (s) => ({
      morning_grace: {
        icon: '⏱️',
        name: 'Morning Grace Period',
        enabled: s.enable_morning_grace !== 0,
        detail: s.enable_morning_grace !== 0
          ? `+${s.grace_period_mins !== undefined ? s.grace_period_mins : 30}m tolerance • ${s.monthly_grace_days !== undefined ? s.monthly_grace_days : 2} days/month (Morning only)`
          : 'Disabled ⛔'
      },
      short_leave: {
        icon: '🚪',
        name: 'Short Leave Rules',
        enabled: s.enable_short_leave !== 0,
        detail: s.enable_short_leave !== 0
          ? `${s.monthly_short_leaves !== undefined ? s.monthly_short_leaves : 2} days/month • M: ${s.morning_short_leave_start || '09:00'}–${s.morning_short_leave_end || '10:00'} | E: ${s.evening_short_leave_start || '14:45'}–${s.evening_short_leave_end || '16:15'}`
          : 'Disabled ⛔'
      },
      half_day: {
        icon: '🌓',
        name: 'Half Day & Full Day',
        enabled: s.enable_half_day_calc !== 0,
        detail: s.enable_half_day_calc !== 0
          ? `Half: ${s.half_day_hours || 3.5}h (Late: ${s.late_half_day_hours || 4.0}h) • Full: ${s.full_day_hours || 7.75}h${s.late_cover_end !== 0 ? ' • Late Cover' : ''}`
          : 'Standard Only ⛔'
      },
      overtime: {
        icon: '⚡',
        name: 'Overtime (OT)',
        enabled: s.enable_overtime !== 0,
        detail: s.enable_overtime !== 0
          ? `Starts ≥${s.ot_min_mins !== undefined ? s.ot_min_mins : 60}m • +${s.ot_step_mins !== undefined ? s.ot_step_mins : 15}m increments`
          : 'Disabled ⛔'
      }
    });

    container.innerHTML = state.shifts.map((s) => {
      const activeDays = (s.work_days || '1,2,3,4,5').split(',').map((d) => parseInt(d.trim(), 10));
      const ruleOrder = parseShiftRuleOrder(s.rule_priority);
      const ruleMeta = buildRuleMeta(s);

      const daysPills = [1, 2, 3, 4, 5, 6, 0].map((dayIdx) => {
        const isWork = activeDays.includes(dayIdx);
        return `<span class="day-pill ${isWork ? 'workday' : 'offday'}" title="${isWork ? 'Working Day' : 'Weekend Off'}">${dayLabels[dayIdx]}</span>`;
      }).join('');

      const rulesRowsHtml = ruleOrder.map((ruleKey, idx) => {
        const meta = ruleMeta[ruleKey];
        if (!meta) return '';
        return `
          <div class="shift-card-rule-row ${meta.enabled ? '' : 'is-disabled'}"
               draggable="true"
               data-shift-id="${s.id}"
               data-rule-key="${ruleKey}">
            <div class="shift-card-rule-left">
              <span class="shift-rule-drag-handle" title="Drag to reorder rule priority">⋮⋮</span>
              <span class="shift-rule-priority-badge">#${idx + 1}</span>
              <div class="shift-card-rule-text">
                <span class="shift-card-rule-name">${meta.icon} ${meta.name}</span>
                <span class="shift-card-rule-detail">${meta.detail}</span>
              </div>
            </div>
            <div class="shift-card-rule-right">
              <span class="badge ${meta.enabled ? 'badge-in' : 'badge-tag'}" style="font-size: 0.65rem; padding: 2px 6px;">${meta.enabled ? 'ON' : 'OFF'}</span>
              <button type="button" class="shift-rule-move-btn btn-card-rule-move" data-shift-id="${s.id}" data-rule-key="${ruleKey}" data-move="up" title="Move priority up">▲</button>
              <button type="button" class="shift-rule-move-btn btn-card-rule-move" data-shift-id="${s.id}" data-rule-key="${ruleKey}" data-move="down" title="Move priority down">▼</button>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="shift-card" style="border-top-color: ${s.color || '#1d4ed8'};">
          <div>
            <div class="shift-card-header">
              <div class="shift-title-wrap">
                <span class="badge-shift-dot" style="background: ${s.color || '#1d4ed8'};"></span>
                <span class="shift-title">${escapeHtml(s.name)}</span>
              </div>
              <div>
                ${s.is_default ? '<span class="badge badge-v5l">DEFAULT</span>' : ''}
              </div>
            </div>

            <div class="shift-time-badge">
              <span>🕒 ${s.start_time} &mdash; ${s.end_time}</span>
            </div>

            <div class="shift-card-rules-header">
              <span>Rule Priority Order</span>
              <span style="font-weight: 500; text-transform: none; font-size: 0.68rem;">Drag ⋮⋮ or ▲▼ to reorder</span>
            </div>
            <div class="shift-card-rules-list" data-shift-id="${s.id}">
              ${rulesRowsHtml}
            </div>

            <div style="margin-bottom: 6px;">
              <span class="text-xs text-muted" style="display: block; margin-bottom: 4px; font-weight: 600;">SCHEDULE / WEEKDAYS</span>
              <div class="days-list">
                ${daysPills}
              </div>
            </div>
          </div>

          <div class="shift-card-footer">
            <span class="shift-emp-count">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
              <strong>${s.employee_count || 0}</strong> assigned
            </span>
            <div style="display: flex; gap: 6px;">
              <button class="btn btn-sm btn-outline btn-edit-shift" data-shift='${JSON.stringify(s).replace(/'/g, "&apos;")}'>
                Edit
              </button>
              ${!s.is_default && s.id !== 1 ? `
                <button class="btn btn-sm btn-outline text-danger btn-delete-shift" data-id="${s.id}" data-name="${escapeHtml(s.name)}">
                  Delete
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Wire Drag & Drop + Up/Down reordering on every Shift Card's rule list
    bindShiftCardRuleSorting(container);

    // Attach shift listeners
    document.querySelectorAll('.btn-edit-shift').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = JSON.parse(btn.getAttribute('data-shift'));
        openShiftModal(s);
      });
    });

    document.querySelectorAll('.btn-delete-shift').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name');
        if (!confirm(`Are you sure you want to delete "${name}"? Assigned employees will be moved to the Default Shift.`)) return;

        try {
          const orgId = getActiveOrgFilter();
          const res = await fetch(`/api/shifts/${id}?orgId=${encodeURIComponent(orgId)}`, { 
            method: 'DELETE',
            headers: { 'X-Organization-Id': orgId }
          });
          const data = await res.json();
          if (data.success) {
            showToast(data.message || 'Shift deleted', 'success');
            await loadShifts();
            loadEmployees();
          } else {
            showToast(data.error || 'Failed to delete shift', 'error');
          }
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  } catch (err) {
    if (container) container.innerHTML = `<div class="text-center py-4 text-danger">Error loading shifts: ${err.message}</div>`;
  }
}

async function loadHolidays() {
  const tbody = document.getElementById('holidaysTableBody');
  if (!tbody) return;

  try {
    const orgId = getActiveOrgFilter();
    const res = await fetch(`/api/holidays?orgId=${encodeURIComponent(orgId)}`, {
      headers: { 'X-Organization-Id': orgId }
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    state.holidays = data.holidays || [];

    if (state.holidays.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No holidays registered. Click "+ Add Holiday" to register official off-days.</td></tr>`;
      return;
    }

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    tbody.innerHTML = state.holidays.map((h) => {
      const d = new Date(String(h.holiday_date).slice(0, 10) + 'T00:00:00');
      const dayName = dayNames[d.getDay()] || '-';

      const badges = [];
      if (h.public_holiday) {
        badges.push('<span class="badge-tag" style="background:#e0f2fe;color:#0369a1;font-weight:600;font-size:0.75rem;padding:2px 8px;border-radius:12px;">🏛️ Public</span>');
      }
      if (h.bank_holiday) {
        badges.push('<span class="badge-tag" style="background:#fef3c7;color:#b45309;font-weight:600;font-size:0.75rem;padding:2px 8px;border-radius:12px;">🏦 Bank</span>');
      }
      if (h.mercantile_holiday) {
        badges.push('<span class="badge-tag" style="background:#fce7f3;color:#be185d;font-weight:600;font-size:0.75rem;padding:2px 8px;border-radius:12px;">🏢 Mercantile</span>');
      }
      if (badges.length === 0) {
        badges.push(`<span class="badge-holiday">${escapeHtml(h.holiday_type || 'Public Holiday')}</span>`);
      }

      return `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 1.1rem;">🎉</span>
              <strong>${escapeHtml(h.name)}</strong>
            </div>
          </td>
          <td class="font-mono"><strong>${String(h.holiday_date).slice(0, 10)}</strong></td>
          <td><span class="badge-weekday">${dayName}</span></td>
          <td><div style="display: flex; gap: 4px; flex-wrap: wrap; align-items: center;">${badges.join('')}</div></td>
          <td>
            ${h.is_recurring 
              ? '<span class="badge-tag" style="background:#ecfdf5;color:#065f46;">Annual Recurring 🔁</span>' 
              : '<span class="badge-tag">One-Time</span>'}
          </td>
          <td>
            <button class="btn btn-sm btn-outline text-danger btn-delete-holiday" data-id="${h.id}" data-name="${escapeHtml(h.name)}">
              Remove
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Attach holiday delete listeners
    document.querySelectorAll('.btn-delete-holiday').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name');
        if (!confirm(`Are you sure you want to remove holiday "${name}"?`)) return;

        try {
          const orgId = getActiveOrgFilter();
          const res = await fetch(`/api/holidays/${id}?orgId=${encodeURIComponent(orgId)}`, { 
            method: 'DELETE',
            headers: { 'X-Organization-Id': orgId }
          });
          const data = await res.json();
          if (data.success) {
            showToast(data.message || 'Holiday removed', 'success');
            await loadHolidays();
          } else {
            showToast(data.error || 'Failed to remove holiday', 'error');
          }
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">Error loading holidays: ${err.message}</td></tr>`;
  }
}

function formatHoursWithEndTime(hoursVal, startTimeStr) {
  const h = parseFloat(hoursVal);
  if (isNaN(h) || h <= 0) return '0 hrs (0h 0m)';
  const totalMins = Math.round(h * 60);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;

  if (startTimeStr && startTimeStr.includes(':')) {
    const [startH, startM] = startTimeStr.split(':').map(Number);
    const endTotalMins = (startH * 60 + startM + totalMins) % 1440;
    const endH = String(Math.floor(endTotalMins / 60)).padStart(2, '0');
    const endM = String(endTotalMins % 60).padStart(2, '0');
    return `${h} hrs (${hrs}h ${mins}m) ➔ Leaves at ${endH}:${endM}`;
  }

  return `${h} hrs (${hrs}h ${mins}m)`;
}

function updateShiftModalHoursHints() {
  const start = document.getElementById('shiftModalStart')?.value || '08:30';
  const full = document.getElementById('shiftModalFullDay')?.value;
  const half = document.getElementById('shiftModalHalfDay')?.value;
  const lateHalf = document.getElementById('shiftModalLateHalfDay')?.value;

  const fullHint = document.getElementById('fullDayHint');
  const halfHint = document.getElementById('halfDayHint');
  const lateHalfHint = document.getElementById('lateHalfDayHint');

  if (fullHint) fullHint.textContent = formatHoursWithEndTime(full, start);
  if (halfHint) halfHint.textContent = formatHoursWithEndTime(half, start);
  if (lateHalfHint) {
    if (start && start.includes(':') && lateHalf) {
      const [startH, startM] = start.split(':').map(Number);
      const totalMins = Math.round(parseFloat(lateHalf) * 60);
      const endTotalMins = (startH * 60 + startM + totalMins) % 1440;
      const endH = String(Math.floor(endTotalMins / 60)).padStart(2, '0');
      const endM = String(endTotalMins % 60).padStart(2, '0');
      lateHalfHint.textContent = `${lateHalf} hrs ➔ ${endH}:${endM} + Late Time`;
    } else {
      lateHalfHint.textContent = `${lateHalf || 4.0} hrs (Base + Late)`;
    }
  }
}

function syncShiftModalToggles() {
  const enableGrace = document.getElementById('shiftModalEnableGrace')?.checked ?? true;
  const enableShort = document.getElementById('shiftModalEnableShortLeave')?.checked ?? true;
  const enableHalf = document.getElementById('shiftModalEnableHalfDay')?.checked ?? true;
  const enableOt = document.getElementById('shiftModalEnableOt')?.checked ?? true;

  const graceBody = document.getElementById('shiftModalGraceBody');
  if (graceBody) {
    graceBody.style.opacity = enableGrace ? '1' : '0.4';
    graceBody.style.pointerEvents = enableGrace ? 'auto' : 'none';
  }

  const shortBody = document.getElementById('shiftModalShortLeaveBody');
  if (shortBody) {
    shortBody.style.opacity = enableShort ? '1' : '0.4';
    shortBody.style.pointerEvents = enableShort ? 'auto' : 'none';
  }

  const halfBody = document.getElementById('shiftModalHalfDayBody');
  if (halfBody) {
    halfBody.style.opacity = enableHalf ? '1' : '0.4';
    halfBody.style.pointerEvents = enableHalf ? 'auto' : 'none';
  }

  const otBody = document.getElementById('shiftModalOtBody');
  if (otBody) {
    otBody.style.opacity = enableOt ? '1' : '0.4';
    otBody.style.pointerEvents = enableOt ? 'auto' : 'none';
  }
}

function openShiftModal(shift = null) {
  const isEdit = !!shift;
  document.getElementById('shiftModalTitle').textContent = isEdit ? `Edit Working Shift: ${shift.name}` : 'New Working Shift';
  document.getElementById('shiftModalId').value = isEdit ? shift.id : '';
  document.getElementById('shiftModalName').value = isEdit ? shift.name : '';
  document.getElementById('shiftModalColor').value = isEdit ? (shift.color || '#1d4ed8') : '#1d4ed8';
  document.getElementById('shiftModalColorCode').textContent = isEdit ? (shift.color || '#1d4ed8') : '#1d4ed8';
  document.getElementById('shiftModalStart').value = isEdit ? shift.start_time : '08:30';
  document.getElementById('shiftModalEnd').value = isEdit ? shift.end_time : '16:15';
  document.getElementById('shiftModalGrace').value = isEdit ? (shift.grace_period_mins !== undefined ? shift.grace_period_mins : 30) : 30;
  document.getElementById('shiftModalMonthlyGrace').value = isEdit ? (shift.monthly_grace_days !== undefined ? shift.monthly_grace_days : 2) : 2;
  document.getElementById('shiftModalHalfDay').value = isEdit ? (shift.half_day_hours || 3.5) : 3.5;
  document.getElementById('shiftModalLateHalfDay').value = isEdit ? (shift.late_half_day_hours || 4.0) : 4.0;
  document.getElementById('shiftModalFullDay').value = isEdit ? (shift.full_day_hours || 7.75) : 7.75;
  document.getElementById('shiftModalMonthlyShortLeaves').value = isEdit ? (shift.monthly_short_leaves !== undefined ? shift.monthly_short_leaves : 2) : 2;
  document.getElementById('shiftModalMShortStart').value = isEdit ? (shift.morning_short_leave_start || '09:00') : '09:00';
  document.getElementById('shiftModalMShortEnd').value = isEdit ? (shift.morning_short_leave_end || '10:00') : '10:00';
  document.getElementById('shiftModalEShortStart').value = isEdit ? (shift.evening_short_leave_start || '14:45') : '14:45';
  document.getElementById('shiftModalEShortEnd').value = isEdit ? (shift.evening_short_leave_end || '16:15') : '16:15';
  document.getElementById('shiftModalDisallowGraceAndShortLeave').checked = isEdit ? (shift.disallow_grace_and_short_leave_same_day !== 0) : true;
  document.getElementById('shiftModalOtMinMins').value = isEdit ? (shift.ot_min_mins !== undefined ? shift.ot_min_mins : 60) : 60;
  document.getElementById('shiftModalOtStepMins').value = isEdit ? (shift.ot_step_mins !== undefined ? shift.ot_step_mins : 15) : 15;
  document.getElementById('shiftModalLateCover').checked = isEdit ? (shift.late_cover_end !== 0) : true;
  document.getElementById('shiftModalIsDefault').checked = isEdit ? (shift.is_default === 1) : false;

  document.getElementById('shiftModalEnableGrace').checked = isEdit ? (shift.enable_morning_grace !== 0) : true;
  document.getElementById('shiftModalEnableShortLeave').checked = isEdit ? (shift.enable_short_leave !== 0) : true;
  document.getElementById('shiftModalEnableHalfDay').checked = isEdit ? (shift.enable_half_day_calc !== 0) : true;
  document.getElementById('shiftModalEnableOt').checked = isEdit ? (shift.enable_overtime !== 0) : true;

  // Apply saved rule priority order inside #shiftModalRulesList and wire drag-and-drop
  applyShiftModalRuleOrder(isEdit ? shift.rule_priority : 'morning_grace,short_leave,half_day,overtime');
  initShiftModalRuleDragDrop();

  syncShiftModalToggles();
  updateShiftModalHoursHints();

  const activeDays = isEdit && shift.work_days
    ? String(shift.work_days).split(',').map((d) => d.trim())
    : ['1', '2', '3', '4', '5'];

  document.querySelectorAll('input[name="workDay"]').forEach((cb) => {
    cb.checked = activeDays.includes(cb.value);
  });

  document.getElementById('shiftModal').classList.add('active');
}

function closeShiftModal() {
  document.getElementById('shiftModal').classList.remove('active');
}

// ==========================================
// WORKING SHIFT RULE PRIORITY DRAG & DROP HELPERS
// ==========================================
const SHIFT_RULE_DEFAULT_ORDER = ['morning_grace', 'short_leave', 'half_day', 'overtime'];
const SHIFT_RULE_LABELS = {
  morning_grace: 'Morning Grace',
  short_leave: 'Short Leave',
  half_day: 'Half/Full Day',
  overtime: 'Overtime (OT)'
};

function normalizeShiftRulePriorityList(raw) {
  const parts = Array.isArray(raw)
    ? raw
    : String(raw || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const out = [];
  for (const k of parts) {
    if (SHIFT_RULE_DEFAULT_ORDER.includes(k) && !out.includes(k)) out.push(k);
  }
  for (const k of SHIFT_RULE_DEFAULT_ORDER) {
    if (!out.includes(k)) out.push(k);
  }
  return out;
}

function renumberRuleBadges(containerEl, itemSelector) {
  if (!containerEl) return;
  containerEl.querySelectorAll(itemSelector).forEach((item, idx) => {
    const badge = item.querySelector('.shift-rule-priority-badge');
    if (badge) badge.textContent = `#${idx + 1}`;
  });
}

function getShiftModalRulePriorityOrder() {
  const list = document.getElementById('shiftModalRulesList');
  if (!list) return [...SHIFT_RULE_DEFAULT_ORDER];
  const keys = Array.from(list.querySelectorAll('.shift-rule-item'))
    .map(el => el.dataset.ruleKey)
    .filter(Boolean);
  return normalizeShiftRulePriorityList(keys);
}

function applyShiftModalRuleOrder(rawPriority) {
  const list = document.getElementById('shiftModalRulesList');
  if (!list) return;
  const order = normalizeShiftRulePriorityList(rawPriority);
  order.forEach((key) => {
    const node = list.querySelector(`.shift-rule-item[data-rule-key="${key}"]`);
    if (node) list.appendChild(node);
  });
  renumberRuleBadges(list, '.shift-rule-item');
}

function initShiftModalRuleDragDrop() {
  const list = document.getElementById('shiftModalRulesList');
  if (!list || list.dataset.dndBound === 'true') return;
  list.dataset.dndBound = 'true';

  let draggedItem = null;

  list.addEventListener('dragstart', (e) => {
    // Do not hijack dragging when user is selecting text inside form inputs
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT', 'OPTION'].includes(e.target.tagName)) {
      e.preventDefault();
      return;
    }
    const item = e.target.closest('.shift-rule-item');
    if (!item) return;
    draggedItem = item;
    item.classList.add('is-dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', item.dataset.ruleKey || '');
    }
  });

  list.addEventListener('dragover', (e) => {
    if (!draggedItem) return;
    e.preventDefault();
    const target = e.target.closest('.shift-rule-item');
    list.querySelectorAll('.shift-rule-item').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
    if (!target || target === draggedItem) return;
    const rect = target.getBoundingClientRect();
    const isAfter = (e.clientY - rect.top) > (rect.height / 2);
    target.classList.add(isAfter ? 'drag-over-bottom' : 'drag-over-top');
  });

  list.addEventListener('dragleave', (e) => {
    const target = e.target.closest('.shift-rule-item');
    if (target) target.classList.remove('drag-over-top', 'drag-over-bottom');
  });

  list.addEventListener('drop', (e) => {
    if (!draggedItem) return;
    e.preventDefault();
    const target = e.target.closest('.shift-rule-item');
    list.querySelectorAll('.shift-rule-item').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
    if (target && target !== draggedItem) {
      const rect = target.getBoundingClientRect();
      const isAfter = (e.clientY - rect.top) > (rect.height / 2);
      if (isAfter) target.after(draggedItem);
      else target.before(draggedItem);
      renumberRuleBadges(list, '.shift-rule-item');
    }
  });

  list.addEventListener('dragend', () => {
    if (draggedItem) draggedItem.classList.remove('is-dragging');
    list.querySelectorAll('.shift-rule-item').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
    draggedItem = null;
  });

  // Up / Down buttons inside modal
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.shift-rule-move-btn');
    if (!btn) return;
    e.preventDefault();
    const item = btn.closest('.shift-rule-item');
    if (!item) return;
    if (btn.dataset.move === 'up' && item.previousElementSibling) {
      item.previousElementSibling.before(item);
      renumberRuleBadges(list, '.shift-rule-item');
    } else if (btn.dataset.move === 'down' && item.nextElementSibling) {
      item.nextElementSibling.after(item);
      renumberRuleBadges(list, '.shift-rule-item');
    }
  });
}

async function persistShiftRulePriority(shiftId, orderedKeys) {
  const cleanOrder = normalizeShiftRulePriorityList(orderedKeys);
  const rulePriorityStr = cleanOrder.join(',');
  try {
    const orgId = getActiveOrgFilter();
    const res = await fetch(`/api/shifts/${shiftId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Organization-Id': orgId,
        ...(typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {})
      },
      body: JSON.stringify({ rule_priority: rulePriorityStr, org_id: orgId })
    });
    const data = await res.json();
    if (data.success) {
      const shiftObj = (state.shifts || []).find(x => String(x.id) === String(shiftId));
      if (shiftObj) {
        shiftObj.rule_priority = rulePriorityStr;
        const editBtn = document.querySelector(`.shift-card .btn-edit-shift[data-shift]`);
        // Refresh cached data-shift attribute on this card's Edit button
        const card = document.querySelector(`.shift-card-rules-list[data-shift-id="${shiftId}"]`)?.closest('.shift-card');
        const btn = card ? card.querySelector('.btn-edit-shift') : editBtn;
        if (btn && shiftObj) btn.dataset.shift = JSON.stringify(shiftObj);
      }
      const readable = cleanOrder.map((k, i) => `${i + 1}. ${SHIFT_RULE_LABELS[k] || k}`).join(' → ');
      showToast(`Rule priority updated: ${readable}`, 'success', 3500);
    } else {
      showToast(data.error || 'Failed to update rule priority', 'error');
      await loadShifts();
    }
  } catch (err) {
    showToast(`Failed to save rule priority: ${err.message}`, 'error');
    await loadShifts();
  }
}

function bindShiftCardRuleSorting(container) {
  if (!container) return;
  container.querySelectorAll('.shift-card-rules-list').forEach((listEl) => {
    const shiftId = listEl.dataset.shiftId;
    let draggedRow = null;

    listEl.addEventListener('dragstart', (e) => {
      const row = e.target.closest('.shift-card-rule-row');
      if (!row) return;
      draggedRow = row;
      row.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', row.dataset.ruleKey || '');
      }
    });

    listEl.addEventListener('dragover', (e) => {
      if (!draggedRow) return;
      e.preventDefault();
      const target = e.target.closest('.shift-card-rule-row');
      listEl.querySelectorAll('.shift-card-rule-row').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
      if (!target || target === draggedRow) return;
      const rect = target.getBoundingClientRect();
      const isAfter = (e.clientY - rect.top) > (rect.height / 2);
      target.classList.add(isAfter ? 'drag-over-bottom' : 'drag-over-top');
    });

    listEl.addEventListener('dragleave', (e) => {
      const target = e.target.closest('.shift-card-rule-row');
      if (target) target.classList.remove('drag-over-top', 'drag-over-bottom');
    });

    listEl.addEventListener('drop', async (e) => {
      if (!draggedRow) return;
      e.preventDefault();
      const target = e.target.closest('.shift-card-rule-row');
      listEl.querySelectorAll('.shift-card-rule-row').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
      if (target && target !== draggedRow) {
        const rect = target.getBoundingClientRect();
        const isAfter = (e.clientY - rect.top) > (rect.height / 2);
        if (isAfter) target.after(draggedRow);
        else target.before(draggedRow);
        renumberRuleBadges(listEl, '.shift-card-rule-row');
        const newOrder = Array.from(listEl.querySelectorAll('.shift-card-rule-row')).map(r => r.dataset.ruleKey);
        await persistShiftRulePriority(shiftId, newOrder);
      }
    });

    listEl.addEventListener('dragend', () => {
      if (draggedRow) draggedRow.classList.remove('is-dragging');
      listEl.querySelectorAll('.shift-card-rule-row').forEach(el => el.classList.remove('drag-over-top', 'drag-over-bottom'));
      draggedRow = null;
    });

    listEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-card-rule-move');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const row = btn.closest('.shift-card-rule-row');
      if (!row) return;
      let moved = false;
      if (btn.dataset.move === 'up' && row.previousElementSibling) {
        row.previousElementSibling.before(row);
        moved = true;
      } else if (btn.dataset.move === 'down' && row.nextElementSibling) {
        row.nextElementSibling.after(row);
        moved = true;
      }
      if (moved) {
        renumberRuleBadges(listEl, '.shift-card-rule-row');
        const newOrder = Array.from(listEl.querySelectorAll('.shift-card-rule-row')).map(r => r.dataset.ruleKey);
        await persistShiftRulePriority(shiftId, newOrder);
      }
    });
  });
}

let uploadedHolidaysCache = [];

function openHolidayModal() {
  document.getElementById('holidayModalName').value = '';
  document.getElementById('holidayModalDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('holidayModalType').value = 'Public Holiday';
  const pubCb = document.getElementById('holidayModalPublic');
  const bankCb = document.getElementById('holidayModalBank');
  const mercCb = document.getElementById('holidayModalMercantile');
  if (pubCb) pubCb.checked = true;
  if (bankCb) bankCb.checked = true;
  if (mercCb) mercCb.checked = false;
  document.getElementById('holidayModalRecurring').checked = true;
  document.getElementById('holidayModal').classList.add('active');
}

function closeHolidayModal() {
  document.getElementById('holidayModal').classList.remove('active');
}

function openHolidayUploadModal() {
  uploadedHolidaysCache = [];
  const fileInput = document.getElementById('inputHolidayUpload');
  if (fileInput) fileInput.value = '';
  const previewArea = document.getElementById('holidayUploadPreviewArea');
  if (previewArea) previewArea.style.display = 'none';
  const confirmBtn = document.getElementById('btnHolidayUploadConfirm');
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Import Holidays';
  }
  document.getElementById('holidayUploadModal')?.classList.add('active');
}

function closeHolidayUploadModal() {
  document.getElementById('holidayUploadModal')?.classList.remove('active');
}

function handleHolidayFileSelected(file) {
  if (!file) return;
  const fileName = file.name;
  const ext = fileName.split('.').pop().toLowerCase();
  if (!['csv', 'xlsx', 'xls'].includes(ext)) {
    showToast('Please select a valid CSV or Excel file (.csv, .xlsx, .xls)', 'warning');
    return;
  }

  showToast(`Reading and parsing ${fileName}...`, 'info');
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const fileData = e.target.result;
      const res = await fetch('/api/holidays/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileData })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to parse file');

      uploadedHolidaysCache = data.holidays || [];
      if (uploadedHolidaysCache.length === 0) {
        showToast('No valid holiday records found in the uploaded file', 'warning');
        return;
      }

      renderHolidayUploadPreview(fileName, uploadedHolidaysCache);
      showToast(`Detected ${uploadedHolidaysCache.length} holidays in ${fileName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
  reader.readAsDataURL(file);
}

function renderHolidayUploadPreview(fileName, holidays) {
  const infoEl = document.getElementById('holidayUploadFileInfo');
  const previewArea = document.getElementById('holidayUploadPreviewArea');
  const tbody = document.getElementById('holidayUploadPreviewTableBody');
  const confirmBtn = document.getElementById('btnHolidayUploadConfirm');

  if (infoEl) {
    infoEl.innerHTML = `📄 <strong>${escapeHtml(fileName)}</strong> &bull; <strong>${holidays.length}</strong> holidays detected`;
  }

  if (tbody) {
    tbody.innerHTML = holidays.map((h) => {
      const badges = [];
      if (h.public_holiday) badges.push('<span class="badge-tag" style="background:#e0f2fe;color:#0369a1;font-weight:600;font-size:0.75rem;padding:2px 6px;border-radius:10px;">🏛️ Public</span>');
      if (h.bank_holiday) badges.push('<span class="badge-tag" style="background:#fef3c7;color:#b45309;font-weight:600;font-size:0.75rem;padding:2px 6px;border-radius:10px;">🏦 Bank</span>');
      if (h.mercantile_holiday) badges.push('<span class="badge-tag" style="background:#fce7f3;color:#be185d;font-weight:600;font-size:0.75rem;padding:2px 6px;border-radius:10px;">🏢 Mercantile</span>');
      if (badges.length === 0) badges.push(`<span class="badge-holiday">${escapeHtml(h.holiday_type || 'Public')}</span>`);

      return `
        <tr>
          <td class="font-mono" style="white-space: nowrap;"><strong>${escapeHtml(h.holiday_date)}</strong></td>
          <td><strong>${escapeHtml(h.name)}</strong></td>
          <td><div style="display: flex; gap: 4px; flex-wrap: wrap;">${badges.join('')}</div></td>
        </tr>
      `;
    }).join('');
  }

  if (previewArea) previewArea.style.display = 'block';
  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.textContent = `Import ${holidays.length} Holidays`;
  }
}

async function confirmHolidaysImport() {
  if (!uploadedHolidaysCache || uploadedHolidaysCache.length === 0) {
    showToast('No holidays to import', 'warning');
    return;
  }

  const isReplace = document.querySelector('input[name="holidayImportMode"]:checked')?.value === 'replace';
  const confirmBtn = document.getElementById('btnHolidayUploadConfirm');
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Importing...';
  }

  try {
    const orgId = getActiveOrgFilter();
    const res = await fetch('/api/holidays/upload', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Organization-Id': orgId
      },
      body: JSON.stringify({
        holidays: uploadedHolidaysCache,
        replaceExisting: isReplace,
        org_id: orgId
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to import holidays');

    showToast(data.message || `Successfully saved ${data.count} holidays!`, 'success');
    closeHolidayUploadModal();
    await loadHolidays();
  } catch (err) {
    showToast(err.message, 'error');
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = `Import ${uploadedHolidaysCache.length} Holidays`;
    }
  }
}

function downloadSampleHolidaysTemplate(format = 'csv') {
  try {
    const url = `/api/holidays/sample-template?format=${encodeURIComponent(format)}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = format === 'xlsx' ? 'SpeedFace_Official_Holidays_Template.xlsx' : 'SpeedFace_Official_Holidays_Template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloading official holidays ${format.toUpperCase()} template...`, 'info', 2000);
  } catch (err) {
    const sampleCsv = `Date,Day,Holiday Description,Bank Holiday,Public Holiday,Mercantile Holiday
2026-01-03,Saturday,Duruthu Full Moon Poya Day,True,True,False
2026-01-15,Thursday,Tamil Thai Pongal Day,True,True,True
2026-02-01,Sunday,Navam Full Moon Poya Day,True,True,False
2026-02-04,Wednesday,Independence Day,True,True,True
2026-04-13,Monday,Day prior to Sinhala & Tamil New Year Day,True,True,True
2026-04-14,Tuesday,Sinhala & Tamil New Year Day,True,True,True
2026-05-01,Friday,Vesak Full Moon Poya Day,True,True,False
2026-05-01,Friday,May Day (International Workers' Day),True,True,True
2026-12-25,Friday,Christmas Day,True,True,True`;

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SpeedFace_Official_Holidays_Template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded sample holidays CSV template', 'info');
  }
}

async function openBulkShiftModal() {
  if (!state.shifts || state.shifts.length === 0) {
    await loadShifts();
  }

  const selectedCount = (state.empRegistry.selectedUserIds && state.empRegistry.selectedUserIds.size) || 0;
  const selSpan = document.getElementById('bulkShiftSelectedCount');
  if (selSpan) selSpan.textContent = selectedCount;

  const scopeSel = document.getElementById('bulkShiftScope');
  if (scopeSel) {
    const optSelected = scopeSel.querySelector('option[value="selected"]');
    if (optSelected) {
      optSelected.disabled = selectedCount === 0;
    }
    scopeSel.value = selectedCount > 0 ? 'selected' : 'all';
  }

  const shiftSelect = document.getElementById('bulkShiftSelect');
  shiftSelect.innerHTML = state.shifts.map((s) => `
    <option value="${s.id}">${escapeHtml(s.name)} (${s.start_time} - ${s.end_time})</option>
  `).join('');

  // Extract unique departments from employees
  const deptSelect = document.getElementById('bulkShiftDeptSelect');
  try {
    const res = await fetch('/api/employees');
    const data = await res.json();
    if (data.success && data.employees) {
      const depts = [...new Set(data.employees.map((e) => e.department || 'General'))].filter(Boolean);
      deptSelect.innerHTML = depts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
    }
  } catch (e) {}

  document.getElementById('bulkShiftScope').value = 'all';
  document.getElementById('bulkShiftDeptWrap').style.display = 'none';
  document.getElementById('bulkShiftModal').classList.add('active');
}

function closeBulkShiftModal() {
  document.getElementById('bulkShiftModal').classList.remove('active');
}

// Employee Upload & Import Handlers
let uploadedEmployeesCache = [];

function openEmployeeUploadModal() {
  uploadedEmployeesCache = [];
  const fileInput = document.getElementById('inputEmployeeUpload');
  if (fileInput) fileInput.value = '';
  const previewArea = document.getElementById('employeeUploadPreviewArea');
  if (previewArea) previewArea.style.display = 'none';
  const confirmBtn = document.getElementById('btnEmployeeUploadConfirm');
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Import Employees';
  }
  document.getElementById('employeeUploadModal')?.classList.add('active');
}

function closeEmployeeUploadModal() {
  document.getElementById('employeeUploadModal')?.classList.remove('active');
}

function handleEmployeeFileSelected(file) {
  if (!file) return;
  const fileName = file.name;
  const ext = fileName.split('.').pop().toLowerCase();
  if (!['csv', 'xlsx', 'xls', 'txt'].includes(ext)) {
    showToast('Please select a valid CSV or Excel file (.csv, .xlsx, .xls)', 'warning');
    return;
  }

  showToast(`Reading and parsing ${fileName}...`, 'info');
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const fileData = e.target.result;
      const res = await fetch('/api/employees/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileData })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to parse file');

      uploadedEmployeesCache = data.employees || [];
      if (uploadedEmployeesCache.length === 0) {
        showToast('No valid employee records found in the uploaded file', 'warning');
        return;
      }

      renderEmployeeUploadPreview(fileName, uploadedEmployeesCache, data.errors);
      showToast(`Detected ${uploadedEmployeesCache.length} employees in ${fileName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
  reader.readAsDataURL(file);
}

function renderEmployeeUploadPreview(fileName, employees, errors = []) {
  const infoEl = document.getElementById('employeeUploadFileInfo');
  const previewArea = document.getElementById('employeeUploadPreviewArea');
  const tbody = document.getElementById('employeeUploadPreviewTableBody');
  const confirmBtn = document.getElementById('btnEmployeeUploadConfirm');

  if (infoEl) {
    infoEl.innerHTML = `📄 <strong>${escapeHtml(fileName)}</strong> &bull; <strong>${employees.length}</strong> employees ready to import`;
  }

  if (tbody) {
    const previewRows = employees.slice(0, 50);
    tbody.innerHTML = previewRows.map((emp) => {
      const statusBadge = emp.is_active === 1
        ? '<span class="badge badge-in" style="font-size:0.75rem;">Active</span>'
        : '<span class="badge badge-out" style="font-size:0.75rem;">Inactive</span>';

      return `
        <tr>
          <td class="font-mono font-bold" style="white-space:nowrap;">${escapeHtml(emp.user_id)}</td>
          <td class="font-mono">${escapeHtml(emp.employee_service_id || '-')}</td>
          <td><strong>${escapeHtml(emp.name)}</strong></td>
          <td class="font-mono">${escapeHtml(emp.nic || '-')}</td>
          <td>${escapeHtml(emp.department || 'General')}</td>
          <td>${escapeHtml(emp.role || 'Staff')}</td>
          <td><span class="badge-tag" style="background:#f1f5f9;color:#334155;font-weight:600;font-size:0.75rem;">${escapeHtml(emp.shift_name || 'General Shift')}</span></td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');

    if (employees.length > 50) {
      tbody.innerHTML += `
        <tr>
          <td colspan="8" class="text-center text-muted py-2" style="font-style: italic; background: #f8fafc;">
            ... and ${employees.length - 50} more employee records
          </td>
        </tr>
      `;
    }
  }

  if (previewArea) previewArea.style.display = 'block';
  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.textContent = `Import ${employees.length} Employees`;
  }
}

async function confirmEmployeesImport() {
  if (!uploadedEmployeesCache || uploadedEmployeesCache.length === 0) {
    showToast('No employee records to import', 'warning');
    return;
  }

  const isReplace = document.querySelector('input[name="employeeImportMode"]:checked')?.value === 'replace';
  const syncToDevice = Boolean(document.getElementById('chkSyncUploadedToDevice')?.checked);
  const confirmBtn = document.getElementById('btnEmployeeUploadConfirm');

  if (isReplace) {
    const ok = confirm(`Are you sure you want to REPLACE ALL existing employees with these ${uploadedEmployeesCache.length} records? Existing records will be deleted.`);
    if (!ok) return;
  }

  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = `
      <span class="spin" style="display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;margin-right:6px;"></span>
      Importing ${uploadedEmployeesCache.length} Employees...
    `;
  }

  try {
    const activeOrg = getActiveOrgFilter();
    const res = await fetch('/api/employees/upload', {
      method: 'POST',
      headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        employees: uploadedEmployeesCache,
        replaceExisting: isReplace,
        syncToDevice: syncToDevice,
        org_id: (activeOrg && activeOrg !== 'ALL') ? activeOrg : undefined
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to import employees');

    showToast(data.message || `Successfully saved ${data.count} employees!`, 'success', 6000);

    if (data.deviceSyncError) {
      showToast(`Warning syncing to device: ${data.deviceSyncError}`, 'warning', 7000);
    } else if (data.deviceSyncCount > 0) {
      showToast(`Synced ${data.deviceSyncCount} employee names to SpeedFace terminal!`, 'success');
    }

    closeEmployeeUploadModal();
    await Promise.allSettled([
      loadEmployees(),
      loadDashboardStats(),
      loadDataResetSummary()
    ]);
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = `Import ${uploadedEmployeesCache.length} Employees`;
    }
  }
}

// ----------------------------------------------------
// 12. Production System Diagnostics, Health & Rolling Backups
// ----------------------------------------------------
function formatUptime(seconds) {
  if (!seconds || seconds < 0) return '0s';
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (parts.length === 0 || s > 0) parts.push(`${s}s`);
  return parts.join(' ');
}

async function loadSystemHealth() {
  try {
    const res = await fetch('/health');
    if (!res.ok) return;
    const data = await res.json();

    const uptimeEl = document.getElementById('healthUptime');
    const memoryEl = document.getElementById('healthMemory');
    const heapEl = document.getElementById('healthHeap');
    const dbSizeEl = document.getElementById('healthDbSize');
    const wsClientsEl = document.getElementById('healthWsClients');

    if (uptimeEl) {
      uptimeEl.textContent = data.uptime || formatUptime(data.uptimeSeconds);
    }
    if (memoryEl && data.memory) {
      memoryEl.textContent = `${data.memory.rssMb} MB`;
    }
    if (heapEl && data.memory) {
      heapEl.textContent = `Heap: ${data.memory.heapUsedMb} / ${data.memory.heapTotalMb} MB`;
    }
    if (dbSizeEl && data.database) {
      dbSizeEl.textContent = `${data.database.sizeMb} MB`;
    }
    if (wsClientsEl && data.webSocket) {
      wsClientsEl.textContent = `${data.webSocket.activeClients} Active`;
    }

    await loadDatabaseSnapshotsList();
  } catch (err) {
    console.error('Failed to load system health:', err);
  }
}

async function loadDatabaseSnapshotsList() {
  const container = document.getElementById('backupSnapshotsList');
  if (!container) return;

  try {
    const res = await fetch('/api/system/backups');
    const data = await res.json();
    if (!data.success || !Array.isArray(data.backups) || data.backups.length === 0) {
      container.innerHTML = '<span class="text-muted" style="font-size:0.8rem;">No snapshots found in data/backups. Click "Create Snapshot Now" to create your first backup.</span>';
      return;
    }

    container.innerHTML = data.backups.map((snap) => {
      const dateStr = snap.createdAt ? new Date(snap.createdAt).toLocaleString() : '';
      return `
        <div style="display:inline-flex; align-items:center; gap:8px; background:#fff; border:1px solid #86efac; border-radius:6px; padding:6px 10px; box-shadow:0 1px 2px rgba(0,0,0,0.04);">
          <span style="font-weight:600; color:#166534; font-size:0.8rem;" title="${escapeHtml(dateStr)}">📁 ${escapeHtml(snap.filename)}</span>
          <span class="badge font-mono" style="background:#dcfce7; color:#15803d; font-size:0.75rem;">${escapeHtml(snap.sizeFormatted)}</span>
          <a href="/api/system/backups/download/${encodeURIComponent(snap.filename)}" class="btn btn-sm btn-outline" style="padding:2px 8px; font-size:0.72rem; border-color:#86efac; color:#166534; text-decoration:none;" download>
            ⬇️ Download
          </a>
        </div>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = '<span class="text-danger" style="font-size:0.8rem;">Failed to load database snapshots list.</span>';
  }
}

async function createDatabaseSnapshot() {
  const btn = document.getElementById('btnCreateSnapshotNow');
  const originalText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = 'Creating snapshot...';
  }

  try {
    showToast('Creating SQLite database snapshot in data/backups...', 'info');
    const res = await fetch('/api/system/backups/create', { method: 'POST' });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Snapshot failed');

    const backupInfo = data.backup || {};
    const bName = backupInfo.filename || data.filename || 'Database Snapshot';
    const bSize = backupInfo.sizeFormatted || data.sizeFormatted || '';
    showToast(`Snapshot created: ${bName} ${bSize ? '(' + bSize + ')' : ''}`, 'success', 6000);
    await loadDatabaseSnapshotsList();
    await loadSystemHealth();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  }
}

async function loadSystemLogs() {
  const consoleEl = document.getElementById('serverLogsConsole');
  if (!consoleEl) return;

  try {
    const res = await fetch('/api/system/logs?limit=80');
    const data = await res.json();
    if (!data.success || !Array.isArray(data.logs) || data.logs.length === 0) {
      consoleEl.textContent = 'No logs recorded in this session yet.';
      return;
    }

    const lines = data.logs.map(log => {
      const time = log.timestamp || '';
      const lvl = (log.level || 'INFO').padEnd(5, ' ');
      const msg = log.message || '';
      return `[${time}] [${lvl}] ${msg}`;
    });

    consoleEl.textContent = lines.join('\n');
    consoleEl.scrollTop = consoleEl.scrollHeight;
  } catch (err) {
    consoleEl.textContent = `Error loading server logs: ${err.message}`;
  }
}

// =========================================================================
// 8. API SERVICE TAB & INTERACTIVE REST EXPLORER
// =========================================================================

let apiServiceInitialized = false;
let apiSelectedSnippetLang = 'curl';
let apiEndpointsList = [];
let apiActiveCategory = 'all';
let apiActiveMethod = 'all';
let apiSearchQuery = '';

async function initApiServiceTab() {
  // Update Base URL display
  const baseHost = window.location.origin;
  const baseUrlEl = document.getElementById('apiBaseUrlDisplay');
  if (baseUrlEl) {
    baseUrlEl.textContent = `${baseHost}/api`;
  }

  // Load and render all 59 API endpoints
  loadAndRenderApiCatalog();

  // Load employees for user selector dropdown if not already loaded or empty
  const userSelect = document.getElementById('apiAttSelectUser');
  if (userSelect && (userSelect.options.length <= 1 || userSelect.options[0].value === '')) {
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      const employees = data.employees || [];
      // Sort numerically by user_id
      employees.sort((a, b) => {
        const numA = parseInt(a.user_id, 10);
        const numB = parseInt(b.user_id, 10);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return String(a.user_id).localeCompare(String(b.user_id));
      });

      userSelect.innerHTML = employees.map(emp => {
        const name = emp.name || emp.employee_name || 'Unnamed';
        const dept = emp.department ? ` (${emp.department})` : '';
        return `<option value="${emp.user_id}">ID ${emp.user_id} - ${name}${dept}</option>`;
      }).join('');

      // If user 44 exists, select it as good default
      const has44 = employees.some(e => String(e.user_id) === '44');
      if (has44) {
        userSelect.value = '44';
      }
    } catch (err) {
      console.error('Failed to load employees for API tab:', err);
    }
  }

  // Initialize dates
  const monthInput = document.getElementById('apiAttMonthInput');
  const now = new Date();
  const currentYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  if (monthInput && !monthInput.value) {
    monthInput.value = currentYm;
  }

  const startInput = document.getElementById('apiAttStartDate');
  const endInput = document.getElementById('apiAttEndDate');
  const dateInput = document.getElementById('apiAttDateInput');
  const todayYmd = now.toISOString().split('T')[0];
  if (startInput && !startInput.value) startInput.value = `${currentYm}-01`;
  if (endInput && !endInput.value) endInput.value = todayYmd;
  if (dateInput && !dateInput.value) dateInput.value = todayYmd;

  // Setup event listeners only once
  if (!apiServiceInitialized) {
    setupApiServiceListeners();
    apiServiceInitialized = true;
  }

  // Update URL previews and code snippet
  updateApiUsersUrlPreview();
  updateApiAttUrlPreview();
  renderApiSnippet();
}

async function loadAndRenderApiCatalog() {
  const container = document.getElementById('apiEndpointsCatalogContainer');
  if (!container) return;

  if (apiEndpointsList.length === 0) {
    if (window.EMBEDDED_API_ENDPOINTS && Array.isArray(window.EMBEDDED_API_ENDPOINTS) && window.EMBEDDED_API_ENDPOINTS.length > 0) {
      apiEndpointsList = window.EMBEDDED_API_ENDPOINTS;
    } else {
      try {
        const res = await fetch('/api/v1/docs');
        const data = await res.json();
        if (data.endpoints && Array.isArray(data.endpoints)) {
          apiEndpointsList = data.endpoints;
        }
      } catch (err) {
        console.warn('Could not fetch /api/v1/docs dynamically:', err);
      }
    }
  }

  const total = apiEndpointsList.length || 59;
  const badgeCount = document.getElementById('apiCatalogBadgeCount');
  const totalCount = document.getElementById('apiTotalCount');
  if (badgeCount) badgeCount.textContent = `${total} Endpoints`;
  if (totalCount) totalCount.textContent = total;

  renderApiEndpointsCatalog();
}

function renderApiEndpointsCatalog() {
  const container = document.getElementById('apiEndpointsCatalogContainer');
  const countBadge = document.getElementById('apiShowingCount');
  const totalBadge = document.getElementById('apiTotalCount');
  if (!container) return;

  const total = apiEndpointsList.length || 59;
  if (totalBadge) totalBadge.textContent = total;

  // 1. FAST-PATH: If static endpoint cards already exist in DOM, filter them instantly
  const domCards = container.querySelectorAll('.api-endpoint-card');
  if (domCards && domCards.length > 0) {
    let visible = 0;
    domCards.forEach(card => {
      const epMethod = (card.getAttribute('data-method') || '').toUpperCase();
      const epCat = (card.getAttribute('data-category') || '').toLowerCase();
      const epSearch = (card.getAttribute('data-search') || '').toLowerCase();

      let show = true;
      if (apiActiveCategory !== 'all' && epCat !== apiActiveCategory.toLowerCase()) {
        show = false;
      }
      if (apiActiveMethod !== 'all' && epMethod !== apiActiveMethod.toUpperCase()) {
        show = false;
      }
      if (apiSearchQuery && !epSearch.includes(apiSearchQuery)) {
        show = false;
      }

      card.style.display = show ? 'block' : 'none';
      if (show) visible++;
    });

    if (countBadge) countBadge.textContent = visible;

    let emptyNotice = document.getElementById('apiNoMatchNotice');
    if (visible === 0) {
      if (!emptyNotice) {
        emptyNotice = document.createElement('div');
        emptyNotice.id = 'apiNoMatchNotice';
        emptyNotice.innerHTML = `
          <div style="text-align: center; padding: 48px 20px; background: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; margin-top: 10px;">
            <div style="font-size: 2rem; margin-bottom: 8px;">🔍</div>
            <div style="font-size: 1rem; font-weight: 700; color: #1e293b;">No matching endpoints found</div>
            <p style="font-size: 0.85rem; color: #64748b; margin: 4px auto 12px auto; max-width: 420px;">
              No API endpoints match your current filter or keyword.
            </p>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.resetApiCatalogFilters()" style="cursor: pointer;">
              ↺ Reset All Filters
            </button>
          </div>
        `;
        container.appendChild(emptyNotice);
      }
      emptyNotice.style.display = 'block';
    } else if (emptyNotice) {
      emptyNotice.style.display = 'none';
    }
    return;
  }

  // 2. DYNAMIC FALLBACK: If container was empty, generate cards
  const filtered = apiEndpointsList.filter(ep => {
    if (apiActiveCategory !== 'all' && (ep.category || '').toLowerCase() !== apiActiveCategory.toLowerCase()) {
      return false;
    }
    if (apiActiveMethod !== 'all' && (ep.method || '').toUpperCase() !== apiActiveMethod.toUpperCase()) {
      return false;
    }
    if (apiSearchQuery) {
      const q = apiSearchQuery;
      const matchPath = ep.path && ep.path.toLowerCase().includes(q);
      const matchAlias = ep.alias && ep.alias.toLowerCase().includes(q);
      const matchDesc = ep.description && ep.description.toLowerCase().includes(q);
      const matchCat = ep.categoryName && ep.categoryName.toLowerCase().includes(q);
      const matchMethod = ep.method && ep.method.toLowerCase().includes(q);
      const matchParams = ep.parameters && JSON.stringify(ep.parameters).toLowerCase().includes(q);
      const matchBody = ep.body && JSON.stringify(ep.body).toLowerCase().includes(q);

      if (!matchPath && !matchAlias && !matchDesc && !matchCat && !matchMethod && !matchParams && !matchBody) {
        return false;
      }
    }
    return true;
  });

  if (countBadge) countBadge.textContent = filtered.length;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 20px; background: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1;">
        <div style="font-size: 2rem; margin-bottom: 8px;">🔍</div>
        <div style="font-size: 1rem; font-weight: 700; color: #1e293b;">No matching endpoints found</div>
        <p style="font-size: 0.85rem; color: #64748b; margin: 4px auto 12px auto; max-width: 420px;">
          No API endpoints match your current search or category filter.
        </p>
        <button type="button" class="btn btn-sm btn-outline" onclick="window.resetApiCatalogFilters()" style="cursor: pointer;">
          ↺ Reset All Filters
        </button>
      </div>
    `;
    return;
  }

  const getMethodBadgeClass = (m) => {
    switch ((m || '').toUpperCase()) {
      case 'GET': return 'api-badge-get';
      case 'POST': return 'api-badge-post';
      case 'PUT': return 'api-badge-put';
      case 'DELETE': return 'api-badge-delete';
      default: return 'api-badge-get';
    }
  };

  const html = filtered.map(ep => {
    const safeId = (ep.id || ep.path).replace(/[^a-zA-Z0-9_-]/g, '_');
    const methodUpper = (ep.method || 'GET').toUpperCase();
    const methodBadgeClass = getMethodBadgeClass(methodUpper);

    // Query Parameters markup
    let paramsMarkup = '';
    if (ep.parameters && Object.keys(ep.parameters).length > 0) {
      const rows = Object.entries(ep.parameters).map(([key, desc]) => `
        <div class="api-param-row">
          <span class="api-param-key">${escapeHtml(key)}</span>
          <span class="api-param-val">${escapeHtml(String(desc))}</span>
        </div>
      `).join('');
      paramsMarkup = `
        <div style="margin-top: 10px;">
          <div class="api-params-title">
            <span>Query Parameters</span>
          </div>
          <div class="api-params-grid">${rows}</div>
        </div>
      `;
    }

    // Body schema markup
    let bodyMarkup = '';
    let defaultBodyJson = '';
    if (ep.body && Object.keys(ep.body).length > 0) {
      const sampleObj = {};
      Object.entries(ep.body).forEach(([k, v]) => {
        const valStr = String(v);
        const matchSample = valStr.match(/e\.g\.\s*"?([^",)]+)"?/i);
        if (matchSample) {
          const val = matchSample[1].replace(/\\"/g, '"');
          if (val === 'true') sampleObj[k] = true;
          else if (val === 'false') sampleObj[k] = false;
          else if (!isNaN(Number(val))) sampleObj[k] = Number(val);
          else sampleObj[k] = val;
        } else if (valStr.toLowerCase().includes('boolean')) {
          sampleObj[k] = true;
        } else if (valStr.toLowerCase().includes('number')) {
          sampleObj[k] = 1;
        } else {
          sampleObj[k] = 'example';
        }
      });
      defaultBodyJson = JSON.stringify(sampleObj, null, 2);

      const rows = Object.entries(ep.body).map(([key, desc]) => `
        <div class="api-param-row">
          <span class="api-param-key">${escapeHtml(key)}</span>
          <span class="api-param-val">${escapeHtml(String(desc))}</span>
        </div>
      `).join('');
      bodyMarkup = `
        <div style="margin-top: 10px;">
          <div class="api-params-title">
            <span>JSON Request Body Schema</span>
          </div>
          <div class="api-params-grid">${rows}</div>
        </div>
      `;
    }

    return `
      <div class="api-endpoint-card" id="card_${safeId}">
        <div class="api-card-top">
          <div class="api-endpoint-left">
            <span class="api-badge-method ${methodBadgeClass}">${methodUpper}</span>
            <span class="api-endpoint-path">${escapeHtml(ep.path)}</span>
            ${ep.alias ? `<span class="api-badge-alias">Alias: ${escapeHtml(ep.alias)}</span>` : ''}
            <span class="api-badge-cat">${escapeHtml(ep.categoryName || ep.category)}</span>
          </div>
          <div class="api-endpoint-actions">
            <button type="button" class="btn btn-sm btn-primary" onclick="window.toggleApiTestDrawer('${safeId}', '${escapeHtml(ep.id)}')" style="font-weight: 600; padding: 4px 10px; font-size: 0.76rem; display: flex; align-items: center; gap: 4px;">
              <span>⚡ Test</span>
            </button>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.copyApiEndpointPath('${escapeHtml(ep.path)}')" style="font-size: 0.74rem; padding: 4px 8px;" title="Copy path to clipboard">
              📋 Path
            </button>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.copyApiEndpointCurl('${escapeHtml(ep.id)}')" style="font-size: 0.74rem; padding: 4px 8px;" title="Copy cURL command">
              📋 cURL
            </button>
          </div>
        </div>

        <div class="api-card-content">
          <div class="api-desc">${escapeHtml(ep.description || '')}</div>
          ${paramsMarkup}
          ${bodyMarkup}

          <!-- Live Test Drawer (Hidden by default) -->
          <div class="api-test-drawer" id="drawer_${safeId}" style="display: none;">
            <div class="api-drawer-header">
              <div class="api-drawer-badges">
                <span style="font-size: 0.8rem; font-weight: 700; color: #f8fafc;">Live Test Runner:</span>
                <span class="badge" id="status_${safeId}" style="background: #475569; color: #fff; font-size: 0.72rem; padding: 3px 8px;">Ready</span>
                <span class="text-xs text-muted" id="time_${safeId}">-- ms</span>
              </div>
              <div style="display: flex; gap: 8px; align-items: center;">
                <button type="button" class="btn btn-sm btn-primary" id="btnRun_${safeId}" onclick="window.executeApiGenericTest('${escapeHtml(ep.id)}', '${safeId}')" style="padding: 4px 12px; font-size: 0.75rem; font-weight: 600;">
                  ▶ Send Request
                </button>
                <button type="button" class="btn btn-sm btn-outline" onclick="window.copyApiDrawerOutput('${safeId}')" style="font-size: 0.72rem; padding: 4px 8px; color: #e2e8f0; border-color: #475569;">
                  📋 Copy JSON
                </button>
              </div>
            </div>

            ${methodUpper !== 'GET' && defaultBodyJson ? `
              <div style="margin-bottom: 6px; font-size: 0.75rem; color: #94a3b8; font-weight: 600;">Editable Request Payload (JSON):</div>
              <textarea class="api-body-editor" id="bodyInput_${safeId}">${defaultBodyJson}</textarea>
            ` : ''}

            <pre class="api-json-pre" id="out_${safeId}">Click "Send Request" to test this endpoint live against your SpeedFace server.</pre>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = html;
}

window.toggleApiTestDrawer = function(safeId, epId) {
  const drawer = document.getElementById(`drawer_${safeId}`);
  if (!drawer) return;
  const isHidden = drawer.style.display === 'none';
  drawer.style.display = isHidden ? 'block' : 'none';
  if (isHidden) {
    const ep = apiEndpointsList.find(e => e.id === epId);
    if (ep && (ep.method || '').toUpperCase() === 'GET') {
      window.executeApiGenericTest(epId, safeId);
    }
  }
};

window.copyApiEndpointPath = function(path) {
  copyTextToClipboard(path, `Copied endpoint path: ${path}`);
};

window.copyApiEndpointCurl = function(epId) {
  const ep = apiEndpointsList.find(e => e.id === epId);
  if (!ep) return;
  const origin = window.location.origin;
  const method = (ep.method || 'GET').toUpperCase();
  let path = ep.path;
  path = path.replace(/:userId/g, '44').replace(/:id/g, '44').replace(/:orgId/g, 'demo_corp');

  const url = `${origin}${path}`;
  let curl = `curl -X ${method} "${url}" \\\n  -H "Accept: application/json"`;

  if (method !== 'GET' && ep.body) {
    const sampleObj = {};
    Object.entries(ep.body).forEach(([k, v]) => {
      const matchSample = String(v).match(/e\.g\.\s*"?([^",)]+)"?/i);
      if (matchSample) {
        const val = matchSample[1].replace(/\\"/g, '"');
        if (val === 'true') sampleObj[k] = true;
        else if (val === 'false') sampleObj[k] = false;
        else if (!isNaN(Number(val))) sampleObj[k] = Number(val);
        else sampleObj[k] = val;
      } else {
        sampleObj[k] = 'example';
      }
    });
    curl += ` \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(sampleObj)}'`;
  }

  copyTextToClipboard(curl, `cURL command for ${ep.path} copied!`);
};

window.copyApiDrawerOutput = function(safeId) {
  const out = document.getElementById(`out_${safeId}`);
  if (out) {
    copyTextToClipboard(out.textContent, 'Response copied to clipboard!');
  }
};

window.executeApiGenericTest = async function(epId, safeId) {
  const ep = apiEndpointsList.find(e => e.id === epId);
  if (!ep) return;

  const btn = document.getElementById(`btnRun_${safeId}`);
  const statusEl = document.getElementById(`status_${safeId}`);
  const timeEl = document.getElementById(`time_${safeId}`);
  const outEl = document.getElementById(`out_${safeId}`);
  const bodyInput = document.getElementById(`bodyInput_${safeId}`);

  let path = ep.path;
  path = path.replace(/:userId/g, '44').replace(/:id/g, '44').replace(/:orgId/g, 'demo_corp');

  const url = `${window.location.origin}${path}`;
  const method = (ep.method || 'GET').toUpperCase();

  let originalHtml = '';
  if (btn) {
    originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '⏳ Sending...';
  }

  const startTime = performance.now();
  try {
    const fetchOptions = {
      method: method,
      headers: { 'Accept': 'application/json' }
    };

    if (method !== 'GET' && bodyInput) {
      fetchOptions.headers['Content-Type'] = 'application/json';
      const bodyVal = bodyInput.value.trim();
      if (bodyVal) {
        try {
          JSON.parse(bodyVal);
          fetchOptions.body = bodyVal;
        } catch (jsonErr) {
          if (statusEl) {
            statusEl.textContent = 'Invalid JSON';
            statusEl.style.background = '#ef4444';
          }
          if (outEl) outEl.textContent = `JSON Syntax Error in Payload:\n${jsonErr.message}`;
          return;
        }
      }
    }

    const res = await fetch(url, fetchOptions);
    const duration = Math.round(performance.now() - startTime);

    if (timeEl) timeEl.textContent = `${duration} ms`;
    if (statusEl) {
      statusEl.textContent = `${res.status} ${res.statusText || (res.ok ? 'OK' : 'Error')}`;
      statusEl.style.background = res.ok ? '#10b981' : (res.status >= 500 ? '#ef4444' : '#f59e0b');
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await res.json();
      if (outEl) outEl.textContent = JSON.stringify(json, null, 2);
    } else {
      const text = await res.text();
      if (outEl) outEl.textContent = text.slice(0, 5000);
    }
  } catch (err) {
    const duration = Math.round(performance.now() - startTime);
    if (timeEl) timeEl.textContent = `${duration} ms`;
    if (statusEl) {
      statusEl.textContent = 'Network Error';
      statusEl.style.background = '#ef4444';
    }
    if (outEl) outEl.textContent = JSON.stringify({ error: err.message }, null, 2);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
};

window.resetApiCatalogFilters = function() {
  apiActiveCategory = 'all';
  apiActiveMethod = 'all';
  apiSearchQuery = '';

  const searchInput = document.getElementById('apiCatalogSearchInput');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('btnClearApiSearch');
  if (clearBtn) clearBtn.style.display = 'none';

  document.querySelectorAll('.api-filter-pill').forEach(p => {
    p.classList.toggle('active', p.dataset.category === 'all');
  });
  document.querySelectorAll('.api-method-filter').forEach(m => {
    m.classList.toggle('active', m.dataset.method === 'all');
  });

  renderApiEndpointsCatalog();
};

function setupApiServiceListeners() {
  // Base URL copy
  document.getElementById('btnCopyBaseApiUrl')?.addEventListener('click', () => {
    const url = document.getElementById('apiBaseUrlDisplay')?.textContent || '';
    copyTextToClipboard(url, 'Base API URL copied to clipboard!');
  });

  // Endpoints Catalog: Search input filter
  const searchInput = document.getElementById('apiCatalogSearchInput');
  const clearSearchBtn = document.getElementById('btnClearApiSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      apiSearchQuery = e.target.value.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.style.display = apiSearchQuery ? 'inline-block' : 'none';
      }
      renderApiEndpointsCatalog();
    });
  }
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      apiSearchQuery = '';
      clearSearchBtn.style.display = 'none';
      renderApiEndpointsCatalog();
    });
  }

  // Endpoints Catalog: Method filter buttons
  document.querySelectorAll('.api-method-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.api-method-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      apiActiveMethod = btn.dataset.method || 'all';
      renderApiEndpointsCatalog();
    });
  });

  // Endpoints Catalog: Category filter pills
  document.querySelectorAll('.api-filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.api-filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      apiActiveCategory = btn.dataset.category || 'all';
      renderApiEndpointsCatalog();
    });
  });

  // Endpoints Catalog: Reset filters button
  document.getElementById('btnResetApiFilters')?.addEventListener('click', window.resetApiCatalogFilters);

  // Endpoint 1: Users Filter inputs change
  ['apiUsersFilterStatus', 'apiUsersFilterDept', 'apiUsersFilterSearch'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateApiUsersUrlPreview);
    document.getElementById(id)?.addEventListener('change', updateApiUsersUrlPreview);
  });

  // Endpoint 1: Copy URL
  document.getElementById('btnCopyUsersUrl')?.addEventListener('click', () => {
    const url = document.getElementById('apiUsersRequestUrlPreview')?.textContent || '';
    copyTextToClipboard(url, 'Users API endpoint URL copied!');
  });

  // Endpoint 1: Send Request
  document.getElementById('btnSendUsersRequest')?.addEventListener('click', executeApiUsersRequest);

  // Endpoint 1: Copy JSON
  document.getElementById('btnCopyUsersJson')?.addEventListener('click', () => {
    const text = document.getElementById('apiUsersJsonOutput')?.textContent || '';
    copyTextToClipboard(text, 'Users JSON copied to clipboard!');
  });

  // Endpoint 2: Attendance Period Mode change
  document.getElementById('apiAttPeriodMode')?.addEventListener('change', (e) => {
    const mode = e.target.value;
    const monthWrap = document.getElementById('apiAttMonthWrap');
    const rangeWrap = document.getElementById('apiAttRangeWrap');
    const dateWrap = document.getElementById('apiAttDateWrap');

    if (monthWrap) monthWrap.style.display = (mode === 'month') ? 'block' : 'none';
    if (rangeWrap) rangeWrap.style.display = (mode === 'range') ? 'block' : 'none';
    if (dateWrap) dateWrap.style.display = (mode === 'date') ? 'block' : 'none';

    updateApiAttUrlPreview();
    renderApiSnippet();
  });

  // Endpoint 2: Inputs change
  ['apiAttSelectUser', 'apiAttMonthInput', 'apiAttStartDate', 'apiAttEndDate', 'apiAttDateInput', 'apiAttIncludePunches'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      updateApiAttUrlPreview();
      renderApiSnippet();
    });
    document.getElementById(id)?.addEventListener('change', () => {
      updateApiAttUrlPreview();
      renderApiSnippet();
    });
  });

  // Endpoint 2: Copy URL
  document.getElementById('btnCopyAttUrl')?.addEventListener('click', () => {
    const url = document.getElementById('apiAttRequestUrlPreview')?.textContent || '';
    copyTextToClipboard(url, 'Attendance API endpoint URL copied!');
  });

  // Endpoint 2: Send Request
  document.getElementById('btnSendAttRequest')?.addEventListener('click', executeApiAttRequest);

  // Endpoint 2: Copy JSON
  document.getElementById('btnCopyAttJson')?.addEventListener('click', () => {
    const text = document.getElementById('apiAttJsonOutput')?.textContent || '';
    copyTextToClipboard(text, 'Attendance JSON copied to clipboard!');
  });

  // Code Snippet language tabs
  document.querySelectorAll('.api-snippet-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.api-snippet-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      apiSelectedSnippetLang = btn.dataset.lang || 'curl';
      renderApiSnippet();
    });
  });

  // Copy snippet button
  document.getElementById('btnCopySnippet')?.addEventListener('click', () => {
    const text = document.getElementById('apiSnippetContent')?.textContent || '';
    copyTextToClipboard(text, 'Code snippet copied to clipboard!');
  });
}

function getApiUsersUrl() {
  const base = `${window.location.origin}/api/v1/users`;
  const params = new URLSearchParams();
  const status = document.getElementById('apiUsersFilterStatus')?.value;
  if (status && status !== 'all') params.append('status', status);

  const dept = document.getElementById('apiUsersFilterDept')?.value?.trim();
  if (dept) params.append('department', dept);

  const search = document.getElementById('apiUsersFilterSearch')?.value?.trim();
  if (search) params.append('search', search);

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function updateApiUsersUrlPreview() {
  const el = document.getElementById('apiUsersRequestUrlPreview');
  if (el) el.textContent = getApiUsersUrl();
}

async function executeApiUsersRequest() {
  const btn = document.getElementById('btnSendUsersRequest');
  const wrap = document.getElementById('apiUsersResponseWrap');
  const output = document.getElementById('apiUsersJsonOutput');
  const statusBadge = document.getElementById('apiUsersStatusBadge');
  const timeBadge = document.getElementById('apiUsersTimeBadge');
  const countBadge = document.getElementById('apiUsersCountBadge');

  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `⏳ Sending...`;

  const url = getApiUsersUrl();
  const startTime = performance.now();

  try {
    const res = await fetch(url);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    const data = await res.json();
    if (wrap) wrap.style.display = 'block';

    if (statusBadge) {
      statusBadge.textContent = `${res.status} ${res.statusText || 'OK'}`;
      statusBadge.style.background = res.ok ? '#10b981' : '#ef4444';
    }
    if (timeBadge) timeBadge.textContent = `${duration} ms`;
    if (countBadge) countBadge.textContent = `${data.count ?? data.total ?? data.users?.length ?? 0} users`;

    if (output) {
      output.textContent = JSON.stringify(data, null, 2);
    }
  } catch (err) {
    if (wrap) wrap.style.display = 'block';
    if (statusBadge) {
      statusBadge.textContent = 'Error';
      statusBadge.style.background = '#ef4444';
    }
    if (output) output.textContent = JSON.stringify({ error: err.message }, null, 2);
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
  }
}

function getApiAttUrl() {
  const userId = document.getElementById('apiAttSelectUser')?.value || '44';
  const base = `${window.location.origin}/api/v1/users/${encodeURIComponent(userId)}/attendance`;
  const mode = document.getElementById('apiAttPeriodMode')?.value || 'month';
  const params = new URLSearchParams();

  if (mode === 'month') {
    const m = document.getElementById('apiAttMonthInput')?.value;
    if (m) params.append('month', m);
  } else if (mode === 'range') {
    const s = document.getElementById('apiAttStartDate')?.value;
    const e = document.getElementById('apiAttEndDate')?.value;
    if (s) params.append('startDate', s);
    if (e) params.append('endDate', e);
  } else if (mode === 'date') {
    const d = document.getElementById('apiAttDateInput')?.value;
    if (d) params.append('date', d);
  }

  const includePunches = document.getElementById('apiAttIncludePunches')?.checked;
  if (!includePunches) {
    params.append('includePunches', 'false');
  }

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function updateApiAttUrlPreview() {
  const el = document.getElementById('apiAttRequestUrlPreview');
  if (el) el.textContent = getApiAttUrl();
}

async function executeApiAttRequest() {
  const btn = document.getElementById('btnSendAttRequest');
  const wrap = document.getElementById('apiAttResponseWrap');
  const output = document.getElementById('apiAttJsonOutput');
  const statusBadge = document.getElementById('apiAttStatusBadge');
  const timeBadge = document.getElementById('apiAttTimeBadge');
  const chipsWrap = document.getElementById('apiAttSummaryChips');

  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `⏳ Sending...`;

  const url = getApiAttUrl();
  const startTime = performance.now();

  try {
    const res = await fetch(url);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    const data = await res.json();
    if (wrap) wrap.style.display = 'block';

    if (statusBadge) {
      statusBadge.textContent = `${res.status} ${res.statusText || 'OK'}`;
      statusBadge.style.background = res.ok ? '#10b981' : '#ef4444';
    }
    if (timeBadge) timeBadge.textContent = `${duration} ms`;

    // Render KPI Chips if totals exist
    if (chipsWrap && data.totals) {
      const t = data.totals;
      chipsWrap.innerHTML = `
        <span class="badge" style="background:#eff6ff;color:#1e40af;font-size:0.75rem;padding:4px 8px;">💼 Work Days: <strong>${t.scheduled_work_days}</strong></span>
        <span class="badge" style="background:#ecfdf5;color:#047857;font-size:0.75rem;padding:4px 8px;">✅ Present: <strong>${t.present_days}</strong></span>
        <span class="badge" style="background:#fef2f2;color:#b91c1c;font-size:0.75rem;padding:4px 8px;">❌ Absent: <strong>${t.absent_days}</strong></span>
        <span class="badge" style="background:#fffbeb;color:#b45309;font-size:0.75rem;padding:4px 8px;">⏰ Late: <strong>${t.late_days}</strong></span>
        <span class="badge" style="background:#f5f3ff;color:#6d28d9;font-size:0.75rem;padding:4px 8px;">🛡️ Grace Used: <strong>${t.grace_days_used}</strong></span>
        <span class="badge" style="background:#ecfeff;color:#0e7490;font-size:0.75rem;padding:4px 8px;">⚡ Overtime: <strong>${t.total_ot_hours}H</strong></span>
        <span class="badge" style="background:#f1f5f9;color:#334155;font-size:0.75rem;padding:4px 8px;">⏱️ Worked: <strong>${t.total_worked_formatted}</strong></span>
      `;
    } else if (chipsWrap) {
      chipsWrap.innerHTML = '';
    }

    if (output) {
      output.textContent = JSON.stringify(data, null, 2);
    }
  } catch (err) {
    if (wrap) wrap.style.display = 'block';
    if (statusBadge) {
      statusBadge.textContent = 'Error';
      statusBadge.style.background = '#ef4444';
    }
    if (output) output.textContent = JSON.stringify({ error: err.message }, null, 2);
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
  }
}

function renderApiSnippet() {
  const pre = document.getElementById('apiSnippetContent');
  if (!pre) return;

  const attUrl = getApiAttUrl();
  const usersUrl = getApiUsersUrl();

  if (apiSelectedSnippetLang === 'curl') {
    pre.textContent = `# 1. Fetch all enrolled users\ncurl -X GET "${usersUrl}" \\\n  -H "Accept: application/json"\n\n# 2. Fetch calculated attendance records for employee\ncurl -X GET "${attUrl}" \\\n  -H "Accept: application/json"`;
  } else if (apiSelectedSnippetLang === 'js') {
    pre.textContent = `// Example: Fetch calculated attendance in JavaScript (Node.js or Browser)
async function getEmployeeAttendance() {
  const url = '${attUrl}';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`HTTP error! Status: \${response.status}\`);
  }
  const data = await response.json();
  console.log('Employee:', data.user.name, '| Period:', data.period.label);
  console.log('Attendance Totals:', data.totals);
  console.log('Daily Records Breakdown:', data.records);
  return data;
}

getEmployeeAttendance().catch(console.error);`;
  } else if (apiSelectedSnippetLang === 'python') {
    pre.textContent = `# Example: Fetch calculated attendance in Python
import requests

url = "${attUrl}"
response = requests.get(url, headers={"Accept": "application/json"})

if response.status_code == 200:
    data = response.json()
    user = data.get("user", {})
    totals = data.get("totals", {})
    print(f"Attendance for {user.get('name')} ({totals.get('attendance_percentage')}):")
    print(f"  Worked: {totals.get('total_worked_formatted')}, OT: {totals.get('total_ot_hours')}H")
    for record in data.get("records", []):
        print(f"  [{record['date']}] In: {record['check_in_time']} | Out: {record['check_out_time']} | Status: {record['daily_status']}")
else:
    print(f"Error {response.status_code}: {response.text}")`;
  }
}

function copyTextToClipboard(text, successMsg = 'Copied to clipboard!') {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg, 'info', 2500);
    }).catch(() => {
      fallbackCopyText(text, successMsg);
    });
  } else {
    fallbackCopyText(text, successMsg);
  }
}

function fallbackCopyText(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg, 'info', 2500);
  } catch (e) {
    showToast('Failed to copy text', 'error');
  }
  document.body.removeChild(ta);
}

// ============================================================================
// FIREBASE FIRESTORE CLOUD SYNC & MULTI-ORGANIZATION UI LOGIC
// ============================================================================

let isFirebaseSyncInitialized = false;

function initFirebaseSync() {
  if (isFirebaseSyncInitialized) return;
  isFirebaseSyncInitialized = true;

  const orgNameInput = document.getElementById('settingFirestoreOrgName');
  const orgIdInput = document.getElementById('settingFirestoreOrgId');
  const autoTag = document.getElementById('orgIdAutoTag');

  // Organization ID / Partition Code is strictly locked to active license file
  if (orgIdInput) {
    orgIdInput.readOnly = true;
    orgIdInput.style.background = '#f8fafc';
    orgIdInput.style.cursor = 'not-allowed';
  }
  if (autoTag) {
    autoTag.textContent = '🔒 LOCKED BY LICENSE FILE';
    autoTag.style.background = '#dcfce7';
    autoTag.style.color = '#15803d';
    autoTag.style.border = '1px solid #bbf7d0';
  }

  // 1. Config Form Submit - Auto-Pair with Cloud & Save Adjustable Sync Date Range
  const configForm = document.getElementById('firestoreConfigForm');
  const btnSave = document.getElementById('btnSaveFirestoreConfig');
  const rangeModeSelect = document.getElementById('settingFirestoreRangeMode');
  const daysBackWrap = document.getElementById('settingFirestoreDaysBackWrap');
  const daysBackInput = document.getElementById('settingFirestoreDaysBack');
  const customDatesWrap = document.getElementById('settingFirestoreCustomDatesWrap');
  const startDateInput = document.getElementById('settingFirestoreStartDate');
  const endDateInput = document.getElementById('settingFirestoreEndDate');
  const latestOnTimeChk = document.getElementById('settingFirestoreLatestOnTime');

  function syncFirestoreRangeInputsVisibility() {
    const mode = rangeModeSelect ? rangeModeSelect.value : 'rolling';
    if (daysBackWrap) daysBackWrap.style.display = (mode === 'rolling') ? 'block' : 'none';
    if (customDatesWrap) customDatesWrap.style.display = (mode === 'custom') ? 'grid' : 'none';
    if (latestOnTimeChk && mode === 'latest') {
      latestOnTimeChk.checked = true;
    }
  }
  window.syncFirestoreRangeInputsVisibility = syncFirestoreRangeInputsVisibility;

  rangeModeSelect?.addEventListener('change', syncFirestoreRangeInputsVisibility);

  document.querySelectorAll('.btn-fb-range-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      const todayStr = typeof getLocalYmd === 'function' ? getLocalYmd() : new Date().toISOString().slice(0, 10);
      if (preset === 'latest') {
        if (rangeModeSelect) rangeModeSelect.value = 'latest';
        if (latestOnTimeChk) latestOnTimeChk.checked = true;
      } else if (preset === '7d' || preset === '14d' || preset === '30d') {
        if (rangeModeSelect) rangeModeSelect.value = 'rolling';
        if (daysBackInput) daysBackInput.value = preset.replace('d', '');
      } else if (preset === 'this-month') {
        if (rangeModeSelect) rangeModeSelect.value = 'custom';
        if (startDateInput) startDateInput.value = `${todayStr.slice(0, 7)}-01`;
        if (endDateInput) endDateInput.value = '';
      } else if (preset === 'custom') {
        if (rangeModeSelect) rangeModeSelect.value = 'custom';
        if (startDateInput && !startDateInput.value) startDateInput.value = `${todayStr.slice(0, 7)}-01`;
        if (endDateInput && !endDateInput.value) endDateInput.value = todayStr;
      }
      syncFirestoreRangeInputsVisibility();
    });
  });

  syncFirestoreRangeInputsVisibility();

  configForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const orgName = orgNameInput?.value.trim() || '';
    // Organization ID is cryptographically derived from the active license file
    const orgId = orgIdInput?.value.trim().toUpperCase() || '';
    const intervalSeconds = document.getElementById('settingFirestoreInterval')?.value || '60';
    const autoSync = document.getElementById('settingFirestoreAutoSync')?.checked;
    const enabled = document.getElementById('settingFirestoreEnabled')?.checked;
    const syncRangeMode = rangeModeSelect?.value || 'rolling';
    const syncDaysBack = parseInt(daysBackInput?.value, 10) || 7;
    const syncStartDate = startDateInput?.value || '';
    const syncEndDate = endDateInput?.value || '';
    const syncLatestOnTime = latestOnTimeChk ? latestOnTimeChk.checked : true;

    const origSaveText = btnSave ? btnSave.innerHTML : '';
    if (btnSave) {
      btnSave.disabled = true;
      btnSave.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Saving...`;
    }

    try {
      const res = await fetch('/api/firebase/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {})
        },
        body: JSON.stringify({
          orgId,
          orgName,
          intervalSeconds,
          autoSync,
          enabled,
          syncRangeMode,
          syncDaysBack,
          syncStartDate,
          syncEndDate,
          syncLatestOnTime
        })
      });
      const data = await res.json();
      if (data.success) {
        const rangeLabel = data.status?.syncDateRange?.label || syncRangeMode;
        showToast(`🏛️ Saved Cloud Sync settings for "${data.orgName}" — Window: ${rangeLabel}`, 'success', 5000);
        updateFirebaseStatusUI(data.status);
      } else {
        showToast(data.error || 'Failed to pair with cloud', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btnSave) {
        btnSave.disabled = false;
        btnSave.innerHTML = origSaveText;
      }
    }
  });

  // 2. Test Connection Button
  const btnTest = document.getElementById('btnTestFirestoreConn');
  btnTest?.addEventListener('click', async () => {
    const origHtml = btnTest.innerHTML;
    btnTest.disabled = true;
    btnTest.innerHTML = '⚡ Testing...';
    try {
      const res = await fetch('/api/firebase/test-connection', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.online) {
        showToast(`Connected to Firestore! Latency: ${data.latencyMs}ms (${data.projectId})`, 'success', 4000);
      } else {
        showToast(data.error || 'Connection failed', 'error');
      }
      await loadFirebaseStatus();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btnTest.disabled = false;
      btnTest.innerHTML = origHtml;
    }
  });

  // 3. Sync Pending Records Button
  const btnSyncNow = document.getElementById('btnSyncFirestoreNow');
  btnSyncNow?.addEventListener('click', async () => {
    const origHtml = btnSyncNow.innerHTML;
    btnSyncNow.disabled = true;
    btnSyncNow.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Uploading...`;
    state.cloudSyncing = true;
    updateStopSyncButtonsUI();
    updateCloudSyncProgressUI({
      isSyncing: true,
      direction: 'upload',
      action: 'UPLOADING',
      message: 'Uploading attendance punches to Firestore...',
      percent: 15
    });

    try {
      const res = await fetch('/api/firebase/sync-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true, limit: 500 })
      });
      const data = await res.json();
      if (data.success && !data.stopped) {
        showToast(`Uploaded ${data.uploadedCount || 0} record(s) to Firestore for org ${data.orgId}!`, 'success', 4000);
      } else if (data.stopped) {
        showToast(`Cloud upload cancelled by user. Local punches remain 100% safe.`, 'info', 5000);
      } else if (data.quotaExceeded) {
        showToast(`Firestore Daily Quota Limit Reached (20,000 writes/day). All punches are 100% safe in SQLite and will resume when quota resets.`, 'warning', 6000);
      } else if (data.offline) {
        showToast(`System is offline. Queued records locally for next retry.`, 'warning', 4000);
      } else {
        showToast(data.message || data.error || 'Sync could not complete', 'error');
      }
      await loadFirebaseStatus();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      state.cloudSyncing = false;
      updateStopSyncButtonsUI();
      btnSyncNow.disabled = false;
      btnSyncNow.innerHTML = origHtml;
    }
  });

  // 3b. Stop Cloud Sync Buttons
  document.getElementById('btnStopFirestoreSync')?.addEventListener('click', stopCloudSync);
  document.getElementById('fbLiveSyncStopBtn')?.addEventListener('click', stopCloudSync);

  // 4. Sync Employees Button
  const btnSyncEmp = document.getElementById('btnSyncEmployeesFirestore');
  btnSyncEmp?.addEventListener('click', async () => {
    const origHtml = btnSyncEmp.innerHTML;
    btnSyncEmp.disabled = true;
    btnSyncEmp.innerHTML = '👥 Uploading...';
    try {
      const res = await fetch('/api/firebase/sync-employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceAll: true })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Synced ${data.count || 0} employees to cloud directory!`, 'success');
      } else {
        showToast(data.error || 'Failed to sync employees to cloud', 'error');
      }
      await loadFirebaseStatus();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btnSyncEmp.disabled = false;
      btnSyncEmp.innerHTML = origHtml;
    }
  });

  // 4b. Re-Queue All Records Button
  const btnResetSync = document.getElementById('btnResetCloudSync');
  btnResetSync?.addEventListener('click', async () => {
    if (!confirm('This will mark all local attendance and employee records as pending upload so they can be re-uploaded to the active organization partition in Firestore. Continue?')) {
      return;
    }
    const origHtml = btnResetSync.innerHTML;
    btnResetSync.disabled = true;
    btnResetSync.innerHTML = '🔄 Queuing...';
    try {
      const res = await fetch('/api/firebase/reset-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'all' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('All records marked as pending and queued for cloud upload!', 'success');
      } else {
        showToast(data.error || 'Failed to re-queue records', 'error');
      }
      await loadFirebaseStatus();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btnResetSync.disabled = false;
      btnResetSync.innerHTML = origHtml;
    }
  });

  // 4c. Two-Way Date Range Synchronization Handlers
  const twStartInput = document.getElementById('twoWayStartDate');
  const twEndInput = document.getElementById('twoWayEndDate');
  const twDirSelect = document.getElementById('twoWayDirection');
  const btnTwoWaySync = document.getElementById('btnRunTwoWaySync');
  const btnTwoWayIcon = document.getElementById('btnRunTwoWaySyncIcon');
  const btnTwoWayText = document.getElementById('btnRunTwoWaySyncText');
  const twResultBadge = document.getElementById('twoWaySyncResultBadge');
  const twProgressBox = document.getElementById('twoWayLiveProgressBox');
  const twStatusText = document.getElementById('twoWayLiveStatusText');
  const twCounters = document.getElementById('twoWayLiveCounters');
  const twProgressBar = document.getElementById('twoWayLiveProgressBar');

  // Initialize default date range: From 1st of current month to Today
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  const firstOfMonthStr = `${yyyy}-${mm}-01`;

  if (twStartInput && !twStartInput.value) twStartInput.value = firstOfMonthStr;
  if (twEndInput && !twEndInput.value) twEndInput.value = todayStr;

  // Preset buttons
  document.querySelectorAll('.btn-tw-date-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      const cur = new Date();
      if (preset === 'today') {
        const dStr = cur.toISOString().slice(0, 10);
        if (twStartInput) twStartInput.value = dStr;
        if (twEndInput) twEndInput.value = dStr;
      } else if (preset === 'this-month') {
        const mStr = String(cur.getMonth() + 1).padStart(2, '0');
        if (twStartInput) twStartInput.value = `${cur.getFullYear()}-${mStr}-01`;
        if (twEndInput) twEndInput.value = cur.toISOString().slice(0, 10);
      } else if (preset === 'last-month') {
        const lastM = new Date(cur.getFullYear(), cur.getMonth() - 1, 1);
        const lastMEnd = new Date(cur.getFullYear(), cur.getMonth(), 0);
        const lmStr = String(lastM.getMonth() + 1).padStart(2, '0');
        const endDay = String(lastMEnd.getDate()).padStart(2, '0');
        if (twStartInput) twStartInput.value = `${lastM.getFullYear()}-${lmStr}-01`;
        if (twEndInput) twEndInput.value = `${lastM.getFullYear()}-${lmStr}-${endDay}`;
      } else if (preset === 'all-time') {
        if (twStartInput) twStartInput.value = '2024-01-01';
        if (twEndInput) twEndInput.value = cur.toISOString().slice(0, 10);
      }
    });
  });

  // Direction select changes button text
  twDirSelect?.addEventListener('change', () => {
    const val = twDirSelect.value;
    if (btnTwoWayText) {
      if (val === 'download') {
        btnTwoWayText.textContent = 'Pull Cloud Records for Selected Range';
        if (btnTwoWayIcon) btnTwoWayIcon.textContent = '⬇️';
      } else if (val === 'upload') {
        btnTwoWayText.textContent = 'Push Local Records for Selected Range';
        if (btnTwoWayIcon) btnTwoWayIcon.textContent = '⬆️';
      } else {
        btnTwoWayText.textContent = 'Run Two-Way Sync for Selected Range';
        if (btnTwoWayIcon) btnTwoWayIcon.textContent = '🔄';
      }
    }
  });

  // Run Two-Way Sync Click Handler
  btnTwoWaySync?.addEventListener('click', async () => {
    const startDate = twStartInput?.value;
    const endDate = twEndInput?.value;
    const direction = twDirSelect?.value || 'two_way';

    if (!startDate || !endDate) {
      showToast('Please select both Start Date and End Date for synchronization', 'warning');
      return;
    }

    if (startDate > endDate) {
      showToast('Start Date cannot be after End Date', 'warning');
      return;
    }

    const origText = btnTwoWayText ? btnTwoWayText.textContent : '';
    const origIcon = btnTwoWayIcon ? btnTwoWayIcon.textContent : '';
    btnTwoWaySync.disabled = true;
    if (btnTwoWayIcon) btnTwoWayIcon.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;"></span>`;
    if (btnTwoWayText) btnTwoWayText.textContent = 'Synchronizing...';

    if (twProgressBox) twProgressBox.style.display = 'block';
    if (twStatusText) twStatusText.textContent = `Syncing (${direction}) ${startDate} to ${endDate}...`;
    if (twProgressBar) twProgressBar.style.width = '20%';
    if (twCounters) twCounters.textContent = 'Connecting to Firestore...';
    if (twResultBadge) twResultBadge.style.display = 'none';

    try {
      const res = await fetch('/api/firebase/two-way-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate, endDate, direction })
      });
      const data = await res.json();

      if (data.success) {
        if (twProgressBar) twProgressBar.style.width = '100%';
        if (twStatusText) twStatusText.textContent = 'Completed successfully!';
        if (twCounters) twCounters.textContent = `☁️ Uploaded: ${data.uploaded || 0} | ⬇️ Checked: ${data.downloaded || 0} (${data.newInserted || 0} new local)`;

        if (twResultBadge) {
          twResultBadge.style.display = 'inline-block';
          twResultBadge.style.background = '#dcfce7';
          twResultBadge.style.color = '#15803d';
          twResultBadge.style.border = '1px solid #bbf7d0';
          twResultBadge.innerHTML = `✅ Synced: ${data.uploaded || 0} uploaded, ${data.downloaded || 0} checked (${data.newInserted || 0} new local punches)`;
        }

        showToast(data.message || 'Two-way sync completed successfully!', 'success', 6000);
        await loadFirebaseStatus();
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
        if (typeof loadAttendanceRecords === 'function') loadAttendanceRecords();
      } else {
        if (twStatusText) twStatusText.textContent = 'Sync failed';
        if (twResultBadge) {
          twResultBadge.style.display = 'inline-block';
          twResultBadge.style.background = '#fee2e2';
          twResultBadge.style.color = '#991b1b';
          twResultBadge.style.border = '1px solid #fecaca';
          twResultBadge.textContent = '❌ ' + (data.error || 'Sync failed');
        }
        showToast(data.error || 'Two-way sync failed', 'error', 6000);
      }
    } catch (err) {
      if (twStatusText) twStatusText.textContent = 'Network error';
      if (twResultBadge) {
        twResultBadge.style.display = 'inline-block';
        twResultBadge.style.background = '#fee2e2';
        twResultBadge.style.color = '#991b1b';
        twResultBadge.textContent = '❌ ' + err.message;
      }
      showToast('Error running two-way sync: ' + err.message, 'error');
    } finally {
      btnTwoWaySync.disabled = false;
      if (btnTwoWayIcon) btnTwoWayIcon.textContent = origIcon || '🔄';
      if (btnTwoWayText) btnTwoWayText.textContent = origText || 'Run Two-Way Sync for Selected Range';
    }
  });

  // Master Cloud-First Sync Handler
  async function runMasterCloudSync(btn) {
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Master Syncing...`;
    }
    state.cloudSyncing = true;
    updateStopSyncButtonsUI();

    try {
      const res = await fetch('/api/firebase/sync-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {})
        },
        body: JSON.stringify({ force: true })
      });
      const data = await res.json();
      if (data.stopped) {
        showToast('Master Cloud Sync stopped by user. Local punches remain 100% safe.', 'info', 5000);
      } else if (data.success) {
        showToast(`✓ Master Cloud Sync complete: ${data.totalItemsDownloaded || 0} cloud items checked, ${data.totalItemsUploaded || 0} local items pushed!`, 'success', 6000);
      } else {
        showToast(data.error || data.message || 'Master Cloud Sync could not complete', 'error');
      }
      await loadFirebaseStatus();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
      if (typeof loadAttendanceRecords === 'function') loadAttendanceRecords();
    } catch (err) {
      showToast(`Master sync error: ${err.message}`, 'error');
    } finally {
      state.cloudSyncing = false;
      updateStopSyncButtonsUI();
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  }

  document.getElementById('btnMasterCloudSyncAll')?.addEventListener('click', (e) => {
    runMasterCloudSync(e.currentTarget);
  });
  document.getElementById('btnTwoWayFullSync')?.addEventListener('click', (e) => {
    runMasterCloudSync(e.currentTarget);
  });

    // 4d. Settings & Configuration Cloud Sync Handlers
  async function triggerSettingsSync(direction) {
    const badge = document.getElementById('settingsSyncResultBadge');
    const btnMap = {
      'upload': document.getElementById('btnPushSettingsToCloud'),
      'download': document.getElementById('btnPullSettingsFromCloud'),
      'two_way': document.getElementById('btnTwoWaySettingsSync')
    };
    const activeBtn = btnMap[direction] || document.getElementById('btnTwoWaySettingsSync');
    const origHtml = activeBtn ? activeBtn.innerHTML : '';

    if (activeBtn) {
      activeBtn.disabled = true;
      activeBtn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Syncing...`;
    }

    try {
      const res = await fetch('/api/firebase/sync-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction })
      });
      const data = await res.json();
      if (data.success) {
        updateCloudSyncProgressUI({
          isSyncing: false,
          state: 'COMPLETED',
          direction: null,
          action: 'IN_SYNC',
          percent: 100,
          message: data.message
        });
        showToast(`✓ ${data.message}`, 'success', 4000);
        if (badge) {
          badge.style.display = 'inline-block';
          badge.style.background = '#dcfce7';
          badge.style.color = '#15803d';
          badge.textContent = `✓ Settings synced (${direction}): ${data.downloaded || 0} pulled, ${data.uploaded || 0} pushed`;
        }
        if (typeof loadDeviceControlData === 'function') await loadDeviceControlData();
      } else {
        showToast(data.error || 'Failed to sync settings', 'error');
      }
    } catch (err) {
      showToast(`Settings sync error: ${err.message}`, 'error');
    } finally {
      if (activeBtn) {
        activeBtn.disabled = false;
        activeBtn.innerHTML = origHtml;
      }
    }
  }

  document.getElementById('btnPushSettingsToCloud')?.addEventListener('click', () => triggerSettingsSync('upload'));
  document.getElementById('btnPullSettingsFromCloud')?.addEventListener('click', () => triggerSettingsSync('download'));
  document.getElementById('btnTwoWaySettingsSync')?.addEventListener('click', () => triggerSettingsSync('two_way'));
  document.getElementById('btnSyncLetterheadCloud')?.addEventListener('click', () => triggerSettingsSync('two_way'));

  // 4e. Disaster Recovery: Restore Database from Cloud Handlers
  const modalRestore = document.getElementById('modalCloudRestore');
  const restoreFromDateInput = document.getElementById('restoreFromDateInput');
  const restorePartitionBadge = document.getElementById('restoreModalPartitionBadge');
  const btnExecuteRestore = document.getElementById('btnExecuteCloudRestore');

  // Set default restore date to Jan 1 of current year
  const curYr = new Date().getFullYear();
  if (restoreFromDateInput && !restoreFromDateInput.value) {
    restoreFromDateInput.value = `${curYr}-01-01`;
  }

  function openCloudRestoreModal() {
    if (!modalRestore) return;
    const activeOrg = (window.currentUser && window.currentUser.orgId) || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';
    if (restorePartitionBadge) restorePartitionBadge.textContent = activeOrg;
    if (restoreFromDateInput && !restoreFromDateInput.value) {
      restoreFromDateInput.value = `${new Date().getFullYear()}-01-01`;
    }
    const progWrap = document.getElementById('restoreLiveProgressWrap');
    if (progWrap) progWrap.style.display = 'none';
    if (btnExecuteRestore) {
      btnExecuteRestore.disabled = false;
      btnExecuteRestore.innerHTML = '<span>🚀 Start Cloud Restore</span>';
    }
    modalRestore.classList.add('active');
  }

  function closeCloudRestoreModal() {
    if (modalRestore) modalRestore.classList.remove('active');
  }

  window.openCloudRestoreModal = openCloudRestoreModal;
  window.closeCloudRestoreModal = closeCloudRestoreModal;

  document.getElementById('btnOpenCloudRestoreModal')?.addEventListener('click', openCloudRestoreModal);
  document.getElementById('btnCloseCloudRestoreModal')?.addEventListener('click', closeCloudRestoreModal);
  document.getElementById('btnCancelCloudRestore')?.addEventListener('click', closeCloudRestoreModal);
  modalRestore?.addEventListener('click', (e) => {
    if (e.target === modalRestore) closeCloudRestoreModal();
  });

  // Presets for restore from date
  document.querySelectorAll('.btn-restore-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      const now = new Date();
      if (!restoreFromDateInput) return;
      if (preset === 'this-year') {
        restoreFromDateInput.value = `${now.getFullYear()}-01-01`;
      } else if (preset === '6-months') {
        const d = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        restoreFromDateInput.value = d.toISOString().slice(0, 10);
      } else if (preset === '90-days') {
        const d = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        restoreFromDateInput.value = d.toISOString().slice(0, 10);
      } else if (preset === '30-days') {
        const d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        restoreFromDateInput.value = d.toISOString().slice(0, 10);
      } else if (preset === 'all-time') {
        restoreFromDateInput.value = '2020-01-01';
      }
    });
  });

  // Execute Cloud Restore
  btnExecuteRestore?.addEventListener('click', async () => {
    const fromDate = restoreFromDateInput?.value || `${new Date().getFullYear()}-01-01`;
    const includeMetadata = document.getElementById('restoreCheckMetadata')?.checked !== false;
    const includeAttendance = document.getElementById('restoreCheckAttendance')?.checked !== false;
    const progWrap = document.getElementById('restoreLiveProgressWrap');
    const statusText = document.getElementById('restoreLiveStatusText');
    const percentText = document.getElementById('restoreLivePercent');
    const progressBar = document.getElementById('restoreLiveProgressBar');
    const detailText = document.getElementById('restoreLiveDetailText');

    if (!includeMetadata && !includeAttendance) {
      showToast('Please select at least one data category to restore.', 'warning');
      return;
    }

    if (!confirm(`Are you sure you want to restore database from cloud?\n\n- From Date: ${fromDate}\n- Metadata: ${includeMetadata ? 'Yes' : 'No'}\n- Attendance: ${includeAttendance ? 'Yes' : 'No'}\n\nLocal data will be safely merged and updated.`)) return;

    btnExecuteRestore.disabled = true;
    btnExecuteRestore.innerHTML = '<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Restoring...';

    if (progWrap) progWrap.style.display = 'block';
    if (statusText) statusText.textContent = 'Connecting to Firestore cloud partition...';
    if (percentText) percentText.textContent = '10%';
    if (progressBar) progressBar.style.width = '10%';
    if (detailText) detailText.textContent = 'Querying partition data...';

    try {
      const res = await fetch('/api/firebase/restore-from-cloud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromDate, includeMetadata, includeAttendance })
      });
      const data = await res.json();

      if (data.success) {
        if (progressBar) progressBar.style.width = '100%';
        if (percentText) percentText.textContent = '100%';
        if (statusText) statusText.textContent = 'Restore Complete!';
        const r = data.results || {};
        if (detailText) {
          detailText.textContent = `Restored ${r.employees || 0} employees, ${r.shifts || 0} shifts, ${r.holidays || 0} holidays, ${r.settings || 0} settings, and ${r.attendance || 0} attendance logs.`;
        }

        showToast(`🎉 ${data.message || 'Database restored from cloud successfully!'}`, 'success', 8000);

        // Refresh all application views
        if (typeof loadDeviceControlData === 'function') await loadDeviceControlData();
        if (typeof loadLicenseStatus === 'function') await loadLicenseStatus();
        if (typeof loadFirebaseStatus === 'function') await loadFirebaseStatus();
        if (typeof loadOrganizationUsers === 'function') await loadOrganizationUsers();
        if (typeof loadAttendanceRecords === 'function') await loadAttendanceRecords();

        setTimeout(() => {
          closeCloudRestoreModal();
        }, 3000);
      } else {
        throw new Error(data.error || 'Restore failed');
      }
    } catch (err) {
      if (statusText) statusText.textContent = 'Restore Failed';
      if (detailText) detailText.textContent = err.message;
      showToast(`Cloud Restore Error: ${err.message}`, 'error', 6000);
    } finally {
      btnExecuteRestore.disabled = false;
      btnExecuteRestore.innerHTML = '<span>🚀 Start Cloud Restore</span>';
    }
  });

  // 5. File Upload Dropzone
  const dropZone = document.getElementById('fbKeyDropZone');
  const fileInput = document.getElementById('fbKeyFileInput');

  dropZone?.addEventListener('click', () => fileInput?.click());

  dropZone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#1d4ed8';
    dropZone.style.background = '#eff6ff';
  });

  dropZone?.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.background = '#fafafa';
  });

  dropZone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.background = '#fafafa';
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      handleKeyFileUpload(files[0]);
    }
  });

  fileInput?.addEventListener('change', (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleKeyFileUpload(files[0]);
    }
  });

  async function handleKeyFileUpload(file) {
    if (!file.name.endsWith('.json')) {
      showToast('Please upload a valid .json service account key file', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        await uploadKeyJson(text);
      } catch (err) {
        showToast('Error reading key file: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  }

  // 6. Paste JSON handlers
  const btnTogglePaste = document.getElementById('btnTogglePasteKey');
  const pasteBox = document.getElementById('fbPasteKeyBox');
  const btnCancelPaste = document.getElementById('btnCancelPasteKey');
  const btnSavePasted = document.getElementById('btnSavePastedKey');

  btnTogglePaste?.addEventListener('click', () => {
    if (pasteBox) {
      pasteBox.style.display = pasteBox.style.display === 'none' ? 'block' : 'none';
    }
  });

  btnCancelPaste?.addEventListener('click', () => {
    if (pasteBox) pasteBox.style.display = 'none';
  });

  btnSavePasted?.addEventListener('click', async () => {
    const keyVal = document.getElementById('fbKeyTextarea')?.value;
    if (!keyVal || !keyVal.trim()) {
      showToast('Please paste valid JSON service account key', 'warning');
      return;
    }
    await uploadKeyJson(keyVal.trim());
    if (pasteBox) pasteBox.style.display = 'none';
  });

  async function uploadKeyJson(jsonStringOrObj) {
    try {
      showToast('Verifying & installing service account key...', 'info');
      const res = await fetch('/api/firebase/upload-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyData: jsonStringOrObj })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Firebase Service Account installed & verified successfully!', 'success', 5000);
        await loadFirebaseStatus();
      } else {
        showToast(data.error || 'Key validation failed', 'error', 5000);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadFirebaseStatus() {
  try {
    const org = getActiveOrgFilter();
    const orgQ = (org && org !== 'ALL') ? `?orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/firebase/status${orgQ}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (data.success && data.status) {
      updateFirebaseStatusUI(data.status);
    }
  } catch (err) {
    console.warn('Could not load Firebase status:', err);
  }
}

function resolveCloudDirection(prog) {
  if (!prog) return 'upload';
  if (prog.direction) {
    const d = String(prog.direction).toLowerCase();
    if (d === 'upload' || d === 'push') return 'upload';
    if (d === 'download' || d === 'pull' || d === 'restore') return 'download';
    if (d === 'two_way') return 'two_way';
  }
  if (prog.action) {
    const a = String(prog.action).toUpperCase();
    if (a.includes('UPLOAD')) return 'upload';
    if (a.includes('DOWNLOAD')) return 'download';
  }
  const msg = String(prog.message || '').toLowerCase();
  if (msg.includes('upload') || msg.includes('push') || msg.includes('sent')) return 'upload';
  if (msg.includes('download') || msg.includes('pull') || msg.includes('restor') || msg.includes('fetch') || msg.includes('checking') || msg.includes('query')) return 'download';
  if (Number(prog.uploadedCount || 0) > 0 && !prog.downloadedCount) return 'upload';
  if (Number(prog.downloadedCount || 0) > 0 && !prog.uploadedCount) return 'download';
  return 'upload';
}
window.resolveCloudDirection = resolveCloudDirection;

function updateSidebarCloudIndicator(label, dotColor, isPulsing, direction = null) {
  const sDot = document.getElementById('sidebarCloudSyncDot');
  const sText = document.getElementById('sidebarCloudSyncText');
  const sArrow = document.getElementById('sidebarCloudDirArrow');
  const sPill = document.getElementById('sidebarCloudSyncPill');

  if (sDot) {
    sDot.style.background = dotColor || '#94a3b8';
    sDot.style.animation = isPulsing ? 'pulse 1.2s infinite' : 'none';
  }

  if (sPill) {
    sPill.classList.remove('status-uploading', 'status-downloading', 'status-synced');
    if (direction === 'upload') sPill.classList.add('status-uploading');
    else if (direction === 'download') sPill.classList.add('status-downloading');
    else if (dotColor === '#16a34a' || (label && label.includes('Synced'))) sPill.classList.add('status-synced');
  }

  if (sArrow) {
    if (direction === 'upload') {
      sArrow.style.display = 'inline-flex';
      sArrow.className = 'cloud-dir-arrow-sm arrow-up';
      sArrow.textContent = '↑';
      sArrow.title = 'Uploading to Cloud';
    } else if (direction === 'download') {
      sArrow.style.display = 'inline-flex';
      sArrow.className = 'cloud-dir-arrow-sm arrow-down';
      sArrow.textContent = '↓';
      sArrow.title = 'Downloading from Cloud';
    } else {
      sArrow.style.display = 'none';
    }
  }

  if (sText && label) {
    sText.textContent = label;
  }
}
window.updateSidebarCloudIndicator = updateSidebarCloudIndicator;

function updateCloudSyncProgressUI(prog) {
  if (!prog) return;

  const headerPill = document.getElementById('headerCloudSyncPill');
  const headerDot = document.getElementById('headerCloudSyncDot');
  const headerArrow = document.getElementById('headerCloudDirArrow');
  const headerBadge = document.getElementById('headerCloudDirBadge');
  const headerText = document.getElementById('headerCloudSyncText');

  const banner = document.getElementById('fbLiveSyncBanner');
  const bannerIcon = document.getElementById('fbLiveSyncIcon');
  const bannerTitle = document.getElementById('fbLiveSyncTitle');
  const bannerSubtitle = document.getElementById('fbLiveSyncSubtitle');
  const bannerPercent = document.getElementById('fbLiveSyncPercentBadge');
  const bannerState = document.getElementById('fbLiveSyncStatePill');
  const progressWrap = document.getElementById('fbLiveProgressBarWrap');
  const progressBar = document.getElementById('fbLiveProgressBar');
  const progressDetails = document.getElementById('fbLiveProgressDetails');
  const progressRatio = document.getElementById('fbLiveProgressRatio');
  const badge = document.getElementById('fbStatusBadge');

  if (prog.isSyncing) {
    state.cloudSyncing = true;
    updateStopSyncButtonsUI();

    const direction = resolveCloudDirection(prog);
    const isUpload = (direction === 'upload');
    const isDownload = (direction === 'download');
    const isTwoWay = (direction === 'two_way');

    const uploaded = Number(prog.uploadedCount || 0);
    const downloaded = Number(prog.downloadedCount || 0);

    // 1. Sidebar update
    let sidebarLabel = 'Cloud: Syncing...';
    if (isUpload) {
      sidebarLabel = uploaded > 0 ? `↑ Upload (${uploaded.toLocaleString()})` : '↑ Uploading...';
      updateSidebarCloudIndicator(sidebarLabel, '#2563eb', true, 'upload');
    } else if (isDownload) {
      sidebarLabel = downloaded > 0 ? `↓ Download (${downloaded.toLocaleString()})` : '↓ Downloading...';
      updateSidebarCloudIndicator(sidebarLabel, '#7c3aed', true, 'download');
    } else {
      sidebarLabel = '⇅ Two-Way Sync';
      updateSidebarCloudIndicator(sidebarLabel, '#0d9488', true, 'upload');
    }

    // 2. Header Pill update (Icon-only; full status shown on hover tooltip)
    const headerTooltip = isUpload
      ? (uploaded > 0 ? `Uploading to Cloud (${uploaded.toLocaleString()} records)` : (prog.message || 'Uploading to Cloud...'))
      : (isDownload
        ? (downloaded > 0 ? `Downloading from Cloud (${downloaded.toLocaleString()} items)` : (prog.message || 'Downloading from Cloud...'))
        : (prog.message || 'Cloud: Syncing...'));

    if (headerPill) {
      headerPill.classList.remove('status-uploading', 'status-downloading', 'status-synced');
      if (isUpload) headerPill.classList.add('status-uploading');
      else if (isDownload) headerPill.classList.add('status-downloading');
      else headerPill.classList.add('status-uploading');
      headerPill.title = headerTooltip;
    }
    if (headerDot) {
      headerDot.style.background = isDownload ? '#7c3aed' : (isTwoWay ? '#0d9488' : '#2563eb');
      headerDot.style.animation = 'pulse 1.2s infinite';
    }
    if (headerArrow) {
      headerArrow.style.display = 'inline-flex';
      headerArrow.className = isDownload ? 'cloud-dir-arrow arrow-down' : 'cloud-dir-arrow arrow-up';
      headerArrow.textContent = isDownload ? '↓' : (isTwoWay ? '⇅' : '↑');
    }
    if (headerBadge) {
      headerBadge.style.display = 'none';
    }
    if (headerText) {
      headerText.textContent = headerTooltip;
    }

    // 3. Badge in settings
    if (badge) {
      const bColor = isDownload ? '#7c3aed' : '#2563eb';
      const bText = isDownload ? '↓ Downloading...' : (isTwoWay ? '⇅ Two-Way Sync...' : '↑ Uploading...');
      badge.innerHTML = `<span class="spin" style="width:10px;height:10px;border:2px solid ${bColor};border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> ${bText}`;
      badge.style.background = isDownload ? '#faf5ff' : '#eff6ff';
      badge.style.color = isDownload ? '#7e22ce' : '#1d4ed8';
    }

    // 4. Live Banner in Settings
    if (banner) {
      banner.style.background = isDownload ? '#faf5ff' : '#eff6ff';
      banner.style.borderColor = isDownload ? '#d8b4fe' : '#93c5fd';
    }
    if (bannerIcon) {
      if (isUpload) {
        bannerIcon.innerHTML = `<span style="animation: cloudFloatUp 1.1s infinite ease-in-out; font-size:1.3rem; display:inline-block; color:#2563eb;">⬆️</span>`;
        bannerIcon.style.background = '#dbeafe';
      } else if (isDownload) {
        bannerIcon.innerHTML = `<span style="animation: cloudFloatDown 1.1s infinite ease-in-out; font-size:1.3rem; display:inline-block; color:#7c3aed;">⬇️</span>`;
        bannerIcon.style.background = '#f3e8ff';
      } else {
        bannerIcon.innerHTML = `<span class="spin" style="width:20px;height:20px;border:2.5px solid #0d9488;border-top-color:transparent;border-radius:50%;display:inline-block;"></span>`;
        bannerIcon.style.background = '#ccfbf1';
      }
    }
    if (bannerTitle) {
      if (isUpload) {
        bannerTitle.innerHTML = `Cloud Sync Engine Active <span class="badge-sync-direction up"><span style="animation: cloudFloatUp 1.1s infinite ease-in-out; display:inline-block;">↑</span> UPLOADING TO CLOUD</span>`;
      } else if (isDownload) {
        bannerTitle.innerHTML = `Cloud Sync Engine Active <span class="badge-sync-direction down"><span style="animation: cloudFloatDown 1.1s infinite ease-in-out; display:inline-block;">↓</span> DOWNLOADING FROM CLOUD</span>`;
      } else {
        bannerTitle.innerHTML = `Cloud Sync Engine Active <span class="badge-sync-direction twoway">⇅ TWO-WAY SYNC</span>`;
      }
    }
    if (bannerSubtitle) {
      bannerSubtitle.textContent = prog.message || (isUpload ? 'Actively uploading records to Firestore partition...' : 'Actively downloading updates from Cloud...');
    }
    if (bannerState) {
      if (isUpload) {
        bannerState.textContent = '↑ UPLOADING';
        bannerState.style.background = '#dbeafe';
        bannerState.style.color = '#1d4ed8';
      } else if (isDownload) {
        bannerState.textContent = '↓ DOWNLOADING';
        bannerState.style.background = '#f3e8ff';
        bannerState.style.color = '#7e22ce';
      } else {
        bannerState.textContent = '⇅ TWO-WAY SYNC';
        bannerState.style.background = '#ccfbf1';
        bannerState.style.color = '#0f766e';
      }
    }
    if (progressWrap) progressWrap.style.display = 'block';
    const pct = prog.percent || 0;
    if (progressBar) {
      progressBar.style.width = `${pct}%`;
      progressBar.style.background = isDownload ? 'linear-gradient(90deg, #c084fc, #7c3aed)' : 'linear-gradient(90deg, #38bdf8, #1d4ed8)';
    }
    if (bannerPercent) {
      bannerPercent.style.display = 'inline-block';
      bannerPercent.textContent = `${pct}%`;
    }
    if (progressDetails) {
      progressDetails.textContent = prog.message || (isUpload ? `Batch ${prog.currentBatch || 1} of ${prog.totalBatches || 1}` : 'Synchronizing cloud partition...');
    }
    if (progressRatio) {
      if (isUpload) {
        progressRatio.textContent = `${uploaded.toLocaleString()} punches uploaded`;
      } else if (isDownload) {
        progressRatio.textContent = `${downloaded.toLocaleString()} records downloaded`;
      } else {
        progressRatio.textContent = `${uploaded + downloaded} records processed`;
      }
    }
  } else {
    state.cloudSyncing = false;
    updateStopSyncButtonsUI();

    if (prog.state === 'COMPLETED') {
      updateSidebarCloudIndicator('Cloud: Synced', '#16a34a', false, null);
      if (headerPill) {
        headerPill.classList.remove('status-uploading', 'status-downloading');
        headerPill.classList.add('status-synced');
      }
      if (headerDot) {
        headerDot.style.background = '#16a34a';
        headerDot.style.animation = 'none';
      }
      if (headerArrow) headerArrow.style.display = 'none';
      if (headerBadge) headerBadge.style.display = 'none';
      if (headerText) headerText.textContent = '☁️ Cloud: Synced';

      if (banner) {
        banner.style.background = '#f0fdf4';
        banner.style.borderColor = '#bbf7d0';
      }
      if (bannerIcon) {
        bannerIcon.innerHTML = '✅';
        bannerIcon.style.background = '#dcfce7';
      }
      if (bannerTitle) bannerTitle.textContent = 'Cloud Synchronization: Complete';
      if (bannerSubtitle) bannerSubtitle.textContent = prog.message || 'All local records successfully synchronized!';
      if (bannerState) {
        bannerState.textContent = 'IN SYNC';
        bannerState.style.background = '#dcfce7';
        bannerState.style.color = '#15803d';
      }
      if (progressWrap) progressWrap.style.display = 'none';
      if (bannerPercent) bannerPercent.style.display = 'none';
    } else if (prog.state === 'STOPPED') {
      updateSidebarCloudIndicator('Cloud: Paused', '#94a3b8', false, null);
      if (headerPill) {
        headerPill.classList.remove('status-uploading', 'status-downloading', 'status-synced');
      }
      if (headerDot) {
        headerDot.style.background = '#94a3b8';
        headerDot.style.animation = 'none';
      }
      if (headerArrow) headerArrow.style.display = 'none';
      if (headerBadge) headerBadge.style.display = 'none';
      if (headerText) headerText.textContent = `☁️ Cloud: Paused (${Number(prog.totalPending || 0).toLocaleString()} Safe)`;

      if (banner) {
        banner.style.background = '#f8fafc';
        banner.style.borderColor = '#cbd5e1';
      }
      if (bannerIcon) {
        bannerIcon.innerHTML = '⏹️';
        bannerIcon.style.background = '#f1f5f9';
      }
      if (bannerTitle) bannerTitle.innerHTML = `Cloud Sync Paused <span style="font-size:0.75rem; font-weight:700; color:#475569; background:#e2e8f0; padding:2px 8px; border-radius:12px;">PUNCHES SAFE</span>`;
      if (bannerSubtitle) bannerSubtitle.textContent = prog.message || 'Cloud sync stopped by user. All local attendance records remain 100% safe in SQLite.';
      if (bannerState) {
        bannerState.textContent = 'PAUSED';
        bannerState.style.background = '#f1f5f9';
        bannerState.style.color = '#475569';
      }
      if (progressWrap) progressWrap.style.display = 'none';
      if (bannerPercent) bannerPercent.style.display = 'none';
    } else if (prog.state === 'QUOTA_EXHAUSTED') {
      if (headerPill) {
        headerPill.classList.remove('status-uploading', 'status-downloading', 'status-synced');
      }
      if (headerDot) {
        headerDot.style.background = '#ea580c';
        headerDot.style.animation = 'none';
      }
      if (headerArrow) headerArrow.style.display = 'none';
      if (headerBadge) headerBadge.style.display = 'none';
      if (headerText) headerText.textContent = `☁️ Cloud: Quota Limit (${Number(prog.totalPending || 0).toLocaleString()} Safe)`;

      if (banner) {
        banner.style.background = '#fff7ed';
        banner.style.borderColor = '#fed7aa';
      }
      if (bannerIcon) {
        bannerIcon.innerHTML = '⚠️';
        bannerIcon.style.background = '#ffedd5';
      }
      if (bannerTitle) bannerTitle.innerHTML = `Daily Write Quota Reached <span style="font-size:0.75rem; font-weight:700; color:#c2410c; background:#ffedd5; padding:2px 8px; border-radius:12px;">PUNCHES SAFE</span>`;
      if (bannerSubtitle) bannerSubtitle.textContent = prog.message || 'Google Cloud Firestore daily write quota reached (Spark Free Plan: 20,000 writes/day). All local punches remain 100% safe in SQLite.';
      if (bannerState) {
        bannerState.textContent = 'QUOTA PAUSED';
        bannerState.style.background = '#fed7aa';
        bannerState.style.color = '#9a3412';
      }
      if (progressWrap) progressWrap.style.display = 'none';
      if (bannerPercent) bannerPercent.style.display = 'none';
    } else if (prog.state === 'OFFLINE') {
      if (headerPill) {
        headerPill.classList.remove('status-uploading', 'status-downloading', 'status-synced');
      }
      if (headerDot) {
        headerDot.style.background = '#dc2626';
        headerDot.style.animation = 'none';
      }
      if (headerArrow) headerArrow.style.display = 'none';
      if (headerBadge) headerBadge.style.display = 'none';
      if (headerText) headerText.textContent = '☁️ Cloud: Offline';

      if (banner) {
        banner.style.background = '#fff1f2';
        banner.style.borderColor = '#fecdd3';
      }
      if (bannerIcon) {
        bannerIcon.innerHTML = '⚠️';
        bannerIcon.style.background = '#fee2e2';
      }
      if (bannerTitle) bannerTitle.textContent = 'Cloud Sync Paused (Offline Mode)';
      if (bannerSubtitle) bannerSubtitle.textContent = prog.message || 'Network disconnected. Punches safely queued locally.';
      if (bannerState) {
        bannerState.textContent = 'OFFLINE';
        bannerState.style.background = '#fee2e2';
        bannerState.style.color = '#991b1b';
      }
      if (progressWrap) progressWrap.style.display = 'none';
      if (bannerPercent) bannerPercent.style.display = 'none';
    }
  }
}
window.updateCloudSyncProgressUI = updateCloudSyncProgressUI;

function updateFirebaseStatusUI(status) {
  if (!status) return;

  const badge = document.getElementById('fbStatusBadge');
  const projBadge = document.getElementById('fbProjectBadge');
  const statTotal = document.getElementById('fbStatTotal');
  const statSynced = document.getElementById('fbStatSynced');
  const statPending = document.getElementById('fbStatPending');
  const statLastSync = document.getElementById('fbStatLastSync');
  const keyEmail = document.getElementById('fbKeyEmailText');
  const keyProject = document.getElementById('fbKeyProjectText');
  const keyBadge = document.getElementById('fbKeyInstalledBadge');
  const pendingKpi = document.getElementById('fbPendingKpiCard');
  const pendingSubtext = document.getElementById('fbPendingSubtext');

  // Header Pill Elements
  const headerPill = document.getElementById('headerCloudSyncPill');
  const headerDot = document.getElementById('headerCloudSyncDot');
  const headerText = document.getElementById('headerCloudSyncText');

  // Live Banner Elements
  const banner = document.getElementById('fbLiveSyncBanner');
  const bannerIcon = document.getElementById('fbLiveSyncIcon');
  const bannerTitle = document.getElementById('fbLiveSyncTitle');
  const bannerSubtitle = document.getElementById('fbLiveSyncSubtitle');
  const bannerPercent = document.getElementById('fbLiveSyncPercentBadge');
  const bannerState = document.getElementById('fbLiveSyncStatePill');
  const progressWrap = document.getElementById('fbLiveProgressBarWrap');
  const progressBar = document.getElementById('fbLiveProgressBar');
  const progressDetails = document.getElementById('fbLiveProgressDetails');
  const progressRatio = document.getElementById('fbLiveProgressRatio');

  const stats = status.stats || {};
  const pendingCount = Number(stats.pendingAttendance || 0);
  const prog = status.syncProgress || {};
  const isSyncing = Boolean(status.isSyncing || prog.isSyncing);

  // Quota Information Card Toggle
  const quotaGuide = document.getElementById('fbQuotaGuideBox');
  if (quotaGuide) {
    if (status.quotaExceeded || prog.state === 'QUOTA_EXHAUSTED') {
      quotaGuide.style.display = 'block';
      const projEl = document.getElementById('fbQuotaGuideProjId');
      if (projEl && status.projectId) projEl.textContent = status.projectId;
    } else {
      quotaGuide.style.display = 'none';
    }
  }

  // Update Paired Partition Badge
  const pairedText = document.getElementById('fbPairedOrgIdText');
  if (pairedText && status.orgId) pairedText.textContent = status.orgId;
  const twoWayOrg = document.getElementById('twoWayOrgIdDisplay');
  if (twoWayOrg && status.orgId) twoWayOrg.textContent = status.orgId;

  // Populate form fields if not currently focused by user
  const orgNameEl = document.getElementById('settingFirestoreOrgName');
  const orgIdEl = document.getElementById('settingFirestoreOrgId');
  const autoSyncEl = document.getElementById('settingFirestoreAutoSync');
  const enabledEl = document.getElementById('settingFirestoreEnabled');
  const intervalEl = document.getElementById('settingFirestoreInterval');

  if (orgNameEl && document.activeElement !== orgNameEl && status.orgName) {
    orgNameEl.value = status.orgName;
  }
  if (orgIdEl && document.activeElement !== orgIdEl && status.orgId) {
    orgIdEl.value = status.orgId;
  }
  if (autoSyncEl && status.autoSync !== undefined) {
    autoSyncEl.checked = Boolean(status.autoSync);
  }
  if (enabledEl && status.enabled !== undefined) {
    enabledEl.checked = Boolean(status.enabled);
  }
  if (intervalEl && status.intervalSeconds !== undefined && document.activeElement !== intervalEl) {
    intervalEl.value = status.intervalSeconds;
  }

  // Hook header pill click to navigate to Firebase section
  if (headerPill && !headerPill.dataset.hasListener) {
    headerPill.dataset.hasListener = 'true';
    headerPill.addEventListener('click', () => {
      if (typeof switchTab === 'function') switchTab('tab-settings');
      if (typeof switchSettingsCategory === 'function') switchSettingsCategory('cloud');
      const el = document.getElementById('firebaseSyncCard');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Visual State Determination: SYNCING, STOPPED, NOT CONFIGURED, OFFLINE, QUEUED, or IN SYNC
  if (isSyncing) {
    updateCloudSyncProgressUI(prog && prog.isSyncing ? prog : {
      isSyncing: true,
      direction: 'upload',
      action: 'UPLOADING',
      uploadedCount: prog.uploadedCount || 0,
      message: prog.message || `Uploading pending punches to partition "${status.orgId}" in Firestore...`
    });
  } else {
    state.cloudSyncing = false;
    updateStopSyncButtonsUI();

    if (prog.state === 'STOPPED') {
      updateSidebarCloudIndicator(`Cloud: Paused (${pendingCount.toLocaleString()})`, '#94a3b8', false);
      if (headerPill) {
        headerPill.style.background = '#f8fafc';
        headerPill.style.borderColor = '#cbd5e1';
        headerPill.style.color = '#475569';
      }
      if (headerDot) {
        headerDot.style.background = '#94a3b8';
        headerDot.style.animation = 'none';
      }
      if (headerText) headerText.textContent = `Cloud: Paused (${pendingCount.toLocaleString()} Queued)`;

      if (badge) {
        badge.textContent = `⏸️ Cloud Sync Paused (${pendingCount.toLocaleString()} Queued)`;
        badge.style.background = '#f1f5f9';
        badge.style.color = '#475569';
      }

      if (banner) {
        banner.style.background = '#f8fafc';
        banner.style.borderColor = '#cbd5e1';
      }
      if (bannerIcon) {
        bannerIcon.innerHTML = '⏹️';
        bannerIcon.style.background = '#f1f5f9';
      }
      if (bannerTitle) bannerTitle.innerHTML = `Cloud Sync Paused <span style="font-size:0.75rem; font-weight:700; color:#475569; background:#e2e8f0; padding:2px 8px; border-radius:12px;">PUNCHES SAFE</span>`;
      if (bannerSubtitle) bannerSubtitle.textContent = prog.message || `Sync stopped by user. All ${pendingCount.toLocaleString()} punches remain 100% safe in SQLite.`;
      if (bannerState) {
        bannerState.textContent = 'PAUSED';
        bannerState.style.background = '#f1f5f9';
        bannerState.style.color = '#475569';
      }
      if (progressWrap) progressWrap.style.display = 'none';
      if (bannerPercent) bannerPercent.style.display = 'none';

    } else if (!status.configured) {
    // 2. NO SERVICE ACCOUNT KEY
    updateSidebarCloudIndicator('Cloud: No Key', '#d97706', false);
    if (headerPill) {
      headerPill.style.background = '#fef3c7';
      headerPill.style.borderColor = '#fde68a';
      headerPill.style.color = '#92400e';
    }
    if (headerDot) {
      headerDot.style.background = '#d97706';
      headerDot.style.animation = 'none';
    }
    if (headerText) headerText.textContent = 'Cloud: No Key';

    if (badge) {
      badge.textContent = '🟡 No Key Installed';
      badge.style.background = '#fef3c7';
      badge.style.color = '#92400e';
    }

    if (banner) {
      banner.style.background = '#fffbeb';
      banner.style.borderColor = '#fde68a';
    }
    if (bannerIcon) {
      bannerIcon.innerHTML = '🔑';
      bannerIcon.style.background = '#fef3c7';
    }
    if (bannerTitle) bannerTitle.textContent = 'Firebase Cloud Sync: Not Initialized';
    if (bannerSubtitle) bannerSubtitle.textContent = 'Upload or paste your Firebase Service Account JSON key below to connect to Firestore.';
    if (bannerState) {
      bannerState.textContent = 'KEY REQUIRED';
      bannerState.style.background = '#fef3c7';
      bannerState.style.color = '#92400e';
    }
    if (progressWrap) progressWrap.style.display = 'none';
    if (bannerPercent) bannerPercent.style.display = 'none';

  } else if (status.quotaExceeded || prog.state === 'QUOTA_EXHAUSTED') {
    // 2.5 QUOTA EXCEEDED (Daily limit reached)
    updateSidebarCloudIndicator(`Cloud: Quota (${pendingCount.toLocaleString()})`, '#ea580c', false);
    if (headerPill) {
      headerPill.style.background = '#fff7ed';
      headerPill.style.borderColor = '#fdba74';
      headerPill.style.color = '#c2410c';
    }
    if (headerDot) {
      headerDot.style.background = '#ea580c';
      headerDot.style.animation = 'none';
    }
    if (headerText) headerText.textContent = `☁️ Cloud: Quota Limit (${pendingCount.toLocaleString()} Safe)`;

    if (badge) {
      badge.textContent = `⚠️ Daily Quota Limit (${pendingCount.toLocaleString()} Safe)`;
      badge.style.background = '#fff7ed';
      badge.style.color = '#c2410c';
    }

    if (banner) {
      banner.style.background = '#fff7ed';
      banner.style.borderColor = '#fed7aa';
    }
    if (bannerIcon) {
      bannerIcon.innerHTML = '⚠️';
      bannerIcon.style.background = '#ffedd5';
    }
    if (bannerTitle) {
      bannerTitle.innerHTML = `Daily Quota Reached &mdash; All ${pendingCount.toLocaleString()} Local Punches 100% Safe <span style="font-size:0.75rem; font-weight:700; color:#c2410c; background:#ffedd5; padding:2px 8px; border-radius:12px;">SPARK TIER LIMIT</span>`;
    }
    if (bannerSubtitle) {
      bannerSubtitle.innerHTML = `Google Cloud Firestore daily write quota reached (Spark Free Plan: 20,000 writes/day). Local punches remain completely safe in SQLite and sync will resume automatically when quota resets (or upgrade project <b>${status.projectId || ''}</b> to Blaze plan in Firebase Console for instant sync).`;
    }
    if (bannerState) {
      bannerState.textContent = 'QUOTA PAUSED';
      bannerState.style.background = '#fed7aa';
      bannerState.style.color = '#9a3412';
    }
    if (progressWrap) progressWrap.style.display = 'none';
    if (bannerPercent) bannerPercent.style.display = 'none';

  } else if (!status.online) {
    // 3. OFFLINE / DISCONNECTED
    updateSidebarCloudIndicator(`Cloud: Offline (${pendingCount.toLocaleString()})`, '#dc2626', false);
    if (headerPill) {
      headerPill.style.background = '#fee2e2';
      headerPill.style.borderColor = '#fca5a5';
      headerPill.style.color = '#991b1b';
    }
    if (headerDot) {
      headerDot.style.background = '#dc2626';
      headerDot.style.animation = 'none';
    }
    if (headerText) headerText.textContent = `Cloud: Offline (${pendingCount.toLocaleString()} queued)`;

    if (badge) {
      badge.textContent = '🔴 Offline (Local Queue Active)';
      badge.style.background = '#fee2e2';
      badge.style.color = '#991b1b';
    }

    if (banner) {
      banner.style.background = '#fff1f2';
      banner.style.borderColor = '#fecdd3';
    }
    if (bannerIcon) {
      bannerIcon.innerHTML = '⚠️';
      bannerIcon.style.background = '#fee2e2';
    }
    if (bannerTitle) bannerTitle.textContent = 'Offline-First Protection: Local Storage Active';
    if (bannerSubtitle) bannerSubtitle.textContent = `Internet / Firestore disconnected (${status.lastError || 'Network unreachable'}). All ${pendingCount.toLocaleString()} records are safely stored locally in SQLite.`;
    if (bannerState) {
      bannerState.textContent = 'OFFLINE QUEUE';
      bannerState.style.background = '#fee2e2';
      bannerState.style.color = '#991b1b';
    }
    if (progressWrap) progressWrap.style.display = 'none';
    if (bannerPercent) bannerPercent.style.display = 'none';

  } else if (pendingCount > 0) {
    // 4. ONLINE & PENDING
    updateSidebarCloudIndicator(`Cloud: ${pendingCount.toLocaleString()} Queued`, '#f59e0b', false);
    if (headerPill) {
      headerPill.style.background = '#fffbeb';
      headerPill.style.borderColor = '#fde68a';
      headerPill.style.color = '#92400e';
    }
    if (headerDot) {
      headerDot.style.background = '#f59e0b';
      headerDot.style.animation = 'none';
    }
    if (headerText) headerText.textContent = `Cloud: ${pendingCount.toLocaleString()} Queued`;

    if (badge) {
      badge.textContent = `⏳ ${pendingCount.toLocaleString()} Pending Upload`;
      badge.style.background = '#fef3c7';
      badge.style.color = '#92400e';
    }

    if (banner) {
      banner.style.background = '#fffbeb';
      banner.style.borderColor = '#fde68a';
    }
    if (bannerIcon) {
      bannerIcon.innerHTML = '⏳';
      bannerIcon.style.background = '#fef3c7';
    }
    if (bannerTitle) bannerTitle.textContent = `Cloud Sync: ${pendingCount.toLocaleString()} Punches Waiting in Queue`;
    if (bannerSubtitle) bannerSubtitle.textContent = `Configured for partition "${status.orgId}". Will sync automatically every ${status.intervalSeconds || 60}s or click "Upload Pending Data Now".`;
    if (bannerState) {
      bannerState.textContent = 'QUEUED';
      bannerState.style.background = '#fef3c7';
      bannerState.style.color = '#92400e';
    }
    if (progressWrap) progressWrap.style.display = 'none';
    if (bannerPercent) bannerPercent.style.display = 'none';

  } else {
    // 5. FULLY IN SYNC
    updateSidebarCloudIndicator('Cloud: Synced', '#16a34a', false);
    if (headerPill) {
      headerPill.style.background = '#f0fdf4';
      headerPill.style.borderColor = '#86efac';
      headerPill.style.color = '#166534';
    }
    if (headerDot) {
      headerDot.style.background = '#16a34a';
      headerDot.style.animation = 'none';
    }
    if (headerText) headerText.textContent = 'Cloud: Synced & Active';

    if (badge) {
      badge.textContent = '🟢 Connected & Synced';
      badge.style.background = '#dcfce7';
      badge.style.color = '#15803d';
    }

    if (banner) {
      banner.style.background = '#f0fdf4';
      banner.style.borderColor = '#bbf7d0';
    }
    if (bannerIcon) {
      bannerIcon.innerHTML = '✅';
      bannerIcon.style.background = '#dcfce7';
    }
    if (bannerTitle) bannerTitle.textContent = 'Cloud Synchronization: Up to Date';
    if (bannerSubtitle) bannerSubtitle.textContent = `All local punches are safely backed up in Firestore partition "organizations/${status.orgId}".`;
    if (bannerState) {
      bannerState.textContent = 'IN SYNC';
      bannerState.style.background = '#dcfce7';
      bannerState.style.color = '#15803d';
    }
    if (progressWrap) progressWrap.style.display = 'none';
    if (bannerPercent) bannerPercent.style.display = 'none';
  }
  }

  // Project Badge
  if (projBadge) {
    if (status.projectId) {
      projBadge.textContent = status.projectId;
      projBadge.style.display = 'inline-block';
    } else {
      projBadge.style.display = 'none';
    }
  }

  // KPIs
  if (statTotal) statTotal.textContent = Number(stats.totalAttendance || 0).toLocaleString();
  if (statSynced) statSynced.textContent = Number(stats.syncedAttendance || 0).toLocaleString();
  if (statPending) statPending.textContent = Number(stats.pendingAttendance || 0).toLocaleString();
  const statWritesSaved = document.getElementById('fbStatWritesSaved');
  if (statWritesSaved) {
    const saved = Number(stats.writesSaved || status.writesSaved || 0);
    statWritesSaved.textContent = saved.toLocaleString();
  }

  if (pendingKpi) {
    const rangeLabel = status.syncDateRange?.label || 'Configured Range';
    const outOfRange = Number(stats.outOfRangePending || 0);
    if ((stats.pendingAttendance || 0) > 0) {
      pendingKpi.style.borderColor = '#f59e0b';
      pendingKpi.style.background = '#fffbeb';
      if (pendingSubtext) {
        pendingSubtext.textContent = outOfRange > 0
          ? `${rangeLabel} (${outOfRange.toLocaleString()} older local-only)`
          : `Queued in ${rangeLabel}`;
      }
    } else {
      pendingKpi.style.borderColor = '#bfdbfe';
      pendingKpi.style.background = '#eff6ff';
      if (pendingSubtext) {
        pendingSubtext.textContent = outOfRange > 0
          ? `Synced for ${rangeLabel} (${outOfRange.toLocaleString()} older local-only)`
          : `All punches backed up (${rangeLabel})`;
      }
    }
  }

  // Sync Date Range Controls & Badge
  const rangeBadge = document.getElementById('fbActiveRangeBadge');
  const rangeModeEl = document.getElementById('settingFirestoreRangeMode');
  const daysBackEl = document.getElementById('settingFirestoreDaysBack');
  const startDateEl = document.getElementById('settingFirestoreStartDate');
  const endDateEl = document.getElementById('settingFirestoreEndDate');
  const latestOnTimeEl = document.getElementById('settingFirestoreLatestOnTime');

  if (rangeBadge && status.syncDateRange?.label) {
    const inRangeCnt = Number(stats.inRangeTotal || 0).toLocaleString();
    rangeBadge.textContent = `${status.syncDateRange.label} • ${inRangeCnt} recs`;
  }
  if (rangeModeEl && document.activeElement !== rangeModeEl && status.syncRangeMode) {
    rangeModeEl.value = status.syncRangeMode;
  }
  if (daysBackEl && document.activeElement !== daysBackEl && status.syncDaysBack !== undefined) {
    daysBackEl.value = status.syncDaysBack;
  }
  if (startDateEl && document.activeElement !== startDateEl && status.syncStartDate !== undefined) {
    startDateEl.value = status.syncStartDate || '';
  }
  if (endDateEl && document.activeElement !== endDateEl && status.syncEndDate !== undefined) {
    endDateEl.value = status.syncEndDate || '';
  }
  if (latestOnTimeEl && document.activeElement !== latestOnTimeEl && status.syncLatestOnTime !== undefined) {
    latestOnTimeEl.checked = Boolean(status.syncLatestOnTime);
  }
  if (typeof window.syncFirestoreRangeInputsVisibility === 'function') {
    window.syncFirestoreRangeInputsVisibility();
  }

  if (statLastSync) {
    if (stats.lastCloudSyncedAt) {
      const dt = new Date(stats.lastCloudSyncedAt);
      statLastSync.textContent = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (' + dt.toLocaleDateString() + ')';
    } else {
      statLastSync.textContent = 'Never';
    }
  }

  // Inputs
  const inputOrgId = document.getElementById('settingFirestoreOrgId');
  const inputOrgName = document.getElementById('settingFirestoreOrgName');
  const inputInterval = document.getElementById('settingFirestoreInterval');
  const chkAutoSync = document.getElementById('settingFirestoreAutoSync');
  const chkEnabled = document.getElementById('settingFirestoreEnabled');

  if (inputOrgId && !inputOrgId.value && status.orgId) inputOrgId.value = status.orgId;
  if (inputOrgName && !inputOrgName.value && status.orgName) inputOrgName.value = status.orgName;
  if (inputInterval && status.intervalSeconds) inputInterval.value = status.intervalSeconds;
  if (chkAutoSync) chkAutoSync.checked = Boolean(status.autoSync);
  if (chkEnabled) chkEnabled.checked = Boolean(status.enabled);

  // Key details
  if (keyEmail) keyEmail.textContent = status.clientEmail || 'No active service account';
  if (keyProject) keyProject.textContent = `Project: ${status.projectId || 'None'} | Org: ${status.orgId || 'Default'}`;
  if (keyBadge) {
    if (status.configured) {
      keyBadge.textContent = 'Installed & Active';
      keyBadge.style.background = '#dcfce7';
      keyBadge.style.color = '#15803d';
    } else {
      keyBadge.textContent = 'Missing Key';
      keyBadge.style.background = '#fee2e2';
      keyBadge.style.color = '#991b1b';
    }
  }
}

// ==========================================
// 8. User Login & Monthly Timesheet Portal
// ==========================================

function initUserLoginTab() {
  const monthInput = document.getElementById('userLoginMonth');
  if (monthInput && !monthInput.value) {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    monthInput.value = ym;
    state.userLogin.month = ym;
  }

  const idInput = document.getElementById('userLoginFingerprintId');
  if (idInput) {
    if (!idInput.value && state.userLogin.fingerprintId) {
      idInput.value = state.userLogin.fingerprintId;
    }
    setTimeout(() => idInput.focus(), 150);
  }
}

window.resetUserLoginForm = function() {
  const idInput = document.getElementById('userLoginFingerprintId');
  const monthInput = document.getElementById('userLoginMonth');
  if (idInput) idInput.value = '';
  if (monthInput) {
    const now = new Date();
    monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  state.userLogin.fingerprintId = '';
  state.userLogin.data = null;

  const alertBox = document.getElementById('userLoginAlert');
  if (alertBox) alertBox.style.display = 'none';

  const resContainer = document.getElementById('userLoginResultContainer');
  if (resContainer) resContainer.style.display = 'none';

  const placeholder = document.getElementById('userLoginPlaceholder');
  if (placeholder) placeholder.style.display = 'block';

  if (idInput) idInput.focus();
};

window.handleUserLoginSubmit = async function() {
  const idInput = document.getElementById('userLoginFingerprintId');
  const monthInput = document.getElementById('userLoginMonth');
  const alertBox = document.getElementById('userLoginAlert');
  const btnSubmit = document.getElementById('btnUserLoginSubmit');

  const fingerprintId = (idInput?.value || '').trim();
  let month = (monthInput?.value || '').trim();

  if (!month) {
    const now = new Date();
    month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    if (monthInput) monthInput.value = month;
  }

  if (!fingerprintId) {
    if (alertBox) {
      alertBox.textContent = 'Please enter your FingerPrint ID.';
      alertBox.style.display = 'block';
      alertBox.style.background = '#fef2f2';
      alertBox.style.color = '#b91c1c';
      alertBox.style.border = '1px solid #fecaca';
    }
    idInput?.focus();
    return;
  }

  if (alertBox) alertBox.style.display = 'none';

  // Loading state
  const origBtnHtml = btnSubmit ? btnSubmit.innerHTML : '';
  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = `<span class="spinner" style="display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;"></span> <span>Verifying...</span>`;
  }

  try {
    const org = getActiveOrgFilter();
    const orgQ = (org && org !== 'ALL') ? `&orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/user-login/timesheet?fingerprintId=${encodeURIComponent(fingerprintId)}&month=${encodeURIComponent(month)}${orgQ}`, {
      headers: getApiAuthHeaders()
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      const errorMsg = data.error || `FingerPrint ID '${fingerprintId}' not found.`;
      if (alertBox) {
        alertBox.innerHTML = `<strong>⚠️ Verification Notice:</strong> ${escapeHtml(errorMsg)}`;
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#b91c1c';
        alertBox.style.border = '1px solid #fecaca';
      }
      document.getElementById('userLoginResultContainer').style.display = 'none';
      document.getElementById('userLoginPlaceholder').style.display = 'block';
      showToast(errorMsg, 'error');
      return;
    }

    // Success: store state & render
    state.userLogin.fingerprintId = fingerprintId;
    state.userLogin.month = data.month;
    state.userLogin.data = data;

    renderUserLoginTimesheet(data);
    showToast(`Timesheet loaded for ${data.employee.employee_name || data.employee.name}`, 'success');

  } catch (err) {
    if (alertBox) {
      alertBox.innerHTML = `<strong>❌ Connection Error:</strong> ${escapeHtml(err.message)}`;
      alertBox.style.display = 'block';
      alertBox.style.background = '#fef2f2';
      alertBox.style.color = '#b91c1c';
      alertBox.style.border = '1px solid #fecaca';
    }
    showToast('Failed to load timesheet: ' + err.message, 'error');
  } finally {
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = origBtnHtml;
    }
  }
};

function renderUserLoginTimesheet(data) {
  const emp = data.employee || {};
  const totals = data.totals || {};
  const timesheet = data.timesheet || [];
  const org = data.org || {};

  // 1. Switch visibility
  const placeholder = document.getElementById('userLoginPlaceholder');
  const resContainer = document.getElementById('userLoginResultContainer');
  if (placeholder) placeholder.style.display = 'none';
  if (resContainer) resContainer.style.display = 'block';

  // 2. Employee Profile Card
  const empName = emp.employee_name || emp.name || `User #${emp.user_id}`;
  document.getElementById('userLoginEmpName').textContent = empName;
  document.getElementById('userLoginEmpIdBadge').textContent = `FingerPrint ID: #${emp.user_id}`;
  document.getElementById('userLoginEmpDept').textContent = `🏢 Department: ${emp.department || 'General'}`;
  document.getElementById('userLoginEmpRole').textContent = `💼 Role: ${emp.role || 'Staff'}`;
  document.getElementById('userLoginEmpShift').textContent = `⏰ Shift: ${emp.shift_name || 'General Shift'} (${emp.shift_start || '08:30'} - ${emp.shift_end || '16:15'})`;

  // Photo / Initials
  const photoContainer = document.getElementById('userLoginEmpPhoto');
  const photoUrl = emp.employee_photo || emp.photo;
  if (photoUrl && photoContainer) {
    photoContainer.innerHTML = `<img src="${photoUrl}" alt="${escapeHtml(empName)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.onerror=null;this.parentElement.innerHTML='<span style=\\'font-size:1.3rem;font-weight:800;color:#1d4ed8;\\'>${escapeHtml(empName.charAt(0).toUpperCase())}</span>';">`;
  } else if (photoContainer) {
    photoContainer.innerHTML = `<span style="font-size:1.3rem;font-weight:800;color:#1d4ed8;">${escapeHtml(empName.charAt(0).toUpperCase())}</span>`;
  }

  // Month label
  const periodLabel = data.periodLabel || data.month;
  document.getElementById('userLoginCurrentMonthLabel').textContent = periodLabel;
  document.getElementById('userLoginTimesheetSubtitle').textContent = `Timesheet for ${empName} (${periodLabel}) — Total ${timesheet.length} calendar days`;

  // 3. KPI Stat Cards
  document.getElementById('kpiScheduledDays').textContent = totals.scheduledWorkDays || 0;
  document.getElementById('kpiMonthTotalDays').textContent = `Out of ${totals.monthDays || timesheet.length} calendar days`;

  document.getElementById('kpiDaysPresent').textContent = totals.daysPresent || 0;
  document.getElementById('kpiAttPct').textContent = `Attendance: ${totals.attendance_pct || '0%'}`;

  document.getElementById('kpiDaysAbsent').textContent = totals.daysAbsent || 0;
  document.getElementById('kpiHalfDays').textContent = `Half Days: ${totals.halfDays || 0}`;

  document.getElementById('kpiTotalWorked').textContent = totals.totalWorkedFormatted || '0h 0m';

  document.getElementById('kpiTotalOt').textContent = `${totals.totalOtHours || 0} H`;
  document.getElementById('kpiGraceShort').textContent = `Grace: ${totals.graceUsed || 0} | Short Leaves: ${totals.shortLeaveUsed || 0}`;

  // 4. Timesheet Table
  const tbody = document.getElementById('userLoginTimesheetBody');
  if (tbody) {
    if (timesheet.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">No attendance punches recorded for this month.</td></tr>`;
    } else {
      tbody.innerHTML = timesheet.map((r, i) => {
        const isAbsent = (r.punch_count === 0 || r.check_in_status === 'ABSENT');
        
        const checkInPill = isAbsent
          ? `<span class="badge-absent" style="font-size:0.75rem;">🔴 Absent (No Punch)</span>`
          : (r.check_in_time && r.check_in_time !== '-')
            ? `<strong class="font-mono">${r.check_in_time}</strong> <span class="${r.check_in_badge || 'badge-on-time'}" style="font-size:0.75rem;">${escapeHtml(r.check_in_label || 'In')}</span>`
            : `<span class="text-muted">-</span>`;

        const checkOutPill = isAbsent
          ? `<span class="text-muted">-</span>`
          : (r.check_out_time && r.check_out_time !== '-')
            ? `<strong class="font-mono">${r.check_out_time}</strong> <span class="${r.check_out_badge || 'badge-on-time'}" style="font-size:0.75rem;">${escapeHtml(r.check_out_label || 'Out')}</span>`
            : `<span class="badge-tag" style="background:#f1f5f9;color:#64748b;font-size:0.75rem;">Pending / Missing</span>`;

        const dayBadgeClass = r.day_type === 'WEEKEND' ? 'badge-weekend' : (r.day_type === 'HOLIDAY' ? 'badge-holiday' : 'badge-weekday');
        const statusBadgeClass = isAbsent ? 'badge-absent' : (r.daily_badge || 'badge-on-time');

        const otBadge = (r.ot_hours && r.ot_hours > 0)
          ? `<span class="badge-tag" style="background:#f3e8ff;color:#7e22ce;font-weight:700;font-size:0.78rem;">⚡ +${r.ot_hours}H OT</span>`
          : `<span class="text-muted font-mono" style="font-size:0.8rem;">0 H</span>`;

        return `
          <tr>
            <td class="text-muted font-mono" style="font-size:0.8rem;">${i + 1}</td>
            <td class="font-mono" style="font-size:0.85rem;"><strong>${r.date}</strong></td>
            <td><span class="${dayBadgeClass}" style="font-size:0.75rem;">${escapeHtml(r.day_name || '')}</span></td>
            <td style="font-size:0.82rem;">${escapeHtml(r.shift_name || 'General')}</td>
            <td>${checkInPill}</td>
            <td>${checkOutPill}</td>
            <td class="font-mono text-center" style="font-size:0.85rem;font-weight:700;">${r.punch_count || 0}</td>
            <td class="font-mono" style="font-size:0.85rem;">${r.worked_formatted !== '-' ? `<strong>${r.worked_formatted}</strong>` : '<span class="text-muted">-</span>'}</td>
            <td>${otBadge}</td>
            <td><span class="${statusBadgeClass}" style="font-size:0.78rem;">${escapeHtml(r.daily_status || (isAbsent ? 'Absent' : 'Present'))}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  // 5. Letterhead Header details for print
  const printOrgName = document.getElementById('userLoginPrintOrgName');
  const printOrgSub = document.getElementById('userLoginPrintOrgSubtitle');
  const printOrgAddr = document.getElementById('userLoginPrintOrgAddress');
  const printPeriod = document.getElementById('userLoginPrintPeriodLabel');
  const printDate = document.getElementById('userLoginPrintDate');

  if (printOrgName && org.name) printOrgName.textContent = org.name;
  if (printOrgSub && org.subtitle) printOrgSub.textContent = org.subtitle;
  if (printOrgAddr && org.address) printOrgAddr.textContent = org.address;
  if (printPeriod) printPeriod.textContent = periodLabel;
  if (printDate) printDate.textContent = new Date().toLocaleString();
}

window.navigateUserLoginMonth = function(delta) {
  const monthInput = document.getElementById('userLoginMonth');
  let currentYm = monthInput?.value || state.userLogin.month || new Date().toISOString().slice(0, 7);

  const [yearStr, monthStr] = currentYm.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10);

  month += delta;
  if (month > 12) {
    month = 1;
    year++;
  } else if (month < 1) {
    month = 12;
    year--;
  }

  const newYm = `${year}-${String(month).padStart(2, '0')}`;
  if (monthInput) monthInput.value = newYm;
  state.userLogin.month = newYm;

  if (state.userLogin.fingerprintId) {
    window.handleUserLoginSubmit();
  }
};

window.downloadUserLoginTimesheet = function(format) {
  if (!state.userLogin.data || !state.userLogin.data.employee) {
    showToast('Please load a timesheet first.', 'warning');
    return;
  }

  const userId = state.userLogin.data.employee.user_id;
  const month = state.userLogin.month || state.userLogin.data.month;
  const downloadUrl = `/api/reports/export?type=monthly&scope=single&userId=${encodeURIComponent(userId)}&month=${encodeURIComponent(month)}&format=${format}`;

  showToast(`Preparing ${format.toUpperCase()} timesheet download...`, 'info', 2500);

  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', `Timesheet_ID${userId}_Month_${month}.${format}`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

window.printUserLoginTimesheet = function() {
  if (!state.userLogin.data || !state.userLogin.data.employee) {
    showToast('Please load a timesheet first.', 'warning');
    return;
  }

  const prevTitle = document.title;
  const empName = state.userLogin.data.employee.employee_name || state.userLogin.data.employee.name || state.userLogin.data.employee.user_id;
  document.title = `Timesheet_${empName}_${state.userLogin.month}`;
  
  window.print();

  setTimeout(() => {
    document.title = prevTitle;
  }, 1000);
};

// ============================================================================
// SYSTEM AUTHENTICATION, RBAC & SETTINGS / USER MANAGEMENT LOGIC
// ============================================================================

let isLoginSyncRunning = false;
let lastLoginSyncTime = 0;

async function syncSystemUsersOnLogin(targetOrg = null, force = false) {
  const orgInput = document.getElementById('inputLoginOrgId');
  const orgId = (targetOrg || orgInput?.value || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

  // Rate limit: don't re-sync within 10 seconds unless forced
  const now = Date.now();
  if (!force && isLoginSyncRunning) return;
  if (!force && (now - lastLoginSyncTime < 10000)) return;

  isLoginSyncRunning = true;
  lastLoginSyncTime = now;

  const syncBox = document.getElementById('loginCloudSyncStatus');
  const syncIcon = document.getElementById('loginCloudSyncIcon');
  const syncText = document.getElementById('loginCloudSyncText');

  if (syncBox && syncText && syncIcon) {
    syncBox.style.display = 'flex';
    syncBox.style.background = '#f0f9ff';
    syncBox.style.borderColor = '#bae6fd';
    syncBox.style.color = '#0369a1';
    syncIcon.className = 'spin';
    syncIcon.textContent = '';
    syncIcon.style.display = 'inline-block';
    syncText.textContent = `Syncing users from cloud for ${orgId}...`;
  }

  try {
    const res = await fetch('/api/auth/sync-users-from-cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId })
    });
    const data = await res.json();

    if (data.success && syncBox && syncText && syncIcon) {
      syncIcon.className = '';
      syncIcon.style.display = 'none';
      syncBox.style.background = '#f0fdf4';
      syncBox.style.borderColor = '#bbf7d0';
      syncBox.style.color = '#15803d';
      const count = data.count !== undefined ? data.count : (data.totalUsers || 0);
      syncText.innerHTML = `☁️ Cloud Users Synchronized (${count} user${count === 1 ? '' : 's'} available)`;

      setTimeout(() => {
        if (syncBox && syncBox.style.color === 'rgb(21, 128, 61)') {
          syncBox.style.display = 'none';
        }
      }, 3500);
    }
  } catch (err) {
    console.warn('[AUTH] Background cloud users sync noticed offline or error:', err.message);
    if (syncBox) syncBox.style.display = 'none';
  } finally {
    isLoginSyncRunning = false;
  }
}
window.syncSystemUsersOnLogin = syncSystemUsersOnLogin;

function lockSystem() {
  if (window.RBAC) {
    window.RBAC.clearSession();
  }
  document.body.classList.add('system-locked');
  const modal = document.getElementById('modalSystemLogin');
  if (modal) {
    modal.classList.add('locked-modal');
    modal.style.display = 'flex';
  }
  const btnClose = document.getElementById('btnCloseLoginModal');
  if (btnClose) btnClose.style.display = 'none';

  const lockedNotice = document.getElementById('loginLockedNotice');
  if (lockedNotice) lockedNotice.style.display = 'flex';

  const orgInput = document.getElementById('inputLoginOrgId');
  if (orgInput) {
    orgInput.style.borderColor = '';
    orgInput.style.boxShadow = '';
    if (!orgInput.value) {
      orgInput.value = localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';
    }
  }

  // Automatically sync system users from cloud when System Authentication page loads
  if (typeof syncSystemUsersOnLogin === 'function') {
    syncSystemUsersOnLogin(orgInput ? orgInput.value : null);
  }
  const alertBox = document.getElementById('loginAlertBox');
  if (alertBox) {
    alertBox.style.display = 'none';
    alertBox.innerHTML = '';
  }
  const userInput = document.getElementById('inputLoginUsername');
  const pwdInput = document.getElementById('inputLoginPassword');
  if (pwdInput) pwdInput.value = '';
  if (userInput) {
    userInput.value = '';
    setTimeout(() => { try { userInput.focus(); } catch (e) {} }, 100);
  }
}

function unlockSystem() {
  document.body.classList.remove('system-locked');
  const modal = document.getElementById('modalSystemLogin');
  if (modal) {
    modal.classList.remove('locked-modal');
    modal.style.display = 'none';
  }
  const btnClose = document.getElementById('btnCloseLoginModal');
  if (btnClose) btnClose.style.display = 'none';
  if (typeof recordUserActivity === 'function') recordUserActivity();
}

window.systemLogout = function (e, reason) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
    e.stopPropagation();
  }
  state.currentUser = null;
  state.authToken = null;
  state.selectedOrgPartition = null;
  state.activePartition = null;
  try {
    localStorage.removeItem('speedface_auth_user');
    localStorage.removeItem('speedface_auth_token');
    sessionStorage.removeItem('speedface_auth_user');
    sessionStorage.removeItem('speedface_auth_token');
  } catch (err) {}
  resetFrontendPartitionCaches(getActiveOrgFilter());

  applyRolePermissions(null);
  if (typeof enforceLicenseLockScreen === 'function' && cachedLicenseStatus) {
    enforceLicenseLockScreen(cachedLicenseStatus);
  }
  lockSystem();

  if (reason === 'idle') {
    const alertBox = document.getElementById('loginAlertBox');
    const timeDesc = currentIdleTimeoutMins === 1 ? '1 minute' : `${currentIdleTimeoutMins} minutes`;
    if (alertBox) {
      alertBox.style.display = 'block';
      alertBox.style.background = '#fffbeb';
      alertBox.style.color = '#92400e';
      alertBox.style.border = '1px solid #fcd34d';
      alertBox.innerHTML = `<strong>⏰ Session Expired:</strong><div style="margin-top: 4px; font-weight: 500;">You have been automatically logged out due to ${timeDesc} of inactivity. Please enter your credentials to resume.</div>`;
    }
    showToast(`Logged out due to ${timeDesc} of inactivity. Dashboard locked until next sign in.`, 'warning', 6000);
  } else {
    showToast('Logged out of system. Dashboard locked until next sign in.', 'info');
  }
  if (typeof recordUserActivity === 'function') recordUserActivity();
};
const systemLogout = window.systemLogout;

// ============================================================================
// CONFIGURABLE IDLE ACTIVITY DETECTION & AUTO-LOGOUT
// ============================================================================
let currentIdleTimeoutMins = 5; // Default: 5 minutes (0 = Disabled)
let idleTimeoutMs = 5 * 60 * 1000;
let lastUserActivityTimestamp = Date.now();
let idleDetectionInterval = null;
let idleLiveTickInterval = null;

function recordUserActivity() {
  lastUserActivityTimestamp = Date.now();
}
window.recordUserActivity = recordUserActivity;

function updateIdleTimeoutUI() {
  const badge = document.getElementById('badgeIdleTimeoutStatus');
  const lblMins = document.getElementById('lblActiveTimeoutMins');
  const lblReauth = document.getElementById('lblReauthRequired');
  const presetSelect = document.getElementById('settingIdleTimeoutPreset');
  const customRow = document.getElementById('rowCustomIdleTimeout');
  const customInput = document.getElementById('settingIdleTimeoutCustom');

  if (currentIdleTimeoutMins === 0) {
    if (badge) {
      badge.textContent = 'DISABLED';
      badge.style.background = '#f1f5f9';
      badge.style.color = '#475569';
    }
    if (lblMins) lblMins.textContent = 'Disabled (Never Timeout)';
    if (lblReauth) {
      lblReauth.textContent = 'Disabled';
      lblReauth.style.color = '#64748b';
    }
  } else {
    const minsText = `${currentIdleTimeoutMins} MINS ACTIVE`;
    if (badge) {
      badge.textContent = minsText;
      badge.style.background = '#dcfce7';
      badge.style.color = '#15803d';
    }
    if (lblMins) lblMins.textContent = `${currentIdleTimeoutMins} Minutes`;
    if (lblReauth) {
      lblReauth.textContent = 'Active';
      lblReauth.style.color = '#15803d';
    }
  }

  // Update preset select dropdown if available
  if (presetSelect) {
    const knownPresets = ['0', '1', '3', '5', '10', '15', '30', '60', '120'];
    const valStr = String(currentIdleTimeoutMins);
    if (knownPresets.includes(valStr)) {
      presetSelect.value = valStr;
      if (customRow) customRow.style.display = 'none';
    } else {
      presetSelect.value = 'custom';
      if (customRow) customRow.style.display = 'block';
      if (customInput) customInput.value = currentIdleTimeoutMins;
    }
  }
}
window.updateIdleTimeoutUI = updateIdleTimeoutUI;

function setIdleTimeout(mins, save = false) {
  const parsed = parseInt(mins, 10);
  if (isNaN(parsed) || parsed < 0) return Promise.resolve({ success: false });

  currentIdleTimeoutMins = parsed;
  if (parsed === 0) {
    idleTimeoutMs = 0;
    console.log('[AUTH] Session idle auto-logout disabled.');
  } else {
    idleTimeoutMs = parsed * 60 * 1000;
    console.log(`[AUTH] Session idle auto-logout set to ${parsed} minute(s) (${idleTimeoutMs}ms).`);
  }
  lastUserActivityTimestamp = Date.now();
  updateIdleTimeoutUI();

  if (save) {
    return fetch('/api/settings', {
      method: 'POST',
      headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ session_idle_timeout_mins: String(parsed), orgId: getActiveOrgFilter() })
    }).then(r => r.json()).catch(err => ({ success: false, error: err.message }));
  }
  return Promise.resolve({ success: true, timeoutMins: parsed });
}
window.setIdleTimeout = setIdleTimeout;

async function loadIdleTimeoutSettings() {
  try {
    const org = getActiveOrgFilter();
    const orgQ = (org && org !== 'ALL') ? `?orgId=${encodeURIComponent(org)}` : '';
    const res = await fetch(`/api/settings${orgQ}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (data.success && data.settings && data.settings.session_idle_timeout_mins !== undefined) {
      setIdleTimeout(data.settings.session_idle_timeout_mins, false);
    } else {
      updateIdleTimeoutUI();
    }
  } catch (err) {
    console.warn('[AUTH] Could not load idle timeout setting:', err.message);
    updateIdleTimeoutUI();
  }
}
window.loadIdleTimeoutSettings = loadIdleTimeoutSettings;

function checkUserIdleTimeout() {
  if (!state.currentUser) return; // Only apply auto-logout when user is actively logged in
  if (idleTimeoutMs === 0) return; // Disabled
  const now = Date.now();
  const elapsed = now - lastUserActivityTimestamp;
  if (elapsed >= idleTimeoutMs) {
    console.warn(`[AUTH] System idle for ${Math.round(elapsed / 1000)}s (>= ${currentIdleTimeoutMins} minutes). Logging out automatically.`);
    systemLogout(null, 'idle');
  }
}
window.checkUserIdleTimeout = checkUserIdleTimeout;

function initIdleAutoLogout() {
  lastUserActivityTimestamp = Date.now();

  const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click', 'wheel'];
  let throttleTimer = null;
  const onActivity = () => {
    if (!throttleTimer) {
      recordUserActivity();
      throttleTimer = setTimeout(() => { throttleTimer = null; }, 1000);
    }
  };

  activityEvents.forEach(evtName => {
    window.addEventListener(evtName, onActivity, { passive: true });
  });

  // Re-check immediately if user returns to this browser tab after being away
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkUserIdleTimeout();
    }
  });

  // Check timeout every 5 seconds
  if (idleDetectionInterval) clearInterval(idleDetectionInterval);
  idleDetectionInterval = setInterval(checkUserIdleTimeout, 5000);

  // Live countdown indicator tick every 1 second
  if (idleLiveTickInterval) clearInterval(idleLiveTickInterval);
  idleLiveTickInterval = setInterval(() => {
    const ind = document.getElementById('idleTimeoutLiveIndicator');
    if (!ind) return;
    if (idleTimeoutMs === 0) {
      ind.textContent = 'Timeout: Disabled';
      ind.style.color = '#64748b';
      return;
    }
    if (!state.currentUser) {
      ind.textContent = 'Dashboard Locked';
      ind.style.color = '#dc2626';
      return;
    }
    const elapsedSec = Math.floor((Date.now() - lastUserActivityTimestamp) / 1000);
    const totalSec = currentIdleTimeoutMins * 60;
    const remainingSec = Math.max(0, totalSec - elapsedSec);
    const remM = Math.floor(remainingSec / 60);
    const remS = remainingSec % 60;
    ind.textContent = `Lock in: ${remM}m ${remS < 10 ? '0' : ''}${remS}s (Idle: ${elapsedSec}s)`;
    if (remainingSec <= 30) {
      ind.style.color = '#dc2626';
      ind.style.fontWeight = '700';
    } else if (remainingSec <= 60) {
      ind.style.color = '#d97706';
      ind.style.fontWeight = '600';
    } else {
      ind.style.color = '#64748b';
      ind.style.fontWeight = 'normal';
    }
  }, 1000);
}
window.initIdleAutoLogout = initIdleAutoLogout;

let isIdleTimeoutSettingsInitialized = false;

function initIdleTimeoutSettings() {
  const form = document.getElementById('formIdleTimeoutSettings');
  const presetSelect = document.getElementById('settingIdleTimeoutPreset');
  const customRow = document.getElementById('rowCustomIdleTimeout');
  const customInput = document.getElementById('settingIdleTimeoutCustom');
  const savedBadge = document.getElementById('idleTimeoutSavedBadge');
  const saveBtn = document.getElementById('btnSaveIdleTimeout');

  if (presetSelect && customRow) {
    presetSelect.addEventListener('change', () => {
      if (presetSelect.value === 'custom') {
        customRow.style.display = 'block';
        if (customInput) customInput.focus();
      } else {
        customRow.style.display = 'none';
      }
    });
  }

  if (isIdleTimeoutSettingsInitialized) return;
  isIdleTimeoutSettingsInitialized = true;

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let targetMins = 5;
      if (presetSelect.value === 'custom') {
        const customVal = parseInt(customInput?.value, 10);
        if (isNaN(customVal) || customVal < 1 || customVal > 1440) {
          showToast('Please enter a valid custom timeout between 1 and 1440 minutes.', 'warning');
          return;
        }
        targetMins = customVal;
      } else {
        targetMins = parseInt(presetSelect.value, 10);
      }

      const origHtml = saveBtn ? saveBtn.innerHTML : '';
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Saving...';
      }

      try {
        const res = await setIdleTimeout(targetMins, true);
        if (res.success) {
          const toastMsg = targetMins === 0 
            ? '✓ Session idle auto-logout disabled.'
            : `✓ Session idle timeout set to ${targetMins} minute(s).`;
          showToast(toastMsg, 'success');
          if (savedBadge) {
            savedBadge.style.display = 'inline-block';
            setTimeout(() => { savedBadge.style.display = 'none'; }, 3500);
          }
        } else {
          showToast(res.error || 'Failed to save idle timeout setting', 'error');
        }
      } catch (err) {
        showToast('Error saving idle timeout: ' + err.message, 'error');
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.innerHTML = origHtml;
        }
      }
    });
  }
}
window.initIdleTimeoutSettings = initIdleTimeoutSettings;

window.handleLicenseCardClick = function (e) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
    e.stopPropagation();
  }
  const user = state.currentUser;
  const role = user ? (user.role || 'staff').toLowerCase() : 'guest';
  if (role === 'admin') {
    switchTab('tab-settings');
    if (typeof switchSettingsCategory === 'function') switchSettingsCategory('licensing');
    const card = document.getElementById('cardSystemLicense');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth' });
      card.style.transition = 'box-shadow 0.3s ease';
      card.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.4)';
      setTimeout(() => { card.style.boxShadow = 'var(--shadow-sm)'; }, 1500);
    }
  } else {
    openLicenseActivationModal();
  }
};

function initSystemAuth() {
  const modalLogin = document.getElementById('modalSystemLogin');
  const btnCloseModal = document.getElementById('btnCloseLoginModal');
  const btnHeaderLogout = document.getElementById('btnHeaderLogout');
  const btnHeaderLogin = document.getElementById('btnHeaderLogin');
  const btnSettingsLogoutHero = document.getElementById('btnSettingsLogoutHero');
  const btnSettingsSwitchUserHero = document.getElementById('btnSettingsSwitchUserHero');
  const userPill = document.getElementById('headerUserAuthPill');
  const formLogin = document.getElementById('formSystemLogin');
  const orgInput = document.getElementById('inputLoginOrgId');
  const userInput = document.getElementById('inputLoginUsername');
  const pwdInput = document.getElementById('inputLoginPassword');
  const alertBox = document.getElementById('loginAlertBox');
  const submitBtn = document.getElementById('btnSubmitSystemLogin');

  loadIdleTimeoutSettings();
  // Load saved session or lock system
  let savedUser = null;
  try {
    const raw = localStorage.getItem('speedface_auth_user');
    if (raw) savedUser = JSON.parse(raw);
  } catch (e) {}

  if (savedUser && savedUser.uid && savedUser.orgId) {
    state.currentUser = savedUser;
    state.authToken = localStorage.getItem('speedface_auth_token') || sessionStorage.getItem('speedface_auth_token') || state.authToken || null;
    unlockSystem();
    applyRolePermissions(savedUser);
  } else {
    // If not logged in, LOCK ENTIRE SYSTEM!
    state.currentUser = null;
    applyRolePermissions(null);
    lockSystem();
  }

  window.openLoginModal = function (e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!modalLogin) return;
    const curOrg = state.currentUser?.orgId || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';
    if (orgInput) orgInput.value = curOrg;
    if (alertBox) alertBox.style.display = 'none';

    if (!state.currentUser) {
      lockSystem();
    } else {
      // Switching user while already logged in
      modalLogin.classList.remove('locked-modal');
      modalLogin.style.display = 'flex';
      if (btnCloseModal) btnCloseModal.style.display = 'block';
      const lockedNotice = document.getElementById('loginLockedNotice');
      if (lockedNotice) lockedNotice.style.display = 'none';
      setTimeout(() => { try { userInput?.focus(); } catch (err) {} }, 100);
      syncSystemUsersOnLogin(curOrg);
    }
  };
  const openLoginModal = window.openLoginModal;

  function closeLoginModal() {
    // Only allow closing if already logged in! If not logged in, system remains locked.
    if (!state.currentUser) {
      lockSystem();
      return;
    }
    if (modalLogin) modalLogin.style.display = 'none';
  }

  btnHeaderLogout?.addEventListener('click', systemLogout);
  document.getElementById('btnSidebarLogout')?.addEventListener('click', systemLogout);
  btnSettingsLogoutHero?.addEventListener('click', systemLogout);
  btnHeaderLogin?.addEventListener('click', openLoginModal);
  document.getElementById('btnSidebarLogin')?.addEventListener('click', openLoginModal);
  document.getElementById('sidebarUserProfileBtn')?.addEventListener('click', openLoginModal);
  btnSettingsSwitchUserHero?.addEventListener('click', openLoginModal);
  userPill?.addEventListener('click', openLoginModal);
  btnCloseModal?.addEventListener('click', closeLoginModal);

  // Sync users when organization partition ID is changed or manually requested
  orgInput?.addEventListener('blur', () => {
    if (orgInput.value && orgInput.value.trim()) {
      syncSystemUsersOnLogin(orgInput.value.trim());
    }
  });
  orgInput?.addEventListener('change', () => {
    if (orgInput.value && orgInput.value.trim()) {
      syncSystemUsersOnLogin(orgInput.value.trim());
    }
  });
  document.getElementById('btnManualLoginSync')?.addEventListener('click', (e) => {
    e.preventDefault();
    syncSystemUsersOnLogin(orgInput?.value, true);
  });

  // Hook sidebar Cloud Sync pill click -> navigate to System Settings / firebase section
  document.getElementById('sidebarCloudSyncPill')?.addEventListener('click', () => {
    if (typeof switchTab === 'function') switchTab('tab-settings');
    if (typeof switchSettingsCategory === 'function') switchSettingsCategory('cloud');
    const el = document.getElementById('firebaseSyncCard');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Start idle activity monitoring (5 minutes auto-logout)
  initIdleAutoLogout();

  // Sidebar License Card Click -> Jump to Settings for Admin, Open Activation Modal for other roles
  document.getElementById('sidebarLicenseCard')?.addEventListener('click', () => {
    const user = state.currentUser;
    const role = user ? (user.role || 'staff').toLowerCase() : 'guest';
    if (role === 'admin') {
      switchTab('tab-settings');
      if (typeof switchSettingsCategory === 'function') switchSettingsCategory('licensing');
      const card = document.getElementById('cardSystemLicense');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth' });
        card.style.transition = 'box-shadow 0.3s ease';
        card.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.4)';
        setTimeout(() => { card.style.boxShadow = 'var(--shadow-sm)'; }, 1500);
      }
    } else {
      openLicenseActivationModal();
    }
  });

  modalLogin?.addEventListener('click', (e) => {
    // Only allow clicking background to close if already logged in
    if (e.target === modalLogin && state.currentUser) {
      closeLoginModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    // Prevent Escape key from dismissing lock screen if unauthenticated
    if (e.key === 'Escape' && !state.currentUser) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  // Form Submission
  formLogin?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const loginCustomInput = document.getElementById('inputLoginOrgId');
    const loginSelectInput = document.getElementById('selectLoginOrgId');
    const orgId = (loginCustomInput && loginCustomInput.style.display !== 'none'
      ? loginCustomInput.value.trim()
      : (loginSelectInput?.value || orgInput?.value || '')).trim();
    const identifier = userInput?.value.trim();
    const password = pwdInput?.value;

    if (!orgId) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.textContent = 'Please enter your Organization Partition ID';
      }
      return;
    }

    if (!identifier || !password) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.textContent = 'Please enter both username and password';
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Authenticating...`;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, orgId })
      });
      const data = await res.json();

      if (data.success && data.user) {
        const cleanOrgId = String(data.user.orgId || orgId).trim().toUpperCase();
        data.user.orgId = cleanOrgId;
        state.currentUser = data.user;
        state.authToken = data.token;
        state.selectedOrgPartition = cleanOrgId;
        state.activePartition = cleanOrgId;
        try {
          localStorage.setItem('speedface_auth_user', JSON.stringify(data.user));
          localStorage.setItem('speedface_cloud_org_id', cleanOrgId);
          if (data.token) localStorage.setItem('speedface_auth_token', data.token);
          if (window.RBAC) {
            window.RBAC.setSession(data.token, data.user);
          }
          if (window.PartitionManager) {
            window.PartitionManager.setActivePartition(cleanOrgId);
            window.PartitionManager.populateDropdowns(null, data.user.orgName || cleanOrgId);
          }
        } catch (e) {}

        // Immediately wipe previous partition's cached DOM rows BEFORE unlocking the UI
        resetFrontendPartitionCaches(cleanOrgId, data.user.orgName || cleanOrgId);
        syncAllPartitionBadges(cleanOrgId, data.user.orgName || cleanOrgId);

        unlockSystem();
        if (data.passwordWarning) { setTimeout(() => { try { alert('\u26A0\uFE0F Security: ' + data.passwordWarning); } catch (e) {} }, 600); }
        applyRolePermissions(data.user);
        if (typeof renderLicenseStatusUI === 'function' && cachedLicenseStatus) {
          renderLicenseStatusUI(cachedLicenseStatus);
        }
        await switchOrganizationPartitionUI(cleanOrgId, data.user.orgName, { force: true });
        if (typeof loadLicenseStatus === 'function') {
          await loadLicenseStatus();
        }
        showToast(`Welcome back, ${data.user.displayName}! Signed in with ${data.user.role.toUpperCase()} role under partition "${data.user.orgName || cleanOrgId}".`, 'success', 5000);
      } else {
        if (alertBox) {
          alertBox.style.display = 'block';
          alertBox.style.background = '#fee2e2';
          alertBox.style.color = '#991b1b';
          alertBox.style.border = '1px solid #f87171';
          const errMsg = data.error || 'Authentication failed. Please check partition and credentials.';
          alertBox.innerHTML = `<strong>⚠️ Authentication Failed:</strong><div style="margin-top: 4px; font-weight: 500;">${escapeHtml(errMsg)}</div>`;

          if (errMsg.toLowerCase().includes('partition') || errMsg.toLowerCase().includes('organization')) {
            if (orgInput) {
              orgInput.style.borderColor = '#ef4444';
              orgInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.2)';
              orgInput.focus();
              orgInput.select();
            }
          }
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.style.border = '1px solid #f87171';
        alertBox.innerHTML = `<strong>⚠️ Connection Error:</strong><div style="margin-top: 4px;">${escapeHtml(err.message)}</div>`;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>🔐 Authenticate &amp; Unlock System</span>';
      }
    }
  });

  orgInput?.addEventListener('input', () => {
    orgInput.style.borderColor = '';
    orgInput.style.boxShadow = '';
    if (alertBox && alertBox.innerHTML.toLowerCase().includes('partition')) {
      alertBox.style.display = 'none';
    }
  });
}

function applyRolePermissions(user) {
  const loggedInBox = document.getElementById('headerLoggedInBox');
  const loggedOutBox = document.getElementById('headerLoggedOutBox');
  const sidebarLoggedInBox = document.getElementById('sidebarLoggedInBox');
  const sidebarLoggedOutBox = document.getElementById('sidebarLoggedOutBox');
  const sidebarName = document.getElementById('sidebarUserName');
  const sidebarRole = document.getElementById('sidebarUserRoleBadge');
  const sidebarAvatar = document.getElementById('sidebarUserAvatar');
  const btnSyncEmpCloud = document.getElementById('btnSyncEmployeesToCloud');

  const navDevice = document.querySelector('[data-tab="tab-device"]');
  const navApi = document.querySelector('[data-tab="tab-api"]');
  const navShifts = document.querySelector('[data-tab="tab-shifts"]');
  const navLeave = document.querySelector('[data-tab="tab-leave"]');
  const navEmployees = document.querySelector('[data-tab="tab-employees"]');
  const navSettings = document.querySelector('[data-tab="tab-settings"]');
  const navLicenseActivation = document.getElementById('navItemLicenseActivation');

  if (!user) {
    // Guest / Logged out state
    if (loggedInBox) loggedInBox.style.display = 'none';
    if (loggedOutBox) loggedOutBox.style.display = 'inline-flex';
    if (sidebarLoggedInBox) sidebarLoggedInBox.style.display = 'none';
    if (sidebarLoggedOutBox) sidebarLoggedOutBox.style.display = 'flex';
    if (btnSyncEmpCloud) btnSyncEmpCloud.style.display = 'none';

    if (navDevice) navDevice.style.display = 'none';
    if (navApi) navApi.style.display = 'none';
    if (navShifts) navShifts.style.display = 'none';
    if (navLeave) navLeave.style.display = 'none';
    if (navEmployees) navEmployees.style.display = 'none';
    if (navSettings) navSettings.style.display = 'none';
    if (navLicenseActivation) navLicenseActivation.style.display = 'none';

    const restrictedTabs = ['tab-device', 'tab-api', 'tab-shifts', 'tab-leave', 'tab-employees', 'tab-settings'];
    if (restrictedTabs.includes(state.currentTab)) {
      switchTab('tab-dashboard');
    }
    return;
  }

  // Logged in state - initialize role FIRST before using it in expressions
  const role = (user.role || 'staff').toLowerCase();

  if (loggedInBox) loggedInBox.style.display = 'inline-flex';
  if (loggedOutBox) loggedOutBox.style.display = 'none';
  if (sidebarLoggedInBox) sidebarLoggedInBox.style.display = 'flex';
  if (sidebarLoggedOutBox) sidebarLoggedOutBox.style.display = 'none';
  if (btnSyncEmpCloud) btnSyncEmpCloud.style.display = (role === 'staff' ? 'none' : 'inline-flex');

  // 1. Update Header UI
  const headerName = document.getElementById('headerUserName');
  const headerRole = document.getElementById('headerUserRoleBadge');
  const headerAvatar = document.getElementById('headerUserAvatar');

  if (headerName) headerName.textContent = user.displayName || user.username || 'User';
  if (sidebarName) sidebarName.textContent = user.displayName || user.username || 'User';
  if (headerAvatar) {
    const initial = (user.displayName || user.username || 'U').charAt(0).toUpperCase();
    headerAvatar.textContent = initial;
  }
  if (sidebarAvatar) {
    const initial = (user.displayName || user.username || 'U').charAt(0).toUpperCase();
    sidebarAvatar.textContent = initial;
  }

  const roleColors = {
    super_admin: { bg: '#7c3aed', text: '#fff' },
    admin: { bg: '#0284c7', text: '#fff' },
    manager: { bg: '#059669', text: '#fff' },
    staff: { bg: '#64748b', text: '#fff' }
  };
  const color = roleColors[role] || roleColors.staff;
  const isAdminRole = (role === 'admin' || role === 'super_admin');

  if (headerRole) {
    headerRole.textContent = role.toUpperCase();
    headerRole.style.background = color.bg;
    headerRole.style.color = color.text;
  }
  if (sidebarRole) {
    sidebarRole.textContent = role.toUpperCase();
    sidebarRole.style.background = color.bg;
    sidebarRole.style.color = color.text;
  }
  if (headerAvatar) {
    headerAvatar.style.background = color.bg;
  }
  if (sidebarAvatar) {
    sidebarAvatar.style.background = color.bg;
  }

  // Update Settings Tab Hero values if present
  const heroRole = document.getElementById('settingsCurrentRoleBadge');
  const heroUser = document.getElementById('settingsCurrentUserName');
  const heroOrgId = document.getElementById('settingsOrgIdDisplay');
  const heroOrgName = document.getElementById('settingsOrgNameDisplay');
  const addUserOrgId = document.getElementById('displayUserOrgId');

  const curOrgId = user.orgId || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';
  const curOrgName = user.orgName || (state.org?.org_name) || 'DS Office Lunugamwehera';

  if (heroRole) {
    heroRole.textContent = role.toUpperCase();
    heroRole.style.background = color.bg;
  }
  if (heroUser) heroUser.textContent = user.displayName || user.username;
  if (heroOrgId) heroOrgId.textContent = curOrgId;
  if (heroOrgName) heroOrgName.textContent = curOrgName;
  if (addUserOrgId) addUserOrgId.textContent = curOrgId;

  // 2. Adjust Tab Navigation based on Role
  if (isAdminRole) {
    if (navDevice) { navDevice.style.display = 'flex'; navDevice.title = 'Device Control (Admin)'; }
    if (navApi) { navApi.style.display = 'flex'; navApi.title = 'API Service'; }
    if (navShifts) { navShifts.style.display = 'flex'; }
    if (navLeave) { navLeave.style.display = 'flex'; }
    if (navEmployees) { navEmployees.style.display = 'flex'; }
    if (navSettings) { navSettings.style.display = 'flex'; }
    if (navLicenseActivation) { navLicenseActivation.style.display = 'none'; }
    const btnUploadEmployees = document.getElementById('btnUploadEmployees');
    const btnSyncUsersTerminal = document.getElementById('btnSyncUsers');
    if (btnUploadEmployees) btnUploadEmployees.style.display = 'inline-flex';
    if (btnSyncUsersTerminal) btnSyncUsersTerminal.style.display = 'inline-flex';
  } else if (role === 'manager') {
    if (navDevice) { navDevice.style.display = 'none'; }
    if (navApi) { navApi.style.display = 'none'; }
    if (navShifts) { navShifts.style.display = 'flex'; }
    if (navLeave) { navLeave.style.display = 'flex'; }
    if (navEmployees) { navEmployees.style.display = 'flex'; }
    if (navSettings) { navSettings.style.display = 'none'; } // Strict Admin Only
    if (navLicenseActivation) { navLicenseActivation.style.display = 'flex'; }
    const btnUploadEmployees = document.getElementById('btnUploadEmployees');
    const btnSyncUsersTerminal = document.getElementById('btnSyncUsers');
    if (btnUploadEmployees) btnUploadEmployees.style.display = 'inline-flex';
    if (btnSyncUsersTerminal) btnSyncUsersTerminal.style.display = 'inline-flex';
  } else {
    // staff role
    if (navDevice) { navDevice.style.display = 'none'; }
    if (navApi) { navApi.style.display = 'none'; }
    if (navShifts) { navShifts.style.display = 'none'; }
    if (navLeave) { navLeave.style.display = 'none'; }
    if (navEmployees) { navEmployees.style.display = 'none'; }
    if (navSettings) { navSettings.style.display = 'none'; } // Strict Admin Only
    if (navLicenseActivation) { navLicenseActivation.style.display = 'flex'; }
    const btnUploadEmployees = document.getElementById('btnUploadEmployees');
    const btnSyncUsersTerminal = document.getElementById('btnSyncUsers');
    if (btnUploadEmployees) btnUploadEmployees.style.display = 'none';
    if (btnSyncUsersTerminal) btnSyncUsersTerminal.style.display = 'none';
  }

  // 3. Prevent non-admins from staying on restricted tabs
  if (!isAdminRole && ['tab-device', 'tab-api', 'tab-settings'].includes(state.currentTab)) {
    switchTab('tab-dashboard');
  } else if (role === 'staff' && ['tab-shifts', 'tab-employees'].includes(state.currentTab)) {
    switchTab('tab-dashboard');
  }

  if (window.RBAC && typeof window.RBAC.applyUIPermissions === 'function') {
    window.RBAC.applyUIPermissions();
  }
}

// ============================================================================
// SYSTEM SETTINGS & ORGANIZATION USER MANAGEMENT
// ============================================================================

let orgUsersList = [];

const SETTINGS_CATEGORY_STORAGE_KEY = 'sf_settings_active_category';
let _settingsCategoryNavInitialized = false;

function switchSettingsCategory(categoryKey) {
  const validKeys = ['users', 'cloud', 'licensing', 'monitoring', 'backup', 'all'];
  const target = validKeys.includes(categoryKey) ? categoryKey : 'users';
  const tabEl = document.getElementById('tab-settings');
  const navEl = document.getElementById('settingsCategoryNav');
  if (!tabEl || !navEl) return;

  tabEl.classList.toggle('settings-show-all', target === 'all');

  navEl.querySelectorAll('.settings-cat-btn').forEach((btn) => {
    const isActive = btn.dataset.settingsCat === target;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  tabEl.querySelectorAll('.settings-category-pane').forEach((pane) => {
    const isMatch = target === 'all' || pane.dataset.settingsPane === target;
    pane.classList.toggle('active', isMatch);
  });

  try {
    localStorage.setItem(SETTINGS_CATEGORY_STORAGE_KEY, target);
  } catch (_) {}
}

function initSettingsCategoryNav() {
  const navEl = document.getElementById('settingsCategoryNav');
  if (!navEl) return;

  if (!_settingsCategoryNavInitialized) {
    _settingsCategoryNavInitialized = true;
    navEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.settings-cat-btn');
      if (!btn || !btn.dataset.settingsCat) return;
      switchSettingsCategory(btn.dataset.settingsCat);
    });
  }

  let savedCat = 'users';
  try {
    savedCat = localStorage.getItem(SETTINGS_CATEGORY_STORAGE_KEY) || 'users';
  } catch (_) {}
  switchSettingsCategory(savedCat);
}

async function initSettingsTab() {
  initSettingsCategoryNav();
  await loadLicenseStatus();
  initLicenseManagement();
  await loadFirebaseStatus();
  initFirebaseSync();
  await loadOrganizationUsers();
  initMobileAppUsersPanel();
  await loadMobileAppUsers();
  await loadIdleTimeoutSettings();
  initIdleTimeoutSettings();
  initOrgSettingsTabForm();
  initAddUserModal();
  await loadSystemHealth();
  await loadDatabaseSnapshotsList();
  await loadSystemLogs();
  await loadDataResetSummary();
}

async function loadOrganizationUsers() {
  const tbody = document.getElementById('tbodyOrgUsers');
  const badgeCount = document.getElementById('badgeTotalUsersCount');
  const curOrg = getActiveOrgFilter();

  try {
    const res = await fetch(`/api/auth/users?orgId=${encodeURIComponent(curOrg)}`, { headers: getApiAuthHeaders() });
    const data = await res.json();
    if (data.success && Array.isArray(data.users)) {
      orgUsersList = data.users;
      if (badgeCount) badgeCount.textContent = `${orgUsersList.length} User${orgUsersList.length === 1 ? '' : 's'}`;
      renderOrganizationUsersTable();
    } else {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:#ef4444;">Failed to load users: ${data.error || 'Unknown error'}</td></tr>`;
      }
    }
  } catch (err) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:#ef4444;">Network error: ${err.message}</td></tr>`;
    }
  }
}

function renderOrganizationUsersTable() {
  const tbody = document.getElementById('tbodyOrgUsers');
  if (!tbody) return;

  const searchQuery = (document.getElementById('searchOrgUsersInput')?.value || '').trim().toLowerCase();
  const roleFilter = (document.getElementById('selectFilterUserRole')?.value || 'all').toLowerCase();

  const filtered = orgUsersList.filter(u => {
    if (roleFilter !== 'all' && (u.role || '').toLowerCase() !== roleFilter) return false;
    if (searchQuery) {
      const matchName = (u.display_name || '').toLowerCase().includes(searchQuery);
      const matchUser = (u.username || '').toLowerCase().includes(searchQuery);
      const matchEmail = (u.email || '').toLowerCase().includes(searchQuery);
      return matchName || matchUser || matchEmail;
    }
    return true;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8; font-size:0.9rem;">No system users found matching criteria.</td></tr>`;
    return;
  }

  const roleStyles = {
    admin: { bg: '#0284c7', label: 'ADMIN' },
    manager: { bg: '#059669', label: 'MANAGER' },
    staff: { bg: '#7c3aed', label: 'STAFF' }
  };

  tbody.innerHTML = filtered.map(u => {
    const roleKey = (u.role || 'staff').toLowerCase();
    const style = roleStyles[roleKey] || roleStyles.staff;
    const initial = (u.display_name || u.username || 'U').charAt(0).toUpperCase();

    return `
      <tr style="border-bottom: 1px solid #f1f5f9; transition: background 0.15s ease;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
        <td style="padding: 12px 14px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: ${style.bg}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.82rem; flex-shrink: 0;">
              ${initial}
            </div>
            <div>
              <div style="font-weight: 700; color: #1e293b; font-size: 0.88rem;">${escapeHtml(u.display_name || u.username)}</div>
              <div style="font-size: 0.75rem; color: #64748b;">${escapeHtml(u.phone || 'No phone set')}</div>
            </div>
          </div>
        </td>
        <td style="padding: 12px 14px; font-family: monospace; font-weight: 600; font-size: 0.84rem; color: #334155;">
          ${escapeHtml(u.username)}
        </td>
        <td style="padding: 12px 14px; font-size: 0.82rem; color: #475569;">
          ${escapeHtml(u.email || '-')}
        </td>
        <td style="padding: 12px 14px; text-align: center;">
          <span class="badge" style="background: ${style.bg}; color: #fff; font-size: 0.7rem; font-weight: 700; padding: 3px 9px; border-radius: 999px;">
            ${style.label}
          </span>
        </td>
        <td style="padding: 12px 14px;">
          <code style="font-size: 0.74rem; padding: 2px 7px; background: #e0f2fe; color: #0284c7; border-radius: 4px; font-weight: 700;">
            ${escapeHtml(u.org_id || 'DEFAULT')}
          </code>
        </td>
        <td style="padding: 12px 14px; text-align: center;">
          <span class="badge" style="background: #dcfce7; color: #15803d; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 999px;">
            ● Active
          </span>
        </td>
        <td style="padding: 12px 14px; text-align: right;">
          <div style="display: inline-flex; gap: 6px;">
            <button type="button" class="btn btn-xs btn-outline btn-edit-org-user" data-uid="${u.uid}" style="font-size: 0.75rem; padding: 4px 8px;" title="Edit user details and role">
              ✏️ Edit
            </button>
            <button type="button" class="btn btn-xs btn-outline btn-delete-org-user" data-uid="${u.uid}" data-name="${escapeHtml(u.display_name || u.username)}" style="font-size: 0.75rem; padding: 4px 8px; color: #dc2626; border-color: #fca5a5;" title="Delete this user">
              🗑️ Delete
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Attach row event listeners
  tbody.querySelectorAll('.btn-edit-org-user').forEach(btn => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.uid;
      const user = orgUsersList.find(u => u.uid === uid);
      if (user) openAddEditUserModal(user);
    });
  });

  tbody.querySelectorAll('.btn-delete-org-user').forEach(btn => {
    btn.addEventListener('click', async () => {
      const uid = btn.dataset.uid;
      const name = btn.dataset.name;
      if (state.currentUser && state.currentUser.uid === uid) {
        showToast('You cannot delete your own currently logged-in account!', 'warning');
        return;
      }
      if (!confirm(`Are you sure you want to delete user "${name}"?`)) return;

      try {
        const res = await fetch(`/api/auth/users/${encodeURIComponent(uid)}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          showToast(`User "${name}" deleted successfully.`, 'success');
          await loadOrganizationUsers();
        } else {
          showToast(data.error || 'Failed to delete user', 'error');
        }
      } catch (err) {
        showToast('Error deleting user: ' + err.message, 'error');
      }
    });
  });
}

function openAddEditUserModal(user = null) {
  const modal = document.getElementById('modalAddUser');
  if (!modal) return;

  const titleEl = document.getElementById('modalAddUserTitle');
  const uidInput = document.getElementById('editUserUid');
  const nameInput = document.getElementById('inputUserDisplayName');
  const usernameInput = document.getElementById('inputUserUsername');
  const emailInput = document.getElementById('inputUserEmail');
  const roleSelect = document.getElementById('selectUserRole');
  const phoneInput = document.getElementById('inputUserPhone');
  const pwdInput = document.getElementById('inputUserPassword');
  const hintPwd = document.getElementById('hintPasswordEdit');
  const labelPwdReq = document.getElementById('labelPasswordRequired');
  const alertBox = document.getElementById('addUserAlertBox');
  const orgIdDisplay = document.getElementById('displayUserOrgId');

  const curOrg = state.currentUser?.orgId || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';
  if (orgIdDisplay) orgIdDisplay.textContent = curOrg;
  if (alertBox) alertBox.style.display = 'none';

  if (user) {
    if (titleEl) titleEl.textContent = 'Edit Organization User';
    if (uidInput) uidInput.value = user.uid;
    if (nameInput) nameInput.value = user.display_name || '';
    if (usernameInput) usernameInput.value = user.username || '';
    if (emailInput) emailInput.value = user.email || '';
    if (roleSelect) roleSelect.value = user.role || 'staff';
    if (phoneInput) phoneInput.value = user.phone || '';
    if (pwdInput) {
      pwdInput.value = '';
      pwdInput.required = false;
    }
    if (labelPwdReq) labelPwdReq.style.display = 'none';
    if (hintPwd) hintPwd.style.display = 'block';
  } else {
    if (titleEl) titleEl.textContent = 'Add Organization User';
    if (uidInput) uidInput.value = '';
    if (nameInput) nameInput.value = '';
    if (usernameInput) usernameInput.value = '';
    if (emailInput) emailInput.value = '';
    if (roleSelect) roleSelect.value = 'manager';
    if (phoneInput) phoneInput.value = '';
    if (pwdInput) {
      pwdInput.value = '';
      pwdInput.required = true;
    }
    if (labelPwdReq) labelPwdReq.style.display = 'inline';
    if (hintPwd) hintPwd.style.display = 'none';
  }

  modal.style.display = 'flex';
  nameInput?.focus();
}

let isAddUserModalInitialized = false;

function initAddUserModal() {
  if (isAddUserModalInitialized) return;
  isAddUserModalInitialized = true;

  const modal = document.getElementById('modalAddUser');
  const btnClose = document.getElementById('btnCloseAddUserModal');
  const btnCancel = document.getElementById('btnCancelAddUser');
  const form = document.getElementById('formAddUser');
  const btnOpen = document.getElementById('btnOpenAddUserModal');
  const btnSync = document.getElementById('btnSyncUsersToCloud');
  const searchInput = document.getElementById('searchOrgUsersInput');
  const roleFilter = document.getElementById('selectFilterUserRole');
  const btnRefresh = document.getElementById('btnRefreshOrgUsers');

  btnOpen?.addEventListener('click', () => openAddEditUserModal(null));

  function closeModal() {
    if (modal) modal.style.display = 'none';
  }

  btnClose?.addEventListener('click', closeModal);
  btnCancel?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  searchInput?.addEventListener('input', renderOrganizationUsersTable);
  roleFilter?.addEventListener('change', renderOrganizationUsersTable);
  btnRefresh?.addEventListener('click', async () => {
    btnRefresh.disabled = true;
    await loadOrganizationUsers();
    btnRefresh.disabled = false;
    showToast('User list refreshed.', 'info');
  });

  // Sync users to cloud button
  btnSync?.addEventListener('click', async () => {
    btnSync.disabled = true;
    const oldHtml = btnSync.innerHTML;
    btnSync.innerHTML = `<span class="spin" style="width:14px;height:14px;border:2px solid #0284c7;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Syncing...`;
    const curOrg = state.currentUser?.orgId || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';

    try {
      const res = await fetch('/api/auth/sync-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId: curOrg })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Successfully synchronized ${data.count || orgUsersList.length} user(s) to Cloud Firestore under "${curOrg}"!`, 'success', 5000);
      } else {
        showToast(data.error || 'Failed to sync users to cloud', 'error');
      }
    } catch (err) {
      showToast('Error syncing users to cloud: ' + err.message, 'error');
    } finally {
      btnSync.disabled = false;
      btnSync.innerHTML = oldHtml;
    }
  });

  // Form submit
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const uid = document.getElementById('editUserUid')?.value;
    const displayName = document.getElementById('inputUserDisplayName')?.value.trim();
    const username = document.getElementById('inputUserUsername')?.value.trim();
    const email = document.getElementById('inputUserEmail')?.value.trim();
    const role = document.getElementById('selectUserRole')?.value;
    const phone = document.getElementById('inputUserPhone')?.value.trim();
    const password = document.getElementById('inputUserPassword')?.value;
    const alertBox = document.getElementById('addUserAlertBox');
    const submitBtn = document.getElementById('btnSaveUserSubmit');
    const curOrg = state.currentUser?.orgId || localStorage.getItem('speedface_cloud_org_id') || 'DSOFFICE_LUNUGAMWEHERA';

    if (!displayName || !username || !email) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.textContent = 'Please fill in all required fields';
      }
      return;
    }

    if (!uid && (!password || password.length < 6)) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.textContent = 'Password must be at least 6 characters long';
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
    }

    try {
      const payload = {
        uid: uid || undefined,
        displayName,
        username,
        email,
        role,
        phone,
        password: password || undefined,
        orgId: curOrg
      };

      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        closeModal();
        showToast(data.message || 'User saved successfully!', 'success');
        await loadOrganizationUsers();
      } else {
        if (alertBox) {
          alertBox.style.display = 'block';
          alertBox.style.background = '#fee2e2';
          alertBox.style.color = '#991b1b';
          alertBox.textContent = data.error || 'Failed to save user';
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fee2e2';
        alertBox.style.color = '#991b1b';
        alertBox.textContent = 'Error: ' + err.message;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save User';
      }
    }
  });
}

// =========================================================================
// Mobile App Users Management Panel (Firestore mobile_app_users)
// =========================================================================
let mobileAppUsersList = [];
let mobileAppEmployeesCache = [];
let isMobileAppUsersPanelInitialized = false;

function getActiveMobileOrgId() {
  return getActiveOrgFilter();
}

function initMobileAppUsersPanel() {
  if (isMobileAppUsersPanelInitialized) return;
  isMobileAppUsersPanelInitialized = true;

  const dialog = document.getElementById('mobileAppUserDialog');
  const form = document.getElementById('mobileAppUserForm');
  const btnOpen = document.getElementById('btnOpenEnrollMobileUser');
  const btnRefresh = document.getElementById('btnRefreshMobileUsersTop');
  const btnClose = document.getElementById('btnCloseMobileUserDialog');
  const btnCancel = document.getElementById('btnCancelMobileUserDialog');
  const searchInput = document.getElementById('searchMobileUsersInput');
  const roleFilter = document.getElementById('selectFilterMobileUserRole');
  const statusFilter = document.getElementById('selectFilterMobileUserStatus');
  const empSelect = document.getElementById('mobileUserEmployeeSelect');
  const btnTogglePin = document.getElementById('btnToggleMobilePinVis');
  const btnGenPin = document.getElementById('btnGenerateMobilePin');
  const pinInput = document.getElementById('mobileUserPin');
  const clearPinChk = document.getElementById('mobileUserClearPin');

  btnOpen?.addEventListener('click', () => openMobileAppUserModal(null));
  btnRefresh?.addEventListener('click', () => loadMobileAppUsers());
  btnClose?.addEventListener('click', () => dialog?.close());
  btnCancel?.addEventListener('click', () => dialog?.close());

  searchInput?.addEventListener('input', renderMobileAppUsersTable);
  roleFilter?.addEventListener('change', renderMobileAppUsersTable);
  statusFilter?.addEventListener('change', renderMobileAppUsersTable);

  // Progressive enhancement: light-dismiss fallback when <dialog closedby> is unsupported (Safari)
  if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && isOutside(e)) dialog.close(); });
  }

  dialog?.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  // Auto-fill fields when picking an employee from directory
  empSelect?.addEventListener('change', () => {
    const selectedId = empSelect.value;
    if (!selectedId) return;
    const emp = mobileAppEmployeesCache.find(e => String(e.user_id) === String(selectedId));
    if (!emp) return;
    document.getElementById('mobileUserFingerprintId').value = emp.user_id || '';
    document.getElementById('mobileUserServiceId').value = emp.employee_service_id || '';
    document.getElementById('mobileUserFullName').value = emp.name || '';
    document.getElementById('mobileUserEmail').value = emp.email || '';
    document.getElementById('mobileUserDepartment').value = emp.department || 'General';
    document.getElementById('mobileUserDesignation').value = emp.role || 'Staff';
  });

  btnTogglePin?.addEventListener('click', () => {
    if (!pinInput) return;
    pinInput.type = pinInput.type === 'password' ? 'text' : 'password';
  });

  btnGenPin?.addEventListener('click', () => {
    if (!pinInput) return;
    const randomPin = String(Math.floor(1000 + Math.random() * 9000));
    pinInput.value = randomPin;
    pinInput.type = 'text';
    if (clearPinChk) clearPinChk.checked = false;
  });

  clearPinChk?.addEventListener('change', () => {
    if (clearPinChk.checked && pinInput) {
      pinInput.value = '';
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('btnSaveMobileUser');
    const docId = document.getElementById('mobileUserDocId')?.value.trim() || '';
    const fingerprintId = document.getElementById('mobileUserFingerprintId')?.value.trim() || '';
    const employeeServiceId = document.getElementById('mobileUserServiceId')?.value.trim() || '';
    const fullName = document.getElementById('mobileUserFullName')?.value.trim() || '';
    const email = document.getElementById('mobileUserEmail')?.value.trim() || '';
    const department = document.getElementById('mobileUserDepartment')?.value.trim() || 'General';
    const designation = document.getElementById('mobileUserDesignation')?.value.trim() || 'Staff';
    const role = document.getElementById('mobileUserRole')?.value || 'employee';
    const isMobileEnabled = document.getElementById('mobileUserEnabled')?.value === 'true';
    const pin = pinInput?.value.trim() || '';
    const clearPin = Boolean(clearPinChk?.checked);

    if (!fingerprintId) {
      showToast('Biometric / User ID is required', 'error');
      return;
    }
    if (pin && !/^\d{4,6}$/.test(pin)) {
      showToast('Mobile PIN must be 4 to 6 numeric digits', 'error');
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
    }

    try {
      const res = await fetch('/api/mobile-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgId: getActiveMobileOrgId(),
          docId: docId || undefined,
          fingerprintId,
          employeeServiceId,
          fullName,
          email,
          department,
          designation,
          role,
          isMobileEnabled,
          pin: pin || undefined,
          clearPin
        })
      });
      const data = await res.json();
      if (data.success) {
        dialog?.close();
        showToast(data.message || 'Mobile app user saved!', 'success');
        await loadMobileAppUsers();
      } else {
        showToast(data.error || 'Failed to save mobile app user', 'error');
      }
    } catch (err) {
      showToast('Network error: ' + err.message, 'error');
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Mobile User';
      }
    }
  });
}

async function populateMobileEmployeeSelect() {
  const select = document.getElementById('mobileUserEmployeeSelect');
  if (!select) return;

  if (mobileAppEmployeesCache.length === 0) {
    try {
      const res = await fetch('/api/employees?status=active');
      const data = await res.json();
      mobileAppEmployeesCache = Array.isArray(data.employees) ? data.employees : (Array.isArray(data) ? data : []);
    } catch (e) {
      mobileAppEmployeesCache = [];
    }
  }

  const enrolledFpIds = new Set(mobileAppUsersList.map(u => String(u.fingerprintId || u.docId)));
  const sorted = [...mobileAppEmployeesCache].sort((a, b) => (parseInt(a.user_id, 10) || 0) - (parseInt(b.user_id, 10) || 0));

  select.innerHTML = `<option value="">-- Choose an enrolled employee or type manually below --</option>` +
    sorted.map(emp => {
      const isEnrolled = enrolledFpIds.has(String(emp.user_id));
      const svc = emp.employee_service_id ? ` • ${emp.employee_service_id}` : '';
      const tag = isEnrolled ? ' [Already Enrolled]' : '';
      return `<option value="${escapeHtml(String(emp.user_id))}">#${escapeHtml(String(emp.user_id))} — ${escapeHtml(emp.name || 'Unnamed')}${escapeHtml(svc)}${tag}</option>`;
    }).join('');
}

async function loadMobileAppUsers() {
  const tbody = document.getElementById('tbodyMobileAppUsers');
  const badgeTotal = document.getElementById('badgeMobileUsersTotal');
  const badgeActive = document.getElementById('badgeMobileUsersActive');
  const badgeDisabled = document.getElementById('badgeMobileUsersDisabled');

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:26px; color:#94a3b8;"><span class="spin" style="width:16px; height:16px; border:2px solid #0f766e; border-top-color:transparent; border-radius:50%; display:inline-block; vertical-align:middle; margin-right:8px;"></span>Loading mobile app users from Firestore...</td></tr>`;
  }

  try {
    const res = await fetch(`/api/mobile-users?orgId=${encodeURIComponent(getActiveMobileOrgId())}`);
    const data = await res.json();
    if (data.success && Array.isArray(data.users)) {
      mobileAppUsersList = data.users;
      const stats = data.stats || {
        total: data.users.length,
        active: data.users.filter(u => u.isMobileEnabled).length,
        disabled: data.users.filter(u => !u.isMobileEnabled).length
      };
      if (badgeTotal) badgeTotal.textContent = `${stats.total} User${stats.total === 1 ? '' : 's'}`;
      if (badgeActive) badgeActive.textContent = `${stats.active} Active`;
      if (badgeDisabled) badgeDisabled.textContent = `${stats.disabled} Disabled`;
      renderMobileAppUsersTable();
    } else {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:#ef4444;">Failed to load mobile users: ${escapeHtml(data.error || 'Firestore unavailable')}</td></tr>`;
      }
    }
  } catch (err) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:#ef4444;">Network error: ${escapeHtml(err.message)}</td></tr>`;
    }
  }
}

function renderMobileAppUsersTable() {
  const tbody = document.getElementById('tbodyMobileAppUsers');
  if (!tbody) return;

  const q = (document.getElementById('searchMobileUsersInput')?.value || '').trim().toLowerCase();
  const roleFilter = (document.getElementById('selectFilterMobileUserRole')?.value || 'all').toLowerCase();
  const statusFilter = (document.getElementById('selectFilterMobileUserStatus')?.value || 'all').toLowerCase();

  const filtered = mobileAppUsersList.filter(u => {
    if (roleFilter !== 'all' && (u.role || 'employee').toLowerCase() !== roleFilter) return false;
    if (statusFilter === 'active' && !u.isMobileEnabled) return false;
    if (statusFilter === 'disabled' && u.isMobileEnabled) return false;
    if (q) {
      return (u.fullName || '').toLowerCase().includes(q)
        || (u.fingerprintId || '').toLowerCase().includes(q)
        || (u.employeeServiceId || '').toLowerCase().includes(q)
        || (u.email || '').toLowerCase().includes(q)
        || (u.docId || '').toLowerCase().includes(q);
    }
    return true;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:#94a3b8; font-size:0.88rem;">No mobile app users found matching filters.</td></tr>`;
    return;
  }

  const roleStyles = {
    admin: { bg: '#0284c7', label: 'ADMIN' },
    manager: { bg: '#059669', label: 'MANAGER' },
    employee: { bg: '#0f766e', label: 'EMPLOYEE' }
  };

  tbody.innerHTML = filtered.map(u => {
    const rKey = (u.role || 'employee').toLowerCase();
    const rStyle = roleStyles[rKey] || roleStyles.employee;
    const initial = (u.fullName || u.fingerprintId || 'M').charAt(0).toUpperCase();
    const safeDocId = escapeHtml(u.docId);
    const safeName = escapeHtml(u.fullName || `User #${u.fingerprintId || u.docId}`);
    const jsDocId = u.docId.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const jsName = (u.fullName || u.docId).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

    const pinBadge = u.hasPin
      ? `<span class="badge" title="PIN set${u.pinSetAt ? ' on ' + escapeHtml(String(u.pinSetAt).slice(0, 10)) : ''}" style="background:#dcfce7; color:#15803d; font-size:0.72rem; font-weight:700; padding:3px 8px; border-radius:999px; font-family:monospace;">•••• Set</span>`
      : `<span class="badge" style="background:#f1f5f9; color:#64748b; font-size:0.72rem; font-weight:600; padding:3px 8px; border-radius:999px;">No PIN</span>`;

    const authTag = u.isAuthRecord
      ? `<span style="display:inline-block; margin-top:2px; font-size:0.68rem; color:#6366f1; background:#eef2ff; padding:1px 5px; border-radius:4px; font-family:monospace;" title="Firebase Auth UID: ${safeDocId}">Auth UID</span>`
      : '';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9; transition: background 0.15s ease;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
        <td style="padding: 11px 14px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: ${rStyle.bg}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.82rem; flex-shrink: 0;">
              ${initial}
            </div>
            <div>
              <div style="font-weight: 700; color: #1e293b; font-size: 0.88rem;">${safeName}</div>
              <div style="font-size: 0.74rem; color: #64748b;">${escapeHtml(u.email || u.department || 'General')}</div>
            </div>
          </div>
        </td>
        <td style="padding: 11px 14px;">
          <div style="font-family: monospace; font-weight: 700; color: #0f172a; font-size: 0.84rem;">FP #${escapeHtml(u.fingerprintId || '-')}</div>
          <div style="font-size: 0.74rem; color: #64748b;">${escapeHtml(u.employeeServiceId || 'No Service ID')} ${authTag}</div>
        </td>
        <td style="padding: 11px 14px; text-align: center;">
          <span class="badge" style="background: ${rStyle.bg}; color: #fff; font-size: 0.7rem; font-weight: 700; padding: 3px 9px; border-radius: 999px;">${rStyle.label}</span>
        </td>
        <td style="padding: 11px 14px; text-align: center;">
          ${pinBadge}
        </td>
        <td style="padding: 11px 14px; text-align: center;">
          <button type="button" class="mobile-access-toggle-btn ${u.isMobileEnabled ? 'active' : 'disabled'}" onclick="toggleMobileAppUserAccess('${jsDocId}', ${u.isMobileEnabled ? 'false' : 'true'})" title="Click to ${u.isMobileEnabled ? 'disable' : 'enable'} mobile app access">
            <span>${u.isMobileEnabled ? '● Active' : '○ Disabled'}</span>
          </button>
        </td>
        <td style="padding: 11px 14px; text-align: right; white-space: nowrap;">
          <button type="button" class="btn btn-sm btn-outline" onclick="openMobileAppUserModal('${jsDocId}')" style="padding: 4px 9px; font-size: 0.75rem; margin-right: 4px;" title="Edit user, role, or reset PIN">
            ✏️ Edit / PIN
          </button>
          <button type="button" class="btn btn-sm btn-outline" onclick="deleteMobileAppUserRecord('${jsDocId}', '${jsName}')" style="padding: 4px 8px; font-size: 0.75rem; color: #dc2626; border-color: #fecaca;" title="Remove mobile app user">
            🗑️
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

async function openMobileAppUserModal(docId = null) {
  const dialog = document.getElementById('mobileAppUserDialog');
  if (!dialog) return;

  const titleEl = document.getElementById('mobileUserDialogTitle');
  const subtitleEl = document.getElementById('mobileUserDialogSubtitle');
  const pickerWrap = document.getElementById('mobileUserEmployeePickerWrap');
  const fpInput = document.getElementById('mobileUserFingerprintId');
  const pinInput = document.getElementById('mobileUserPin');
  const pinHint = document.getElementById('mobileUserPinStatusHint');
  const clearPinWrap = document.getElementById('mobileUserClearPinWrap');
  const clearPinChk = document.getElementById('mobileUserClearPin');

  if (pinInput) {
    pinInput.value = '';
    pinInput.type = 'password';
  }
  if (clearPinChk) clearPinChk.checked = false;

  if (docId) {
    const user = mobileAppUsersList.find(u => u.docId === docId);
    if (!user) return;
    if (titleEl) titleEl.textContent = `Edit Mobile User — ${user.fullName || user.docId}`;
    if (subtitleEl) subtitleEl.textContent = `Firestore Doc ID: ${user.docId} • Organization: ${user.orgId}`;
    if (pickerWrap) pickerWrap.style.display = 'none';
    document.getElementById('mobileUserDocId').value = user.docId;
    if (fpInput) {
      fpInput.value = user.fingerprintId || '';
      fpInput.readOnly = !user.isAuthRecord;
    }
    document.getElementById('mobileUserServiceId').value = user.employeeServiceId || '';
    document.getElementById('mobileUserFullName').value = user.fullName || '';
    document.getElementById('mobileUserEmail').value = user.email || '';
    document.getElementById('mobileUserDepartment').value = user.department || 'General';
    document.getElementById('mobileUserDesignation').value = user.designation || 'Staff';
    document.getElementById('mobileUserRole').value = ['employee', 'manager', 'admin'].includes(user.role) ? user.role : 'employee';
    document.getElementById('mobileUserEnabled').value = user.isMobileEnabled ? 'true' : 'false';
    if (pinInput) pinInput.placeholder = user.hasPin ? 'Leave blank to keep current PIN' : 'Set a 4-digit login PIN';
    if (pinHint) pinHint.textContent = user.hasPin ? 'Current status: PIN configured' : 'Current status: No PIN set';
    if (clearPinWrap) clearPinWrap.style.display = user.hasPin ? 'flex' : 'none';
  } else {
    if (titleEl) titleEl.textContent = 'Enroll Mobile App User';
    if (subtitleEl) subtitleEl.textContent = 'Link an employee to the mobile attendance app and configure their PIN & role.';
    if (pickerWrap) pickerWrap.style.display = 'block';
    document.getElementById('mobileUserDocId').value = '';
    if (fpInput) {
      fpInput.value = '';
      fpInput.readOnly = false;
    }
    document.getElementById('mobileUserServiceId').value = '';
    document.getElementById('mobileUserFullName').value = '';
    document.getElementById('mobileUserEmail').value = '';
    document.getElementById('mobileUserDepartment').value = 'General';
    document.getElementById('mobileUserDesignation').value = 'Staff';
    document.getElementById('mobileUserRole').value = 'employee';
    document.getElementById('mobileUserEnabled').value = 'true';
    if (pinInput) pinInput.placeholder = 'Enter 4-digit PIN (e.g. 1234)';
    if (pinHint) pinHint.textContent = 'Recommended: 4-digit numeric PIN';
    if (clearPinWrap) clearPinWrap.style.display = 'none';
    await populateMobileEmployeeSelect();
  }

  dialog.showModal();
}

async function toggleMobileAppUserAccess(docId, enable) {
  try {
    const res = await fetch(`/api/mobile-users/${encodeURIComponent(docId)}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId: getActiveMobileOrgId(), enabled: Boolean(enable) })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Mobile access updated', 'success');
      await loadMobileAppUsers();
    } else {
      showToast(data.error || 'Failed to update mobile access', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function deleteMobileAppUserRecord(docId, fullName) {
  if (!confirm(`Remove mobile app user "${fullName}" (Doc: ${docId}) from Firestore?\n\nThis will revoke their mobile app login without deleting their employee or attendance records.`)) {
    return;
  }
  try {
    const res = await fetch(`/api/mobile-users/${encodeURIComponent(docId)}?orgId=${encodeURIComponent(getActiveMobileOrgId())}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Mobile app user deleted', 'success');
      await loadMobileAppUsers();
    } else {
      showToast(data.error || 'Failed to delete mobile user', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

window.openMobileAppUserModal = openMobileAppUserModal;
window.toggleMobileAppUserAccess = toggleMobileAppUserAccess;
window.deleteMobileAppUserRecord = deleteMobileAppUserRecord;

let isOrgSettingsTabFormInitialized = false;

function initOrgSettingsTabForm() {
  const form = document.getElementById('orgSettingsTabForm');
  if (!form) return;

  // Pre-fill from state.org
  const fields = [
    { id: 'settingOrgNameTab', key: 'org_name' },
    { id: 'settingOrgSubtitleTab', key: 'org_subtitle' },
    { id: 'settingOrgWebsiteTab', key: 'org_website' },
    { id: 'settingOrgAddressTab', key: 'org_address' },
    { id: 'settingOrgPhoneTab', key: 'org_phone' },
    { id: 'settingOrgEmailTab', key: 'org_email' },
    { id: 'settingOrgFooterTab', key: 'org_footer' }
  ];

  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (el && state.org && state.org[f.key]) {
      el.value = state.org[f.key];
    }
  });

  if (isOrgSettingsTabFormInitialized) return;
  isOrgSettingsTabFormInitialized = true;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      org_name: document.getElementById('settingOrgNameTab')?.value || '',
      org_subtitle: document.getElementById('settingOrgSubtitleTab')?.value || '',
      org_website: document.getElementById('settingOrgWebsiteTab')?.value || '',
      org_address: document.getElementById('settingOrgAddressTab')?.value || '',
      org_phone: document.getElementById('settingOrgPhoneTab')?.value || '',
      org_email: document.getElementById('settingOrgEmailTab')?.value || '',
      org_footer: document.getElementById('settingOrgFooterTab')?.value || ''
    };

    try {
      showToast('Saving organization letterhead details...', 'info');
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: getApiAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...payload, orgId: getActiveOrgFilter() })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Organization letterhead saved successfully!', 'success');
        state.org = { ...state.org, ...payload };



        const heroOrgName = document.getElementById('settingsOrgNameDisplay');
        if (heroOrgName && payload.org_name) heroOrgName.textContent = payload.org_name;

        prepareReportForPrint();
      } else {
        showToast(data.error || 'Failed to save organization settings', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

// =========================================================
// 14. System Licensing & Activation Module
// =========================================================

let cachedLicenseStatus = null;
let isLicenseManagementInitialized = false;

async function loadLicenseStatus(options = {}) {
  const curOrg = getActiveOrgFilter();
  try {
    const params = new URLSearchParams();
    if (curOrg && curOrg !== 'ALL') params.set('orgId', curOrg);
    if (options && options.forceSync) params.set('sync', '1');
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`/api/license/status${qs}`, {
      headers: { 'X-Organization-Id': curOrg || '' }
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch license status');

    cachedLicenseStatus = data.license;
    renderLicenseStatusUI(data.license);
    return data;
  } catch (err) {
    console.warn('[LICENSE] Could not load license status:', err.message);
    return null;
  }
}

function renderLicenseStatusUI(lic) {
  if (!lic) return;

  const valid = Boolean(lic.valid);
  const remainingDays = lic.remainingDays !== undefined ? lic.remainingDays : 0;
  const status = (lic.status || (valid ? 'ACTIVE' : 'UNLICENSED')).toUpperCase();
  const payload = lic.payload || {};
  const validUntil = payload.validUntil || lic.validUntil || 'N/A';
  const orgId = payload.orgId || lic.orgId || getActiveOrgFilter();
  const plan = payload.plan || lic.plan || 'Standard Edition';
  const licenseId = payload.licenseId || lic.licenseId || 'UNLICENSED';
  const percentRemaining = lic.percentRemaining !== undefined ? lic.percentRemaining : (valid ? 100 : 0);

  // 1. Topbar License Pill
  const headerPill = document.getElementById('headerLicensePill');
  const headerText = document.getElementById('headerLicenseDaysText');
  const userRole = state.currentUser ? (state.currentUser.role || 'staff').toLowerCase() : 'guest';

  if (headerPill) {
    if (userRole === 'admin') {
      headerPill.title = 'System License Status - Click to manage in System Settings';
    } else {
      headerPill.title = 'System License Status - Click to upload license file to activate';
    }
  }

  if (headerText) {
    if (!valid || status === 'EXPIRED') {
      headerText.textContent = 'License: EXPIRED';
      if (headerPill) {
        headerPill.style.background = '#fef2f2';
        headerPill.style.color = '#dc2626';
        headerPill.style.borderColor = '#fca5a5';
      }
    } else if (remainingDays <= 14) {
      headerText.textContent = `License: ${remainingDays}d left!`;
      if (headerPill) {
        headerPill.style.background = '#fffbeb';
        headerPill.style.color = '#d97706';
        headerPill.style.borderColor = '#fde68a';
      }
    } else {
      headerText.textContent = `License: ${remainingDays} Days`;
      if (headerPill) {
        headerPill.style.background = '#f0fdf4';
        headerPill.style.color = '#166534';
        headerPill.style.borderColor = '#bbf7d0';
      }
    }
  }

  // Update Sidebar License Status Card (Pinned to Bottom of Navigation)
  const sidebarLicDays = document.getElementById('sidebarLicenseDaysText');
  const sidebarLicBadge = document.getElementById('sidebarLicenseBadge');
  const sidebarLicCard = document.getElementById('sidebarLicenseCard');

  if (sidebarLicDays && sidebarLicBadge) {
    if (!valid || status === 'EXPIRED') {
      sidebarLicDays.textContent = 'License: EXPIRED';
      sidebarLicBadge.textContent = 'EXPIRED';
      sidebarLicBadge.style.background = '#dc2626';
      if (sidebarLicCard) {
        sidebarLicCard.style.background = '#fef2f2';
        sidebarLicCard.style.borderColor = '#fca5a5';
      }
    } else if (remainingDays <= 14) {
      sidebarLicDays.textContent = `${remainingDays} Day${remainingDays === 1 ? '' : 's'} Left`;
      sidebarLicBadge.textContent = 'EXPIRING';
      sidebarLicBadge.style.background = '#d97706';
      if (sidebarLicCard) {
        sidebarLicCard.style.background = '#fffbeb';
        sidebarLicCard.style.borderColor = '#fde68a';
      }
    } else {
      sidebarLicDays.textContent = `${remainingDays} Days Active`;
      sidebarLicBadge.textContent = 'ACTIVE';
      sidebarLicBadge.style.background = '#10b981';
      if (sidebarLicCard) {
        sidebarLicCard.style.background = '#f0fdf4';
        sidebarLicCard.style.borderColor = '#bbf7d0';
      }
    }
  }

  // 1.1 Expiry Warning Alert Banner
  const alertBanner = document.getElementById('licenseAlertBanner');
  const alertMsg = document.getElementById('licenseAlertMessage');
  const alertBtn = document.getElementById('btnActivateFromBanner');

  if (alertBanner) {
    if (!valid || status === 'EXPIRED') {
      alertBanner.style.display = 'flex';
      alertBanner.style.background = '#fef2f2';
      alertBanner.style.borderBottomColor = '#fca5a5';
      alertBanner.style.color = '#991b1b';
      if (alertMsg) {
        const contact = lic.contactEmail || 'sankawarapitiya@gmail.com';
        if (typeof isCurrentUserAdmin === 'function' && isCurrentUserAdmin()) {
          alertMsg.textContent = `System license has expired — Admin access active (staff/managers are locked). Contact ${contact}, sync from cloud, or upload a valid license file.`;
        } else {
          alertMsg.textContent = `System license has expired. Contact ${contact} or upload a valid license file to unlock the system.`;
        }
      }
      if (alertBtn) alertBtn.style.background = '#dc2626';
    } else if (remainingDays <= 7) {
      alertBanner.style.display = 'flex';
      alertBanner.style.background = '#fffbeb';
      alertBanner.style.borderBottomColor = '#fde68a';
      alertBanner.style.color = '#92400e';
      if (alertMsg) alertMsg.textContent = `Warning: System license will expire in ${remainingDays} day${remainingDays === 1 ? '' : 's'}. Contact ${lic.contactEmail || 'sankawarapitiya@gmail.com'} to renew.`;
      if (alertBtn) alertBtn.style.background = '#d97706';
    } else {
      alertBanner.style.display = 'none';
    }
  }

  // 1.2 Update Modal status indicators if present
  const modalBadge = document.getElementById('modalLicStatusBadge');
  const modalDays = document.getElementById('modalLicDaysCount');
  const modalUntil = document.getElementById('modalLicValidUntil');
  const modalOrg = document.getElementById('modalLicOrgId');

  if (modalBadge) {
    modalBadge.textContent = status;
    if (status === 'ACTIVE') modalBadge.style.background = '#10b981';
    else if (status === 'EXPIRING_SOON') modalBadge.style.background = '#f59e0b';
    else modalBadge.style.background = '#ef4444';
  }
  if (modalDays) {
    if (!valid || status === 'EXPIRED') {
      modalDays.textContent = 'Expired (0 Days)';
      modalDays.style.color = '#ef4444';
    } else if (remainingDays <= 14) {
      modalDays.textContent = `${remainingDays} Days Remaining`;
      modalDays.style.color = '#f59e0b';
    } else {
      modalDays.textContent = `${remainingDays} Days Remaining`;
      modalDays.style.color = '#059669';
    }
  }
  if (modalUntil) modalUntil.textContent = validUntil;
  if (modalOrg) modalOrg.textContent = orgId;

  // 2. Settings Tab License Elements
  const statusBadge = document.getElementById('licenseStatusBadge');
  const daysCount = document.getElementById('licenseRemainingDaysCount');
  const daysLabel = document.getElementById('licenseRemainingDaysLabel');
  const validUntilEl = document.getElementById('licenseValidUntilText');
  const orgTextEl = document.getElementById('licenseOrgText');
  const planNameEl = document.getElementById('licensePlanName');
  const keyIdEl = document.getElementById('licenseKeyIdDisplay');
  const percentTextEl = document.getElementById('licensePercentText');
  const progressBarEl = document.getElementById('licenseProgressBar');
  const iconWrap = document.getElementById('licenseIconWrap');

  if (statusBadge) {
    statusBadge.textContent = status;
    if (status === 'ACTIVE') {
      statusBadge.style.background = '#10b981';
      statusBadge.style.color = '#fff';
    } else if (status === 'EXPIRING_SOON') {
      statusBadge.style.background = '#f59e0b';
      statusBadge.style.color = '#fff';
    } else {
      statusBadge.style.background = '#ef4444';
      statusBadge.style.color = '#fff';
    }
  }

  if (daysCount) {
    daysCount.textContent = valid ? String(remainingDays) : '0';
  }
  if (daysLabel) {
    if (!valid || status === 'EXPIRED') {
      daysLabel.textContent = 'Subscription Expired';
      daysLabel.style.color = '#ef4444';
    } else if (remainingDays <= 14) {
      daysLabel.textContent = 'Days Remaining (Expiring Soon)';
      daysLabel.style.color = '#f59e0b';
    } else {
      daysLabel.textContent = 'Days Remaining';
      daysLabel.style.color = '#059669';
    }
  }

  if (validUntilEl) validUntilEl.textContent = validUntil;
  if (orgTextEl) orgTextEl.textContent = orgId;
  if (planNameEl) planNameEl.textContent = plan;
  if (keyIdEl) keyIdEl.textContent = licenseId;
  if (percentTextEl) percentTextEl.textContent = `${percentRemaining}% Remaining`;

  if (progressBarEl) {
    progressBarEl.style.width = `${percentRemaining}%`;
    if (!valid || status === 'EXPIRED') {
      progressBarEl.style.background = '#ef4444';
    } else if (remainingDays <= 14) {
      progressBarEl.style.background = '#f59e0b';
    } else {
      progressBarEl.style.background = '#10b981';
    }
  }

  if (iconWrap) {
    if (!valid || status === 'EXPIRED') {
      iconWrap.style.background = '#ef4444';
      iconWrap.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.35)';
      iconWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 30px; height: 30px;"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    } else if (remainingDays <= 14) {
      iconWrap.style.background = '#f59e0b';
      iconWrap.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.35)';
      iconWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 30px; height: 30px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    } else {
      iconWrap.style.background = '#10b981';
      iconWrap.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.35)';
      iconWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 30px; height: 30px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
    }
  }

  // Pre-fill generator org input if empty
  const genOrgInput = document.getElementById('genLicenseOrgId');
  if (genOrgInput && !genOrgInput.value) {
    genOrgInput.value = orgId;
  }

  // Enforce full-system lock screen whenever license is expired or invalid
  enforceLicenseLockScreen(lic);
}

let isLicenseLockScreenInitialized = false;
let isSystemCurrentlyLocked = false;
const LICENSE_SUPPORT_EMAIL = 'sankawarapitiya@gmail.com';

function getEffectiveCurrentUser() {
  if (typeof state !== 'undefined' && state.currentUser && state.currentUser.uid) {
    return state.currentUser;
  }
  try {
    const raw = localStorage.getItem('speedface_auth_user') || sessionStorage.getItem('speedface_auth_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.uid) return parsed;
    }
  } catch (e) {}
  return null;
}

function isCurrentUserAdmin() {
  const user = getEffectiveCurrentUser();
  const role = String(user?.role || '').toLowerCase();
  return role === 'admin' || role === 'super_admin';
}

function getEffectiveAuthToken() {
  try {
    return (typeof state !== 'undefined' && state.authToken)
      || localStorage.getItem('speedface_auth_token')
      || sessionStorage.getItem('speedface_auth_token')
      || null;
  } catch (e) {
    return (typeof state !== 'undefined' && state.authToken) || null;
  }
}

function initLicenseLockScreen() {
  if (isLicenseLockScreenInitialized) return;
  isLicenseLockScreenInitialized = true;

  const dialog = document.getElementById('licenseExpiredLockDialog');
  const form = document.getElementById('licenseLockActivateForm');
  const fileInput = document.getElementById('licenseLockFileInput');
  const keyInput = document.getElementById('licenseLockKeyInput');
  const alertBox = document.getElementById('licenseLockAlert');
  const btnCopyEmail = document.getElementById('btnCopyLicenseSupportEmail');
  const btnAdminLogin = document.getElementById('btnAdminLoginFromLock');
  const btnSyncCloud = document.getElementById('btnSyncLicenseFromLock');
  const btnRecheck = document.getElementById('btnRecheckLicenseLock');
  const btnUnlock = document.getElementById('btnUnlockActivateLicense');

  // Block Esc / cancel dismissal while system is locked
  dialog?.addEventListener('cancel', (e) => {
    if (isSystemCurrentlyLocked) {
      e.preventDefault();
    }
  });

  // Also prevent accidental closing if still locked
  dialog?.addEventListener('close', () => {
    dialog.returnValue = '';
    if (isSystemCurrentlyLocked && !dialog.open) {
      try { dialog.showModal(); } catch (e) {}
    }
  });

  // Copy support email helper
  btnCopyEmail?.addEventListener('click', async () => {
    const email = (cachedLicenseStatus && cachedLicenseStatus.contactEmail) || LICENSE_SUPPORT_EMAIL;
    try {
      await navigator.clipboard.writeText(email);
      const orig = btnCopyEmail.textContent;
      btnCopyEmail.textContent = '✓ Copied!';
      setTimeout(() => { btnCopyEmail.textContent = orig; }, 2000);
    } catch (e) {
      if (typeof showToast === 'function') showToast(`Contact email: ${email}`, 'info');
    }
  });

  // Admin Login button: allow administrators to sign in without an active license
  btnAdminLogin?.addEventListener('click', () => {
    isSystemCurrentlyLocked = false;
    document.body.classList.remove('system-license-locked');
    if (dialog && dialog.open) {
      try { dialog.close(); } catch (e) {}
    }
    if (typeof window.systemLogout === 'function') {
      window.systemLogout();
    } else if (typeof lockSystem === 'function') {
      lockSystem();
    }
    const loginAlert = document.getElementById('loginAlertBox');
    if (loginAlert) {
      loginAlert.style.display = 'block';
      loginAlert.style.background = '#eff6ff';
      loginAlert.style.color = '#1e40af';
      loginAlert.style.border = '1px solid #93c5fd';
      loginAlert.innerHTML = '<strong>🔑 Admin Bypass Login:</strong><div style="margin-top: 4px; font-weight: 500;">Administrators can log in without an active license to sync, generate, or activate a partition license.</div>';
    }
  });

  // Sync license directly from Cloud Firestore partition
  btnSyncCloud?.addEventListener('click', async () => {
    if (btnSyncCloud) {
      btnSyncCloud.disabled = true;
      btnSyncCloud.textContent = 'Syncing...';
    }
    try {
      const curOrg = typeof getActiveOrgFilter === 'function' ? getActiveOrgFilter() : '';
      const res = await fetch('/api/license/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Organization-Id': curOrg || ''
        },
        body: JSON.stringify({ orgId: (curOrg && curOrg !== 'ALL') ? curOrg : undefined, direction: 'two_way' })
      });
      const data = await res.json();
      if (data.license) {
        cachedLicenseStatus = data.license;
        renderLicenseStatusUI(data.license);
      } else {
        await loadLicenseStatus({ forceSync: true });
      }

      if (!isSystemCurrentlyLocked) {
        if (typeof showToast === 'function') showToast('Valid license synced from Cloud Partition — system unlocked!', 'success');
        setTimeout(() => window.location.reload(), 700);
      } else if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = data.success ? '#fffbeb' : '#fef2f2';
        alertBox.style.color = data.success ? '#92400e' : '#991b1b';
        alertBox.style.border = data.success ? '1px solid #fcd34d' : '1px solid #fca5a5';
        alertBox.textContent = data.success
          ? `${data.message || 'Checked cloud partition.'} No active renewal license found in cloud yet.`
          : (data.message || data.error || 'Could not sync license from cloud partition.');
      }
    } catch (err) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#991b1b';
        alertBox.style.border = '1px solid #fca5a5';
        alertBox.textContent = 'Cloud sync error: ' + err.message;
      }
    } finally {
      if (btnSyncCloud) {
        btnSyncCloud.disabled = false;
        btnSyncCloud.textContent = '☁️ Sync from Cloud';
      }
    }
  });

  // File upload populates textarea
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (keyInput) keyInput.value = String(reader.result || '').trim();
    };
    reader.readAsText(file);
  });

  // Re-check license button (also attempts cloud partition sync)
  btnRecheck?.addEventListener('click', async () => {
    if (btnRecheck) {
      btnRecheck.disabled = true;
      btnRecheck.textContent = 'Checking...';
    }
    try {
      await loadLicenseStatus({ forceSync: true });
      if (!isSystemCurrentlyLocked && typeof showToast === 'function') {
        showToast('License verified — system unlocked!', 'success');
      } else if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#991b1b';
        alertBox.style.border = '1px solid #fca5a5';
        alertBox.textContent = 'License is still expired. Please upload a valid renewal license file or log in as Admin.';
      }
    } finally {
      if (btnRecheck) {
        btnRecheck.disabled = false;
        btnRecheck.textContent = '🔄 Re-check';
      }
    }
  });

  // Activate renewal license directly from lock screen
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const licenseText = (keyInput?.value || '').trim();
    if (!licenseText) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#991b1b';
        alertBox.style.border = '1px solid #fca5a5';
        alertBox.textContent = 'Please upload a .lic file or paste a signed license key.';
      }
      return;
    }

    if (btnUnlock) {
      btnUnlock.disabled = true;
      btnUnlock.textContent = 'Activating...';
    }
    if (alertBox) alertBox.style.display = 'none';

    try {
      const res = await fetch('/api/license/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseText })
      });
      const data = await res.json();
      if (data.success) {
        if (alertBox) {
          alertBox.style.display = 'block';
          alertBox.style.background = '#dcfce7';
          alertBox.style.color = '#166534';
          alertBox.style.border = '1px solid #86efac';
          alertBox.textContent = data.message || 'License activated successfully! Unlocking system...';
        }
        if (fileInput) fileInput.value = '';
        if (keyInput) keyInput.value = '';
        await loadLicenseStatus();
        setTimeout(() => window.location.reload(), 900);
      } else {
        if (alertBox) {
          alertBox.style.display = 'block';
          alertBox.style.background = '#fef2f2';
          alertBox.style.color = '#991b1b';
          alertBox.style.border = '1px solid #fca5a5';
          alertBox.textContent = data.error || 'Invalid or expired license key.';
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#991b1b';
        alertBox.style.border = '1px solid #fca5a5';
        alertBox.textContent = 'Activation error: ' + err.message;
      }
    } finally {
      if (btnUnlock) {
        btnUnlock.disabled = false;
        btnUnlock.textContent = '🔓 Activate & Unlock System';
      }
    }
  });
}

function enforceLicenseLockScreen(lic) {
  initLicenseLockScreen();
  const dialog = document.getElementById('licenseExpiredLockDialog');
  if (!dialog) return;

  const valid = Boolean(lic && lic.valid);
  const status = String(lic?.status || (valid ? 'ACTIVE' : 'EXPIRED')).toUpperCase();
  const licenseInvalid = !valid || status === 'EXPIRED' || status === 'TAMPERED' || status === 'INVALID' || status === 'NOT_YET_ACTIVE';

  // Keep #modalSystemLogin accessible when not signed in so Admins can log in without a license,
  // and allow authenticated admin / super_admin users to bypass the lock screen.
  const currentUser = getEffectiveCurrentUser();
  const allowBypass = !currentUser || isCurrentUserAdmin();
  const shouldLock = licenseInvalid && !allowBypass;

  if (shouldLock) {
    isSystemCurrentlyLocked = true;
    document.body.classList.add('system-license-locked');

    const payload = lic?.payload || {};
    const contactEmail = lic?.contactEmail || LICENSE_SUPPORT_EMAIL;
    const badgeEl = document.getElementById('licenseLockStatusBadge');
    const msgEl = document.getElementById('licenseLockMessage');
    const orgEl = document.getElementById('licenseLockOrgId');
    const keyEl = document.getElementById('licenseLockKeyId');
    const planEl = document.getElementById('licenseLockPlan');
    const untilEl = document.getElementById('licenseLockValidUntil');
    const emailLink = document.getElementById('licenseLockEmailLink');

    if (badgeEl) badgeEl.textContent = status;
    if (msgEl) {
      msgEl.textContent = lic?.error || `Your system license has expired. Please contact ${contactEmail} to renew and unlock access.`;
    }
    if (orgEl) orgEl.textContent = payload.orgId || lic?.orgId || getActiveOrgFilter() || 'DEFAULT';
    if (keyEl) keyEl.textContent = payload.licenseId || 'UNLICENSED';
    if (planEl) planEl.textContent = payload.plan || 'Standard Edition';
    if (untilEl) untilEl.textContent = payload.validUntil || 'Expired';
    if (emailLink) {
      const subj = encodeURIComponent(`Attendance System License Renewal - ${payload.orgId || 'Organization'} (${payload.licenseId || 'Unlicensed'})`);
      emailLink.href = `mailto:${contactEmail}?subject=${subj}`;
      emailLink.textContent = contactEmail;
    }

    if (!dialog.open) {
      try {
        dialog.showModal();
      } catch (e) {}
    }
  } else {
    isSystemCurrentlyLocked = false;
    document.body.classList.remove('system-license-locked');
    if (dialog.open) {
      dialog.close();
    }
  }
}

// Intercept API fetch calls:
// 1. Automatically attach Authorization: Bearer <token> on same-origin /api/* calls so backend recognizes logged-in admins
// 2. Intercept HTTP 402 LICENSE_EXPIRED responses so non-admin open sessions lock immediately
(function installLicenseLockFetchInterceptor() {
  if (window.__licenseLockFetchInstalled || typeof window.fetch !== 'function') return;
  window.__licenseLockFetchInstalled = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = async function(input, init) {
    let fetchInput = input;
    let fetchInit = init;
    try {
      const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      const isApiCall = urlStr.startsWith('/api/') || (window.location?.origin && urlStr.startsWith(window.location.origin + '/api/'));
      if (isApiCall) {
        const token = getEffectiveAuthToken();
        if (token) {
          const headers = new Headers(
            (init && init.headers)
              ? init.headers
              : (input instanceof Request ? input.headers : undefined)
          );
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
            fetchInit = { ...(init || {}), headers };
          }
        }
      }
    } catch (e) {}

    const res = await origFetch(fetchInput, fetchInit);
    try {
      const u401 = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (res && res.status === 401 && u401.includes('/api/') && !u401.includes('/api/auth/login') && getEffectiveAuthToken()) {
        if (!window.__sessionExpiring) {
          window.__sessionExpiring = true;
          ['speedface_auth_token', 'speedface_auth_user'].forEach((k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
          window.location.reload();
        }
      }
    } catch (e) {}
    if (res && res.status === 402) {
      try {
        const clone = res.clone();
        const body = await clone.json();
        if (body && (body.licenseExpired || body.code === 'LICENSE_EXPIRED')) {
          const lic = body.license || {
            valid: false,
            status: body.status || 'EXPIRED',
            error: body.error,
            contactEmail: body.contactEmail || LICENSE_SUPPORT_EMAIL
          };
          cachedLicenseStatus = lic;
          enforceLicenseLockScreen(lic);
        }
      } catch (e) {}
    }
    return res;
  };
})();

// Periodic license check every 60 seconds so expired sessions lock automatically
setInterval(() => {
  if (!isSystemCurrentlyLocked && typeof loadLicenseStatus === 'function') {
    loadLicenseStatus().catch(() => {});
  }
}, 60000);

function initLicenseManagement() {
  if (isLicenseManagementInitialized) return;
  isLicenseManagementInitialized = true;

  // Modal open / close functions
  window.openLicenseActivationModal = function() {
    const modal = document.getElementById('modalLicenseActivation');
    if (!modal) return;

    const curOrg = getActiveOrgFilter();
    const orgEl = document.getElementById('modalLicOrgId');
    if (orgEl) orgEl.textContent = curOrg;

    if (cachedLicenseStatus) {
      renderLicenseStatusUI(cachedLicenseStatus);
    }

    const fileInput = document.getElementById('inputModalLicFile');
    const textInput = document.getElementById('modalLicTextInput');
    const fileInfo = document.getElementById('modalLicSelectedFileInfo');
    const alertBox = document.getElementById('modalLicAlertBox');

    if (fileInput) fileInput.value = '';
    if (textInput) textInput.value = '';
    if (fileInfo) { fileInfo.style.display = 'none'; fileInfo.textContent = ''; }
    if (alertBox) { alertBox.style.display = 'none'; alertBox.textContent = ''; }

    modal.style.display = 'flex';
  };

  window.closeLicenseActivationModal = function() {
    const modal = document.getElementById('modalLicenseActivation');
    if (modal) modal.style.display = 'none';
  };

  // Header pill click -> jump to Settings Tab for Admin, open Activation Modal for other roles
  document.getElementById('headerLicensePill')?.addEventListener('click', () => {
    const user = state.currentUser;
    const role = user ? (user.role || 'staff').toLowerCase() : 'guest';
    if (role === 'admin') {
      switchTab('tab-settings');
      if (typeof switchSettingsCategory === 'function') switchSettingsCategory('licensing');
      const card = document.getElementById('cardSystemLicense');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth' });
        card.style.transition = 'box-shadow 0.3s ease';
        card.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.4)';
        setTimeout(() => { card.style.boxShadow = 'var(--shadow-sm)'; }, 1500);
      }
    } else {
      openLicenseActivationModal();
    }
  });

  // Sidebar License Activation nav item (for non-admins)
  document.getElementById('navItemLicenseActivation')?.addEventListener('click', () => {
    openLicenseActivationModal();
  });

  // Banner "Upload License File" button
  document.getElementById('btnActivateFromBanner')?.addEventListener('click', () => {
    openLicenseActivationModal();
  });

  // Close buttons for License Activation Modal
  document.getElementById('btnCloseLicenseActivationModal')?.addEventListener('click', closeLicenseActivationModal);
  document.getElementById('btnModalCancelLic')?.addEventListener('click', closeLicenseActivationModal);
  document.getElementById('modalLicenseActivation')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalLicenseActivation') closeLicenseActivationModal();
  });

  // Modal Dropzone & File Input
  const modalDropzone = document.getElementById('modalLicDropzone');
  const modalFileInput = document.getElementById('inputModalLicFile');
  const modalFileInfo = document.getElementById('modalLicSelectedFileInfo');
  const modalTextArea = document.getElementById('modalLicTextInput');

  modalDropzone?.addEventListener('click', () => {
    modalFileInput?.click();
  });

  modalDropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    modalDropzone.style.borderColor = '#0284c7';
    modalDropzone.style.background = '#f0f9ff';
  });

  modalDropzone?.addEventListener('dragleave', (e) => {
    e.preventDefault();
    modalDropzone.style.borderColor = '#cbd5e1';
    modalDropzone.style.background = '#ffffff';
  });

  modalDropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    modalDropzone.style.borderColor = '#cbd5e1';
    modalDropzone.style.background = '#ffffff';
    if (e.dataTransfer && e.dataTransfer.files.length > 0) {
      handleModalLicFile(e.dataTransfer.files[0]);
    }
  });

  modalFileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleModalLicFile(e.target.files[0]);
    }
  });

  function handleModalLicFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target.result;
      if (modalTextArea) modalTextArea.value = content;
      if (modalFileInfo) {
        modalFileInfo.style.display = 'block';
        modalFileInfo.textContent = `✓ Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      }
      showToast(`Loaded license file "${file.name}". Click "Activate System" to apply.`, 'info');
    };
    reader.readAsText(file);
  }

  // Clear modal text
  document.getElementById('btnModalClearLicText')?.addEventListener('click', () => {
    if (modalTextArea) modalTextArea.value = '';
    if (modalFileInfo) {
      modalFileInfo.style.display = 'none';
      modalFileInfo.textContent = '';
    }
    if (modalFileInput) modalFileInput.value = '';
  });

  // Modal Submit button
  document.getElementById('btnModalSubmitLic')?.addEventListener('click', async () => {
    const text = (modalTextArea?.value || '').trim();
    const alertBox = document.getElementById('modalLicAlertBox');
    if (!text) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#dc2626';
        alertBox.textContent = 'Please choose a license file (.lic) or paste a license key string first.';
      }
      return showToast('Please select a license file or paste a license string.', 'warning');
    }

    const btn = document.getElementById('btnModalSubmitLic');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Activating...`;
    }

    try {
      const res = await fetch('/api/license/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseText: text })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'License activation failed');

      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#ecfdf5';
        alertBox.style.color = '#059669';
        alertBox.textContent = `✓ ${data.message || 'System license activated successfully!'}`;
      }
      showToast(data.message || 'System license successfully activated!', 'success', 5000);

      await loadLicenseStatus();
      await loadFirebaseStatus();

      if (data.orgId) {
        localStorage.setItem('speedface_cloud_org_id', data.orgId);
        ['settingsOrgIdDisplay', 'twoWayOrgIdDisplay', 'shiftsOrgPartitionBadge', 'leaveOrgPartitionBadge', 'fbPairedOrgIdText'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.textContent = data.orgId;
        });
        const inputOrgId = document.getElementById('settingFirestoreOrgId');
        if (inputOrgId) {
          inputOrgId.value = data.orgId;
          inputOrgId.readOnly = true;
        }
      }

      setTimeout(() => {
        closeLicenseActivationModal();
      }, 1500);
    } catch (err) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#dc2626';
        alertBox.textContent = `Error: ${err.message}`;
      }
      showToast(`Activation Error: ${err.message}`, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 15px; height: 15px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg> <span>Activate System</span>`;
      }
    }
  });

  // Sync Cloud License button (Settings card)
  document.getElementById('btnSyncLicenseCloud')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnSyncLicenseCloud');
    const origText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '☁️ Syncing...';
    }
    try {
      const curOrg = typeof getActiveOrgFilter === 'function' ? getActiveOrgFilter() : '';
      const res = await fetch('/api/license/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Organization-Id': curOrg || ''
        },
        body: JSON.stringify({ orgId: (curOrg && curOrg !== 'ALL') ? curOrg : undefined, direction: 'two_way' })
      });
      const data = await res.json();
      if (data.license) {
        cachedLicenseStatus = data.license;
        renderLicenseStatusUI(data.license);
      } else {
        await loadLicenseStatus({ forceSync: true });
      }
      if (data.success) {
        showToast(data.message || 'License synchronized with Cloud Partition.', 'success', 4500);
      } else {
        showToast(data.message || data.error || 'Cloud license sync failed.', 'warning', 4500);
      }
    } catch (err) {
      showToast(`Cloud license sync error: ${err.message}`, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText || '☁️ Sync Cloud License';
      }
    }
  });

  // Refresh status button
  document.getElementById('btnRefreshLicenseStatus')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnRefreshLicenseStatus');
    if (btn) btn.classList.add('spin');
    await loadLicenseStatus({ forceSync: true });
    setTimeout(() => { if (btn) btn.classList.remove('spin'); }, 500);
    showToast('License status refreshed (local + cloud).', 'info');
  });

  // License File Dropzone & File Input
  const dropzone = document.getElementById('licenseDropzone');
  const fileInput = document.getElementById('inputLicenseFile');
  const fileInfo = document.getElementById('licenseSelectedFileInfo');
  const textArea = document.getElementById('licenseTextInput');

  dropzone?.addEventListener('click', () => {
    fileInput?.click();
  });

  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone?.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  });

  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files.length > 0) {
      handleLicenseFile(e.dataTransfer.files[0]);
    }
  });

  fileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleLicenseFile(e.target.files[0]);
    }
  });

  function handleLicenseFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      if (textArea) textArea.value = content;
      if (fileInfo) {
        fileInfo.style.display = 'block';
        fileInfo.textContent = `✓ Loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      }
      showToast(`Loaded license file "${file.name}". Click "Activate" to apply.`, 'info');
    };
    reader.readAsText(file);
  }

  // Clear text button
  document.getElementById('btnClearLicenseText')?.addEventListener('click', () => {
    if (textArea) textArea.value = '';
    if (fileInfo) {
      fileInfo.style.display = 'none';
      fileInfo.textContent = '';
    }
    if (fileInput) fileInput.value = '';
  });

  // Activate license button
  document.getElementById('btnActivateLicense')?.addEventListener('click', async () => {
    const text = (textArea?.value || '').trim();
    if (!text) {
      return showToast('Please select a license file or paste a license key string first.', 'warning');
    }

    const btn = document.getElementById('btnActivateLicense');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Activating...`;
    }

    try {
      const res = await fetch('/api/license/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseText: text })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'License activation failed');

      showToast(data.message || 'System license successfully activated!', 'success', 5000);
      if (fileInfo) {
        fileInfo.style.display = 'none';
        fileInfo.textContent = '';
      }
      if (textArea) textArea.value = '';
      if (fileInput) fileInput.value = '';

      await loadLicenseStatus();
      await loadFirebaseStatus();

      if (data.orgId) {
        localStorage.setItem('speedface_cloud_org_id', data.orgId);
        ['settingsOrgIdDisplay', 'twoWayOrgIdDisplay', 'shiftsOrgPartitionBadge', 'leaveOrgPartitionBadge', 'fbPairedOrgIdText'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.textContent = data.orgId;
        });
        const inputOrgId = document.getElementById('settingFirestoreOrgId');
        if (inputOrgId) {
          inputOrgId.value = data.orgId;
          inputOrgId.readOnly = true;
        }
      }
    } catch (err) {
      showToast(`Activation Error: ${err.message}`, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 15px; height: 15px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg> <span>Activate / Update License</span>`;
      }
    }
  });

  // License Generator Tool
  const timeframeSelect = document.getElementById('genLicenseTimeframe');
  const customDatesRow = document.getElementById('genLicenseCustomDatesRow');
  const genForm = document.getElementById('formGenerateLicense');
  const outputBox = document.getElementById('genLicenseOutputBox');
  const outputText = document.getElementById('genLicenseOutputText');
  const daysSummary = document.getElementById('genLicenseDaysSummary');

  timeframeSelect?.addEventListener('change', () => {
    if (timeframeSelect.value === 'custom') {
      if (customDatesRow) customDatesRow.style.display = 'grid';
      const today = new Date().toISOString().slice(0, 10);
      const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const fromEl = document.getElementById('genLicenseValidFrom');
      const untilEl = document.getElementById('genLicenseValidUntil');
      if (fromEl && !fromEl.value) fromEl.value = today;
      if (untilEl && !untilEl.value) untilEl.value = nextMonth;
    } else {
      if (customDatesRow) customDatesRow.style.display = 'none';
    }
  });

  genForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const orgId = document.getElementById('genLicenseOrgId')?.value.trim() || getActiveOrgFilter();
    const timeFrame = timeframeSelect?.value || '365';
    const plan = document.getElementById('genLicensePlan')?.value || 'Enterprise Edition';
    const validFrom = document.getElementById('genLicenseValidFrom')?.value || undefined;
    const validUntil = document.getElementById('genLicenseValidUntil')?.value || undefined;

    const submitBtn = document.getElementById('btnSubmitGenerateLicense');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spin" style="width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:6px;"></span> Generating...`;
    }

    try {
      const res = await fetch('/api/license/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgId,
          timeFrame,
          plan,
          validFrom,
          validUntil
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to generate license');

      const lic = data.license;
      if (outputBox) outputBox.style.display = 'block';
      if (outputText) outputText.value = lic.licenseString;
      if (daysSummary) daysSummary.textContent = `${lic.payload.durationDays} Days (Valid until ${lic.payload.validUntil})`;

      showToast(`Generated signed license for ${lic.payload.durationDays} days!`, 'success');
    } catch (err) {
      showToast(`Generation Error: ${err.message}`, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> <span>Generate License</span>`;
      }
    }
  });

  // Copy generated license key
  document.getElementById('btnCopyGeneratedLicense')?.addEventListener('click', () => {
    if (!outputText || !outputText.value) return;
    navigator.clipboard.writeText(outputText.value).then(() => {
      showToast('License key copied to clipboard!', 'success');
    }).catch(() => {
      outputText.select();
      document.execCommand('copy');
      showToast('License key copied!', 'success');
    });
  });

  // Download generated .lic file
  document.getElementById('btnDownloadGeneratedFile')?.addEventListener('click', () => {
    if (!outputText || !outputText.value) return;
    const orgId = document.getElementById('genLicenseOrgId')?.value.trim() || 'organization';
    const blob = new Blob([outputText.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speedface_license_${orgId.toLowerCase()}.lic`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded .lic license file.', 'info');
  });

  // One-click apply & activate generated license
  document.getElementById('btnApplyGeneratedDirectly')?.addEventListener('click', async () => {
    if (!outputText || !outputText.value) return;
    if (textArea) textArea.value = outputText.value;
    document.getElementById('btnActivateLicense')?.click();
  });
}



// ============================================================================
// LEAVE MANAGEMENT MODULE LOGIC & EVENT HANDLERS
// ============================================================================

state.leaveCategories = state.leaveCategories || [];
state.selectedLeaveCategoryId = state.selectedLeaveCategoryId || null;

async function loadLeaveCategories() {
  try {
    const org = getActiveOrgFilter();
    const url = org && org !== 'ALL' ? `/api/leave/categories?orgId=${encodeURIComponent(org)}` : '/api/leave/categories';
    const res = await fetch(url, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    if (data.success && Array.isArray(data.categories)) {
      state.leaveCategories = data.categories;
    }
  } catch (err) {
    console.warn('[LEAVE] Could not load categories:', err.message);
  }
}

async function loadLeaveManagement() {
  try {
    const org = getActiveOrgFilter();
    const orgBadge = document.getElementById('leaveOrgPartitionBadge');
    const orgSpan = document.getElementById('leaveOrgPathSpan');
    if (orgBadge) orgBadge.textContent = org && org !== 'ALL' ? org : 'DSOFFICE_LUNUGAMWEHERA';
    if (orgSpan) orgSpan.textContent = org && org !== 'ALL' ? org : 'DSOFFICE_LUNUGAMWEHERA';

    await loadLeaveCategories();

    // Calculate KPI metrics
    const cats = state.leaveCategories || [];
    let totalTypes = 0;
    let totalEmployees = 0;
    let defaultCatName = 'None';

    cats.forEach(c => {
      totalTypes += (c.leave_types || []).length;
      totalEmployees += parseInt(c.employee_count || 0, 10);
      if (c.is_default) defaultCatName = c.name;
    });

    const elKpiCats = document.getElementById('kpiTotalCategories');
    const elKpiTypes = document.getElementById('kpiTotalLeaveTypes');
    const elKpiEmps = document.getElementById('kpiAssignedEmployees');
    const elKpiDef = document.getElementById('kpiDefaultCategory');

    if (elKpiCats) elKpiCats.textContent = cats.length;
    if (elKpiTypes) elKpiTypes.textContent = totalTypes;
    if (elKpiEmps) elKpiEmps.textContent = totalEmployees;
    if (elKpiDef) elKpiDef.textContent = defaultCatName;

    renderLeaveCategoriesList();

    if (cats.length > 0) {
      const activeId = state.selectedLeaveCategoryId || cats[0].id;
      selectLeaveCategory(activeId);
    }
  } catch (err) {
    showToast('Failed to load Leave Management data: ' + err.message, 'error');
  }
}

function renderLeaveCategoriesList() {
  const container = document.getElementById('leaveCategoriesContainer');
  if (!container) return;

  const cats = state.leaveCategories || [];
  if (cats.length === 0) {
    container.innerHTML = `<div class="text-center py-4 text-muted">No leave categories defined. Click "+ Add Category" to start.</div>`;
    return;
  }

  container.innerHTML = cats.map(c => {
    const isSelected = state.selectedLeaveCategoryId === c.id;
    const catColor = c.color || '#2563eb';
    const typesCount = (c.leave_types || []).length;
    const empsCount = c.employee_count || 0;

    return `
      <div class="leave-cat-card ${isSelected ? 'active' : ''}" style="border-left-color: ${catColor};" onclick="window.selectLeaveCategory(${c.id})">
        <div class="leave-cat-header">
          <div class="leave-cat-title">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: ${catColor}; display: inline-block;"></span>
            <span>${escapeHtml(c.name)}</span>
          </div>
          <div>
            ${c.is_default ? '<span class="badge" style="background:#e0e7ff; color:#4338ca; font-size:0.7rem; font-weight:700;">DEFAULT</span>' : ''}
          </div>
        </div>
        <div class="leave-cat-desc">${escapeHtml(c.description || 'No description provided')}</div>
        <div class="leave-cat-meta">
          <span class="leave-cat-meta-item">📋 <strong>${typesCount}</strong> Leave Types</span>
          <span class="leave-cat-meta-item">👥 <strong>${empsCount}</strong> Employees</span>
        </div>
        <div class="leave-cat-actions" onclick="event.stopPropagation()">
          <button type="button" class="btn btn-sm btn-outline" onclick="window.openEditCategoryModal(${c.id})" style="padding: 2px 8px; font-size: 0.74rem;">✏️ Edit</button>
          ${!c.is_default && c.id !== 1 ? `<button type="button" class="btn btn-sm btn-outline" onclick="window.deleteCategoryConfirm(${c.id}, '${escapeHtml(c.name)}')" style="padding: 2px 8px; font-size: 0.74rem; color: #ef4444; border-color: #fca5a5;">🗑️ Delete</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function selectLeaveCategory(catId) {
  state.selectedLeaveCategoryId = catId;
  const cats = state.leaveCategories || [];
  const cat = cats.find(c => c.id === catId) || cats[0];
  if (!cat) return;

  renderLeaveCategoriesList();

  const elDot = document.getElementById('selectedCatColorDot');
  const elName = document.getElementById('selectedCategoryName');
  const elBadge = document.getElementById('selectedCategoryBadge');
  const elDesc = document.getElementById('selectedCategoryDesc');

  if (elDot) elDot.style.background = cat.color || '#2563eb';
  if (elName) elName.textContent = cat.name;
  if (elBadge) elBadge.style.display = cat.is_default ? 'inline-block' : 'none';
  if (elDesc) elDesc.textContent = cat.description || `Leave entitlements configured under ${cat.name}`;

  renderLeaveTypesTable(cat);
}

function renderLeaveTypesTable(cat) {
  const tbody = document.getElementById('leaveTypesTableBody');
  if (!tbody) return;

  const types = cat.leave_types || [];
  if (types.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No leave types configured under <strong>${escapeHtml(cat.name)}</strong>. Click "+ Add Leave Type" to create one.</td></tr>`;
    return;
  }

  tbody.innerHTML = types.map(t => {
    const tColor = t.color || '#10b981';
    const isPaid = t.is_paid !== 0;
    const prio = parseInt(t.deduction_priority ?? 1, 10);
    const isDuty = t.is_duty_leave === 1 || (t.code && t.code.toUpperCase() === 'DUTY');
    const isComp = t.is_compensatory_leave === 1 || (t.code && t.code.toUpperCase() === 'COMP');
    const isQuotaExempt = isDuty || isComp;

    return `
      <tr>
        <td style="text-align: center;">
          <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: ${tColor};"></span>
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-color);">${escapeHtml(t.name)}</div>
          <div style="display: flex; align-items: center; gap: 4px; margin-top: 2px;">
            <span class="badge" style="background: ${tColor}20; color: ${tColor}; font-weight: 700; font-family: monospace; font-size: 0.72rem; padding: 1px 6px;">
              ${escapeHtml(t.code || 'LEAVE')}
            </span>
            ${isDuty ? `<span class="badge" style="background: #ede9fe; color: #4338ca; border: 1px solid #c7d2fe; font-weight: 700; font-size: 0.7rem;">🏢 Official Duty</span>` : ''}
            ${isComp ? `<span class="badge" style="background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; font-weight: 700; font-size: 0.7rem;">🔄 Compensatory</span>` : ''}
          </div>
        </td>
        <td style="text-align: center;">
          ${isQuotaExempt
            ? `<span class="badge" style="background: #f1f5f9; color: #64748b; font-size: 0.72rem;" title="Quota-exempt leave does not participate in auto-reduction">🚫 Quota Exempt</span>`
            : (prio > 0
                ? `<span class="badge" style="background: #e0e7ff; color: #3730a3; font-weight: 700; font-size: 0.74rem;">🎯 Priority ${prio}</span>`
                : `<span class="badge" style="background: #f1f5f9; color: #64748b; font-size: 0.72rem;">🚫 Disabled</span>`
              )
          }
        </td>
        <td style="text-align: center;">
          ${isDuty
            ? `<span class="badge" style="background: #ede9fe; color: #5b21b6; font-weight: 700; font-size: 0.75rem; padding: 3px 8px;">No Quota (Duty)</span>`
            : (isComp
                ? `<span class="badge" style="background: #e0f2fe; color: #0369a1; font-weight: 700; font-size: 0.75rem; padding: 3px 8px;">No Quota (Comp-Off)</span>`
                : `<span class="leave-quota-badge">${parseFloat(t.days_allowed || 0).toFixed(1)} Days</span>`
              )
          }
        </td>
        <td style="text-align: center;">
          <span style="font-size: 0.82rem; font-weight: 500;">
            ${isQuotaExempt ? '<span class="text-muted">-</span>' : (t.carry_forward_days > 0 ? `Max ${t.carry_forward_days} Days` : '<span class="text-muted">None</span>')}
          </span>
        </td>
        <td style="text-align: center;">
          <span class="badge" style="${isPaid ? 'background:#dcfce7; color:#15803d;' : 'background:#fee2e2; color:#b91c1c;'} font-size: 0.74rem; font-weight: 600;">
            ${isPaid ? 'Paid' : 'Unpaid'}
          </span>
        </td>
        <td style="font-size: 0.82rem; color: var(--text-muted); max-width: 250px;">
          <div>${escapeHtml(t.description || '-')}</div>
          <div style="margin-top: 4px;">
            ${(String(t.work_cover_mode || 'optional').toLowerCase() === 'mandatory')
              ? `<span class="badge" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:0.68rem; font-weight:700;">👤 Work Cover: Mandatory</span>`
              : (String(t.work_cover_mode || 'optional').toLowerCase() === 'none'
                  ? `<span class="badge" style="background:#f1f5f9; color:#64748b; font-size:0.68rem;">👤 Work Cover: Off</span>`
                  : `<span class="badge" style="background:#e0f2fe; color:#0369a1; font-size:0.68rem; font-weight:600;">👤 Work Cover: Optional</span>`)
            }
          </div>
        </td>
        <td style="text-align: center;">
          <div style="display: inline-flex; gap: 4px;">
            <button type="button" class="btn btn-sm btn-outline" onclick="window.openEditLeaveTypeModal(${t.id}, ${cat.id})" style="padding: 2px 6px; font-size: 0.72rem;" title="Edit Leave Type">✏️</button>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.deleteLeaveTypeConfirm(${t.id}, '${escapeHtml(t.name)}')" style="padding: 2px 6px; font-size: 0.72rem; color:#ef4444; border-color:#fca5a5;" title="Delete Leave Type">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Category Modal Functions
function openAddCategoryModal() {
  const modal = document.getElementById('modalLeaveCategory');
  const title = document.getElementById('modalLeaveCategoryTitle');
  const form = document.getElementById('formLeaveCategory');
  if (!modal || !form) return;

  title.textContent = 'Add Leave Category';
  form.reset();
  document.getElementById('leaveCatId').value = '';
  document.getElementById('leaveCatColor').value = '#2563eb';
  document.getElementById('leaveCatColorHex').value = '#2563eb';
  modal.style.display = 'flex';
}

function openEditCategoryModal(catId) {
  const cat = (state.leaveCategories || []).find(c => c.id === catId);
  if (!cat) return;

  const modal = document.getElementById('modalLeaveCategory');
  const title = document.getElementById('modalLeaveCategoryTitle');
  if (!modal) return;

  title.textContent = 'Edit Leave Category';
  document.getElementById('leaveCatId').value = cat.id;
  document.getElementById('leaveCatName').value = cat.name || '';
  document.getElementById('leaveCatDesc').value = cat.description || '';
  document.getElementById('leaveCatColor').value = cat.color || '#2563eb';
  document.getElementById('leaveCatColorHex').value = cat.color || '#2563eb';
  document.getElementById('leaveCatIsDefault').checked = Boolean(cat.is_default);
  modal.style.display = 'flex';
}

function closeLeaveCategoryModal() {
  const modal = document.getElementById('modalLeaveCategory');
  if (modal) modal.style.display = 'none';
}

async function handleCategoryFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('leaveCatId').value;
  const name = document.getElementById('leaveCatName').value.trim();
  const description = document.getElementById('leaveCatDesc').value.trim();
  const color = document.getElementById('leaveCatColorHex').value.trim() || document.getElementById('leaveCatColor').value;
  const is_default = document.getElementById('leaveCatIsDefault').checked ? 1 : 0;
  const org_id = getActiveOrgFilter();

  try {
    const url = id ? `/api/leave/categories/${id}` : '/api/leave/categories';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org_id || '' },
      body: JSON.stringify({ name, description, color, is_default, org_id })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave category saved successfully!', 'success');
      closeLeaveCategoryModal();
      await loadLeaveManagement();
      await loadEmployees();
    } else {
      showToast(data.error || 'Failed to save leave category', 'error');
    }
  } catch (err) {
    showToast('Network error saving category: ' + err.message, 'error');
  }
}

async function deleteCategoryConfirm(catId, catName) {
  if (!confirm(`Are you sure you want to delete leave category "${catName}"?\n\nAssigned employees will be safely reassigned to the default category.`)) {
    return;
  }
  try {
    const res = await fetch(`/api/leave/categories/${catId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave category deleted', 'success');
      await loadLeaveManagement();
      await loadEmployees();
    } else {
      showToast(data.error || 'Failed to delete category', 'error');
    }
  } catch (err) {
    showToast('Error deleting category: ' + err.message, 'error');
  }
}

// Leave Type Classification UI synchronizer (Standard Quota vs Duty Leave vs Compensatory Leave)
function syncLeaveTypeClassificationUI() {
  const isDuty = document.getElementById('classificationDuty')?.checked;
  const isComp = document.getElementById('classificationCompensatory')?.checked;
  const isQuotaExempt = isDuty || isComp;
  const quotaRow = document.getElementById('leaveTypeQuotaFieldsRow');
  const dutyAlert = document.getElementById('dutyLeaveInfoAlert');
  const compAlert = document.getElementById('compensatoryLeaveInfoAlert');
  const daysInput = document.getElementById('leaveTypeDays');
  const cfInput = document.getElementById('leaveTypeCarryForward');
  const prioSelect = document.getElementById('leaveTypePriority');
  const colorInput = document.getElementById('leaveTypeColor');
  const colorHex = document.getElementById('leaveTypeColorHex');

  if (isDuty) {
    if (quotaRow) quotaRow.style.display = 'none';
    if (dutyAlert) dutyAlert.style.display = 'block';
    if (compAlert) compAlert.style.display = 'none';
    if (daysInput) daysInput.value = '0';
    if (cfInput) cfInput.value = '0';
    if (prioSelect) prioSelect.value = '0'; // Disabled
    if (colorInput && (colorInput.value === '#10b981' || colorInput.value === '#0284c7')) {
      colorInput.value = '#6366f1';
      if (colorHex) colorHex.value = '#6366f1';
    }
  } else if (isComp) {
    if (quotaRow) quotaRow.style.display = 'none';
    if (dutyAlert) dutyAlert.style.display = 'none';
    if (compAlert) compAlert.style.display = 'block';
    if (daysInput) daysInput.value = '0';
    if (cfInput) cfInput.value = '0';
    if (prioSelect) prioSelect.value = '0'; // Disabled
    if (colorInput && (colorInput.value === '#10b981' || colorInput.value === '#6366f1')) {
      colorInput.value = '#0284c7';
      if (colorHex) colorHex.value = '#0284c7';
    }
  } else {
    if (quotaRow) quotaRow.style.display = 'grid';
    if (dutyAlert) dutyAlert.style.display = 'none';
    if (compAlert) compAlert.style.display = 'none';
    if (daysInput && (parseFloat(daysInput.value) === 0 || !daysInput.value)) daysInput.value = '14';
    if (prioSelect && prioSelect.value === '0') prioSelect.value = '1';
  }
}

// Leave Type Modal Functions
function openAddLeaveTypeModal() {
  const modal = document.getElementById('modalLeaveType');
  const title = document.getElementById('modalLeaveTypeTitle');
  const form = document.getElementById('formLeaveType');
  const catSelect = document.getElementById('leaveTypeCategorySelect');
  if (!modal || !form) return;

  title.textContent = 'Add Leave Type';
  form.reset();
  document.getElementById('leaveTypeId').value = '';

  const radioStd = document.getElementById('classificationStandard');
  if (radioStd) radioStd.checked = true;
  syncLeaveTypeClassificationUI();

  const cats = state.leaveCategories || [];
  catSelect.innerHTML = cats.map(c => `
    <option value="${c.id}" ${c.id === state.selectedLeaveCategoryId ? 'selected' : ''}>
      ${escapeHtml(c.name)}
    </option>
  `).join('');

  document.getElementById('leaveTypeDays').value = '14';
  document.getElementById('leaveTypeCarryForward').value = '0';
  document.getElementById('leaveTypeIsPaid').value = '1';
  document.getElementById('leaveTypePriority').value = '1';
  const wcSelAdd = document.getElementById('leaveTypeWorkCoverMode');
  if (wcSelAdd) wcSelAdd.value = 'optional';
  document.getElementById('leaveTypeColor').value = '#10b981';
  document.getElementById('leaveTypeColorHex').value = '#10b981';
  modal.style.display = 'flex';
}

function openEditLeaveTypeModal(typeId, catId) {
  const cat = (state.leaveCategories || []).find(c => c.id === catId);
  if (!cat) return;
  const type = (cat.leave_types || []).find(t => t.id === typeId);
  if (!type) return;

  const modal = document.getElementById('modalLeaveType');
  const title = document.getElementById('modalLeaveTypeTitle');
  const catSelect = document.getElementById('leaveTypeCategorySelect');
  if (!modal) return;

  title.textContent = 'Edit Leave Type';
  document.getElementById('leaveTypeId').value = type.id;

  const isDuty = type.is_duty_leave === 1 || (type.code && type.code.toUpperCase() === 'DUTY');
  const isComp = type.is_compensatory_leave === 1 || (type.code && type.code.toUpperCase() === 'COMP');
  const radioDuty = document.getElementById('classificationDuty');
  const radioComp = document.getElementById('classificationCompensatory');
  const radioStd = document.getElementById('classificationStandard');
  if (isDuty && radioDuty) {
    radioDuty.checked = true;
  } else if (isComp && radioComp) {
    radioComp.checked = true;
  } else if (radioStd) {
    radioStd.checked = true;
  }
  syncLeaveTypeClassificationUI();

  const cats = state.leaveCategories || [];
  catSelect.innerHTML = cats.map(c => `
    <option value="${c.id}" ${c.id === catId ? 'selected' : ''}>
      ${escapeHtml(c.name)}
    </option>
  `).join('');

  document.getElementById('leaveTypeName').value = type.name || '';
  document.getElementById('leaveTypeCode').value = type.code || '';
  document.getElementById('leaveTypeDays').value = type.days_allowed !== undefined ? type.days_allowed : 14;
  document.getElementById('leaveTypeCarryForward').value = type.carry_forward_days || 0;
  document.getElementById('leaveTypeIsPaid').value = type.is_paid !== 0 ? '1' : '0';
  document.getElementById('leaveTypePriority').value = type.deduction_priority !== undefined ? String(type.deduction_priority) : '1';
  const wcSelEdit = document.getElementById('leaveTypeWorkCoverMode');
  if (wcSelEdit) wcSelEdit.value = (type.work_cover_mode || 'optional').toLowerCase();
  document.getElementById('leaveTypeColor').value = type.color || '#10b981';
  document.getElementById('leaveTypeColorHex').value = type.color || '#10b981';
  document.getElementById('leaveTypeDesc').value = type.description || '';
  modal.style.display = 'flex';
}

function closeLeaveTypeModal() {
  const modal = document.getElementById('modalLeaveType');
  if (modal) modal.style.display = 'none';
}

async function handleLeaveTypeFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('leaveTypeId').value;
  const category_id = parseInt(document.getElementById('leaveTypeCategorySelect').value, 10);
  const name = document.getElementById('leaveTypeName').value.trim();
  const code = document.getElementById('leaveTypeCode').value.trim().toUpperCase();
  const is_duty_leave = document.getElementById('classificationDuty')?.checked ? 1 : 0;
  const is_compensatory_leave = document.getElementById('classificationCompensatory')?.checked ? 1 : 0;
  const is_quota_exempt = is_duty_leave || is_compensatory_leave;
  const days_allowed = is_quota_exempt ? 0.0 : parseFloat(document.getElementById('leaveTypeDays').value || 0);
  const carry_forward_days = is_quota_exempt ? 0.0 : parseFloat(document.getElementById('leaveTypeCarryForward').value || 0);
  const is_paid = parseInt(document.getElementById('leaveTypeIsPaid').value, 10);
  const deduction_priority = is_quota_exempt ? 99 : parseInt(document.getElementById('leaveTypePriority')?.value || 1, 10);
  const work_cover_mode = document.getElementById('leaveTypeWorkCoverMode')?.value || 'optional';
  const color = document.getElementById('leaveTypeColorHex').value.trim() || document.getElementById('leaveTypeColor').value;
  const description = document.getElementById('leaveTypeDesc').value.trim();

  try {
    const url = id ? `/api/leave/types/${id}` : '/api/leave/types';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category_id, name, code, days_allowed, carry_forward_days, is_paid,
        color, description, deduction_priority,
        enable_auto_deduct: is_quota_exempt ? 0 : (deduction_priority > 0 ? 1 : 0),
        is_duty_leave,
        is_compensatory_leave,
        work_cover_mode
      })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave type saved successfully!', 'success');
      closeLeaveTypeModal();
      await loadLeaveManagement();
    } else {
      showToast(data.error || 'Failed to save leave type', 'error');
    }
  } catch (err) {
    showToast('Network error saving leave type: ' + err.message, 'error');
  }
}

async function deleteLeaveTypeConfirm(typeId, typeName) {
  if (!confirm(`Are you sure you want to delete leave type "${typeName}"?\n\nThis will remove quotas and active balance records for this leave type.`)) {
    return;
  }
  try {
    const res = await fetch(`/api/leave/types/${typeId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave type deleted', 'success');
      await loadLeaveManagement();
    } else {
      showToast(data.error || 'Failed to delete leave type', 'error');
    }
  } catch (err) {
    showToast('Error deleting leave type: ' + err.message, 'error');
  }
}

// Bulk Assign Leave Modal Functions
function openBulkLeaveModal() {
  const modal = document.getElementById('bulkLeaveModal');
  const sel = document.getElementById('bulkLeaveCategorySelect');
  const preview = document.getElementById('bulkLeaveCategoryPreview');
  const scopeSel = document.getElementById('bulkLeaveScope');
  if (!modal || !sel) return;

  const cats = state.leaveCategories || [];
  sel.innerHTML = cats.map(c => `
    <option value="${c.id}" ${c.is_default ? 'selected' : ''}>
      ${escapeHtml(c.name)} ${c.is_default ? '(Default)' : ''} — ${(c.leave_types || []).length} Types
    </option>
  `).join('');

  const updateCatPreview = () => {
    const selectedCat = cats.find(c => c.id === parseInt(sel.value, 10));
    if (selectedCat && selectedCat.leave_types) {
      const summary = selectedCat.leave_types.map(t => `${t.name}: ${t.days_allowed}d`).join(' | ');
      preview.textContent = summary || 'No leave types configured';
    } else {
      preview.textContent = '';
    }
  };
  sel.onchange = updateCatPreview;
  updateCatPreview();

  const deptSel = document.getElementById('bulkLeaveDeptSelect');
  if (deptSel) {
    const rawList = state.empRegistry.rawList || [];
    const depts = Array.from(new Set(rawList.map(e => e.department).filter(Boolean))).sort();
    deptSel.innerHTML = depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  }

  const selectedCount = (state.empRegistry.selectedUserIds && state.empRegistry.selectedUserIds.size) || 0;
  if (scopeSel) {
    const optSelected = scopeSel.querySelector('option[value="selected"]');
    if (optSelected) {
      optSelected.textContent = `Selected Employees in Table (${selectedCount} selected)`;
      optSelected.disabled = selectedCount === 0;
    }
    scopeSel.value = selectedCount > 0 ? 'selected' : 'all';
    const deptWrap = document.getElementById('bulkLeaveDeptWrap');
    if (deptWrap) deptWrap.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function closeBulkLeaveModal() {
  const modal = document.getElementById('bulkLeaveModal');
  if (modal) modal.style.display = 'none';
}

async function handleBulkLeaveFormSubmit(e) {
  e.preventDefault();
  const leave_category_id = document.getElementById('bulkLeaveCategorySelect').value;
  const scope = document.getElementById('bulkLeaveScope').value;
  const department = scope === 'dept' ? document.getElementById('bulkLeaveDeptSelect').value : '';
  const reinitialize_balances = document.getElementById('bulkLeaveReinit')?.checked !== false;

  let user_ids = [];
  if (scope === 'selected' && state.empRegistry.selectedUserIds) {
    user_ids = Array.from(state.empRegistry.selectedUserIds);
  }

  try {
    showToast('Applying leave category assignment...', 'info');
    const res = await fetch('/api/employees/assign-leave-category', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leave_category_id,
        user_ids,
        department,
        reinitialize_balances
      })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave category applied successfully!', 'success');
      state.empRegistry.leaveBalances = {};
      closeBulkLeaveModal();
      await loadEmployees();
      await loadLeaveManagement();
    } else {
      showToast(data.error || 'Failed to assign leave category', 'error');
    }
  } catch (err) {
    showToast('Error assigning leave category: ' + err.message, 'error');
  }
}

// Dossier Leave Balances Chips Renderer
function renderLeaveBalanceChips(balances) {
  if (!balances || balances.length === 0) {
    return `<span class="text-muted" style="font-size:0.75rem;">No quotas allocated</span>`;
  }
  return balances.map(b => {
    const tColor = b.leave_type_color || b.color || '#10b981';
    const code = b.leave_type_code || b.code || b.leave_type_name || 'LEAVE';
    const rem = parseFloat(b.remaining_days ?? 0).toFixed(0);
    const alloc = parseFloat(b.allocated_days ?? 0).toFixed(0);
    return `<span class="leave-balance-chip" style="background:${tColor}15; color:${tColor}; border:1px solid ${tColor}40;" title="${escapeHtml(b.leave_type_name || code)}: ${rem} remaining out of ${alloc} days">
      ${escapeHtml(code)}: <strong>${rem}</strong>/${alloc}d
    </span>`;
  }).join(' ');
}

// Dossier Leave Balances Loader with State Caching
async function loadDossierLeaveBalances(userId, forceRefresh = false) {
  state.empRegistry.leaveBalances = state.empRegistry.leaveBalances || {};

  if (forceRefresh) {
    delete state.empRegistry.leaveBalances[userId];
  }

  const container = document.getElementById(`dossierLeaveBal_${userId}`);

  // If already cached, update DOM immediately
  if (!forceRefresh && state.empRegistry.leaveBalances[userId]) {
    if (container) {
      container.innerHTML = renderLeaveBalanceChips(state.empRegistry.leaveBalances[userId]);
    }
    return;
  }

  try {
    const res = await fetch(`/api/leave/balances/${encodeURIComponent(userId)}`);
    const data = await res.json();
    if (data.success && Array.isArray(data.balances)) {
      state.empRegistry.leaveBalances[userId] = data.balances;
      const target = document.getElementById(`dossierLeaveBal_${userId}`);
      if (target) {
        target.innerHTML = renderLeaveBalanceChips(data.balances);
      }
    } else {
      const target = document.getElementById(`dossierLeaveBal_${userId}`);
      if (target) {
        target.innerHTML = `<span class="text-muted" style="font-size:0.75rem;">No quotas allocated</span>`;
      }
    }
  } catch (e) {
    const target = document.getElementById(`dossierLeaveBal_${userId}`);
    if (target) {
      target.innerHTML = `<span class="text-muted" style="font-size:0.75rem;">-</span>`;
    }
  }
}

// Cloud Synchronization Handlers (Push, Pull, or Two-way)
async function triggerLeaveCloudSync(direction = 'two_way') {
  const pushBtn = document.getElementById('btnPushLeaveToCloud');
  const syncBtn = document.getElementById('btnTwoWaySyncLeave');
  const pullBtn = document.getElementById('btnPullLeaveFromCloud');
  const syncIcon = document.getElementById('leaveSyncIcon');
  const statusText = document.getElementById('leaveSyncStatusText');

  const activeBtn = direction === 'upload' ? pushBtn : (direction === 'download' ? pullBtn : syncBtn);
  if (syncIcon) syncIcon.classList.add('spin');
  if (activeBtn) activeBtn.disabled = true;
  if (statusText) {
    statusText.textContent = direction === 'upload'
      ? 'Pushing leave policies & balances to Cloud Firebase...'
      : (direction === 'download' ? 'Pulling leave settings from Cloud Firebase...' : 'Syncing leave management with Firebase...');
  }

  try {
    const org = getActiveOrgFilter();
    const res = await fetch('/api/leave/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({ orgId: org, direction })
    });
    const data = await res.json();
    if (data.success) {
      let msg = data.message;
      if (direction === 'upload') {
        const catCount = data.categories?.uploadedCount !== undefined ? data.categories.uploadedCount : 0;
        const balCount = data.balances?.uploadedCount !== undefined ? data.balances.uploadedCount : 0;
        msg = `Successfully pushed ${catCount} categories & policies and ${balCount} employee balances to Cloud!`;
      } else if (direction === 'download') {
        const catCount = data.categories?.downloadedCount !== undefined ? data.categories.downloadedCount : 0;
        msg = `Successfully pulled ${catCount} categories & policies from Cloud!`;
      }
      showToast(msg || 'Leave cloud operation completed successfully!', 'success', 5000);
      if (statusText) statusText.textContent = `Synced just now (${new Date().toLocaleTimeString()})`;
      await loadLeaveManagement();
    } else {
      showToast(data.error || 'Failed to sync with cloud', 'warning');
      if (statusText) statusText.textContent = 'Sync notice: ' + (data.error || 'offline');
    }
  } catch (err) {
    showToast('Network error during leave cloud sync: ' + err.message, 'error');
  } finally {
    if (syncIcon) syncIcon.classList.remove('spin');
    if (activeBtn) activeBtn.disabled = false;
  }
}
window.triggerLeaveCloudSync = triggerLeaveCloudSync;

// Push Leave Policies & Categories to Cloud Firestore
async function pushLeavePoliciesToCloud() {
  const btn = document.getElementById('btnPushPoliciesToCloud');
  const org = getActiveOrgFilter();
  const oldHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:13px;height:13px;border:2px solid #4338ca;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Pushing...`;
  }

  try {
    const res = await fetch('/api/leave/sync-policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({ orgId: org, direction: 'upload' })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Successfully pushed ${data.uploadedCount || 0} leave categories & policy configurations to Cloud under "${data.orgId || org}"!`, 'success', 5000);
      const statusText = document.getElementById('leaveSyncStatusText');
      if (statusText) statusText.textContent = `Pushed policies just now (${new Date().toLocaleTimeString()})`;
      await loadLeaveManagement();
    } else {
      showToast(data.error || 'Failed to push leave policies to cloud', 'warning');
    }
  } catch (err) {
    showToast('Network error while pushing leave policies: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = oldHtml;
    }
  }
}
window.pushLeavePoliciesToCloud = pushLeavePoliciesToCloud;

// Push currently selected leave category & its types to Cloud Firestore
async function pushSelectedCategoryToCloud() {
  const catId = state.selectedLeaveCategoryId || (state.leaveCategories && state.leaveCategories[0]?.id);
  if (!catId) {
    showToast('No category selected to push.', 'warning');
    return;
  }
  const btn = document.getElementById('btnPushSelectedCategoryToCloud');
  const org = getActiveOrgFilter();
  const oldHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:13px;height:13px;border:2px solid #4338ca;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Pushing...`;
  }

  try {
    const res = await fetch(`/api/leave/categories/${catId}/push-to-cloud`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({ orgId: org })
    });
    const data = await res.json();
    if (data.success) {
      const cat = (state.leaveCategories || []).find(c => c.id === catId);
      showToast(`Category "${cat ? cat.name : catId}" and configured leave types pushed to Cloud successfully!`, 'success', 5000);
      const statusText = document.getElementById('leaveSyncStatusText');
      if (statusText) statusText.textContent = `Pushed category just now (${new Date().toLocaleTimeString()})`;
    } else {
      showToast(data.error || 'Failed to push category to cloud', 'warning');
    }
  } catch (err) {
    showToast('Network error: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = oldHtml;
    }
  }
}
window.pushSelectedCategoryToCloud = pushSelectedCategoryToCloud;

// ==========================================
// LEAVE BALANCES & YEARLY CALCULATION MODULE
// ==========================================

let yearlyLeaveOverviewCache = [];
let yearlyLeaveSearchTimeout = null;

function switchLeaveSubtab(subtab) {
  const btnPolicies = document.getElementById('btnSubtabPolicies');
  const btnBalances = document.getElementById('btnSubtabBalances');
  const btnRequests = document.getElementById('btnSubtabRequests');
  const btnDepartments = document.getElementById('btnSubtabDepartments');
  const secPolicies = document.getElementById('leaveSectionPolicies');
  const secBalances = document.getElementById('leaveSectionBalances');
  const secRequests = document.getElementById('leaveSectionRequests');
  const secDepartments = document.getElementById('leaveSectionDepartments');

  [btnPolicies, btnBalances, btnRequests, btnDepartments].forEach(b => {
    if (b) {
      b.classList.remove('btn-primary', 'active');
      b.classList.add('btn-outline');
    }
  });
  if (secPolicies) secPolicies.style.display = 'none';
  if (secBalances) secBalances.style.display = 'none';
  if (secRequests) secRequests.style.display = 'none';
  if (secDepartments) secDepartments.style.display = 'none';

  if (subtab === 'requests') {
    if (btnRequests) { btnRequests.classList.remove('btn-outline'); btnRequests.classList.add('btn-primary', 'active'); }
    if (secRequests) secRequests.style.display = 'block';
    loadLeaveRequests();
    loadLeaveRequestStats();
  } else if (subtab === 'departments') {
    if (btnDepartments) { btnDepartments.classList.remove('btn-outline'); btnDepartments.classList.add('btn-primary', 'active'); }
    if (secDepartments) secDepartments.style.display = 'block';
    if (typeof loadDepartmentsDirectoryView === 'function') loadDepartmentsDirectoryView();
  } else if (subtab === 'balances') {
    if (btnBalances) { btnBalances.classList.remove('btn-outline'); btnBalances.classList.add('btn-primary', 'active'); }
    if (secBalances) secBalances.style.display = 'block';
    loadYearlyLeaveBalances();
  } else {
    if (btnPolicies) { btnPolicies.classList.remove('btn-outline'); btnPolicies.classList.add('btn-primary', 'active'); }
    if (secPolicies) secPolicies.style.display = 'block';
    loadLeaveManagement();
  }
}

async function loadYearlyLeaveBalances() {
  const tbody = document.getElementById('yearlyLeaveBalancesTableBody');
  const yearSelect = document.getElementById('leaveBalanceYearSelect');
  const year = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();
  const org = getActiveOrgFilter();
  const deptFilter = document.getElementById('leaveBalanceDeptFilter');
  const catFilter = document.getElementById('leaveBalanceCatFilter');
  const searchInput = document.getElementById('leaveBalanceSearchInput');

  const dept = deptFilter ? deptFilter.value : 'all';
  const cat = catFilter ? catFilter.value : 'all';
  const search = searchInput ? searchInput.value.trim() : '';

  const titleYear = document.getElementById('leaveBalancesYearTitle');
  if (titleYear) titleYear.textContent = year;

  try {
    const params = new URLSearchParams({
      year,
      orgId: org && org !== 'ALL' ? org : '',
      department: dept,
      categoryId: cat,
      search
    });

    const res = await fetch(`/api/leave/yearly-overview?${params.toString()}`, {
      headers: { 'x-organization-id': org || '' }
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to load yearly balances');

    yearlyLeaveOverviewCache = data.employees || [];

    // Update KPI Metrics
    const s = data.summary || {};
    const elEmps = document.getElementById('kpiBalTotalEmployees');
    const elAlloc = document.getElementById('kpiBalTotalAllocated');
    const elCarried = document.getElementById('kpiBalTotalCarried');
    const elUsed = document.getElementById('kpiBalTotalUsed');
    const elRem = document.getElementById('kpiBalTotalRemaining');
    const elCountBadge = document.getElementById('leaveBalancesCountBadge');

    if (elEmps) elEmps.textContent = s.totalEmployees ?? yearlyLeaveOverviewCache.length;
    if (elAlloc) elAlloc.textContent = `${s.totalAllocated ?? 0} days`;
    if (elCarried) elCarried.textContent = `${s.totalCarriedForward ?? 0} days`;
    if (elUsed) elUsed.textContent = `${s.totalUsed ?? 0} days`;
    if (elRem) elRem.textContent = `${s.totalRemaining ?? 0} days`;
    if (elCountBadge) elCountBadge.textContent = `${yearlyLeaveOverviewCache.length} Employees`;

    // Dynamically populate Department filter if not populated
    if (deptFilter && deptFilter.options.length <= 1 && yearlyLeaveOverviewCache.length > 0) {
      const depts = Array.from(new Set(yearlyLeaveOverviewCache.map(e => e.department).filter(Boolean))).sort();
      deptFilter.innerHTML = '<option value="all">All Departments</option>' +
        depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      if (dept && depts.includes(dept)) deptFilter.value = dept;
    }

    // Dynamically populate Category filter if not populated
    if (catFilter && catFilter.options.length <= 1 && state.leaveCategories && state.leaveCategories.length > 0) {
      catFilter.innerHTML = '<option value="all">All Policies</option>' +
        state.leaveCategories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
      if (cat && cat !== 'all') catFilter.value = cat;
    }

    // Render Table Rows
    renderYearlyLeaveBalancesTable(yearlyLeaveOverviewCache, year);
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Error loading balances: ${escapeHtml(err.message)}</td></tr>`;
  }
}

function renderYearlyLeaveBalancesTable(employees, year) {
  const tbody = document.getElementById('yearlyLeaveBalancesTableBody');
  if (!tbody) return;

  if (!employees || employees.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No employees found for the selected criteria.</td></tr>`;
    return;
  }

  tbody.innerHTML = employees.map(emp => {
    const catColor = emp.leave_category_color || '#2563eb';
    const balances = emp.balances || [];

    const balancesHtml = balances.length > 0 ? balances.map(b => {
      const tColor = b.leave_type_color || b.color || '#10b981';
      const code = b.leave_type_code || b.code || b.leave_type_name || 'LEAVE';
      const alloc = parseFloat(b.allocated_days ?? 0).toFixed(0);
      const cf = parseFloat(b.carried_forward_days ?? 0).toFixed(0);
      const used = parseFloat(b.used_days ?? 0).toFixed(0);
      const rem = parseFloat(b.remaining_days ?? 0).toFixed(0);
      const notes = b.notes ? `\nNote: ${b.notes}` : '';

      return `
        <span class="leave-balance-chip" style="background:${tColor}12; color:${tColor}; border:1px solid ${tColor}35; display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:5px; font-size:0.75rem; margin:2px;" title="${escapeHtml(b.leave_type_name)}: Alloc ${alloc}d | Prev +${cf}d | Used -${used}d = ${rem}d Net${escapeHtml(notes)}">
          <strong style="color:${tColor};">${escapeHtml(code)}:</strong>
          <span>Alloc ${alloc}d</span>
          ${parseFloat(cf) > 0 ? `<span style="color:#d97706; font-weight:700;">+${cf}prev</span>` : ''}
          ${parseFloat(used) > 0 ? `<span style="color:#dc2626;">-${used}used</span>` : ''}
          <strong style="color:#0f172a; margin-left:2px; font-size:0.78rem;">= ${rem}d</strong>
        </span>
      `;
    }).join(' ') : `<span class="text-muted" style="font-size:0.75rem;">No quotas allocated</span>`;

    return `
      <tr>
        <td style="text-align:center; font-family:monospace; font-weight:700;">${emp.user_id}</td>
        <td>
          <div style="font-weight:600; color:var(--text-color);">${escapeHtml(emp.name || 'Unnamed')}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); font-family:monospace;">
            ${emp.employee_service_id ? `Service ID: ${escapeHtml(emp.employee_service_id)}` : 'No Service ID'}
          </div>
          ${emp.carried_fwd_cutoff_date ? `<div style="font-size:0.72rem; color:#475569; margin-top:2px;" title="Previous balance set up to this date">📅 CF Till: <strong>${escapeHtml(emp.carried_fwd_cutoff_date)}</strong></div>` : ''}
        </td>
        <td><span class="badge" style="background:#f1f5f9; color:#475569;">${escapeHtml(emp.department || 'General')}</span></td>
        <td>
          <span class="badge" style="background:${catColor}15; color:${catColor}; border:1px solid ${catColor}40; font-weight:600; font-size:0.75rem;">
            <span style="width:6px; height:6px; border-radius:50%; background:${catColor}; display:inline-block; margin-right:4px;"></span>
            ${escapeHtml(emp.leave_category_name || 'Permanent')}
          </span>
        </td>
        <td>${balancesHtml}</td>
        <td style="text-align:center;">
          <span class="badge" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:0.85rem; font-weight:700; padding:4px 10px;">
            ${parseFloat(emp.total_remaining ?? 0).toFixed(0)} days
          </span>
          ${parseFloat(emp.no_pay_days || 0) > 0 ? `<div style="margin-top:4px;"><span class="badge" style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; font-size:0.74rem; font-weight:700; padding:2px 6px;" title="Unpaid absence days recorded after paid quotas exhausted">⚠️ No-Pay: ${parseFloat(emp.no_pay_days)}d</span></div>` : ''}
        </td>
        <td style="text-align:center;">
          <div style="display:inline-flex; gap:4px;">
            <button type="button" class="btn btn-sm btn-outline btn-table-adj-bal" data-userid="${emp.user_id}" data-name="${escapeHtml(emp.name || '')}" data-year="${year}" title="Manually adjust previous balance or current quota for ${escapeHtml(emp.name)}">
              ✏️ Adjust
            </button>
            <button type="button" class="btn btn-sm btn-outline btn-table-recalc-emp" data-userid="${emp.user_id}" data-year="${year}" title="Recalculate policy allowances for this employee">
              🔄
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Attach button listeners
  tbody.querySelectorAll('.btn-table-adj-bal').forEach(btn => {
    btn.addEventListener('click', () => {
      const uId = btn.getAttribute('data-userid');
      const yr = btn.getAttribute('data-year') || year;
      openManualLeaveBalanceModal(uId, yr);
    });
  });

  tbody.querySelectorAll('.btn-table-recalc-emp').forEach(btn => {
    btn.addEventListener('click', async () => {
      const uId = btn.getAttribute('data-userid');
      const yr = btn.getAttribute('data-year') || year;
      await recalculateSingleEmployeeBalances(uId, yr);
    });
  });
}

// Recalculate single employee balances
async function recalculateSingleEmployeeBalances(userId, year) {
  try {
    showToast(`Recalculating ${year} leave balances for User ${userId}...`, 'info');
    const org = getActiveOrgFilter();
    const res = await fetch('/api/leave/calculate-yearly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({ year: parseInt(year, 10), user_ids: [userId], orgId: org })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`User ${userId} leave balances calculated successfully!`, 'success');
      if (state.empRegistry?.leaveBalances) delete state.empRegistry.leaveBalances[userId];
      await loadYearlyLeaveBalances();
    } else {
      showToast(data.error || 'Failed to calculate balances', 'error');
    }
  } catch (err) {
    showToast('Error calculating balance: ' + err.message, 'error');
  }
}

// Bulk Calculate Yearly Leave for all employees
async function calculateYearlyLeaveAll() {
  const yearSelect = document.getElementById('leaveBalanceYearSelect');
  const year = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();
  const prevYear = year - 1;

  if (!confirm(`Calculate and roll forward leave balances for YEAR ${year}?\n\n` +
    `• Standard quotas for each employee's policy category will be applied.\n` +
    `• Any unconsumed leaves from ${prevYear} will be carried forward according to each leave type's rules.\n` +
    `• Existing manual adjustments will be preserved.\n\n` +
    `Proceed with calculation?`)) {
    return;
  }

  const btn = document.getElementById('btnCalcYearlyBalances');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin">⏳</span> Calculating...`;
  }

  try {
    showToast(`Calculating ${year} employee leave balances & rolling forward...`, 'info');
    const org = getActiveOrgFilter();
    const res = await fetch('/api/leave/calculate-yearly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({ year, orgId: org, overwrite_manual: false })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || `Successfully calculated ${year} leave balances!`, 'success');
      state.empRegistry.leaveBalances = {};
      await loadYearlyLeaveBalances();
    } else {
      showToast(data.error || 'Failed to calculate yearly leave', 'error');
    }
  } catch (err) {
    showToast('Error calculating yearly leave: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg> <span>⚡ Calculate Yearly Leave</span>`;
    }
  }
}

// Manual Balance Adjustment Modal Logic
let currentAdjUserId = null;
let currentAdjEmployeeBalances = [];
let modalEmployeesList = [];

// Fetch or retrieve cached employees list for balance modal
async function getAllEmployeesForLeaveModal() {
  if (state.allEmployeesCache && state.allEmployeesCache.length > 0) {
    return state.allEmployeesCache;
  }
  if (state.empRegistry?.rawList && state.empRegistry.rawList.length > 0) {
    state.allEmployeesCache = state.empRegistry.rawList;
    return state.allEmployeesCache;
  }
  try {
    const res = await fetch('/api/employees?status=all');
    const data = await res.json();
    if (data.success && Array.isArray(data.employees) && data.employees.length > 0) {
      state.allEmployeesCache = data.employees;
      return state.allEmployeesCache;
    }
  } catch (err) {
    console.warn('Could not fetch employees for leave modal:', err);
  }
  return yearlyLeaveOverviewCache || [];
}

// Update the Employee Profile summary banner in the modal
function updateManualAdjProfileCard(emp) {
  if (!emp) return;
  const nameEl = document.getElementById('manualAdjEmpName');
  const userIdBadge = document.getElementById('manualAdjEmpUserIdBadge');
  const srvBadge = document.getElementById('manualAdjEmpServiceIdBadge');
  const statusBadge = document.getElementById('manualAdjEmpStatusBadge');
  const deptEl = document.getElementById('manualAdjEmpDept');
  const roleEl = document.getElementById('manualAdjEmpRole');
  const avatarEl = document.getElementById('manualAdjEmpAvatar');
  const policyLabel = document.getElementById('manualAdjPolicyName');
  const modalTitle = document.getElementById('manualAdjModalTitle');

  const fullName = emp.name || `User #${emp.user_id}`;
  if (nameEl) nameEl.textContent = fullName;
  if (modalTitle) modalTitle.textContent = `Adjust Leave Balances: ${fullName}`;
  if (userIdBadge) userIdBadge.textContent = `User #${emp.user_id}`;

  if (srvBadge) {
    srvBadge.textContent = emp.employee_service_id ? `ID: ${emp.employee_service_id}` : 'No Service ID';
    srvBadge.style.display = emp.employee_service_id ? 'inline-block' : 'none';
  }

  if (statusBadge) {
    statusBadge.textContent = emp.employment_status || emp.leave_category_name || 'Permanent';
  }

  if (deptEl) deptEl.textContent = emp.department || 'General';
  if (roleEl) roleEl.textContent = emp.role || 'Staff';

  if (emp.leave_category_name && policyLabel) {
    policyLabel.textContent = emp.leave_category_name;
    if (emp.leave_category_color) policyLabel.style.color = emp.leave_category_color;
  }

  if (avatarEl) {
    if (emp.photo && (emp.photo.startsWith('data:') || emp.photo.startsWith('http') || emp.photo.startsWith('/'))) {
      avatarEl.innerHTML = `<img src="${emp.photo}" alt="${escapeHtml(fullName)}" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
      const parts = fullName.trim().split(/\s+/);
      const initials = (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].substring(0, 2)).toUpperCase();
      avatarEl.textContent = initials;
      const palette = ['#2563eb', '#7c3aed', '#db2777', '#d97706', '#059669', '#0891b2', '#4f46e5', '#ea580c'];
      const charCode = (emp.user_id || fullName).toString().charCodeAt(0) || 0;
      avatarEl.style.background = emp.leave_category_color || palette[charCode % palette.length];
      avatarEl.style.color = '#ffffff';
    }
  }
}

// Filter Employee Profile select options based on search query
function filterManualAdjEmployeeSelect(searchTerm) {
  const select = document.getElementById('manualAdjEmployeeSelect');
  if (!select) return;
  const term = (searchTerm || '').trim().toLowerCase();
  const filtered = term
    ? modalEmployeesList.filter(e =>
        (e.name && e.name.toLowerCase().includes(term)) ||
        (String(e.user_id).toLowerCase().includes(term)) ||
        (e.employee_service_id && e.employee_service_id.toLowerCase().includes(term)) ||
        (e.department && e.department.toLowerCase().includes(term)) ||
        (e.role && e.role.toLowerCase().includes(term))
      )
    : modalEmployeesList;

  select.innerHTML = filtered.map(e => `
    <option value="${e.user_id}">
      User #${e.user_id} - ${escapeHtml(e.name || 'Unnamed')} ${e.employee_service_id ? `(${e.employee_service_id})` : ''} [${escapeHtml(e.department || 'General')}]
    </option>
  `).join('');

  const countBadge = document.getElementById('manualAdjEmpCountBadge');
  if (countBadge) {
    countBadge.textContent = term ? `${filtered.length} of ${modalEmployeesList.length}` : `${modalEmployeesList.length} employees`;
  }

  if (filtered.some(e => String(e.user_id) === String(currentAdjUserId))) {
    select.value = String(currentAdjUserId);
  } else if (filtered.length > 0 && term) {
    select.value = String(filtered[0].user_id);
    onManualAdjEmployeeSelected(filtered[0].user_id);
  }
}

// Handle change of selected employee
async function onManualAdjEmployeeSelected(userId) {
  if (!userId) return;
  currentAdjUserId = userId;
  const hiddenId = document.getElementById('manualAdjUserId');
  if (hiddenId) hiddenId.value = String(userId);

  const yearSelect = document.getElementById('manualAdjYearSelect');
  const yr = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();

  const emp = modalEmployeesList.find(e => String(e.user_id) === String(userId));
  if (emp) updateManualAdjProfileCard(emp);

  await loadEmployeeBalancesForAdjustment(userId, yr);
}

async function openManualLeaveBalanceModal(userId, year) {
  const modal = document.getElementById('modalManualLeaveBalance');
  if (!modal) return;

  const yr = parseInt(year, 10) || new Date().getFullYear();
  const yearSelect = document.getElementById('manualAdjYearSelect');
  if (yearSelect) yearSelect.value = String(yr);

  const prevYrLabel = document.getElementById('manualAdjPrevYearLabel');
  if (prevYrLabel) prevYrLabel.textContent = String(yr - 1);

  // Clear search field
  const searchInput = document.getElementById('manualAdjEmpSearch');
  if (searchInput) searchInput.value = '';

  modal.style.display = 'flex';
  modal.classList.add('active');

  // Load complete employee list
  modalEmployeesList = await getAllEmployeesForLeaveModal();

  const countBadge = document.getElementById('manualAdjEmpCountBadge');
  if (countBadge) countBadge.textContent = `${modalEmployeesList.length} employees`;

  const empSelect = document.getElementById('manualAdjEmployeeSelect');
  if (empSelect) {
    empSelect.innerHTML = modalEmployeesList.map(e => `
      <option value="${e.user_id}">
        User #${e.user_id} - ${escapeHtml(e.name || 'Unnamed')} ${e.employee_service_id ? `(${e.employee_service_id})` : ''} [${escapeHtml(e.department || 'General')}]
      </option>
    `).join('');
  }

  // Determine targetId: passed userId or first employee in list
  let targetId = userId;
  if (!targetId && modalEmployeesList.length > 0) {
    targetId = modalEmployeesList[0].user_id;
  }

  if (targetId) {
    if (empSelect) empSelect.value = String(targetId);
    currentAdjUserId = targetId;
    const hiddenId = document.getElementById('manualAdjUserId');
    if (hiddenId) hiddenId.value = String(targetId);

    const initialEmp = modalEmployeesList.find(e => String(e.user_id) === String(targetId));
    if (initialEmp) updateManualAdjProfileCard(initialEmp);

    await loadEmployeeBalancesForAdjustment(targetId, yr);
  }
}

function closeManualLeaveBalanceModal() {
  const modal = document.getElementById('modalManualLeaveBalance');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
  const searchInput = document.getElementById('manualAdjEmpSearch');
  if (searchInput) searchInput.value = '';
  currentAdjUserId = null;
  currentAdjEmployeeBalances = [];
}

async function loadEmployeeBalancesForAdjustment(userId, year) {
  const container = document.getElementById('manualAdjTypeRowsContainer');
  const policyLabel = document.getElementById('manualAdjPolicyName');
  const cutoffInput = document.getElementById('manualAdjCutoffDate');
  const noPayInput = document.getElementById('manualAdjNoPayDaysInput');
  const sumBox = document.getElementById('manualAdjAttendanceSummaryBox');

  if (container) container.innerHTML = `<div class="text-center py-4 text-muted">Loading leave balances...</div>`;
  if (sumBox) {
    sumBox.style.display = 'none';
    sumBox.innerHTML = '';
  }

  try {
    const res = await fetch(`/api/leave/balances/${encodeURIComponent(userId)}?year=${year}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to load balances');

    // Update Employee Profile banner with live balance data
    updateManualAdjProfileCard({
      user_id: data.user_id,
      name: data.name,
      employee_service_id: data.employee_service_id,
      employment_status: data.employment_status,
      department: data.department,
      role: data.role,
      leave_category_name: data.leave_category_name,
      leave_category_color: data.leave_category_color,
      photo: data.photo
    });

    if (policyLabel) {
      policyLabel.textContent = data.leave_category_name || 'Permanent';
      if (data.leave_category_color) policyLabel.style.color = data.leave_category_color;
    }

    // Set Baseline Till Date
    if (cutoffInput) {
      cutoffInput.value = data.carried_fwd_cutoff_date || `${year}-05-31`;
    }

    // Set No-Pay Days
    if (noPayInput) {
      noPayInput.value = parseFloat(data.no_pay_days || 0);
    }

    currentAdjEmployeeBalances = data.balances || [];

    if (currentAdjEmployeeBalances.length === 0) {
      container.innerHTML = `<div class="text-center py-4 text-muted">No leave types configured for category "${escapeHtml(data.leave_category_name)}".</div>`;
      return;
    }

    container.innerHTML = currentAdjEmployeeBalances.map(b => {
      const tColor = b.leave_type_color || b.color || '#2563eb';
      const alloc = parseFloat(b.allocated_days ?? b.type_days_allowed ?? 0);
      const cf = parseFloat(b.carried_forward_days ?? 0);
      const used = parseFloat(b.used_days ?? 0);
      const net = Math.max(0, (alloc + cf) - used);
      const priority = parseInt(b.deduction_priority, 10);
      const hasPriority = priority > 0 && priority < 90;
      const reqDeduct = parseFloat(b.request_deducted_days || 0);
      const autoDeduct = parseFloat(b.auto_deducted_days || 0);

      const priorityBadge = hasPriority
        ? `<span class="badge" style="font-size:0.7rem; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; font-weight:600;" title="Priority #${priority} for automatic absence reduction">⚡ Auto Priority #${priority}</span>`
        : `<span class="badge" style="font-size:0.7rem; background:#f1f5f9; color:#64748b;" title="No auto-deduction priority set">Priority: None</span>`;

      const deductionBreakdown = (reqDeduct > 0 || autoDeduct > 0)
        ? `<div style="font-size:0.72rem; color:#64748b; margin-top:2px;">
             ${reqDeduct > 0 ? `<span style="color:#059669; font-weight:600;">Request: ${reqDeduct}d</span>` : ''}
             ${reqDeduct > 0 && autoDeduct > 0 ? ` • ` : ''}
             ${autoDeduct > 0 ? `<span style="color:#2563eb; font-weight:600;">Auto: ${autoDeduct}d</span>` : ''}
           </div>`
        : '';

      return `
        <div class="card" style="margin-bottom: 12px; padding: 12px 14px; border: 1px solid #e2e8f0; background: #ffffff; border-radius: 8px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background: ${tColor}; display: inline-block;"></span>
              <strong style="font-size: 0.92rem; color: #1e293b;">${escapeHtml(b.leave_type_name)} (${escapeHtml(b.leave_type_code || '')})</strong>
              <span class="badge" style="font-size: 0.72rem; background: ${tColor}15; color: ${tColor}; font-weight:600;">
                ${b.type_days_allowed || alloc}d standard
              </span>
              ${b.type_carry_forward > 0 ? `<span class="badge" style="font-size:0.7rem; background:#fef3c7; color:#92400e;">Max CF: ${b.type_carry_forward}d</span>` : ''}
              ${priorityBadge}
            </div>
            <div style="font-size: 0.84rem; font-weight: 700; color: #059669;">
              Net Remaining: <span id="adjNetDisplay_${b.leave_type_id}" style="font-size: 1rem; color: #047857;">${net}</span> days
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
            <div>
              <label style="font-size: 0.75rem; color: #475569; font-weight: 600; display: block; margin-bottom: 2px;">
                Previous Balance (Carried Fwd)
              </label>
              <input type="number" step="0.5" min="0" max="365" class="form-control form-control-sm adj-calc-input adj-cf-input" data-typeid="${b.leave_type_id}" id="adjCf_${b.leave_type_id}" value="${cf}" placeholder="0">
            </div>
            <div>
              <label style="font-size: 0.75rem; color: #475569; font-weight: 600; display: block; margin-bottom: 2px;">
                Annual Allocated Quota
              </label>
              <input type="number" step="0.5" min="0" max="365" class="form-control form-control-sm adj-calc-input adj-alloc-input" data-typeid="${b.leave_type_id}" id="adjAlloc_${b.leave_type_id}" value="${alloc}" placeholder="${b.type_days_allowed}">
            </div>
            <div>
              <label style="font-size: 0.75rem; color: #475569; font-weight: 600; display: block; margin-bottom: 2px;">
                Leaves Taken / Used
              </label>
              <input type="number" step="0.5" min="0" max="365" class="form-control form-control-sm adj-calc-input adj-used-input" data-typeid="${b.leave_type_id}" id="adjUsed_${b.leave_type_id}" value="${used}" placeholder="0" data-auto-deduct="${autoDeduct}" data-req-deduct="${reqDeduct}">
              ${deductionBreakdown}
            </div>
          </div>

          <div style="margin-top: 8px;">
            <input type="text" class="form-control form-control-sm" id="adjNotes_${b.leave_type_id}" value="${escapeHtml(b.notes || '')}" placeholder="Adjustment remarks (e.g. Approved carried-over leave per letter)" style="font-size: 0.76rem;">
          </div>
        </div>
      `;
    }).join('');

    // Attach real-time calculation listener
    container.querySelectorAll('.adj-calc-input').forEach(input => {
      input.addEventListener('input', () => {
        const typeId = input.getAttribute('data-typeid');
        const cfEl = document.getElementById(`adjCf_${typeId}`);
        const allocEl = document.getElementById(`adjAlloc_${typeId}`);
        const usedEl = document.getElementById(`adjUsed_${typeId}`);
        const netEl = document.getElementById(`adjNetDisplay_${typeId}`);

        const cf = parseFloat(cfEl?.value || 0);
        const alloc = parseFloat(allocEl?.value || 0);
        const used = parseFloat(usedEl?.value || 0);
        const net = Math.max(0, (alloc + cf) - used);

        if (netEl) netEl.textContent = net.toFixed(net % 1 === 0 ? 0 : 1);
      });
    });
  } catch (err) {
    if (container) container.innerHTML = `<div class="text-center py-4 text-danger">Error: ${escapeHtml(err.message)}</div>`;
  }
}

// Auto-calculate / fetch from previous year into modal
async function autoFetchPrevYearBalancesForModal() {
  const userId = document.getElementById('manualAdjUserId')?.value || currentAdjUserId;
  const yearSelect = document.getElementById('manualAdjYearSelect');
  const year = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();
  const prevYear = year - 1;

  if (!userId) return;

  try {
    showToast(`Fetching User ${userId} balances from ${prevYear}...`, 'info');
    const res = await fetch(`/api/leave/balances/${encodeURIComponent(userId)}?year=${prevYear}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.balances) || data.balances.length === 0) {
      showToast(`No previous balances found in ${prevYear} for User ${userId}`, 'warning');
      return;
    }

    let appliedCount = 0;
    data.balances.forEach(prevB => {
      const cfInput = document.getElementById(`adjCf_${prevB.leave_type_id}`);
      if (cfInput) {
        const prevRem = Math.max(0, parseFloat(prevB.remaining_days || 0));
        const limit = parseFloat(prevB.type_carry_forward || 0);
        const carried = limit > 0 ? Math.min(prevRem, limit) : prevRem;

        cfInput.value = carried;
        // Trigger input event to update display
        cfInput.dispatchEvent(new Event('input'));
        appliedCount++;
      }
    });

    showToast(`Carried forward balances from ${prevYear} into ${year} (${appliedCount} types updated)!`, 'success');
  } catch (err) {
    showToast('Failed to fetch previous year balance: ' + err.message, 'error');
  }
}

// Scan employee attendance after till date, resolve leave requests and cascade auto-deductions
async function calcAttendanceLeavesForModal() {
  const userId = document.getElementById('manualAdjUserId')?.value || currentAdjUserId;
  const yearSelect = document.getElementById('manualAdjYearSelect');
  const year = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();
  const cutoffInput = document.getElementById('manualAdjCutoffDate');
  const cutoffDate = cutoffInput?.value;
  const btn = document.getElementById('btnCalcAttendanceLeaves');
  const sumBox = document.getElementById('manualAdjAttendanceSummaryBox');
  const noPayInput = document.getElementById('manualAdjNoPayDaysInput');

  if (!userId) {
    showToast('Please select an employee first', 'warning');
    return;
  }
  if (!cutoffDate) {
    showToast('Please enter the Previous Balance Till Date (e.g. 2026-05-31)', 'warning');
    cutoffInput?.focus();
    return;
  }

  const origBtnHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span><span>Scanning Attendance...</span>`;
  }

  try {
    showToast(`Scanning attendance records after ${cutoffDate} for User ${userId}...`, 'info');
    const org = getActiveOrgFilter();
    const res = await fetch('/api/leave/balances/calculate-from-attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({
        user_id: userId,
        year,
        cutoff_date: cutoffDate,
        persist: false
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to scan attendance');

    const result = data.result || data || {};
    const balances = result.balances || result.typeDeductions || [];
    const absentLog = result.absentLog || result.absentDates || [];

    // Update Used inputs and net remaining for each leave type
    balances.forEach(b => {
      const typeId = b.leave_type_id ?? b.leaveTypeId;
      const usedInput = document.getElementById(`adjUsed_${typeId}`);
      if (usedInput) {
        const totalUsed = parseFloat(b.used_days ?? b.totalDeducted ?? 0);
        const autoDeduct = parseFloat(b.auto_deducted_days ?? b.autoDeducted ?? 0);
        const reqDeduct = parseFloat(b.request_deducted_days ?? b.requestDeducted ?? 0);

        usedInput.value = totalUsed;
        usedInput.dataset.autoDeduct = autoDeduct;
        usedInput.dataset.reqDeduct = reqDeduct;
        // Trigger calculation event
        usedInput.dispatchEvent(new Event('input'));
      }
    });

    // Update No-Pay input
    if (noPayInput) {
      noPayInput.value = parseFloat(result.noPayDays ?? result.no_pay_days ?? 0);
    }

    const absentCount = result.totalAbsentDays ?? absentLog.length;
    const reqCount = balances.reduce((acc, b) => acc + (parseFloat(b.request_deducted_days ?? b.requestDeducted) || 0), 0);
    const autoCount = balances.reduce((acc, b) => acc + (parseFloat(b.auto_deducted_days ?? b.autoDeducted) || 0), 0);
    const noPayCount = parseFloat(result.noPayDays ?? result.no_pay_days ?? 0);

    // Render Summary Box
    if (sumBox) {
      let datesHtml = '';
      if (absentLog.length > 0) {
        const dateChips = absentLog.map(d => {
          const isApproved = d.resolution === 'APPROVED_REQUEST' || d.isApprovedRequest;
          const isAuto = d.resolution === 'AUTO_DEDUCTED' || Boolean(d.deductedType) || Boolean(d.leaveTypeId);
          const typeName = d.leaveTypeName || d.deductedTypeName || 'No-Pay';

          let chipColor = '#991b1b';
          let chipBg = '#fee2e2';
          let border = '#fca5a5';
          let tag = 'No-Pay';

          if (isApproved) {
            chipColor = '#065f46';
            chipBg = '#d1fae5';
            border = '#6ee7b7';
            tag = `Approved (${typeName})`;
          } else if (isAuto && d.resolution !== 'NO_PAY') {
            chipColor = '#1e40af';
            chipBg = '#dbeafe';
            border = '#93c5fd';
            tag = `Auto (${typeName})`;
          }

          return `<span style="display:inline-block; font-size:0.7rem; font-family:monospace; background:${chipBg}; color:${chipColor}; border:1px solid ${border}; border-radius:4px; padding:2px 6px; margin:2px;">
            ${d.date} (${d.dayName}): <strong>${tag}</strong>
          </span>`;
        }).join('');

        datesHtml = `
          <details style="margin-top:8px; font-size:0.75rem; color:#475569;">
            <summary style="cursor:pointer; font-weight:600; color:#3b82f6;">View all ${absentLog.length} absence dates breakdown</summary>
            <div style="margin-top:6px; max-height:140px; overflow-y:auto; padding:6px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px;">
              ${dateChips}
            </div>
          </details>
        `;
      }

      sumBox.innerHTML = `
        <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 8px; padding: 10px 12px;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 1.1rem;">⚡</span>
              <strong style="color: #3730a3; font-size: 0.85rem;">Attendance Scan Results (${result.startDate || ''} to ${result.endDate || ''}):</strong>
            </div>
            <span class="badge" style="background:#4338ca; color:#ffffff; font-size:0.75rem; font-weight:700;">${absentCount} Total Absences</span>
          </div>

          <div style="display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap;">
            <span class="badge" style="background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; font-size:0.75rem; padding:4px 8px;">
              📝 Approved Requests: <strong>${reqCount}d</strong>
            </span>
            <span class="badge" style="background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; font-size:0.75rem; padding:4px 8px;">
              ⚡ Auto Deducted: <strong>${autoCount}d</strong>
            </span>
            <span class="badge" style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; font-size:0.75rem; padding:4px 8px;">
              ⚠️ No-Pay Leaves: <strong>${noPayCount}d</strong>
            </span>
          </div>

          ${datesHtml}
        </div>
      `;
      sumBox.style.display = 'block';
    }

    showToast(`Scanned attendance: ${absentCount} absent days (${reqCount} requested, ${autoCount} auto-deducted, ${noPayCount} no-pay). Click "Save & Apply Balances" to persist.`, 'success');
  } catch (err) {
    showToast('Failed to calculate attendance leaves: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origBtnHtml;
    }
  }
}

// Handle Manual Adjustment Form Submit
async function handleManualLeaveBalanceSubmit(e) {
  e.preventDefault();
  const userId = document.getElementById('manualAdjUserId')?.value || currentAdjUserId;
  const yearSelect = document.getElementById('manualAdjYearSelect');
  const year = yearSelect ? parseInt(yearSelect.value, 10) : new Date().getFullYear();
  const org = getActiveOrgFilter();
  const cutoffDate = document.getElementById('manualAdjCutoffDate')?.value || null;
  const noPayDays = parseFloat(document.getElementById('manualAdjNoPayDaysInput')?.value || 0);

  if (!userId) {
    showToast('Please select an employee', 'error');
    return;
  }

  const btnSave = document.getElementById('btnSaveManualLeaveBalance');
  if (btnSave) {
    btnSave.disabled = true;
    btnSave.textContent = 'Saving...';
  }

  const balances = [];
  currentAdjEmployeeBalances.forEach(b => {
    const typeId = b.leave_type_id;
    const cf = parseFloat(document.getElementById(`adjCf_${typeId}`)?.value || 0);
    const alloc = parseFloat(document.getElementById(`adjAlloc_${typeId}`)?.value || 0);
    const usedInput = document.getElementById(`adjUsed_${typeId}`);
    const used = parseFloat(usedInput?.value || 0);
    const notes = document.getElementById(`adjNotes_${typeId}`)?.value || '';

    const autoDeduct = parseFloat(usedInput?.dataset?.autoDeduct ?? b.auto_deducted_days ?? 0);
    const reqDeduct = parseFloat(usedInput?.dataset?.reqDeduct ?? b.request_deducted_days ?? 0);

    balances.push({
      leave_type_id: typeId,
      allocated_days: alloc,
      carried_forward_days: cf,
      used_days: used,
      auto_deducted_days: autoDeduct,
      request_deducted_days: reqDeduct,
      remaining_days: Math.max(0, (alloc + cf) - used),
      notes: notes.trim()
    });
  });

  try {
    showToast(`Saving leave balance adjustments for User ${userId}...`, 'info');
    const res = await fetch('/api/leave/balances/adjust', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' },
      body: JSON.stringify({
        user_id: userId,
        year,
        balances,
        carried_fwd_cutoff_date: cutoffDate,
        no_pay_days: noPayDays,
        orgId: org
      })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave balances saved successfully!', 'success');
      if (state.empRegistry?.leaveBalances) delete state.empRegistry.leaveBalances[userId];
      closeManualLeaveBalanceModal();
      await loadYearlyLeaveBalances();
    } else {
      showToast(data.error || 'Failed to save adjustments', 'error');
    }
  } catch (err) {
    showToast('Error saving adjustments: ' + err.message, 'error');
  } finally {
    if (btnSave) {
      btnSave.disabled = false;
      btnSave.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 15px; height: 15px;"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg> <span>Save &amp; Apply Balances</span>`;
    }
  }
}

// Export Yearly Leave Balances CSV
function exportYearlyLeaveBalancesCsv() {
  if (!yearlyLeaveOverviewCache || yearlyLeaveOverviewCache.length === 0) {
    showToast('No leave balance data available to export', 'warning');
    return;
  }

  const yearSelect = document.getElementById('leaveBalanceYearSelect');
  const year = yearSelect ? yearSelect.value : new Date().getFullYear();

  const headers = ['User ID', 'Employee Name', 'Service ID', 'Department', 'Role', 'Policy Category', 'Year', 'Carried Fwd Till Date', 'No-Pay Days', 'Leave Type Code', 'Leave Type Name', 'Annual Allocated', 'Previous Carried Fwd', 'Leaves Taken (Used)', 'Auto Deducted Days', 'Request Deducted Days', 'Net Remaining', 'Notes'];
  const rows = [headers];

  yearlyLeaveOverviewCache.forEach(emp => {
    (emp.balances || []).forEach(b => {
      rows.push([
        emp.user_id,
        `"${(emp.name || '').replace(/"/g, '""')}"`,
        `"${(emp.employee_service_id || '').replace(/"/g, '""')}"`,
        `"${(emp.department || '').replace(/"/g, '""')}"`,
        `"${(emp.role || '').replace(/"/g, '""')}"`,
        `"${(emp.leave_category_name || '').replace(/"/g, '""')}"`,
        year,
        `"${emp.carried_fwd_cutoff_date || ''}"`,
        emp.no_pay_days ?? 0,
        `"${(b.leave_type_code || '').replace(/"/g, '""')}"`,
        `"${(b.leave_type_name || '').replace(/"/g, '""')}"`,
        b.allocated_days ?? 0,
        b.carried_forward_days ?? 0,
        b.used_days ?? 0,
        b.auto_deducted_days ?? 0,
        b.request_deducted_days ?? 0,
        b.remaining_days ?? 0,
        `"${(b.notes || '').replace(/"/g, '""')}"`
      ]);
    });
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map(e => e.join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Employee_Leave_Balances_${year}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast(`Exported Employee Leave Balances for ${year}!`, 'success');
}

// ============================================================================
// LEAVE REQUESTS & APPROVAL WORKFLOW MODULE
// ============================================================================

let leaveRequestsCache = [];
let leaveReqEmployeesList = [];
let currentActionRequestId = null;
let leaveReqSearchTimeout = null;
let cachedEmployeeLeaveBalances = {};
let activeLeaveRequestScope = null; // 'all' | 'my_queue' | 'previous' | 'mine'
let cachedDepartmentsDirectory = [];

function _resolveLeaveViewerContext() {
  const rbacUser = (window.RBAC && window.RBAC.getUser()) || state.currentUser || {};
  const role = String(rbacUser.role || state.currentUser?.role || 'admin').toLowerCase();
  const isSystemAdmin = role === 'admin' || role === 'super_admin';
  const isManager = role === 'manager';
  const info = (window.RBAC && window.RBAC.getApproverInfo) ? window.RBAC.getApproverInfo() : (rbacUser.approverInfo || {});
  const stage1Depts = (info.stage1Departments || []).map(d => String(d).toLowerCase());
  const stage2Depts = (info.stage2Departments || []).map(d => String(d).toLowerCase());
  const isApprover = Boolean(info.isApprover || stage1Depts.length > 0 || stage2Depts.length > 0);
  const myEmpId = String(rbacUser.employeeUserId || info.employeeUserId || String(rbacUser.uid || '').replace(/^emp_/, '') || '').trim();
  const myName = String(rbacUser.displayName || rbacUser.name || rbacUser.username || '').trim();
  const myDept = String(rbacUser.department || info.department || 'General').trim();
  return { role, isSystemAdmin, isManager, isApprover, stage1Depts, stage2Depts, myEmpId, myName, myDept };
}

function setLeaveRequestScope(scope) {
  activeLeaveRequestScope = scope;
  document.querySelectorAll('.leave-scope-pill').forEach(btn => {
    const isMatch = btn.getAttribute('data-scope') === scope;
    btn.classList.toggle('btn-primary', isMatch);
    btn.classList.toggle('btn-outline', !isMatch);
  });
  renderLeaveRequestsTable(leaveRequestsCache || []);
}

// Load KPI statistics
async function loadLeaveRequestStats() {
  try {
    const org = getActiveOrgFilter();
    const yrSelect = document.getElementById('leaveReqYearSelect');
    const yr = yrSelect && yrSelect.value ? yrSelect.value : new Date().getFullYear();
    const url = `/api/leave/requests/stats?year=${encodeURIComponent(yr)}&orgId=${encodeURIComponent(org || '')}`;
    const res = await fetch(url, { headers: { 'x-organization-id': org || '' } });
    const data = await res.json();
    if (data.success && data.stats) {
      const s = data.stats;
      const elPending = document.getElementById('kpiReqPending');
      const elAwaiting = document.getElementById('kpiReqAwaitingConfirm');
      const elBadge = document.getElementById('leavePendingBadge');
      const elApproved = document.getElementById('kpiReqApproved');
      const elApprovedDays = document.getElementById('kpiReqApprovedDays');
      const elRejected = document.getElementById('kpiReqRejected');
      const elToday = document.getElementById('kpiReqTodayOnLeave');

      const awaitingCount = Number(s.awaitingConfirmation || 0);
      const totalOpen = Number(s.pending || 0) + awaitingCount;

      if (elPending) elPending.textContent = s.pending;
      if (elAwaiting) elAwaiting.textContent = awaitingCount;
      if (elBadge) {
        if (totalOpen > 0) {
          elBadge.textContent = totalOpen;
          elBadge.style.display = 'inline-block';
        } else {
          elBadge.style.display = 'none';
        }
      }
      if (elApproved) elApproved.textContent = s.approved;
      if (elApprovedDays) elApprovedDays.textContent = typeof s.approvedDays === 'number' ? s.approvedDays.toFixed(1) : s.approvedDays;
      if (elRejected) elRejected.textContent = s.rejected;
      if (elToday) elToday.textContent = s.todayOnLeave;
    }
  } catch (err) {
    console.warn('[LEAVE] Failed to load request stats:', err);
  }
}

// Load Leave Requests table with filters
async function loadLeaveRequests() {
  const tbody = document.getElementById('leaveRequestsTableBody');
  if (!tbody) return;

  const statusFilter = document.getElementById('leaveReqStatusFilter')?.value || 'ALL';
  const deptFilter = document.getElementById('leaveReqDeptFilter')?.value || 'all';
  const yearSelect = document.getElementById('leaveReqYearSelect')?.value || '';
  const searchInput = document.getElementById('leaveReqSearchInput')?.value || '';
  const org = getActiveOrgFilter();

  tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted"><div class="spinner-border spinner-border-sm mr-2" role="status"></div> Loading leave requests...</td></tr>`;

  try {
    const params = new URLSearchParams();
    if (org && org !== 'ALL') params.append('orgId', org);
    if (statusFilter && statusFilter !== 'ALL') params.append('status', statusFilter);
    if (deptFilter && deptFilter !== 'all') params.append('department', deptFilter);
    if (yearSelect) params.append('year', yearSelect);
    if (searchInput) params.append('search', searchInput);

    const res = await fetch(`/api/leave/requests?${params.toString()}`, {
      headers: { 'x-organization-id': org || '' }
    });
    const data = await res.json();

    if (!data.success || !Array.isArray(data.requests)) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Failed to load leave requests: ${escapeHtml(data.error || 'Server error')}</td></tr>`;
      return;
    }

    leaveRequestsCache = data.requests;
    renderLeaveRequestsTable(data.requests);
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Error loading requests: ${escapeHtml(err.message)}</td></tr>`;
  }
}

function _parseApproverIdList(raw) {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : String(raw).split(',');
  return Array.from(
    new Set(
      arr
        .map((s) => String(s ?? '').replace(/^emp_/, '').trim())
        .filter(Boolean)
    )
  );
}

// Render leave requests table with Role-Aware Scope & Visual 2-Stage Pipeline Stepper
function renderLeaveRequestsTable(requests) {
  const tbody = document.getElementById('leaveRequestsTableBody');
  if (!tbody) return;

  const ctx = _resolveLeaveViewerContext();
  if (!activeLeaveRequestScope) {
    activeLeaveRequestScope = (!ctx.isSystemAdmin && !ctx.isManager && ctx.isApprover) ? 'my_queue' : 'all';
    document.querySelectorAll('.leave-scope-pill').forEach(btn => {
      const isMatch = btn.getAttribute('data-scope') === activeLeaveRequestScope;
      btn.classList.toggle('btn-primary', isMatch);
      btn.classList.toggle('btn-outline', !isMatch);
    });
  }

  // Update Approver Role Banner
  const roleBanner = document.getElementById('leaveApproverRoleBanner');
  if (roleBanner) {
    if (ctx.isSystemAdmin) {
      roleBanner.innerHTML = `🛡️ <strong>System Admin View</strong> — Full visibility &amp; control over all departments and stages`;
    } else if (ctx.isApprover) {
      const parts = [];
      if (ctx.stage1Depts.length) parts.push(`Stage 1 Approver (${ctx.stage1Depts.join(', ')})`);
      if (ctx.stage2Depts.length) parts.push(`Stage 2 Confirmer (${ctx.stage2Depts.join(', ')})`);
      roleBanner.innerHTML = `✅ <strong>Your Approver Roles:</strong> ${escapeHtml(parts.join(' • '))}`;
    } else if (ctx.isManager) {
      roleBanner.innerHTML = `📋 <strong>HR Manager View</strong> — Organization leave oversight`;
    } else {
      roleBanner.innerHTML = `🏢 <strong>Department:</strong> ${escapeHtml(ctx.myDept)}`;
    }
  }

  const canUserActStage1 = (r) => {
    const dept = String(r.employee_department || r.department || 'General').trim().toLowerCase();
    const isSelf = Boolean(ctx.myEmpId && String(r.user_id) === String(ctx.myEmpId));
    if (isSelf) return false;
    const assignedA1Ids = _parseApproverIdList(r.dept_approver_1_id);
    if (assignedA1Ids.length > 0) {
      return Boolean((ctx.myEmpId && assignedA1Ids.includes(String(ctx.myEmpId))) || ctx.stage1Depts.includes(dept));
    }
    return ctx.isSystemAdmin || ctx.isManager;
  };

  const canUserActStage2 = (r) => {
    const dept = String(r.employee_department || r.department || 'General').trim().toLowerCase();
    const isSelf = Boolean(ctx.myEmpId && String(r.user_id) === String(ctx.myEmpId));
    if (isSelf) return false;
    const assignedA2Ids = _parseApproverIdList(r.dept_approver_2_id);
    if (assignedA2Ids.length > 0) {
      return Boolean((ctx.myEmpId && assignedA2Ids.includes(String(ctx.myEmpId))) || ctx.stage2Depts.includes(dept));
    }
    return ctx.isSystemAdmin || ctx.isManager;
  };

  const isActionableForMe = (r) => {
    const st = (r.status || 'PENDING').toUpperCase();
    if (st === 'PENDING') return canUserActStage1(r);
    if (st === 'AWAITING_CONFIRMATION') return canUserActStage2(r);
    return false;
  };

  const isPreviousForMe = (r) => {
    const st = (r.status || 'PENDING').toUpperCase();
    const dept = String(r.employee_department || r.department || 'General').trim().toLowerCase();
    const actedByMe =
      (ctx.myEmpId && (String(r.approved_by_id || '') === ctx.myEmpId || String(r.confirmed_by_id || '') === ctx.myEmpId)) ||
      (ctx.myName && (String(r.approved_by || '') === ctx.myName || String(r.confirmed_by || '') === ctx.myName || String(r.action_by || '') === ctx.myName));
    if (ctx.isSystemAdmin || ctx.isManager) {
      return st !== 'PENDING';
    }
    if (actedByMe) return true;
    if ((ctx.stage1Depts.includes(dept) || ctx.stage2Depts.includes(dept)) && st !== 'PENDING') return true;
    return false;
  };

  // Update My Approval Queue badge count
  const myQueueCount = (requests || []).filter(isActionableForMe).length;
  const qBadge = document.getElementById('myQueueCountBadge');
  if (qBadge) {
    if (myQueueCount > 0) {
      qBadge.textContent = String(myQueueCount);
      qBadge.style.display = 'inline-block';
    } else {
      qBadge.style.display = 'none';
    }
  }

  let scopedRequests = requests || [];
  if (activeLeaveRequestScope === 'my_queue') {
    scopedRequests = scopedRequests.filter(isActionableForMe);
  } else if (activeLeaveRequestScope === 'previous') {
    scopedRequests = scopedRequests.filter(isPreviousForMe);
  } else if (activeLeaveRequestScope === 'mine') {
    scopedRequests = ctx.myEmpId
      ? scopedRequests.filter(r => String(r.user_id) === String(ctx.myEmpId))
      : scopedRequests;
  } else if (!ctx.isSystemAdmin && !ctx.isManager && !ctx.isApprover && ctx.myEmpId) {
    // Regular staff member in "All" sees their department or own leaves
    scopedRequests = scopedRequests.filter(
      r => String(r.user_id) === String(ctx.myEmpId) ||
           String(r.employee_department || 'General').toLowerCase() === ctx.myDept.toLowerCase()
    );
  }

  if (scopedRequests.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-5 text-muted">
          <div style="font-size: 2.2rem; margin-bottom: 8px;">📭</div>
          <div style="font-weight: 600; font-size: 0.95rem;">No leave requests in this view</div>
          <div style="font-size: 0.8rem; color: #94a3b8; margin-top: 4px;">Switch view tabs above or click "+ Apply for Leave" to submit a request.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = scopedRequests.map(r => {
    let statusBadge = '';
    const st = (r.status || 'PENDING').toUpperCase();
    if (st === 'APPROVED') {
      statusBadge = `<span class="badge" style="background: #dcfce7; color: #15803d; font-weight: 700; padding: 4px 8px; border-radius: 6px; font-size: 0.74rem; border: 1px solid #86efac;">✅ FINAL APPROVED</span>`;
    } else if (st === 'AWAITING_CONFIRMATION') {
      statusBadge = `<span class="badge" style="background: #dbeafe; color: #1d4ed8; font-weight: 700; padding: 4px 8px; border-radius: 6px; font-size: 0.74rem; border: 1px solid #93c5fd;">2️⃣ AWAITING CONFIRM</span>`;
    } else if (st === 'REJECTED') {
      statusBadge = `<span class="badge" style="background: #fee2e2; color: #b91c1c; font-weight: 700; padding: 4px 8px; border-radius: 6px; font-size: 0.74rem; border: 1px solid #fca5a5;">❌ REJECTED</span>`;
    } else if (st === 'CANCELLED') {
      statusBadge = `<span class="badge" style="background: #f1f5f9; color: #475569; font-weight: 600; padding: 4px 8px; border-radius: 6px; font-size: 0.74rem; border: 1px solid #cbd5e1;">🚫 CANCELLED</span>`;
    } else {
      statusBadge = `<span class="badge" style="background: #fef3c7; color: #b45309; font-weight: 700; padding: 4px 8px; border-radius: 6px; font-size: 0.74rem; border: 1px solid #fde68a;">1️⃣ STAGE 1 PENDING</span>`;
    }

    let coverageBadge = 'Full Day';
    if (r.day_type === 'FIRST_HALF') coverageBadge = 'Half Day (AM)';
    else if (r.day_type === 'SECOND_HALF') coverageBadge = 'Half Day (PM)';

    const isSingleDay = r.start_date === r.end_date;
    const dateDisplay = isSingleDay
      ? `<div style="font-weight: 600; color: #0f172a;">${r.start_date}</div>`
      : `<div style="font-weight: 600; color: #0f172a;">${r.start_date} <span style="color: #94a3b8; font-weight: normal;">to</span> ${r.end_date}</div>`;

    const daysPill = `<span class="badge" style="background: #e0e7ff; color: #3730a3; font-weight: 700; font-size: 0.74rem; padding: 2px 6px; border-radius: 4px;">${r.days_requested} day(s)</span>`;

    const typeColor = r.leave_type_color || '#2563eb';
    const typePill = `
      <div style="display: inline-flex; align-items: center; gap: 5px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: ${typeColor}; display: inline-block;"></span>
        <strong style="color: #1e293b; font-size: 0.86rem;">${escapeHtml(r.leave_type_name || r.leave_type_code || 'Leave')}</strong>
        <span style="font-size: 0.72rem; color: #64748b; font-family: monospace;">(${escapeHtml(r.leave_type_code || '')})</span>
      </div>
      <div style="font-size: 0.74rem; color: #64748b; margin-top: 2px;">${coverageBadge}</div>
    `;

    // Build Visual 2-Stage Approval Stepper
    const s1Assigned = r.dept_approver_1_name || 'Stage 1 Approver';
    const s2Assigned = r.dept_approver_2_name || (r.dept_approver_2_id ? `User #${r.dept_approver_2_id}` : 'Single-Stage / Admin');
    const a1IdsList = _parseApproverIdList(r.dept_approver_1_id);
    const applicantCleanId = String(r.user_id || '').replace(/^emp_/, '').trim();
    const s1Bypassed = Boolean(r.stage1_bypassed || r.stage1Bypassed)
      || (st === 'AWAITING_CONFIRMATION' && !r.approved_by)
      || (Boolean(applicantCleanId) && a1IdsList.includes(applicantCleanId));
    const hasStage2 = Boolean(r.dept_approver_2_id || r.confirmed_by || st === 'AWAITING_CONFIRMATION' || s1Bypassed);

    const s1Done = !s1Bypassed && (Boolean(r.approved_by) || st === 'AWAITING_CONFIRMATION' || st === 'APPROVED');
    const s1Rejected = !s1Bypassed && st === 'REJECTED' && !r.approved_by;
    const s2Done = st === 'APPROVED';
    const s2Rejected = st === 'REJECTED' && (Boolean(r.approved_by) || s1Bypassed);

    const s1Bg = s1Bypassed ? '#f1f5f9' : s1Done ? '#ecfdf5' : s1Rejected ? '#fef2f2' : st === 'PENDING' ? '#fffbeb' : '#f8fafc';
    const s1Border = s1Bypassed ? '#cbd5e1' : s1Done ? '#6ee7b7' : s1Rejected ? '#fca5a5' : st === 'PENDING' ? '#fcd34d' : '#e2e8f0';
    const s1Color = s1Bypassed ? '#475569' : s1Done ? '#047857' : s1Rejected ? '#b91c1c' : st === 'PENDING' ? '#b45309' : '#64748b';
    const s1Icon = s1Bypassed ? '⏭️' : s1Done ? '✅' : s1Rejected ? '❌' : '1️⃣';
    const s1Label = s1Bypassed ? 'Skipped (Stage 1 Approver)' : (r.approved_by ? escapeHtml(r.approved_by) : escapeHtml(s1Assigned));

    const s2Bg = s2Done ? '#ecfdf5' : s2Rejected ? '#fef2f2' : st === 'AWAITING_CONFIRMATION' ? '#eff6ff' : '#f8fafc';
    const s2Border = s2Done ? '#6ee7b7' : s2Rejected ? '#fca5a5' : st === 'AWAITING_CONFIRMATION' ? '#93c5fd' : '#e2e8f0';
    const s2Color = s2Done ? '#047857' : s2Rejected ? '#b91c1c' : st === 'AWAITING_CONFIRMATION' ? '#1d4ed8' : '#64748b';
    const s2Icon = s2Done ? '✔️' : s2Rejected ? '❌' : '2️⃣';
    const s2Label = r.confirmed_by ? escapeHtml(r.confirmed_by) : (s2Done && r.action_by ? escapeHtml(r.action_by) : escapeHtml(s2Assigned));

    const actionInfo = `
      <div onclick="openLeaveProcessDetailModal(${r.id})" style="cursor: pointer; display: flex; flex-direction: column; gap: 4px;" title="Click to view full 2-stage approval timeline & remarks">
        <div style="display: flex; align-items: center; gap: 5px; background: ${s1Bg}; border: 1px solid ${s1Border}; border-radius: 6px; padding: 3px 7px; font-size: 0.73rem;">
          <span>${s1Icon}</span>
          <span style="font-weight: 700; color: ${s1Color};">S1:</span>
          <span style="color: #1e293b; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 155px;">${s1Label}</span>
        </div>
        ${hasStage2 ? `
        <div style="display: flex; align-items: center; gap: 5px; background: ${s2Bg}; border: 1px solid ${s2Border}; border-radius: 6px; padding: 3px 7px; font-size: 0.73rem;">
          <span>${s2Icon}</span>
          <span style="font-weight: 700; color: ${s2Color};">S2:</span>
          <span style="color: #1e293b; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 155px;">${s2Label}</span>
        </div>` : ''}
      </div>
    `;

    const canActStage1 = canUserActStage1(r);
    const canActStage2 = canUserActStage2(r);
    const canManageLeaves = window.RBAC ? window.RBAC.canManage('leave_requests') : (ctx.isSystemAdmin || ctx.isManager);
    const canDeleteWeb = (ctx.isSystemAdmin || ctx.isManager) && canManageLeaves;

    let actionsHtml = `<div style="display: flex; gap: 4px; align-items: center; justify-content: flex-end;">
      <button class="btn btn-sm btn-outline" onclick="openLeaveProcessDetailModal(${r.id})" style="padding: 3px 7px; font-size: 0.73rem;" title="View Full Approval Process">🔍</button>`;

    if (st === 'PENDING' && canActStage1) {
      actionsHtml += `
        <button class="btn btn-sm btn-success" onclick="openActionLeaveRequestModal(${r.id}, 'approve')" style="padding: 3px 8px; font-size: 0.74rem; font-weight: 600; background: #059669; border-color: #059669;" title="Stage 1: Approve Leave Request">
          ✅ Approve
        </button>
        <button class="btn btn-sm btn-danger" onclick="openActionLeaveRequestModal(${r.id}, 'reject')" style="padding: 3px 8px; font-size: 0.74rem; font-weight: 600; background: #dc2626; border-color: #dc2626;" title="Reject Leave Request">
          ❌
        </button>`;
    } else if (st === 'PENDING' && r.dept_approver_1_id) {
      actionsHtml += `<span class="badge" style="background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; font-size: 0.68rem; padding: 3px 6px;" title="Assigned exclusively to ${escapeHtml(s1Assigned)}">🔒 S1: ${escapeHtml(s1Assigned)}</span>`;
    } else if (st === 'AWAITING_CONFIRMATION' && canActStage2) {
      actionsHtml += `
        <button class="btn btn-sm btn-success" onclick="openActionLeaveRequestModal(${r.id}, 'confirm')" style="padding: 3px 8px; font-size: 0.74rem; font-weight: 600; background: #2563eb; border-color: #2563eb;" title="Stage 2: Final Confirmation">
          ✔️ Confirm
        </button>
        <button class="btn btn-sm btn-danger" onclick="openActionLeaveRequestModal(${r.id}, 'reject')" style="padding: 3px 8px; font-size: 0.74rem; font-weight: 600; background: #dc2626; border-color: #dc2626;" title="Reject Leave Request">
          ❌
        </button>`;
    } else if (st === 'AWAITING_CONFIRMATION' && r.dept_approver_2_id) {
      actionsHtml += `<span class="badge" style="background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; font-size: 0.68rem; padding: 3px 6px;" title="Assigned exclusively to ${escapeHtml(s2Assigned)}">🔒 S2: ${escapeHtml(s2Assigned)}</span>`;
    } else if (st === 'APPROVED' && canDeleteWeb) {
      actionsHtml += `
        <button class="btn btn-sm btn-outline" onclick="openActionLeaveRequestModal(${r.id}, 'cancel')" style="padding: 3px 7px; font-size: 0.73rem; font-weight: 600; color: #b45309; border-color: #fde68a; background: #fffbeb;" title="Revoke and restore leave days">
          ↩️ Revoke
        </button>`;
    }

    if (canDeleteWeb) {
      actionsHtml += `
        <button class="btn btn-sm btn-outline" onclick="deleteLeaveRequestConfirm(${r.id})" style="padding: 3px 6px; font-size: 0.74rem; color: #dc2626;" title="Delete Leave Request (Web Admin)">
          🗑️
        </button>`;
    }
    actionsHtml += `</div>`;

    return `
      <tr>
        <td style="text-align: center;">
          ${canDeleteWeb
            ? `<input type="checkbox" class="chk-leave-req-row" value="${r.id}" onchange="updateBulkDeleteLeaveButton()" style="width: 15px; height: 15px; accent-color: #dc2626; cursor: pointer;" title="Select Request #${r.id}">`
            : ''}
        </td>
        <td style="text-align: center; font-family: monospace; font-size: 0.76rem; color: #64748b;">#${r.id}</td>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: #e2e8f0; color: #334155; font-weight: 700; font-size: 0.78rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${(r.employee_name || 'U').substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div style="font-weight: 700; color: #0f172a; font-size: 0.88rem;">${escapeHtml(r.employee_name || 'User #' + r.user_id)}</div>
              <div style="display: flex; gap: 4px; align-items: center; margin-top: 2px;">
                <span class="badge" style="background: #f1f5f9; color: #475569; font-family: monospace; font-size: 0.7rem; padding: 1px 4px;">#${r.user_id}</span>
                ${r.employee_service_id ? `<span class="badge" style="background: #e0f2fe; color: #0369a1; font-size: 0.7rem; padding: 1px 4px;">ID: ${escapeHtml(r.employee_service_id)}</span>` : ''}
                <span style="font-size: 0.74rem; color: #64748b;">${escapeHtml(r.employee_department || 'General')}</span>
              </div>
            </div>
          </div>
        </td>
        <td>
          ${typePill}
          ${r.work_cover_user_name ? `
            <div style="margin-top: 3px;">
              <span class="badge" style="background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; font-size: 0.68rem; padding: 1px 5px;" title="Work Cover Person">
                👤 Cover: ${escapeHtml(r.work_cover_user_name)}
              </span>
            </div>
          ` : ''}
          ${r.qualifying_date ? `
            <div style="margin-top: 3px;">
              <span class="badge" style="background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; font-size: 0.68rem; padding: 1px 5px;" title="Qualifying Worked/Duty Date: ${escapeHtml(r.qualifying_date)}">
                ${(r.compensatory_source_type && r.compensatory_source_type.startsWith('DUTY')) 
                  ? (r.compensatory_source_type === 'DUTY_WORKED_OFF_DAY' ? '🏢🏖️ Duty+Worked' : (r.compensatory_source_type === 'DUTY_OFF_DAY' ? '🏢🏖️ Off-Day Duty' : '🏢 Duty Ref'))
                  : '🔄 Worked Ref'}: ${escapeHtml(r.qualifying_date)}
              </span>
            </div>
          ` : ''}
        </td>
        <td>
          ${dateDisplay}
          <div style="margin-top: 3px;">${daysPill}</div>
        </td>
        <td>
          <div style="font-size: 0.82rem; color: #1e293b; max-width: 240px; word-break: break-word;">
            ${escapeHtml(r.reason || '—')}
          </div>
          ${r.emergency_contact ? `
            <div style="font-size: 0.72rem; color: #64748b; margin-top: 2px;">
              📞 <span style="color: #475569;">${escapeHtml(r.emergency_contact)}</span>
            </div>
          ` : ''}
        </td>
        <td style="text-align: center;">${statusBadge}</td>
        <td>${actionInfo}</td>
        <td style="text-align: right; white-space: nowrap;">${actionsHtml}</td>
      </tr>
    `;
  }).join('');

  const chkAll = document.getElementById('chkSelectAllLeaveRequests');
  if (chkAll) {
    chkAll.checked = false;
    chkAll.indeterminate = false;
  }
  updateBulkDeleteLeaveButton();
}

function toggleSelectAllLeaveRequests(masterCb) {
  const checked = Boolean(masterCb && masterCb.checked);
  document.querySelectorAll('.chk-leave-req-row').forEach(cb => {
    cb.checked = checked;
  });
  updateBulkDeleteLeaveButton();
}

function updateBulkDeleteLeaveButton() {
  const allBoxes = Array.from(document.querySelectorAll('.chk-leave-req-row'));
  const checkedBoxes = allBoxes.filter(cb => cb.checked);
  const btn = document.getElementById('btnBulkDeleteLeaveRequests');
  const countEl = document.getElementById('bulkDeleteLeaveCount');
  const chkAll = document.getElementById('chkSelectAllLeaveRequests');

  if (countEl) countEl.textContent = String(checkedBoxes.length);
  if (btn) btn.style.display = checkedBoxes.length > 0 ? 'inline-flex' : 'none';
  if (chkAll) {
    chkAll.checked = allBoxes.length > 0 && checkedBoxes.length === allBoxes.length;
    chkAll.indeterminate = checkedBoxes.length > 0 && checkedBoxes.length < allBoxes.length;
  }
}

async function bulkDeleteSelectedLeaveRequests() {
  const selectedIds = Array.from(document.querySelectorAll('.chk-leave-req-row:checked'))
    .map(cb => parseInt(cb.value, 10))
    .filter(id => !isNaN(id));

  if (selectedIds.length === 0) return;

  if (!confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected leave request(s)?\n\nApproved leave days will be automatically refunded to employees' leave balances and removed from Cloud Firestore.`)) {
    return;
  }

  const btn = document.getElementById('btnBulkDeleteLeaveRequests');
  if (btn) {
    btn.disabled = true;
    btn.textContent = `Deleting ${selectedIds.length}...`;
  }

  let deletedCount = 0;
  let failedCount = 0;
  const authHeaders = typeof getApiAuthHeaders === 'function' ? getApiAuthHeaders() : {};
  const org = typeof getActiveOrgFilter === 'function' ? getActiveOrgFilter() : '';

  for (const reqId of selectedIds) {
    try {
      const res = await fetch(`/api/leave/requests/${reqId}`, {
        method: 'DELETE',
        headers: {
          ...authHeaders,
          ...(org ? { 'x-organization-id': org } : {})
        }
      });
      const data = await res.json();
      if (data && data.success) deletedCount++;
      else failedCount++;
    } catch (_) {
      failedCount++;
    }
  }

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = `🗑️ Delete Selected (<span id="bulkDeleteLeaveCount">0</span>)`;
  }

  if (deletedCount > 0) {
    showToast(
      failedCount > 0
        ? `Deleted ${deletedCount} leave request(s); ${failedCount} failed.`
        : `Deleted ${deletedCount} leave request(s) successfully.`,
      failedCount > 0 ? 'warning' : 'success'
    );
  } else {
    showToast('Failed to delete selected leave requests.', 'error');
  }

  await loadLeaveRequests();
  await loadLeaveRequestStats();
}

window.toggleSelectAllLeaveRequests = toggleSelectAllLeaveRequests;
window.updateBulkDeleteLeaveButton = updateBulkDeleteLeaveButton;
window.bulkDeleteSelectedLeaveRequests = bulkDeleteSelectedLeaveRequests;

// Open Create Leave Request Modal
async function openCreateLeaveRequestModal(defaultUserId) {
  const modal = document.getElementById('modalCreateLeaveRequest');
  if (!modal) return;

  const form = document.getElementById('formCreateLeaveRequest');
  if (form) form.reset();

  const todayStr = new Date().toISOString().slice(0, 10);
  const startInput = document.getElementById('reqStartDate');
  const endInput = document.getElementById('reqEndDate');
  const daysInput = document.getElementById('reqDaysRequested');
  const dayTypeSelect = document.getElementById('reqDayTypeSelect');
  const quotaWarning = document.getElementById('reqQuotaWarning');

  if (startInput) startInput.value = todayStr;
  if (endInput) endInput.value = todayStr;
  if (daysInput) daysInput.value = '1.0';
  if (dayTypeSelect) dayTypeSelect.value = 'FULL_DAY';
  if (quotaWarning) quotaWarning.style.display = 'none';

  const compSection = document.getElementById('reqCompensatorySection');
  if (compSection) compSection.style.display = 'none';
  const customWrap = document.getElementById('reqCompCustomDateWrap');
  if (customWrap) customWrap.style.display = 'none';
  const dropdownWrap = document.getElementById('reqCompDropdownWrap');
  if (dropdownWrap) dropdownWrap.style.display = 'block';
  const btnToggle = document.getElementById('btnToggleCompCustomDate');
  if (btnToggle) btnToggle.textContent = '✏️ Custom Date';
  const customDateInput = document.getElementById('reqCompensatoryCustomDate');
  if (customDateInput) customDateInput.value = '';

  leaveReqEmployeesList = await getAllEmployeesForLeaveModal();
  const select = document.getElementById('reqEmployeeSelect');
  const countBadge = document.getElementById('reqEmpCountBadge');
  if (countBadge) countBadge.textContent = `${leaveReqEmployeesList.length} employees`;

  if (select) {
    select.innerHTML = leaveReqEmployeesList.map(e => `
      <option value="${e.user_id}">
        User #${e.user_id} - ${escapeHtml(e.name || 'Unnamed')} ${e.employee_service_id ? `(${e.employee_service_id})` : ''} [${escapeHtml(e.department || 'General')}]
      </option>
    `).join('');
  }

  const searchInput = document.getElementById('reqEmpSearch');
  if (searchInput) searchInput.value = '';

  modal.style.display = 'flex';
  modal.classList.add('active');

  let targetId = defaultUserId;
  if (!targetId && leaveReqEmployeesList.length > 0) {
    targetId = leaveReqEmployeesList[0].user_id;
  }
  if (targetId && select) {
    select.value = String(targetId);
    await onReqEmployeeSelected(targetId);
  }
}

function closeCreateLeaveRequestModal() {
  const modal = document.getElementById('modalCreateLeaveRequest');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
}

function filterCreateReqEmployeeSelect(searchTerm) {
  const select = document.getElementById('reqEmployeeSelect');
  if (!select) return;
  const term = (searchTerm || '').trim().toLowerCase();
  const filtered = term
    ? leaveReqEmployeesList.filter(e =>
        (e.name && e.name.toLowerCase().includes(term)) ||
        (String(e.user_id).toLowerCase().includes(term)) ||
        (e.employee_service_id && e.employee_service_id.toLowerCase().includes(term)) ||
        (e.department && e.department.toLowerCase().includes(term))
      )
    : leaveReqEmployeesList;

  select.innerHTML = filtered.map(e => `
    <option value="${e.user_id}">
      User #${e.user_id} - ${escapeHtml(e.name || 'Unnamed')} ${e.employee_service_id ? `(${e.employee_service_id})` : ''} [${escapeHtml(e.department || 'General')}]
    </option>
  `).join('');

  const countBadge = document.getElementById('reqEmpCountBadge');
  if (countBadge) countBadge.textContent = term ? `${filtered.length} of ${leaveReqEmployeesList.length}` : `${leaveReqEmployeesList.length} employees`;

  if (filtered.length > 0) {
    select.value = String(filtered[0].user_id);
    onReqEmployeeSelected(filtered[0].user_id);
  }
}

async function onReqEmployeeSelected(userId) {
  if (!userId) return;
  const chipsContainer = document.getElementById('reqBalanceChipsContainer');
  const typeSelect = document.getElementById('reqLeaveTypeSelect');
  const schemeLabel = document.getElementById('reqPolicySchemeLabel');
  const yrLabel = document.getElementById('reqBalanceYearLabel');
  const currentYear = new Date().getFullYear();

  if (yrLabel) yrLabel.textContent = String(currentYear);
  if (chipsContainer) chipsContainer.innerHTML = `<span class="text-muted" style="font-size: 0.78rem;">Loading balance quotas...</span>`;
  if (typeSelect) typeSelect.innerHTML = `<option value="">Loading types...</option>`;

  const emp = leaveReqEmployeesList.find(e => String(e.user_id) === String(userId));
  if (schemeLabel && emp) {
    schemeLabel.textContent = `Scheme: ${emp.leave_category_name || 'Standard'}`;
    if (emp.leave_category_color) schemeLabel.style.color = emp.leave_category_color;
  }

  try {
    const res = await fetch(`/api/leave/balances/${userId}?year=${currentYear}`);
    const data = await res.json();

    if (data.success && Array.isArray(data.balances)) {
      cachedEmployeeLeaveBalances[userId] = data.balances;

      if (chipsContainer) {
        if (data.balances.length === 0) {
          chipsContainer.innerHTML = `<span class="text-muted" style="font-size: 0.78rem;">No leave quotas allocated for this employee.</span>`;
        } else {
          chipsContainer.innerHTML = data.balances.map(b => {
            const isDuty = b.is_duty_leave === 1 || (b.leave_type_code && b.leave_type_code.toUpperCase() === 'DUTY');
            const isComp = b.is_compensatory_leave === 1 || (b.leave_type_code && b.leave_type_code.toUpperCase() === 'COMP');
            if (isDuty) {
              return `
                <div style="background: #ede9fe; border: 1px solid #c7d2fe; border-radius: 6px; padding: 4px 8px; font-size: 0.75rem; display: flex; align-items: center; gap: 6px;">
                  <span style="font-weight: 700; color: #4338ca;">🏢 ${escapeHtml(b.leave_type_code || 'DUTY')}</span>
                  <span style="color: #475569;"><strong>Official Duty</strong> (No Quota Limit)</span>
                </div>
              `;
            }
            if (isComp) {
              return `
                <div style="background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 6px; padding: 4px 8px; font-size: 0.75rem; display: flex; align-items: center; gap: 6px;">
                  <span style="font-weight: 700; color: #0284c7;">🔄 ${escapeHtml(b.leave_type_code || 'COMP')}</span>
                  <span style="color: #475569;"><strong>Comp-Off</strong> (No Quota Limit)</span>
                </div>
              `;
            }
            const rem = b.remaining_days ?? 0;
            const bg = rem > 0 ? '#ecfdf5' : '#fef2f2';
            const text = rem > 0 ? '#065f46' : '#991b1b';
            const border = rem > 0 ? '#a7f3d0' : '#fecaca';
            return `
              <div style="background: ${bg}; border: 1px solid ${border}; border-radius: 6px; padding: 4px 8px; font-size: 0.75rem; display: flex; align-items: center; gap: 6px;">
                <span style="font-weight: 700; color: ${text};">${escapeHtml(b.leave_type_code || b.leave_type_name)}</span>
                <span style="color: #475569;">Rem: <strong>${rem}d</strong> / ${b.allocated_days ?? 0}d</span>
              </div>
            `;
          }).join('');
        }
      }

      if (typeSelect) {
        if (data.balances.length === 0) {
          typeSelect.innerHTML = `<option value="">No types available (Check leave category)</option>`;
        } else {
          typeSelect.innerHTML = data.balances.map(b => {
            const isDuty = b.is_duty_leave === 1 || (b.leave_type_code && b.leave_type_code.toUpperCase() === 'DUTY');
            const isComp = b.is_compensatory_leave === 1 || (b.leave_type_code && b.leave_type_code.toUpperCase() === 'COMP');
            const wcMode = String(b.work_cover_mode || 'optional').toLowerCase();
            const rem = b.remaining_days ?? 0;
            if (isDuty) {
              return `<option value="${b.leave_type_id}" data-rem="999" data-duty="1" data-comp="0" data-work-cover="${wcMode}" data-code="${b.leave_type_code || 'DUTY'}" data-name="${escapeHtml(b.leave_type_name || 'Duty Leave')}">
                🏢 ${escapeHtml(b.leave_type_name || b.leave_type_code)} (${b.leave_type_code}) — Official Duty (No Quota)
              </option>`;
            }
            if (isComp) {
              return `<option value="${b.leave_type_id}" data-rem="999" data-duty="0" data-comp="1" data-work-cover="${wcMode}" data-code="${b.leave_type_code || 'COMP'}" data-name="${escapeHtml(b.leave_type_name || 'Compensatory Leave')}">
                🔄 ${escapeHtml(b.leave_type_name || b.leave_type_code)} (${b.leave_type_code}) — Compensatory (Worked / Duty Date)
              </option>`;
            }
            return `<option value="${b.leave_type_id}" data-rem="${rem}" data-duty="0" data-comp="0" data-work-cover="${wcMode}" data-code="${b.leave_type_code || ''}" data-name="${escapeHtml(b.leave_type_name || '')}">
              ${escapeHtml(b.leave_type_name || b.leave_type_code)} (${b.leave_type_code}) — ${rem} days left
            </option>`;
          }).join('');
        }
      }

      await onReqLeaveTypeChanged();
    }
  } catch (err) {
    console.warn('[LEAVE] Error loading balances for user:', err);
    if (chipsContainer) chipsContainer.innerHTML = `<span class="text-danger" style="font-size: 0.78rem;">Error loading quotas</span>`;
  }
}

function refreshReqWorkCoverOptions() {
  const section = document.getElementById('reqWorkCoverSection');
  const select = document.getElementById('reqWorkCoverSelect');
  const badge = document.getElementById('reqWorkCoverPolicyBadge');
  const star = document.getElementById('reqWorkCoverRequiredStar');
  const helper = document.getElementById('reqWorkCoverHelperText');
  if (!section || !select) return;

  const typeSelect = document.getElementById('reqLeaveTypeSelect');
  const selectedOpt = typeSelect?.selectedOptions?.[0];
  const wcMode = String(selectedOpt?.getAttribute('data-work-cover') || 'optional').toLowerCase();

  if (wcMode === 'none') {
    section.style.display = 'none';
    select.required = false;
    select.value = '';
    return;
  }

  section.style.display = 'block';
  const isMandatory = wcMode === 'mandatory';
  const applicantId = String(document.getElementById('reqEmployeeSelect')?.value || '').trim();
  const applicant = (leaveReqEmployeesList || []).find(e => String(e.user_id) === applicantId);
  const deptName = String(applicant?.department || 'General').trim();
  const deptNorm = deptName.toLowerCase();

  const colleagues = (leaveReqEmployeesList || []).filter(e => {
    const uid = String(e.user_id || '').trim();
    const empDept = String(e.department || 'General').trim().toLowerCase();
    return uid && uid !== applicantId && empDept === deptNorm;
  });

  const prevVal = select.value;
  const placeholderText = isMandatory
    ? (colleagues.length > 0 ? `-- Select Work Cover Person (${deptName}) --` : `-- No other colleagues in ${deptName} --`)
    : `-- None Selected (Optional — ${deptName}) --`;

  select.innerHTML = [
    `<option value="">${escapeHtml(placeholderText)}</option>`,
    ...colleagues.map(c => `<option value="${escapeHtml(String(c.user_id))}" data-name="${escapeHtml(c.name || `User #${c.user_id}`)}">${escapeHtml(c.name || `User #${c.user_id}`)} (#${escapeHtml(String(c.user_id))}${c.role ? ` • ${escapeHtml(c.role)}` : ''})</option>`)
  ].join('');

  if (prevVal && colleagues.some(c => String(c.user_id) === prevVal)) {
    select.value = prevVal;
  }

  const actorRole = String(state.currentUser?.role || '').toLowerCase();
  const isAdmin = actorRole === 'admin' || actorRole === 'super_admin';
  // Allow admin override if no colleagues exist in department
  select.required = isMandatory && (colleagues.length > 0 || !isAdmin);

  if (star) star.style.display = isMandatory ? 'inline' : 'none';
  if (badge) {
    badge.textContent = isMandatory ? 'MANDATORY' : 'OPTIONAL';
    badge.style.background = isMandatory ? '#fef3c7' : '#e0f2fe';
    badge.style.color = isMandatory ? '#b45309' : '#0369a1';
  }
  if (helper) {
    if (colleagues.length === 0) {
      helper.textContent = isMandatory && isAdmin
        ? `⚠️ No other employees found in "${deptName}". As Admin, you may still submit without a cover person.`
        : `⚠️ No other employees found in "${deptName}".`;
    } else {
      helper.textContent = `Showing ${colleagues.length} colleague${colleagues.length === 1 ? '' : 's'} in "${deptName}" (excluding applicant).`;
    }
  }
}

async function onReqLeaveTypeChanged() {
  const typeSelect = document.getElementById('reqLeaveTypeSelect');
  const compSection = document.getElementById('reqCompensatorySection');
  const selectedOpt = typeSelect?.selectedOptions?.[0];
  const isComp = selectedOpt?.getAttribute('data-comp') === '1';

  calcReqDaysCount();
  refreshReqWorkCoverOptions();

  if (!compSection) return;

  if (isComp) {
    compSection.style.display = 'block';
    const userId = document.getElementById('reqEmployeeSelect')?.value;
    if (userId) {
      await loadCompensatoryEligibleDates(userId);
    }
  } else {
    compSection.style.display = 'none';
  }
}

async function loadCompensatoryEligibleDates(userId) {
  const select = document.getElementById('reqCompensatoryDateSelect');
  const helper = document.getElementById('reqCompensatoryHelperText');
  if (!select) return;

  select.innerHTML = `<option value="">Loading eligible worked / duty dates...</option>`;
  try {
    const yr = new Date().getFullYear();
    const res = await fetch(`/api/leave/compensatory-eligible-dates?userId=${encodeURIComponent(userId)}&year=${yr}`);
    const data = await res.json();

    if (data.success && Array.isArray(data.eligibleDates)) {
      if (data.eligibleDates.length === 0) {
        select.innerHTML = `<option value="">No off-day punches or approved duty dates found (Use Custom Date)</option>`;
        if (helper) helper.textContent = 'ℹ️ No worked weekend/holiday or duty records detected for this year. You can click "Custom Date" above to specify a date manually.';
      } else {
        // Group into intuitive categories
        const dutyOffDays = data.eligibleDates.filter(d => d.sourceType === 'DUTY_WORKED_OFF_DAY' || d.sourceType === 'DUTY_OFF_DAY');
        const workedOffDays = data.eligibleDates.filter(d => d.sourceType === 'WORKED_OFF_DAY');
        const otherDuty = data.eligibleDates.filter(d => d.sourceType === 'DUTY_LEAVE');
        const otherDates = data.eligibleDates.filter(d => !['DUTY_WORKED_OFF_DAY', 'DUTY_OFF_DAY', 'WORKED_OFF_DAY', 'DUTY_LEAVE'].includes(d.sourceType));

        const renderOption = (d) => {
          let icon = '🏖️';
          if (d.sourceType === 'DUTY_WORKED_OFF_DAY' || d.sourceType === 'DUTY_OFF_DAY') {
            icon = '🏢🏖️';
          } else if (d.sourceType === 'DUTY_LEAVE') {
            icon = '🏢';
          }

          const claimedText = d.isClaimed ? ` [ALREADY CLAIMED in Req #${d.claimedRequestId} (${d.claimedStatus})]` : '';
          const disabled = d.isClaimed ? 'disabled style="color: #94a3b8;"' : '';
          return `
            <option value="${d.date}" data-source="${d.sourceType}" data-label="${escapeHtml(d.label)}" ${disabled}>
              ${icon} ${d.date} (${d.dayName}) — ${escapeHtml(d.label)}${claimedText}
            </option>
          `;
        };

        let html = '<option value="">-- Select an Eligible Worked Date or Approved Duty Date --</option>';

        if (dutyOffDays.length > 0) {
          html += `<optgroup label="⭐ Approved Duty on Off-Days / Weekends / Holidays (${dutyOffDays.length})">
            ${dutyOffDays.map(renderOption).join('')}
          </optgroup>`;
        }

        if (workedOffDays.length > 0) {
          html += `<optgroup label="🏖️ Worked Off-Days / Weekends / Holidays (Punches) (${workedOffDays.length})">
            ${workedOffDays.map(renderOption).join('')}
          </optgroup>`;
        }

        if (otherDuty.length > 0) {
          html += `<optgroup label="🏢 Other Approved Duty Leaves (${otherDuty.length})">
            ${otherDuty.map(renderOption).join('')}
          </optgroup>`;
        }

        if (otherDates.length > 0) {
          html += `<optgroup label="📅 Other Dates (${otherDates.length})">
            ${otherDates.map(renderOption).join('')}
          </optgroup>`;
        }

        select.innerHTML = html;
        if (helper) {
          helper.textContent = `Found ${data.eligibleDates.length} eligible date(s). Select an approved off-day duty or worked off-day to justify this comp-off request.`;
        }
      }
    } else {
      select.innerHTML = `<option value="">Error loading eligible dates (Use Custom Date)</option>`;
    }
  } catch (e) {
    select.innerHTML = `<option value="">Error loading dates (${e.message})</option>`;
  }
}

function toggleCompCustomDateUI() {
  const dropdownWrap = document.getElementById('reqCompDropdownWrap');
  const customWrap = document.getElementById('reqCompCustomDateWrap');
  const btn = document.getElementById('btnToggleCompCustomDate');
  const customInput = document.getElementById('reqCompensatoryCustomDate');
  const dateSelect = document.getElementById('reqCompensatoryDateSelect');

  if (!customWrap || !dropdownWrap) return;

  const isCustom = customWrap.style.display !== 'none';
  if (isCustom) {
    customWrap.style.display = 'none';
    dropdownWrap.style.display = 'block';
    if (btn) btn.textContent = '✏️ Custom Date';
  } else {
    customWrap.style.display = 'block';
    dropdownWrap.style.display = 'none';
    if (btn) btn.textContent = '📋 From List';
    if (customInput && !customInput.value && dateSelect?.value) {
      customInput.value = dateSelect.value;
    }
  }
}

function onCompensatoryDateSelectChanged() {
  const select = document.getElementById('reqCompensatoryDateSelect');
  const reasonTextarea = document.getElementById('reqReason');
  if (!select || !select.value) return;

  const selectedOpt = select.selectedOptions?.[0];
  const sourceType = selectedOpt?.getAttribute('data-source') || 'WORKED_OFF_DAY';

  let label = 'Worked Off-Day';
  if (sourceType === 'DUTY_WORKED_OFF_DAY' || sourceType === 'DUTY_OFF_DAY') {
    label = 'Approved Duty on Off-Day';
  } else if (sourceType === 'DUTY_LEAVE') {
    label = 'Approved Duty';
  }

  if (reasonTextarea && (!reasonTextarea.value.trim() || reasonTextarea.value.startsWith('Compensatory leave for'))) {
    reasonTextarea.value = `Compensatory leave for [${label} on ${select.value}]`;
  }
}

function calcReqDaysCount() {
  const dayType = document.getElementById('reqDayTypeSelect')?.value || 'FULL_DAY';
  const startInput = document.getElementById('reqStartDate');
  const endInput = document.getElementById('reqEndDate');
  const daysInput = document.getElementById('reqDaysRequested');
  const warningBox = document.getElementById('reqQuotaWarning');
  const warnDays = document.getElementById('reqWarnDays');
  const warnRem = document.getElementById('reqWarnRem');
  const typeSelect = document.getElementById('reqLeaveTypeSelect');

  if (!startInput || !endInput || !daysInput) return;

  if (dayType === 'FIRST_HALF' || dayType === 'SECOND_HALF') {
    endInput.value = startInput.value;
    endInput.disabled = true;
    daysInput.value = '0.5';
  } else {
    endInput.disabled = false;
    if (startInput.value && endInput.value) {
      if (endInput.value < startInput.value) {
        endInput.value = startInput.value;
      }
      const d1 = new Date(startInput.value);
      const d2 = new Date(endInput.value);
      const diffMs = d2 - d1;
      const count = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
      daysInput.value = count.toFixed(1);
    }
  }

  const requested = parseFloat(daysInput.value) || 0;
  const selectedOpt = typeSelect?.selectedOptions?.[0];
  const isDuty = selectedOpt?.getAttribute('data-duty') === '1';
  const isComp = selectedOpt?.getAttribute('data-comp') === '1';
  const isQuotaExempt = isDuty || isComp;
  const rem = selectedOpt ? parseFloat(selectedOpt.getAttribute('data-rem') || '0') : 0;

  if (isQuotaExempt) {
    if (warningBox) warningBox.style.display = 'none';
  } else if (requested > rem && warningBox) {
    warningBox.style.display = 'block';
    if (warnDays) warnDays.textContent = requested;
    if (warnRem) warnRem.textContent = rem;
  } else if (warningBox) {
    warningBox.style.display = 'none';
  }
}

async function handleCreateLeaveRequestSubmit(e) {
  if (e) e.preventDefault();
  const btnSubmit = document.getElementById('btnSubmitLeaveRequest');
  const userId = document.getElementById('reqEmployeeSelect')?.value;
  const leaveTypeId = document.getElementById('reqLeaveTypeSelect')?.value;
  const dayType = document.getElementById('reqDayTypeSelect')?.value || 'FULL_DAY';
  const startDate = document.getElementById('reqStartDate')?.value;
  const endDate = document.getElementById('reqEndDate')?.value;
  const requestedDays = parseFloat(document.getElementById('reqDaysRequested')?.value || '1.0');
  const reason = document.getElementById('reqReason')?.value?.trim();
  const emergencyContact = document.getElementById('reqEmergencyContact')?.value?.trim();
  const org = getActiveOrgFilter();

  if (!userId || !leaveTypeId || !startDate || !endDate) {
    showToast('Please fill all required fields.', 'warning');
    return;
  }

  const selectedOpt = document.getElementById('reqLeaveTypeSelect')?.selectedOptions?.[0];
  const isComp = selectedOpt?.getAttribute('data-comp') === '1';
  const wcMode = String(selectedOpt?.getAttribute('data-work-cover') || 'optional').toLowerCase();
  const wcSelect = document.getElementById('reqWorkCoverSelect');
  const work_cover_user_id = wcMode === 'none' ? null : (wcSelect?.value?.trim() || null);
  const work_cover_user_name = work_cover_user_id
    ? (wcSelect?.selectedOptions?.[0]?.getAttribute('data-name') || wcSelect?.selectedOptions?.[0]?.textContent || '').trim()
    : null;

  const actorRole = String(state.currentUser?.role || '').toLowerCase();
  const isAdmin = actorRole === 'admin' || actorRole === 'super_admin';
  const hasColleagues = wcSelect && wcSelect.options.length > 1;
  if (wcMode === 'mandatory' && !work_cover_user_id && (hasColleagues || !isAdmin)) {
    showToast('Work cover person is mandatory for this leave type. Please select a department colleague.', 'warning');
    return;
  }

  let qualifying_date = null;
  let compensatory_source_type = null;

  if (isComp) {
    const customWrap = document.getElementById('reqCompCustomDateWrap');
    const isCustom = customWrap && customWrap.style.display !== 'none';
    if (isCustom) {
      qualifying_date = document.getElementById('reqCompensatoryCustomDate')?.value?.trim();
      compensatory_source_type = 'MANUAL';
    } else {
      const select = document.getElementById('reqCompensatoryDateSelect');
      qualifying_date = select?.value?.trim();
      compensatory_source_type = select?.selectedOptions?.[0]?.getAttribute('data-source') || 'WORKED_OFF_DAY';
    }

    if (!qualifying_date) {
      showToast('Please select or enter the qualifying worked date or approved Duty leave date for this Compensatory Leave.', 'warning');
      return;
    }
  }

  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submitting...';
  }

  try {
    const res = await fetch('/api/leave/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-organization-id': org || ''
      },
      body: JSON.stringify({
        user_id: userId,
        leave_type_id: parseInt(leaveTypeId, 10),
        start_date: startDate,
        end_date: endDate,
        days_requested: requestedDays,
        day_type: dayType,
        reason: reason,
        emergency_contact: emergencyContact,
        qualifying_date,
        compensatory_source_type,
        work_cover_user_id,
        work_cover_user_name,
        allow_empty_mandatory_cover: isAdmin && !hasColleagues,
        orgId: org
      })
    });

    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave request submitted successfully!', 'success');
      closeCreateLeaveRequestModal();
      await loadLeaveRequests();
      await loadLeaveRequestStats();
    } else {
      showToast(data.error || 'Failed to submit leave request.', 'error');
    }
  } catch (err) {
    showToast('Error submitting leave request: ' + err.message, 'error');
  } finally {
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Submit Leave Request';
    }
  }
}

// Open Action Modal (Approve / Reject / Cancel)
async function openActionLeaveRequestModal(requestId, suggestedDecision) {
  const modal = document.getElementById('modalActionLeaveRequest');
  if (!modal) return;

  const req = leaveRequestsCache.find(r => r.id === requestId);
  if (!req) {
    showToast(`Leave request #${requestId} not found in cache. Refreshing...`, 'warning');
    await loadLeaveRequests();
    return;
  }

  currentActionRequestId = requestId;

  const elId = document.getElementById('actionRequestId');
  const elTitle = document.getElementById('actionModalTitle');
  const elName = document.getElementById('actionEmpName');
  const elEmpId = document.getElementById('actionEmpIdBadge');
  const elDept = document.getElementById('actionEmpDeptBadge');
  const elStatus = document.getElementById('actionCurrentStatusBadge');
  const elType = document.getElementById('actionLeaveType');
  const elDays = document.getElementById('actionDays');
  const elStart = document.getElementById('actionStartDate');
  const elEnd = document.getElementById('actionEndDate');
  const elReason = document.getElementById('actionReason');
  const elEmergency = document.getElementById('actionEmergencyContact');
  const elDeductDays = document.getElementById('actionDeductDays');
  const elImpact = document.getElementById('actionBalanceImpactNotice');
  const remarksInput = document.getElementById('actionRemarksInput');
  const btnApprove = document.getElementById('btnApproveLeaveRequest');
  const btnReject = document.getElementById('btnRejectLeaveRequest');

  if (elId) elId.value = String(requestId);
  if (elName) elName.textContent = req.employee_name || `User #${req.user_id}`;
  if (elEmpId) elEmpId.textContent = `User #${req.user_id}`;
  if (elDept) elDept.textContent = req.employee_department || 'General';
  if (elType) elType.textContent = `${req.leave_type_name || req.leave_type_code} (${req.leave_type_code || ''})`;
  if (elDays) elDays.textContent = `${req.days_requested} Day(s) [${req.day_type || 'Full Day'}]`;
  if (elStart) elStart.textContent = req.start_date;
  if (elEnd) elEnd.textContent = req.end_date;
  if (elReason) elReason.textContent = req.reason || '—';
  if (elEmergency) elEmergency.textContent = req.emergency_contact || 'None provided';
  if (elDeductDays) elDeductDays.textContent = req.days_requested;
  if (remarksInput) remarksInput.value = '';

  const elWorkCoverRow = document.getElementById('actionWorkCoverRow');
  const elWorkCoverText = document.getElementById('actionWorkCoverText');
  if (elWorkCoverRow) {
    if (req.work_cover_user_name || req.work_cover_user_id) {
      elWorkCoverRow.style.display = 'block';
      if (elWorkCoverText) {
        elWorkCoverText.textContent = req.work_cover_user_name
          ? `${req.work_cover_user_name}${req.work_cover_user_id ? ` (#${req.work_cover_user_id})` : ''}`
          : `User #${req.work_cover_user_id}`;
      }
    } else {
      elWorkCoverRow.style.display = 'none';
    }
  }

  const elQualifyingRow = document.getElementById('actionQualifyingDateRow');
  const elQualifyingText = document.getElementById('actionQualifyingDateText');
  if (elQualifyingRow) {
    if (req.qualifying_date) {
      elQualifyingRow.style.display = 'block';
      let sourceLabel = 'Worked Date';
      if (req.compensatory_source_type === 'DUTY_WORKED_OFF_DAY') {
        sourceLabel = '🏢🏖️ Approved Duty on Off-Day + Worked';
      } else if (req.compensatory_source_type === 'DUTY_OFF_DAY') {
        sourceLabel = '🏢🏖️ Approved Duty on Off-Day';
      } else if (req.compensatory_source_type === 'DUTY_LEAVE') {
        sourceLabel = '🏢 Approved Duty Leave';
      } else if (req.compensatory_source_type === 'WORKED_OFF_DAY') {
        sourceLabel = '🏖️ Weekend / Holiday Worked';
      }
      if (elQualifyingText) elQualifyingText.textContent = `${req.qualifying_date} (${sourceLabel})`;
    } else {
      elQualifyingRow.style.display = 'none';
    }
  }

  const isDutyOrComp = req.is_duty_leave === 1 || req.is_compensatory_leave === 1 ||
                       (req.leave_type_code && (req.leave_type_code.toUpperCase() === 'DUTY' || req.leave_type_code.toUpperCase() === 'COMP'));

  const st = (req.status || 'PENDING').toUpperCase();
  if (elStatus) {
    if (st === 'APPROVED') {
      elStatus.textContent = '✅ FINAL APPROVED';
      elStatus.style.background = '#dcfce7';
      elStatus.style.color = '#15803d';
    } else if (st === 'AWAITING_CONFIRMATION') {
      elStatus.textContent = '2️⃣ AWAITING STAGE 2 CONFIRMATION';
      elStatus.style.background = '#dbeafe';
      elStatus.style.color = '#1d4ed8';
    } else if (st === 'REJECTED') {
      elStatus.textContent = '❌ REJECTED';
      elStatus.style.background = '#fee2e2';
      elStatus.style.color = '#b91c1c';
    } else if (st === 'CANCELLED') {
      elStatus.textContent = '🚫 CANCELLED';
      elStatus.style.background = '#f1f5f9';
      elStatus.style.color = '#475569';
    } else {
      elStatus.textContent = '1️⃣ STAGE 1 PENDING';
      elStatus.style.background = '#fef3c7';
      elStatus.style.color = '#b45309';
    }
  }

  const isStage2Action = suggestedDecision === 'confirm' || st === 'AWAITING_CONFIRMATION';
  const hasStage2 = Boolean(req.dept_approver_2_id);

  if (suggestedDecision === 'cancel' || st === 'APPROVED') {
    if (elTitle) elTitle.textContent = 'Revoke / Cancel Approved Leave';
    if (elImpact) {
      elImpact.style.background = '#fffbeb';
      elImpact.style.borderColor = '#fef08a';
      elImpact.style.color = '#854d0e';
      elImpact.innerHTML = `<div>💡 Revoking / Cancelling will <strong>restore ${req.days_requested} day(s)</strong> back to employee's balance.</div>`;
    }
    if (btnApprove) btnApprove.style.display = 'none';
    if (btnReject) {
      btnReject.style.display = 'inline-flex';
      btnReject.innerHTML = `<span>↩️ Confirm Cancellation</span>`;
      btnReject.onclick = () => executeLeaveRequestAction(requestId, 'cancel');
    }
  } else if (isStage2Action) {
    if (elTitle) elTitle.textContent = 'Stage 2: Final Leave Confirmation';
    if (elImpact) {
      if (isDutyOrComp) {
        elImpact.style.background = '#e0f2fe';
        elImpact.style.borderColor = '#bae6fd';
        elImpact.style.color = '#0369a1';
        elImpact.innerHTML = `<div>✔️ Stage 1 approved by <strong>${escapeHtml(req.approved_by || 'Stage 1 Approver')}</strong>. Official Duty/Comp-Off deducts <strong>0 days</strong>.</div>`;
      } else {
        elImpact.style.background = '#eff6ff';
        elImpact.style.borderColor = '#93c5fd';
        elImpact.style.color = '#1e40af';
        elImpact.innerHTML = `<div>✔️ Stage 1 approved by <strong>${escapeHtml(req.approved_by || 'Stage 1 Approver')}</strong>. Confirming Stage 2 finalizes approval and deducts <strong>${req.days_requested} day(s)</strong>.</div>`;
      }
    }
    if (btnApprove) {
      btnApprove.style.display = 'inline-flex';
      btnApprove.innerHTML = `<span>✔️ Confirm Final Approval (Stage 2)</span>`;
      btnApprove.onclick = () => executeLeaveRequestAction(requestId, 'confirm');
    }
    if (btnReject) {
      btnReject.style.display = 'inline-flex';
      btnReject.innerHTML = `<span>❌ Reject</span>`;
      btnReject.onclick = () => executeLeaveRequestAction(requestId, 'reject');
    }
  } else {
    if (elTitle) elTitle.textContent = hasStage2 ? 'Stage 1: Department Leave Approval' : 'Review Leave Request';
    if (elImpact) {
      if (hasStage2) {
        elImpact.style.background = '#ecfdf5';
        elImpact.style.borderColor = '#a7f3d0';
        elImpact.style.color = '#065f46';
        elImpact.innerHTML = `<div>1️⃣ Approving Stage 1 forwards this request to Stage 2 Confirmer (<strong>${escapeHtml(req.dept_approver_2_name || 'Assigned Confirmer')}</strong>). Balance deducts after Stage 2 confirmation.</div>`;
      } else if (isDutyOrComp) {
        elImpact.style.background = '#e0f2fe';
        elImpact.style.borderColor = '#bae6fd';
        elImpact.style.color = '#0369a1';
        elImpact.innerHTML = `<div>🏢 Official Duty / Compensatory Leave: <strong>0 days deducted</strong> from regular annual leave quotas.</div>`;
      } else {
        elImpact.style.background = '#ecfdf5';
        elImpact.style.borderColor = '#a7f3d0';
        elImpact.style.color = '#065f46';
        elImpact.innerHTML = `<div>💡 Approval will deduct <strong>${req.days_requested} day(s)</strong> from employee balance.</div>`;
      }
    }
    if (btnApprove) {
      btnApprove.style.display = 'inline-flex';
      btnApprove.innerHTML = `<span>✅ ${hasStage2 ? 'Approve Stage 1' : 'Approve Leave'}</span>`;
      btnApprove.onclick = () => executeLeaveRequestAction(requestId, 'approve');
    }
    if (btnReject) {
      btnReject.style.display = 'inline-flex';
      btnReject.innerHTML = `<span>❌ Reject</span>`;
      btnReject.onclick = () => executeLeaveRequestAction(requestId, 'reject');
    }
  }

  modal.style.display = 'flex';
  modal.classList.add('active');
}

function closeActionLeaveRequestModal() {
  const modal = document.getElementById('modalActionLeaveRequest');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
}

async function executeLeaveRequestAction(requestId, action) {
  const remarksInput = document.getElementById('actionRemarksInput');
  const remarks = remarksInput ? remarksInput.value.trim() : '';
  const user = state.currentUser || {};
  const role = user.role || 'admin';
  const reviewerName = user.displayName || user.name || user.username || (role === 'admin' ? 'Administrator' : 'Attendance Manager');
  const org = getActiveOrgFilter();

  try {
    const res = await fetch(`/api/leave/requests/${requestId}/action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': role,
        'x-organization-id': org || '',
        'Authorization': state.authToken ? `Bearer ${state.authToken}` : ''
      },
      body: JSON.stringify({
        action,
        remarks,
        actionBy: reviewerName,
        role: role,
        orgId: org
      })
    });

    const data = await res.json();
    if (data.success) {
      showToast(data.message || `Leave request ${action}ed successfully!`, 'success');
      closeActionLeaveRequestModal();
      await loadLeaveRequests();
      await loadLeaveRequestStats();
      if (document.getElementById('yearlyLeaveBalancesTableBody')) {
        loadYearlyLeaveBalances();
      }
    } else {
      showToast(data.error || `Failed to ${action} leave request`, 'error');
    }
  } catch (err) {
    showToast(`Error performing ${action}: ` + err.message, 'error');
  }
}

async function deleteLeaveRequestConfirm(requestId) {
  if (!confirm(`Are you sure you want to permanently delete Leave Request #${requestId}?`)) {
    return;
  }
  try {
    const res = await fetch(`/api/leave/requests/${requestId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Leave request deleted.', 'success');
      await loadLeaveRequests();
      await loadLeaveRequestStats();
    } else {
      showToast(data.error || 'Failed to delete leave request.', 'error');
    }
  } catch (err) {
    showToast('Error deleting leave request: ' + err.message, 'error');
  }
}

let isLeaveManagementEventsInitialized = false;

// Wire Event Listeners for Leave Management
function initLeaveManagementEvents() {
  if (isLeaveManagementEventsInitialized) return;
  isLeaveManagementEventsInitialized = true;
  // Sub-tabs navigation
  document.getElementById('btnSubtabPolicies')?.addEventListener('click', () => switchLeaveSubtab('policies'));
  document.getElementById('btnSubtabBalances')?.addEventListener('click', () => switchLeaveSubtab('balances'));
  document.getElementById('btnSubtabRequests')?.addEventListener('click', () => switchLeaveSubtab('requests'));

  // Requests toolbar controls
  document.getElementById('leaveReqStatusFilter')?.addEventListener('change', loadLeaveRequests);
  document.getElementById('leaveReqDeptFilter')?.addEventListener('change', loadLeaveRequests);
  document.getElementById('leaveReqYearSelect')?.addEventListener('change', () => {
    loadLeaveRequests();
    loadLeaveRequestStats();
  });
  document.getElementById('leaveReqSearchInput')?.addEventListener('input', () => {
    if (leaveReqSearchTimeout) clearTimeout(leaveReqSearchTimeout);
    leaveReqSearchTimeout = setTimeout(loadLeaveRequests, 300);
  });
  document.getElementById('btnRefreshLeaveRequests')?.addEventListener('click', () => {
    loadLeaveRequests();
    loadLeaveRequestStats();
  });
  document.getElementById('btnOpenNewLeaveRequestModal')?.addEventListener('click', () => openCreateLeaveRequestModal());

  // Create Leave Request Modal events
  document.getElementById('btnCreateLeaveRequestClose')?.addEventListener('click', closeCreateLeaveRequestModal);
  document.getElementById('btnCreateLeaveRequestCancel')?.addEventListener('click', closeCreateLeaveRequestModal);
  document.getElementById('modalCreateLeaveRequestBackdrop')?.addEventListener('click', closeCreateLeaveRequestModal);
  document.getElementById('formCreateLeaveRequest')?.addEventListener('submit', handleCreateLeaveRequestSubmit);
  document.getElementById('reqEmpSearch')?.addEventListener('input', (e) => filterCreateReqEmployeeSelect(e.target.value));
  document.getElementById('reqEmployeeSelect')?.addEventListener('change', (e) => onReqEmployeeSelected(e.target.value));
  document.getElementById('reqLeaveTypeSelect')?.addEventListener('change', onReqLeaveTypeChanged);
  document.getElementById('reqDayTypeSelect')?.addEventListener('change', calcReqDaysCount);
  document.getElementById('reqStartDate')?.addEventListener('change', calcReqDaysCount);
  document.getElementById('reqEndDate')?.addEventListener('change', calcReqDaysCount);
  document.getElementById('btnToggleCompCustomDate')?.addEventListener('click', toggleCompCustomDateUI);
  document.getElementById('reqCompensatoryDateSelect')?.addEventListener('change', onCompensatoryDateSelectChanged);

  // Action / Review Leave Request Modal events
  document.getElementById('btnActionLeaveRequestClose')?.addEventListener('click', closeActionLeaveRequestModal);
  document.getElementById('btnActionLeaveRequestCancel')?.addEventListener('click', closeActionLeaveRequestModal);
  document.getElementById('modalActionLeaveRequestBackdrop')?.addEventListener('click', closeActionLeaveRequestModal);

  // Balances toolbar controls
  document.getElementById('leaveBalanceYearSelect')?.addEventListener('change', loadYearlyLeaveBalances);
  document.getElementById('leaveBalanceDeptFilter')?.addEventListener('change', loadYearlyLeaveBalances);
  document.getElementById('leaveBalanceCatFilter')?.addEventListener('change', loadYearlyLeaveBalances);
  document.getElementById('leaveBalanceSearchInput')?.addEventListener('input', (e) => {
    if (yearlyLeaveSearchTimeout) clearTimeout(yearlyLeaveSearchTimeout);
    yearlyLeaveSearchTimeout = setTimeout(() => {
      loadYearlyLeaveBalances();
    }, 300);
  });
  document.getElementById('btnCalcYearlyBalances')?.addEventListener('click', calculateYearlyLeaveAll);
  document.getElementById('btnOpenManualAdjModal')?.addEventListener('click', () => {
    const yr = document.getElementById('leaveBalanceYearSelect')?.value;
    openManualLeaveBalanceModal(null, yr);
  });
  document.getElementById('btnExportBalancesCsv')?.addEventListener('click', exportYearlyLeaveBalancesCsv);

  // Manual adjustment modal events
  document.getElementById('btnManualLeaveBalanceModalClose')?.addEventListener('click', closeManualLeaveBalanceModal);
  document.getElementById('btnManualLeaveBalanceModalCancel')?.addEventListener('click', closeManualLeaveBalanceModal);
  document.getElementById('modalManualLeaveBalanceBackdrop')?.addEventListener('click', closeManualLeaveBalanceModal);
  document.getElementById('formManualLeaveBalance')?.addEventListener('submit', handleManualLeaveBalanceSubmit);
  document.getElementById('manualAdjEmployeeSelect')?.addEventListener('change', (e) => {
    onManualAdjEmployeeSelected(e.target.value);
  });
  document.getElementById('manualAdjEmpSearch')?.addEventListener('input', (e) => {
    filterManualAdjEmployeeSelect(e.target.value);
  });
  document.getElementById('manualAdjYearSelect')?.addEventListener('change', (e) => {
    const uId = document.getElementById('manualAdjUserId')?.value || currentAdjUserId;
    const prevYrLabel = document.getElementById('manualAdjPrevYearLabel');
    if (prevYrLabel) prevYrLabel.textContent = String(parseInt(e.target.value, 10) - 1);
    if (uId) loadEmployeeBalancesForAdjustment(uId, e.target.value);
  });
  document.getElementById('btnAutoFetchPrevYearBalance')?.addEventListener('click', autoFetchPrevYearBalancesForModal);
  document.getElementById('btnCalcAttendanceLeaves')?.addEventListener('click', calcAttendanceLeavesForModal);

  document.getElementById('btnOpenAddCategoryModal')?.addEventListener('click', openAddCategoryModal);
  document.getElementById('btnLeaveCategoryModalClose')?.addEventListener('click', closeLeaveCategoryModal);
  document.getElementById('btnLeaveCategoryModalCancel')?.addEventListener('click', closeLeaveCategoryModal);
  document.getElementById('formLeaveCategory')?.addEventListener('submit', handleCategoryFormSubmit);

  // Sync color hex input and color picker
  const catColor = document.getElementById('leaveCatColor');
  const catHex = document.getElementById('leaveCatColorHex');
  if (catColor && catHex) {
    catColor.addEventListener('input', (e) => catHex.value = e.target.value);
    catHex.addEventListener('input', (e) => catColor.value = e.target.value);
  }

  document.getElementById('btnOpenAddLeaveTypeModal')?.addEventListener('click', openAddLeaveTypeModal);
  document.getElementById('btnLeaveTypeModalClose')?.addEventListener('click', closeLeaveTypeModal);
  document.getElementById('btnLeaveTypeModalCancel')?.addEventListener('click', closeLeaveTypeModal);
  document.getElementById('formLeaveType')?.addEventListener('submit', handleLeaveTypeFormSubmit);
  document.getElementById('classificationStandard')?.addEventListener('change', syncLeaveTypeClassificationUI);
  document.getElementById('classificationDuty')?.addEventListener('change', syncLeaveTypeClassificationUI);
  document.getElementById('classificationCompensatory')?.addEventListener('change', syncLeaveTypeClassificationUI);

  const typeColor = document.getElementById('leaveTypeColor');
  const typeHex = document.getElementById('leaveTypeColorHex');
  if (typeColor && typeHex) {
    typeColor.addEventListener('input', (e) => typeHex.value = e.target.value);
    typeHex.addEventListener('input', (e) => typeColor.value = e.target.value);
  }

  // Bulk leave modal events
  document.getElementById('btnOpenBulkLeaveModal')?.addEventListener('click', openBulkLeaveModal);
  document.getElementById('btnBulkLeaveModalClose')?.addEventListener('click', closeBulkLeaveModal);
  document.getElementById('btnBulkLeaveModalCancel')?.addEventListener('click', closeBulkLeaveModal);
  document.getElementById('bulkLeaveForm')?.addEventListener('submit', handleBulkLeaveFormSubmit);

  document.getElementById('bulkLeaveScope')?.addEventListener('change', (e) => {
    const deptWrap = document.getElementById('bulkLeaveDeptWrap');
    if (deptWrap) {
      deptWrap.style.display = e.target.value === 'dept' ? 'block' : 'none';
    }
  });

  // Cloud sync buttons
  document.getElementById('btnPushLeaveToCloud')?.addEventListener('click', () => triggerLeaveCloudSync('upload'));
  document.getElementById('btnTwoWaySyncLeave')?.addEventListener('click', () => triggerLeaveCloudSync('two_way'));
  document.getElementById('btnPullLeaveFromCloud')?.addEventListener('click', () => triggerLeaveCloudSync('download'));
  document.getElementById('btnPushPoliciesToCloud')?.addEventListener('click', pushLeavePoliciesToCloud);
  document.getElementById('btnPushSelectedCategoryToCloud')?.addEventListener('click', pushSelectedCategoryToCloud);
  document.getElementById('btnPushLeaveBalancesOnly')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnPushLeaveBalancesOnly');
    const oldHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spin" style="width:12px;height:12px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:inline-block;margin-right:4px;"></span> Pushing...`;
    }
    try {
      const org = getActiveOrgFilter();
      const res = await fetch('/api/leave/sync-balances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-organization-id': org || '' }
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Pushed ${data.uploadedCount || 0} employee leave balances to Cloud!`, 'success');
      } else {
        showToast(data.error || 'Failed to push balances', 'warning');
      }
    } catch (e) {
      showToast('Error pushing balances: ' + e.message, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    }
  });
}

// Global exposure for inline onclick handlers
window.selectLeaveCategory = selectLeaveCategory;
window.openEditCategoryModal = openEditCategoryModal;
window.deleteCategoryConfirm = deleteCategoryConfirm;
window.openEditLeaveTypeModal = openEditLeaveTypeModal;
window.deleteLeaveTypeConfirm = deleteLeaveTypeConfirm;
window.openBulkLeaveModal = openBulkLeaveModal;
window.loadDossierLeaveBalances = loadDossierLeaveBalances;
window.renderLeaveBalanceChips = renderLeaveBalanceChips;
window.switchLeaveSubtab = switchLeaveSubtab;
window.loadYearlyLeaveBalances = loadYearlyLeaveBalances;
window.calculateYearlyLeaveAll = calculateYearlyLeaveAll;
window.openManualLeaveBalanceModal = openManualLeaveBalanceModal;
window.closeManualLeaveBalanceModal = closeManualLeaveBalanceModal;
window.calcAttendanceLeavesForModal = calcAttendanceLeavesForModal;
window.exportYearlyLeaveBalancesCsv = exportYearlyLeaveBalancesCsv;
window.loadLeaveRequests = loadLeaveRequests;
window.loadLeaveRequestStats = loadLeaveRequestStats;
window.openCreateLeaveRequestModal = openCreateLeaveRequestModal;
window.closeCreateLeaveRequestModal = closeCreateLeaveRequestModal;
window.openActionLeaveRequestModal = openActionLeaveRequestModal;
window.closeActionLeaveRequestModal = closeActionLeaveRequestModal;
window.executeLeaveRequestAction = executeLeaveRequestAction;
window.deleteLeaveRequestConfirm = deleteLeaveRequestConfirm;
window.syncLeaveTypeClassificationUI = syncLeaveTypeClassificationUI;
window.onReqLeaveTypeChanged = onReqLeaveTypeChanged;
window.toggleCompCustomDateUI = toggleCompCustomDateUI;
window.onCompensatoryDateSelectChanged = onCompensatoryDateSelectChanged;
window.loadCompensatoryEligibleDates = loadCompensatoryEligibleDates;

// ============================================================================
// SYSTEM SOFTWARE UPDATES (GIT PULL) UI LOGIC
// ============================================================================
async function checkSystemUpdates(showToastResult = false) {
  const badge = document.getElementById('badgeSystemUpdateStatus');
  const branchEl = document.getElementById('sysUpdateBranch');
  const currEl = document.getElementById('sysUpdateCurrentCommit');
  const latestEl = document.getElementById('sysUpdateLatestCommit');
  const changelogBox = document.getElementById('sysUpdateChangelogBox');
  const btnApply = document.getElementById('btnApplySystemUpdate');
  const btnCheck = document.getElementById('btnCheckSystemUpdates');

  if (btnCheck) btnCheck.disabled = true;
  if (badge) {
    badge.textContent = 'CHECKING...';
    badge.style.background = '#f1f5f9';
    badge.style.color = '#475569';
  }

  try {
    const res = await fetch('/api/system/update-status');
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Could not check updates');

    if (branchEl) branchEl.textContent = data.branch || '—';
    if (currEl) currEl.textContent = data.currentCommit || '—';
    if (latestEl) latestEl.textContent = data.latestCommit || '—';

    if (data.updateAvailable) {
      if (badge) {
        badge.textContent = `${data.commitsBehind} UPDATE(S) AVAILABLE`;
        badge.style.background = '#fef3c7';
        badge.style.color = '#b45309';
      }
      if (btnApply) btnApply.style.display = 'inline-flex';
      if (changelogBox) {
        const items = (data.changelog || []).map(c => `<li><code>${escapeHtml(c.hash)}</code> ${escapeHtml(c.message)} <span style="color:#b45309;">(${escapeHtml(c.date)})</span></li>`).join('');
        changelogBox.innerHTML = `<strong>Incoming Updates (${data.commitsBehind} commit${data.commitsBehind === 1 ? '' : 's'}):</strong><ul style="margin:6px 0 0 18px; padding:0;">${items}</ul>`;
        changelogBox.style.display = 'block';
      }
      if (showToastResult) {
        showToast(`${data.commitsBehind} new update(s) available on Git (${data.branch})!`, 'info', 5000);
      }
    } else {
      if (badge) {
        badge.textContent = data.offline ? 'OFFLINE' : 'UP TO DATE';
        badge.style.background = data.offline ? '#fee2e2' : '#dcfce7';
        badge.style.color = data.offline ? '#991b1b' : '#15803d';
      }
      if (btnApply) btnApply.style.display = 'none';
      if (changelogBox) changelogBox.style.display = 'none';
      if (showToastResult) {
        showToast(data.offline ? 'Offline: could not reach Git remote.' : 'System is already up to date.', 'success', 3500);
      }
    }
  } catch (err) {
    if (badge) {
      badge.textContent = 'CHECK FAILED';
      badge.style.background = '#fee2e2';
      badge.style.color = '#991b1b';
    }
    if (showToastResult) showToast(`Update check failed: ${err.message}`, 'error');
  } finally {
    if (btnCheck) btnCheck.disabled = false;
  }
}

async function triggerSystemUpdate() {
  const btnApply = document.getElementById('btnApplySystemUpdate');
  if (!confirm('Pull latest updates from Git and restart the Attendance System server now?')) return;

  if (btnApply) {
    btnApply.disabled = true;
    btnApply.textContent = 'Updating...';
  }
  showToast('Pulling latest updates from Git...', 'info', 5000);

  try {
    const res = await fetch('/api/system/update-now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoRestart: true })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Update failed');

    showToast(data.message || 'Update applied! Reloading...', 'success', 6000);
    if (data.updated) {
      setTimeout(() => window.location.reload(), 4000);
    }
  } catch (err) {
    showToast(`Update failed: ${err.message}`, 'error', 6000);
  } finally {
    if (btnApply) {
      btnApply.disabled = false;
      btnApply.textContent = 'Update Now (Git Pull)';
    }
  }
}

function initSystemUpdatesUI() {
  document.getElementById('btnCheckSystemUpdates')?.addEventListener('click', () => checkSystemUpdates(true));
  document.getElementById('btnApplySystemUpdate')?.addEventListener('click', triggerSystemUpdate);
  checkSystemUpdates(false);
}

window.checkSystemUpdates = checkSystemUpdates;
window.triggerSystemUpdate = triggerSystemUpdate;

// ============================================================================
// MANAGE DEPARTMENTS & ASSIGN EMPLOYEES UI
// ============================================================================
let _cachedDepartments = [];
let _cachedDeptEmployees = [];

function _getDeptAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (window.RBAC && typeof window.RBAC.getAuthHeaders === 'function') {
    Object.assign(headers, window.RBAC.getAuthHeaders());
  }
  if (window.PartitionManager && typeof window.PartitionManager.getActivePartition === 'function') {
    headers['x-organization-id'] = window.PartitionManager.getActivePartition();
  }
  return headers;
}

async function openManageDepartmentsModal() {
  const modal = document.getElementById('manageDepartmentsModal');
  if (!modal) return;
  resetDepartmentForm();
  if (typeof modal.showModal === 'function') modal.showModal();
  else modal.setAttribute('open', 'true');
  await Promise.all([loadDepartmentsList(), loadEmployeesForDepartmentAssign()]);
}

let _selectedApprover1Ids = new Set();
let _selectedApprover2Ids = new Set();

function _updateDeptApproverCountBadges() {
  const b1 = document.getElementById('deptApprover1CountBadge');
  const b2 = document.getElementById('deptApprover2CountBadge');
  if (b1) b1.textContent = `${_selectedApprover1Ids.size} selected`;
  if (b2) b2.textContent = `${_selectedApprover2Ids.size} selected`;
}

function toggleDeptApproverCheckbox(stage, uid, checked) {
  const cleanId = String(uid || '').trim();
  if (!cleanId) return;
  const setRef = stage === 2 ? _selectedApprover2Ids : _selectedApprover1Ids;
  if (checked) setRef.add(cleanId);
  else setRef.delete(cleanId);
  _updateDeptApproverCountBadges();
}

function renderDeptApproverChecklist(stage) {
  const container = document.getElementById(stage === 2 ? 'deptApprover2Checklist' : 'deptApprover1Checklist');
  if (!container) return;
  const q = String(document.getElementById(stage === 2 ? 'deptApprover2Search' : 'deptApprover1Search')?.value || '')
    .trim()
    .toLowerCase();
  const setRef = stage === 2 ? _selectedApprover2Ids : _selectedApprover1Ids;

  const list = [...(_cachedDeptEmployees || [])].filter((e) => {
    if (!q) return true;
    return (
      String(e.name || '').toLowerCase().includes(q) ||
      String(e.user_id || e.userId || '').toLowerCase().includes(q) ||
      String(e.department || '').toLowerCase().includes(q)
    );
  });

  // Sort currently selected members to top
  list.sort((a, b) => {
    const aSel = setRef.has(String(a.user_id || a.userId)) ? -1 : 0;
    const bSel = setRef.has(String(b.user_id || b.userId)) ? -1 : 0;
    if (aSel !== bSel) return aSel - bSel;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  if (list.length === 0) {
    container.innerHTML = `<div class="text-muted" style="font-size:0.75rem;padding:4px;">No matching employees.</div>`;
    _updateDeptApproverCountBadges();
    return;
  }

  const accentBg = stage === 2 ? '#eff6ff' : '#ecfdf5';
  const accentBorder = stage === 2 ? '#93c5fd' : '#6ee7b7';
  container.innerHTML = list
    .map((e) => {
      const uid = String(e.user_id || e.userId || '').trim();
      const isChecked = setRef.has(uid);
      return `
        <label style="display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:5px;cursor:pointer;font-size:0.76rem;background:${isChecked ? accentBg : '#fff'};border:1px solid ${isChecked ? accentBorder : '#f1f5f9'};margin:0;">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleDeptApproverCheckbox(${stage}, '${escapeHtml(uid).replace(/'/g, "\\'")}', this.checked)">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            <strong>${escapeHtml(e.name || 'Employee #' + uid)}</strong>
            <span style="color:#64748b;font-size:0.7rem;">(#${escapeHtml(uid)} • ${escapeHtml(e.department || 'General')})</span>
          </span>
        </label>
      `;
    })
    .join('');
  _updateDeptApproverCountBadges();
}

function filterDeptApproverChecklist(stage) {
  renderDeptApproverChecklist(stage);
}

function resetDepartmentForm() {
  const idEl = document.getElementById('deptEditId');
  const nameEl = document.getElementById('deptNameInput');
  const codeEl = document.getElementById('deptCodeInput');
  const s1Search = document.getElementById('deptApprover1Search');
  const s2Search = document.getElementById('deptApprover2Search');
  const titleEl = document.getElementById('deptFormTitle');
  if (idEl) idEl.value = '';
  if (nameEl) nameEl.value = '';
  if (codeEl) codeEl.value = '';
  if (s1Search) s1Search.value = '';
  if (s2Search) s2Search.value = '';
  _selectedApprover1Ids = new Set();
  _selectedApprover2Ids = new Set();
  renderDeptApproverChecklist(1);
  renderDeptApproverChecklist(2);
  if (titleEl) titleEl.textContent = '➕ Add New Department';
}

async function loadDepartmentsList() {
  const tbody = document.getElementById('departmentsTableBody');
  const targetSelect = document.getElementById('assignDeptTargetSelect');
  try {
    const res = await fetch('/api/departments', { headers: _getDeptAuthHeaders() });
    const data = await res.json();
    _cachedDepartments = (data && data.success && Array.isArray(data.departments)) ? data.departments : [];

    if (targetSelect) {
      const prev = targetSelect.value;
      targetSelect.innerHTML = '<option value="">-- Select Target Department --</option>' +
        _cachedDepartments.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${d.employee_count || 0} staff)</option>`).join('');
      if (prev) targetSelect.value = prev;
    }

    if (!tbody) return;
    if (_cachedDepartments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No departments yet. Add one above.</td></tr>';
      return;
    }

    tbody.innerHTML = _cachedDepartments.map(d => `
      <tr>
        <td><strong>${escapeHtml(d.name)}</strong> ${d.code ? `<span class="badge" style="background:#e2e8f0;color:#334155;font-size:0.7rem;">${escapeHtml(d.code)}</span>` : ''}</td>
        <td>${d.employee_count || 0}</td>
        <td>${d.approver_1_name ? `<span style="color:#059669;font-weight:600;">${escapeHtml(d.approver_1_name)}</span>` : '<span class="text-muted">—</span>'}</td>
        <td>${d.approver_2_name ? `<span style="color:#2563eb;font-weight:600;">${escapeHtml(d.approver_2_name)}</span>` : '<span class="text-muted">—</span>'}</td>
        <td style="text-align:right;white-space:nowrap;">
          <button type="button" class="btn btn-sm btn-outline" onclick="editDepartmentRow(${d.id})" style="padding:2px 7px;font-size:0.74rem;">✏️ Edit</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="deleteDepartmentRow(${d.id}, '${escapeHtml(d.name).replace(/'/g, "\\'")}')" style="padding:2px 7px;font-size:0.74rem;color:#dc2626;">🗑️</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-3">Error: ${escapeHtml(err.message)}</td></tr>`;
  }
}

async function loadEmployeesForDepartmentAssign() {
  try {
    const res = await fetch('/api/employees', { headers: _getDeptAuthHeaders() });
    const data = await res.json();
    _cachedDeptEmployees = Array.isArray(data) ? data : (data.employees || []);

    renderDeptApproverChecklist(1);
    renderDeptApproverChecklist(2);
    renderAssignDeptEmployeesList();
  } catch (err) {
    console.warn('[DEPT] Failed loading employees:', err.message);
  }
}

function renderAssignDeptEmployeesList() {
  const container = document.getElementById('assignDeptEmployeesList');
  if (!container) return;
  const q = String(document.getElementById('assignDeptEmpSearch')?.value || '').trim().toLowerCase();
  const filtered = _cachedDeptEmployees.filter(e => {
    if (!q) return true;
    return String(e.name || '').toLowerCase().includes(q) ||
           String(e.user_id || '').toLowerCase().includes(q) ||
           String(e.department || '').toLowerCase().includes(q);
  });
  if (filtered.length === 0) {
    container.innerHTML = '<div class="text-muted" style="font-size:0.8rem;">No matching employees.</div>';
    return;
  }
  container.innerHTML = filtered.map(e => {
    const uid = escapeHtml(e.user_id || e.userId);
    return `
      <label style="display:flex;align-items:center;gap:6px;padding:4px 6px;border:1px solid #f1f5f9;border-radius:6px;cursor:pointer;font-size:0.78rem;">
        <input type="checkbox" class="assign-dept-emp-cb" value="${uid}">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>${escapeHtml(e.name || uid)}</strong> <span style="color:#64748b;">(${escapeHtml(e.department || 'General')})</span></span>
      </label>
    `;
  }).join('');
}

function editDepartmentRow(id) {
  const dept = _cachedDepartments.find(d => Number(d.id) === Number(id));
  if (!dept) return;
  document.getElementById('deptEditId').value = dept.id;
  document.getElementById('deptNameInput').value = dept.name || '';
  document.getElementById('deptCodeInput').value = dept.code || '';
  _selectedApprover1Ids = new Set(_parseApproverIdList(dept.approver_1_ids || dept.approver_1_id));
  _selectedApprover2Ids = new Set(_parseApproverIdList(dept.approver_2_ids || dept.approver_2_id));
  renderDeptApproverChecklist(1);
  renderDeptApproverChecklist(2);
  document.getElementById('deptFormTitle').textContent = `✏️ Edit Department: ${dept.name}`;
}

async function saveDepartmentForm() {
  const id = document.getElementById('deptEditId')?.value || null;
  const name = String(document.getElementById('deptNameInput')?.value || '').trim();
  const code = String(document.getElementById('deptCodeInput')?.value || '').trim();
  if (!name) {
    alert('Please enter a Department Name.');
    return;
  }
  const empNameMap = new Map(
    (_cachedDeptEmployees || []).map((e) => [String(e.user_id || e.userId), String(e.name || `Employee #${e.user_id}`).trim()])
  );
  const approver1Ids = Array.from(_selectedApprover1Ids);
  const approver1Names = approver1Ids.map((uid) => empNameMap.get(uid) || `Employee #${uid}`);
  const approver2Ids = Array.from(_selectedApprover2Ids);
  const approver2Names = approver2Ids.map((uid) => empNameMap.get(uid) || `Employee #${uid}`);

  try {
    const res = await fetch('/api/departments', {
      method: 'POST',
      headers: _getDeptAuthHeaders(),
      body: JSON.stringify({
        id,
        name,
        code,
        approver1Ids,
        approver1Names,
        approver1Id: approver1Ids.join(',') || null,
        approver1Name: approver1Names.join(', ') || null,
        approver2Ids,
        approver2Names,
        approver2Id: approver2Ids.join(',') || null,
        approver2Name: approver2Names.join(', ') || null,
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to save department');
    resetDepartmentForm();
    await loadDepartmentsList();
    if (typeof loadDepartmentsDirectoryView === 'function') loadDepartmentsDirectoryView();
    if (window.RBAC && window.RBAC.refreshApproverContext) window.RBAC.refreshApproverContext();
  } catch (err) {
    alert('Error saving department: ' + err.message);
  }
}

async function deleteDepartmentRow(id, name) {
  if (!confirm(`Delete department "${name}"? Employees in this department will be moved to "General".`)) return;
  try {
    const res = await fetch(`/api/departments/${id}`, {
      method: 'DELETE',
      headers: _getDeptAuthHeaders()
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to delete department');
    await Promise.all([loadDepartmentsList(), loadEmployeesForDepartmentAssign()]);
    if (typeof loadDepartmentsDirectoryView === 'function') loadDepartmentsDirectoryView();
  } catch (err) {
    alert('Error deleting department: ' + err.message);
  }
}

async function assignSelectedEmployeesToDepartment() {
  const departmentName = String(document.getElementById('assignDeptTargetSelect')?.value || '').trim();
  if (!departmentName) {
    alert('Please select a Target Department first.');
    return;
  }
  const checked = Array.from(document.querySelectorAll('.assign-dept-emp-cb:checked')).map(cb => cb.value);
  if (checked.length === 0) {
    alert('Please select at least one employee.');
    return;
  }
  try {
    const res = await fetch('/api/departments/assign-employees', {
      method: 'POST',
      headers: _getDeptAuthHeaders(),
      body: JSON.stringify({ departmentName, userIds: checked })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to assign employees');
    alert(`Assigned ${data.updatedCount} employee(s) to "${departmentName}".`);
    await Promise.all([loadDepartmentsList(), loadEmployeesForDepartmentAssign()]);
    if (typeof loadDepartmentsDirectoryView === 'function') loadDepartmentsDirectoryView();
  } catch (err) {
    alert('Error assigning employees: ' + err.message);
  }
}

// First-Class Departments, Members & 2-Stage Approvers Directory View
let _deptDirExpandAll = true;
const _deptCollapsedSet = new Set();
let _quickAssignFilter = 'not_in_target';
const _quickAssignSelectedIds = new Set();

function toggleQuickAssignPanel(forceState) {
  const panel = document.getElementById('deptQuickAssignPanel');
  if (!panel) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : panel.style.display === 'none';
  panel.style.display = shouldOpen ? 'block' : 'none';
  if (shouldOpen) {
    renderQuickAssignEmployeesList();
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function openQuickAssignForDept(deptName) {
  const targetSel = document.getElementById('quickAssignTargetDept');
  if (targetSel && deptName) {
    targetSel.value = deptName;
  }
  _quickAssignSelectedIds.clear();
  toggleQuickAssignPanel(true);
}

function setQuickAssignFilter(mode) {
  _quickAssignFilter = mode || 'not_in_target';
  document.querySelectorAll('.quick-assign-filter-btn').forEach(btn => {
    const active = btn.dataset.qaFilter === _quickAssignFilter;
    btn.classList.toggle('btn-primary', active);
    btn.classList.toggle('btn-outline', !active);
  });
  renderQuickAssignEmployeesList();
}

function _updateQuickAssignSelectedCounter() {
  const el = document.getElementById('quickAssignSelectedCount');
  if (el) el.textContent = `${_quickAssignSelectedIds.size} selected`;
}

function renderQuickAssignEmployeesList() {
  const container = document.getElementById('quickAssignEmpList');
  if (!container) return;

  const targetDept = String(document.getElementById('quickAssignTargetDept')?.value || '').trim();
  const targetLower = targetDept.toLowerCase();
  const q = String(document.getElementById('quickAssignEmpSearch')?.value || '').trim().toLowerCase();

  let list = Array.isArray(_cachedDeptEmployees) ? [..._cachedDeptEmployees] : [];
  list = list.filter(e => {
    const curDept = String(e.department || 'General').trim();
    const curLower = curDept.toLowerCase();
    if (_quickAssignFilter === 'unassigned') {
      if (curLower !== '' && curLower !== 'general' && curLower !== 'unassigned') return false;
    } else if (_quickAssignFilter === 'not_in_target' && targetLower) {
      if (curLower === targetLower) return false;
    }
    if (q) {
      const hay = `${e.name || ''} ${e.user_id || ''} ${curDept} ${e.role || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));

  if (list.length === 0) {
    container.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 18px; color: #64748b; font-size: 0.82rem;">No matching employees found for this filter.</div>`;
    _updateQuickAssignSelectedCounter();
    return;
  }

  container.innerHTML = list.map(e => {
    const uid = String(e.user_id || '').trim();
    const checked = _quickAssignSelectedIds.has(uid);
    const curDept = String(e.department || 'General').trim() || 'General';
    const isSameAsTarget = targetLower && curDept.toLowerCase() === targetLower;
    return `
      <label style="display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; background: ${checked ? '#ccfbf1' : '#ffffff'}; border: 1px solid ${checked ? '#0f766e' : '#e2e8f0'}; cursor: pointer; transition: all 0.12s ease;">
        <input type="checkbox" class="qa-emp-cb" value="${escapeHtml(uid)}" ${checked ? 'checked' : ''} onchange="onQuickAssignCheckboxChange(this)" style="width: 15px; height: 15px; accent-color: #0f766e; flex-shrink: 0;">
        <div style="min-width: 0; flex: 1;">
          <div style="font-size: 0.8rem; font-weight: 700; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(e.name || 'Employee #' + uid)}</div>
          <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 2px;">
            <span style="font-size: 0.68rem; color: #64748b; font-family: monospace;">#${escapeHtml(uid)}</span>
            <span class="badge" style="background: ${isSameAsTarget ? '#dcfce7' : '#f1f5f9'}; color: ${isSameAsTarget ? '#15803d' : '#475569'}; font-size: 0.65rem; padding: 1px 6px;">${escapeHtml(curDept)}</span>
          </div>
        </div>
      </label>
    `;
  }).join('');

  _updateQuickAssignSelectedCounter();
}

function onQuickAssignCheckboxChange(cb) {
  if (!cb) return;
  const uid = String(cb.value || '').trim();
  if (!uid) return;
  if (cb.checked) _quickAssignSelectedIds.add(uid);
  else _quickAssignSelectedIds.delete(uid);
  const lbl = cb.closest('label');
  if (lbl) {
    lbl.style.background = cb.checked ? '#ccfbf1' : '#ffffff';
    lbl.style.borderColor = cb.checked ? '#0f766e' : '#e2e8f0';
  }
  _updateQuickAssignSelectedCounter();
}

function toggleSelectAllQuickAssign(selectAll) {
  document.querySelectorAll('.qa-emp-cb').forEach(cb => {
    cb.checked = Boolean(selectAll);
    onQuickAssignCheckboxChange(cb);
  });
}

async function submitQuickAssignMembers() {
  const targetDept = String(document.getElementById('quickAssignTargetDept')?.value || '').trim();
  if (!targetDept) {
    if (typeof showToast === 'function') showToast('Please select a Target Department first.', 'warning');
    else alert('Please select a Target Department first.');
    return;
  }
  const userIds = Array.from(_quickAssignSelectedIds);
  if (userIds.length === 0) {
    if (typeof showToast === 'function') showToast('Please select at least one employee to assign.', 'warning');
    else alert('Please select at least one employee to assign.');
    return;
  }

  const btn = document.getElementById('btnSubmitQuickAssign');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Assigning...';
  }
  try {
    const res = await fetch('/api/departments/assign-employees', {
      method: 'POST',
      headers: _getDeptAuthHeaders(),
      body: JSON.stringify({ departmentName: targetDept, userIds })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to assign employees');
    _quickAssignSelectedIds.clear();
    if (typeof showToast === 'function') {
      showToast(`Assigned ${data.updatedCount ?? userIds.length} member(s) to "${targetDept}".`, 'success');
    }
    await loadDepartmentsDirectoryView();
  } catch (err) {
    if (typeof showToast === 'function') showToast('Error assigning members: ' + err.message, 'error');
    else alert('Error assigning members: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '✅ Assign Selected Members';
    }
  }
}

async function reassignMemberToDepartment(userId, newDeptName, memberName, selectEl) {
  const targetDept = String(newDeptName || '').trim();
  if (!userId || !targetDept) return;
  if (selectEl) selectEl.disabled = true;
  try {
    const res = await fetch('/api/departments/assign-employees', {
      method: 'POST',
      headers: _getDeptAuthHeaders(),
      body: JSON.stringify({ departmentName: targetDept, userIds: [String(userId)] })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to re-assign member');
    if (typeof showToast === 'function') {
      showToast(`Moved ${memberName || 'Employee #' + userId} to "${targetDept}".`, 'success');
    }
    await loadDepartmentsDirectoryView();
  } catch (err) {
    if (typeof showToast === 'function') showToast('Re-assign failed: ' + err.message, 'error');
    else alert('Re-assign failed: ' + err.message);
    if (selectEl) selectEl.disabled = false;
  }
}

function toggleExpandAllDeptCards() {
  _deptDirExpandAll = !_deptDirExpandAll;
  _deptCollapsedSet.clear();
  if (!_deptDirExpandAll) {
    (cachedDepartmentsDirectory || []).forEach(d => _deptCollapsedSet.add(String(d.id || d.name)));
  }
  const btn = document.getElementById('btnToggleExpandAllDepts');
  if (btn) btn.textContent = _deptDirExpandAll ? '📂 Collapse All' : '📂 Expand All';
  renderDepartmentsDirectoryGrid();
}

function toggleSingleDeptMembers(deptKey) {
  const key = String(deptKey);
  if (_deptCollapsedSet.has(key)) _deptCollapsedSet.delete(key);
  else _deptCollapsedSet.add(key);
  renderDepartmentsDirectoryGrid();
}

async function loadDepartmentsDirectoryView() {
  const grid = document.getElementById('departmentsDirectoryGrid');
  if (!grid) return;
  grid.innerHTML = `<div class="card" style="padding: 28px; text-align: center; color: #64748b; grid-column: 1 / -1;">Loading departments, members &amp; 2-stage approvers...</div>`;
  try {
    const [deptRes, empRes] = await Promise.all([
      fetch('/api/departments?includeMembers=true', { headers: _getDeptAuthHeaders() }),
      fetch('/api/employees', { headers: _getDeptAuthHeaders() }).catch(() => null)
    ]);
    const data = await deptRes.json();
    cachedDepartmentsDirectory = (data && data.success && Array.isArray(data.departments)) ? data.departments : [];

    if (empRes && empRes.ok) {
      const empData = await empRes.json();
      _cachedDeptEmployees = Array.isArray(empData) ? empData : (empData.employees || []);
    }

    // Populate KPI Stats
    const statDepts = document.getElementById('deptDirStatDepts');
    const statStaff = document.getElementById('deptDirStatStaff');
    const statGen = document.getElementById('deptDirStatGeneral');
    const totalMembers = cachedDepartmentsDirectory.reduce((acc, d) => acc + (Array.isArray(d.members) ? d.members.length : 0), 0);
    const generalDept = cachedDepartmentsDirectory.find(d => String(d.name || '').trim().toLowerCase() === 'general');
    if (statDepts) statDepts.textContent = String(cachedDepartmentsDirectory.length);
    if (statStaff) statStaff.textContent = String(Math.max(totalMembers, (_cachedDeptEmployees || []).length));
    if (statGen) statGen.textContent = String(generalDept && Array.isArray(generalDept.members) ? generalDept.members.length : 0);

    // Populate Department Filter Dropdown & Quick Assign Target Dropdown
    const filterSel = document.getElementById('deptDirectoryFilterSelect');
    if (filterSel) {
      const prevFilter = filterSel.value || 'ALL';
      filterSel.innerHTML = [
        `<option value="ALL">All Departments (${cachedDepartmentsDirectory.length})</option>`,
        ...cachedDepartmentsDirectory.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${(d.members || []).length})</option>`)
      ].join('');
      if (prevFilter === 'ALL' || cachedDepartmentsDirectory.some(d => d.name === prevFilter)) {
        filterSel.value = prevFilter;
      }
    }

    const qaSel = document.getElementById('quickAssignTargetDept');
    if (qaSel) {
      const prevQa = qaSel.value || '';
      qaSel.innerHTML = [
        `<option value="">-- Select Target Department --</option>`,
        ...cachedDepartmentsDirectory.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${(d.members || []).length} members)</option>`)
      ].join('');
      if (prevQa && cachedDepartmentsDirectory.some(d => d.name === prevQa)) {
        qaSel.value = prevQa;
      }
    }

    renderDepartmentsDirectoryGrid();
    const qaPanel = document.getElementById('deptQuickAssignPanel');
    if (qaPanel && qaPanel.style.display !== 'none') {
      renderQuickAssignEmployeesList();
    }
  } catch (err) {
    grid.innerHTML = `<div class="card" style="padding: 24px; text-align: center; color: #dc2626; grid-column: 1 / -1;">Failed to load departments: ${escapeHtml(err.message)}</div>`;
  }
}

function renderDepartmentsDirectoryGrid() {
  const grid = document.getElementById('departmentsDirectoryGrid');
  if (!grid) return;

  const q = String(document.getElementById('deptDirectorySearchInput')?.value || '').trim().toLowerCase();
  const filterDept = String(document.getElementById('deptDirectoryFilterSelect')?.value || 'ALL');
  const ctx = _resolveLeaveViewerContext();
  const canManageDepts = window.RBAC ? window.RBAC.canManage('departments') : ctx.isSystemAdmin;

  const allDeptNames = (cachedDepartmentsDirectory || []).map(d => d.name).filter(Boolean);

  let depts = [...(cachedDepartmentsDirectory || [])];
  // Pin logged-in user's own department first
  depts.sort((a, b) => {
    const aMine = String(a.name || '').toLowerCase() === ctx.myDept.toLowerCase() ? -1 : 0;
    const bMine = String(b.name || '').toLowerCase() === ctx.myDept.toLowerCase() ? -1 : 0;
    if (aMine !== bMine) return aMine - bMine;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  if (filterDept && filterDept !== 'ALL') {
    depts = depts.filter(d => String(d.name || '').toLowerCase() === filterDept.toLowerCase());
  }

  if (q) {
    depts = depts.filter(d => {
      const inDept = String(d.name || '').toLowerCase().includes(q) ||
                     String(d.code || '').toLowerCase().includes(q) ||
                     String(d.approver_1_name || '').toLowerCase().includes(q) ||
                     String(d.approver_2_name || '').toLowerCase().includes(q);
      const inMembers = (d.members || []).some(m =>
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.user_id || '').toLowerCase().includes(q)
      );
      return inDept || inMembers;
    });
  }

  if (depts.length === 0) {
    grid.innerHTML = `<div class="card" style="padding: 32px; text-align: center; color: #64748b; grid-column: 1 / -1;">No matching departments found.</div>`;
    return;
  }

  grid.innerHTML = depts.map(d => {
    const deptKey = String(d.id || d.name);
    const isCollapsed = _deptCollapsedSet.has(deptKey);
    const isMyDept = String(d.name || '').toLowerCase() === ctx.myDept.toLowerCase();
    const accent = d.color || '#4f46e5';
    const members = Array.isArray(d.members) ? d.members : [];
    const a1IdSet = new Set(_parseApproverIdList(d.approver_1_ids || d.approver_1_id));
    const a2IdSet = new Set(_parseApproverIdList(d.approver_2_ids || d.approver_2_id));
    const a1NamesArr = Array.isArray(d.approver_1_names) && d.approver_1_names.length
      ? d.approver_1_names
      : String(d.approver_1_name || '').split(',').map(s => s.trim()).filter(Boolean);
    const a2NamesArr = Array.isArray(d.approver_2_names) && d.approver_2_names.length
      ? d.approver_2_names
      : String(d.approver_2_name || '').split(',').map(s => s.trim()).filter(Boolean);

    const otherDepts = allDeptNames.filter(nm => String(nm).toLowerCase() !== String(d.name || '').toLowerCase());

    const membersHtml = members.length === 0
      ? `<div style="font-size: 0.78rem; color: #94a3b8; font-style: italic; padding: 8px 4px;">No members assigned to this department yet.</div>`
      : members.map(m => {
          const initials = String(m.name || 'U').trim().slice(0, 2).toUpperCase();
          const isA1 = a1IdSet.has(String(m.user_id));
          const isA2 = a2IdSet.has(String(m.user_id));
          const safeMemberName = escapeHtml(m.name || 'Employee #' + m.user_id);
          const reassignHtml = (canManageDepts && otherDepts.length > 0)
            ? `<select class="form-control form-control-sm" title="Re-assign ${safeMemberName} to another department" style="width: 130px; font-size: 0.7rem; padding: 2px 6px; height: 26px; background: #ffffff; color: #334155;" onchange="if(this.value) reassignMemberToDepartment('${escapeHtml(String(m.user_id))}', this.value, '${safeMemberName.replace(/'/g, "\\'")}', this)">
                <option value="">⇄ Move to...</option>
                ${otherDepts.map(nm => `<option value="${escapeHtml(nm)}">${escapeHtml(nm)}</option>`).join('')}
              </select>`
            : '';
          return `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 9px; border-radius: 7px; background: #f8fafc; border: 1px solid #e2e8f0;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1;">
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #e2e8f0; color: #334155; font-size: 0.68rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">${escapeHtml(initials)}</div>
                <div style="min-width: 0; flex: 1;">
                  <div style="font-size: 0.8rem; font-weight: 600; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${safeMemberName}</div>
                  <div style="font-size: 0.68rem; color: #64748b;">#${escapeHtml(String(m.user_id))} ${m.role ? '• ' + escapeHtml(m.role) : ''}</div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                ${isA1 ? `<span class="badge" style="background: #dcfce7; color: #15803d; font-size: 0.65rem;">S1</span>` : ''}
                ${isA2 ? `<span class="badge" style="background: #dbeafe; color: #1d4ed8; font-size: 0.65rem;">S2</span>` : ''}
                ${reassignHtml}
              </div>
            </div>
          `;
        }).join('');

    const renderApproverPills = (namesArr, idsArr, badgeBg, badgeColor, emptyLabel) => {
      if (!namesArr || namesArr.length === 0) {
        return `<div style="font-size: 0.78rem; font-weight: 600; color: #94a3b8; margin-top: 4px;">${escapeHtml(emptyLabel)}</div>`;
      }
      return `<div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px;">` +
        namesArr.map((nm, idx) => {
          const uid = idsArr[idx] ? ` (#${idsArr[idx]})` : '';
          return `<span class="badge" style="background: ${badgeBg}; color: ${badgeColor}; font-size: 0.72rem; font-weight: 700; padding: 3px 7px; border-radius: 5px;">${escapeHtml(nm)}${escapeHtml(uid)}</span>`;
        }).join('') +
        `</div>`;
    };

    return `
      <div class="card" style="border: 1px solid ${isMyDept ? '#818cf8' : '#e2e8f0'}; border-top: 4px solid ${escapeHtml(accent)}; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 2px 8px rgba(15,23,42,0.04);">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;">
          <div>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <h4 style="margin: 0; font-size: 1rem; font-weight: 800; color: #0f172a;">${escapeHtml(d.name)}</h4>
              ${d.code ? `<span class="badge" style="background: #f1f5f9; color: #475569; font-family: monospace; font-size: 0.7rem;">${escapeHtml(d.code)}</span>` : ''}
              ${isMyDept ? `<span class="badge" style="background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; font-size: 0.68rem; font-weight: 700;">⭐ My Department</span>` : ''}
            </div>
            <div style="font-size: 0.76rem; color: #64748b; margin-top: 2px;">${members.length} Department Member${members.length === 1 ? '' : 's'}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 5px; flex-shrink: 0;">
            ${canManageDepts ? `
              <button type="button" class="btn btn-sm btn-outline" onclick="openQuickAssignForDept('${escapeHtml(d.name).replace(/'/g, "\\'")}')" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 700; color: #0f766e; border-color: #99f6e4; background: #f0fdfa;" title="Assign members into ${escapeHtml(d.name)}">
                + Assign
              </button>
              <button type="button" class="btn btn-sm btn-outline" onclick="openManageDepartmentsForDept(${d.id})" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 600;">
                ✏️ Edit
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 2-Stage Leave Approvers Chain -->
        <div style="background: linear-gradient(135deg, #f8fafc, #f1f5f9); border: 1px solid #e2e8f0; border-radius: 9px; padding: 10px;">
          <div style="font-size: 0.7rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 7px;">
            🛡️ 2-Stage Leave Approval Persons
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="background: #fff; border: 1px solid ${a1IdSet.size ? '#a7f3d0' : '#e2e8f0'}; border-radius: 7px; padding: 7px 9px;">
              <div style="font-size: 0.68rem; font-weight: 700; color: #059669;">1️⃣ STAGE 1 APPROVER${a1IdSet.size > 1 ? 'S (' + a1IdSet.size + ')' : ''}</div>
              ${renderApproverPills(a1NamesArr, Array.from(a1IdSet), '#dcfce7', '#15803d', 'Not Assigned (Admin/Manager Fallback)')}
            </div>
            <div style="background: #fff; border: 1px solid ${a2IdSet.size ? '#93c5fd' : '#e2e8f0'}; border-radius: 7px; padding: 7px 9px;">
              <div style="font-size: 0.68rem; font-weight: 700; color: #2563eb;">2️⃣ STAGE 2 CONFIRMER${a2IdSet.size > 1 ? 'S (' + a2IdSet.size + ')' : ''}</div>
              ${renderApproverPills(a2NamesArr, Array.from(a2IdSet), '#dbeafe', '#1d4ed8', 'Not Assigned (Single-Stage)')}
            </div>
          </div>
        </div>

        <!-- Department Members Roster (Full View + Inline Re-Assign) -->
        <div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <div style="font-size: 0.75rem; font-weight: 700; color: #334155;">👥 All Department Members (${members.length})</div>
            <button type="button" class="btn btn-sm btn-outline" onclick="toggleSingleDeptMembers('${escapeHtml(deptKey).replace(/'/g, "\\'")}')" style="padding: 1px 7px; font-size: 0.68rem;">
              ${isCollapsed ? '▼ Show Members' : '▲ Hide'}
            </button>
          </div>
          ${isCollapsed ? '' : `
            <div style="display: flex; flex-direction: column; gap: 5px;">
              ${membersHtml}
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');
}

async function openManageDepartmentsForDept(deptId) {
  await openManageDepartmentsModal();
  setTimeout(() => editDepartmentRow(deptId), 150);
}

// Open Full 2-Stage Approval Process Timeline Detail Modal
function openLeaveProcessDetailModal(requestId) {
  const modal = document.getElementById('leaveProcessDetailModal');
  const body = document.getElementById('leaveProcessDetailBody');
  if (!modal || !body) return;

  const r = (leaveRequestsCache || []).find(item => Number(item.id) === Number(requestId));
  if (!r) return;

  const st = String(r.status || 'PENDING').toUpperCase();
  const s1Assigned = r.dept_approver_1_name || 'Department Stage 1 Approver';
  const s2Assigned = r.dept_approver_2_name || (r.dept_approver_2_id ? `Employee #${r.dept_approver_2_id}` : 'Single-Stage / System Admin');
  const a1IdsList = _parseApproverIdList(r.dept_approver_1_id);
  const applicantCleanId = String(r.user_id || '').replace(/^emp_/, '').trim();
  const s1Bypassed = Boolean(r.stage1_bypassed || r.stage1Bypassed)
    || (st === 'AWAITING_CONFIRMATION' && !r.approved_by)
    || (Boolean(applicantCleanId) && a1IdsList.includes(applicantCleanId));
  const hasStage2 = Boolean(r.dept_approver_2_id || r.confirmed_by || st === 'AWAITING_CONFIRMATION' || s1Bypassed);

  const s1Complete = !s1Bypassed && (Boolean(r.approved_by) || st === 'AWAITING_CONFIRMATION' || st === 'APPROVED');
  const s1Rejected = !s1Bypassed && st === 'REJECTED' && !r.approved_by;
  const s2Complete = st === 'APPROVED';
  const s2Rejected = st === 'REJECTED' && (Boolean(r.approved_by) || s1Bypassed);

  body.innerHTML = `
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
        <div>
          <div style="font-weight: 800; font-size: 0.98rem; color: #0f172a;">${escapeHtml(r.employee_name || 'Employee #' + r.user_id)}</div>
          <div style="font-size: 0.78rem; color: #64748b;">🏢 Department: <strong>${escapeHtml(r.employee_department || 'General')}</strong> • Request #${r.id}</div>
        </div>
        <span class="badge" style="background: #e0e7ff; color: #3730a3; font-weight: 700; padding: 4px 10px; border-radius: 6px;">
          ${escapeHtml(r.leave_type_name || r.leave_type_code || 'Leave')} • ${r.days_requested}d
        </span>
      </div>
      <div style="font-size: 0.82rem; color: #334155; margin-top: 8px;">
        📅 <strong>${escapeHtml(r.start_date)}</strong> to <strong>${escapeHtml(r.end_date)}</strong> (${escapeHtml(r.day_type || 'FULL_DAY')})
      </div>
      ${r.reason ? `<div style="font-size: 0.8rem; color: #475569; margin-top: 6px; font-style: italic;">"${escapeHtml(r.reason)}"</div>` : ''}
    </div>

    <div style="display: flex; flex-direction: column; gap: 12px;">
      <!-- Step 0: Submitted -->
      <div style="display: flex; gap: 12px; align-items: flex-start;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: #dcfce7; color: #15803d; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;">✓</div>
        <div style="flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px;">
          <div style="font-weight: 700; font-size: 0.84rem; color: #0f172a;">Request Submitted</div>
          <div style="font-size: 0.75rem; color: #64748b;">Submitted by ${escapeHtml(r.employee_name || 'Employee #' + r.user_id)} ${r.created_at ? 'on ' + escapeHtml(r.created_at) : ''}</div>
        </div>
      </div>

      <!-- Step 1: Stage 1 Approval -->
      <div style="display: flex; gap: 12px; align-items: flex-start;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: ${s1Bypassed ? '#e2e8f0' : s1Complete ? '#dcfce7' : s1Rejected ? '#fee2e2' : '#fef3c7'}; color: ${s1Bypassed ? '#475569' : s1Complete ? '#15803d' : s1Rejected ? '#b91c1c' : '#b45309'}; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;">
          ${s1Bypassed ? '⏭' : s1Complete ? '✓' : s1Rejected ? '✕' : '1'}
        </div>
        <div style="flex: 1; background: #fff; border: 1px solid ${s1Bypassed ? '#cbd5e1' : s1Complete ? '#86efac' : s1Rejected ? '#fca5a5' : '#fde68a'}; border-radius: 8px; padding: 10px 12px;">
          <div style="font-weight: 700; font-size: 0.84rem; color: #0f172a;">Stage 1: Department Approval</div>
          <div style="font-size: 0.77rem; color: #475569; margin-top: 2px;">
            Assigned Approver: <strong>${escapeHtml(s1Assigned)}</strong>
          </div>
          <div style="font-size: 0.76rem; color: ${s1Bypassed ? '#475569' : s1Complete ? '#047857' : s1Rejected ? '#b91c1c' : '#b45309'}; font-weight: 600; margin-top: 4px;">
            ${s1Bypassed
              ? '⏭️ Skipped — Applicant is a Stage 1 Approver (routed directly to Stage 2)'
              : s1Complete
              ? `✅ Approved by ${escapeHtml(r.approved_by || r.action_by || s1Assigned)} ${r.approved_at ? '(' + escapeHtml(r.approved_at) + ')' : ''}`
              : s1Rejected
              ? `❌ Rejected by ${escapeHtml(r.action_by || s1Assigned)}`
              : '⏳ Waiting for Stage 1 Approval'}
          </div>
          ${r.approval_remarks ? `<div style="font-size: 0.75rem; color: #475569; margin-top: 4px; background: #f8fafc; padding: 5px 8px; border-radius: 5px;">💬 "${escapeHtml(r.approval_remarks)}"</div>` : ''}
        </div>
      </div>

      <!-- Step 2: Stage 2 Confirmation -->
      ${hasStage2 ? `
      <div style="display: flex; gap: 12px; align-items: flex-start;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: ${s2Complete ? '#dcfce7' : s2Rejected ? '#fee2e2' : st === 'AWAITING_CONFIRMATION' ? '#dbeafe' : '#f1f5f9'}; color: ${s2Complete ? '#15803d' : s2Rejected ? '#b91c1c' : st === 'AWAITING_CONFIRMATION' ? '#1d4ed8' : '#64748b'}; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0;">
          ${s2Complete ? '✓' : s2Rejected ? '✕' : '2'}
        </div>
        <div style="flex: 1; background: #fff; border: 1px solid ${s2Complete ? '#86efac' : s2Rejected ? '#fca5a5' : st === 'AWAITING_CONFIRMATION' ? '#93c5fd' : '#e2e8f0'}; border-radius: 8px; padding: 10px 12px;">
          <div style="font-weight: 700; font-size: 0.84rem; color: #0f172a;">Stage 2: Final Confirmation &amp; Balance Deduction</div>
          <div style="font-size: 0.77rem; color: #475569; margin-top: 2px;">
            Assigned Confirmer: <strong>${escapeHtml(s2Assigned)}</strong>
          </div>
          <div style="font-size: 0.76rem; color: ${s2Complete ? '#047857' : s2Rejected ? '#b91c1c' : st === 'AWAITING_CONFIRMATION' ? '#1d4ed8' : '#64748b'}; font-weight: 600; margin-top: 4px;">
            ${s2Complete
              ? `✔️ Confirmed by ${escapeHtml(r.confirmed_by || r.action_by || s2Assigned)} ${r.confirmed_at ? '(' + escapeHtml(r.confirmed_at) + ')' : ''}`
              : s2Rejected
              ? `❌ Rejected at Stage 2 by ${escapeHtml(r.action_by || s2Assigned)}`
              : st === 'AWAITING_CONFIRMATION'
              ? '🔷 Ready — Waiting for Stage 2 Confirmation'
              : '⏸️ Pending Stage 1 completion'}
          </div>
          ${(r.confirmation_remarks || (s2Complete && r.action_remarks)) ? `<div style="font-size: 0.75rem; color: #475569; margin-top: 4px; background: #f8fafc; padding: 5px 8px; border-radius: 5px;">💬 "${escapeHtml(r.confirmation_remarks || r.action_remarks)}"</div>` : ''}
        </div>
      </div>` : ''}
    </div>
  `;

  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', 'true');
  }
}

const EMPLOYEE_STANDARD_ROLES = [
  'Staff',
  'Department Approver',
  'Manager',
  'Admin',
  'Supervisor',
  'Administrative Officer',
  'Development Officer',
  'Management Assistant',
  'Field Officer',
  'Accountant',
  'IT Officer',
  'Office Aide',
  'Driver',
  'Security Officer'
];

function _populateEmployeeDeptAndRoleDropdowns(selectedDept = 'General', selectedRole = 'Staff') {
  const deptEl = document.getElementById('modalDept');
  const roleEl = document.getElementById('modalRole');
  const cleanDept = String(selectedDept || 'General').trim() || 'General';
  const cleanRole = String(selectedRole || 'Staff').trim() || 'Staff';

  const renderDeptOptions = (extraDepts = []) => {
    if (!deptEl) return;
    const deptMap = new Map();
    deptMap.set('general', 'General');
    const addDept = (name) => {
      const n = String(name || '').trim();
      if (n && n !== '-') deptMap.set(n.toLowerCase(), n);
    };
    (typeof _cachedDepartments !== 'undefined' ? _cachedDepartments : []).forEach(d => addDept(d?.name));
    (typeof cachedDepartmentsDirectory !== 'undefined' ? cachedDepartmentsDirectory : []).forEach(d => addDept(d?.name));
    (state.employees || []).forEach(e => addDept(e?.department));
    extraDepts.forEach(d => addDept(d?.name || d));
    addDept(cleanDept);

    const sortedDepts = Array.from(deptMap.values()).sort((a, b) => {
      if (a.toLowerCase() === 'general') return -1;
      if (b.toLowerCase() === 'general') return 1;
      return a.localeCompare(b);
    });

    const curVal = deptEl.value && deptMap.has(deptEl.value.toLowerCase())
      ? deptMap.get(deptEl.value.toLowerCase())
      : (deptMap.get(cleanDept.toLowerCase()) || cleanDept);
    deptEl.innerHTML = sortedDepts
      .map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`)
      .join('');
    deptEl.value = deptMap.get(cleanDept.toLowerCase()) || curVal;
  };

  renderDeptOptions();

  // Refresh departments from backend in background if cache is empty
  if (deptEl && (!Array.isArray(cachedDepartmentsDirectory) || cachedDepartmentsDirectory.length === 0)) {
    fetch('/api/departments', { headers: typeof _getDeptAuthHeaders === 'function' ? _getDeptAuthHeaders() : {} })
      .then(r => r.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.departments)) {
          const activeChoice = deptEl.value || cleanDept;
          const deptMap = new Map();
          deptMap.set('general', 'General');
          data.departments.forEach(d => {
            const n = String(d?.name || '').trim();
            if (n) deptMap.set(n.toLowerCase(), n);
          });
          (state.employees || []).forEach(e => {
            const n = String(e?.department || '').trim();
            if (n && n !== '-') deptMap.set(n.toLowerCase(), n);
          });
          if (activeChoice) deptMap.set(activeChoice.toLowerCase(), activeChoice);
          const sorted = Array.from(deptMap.values()).sort((a, b) => {
            if (a.toLowerCase() === 'general') return -1;
            if (b.toLowerCase() === 'general') return 1;
            return a.localeCompare(b);
          });
          deptEl.innerHTML = sorted.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
          deptEl.value = deptMap.get(activeChoice.toLowerCase()) || activeChoice;
        }
      })
      .catch(() => {});
  }

  if (roleEl) {
    const roleMap = new Map();
    EMPLOYEE_STANDARD_ROLES.forEach(r => roleMap.set(r.toLowerCase(), r));
    (state.employees || []).forEach(e => {
      const r = String(e?.role || '').trim();
      if (r && r !== '-') {
        if (!roleMap.has(r.toLowerCase())) roleMap.set(r.toLowerCase(), r);
      }
    });
    if (cleanRole && !roleMap.has(cleanRole.toLowerCase())) {
      roleMap.set(cleanRole.toLowerCase(), cleanRole);
    }
    const rolesList = Array.from(roleMap.values());
    roleEl.innerHTML = rolesList
      .map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`)
      .join('');
    roleEl.value = roleMap.get(cleanRole.toLowerCase()) || cleanRole;
  }
}

window.openManageDepartmentsModal = openManageDepartmentsModal;
window.openManageDepartmentsForDept = openManageDepartmentsForDept;
window.loadDepartmentsDirectoryView = loadDepartmentsDirectoryView;
window.renderDepartmentsDirectoryGrid = renderDepartmentsDirectoryGrid;
window.toggleQuickAssignPanel = toggleQuickAssignPanel;
window.openQuickAssignForDept = openQuickAssignForDept;
window.setQuickAssignFilter = setQuickAssignFilter;
window.renderQuickAssignEmployeesList = renderQuickAssignEmployeesList;
window.onQuickAssignCheckboxChange = onQuickAssignCheckboxChange;
window.toggleSelectAllQuickAssign = toggleSelectAllQuickAssign;
window.submitQuickAssignMembers = submitQuickAssignMembers;
window.reassignMemberToDepartment = reassignMemberToDepartment;
window.toggleExpandAllDeptCards = toggleExpandAllDeptCards;
window.toggleSingleDeptMembers = toggleSingleDeptMembers;
window.openLeaveProcessDetailModal = openLeaveProcessDetailModal;
window.setLeaveRequestScope = setLeaveRequestScope;
window.switchLeaveSubtab = switchLeaveSubtab;
window.toggleDeptApproverCheckbox = toggleDeptApproverCheckbox;
window.filterDeptApproverChecklist = filterDeptApproverChecklist;
window.resetDepartmentForm = resetDepartmentForm;
window.saveDepartmentForm = saveDepartmentForm;
window.editDepartmentRow = editDepartmentRow;
window.deleteDepartmentRow = deleteDepartmentRow;
window.renderAssignDeptEmployeesList = renderAssignDeptEmployeesList;
window.assignSelectedEmployeesToDepartment = assignSelectedEmployeesToDepartment;

// Hook into app initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initLeaveManagementEvents();
    loadLeaveCategories();
    initSystemUpdatesUI();
  });
} else {
  initLeaveManagementEvents();
  loadLeaveCategories();
  initSystemUpdatesUI();
}
