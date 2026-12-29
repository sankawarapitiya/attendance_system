const express = require('express');
const os = require('os');
const path = require('path');
const fs = require('fs');
const aiLeaveModel = require('./aiLeaveModel');
const { 
  dbAll, 
  dbGet, 
  dbRun, 
  runDatabaseBackup,
  getSystemUserByIdentifier,
  getValidOrganizationIds,
  getSystemUserByUid,
  getSystemUsersByOrg,
  saveSystemUser,
  deleteSystemUser,
  getShiftsByOrg,
  getHolidaysByOrg,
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
  calculateYearlyLeaveBalances,
  calculateAttendanceLeavesForEmployee,
  calculateAllEmployeesAttendanceLeaves,
  getYearlyLeaveOverview,
  getOrganizationLeaveBalances,
  createLeaveRequest,
  getLeaveRequestById,
  getLeaveRequests,
  getLeaveRequestStats,
  updateLeaveRequestStatus,
  deleteLeaveRequest,
  getDepartments,
  getDepartmentByName,
  saveDepartment,
  deleteDepartment,
  assignDepartmentToEmployees,
  getApproverAssignmentsForUser,
  getCompensatoryEligibleDates,
  getAllTerminals,
  getTerminalById,
  getTerminalByIp,
  createTerminal,
  updateTerminal,
  deleteTerminal,
  getEmployeeGroups,
  getEmployeeGroupById,
  saveEmployeeGroup,
  deleteEmployeeGroup,
  assignGroupToEmployees,
  PARTITION_SETTING_KEYS,
  getPartitionSettingsMap,
  upsertPartitionSettings,
  getPartitionById,
  savePartition
} = require('./db');
const { 
  syncFromDevice, 
  cancelDeviceSync, 
  checkDeviceHealth, 
  checkTerminalHealth,
  checkAllTerminalsHealth,
  syncTerminal,
  syncAllTerminals,
  pushEmployeesToTerminal,
  clearTerminalLogs: purgeTerminalLogsHardware,
  getSyncStatus, 
  startAutoSync, 
  stopAutoSync,
  resolvePrimaryDeviceTarget
} = require('./syncService');
const { SpeedFaceClient } = require('./zktProtocol');
const { firebaseService } = require('./firebaseService');
const timeService = require('./timeService');
const { API_ENDPOINTS } = require('./endpointsData');
const config = require('./config');
const logger = require('./logger');
const { 
  generateExcelBuffer, 
  generateCsvString,
  generateEmployeeExcelBuffer,
  generateEmployeeCsvString,
  generateDailyExcelBuffer,
  generateDailyCsvString,
  generateWeeklyAllUsersExcelBuffer,
  generateWeeklyAllUsersCsvString,
  generateMonthlyAllUsersExcelBuffer,
  generateMonthlyAllUsersCsvString,
  generateMonthlyBookExcelBuffer,
  generateMonthlyBookCsvString,
  generateMonthlyMatrixExcelBuffer,
  generateMonthlyMatrixCsvString,
  generateEmployeeTimesheetExcelBuffer,
  generateEmployeeTimesheetCsvString,
  generateDutyLeaveExcelBuffer,
  generateDutyLeaveCsvString
} = require('./exportService');
const { getConnectedAdmsDevices, queueDeviceCommand, queuePhotoUpload, queueUserUpdate } = require('./admsServer');
const { 
  getDayClassification, 
  evaluatePunchPunctuality, 
  buildMonthlyGraceAndLateMap,
  computeDailyAttendanceSummary
} = require('./shiftEngine');
const {
  generateDailyReport,
  generateWeeklyReport,
  generateMonthlyReport,
  generateMultiMonthReport,
  generateDutyLeaveReport,
  getUserCalculatedAttendance
} = require('./reportService');
const { parseHolidaysInput } = require('./holidayParser');
const { parseEmployeesInput } = require('./employeeParser');
const {
  SUPPORT_CONTACT_EMAIL,
  invalidateLicenseCache,
  generateLicense,
  verifyLicense,
  getStoredLicenseStatus,
  activateLicense
} = require('./licenseService');
const XLSX = require('xlsx');

const router = express.Router();

const {
  authenticateToken,
  optionalAuth,
  enforceTenantBoundary,
  requireRoles,
  requireModuleAccess,
  getOrgRbacPolicy,
  invalidateOrgRbacCache,
  requireSuperAdmin,
  requireTenantAdmin,
  requireManagerOrAbove
} = require('./middleware/rbac');
const {
  RBAC_MODULES,
  DEFAULT_RBAC_MATRIX,
  normalizeRbacPolicy,
  checkModulePermission,
} = require('./rbacPolicy');
const maintenanceService = require('./maintenanceService');
const { signToken, verifyToken } = require('./security/tokens');
const { hashPassword, verifyPassword, isHashed, isWeakPassword, generateTempPassword } = require('./security/passwords');
const loginLimiter = require('./security/loginLimiter');

// Apply RBAC session parser and Tenant Boundary Enforcer globally on API routes
router.use(optionalAuth);

// SECURITY: every API route requires a valid signed session token, except this explicit allow-list.
const PUBLIC_API_ROUTES = new Set([
  'POST /auth/login',
  'GET /health',
  'GET /status',
  'GET /partition/list',
  'GET /license/status',
  'GET /time/online',
  'POST /auth/sync-users-from-cloud', // used by the login screen before a session exists
]);
router.use((req, res, next) => {
  const cleanPath = String(req.path || '').replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS' || PUBLIC_API_ROUTES.has(`${String(req.method).toUpperCase()} ${cleanPath}`)) {
    return next();
  }
  if (req.user) return next();
  return res.status(401).json({
    success: false,
    error: 'Authentication required. Please sign in.',
    code: 'AUTH_REQUIRED',
  });
});

router.use(enforceTenantBoundary);

// SECURITY: privileged system routes need an elevated role (checked on the verified session, never on client headers).
function resolveRoleGuard(method, p) {
  const m = String(method || 'GET').toUpperCase();
  if (m === 'POST' && p === '/license/generate') return ['super_admin'];
  if (p === '/license/activate' || p === '/license/sync' || p === '/license/download') return ['admin'];
  if (p.startsWith('/system/') && p !== '/system/update-status') return ['admin'];
  if (m === 'POST' && ['/firebase/config', '/firebase/restore-from-cloud', '/firebase/reset-sync', '/firebase/pair-organization'].includes(p)) return ['admin'];
  if (m === 'POST' && (p === '/auth/sync-users' || p === '/auth/users')) return ['admin'];
  if (m === 'DELETE' && p.startsWith('/auth/users/')) return ['admin'];
  if (m === 'GET' && p === '/auth/users') return ['admin', 'manager'];
  if (m === 'POST' && (p === '/partition/create' || p === '/partition/switch')) return ['admin'];
  return null;
}
router.use((req, res, next) => {
  const cleanPath = String(req.path || '').replace(/\/+$/, '') || '/';
  const allowed = resolveRoleGuard(req.method, cleanPath);
  if (!allowed) return next();
  return requireRoles(allowed)(req, res, next);
});

/**
 * Centralized Module-by-Module RBAC Route Enforcer:
 * Maps mutating management API endpoints to their corresponding RBAC module key.
 */
function resolveRouteRbacRequirement(method, reqPath) {
  const m = String(method || 'GET').toUpperCase();
  const p = String(reqPath || '');

  // Public / auth / self-service / custom-guarded endpoints
  if (
    p.startsWith('/auth/') ||
    p.startsWith('/license/') ||
    p === '/health' ||
    p === '/status' ||
    p === '/partition/list' ||
    (m === 'GET' && p === '/rbac/policy') ||
    (m === 'POST' && p === '/leave/requests') || // Employee self-service leave submission
    (m === 'POST' && /^\/leave\/requests\/\d+\/action$/.test(p)) // Guarded by 2-stage approver check
  ) {
    return null;
  }

  // Only enforce 'manage' on mutating requests (POST, PUT, PATCH, DELETE)
  if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') {
    return null;
  }

  if (p.startsWith('/terminals') || p.startsWith('/device')) {
    return { moduleKey: 'devices', minLevel: 'manage' };
  }
  if (p === '/employees/assign-leave-category' || p.startsWith('/leave/categories') || p.startsWith('/leave/types') || p.startsWith('/leave/balances')) {
    return { moduleKey: 'leave_policies', minLevel: 'manage' };
  }
  if (p.startsWith('/employees')) {
    return { moduleKey: 'employees', minLevel: 'manage' };
  }
  if (p.startsWith('/departments')) {
    return { moduleKey: 'departments', minLevel: 'manage' };
  }
  if (m === 'DELETE' && p.startsWith('/leave/requests/')) {
    return { moduleKey: 'leave_requests', minLevel: 'manage', disallowPureStaffApproverDelete: true };
  }
  if (p.startsWith('/shifts') || p.startsWith('/holidays')) {
    return { moduleKey: 'shifts_holidays', minLevel: 'manage' };
  }
  if (p.startsWith('/settings') || p.startsWith('/system-users') || p === '/auth/users' || p.startsWith('/auth/users/') || p.startsWith('/users') || p.startsWith('/mobile-users') || p.startsWith('/maintenance') || p.startsWith('/rbac/policy')) {
    return { moduleKey: 'api_settings', minLevel: 'manage' };
  }
  return null;
}

router.use(async (req, res, next) => {
  const requirement = resolveRouteRbacRequirement(req.method, req.path);
  if (!requirement) return next();

  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Authentication required. Please sign in.', code: 'AUTH_REQUIRED' });
  }

  const role = String(req.user.role || '').toLowerCase();

  // Hard-delete of leave requests is restricted to non-staff roles (admin/manager) with leave_requests:manage
  if (requirement.disallowPureStaffApproverDelete && role === 'staff') {
    return res.status(403).json({
      success: false,
      error: 'RBAC Access Denied: Only Administrators or Managers with Leave Management permission can delete leave requests.',
    });
  }

  return requireModuleAccess(requirement.moduleKey, requirement.minLevel)(req, res, next);
});

// License Expiration Lock Gatekeeper: blocks application API calls when license is expired/invalid.
// Health checks, authentication, license status/activation/sync, and logged-in admins bypass the lock
// so administrators can always log in without a license to manage/sync/activate licenses.
const LICENSE_EXEMPT_EXACT = new Set([
  '/health',
  '/status',
  '/license/status',
  '/license/activate',
  '/license/sync',
  '/license/download',
  '/partition/list',
  '/partition/switch',
  '/auth/login',
  '/auth/logout',
  '/auth/me',
  '/auth/approver-context',
  '/rbac/policy',
  '/auth/check-session',
  '/auth/sync-users-from-cloud'
]);

async function enforceActiveLicense(req, res, next) {
  const cleanPath = String(req.path || '').replace(/\/+$/, '') || '/';
  if (LICENSE_EXEMPT_EXACT.has(cleanPath)) {
    return next();
  }
  // Allow authenticated admin / super_admin users to log in and use the system without an active license
  const userRole = String(req.user?.role || '').toLowerCase();
  if (userRole === 'admin' || userRole === 'super_admin') {
    return next();
  }

  try {
    const reqOrg = getRequestedOrgId(req);
    const lic = await getStoredLicenseStatus(reqOrg);
    if (!lic || !lic.valid) {
      return res.status(402).json({
        success: false,
        licenseExpired: true,
        code: 'LICENSE_EXPIRED',
        status: lic?.status || 'EXPIRED',
        error: lic?.error || `System license has expired. Please contact ${SUPPORT_CONTACT_EMAIL} to renew your license.`,
        contactEmail: lic?.contactEmail || SUPPORT_CONTACT_EMAIL,
        license: lic || { valid: false, status: 'EXPIRED', contactEmail: SUPPORT_CONTACT_EMAIL }
      });
    }
    return next();
  } catch (err) {
    return res.status(402).json({
      success: false,
      licenseExpired: true,
      code: 'LICENSE_EXPIRED',
      error: `License verification failed. Please contact ${SUPPORT_CONTACT_EMAIL}.`,
      contactEmail: SUPPORT_CONTACT_EMAIL
    });
  }
}

router.use(enforceActiveLicense);

function getLocalDateYmd(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getRequestedOrgId(req) {
  const raw = req.query?.orgId || req.body?.orgId || req.headers['x-organization-id'] || '';
  const clean = String(raw).trim().toUpperCase();
  return clean || null;
}

async function resolveActiveOrgId(req) {
  const reqOrg = getRequestedOrgId(req);
  if (reqOrg) return reqOrg;
  try {
    const row = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    if (row && row.value && row.value.trim()) {
      return row.value.trim().toUpperCase();
    }
  } catch (e) {}
  return 'DSOFFICE_LUNUGAMWEHERA';
}

function ipToLong(ip) {
  try {
    return ip.split('.').reduce((acc, octet) => ((acc << 8) + parseInt(octet, 10)) >>> 0, 0);
  } catch (e) {
    return 0;
  }
}

function isSameSubnet(ip1, ip2, netmask = '255.255.255.0') {
  try {
    const mask = ipToLong(netmask);
    return (ipToLong(ip1) & mask) === (ipToLong(ip2) & mask);
  } catch (e) {
    return false;
  }
}

// Helper to get local IPv4 network interfaces
function getLocalIps(deviceIp = '192.168.10.15') {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        const inSameSubnet = deviceIp ? isSameSubnet(net.address, deviceIp, net.netmask) : false;
        addresses.push({
          interface: name,
          name: name,
          ip: net.address,
          netmask: net.netmask,
          mac: net.mac,
          cidr: net.cidr,
          inSameSubnet
        });
      }
    }
  }
  return addresses;
}

// Health and status check
router.get(['/health', '/status'], async (req, res) => {
  try {
    const dbOk = await dbGet('SELECT 1 as ok');
    const recCount = await dbGet('SELECT COUNT(*) as c FROM attendance_records');
    const empCount = await dbGet('SELECT COUNT(*) as c FROM employees');
    res.json({
      status: 'ok',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: dbOk ? 'connected' : 'disconnected',
      records: recCount?.c || 0,
      employees: empCount?.c || 0,
      memory: process.memoryUsage()
    });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

// 1. Dashboard summary stats
router.get('/stats', async (req, res) => {
  try {
    const rawOrg = (req.user && req.user.role !== 'super_admin')
      ? req.user.orgId
      : (req.query.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req));
    const orgId = rawOrg ? String(rawOrg).trim().toUpperCase() : '';
    let totalRecordsRow, todayRecordsRow, totalEmployeesRow, latestPunch, dataCoverageRow;

    if (orgId && orgId !== 'ALL') {
      totalRecordsRow = await dbGet(`
        SELECT COUNT(*) as count 
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        WHERE UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?
      `, [orgId]);

      dataCoverageRow = await dbGet(`
        SELECT
          COUNT(*) as total_count,
          SUM(CASE WHEN a.cloud_synced_at IS NOT NULL THEN 1 ELSE 0 END) as synced_count,
          MIN(strftime('%Y-%m-%d', a.punch_time)) as first_date,
          MAX(strftime('%Y-%m-%d', a.punch_time)) as last_date,
          MAX(a.punch_time) as last_punch_time,
          COUNT(DISTINCT strftime('%Y-%m-%d', a.punch_time)) as total_days
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        WHERE UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?
      `, [orgId]);

      todayRecordsRow = await dbGet(`
        SELECT COUNT(*) as count, COUNT(DISTINCT a.user_id) as unique_users
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        WHERE strftime('%Y-%m-%d', a.punch_time) = strftime('%Y-%m-%d', 'now', 'localtime')
          AND UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?
      `, [orgId]);

      totalEmployeesRow = await dbGet(`SELECT COUNT(*) as count FROM employees WHERE UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [orgId]);

      latestPunch = await dbGet(`
        SELECT a.*, e.name as employee_name
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        WHERE UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?
        ORDER BY a.punch_time DESC LIMIT 1
      `, [orgId]);
    } else {
      totalRecordsRow = await dbGet(`SELECT COUNT(*) as count FROM attendance_records`);
      dataCoverageRow = await dbGet(`
        SELECT
          COUNT(*) as total_count,
          SUM(CASE WHEN cloud_synced_at IS NOT NULL THEN 1 ELSE 0 END) as synced_count,
          MIN(strftime('%Y-%m-%d', punch_time)) as first_date,
          MAX(strftime('%Y-%m-%d', punch_time)) as last_date,
          MAX(punch_time) as last_punch_time,
          COUNT(DISTINCT strftime('%Y-%m-%d', punch_time)) as total_days
        FROM attendance_records
      `);
      todayRecordsRow = await dbGet(`
        SELECT COUNT(*) as count, COUNT(DISTINCT user_id) as unique_users
        FROM attendance_records
        WHERE strftime('%Y-%m-%d', punch_time) = strftime('%Y-%m-%d', 'now', 'localtime')
      `);
      totalEmployeesRow = await dbGet(`SELECT COUNT(*) as count FROM employees`);
      latestPunch = await dbGet(`
        SELECT a.*, e.name as employee_name
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        ORDER BY a.punch_time DESC LIMIT 1
      `);
    }

    const totalRecs = totalRecordsRow ? totalRecordsRow.count : 0;
    const syncedRecs = (dataCoverageRow && dataCoverageRow.synced_count) ? Number(dataCoverageRow.synced_count) : 0;
    const pendingRecs = Math.max(0, totalRecs - syncedRecs);

    const syncStatus = getSyncStatus();
    const admsDevices = getConnectedAdmsDevices();
    const partTerminals = await getAllTerminals((orgId && orgId !== 'ALL') ? orgId : null).catch(() => []);
    const activeOnlineTerm = (partTerminals || []).find(t => t.is_enabled !== 0 && t.status === 'ONLINE');
    const primaryTerm = activeOnlineTerm || (partTerminals || []).find(t => t.is_enabled !== 0) || null;
    const isOnline = Boolean(activeOnlineTerm || syncStatus.deviceOnline || admsDevices.length > 0);

    res.json({
      success: true,
      stats: {
        totalRecords: totalRecs,
        syncedRecords: syncedRecs,
        pendingRecords: pendingRecs,
        dataFirstDate: dataCoverageRow?.first_date || null,
        dataLastDate: dataCoverageRow?.last_date || null,
        dataLastTime: dataCoverageRow?.last_punch_time || null,
        dataTotalDays: dataCoverageRow?.total_days || 0,
        todayRecords: todayRecordsRow ? todayRecordsRow.count : 0,
        todayUniqueUsers: todayRecordsRow ? todayRecordsRow.unique_users : 0,
        totalEmployees: totalEmployeesRow ? totalEmployeesRow.count : 0,
        latestPunch: latestPunch || null,
        syncStatus,
        deviceOnline: isOnline,
        deviceInfo: syncStatus.deviceInfo || (primaryTerm ? {
          ip: primaryTerm.ip,
          port: primaryTerm.port,
          model: primaryTerm.model,
          serialNumber: primaryTerm.serial_number,
          firmware: primaryTerm.firmware,
          userCounts: primaryTerm.user_count,
          logCounts: primaryTerm.log_count
        } : null),
        deviceIp: (primaryTerm && primaryTerm.ip) || (syncStatus.deviceInfo && syncStatus.deviceInfo.ip) || '192.168.10.15',
        admsConnected: admsDevices.length > 0,
        admsDevices,
        orgId: orgId || null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Helper to build SQL WHERE clause from query filters
function buildRecordsQuery(query) {
  const conditions = [];
  const queryParams = [];

  if (query.userId) {
    conditions.push(`a.user_id = ?`);
    queryParams.push(query.userId);
  }
  if (query.startDate) {
    conditions.push(`strftime('%Y-%m-%d', a.punch_time) >= ?`);
    queryParams.push(query.startDate);
  }
  if (query.endDate) {
    conditions.push(`strftime('%Y-%m-%d', a.punch_time) <= ?`);
    queryParams.push(query.endDate);
  }
  if (query.verifyMode !== undefined && query.verifyMode !== '') {
    conditions.push(`a.verify_mode = ?`);
    queryParams.push(parseInt(query.verifyMode, 10));
  }
  if (query.punchState !== undefined && query.punchState !== '') {
    conditions.push(`a.punch_state = ?`);
    queryParams.push(parseInt(query.punchState, 10));
  }
  if (query.search) {
    conditions.push(`(a.user_id LIKE ? OR e.name LIKE ? OR e.department LIKE ? OR e.employee_service_id LIKE ? OR e.nic LIKE ? OR e.phone LIKE ?)`);
    const term = `%${query.search}%`;
    queryParams.push(term, term, term, term, term, term);
  }
  if (query.orgId && query.orgId !== 'ALL' && query.orgId !== 'all') {
    conditions.push(`(UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?)`);
    queryParams.push(String(query.orgId).trim().toUpperCase());
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereSql, queryParams };
}

// 2. Fetch attendance records with pagination & filters
router.get('/records', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    const rawOrg = (req.user && req.user.role !== 'super_admin')
      ? req.user.orgId
      : (req.query.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req));
    const orgId = rawOrg ? String(rawOrg).trim().toUpperCase() : '';
    const queryParamsObj = { ...req.query, orgId };

    const { whereSql, queryParams } = buildRecordsQuery(queryParamsObj);

    const countSql = `
      SELECT COUNT(*) as total
      FROM attendance_records a
      LEFT JOIN employees e ON a.user_id = e.user_id
        AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      ${whereSql}
    `;
    const countRow = await dbGet(countSql, queryParams);
    const total = countRow ? countRow.total : 0;

    const dataSql = `
      SELECT 
        a.id, a.user_sn, a.user_id, a.punch_time, 
        a.verify_mode, a.verify_name, a.punch_state, a.punch_state_name,
        a.work_code, a.temperature, a.mask_status, a.device_ip, a.source,
        COALESCE(a.synced_to_cloud, 0) as synced_to_cloud, a.cloud_synced_at, a.org_id,
        e.name as employee_name, e.department, e.role, e.photo as employee_photo, e.shift_id,
        e.employee_service_id, e.nic, e.phone as employee_phone,
        s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
        s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
        s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
        s.ot_min_mins, s.ot_step_mins,
        s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
        s.work_days, s.color as shift_color
      FROM attendance_records a
      LEFT JOIN employees e ON a.user_id = e.user_id
        AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      ${whereSql}
      ORDER BY a.punch_time DESC
      LIMIT ? OFFSET ?
    `;

    const records = await dbAll(dataSql, [...queryParams, limit, offset]);
    const holidays = await getHolidaysByOrg(orgId);

    // Ensure 100% accurate first punch (Check-In) and last punch (Check-Out)
    // by fetching full day context for the users and dates in this page:
    let graceHelper;
    if (records.length > 0) {
      const userIds = [...new Set(records.map(r => r.user_id))];
      const dates = [...new Set(records.map(r => String(r.punch_time).slice(0, 10)))];
      const months = [...new Set(dates.map(d => d.slice(0, 7)))];

      const contextOrgClause = (orgId && orgId !== 'ALL')
        ? ` AND UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`
        : '';
      const contextSql = `
        SELECT 
          a.id, a.user_id, a.punch_time, a.punch_state,
          s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
          s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
          s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
          s.ot_min_mins, s.ot_step_mins,
          s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
          s.work_days
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
        WHERE strftime('%Y-%m', a.punch_time) IN (${months.map(() => '?').join(',')})
          AND a.user_id IN (${userIds.map(() => '?').join(',')})
          ${contextOrgClause}
        ORDER BY a.punch_time ASC
      `;
      const contextParams = [...months, ...userIds];
      if (contextOrgClause) contextParams.push(String(orgId).trim().toUpperCase());
      const contextRecords = await dbAll(contextSql, contextParams);
      graceHelper = buildMonthlyGraceAndLateMap(contextRecords, holidays);
    } else {
      graceHelper = buildMonthlyGraceAndLateMap([], holidays);
    }

    const enrichedRecords = records.map((r) => {
      const shiftObj = {
        name: r.shift_name || 'General Shift',
        start_time: r.shift_start || '08:30',
        end_time: r.shift_end || '16:15',
        grace_period_mins: r.grace_period_mins !== undefined ? r.grace_period_mins : 30,
        monthly_grace_days: r.monthly_grace_days !== undefined ? r.monthly_grace_days : 2,
        late_cover_end: r.late_cover_end !== undefined ? r.late_cover_end : 1,
        half_day_hours: r.half_day_hours !== undefined ? r.half_day_hours : 3.5,
        late_half_day_hours: r.late_half_day_hours !== undefined ? r.late_half_day_hours : 4.0,
        full_day_hours: r.full_day_hours !== undefined ? r.full_day_hours : 7.75,
        monthly_short_leaves: r.monthly_short_leaves !== undefined ? r.monthly_short_leaves : 2,
        morning_short_leave_start: r.morning_short_leave_start || '09:00',
        morning_short_leave_end: r.morning_short_leave_end || '10:00',
        evening_short_leave_start: r.evening_short_leave_start || '14:45',
        evening_short_leave_end: r.evening_short_leave_end || '16:15',
        disallow_grace_and_short_leave_same_day: r.disallow_grace_and_short_leave_same_day !== undefined ? r.disallow_grace_and_short_leave_same_day : 1,
        ot_min_mins: r.ot_min_mins !== undefined ? r.ot_min_mins : 60,
        ot_step_mins: r.ot_step_mins !== undefined ? r.ot_step_mins : 15,
        enable_morning_grace: r.enable_morning_grace !== undefined ? r.enable_morning_grace : 1,
        enable_short_leave: r.enable_short_leave !== undefined ? r.enable_short_leave : 1,
        enable_half_day_calc: r.enable_half_day_calc !== undefined ? r.enable_half_day_calc : 1,
        enable_overtime: r.enable_overtime !== undefined ? r.enable_overtime : 1,
        rule_priority: r.rule_priority || 'morning_grace,short_leave,half_day,overtime',
        work_days: r.work_days || '1,2,3,4,5'
      };
      const dayClass = getDayClassification(r.punch_time, shiftObj, holidays);
      const dateStr = String(r.punch_time).slice(0, 10);
      const context = graceHelper.getContext(r.user_id, dateStr);
      const punctuality = evaluatePunchPunctuality(r.punch_time, shiftObj, dayClass, r.punch_state, context, r.id);

      return {
        ...r,
        punch_role: punctuality.role,
        punch_role_label: punctuality.roleLabel,
        punch_role_badge: punctuality.roleBadge,
        punch_state_name: punctuality.roleLabel || r.punch_state_name,
        day_type: dayClass.type,
        day_type_label: dayClass.label,
        day_name: dayClass.name,
        day_icon: dayClass.icon,
        day_badge: dayClass.badgeClass,
        is_working_day: dayClass.isWorkingDay,
        punctuality_status: punctuality.status,
        punctuality_label: punctuality.label,
        punctuality_badge: punctuality.badgeClass,
        punctuality_icon: punctuality.icon,
        late_minutes: punctuality.lateMinutes || 0,
        early_minutes: punctuality.earlyMinutes || 0,
        ot_hours: punctuality.otHours || 0
      };
    });

    res.json({
      success: true,
      records: enrichedRecords,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Export records to Excel or CSV
router.get('/records/export', async (req, res) => {
  try {
    const format = (req.query.format || 'xlsx').toLowerCase();
    const rawOrg = (req.user && req.user.role !== 'super_admin')
      ? req.user.orgId
      : (req.query.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req));
    const orgId = rawOrg ? String(rawOrg).trim().toUpperCase() : '';
    const queryParamsObj = { ...req.query, orgId };

    const { whereSql, queryParams } = buildRecordsQuery(queryParamsObj);

    const dataSql = `
      SELECT 
        a.id, a.user_sn, a.user_id, a.punch_time, 
        a.verify_mode, a.verify_name, a.punch_state, a.punch_state_name,
        a.work_code, a.temperature, a.mask_status, a.device_ip, a.source,
        COALESCE(a.synced_to_cloud, 0) as synced_to_cloud, a.cloud_synced_at, a.org_id,
        e.name as employee_name, e.department, e.role, e.shift_id,
        s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
        s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
        s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
        s.ot_min_mins, s.ot_step_mins,
        s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
        s.work_days
      FROM attendance_records a
      LEFT JOIN employees e ON a.user_id = e.user_id
        AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      ${whereSql}
      ORDER BY a.punch_time DESC
      LIMIT 100000
    `;

    const records = await dbAll(dataSql, queryParams);
    const holidays = await getHolidaysByOrg(orgId);
    let graceHelper;
    if (records.length > 0) {
      const userIds = [...new Set(records.map(r => r.user_id))];
      const months = [...new Set(records.map(r => String(r.punch_time).slice(0, 7)))];
      const contextOrgClause = (orgId && orgId !== 'ALL')
        ? ` AND UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`
        : '';
      const contextSql = `
        SELECT 
          a.id, a.user_id, a.punch_time, a.punch_state,
          s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
          s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
          s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
          s.ot_min_mins, s.ot_step_mins,
          s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
          s.work_days
        FROM attendance_records a
        LEFT JOIN employees e ON a.user_id = e.user_id
          AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
        LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
        WHERE strftime('%Y-%m', a.punch_time) IN (${months.map(() => '?').join(',')})
          AND a.user_id IN (${userIds.map(() => '?').join(',')})
          ${contextOrgClause}
        ORDER BY a.punch_time ASC
      `;
      const contextParams = [...months, ...userIds];
      if (contextOrgClause) contextParams.push(orgId);
      const contextRecords = await dbAll(contextSql, contextParams);
      graceHelper = buildMonthlyGraceAndLateMap(contextRecords, holidays);
    } else {
      graceHelper = buildMonthlyGraceAndLateMap([], holidays);
    }

    const enrichedRecords = records.map((r) => {
      const shiftObj = {
        name: r.shift_name || 'General Shift',
        start_time: r.shift_start || '08:30',
        end_time: r.shift_end || '16:15',
        grace_period_mins: r.grace_period_mins !== undefined ? r.grace_period_mins : 30,
        monthly_grace_days: r.monthly_grace_days !== undefined ? r.monthly_grace_days : 2,
        late_cover_end: r.late_cover_end !== undefined ? r.late_cover_end : 1,
        half_day_hours: r.half_day_hours !== undefined ? r.half_day_hours : 3.5,
        late_half_day_hours: r.late_half_day_hours !== undefined ? r.late_half_day_hours : 4.0,
        full_day_hours: r.full_day_hours !== undefined ? r.full_day_hours : 7.75,
        monthly_short_leaves: r.monthly_short_leaves !== undefined ? r.monthly_short_leaves : 2,
        morning_short_leave_start: r.morning_short_leave_start || '09:00',
        morning_short_leave_end: r.morning_short_leave_end || '10:00',
        evening_short_leave_start: r.evening_short_leave_start || '14:45',
        evening_short_leave_end: r.evening_short_leave_end || '16:15',
        disallow_grace_and_short_leave_same_day: r.disallow_grace_and_short_leave_same_day !== undefined ? r.disallow_grace_and_short_leave_same_day : 1,
        ot_min_mins: r.ot_min_mins !== undefined ? r.ot_min_mins : 60,
        ot_step_mins: r.ot_step_mins !== undefined ? r.ot_step_mins : 15,
        enable_morning_grace: r.enable_morning_grace !== undefined ? r.enable_morning_grace : 1,
        enable_short_leave: r.enable_short_leave !== undefined ? r.enable_short_leave : 1,
        enable_half_day_calc: r.enable_half_day_calc !== undefined ? r.enable_half_day_calc : 1,
        enable_overtime: r.enable_overtime !== undefined ? r.enable_overtime : 1,
        rule_priority: r.rule_priority || 'morning_grace,short_leave,half_day,overtime',
        work_days: r.work_days || '1,2,3,4,5'
      };
      const dayClass = getDayClassification(r.punch_time, shiftObj, holidays);
      const dateStr = String(r.punch_time).slice(0, 10);
      const context = graceHelper.getContext(r.user_id, dateStr);
      const punctuality = evaluatePunchPunctuality(r.punch_time, shiftObj, dayClass, r.punch_state, context, r.id);

      return {
        ...r,
        punch_role: punctuality.role,
        punch_role_label: punctuality.roleLabel,
        punch_state_name: punctuality.roleLabel || r.punch_state_name,
        day_type: dayClass.type,
        day_type_label: dayClass.label,
        punctuality_label: punctuality.label,
        ot_hours: punctuality.otHours || 0
      };
    });

    const dateStamp = new Date().toISOString().split('T')[0];

    if (format === 'csv') {
      const csvData = generateCsvString(enrichedRecords);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Attendance_${dateStamp}.csv"`);
      return res.send(csvData);
    } else {
      const buffer = generateExcelBuffer(enrichedRecords);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Attendance_${dateStamp}.xlsx"`);
      return res.send(buffer);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3b. Daily Attendance Summary (1 row per user per day, first punch = check-in, last punch = check-out)
router.get('/records/daily', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    // Determine target dates
    let targetDate = req.query.date || '';
    let startDate = req.query.startDate || '';
    let endDate = req.query.endDate || '';
    const quickDate = req.query.quickDate || '';
    const rawOrg = (req.user && req.user.role !== 'super_admin')
      ? req.user.orgId
      : (req.query.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req));
    const orgId = rawOrg ? String(rawOrg).trim().toUpperCase() : '';

    // If quickDate is 'all', show across all records
    const isAllRecords = (quickDate === 'all' && !startDate && !endDate && !targetDate);

    // If no date at all specified, default to today
    if (!targetDate && !startDate && !endDate && !isAllRecords) {
      targetDate = getLocalDateYmd();
    }

    // Build conditions for attendance records
    const conditions = [];
    const queryParams = [];

    if (orgId && orgId !== 'ALL') {
      conditions.push(`(UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?)`);
      queryParams.push(orgId);
    }

    if (targetDate) {
      conditions.push(`strftime('%Y-%m-%d', a.punch_time) = ?`);
      queryParams.push(targetDate);
    } else {
      if (startDate) {
        conditions.push(`strftime('%Y-%m-%d', a.punch_time) >= ?`);
        queryParams.push(startDate);
      }
      if (endDate) {
        conditions.push(`strftime('%Y-%m-%d', a.punch_time) <= ?`);
        queryParams.push(endDate);
      }
    }

    if (req.query.userId) {
      conditions.push(`a.user_id = ?`);
      queryParams.push(req.query.userId);
    } else if (req.query.includeInactive !== 'true') {
      conditions.push(`COALESCE(e.is_active, 1) = 1`);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const dataSql = `
      SELECT 
        a.id, a.user_sn, a.user_id, a.punch_time, 
        a.verify_mode, a.verify_name, a.punch_state, a.punch_state_name,
        a.work_code, a.temperature, a.mask_status, a.device_ip, a.source,
        e.name as employee_name, e.department, e.role, e.photo as employee_photo, e.shift_id,
        s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
        s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
        s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
        s.ot_min_mins, s.ot_step_mins,
        s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
        s.work_days, s.color as shift_color
      FROM attendance_records a
      LEFT JOIN employees e ON a.user_id = e.user_id
        AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      ${whereSql}
      ORDER BY a.punch_time ASC
    `;

    const records = await dbAll(dataSql, queryParams);
    const holidays = await getHolidaysByOrg(orgId);

    // Fetch all employees to include all enrolled users
    const empConditions = [];
    const empParams = [];
    if (orgId && orgId !== 'ALL') {
      empConditions.push(`(UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?)`);
      empParams.push(orgId);
    }
    if (req.query.userId) {
      empConditions.push(`e.user_id = ?`);
      empParams.push(req.query.userId);
    } else if (req.query.includeInactive !== 'true') {
      empConditions.push(`COALESCE(e.is_active, 1) = 1`);
    }
    const empWhere = empConditions.length > 0 ? `WHERE ${empConditions.join(' AND ')}` : '';

    let allEmployees = [];
    if (!isAllRecords || targetDate || (startDate && endDate && startDate === endDate)) {
      allEmployees = await dbAll(`
        SELECT e.user_id, e.name as employee_name, e.department, e.role, e.photo as employee_photo, e.shift_id,
               s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
               s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
               s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
               s.ot_min_mins, s.ot_step_mins,
               s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
               s.work_days, s.color as shift_color
        FROM employees e
        LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
        ${empWhere}
        ORDER BY CAST(e.user_id AS INTEGER) ASC
      `, empParams);
    }

    const targetDatesList = targetDate ? [targetDate] : (startDate && endDate && startDate === endDate ? [startDate] : []);
    let allDailyRows = computeDailyAttendanceSummary(records, holidays, allEmployees, targetDatesList);

    // Calculate overall stats before client-side filters
    const stats = {
      date: targetDate || (startDate && endDate && startDate === endDate ? startDate : 'Selected Period'),
      totalEnrolled: allEmployees.length > 0 ? allEmployees.length : allDailyRows.length,
      present: allDailyRows.filter(r => r.punch_count > 0).length,
      absent: allDailyRows.filter(r => r.punch_count === 0).length,
      onTime: allDailyRows.filter(r => r.daily_status && (r.daily_status.includes('On Time') || r.daily_status.includes('Full Day'))).length,
      lateOrGrace: allDailyRows.filter(r => r.daily_status && (r.daily_status.includes('Late') || r.daily_status.includes('Grace'))).length,
      otCount: allDailyRows.filter(r => r.ot_hours > 0).length
    };

    // Filter by statusFilter
    const statusFilter = req.query.statusFilter || 'all';
    if (statusFilter === 'present') {
      allDailyRows = allDailyRows.filter(r => r.punch_count > 0);
    } else if (statusFilter === 'absent') {
      allDailyRows = allDailyRows.filter(r => r.punch_count === 0);
    } else if (statusFilter === 'late') {
      allDailyRows = allDailyRows.filter(r => r.daily_status && (r.daily_status.includes('Late') || r.daily_status.includes('Grace')));
    } else if (statusFilter === 'ontime') {
      allDailyRows = allDailyRows.filter(r => r.daily_status && (r.daily_status.includes('On Time') || r.daily_status.includes('Full Day')));
    }

    // Filter by search
    if (req.query.search) {
      const term = req.query.search.toLowerCase().trim();
      allDailyRows = allDailyRows.filter(r => 
        String(r.user_id).toLowerCase().includes(term) ||
        String(r.employee_name).toLowerCase().includes(term) ||
        String(r.department).toLowerCase().includes(term)
      );
    }

    const total = allDailyRows.length;
    const paginatedDaily = allDailyRows.slice(offset, offset + limit);

    res.json({
      success: true,
      stats,
      records: paginatedDaily,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3c. Export Daily Attendance Summary to Excel or CSV
router.get('/records/daily/export', async (req, res) => {
  try {
    const format = (req.query.format || 'xlsx').toLowerCase();

    let targetDate = req.query.date || '';
    let startDate = req.query.startDate || '';
    let endDate = req.query.endDate || '';
    const quickDate = req.query.quickDate || '';
    const rawOrg = (req.user && req.user.role !== 'super_admin')
      ? req.user.orgId
      : (req.query.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req));
    const orgId = rawOrg ? String(rawOrg).trim().toUpperCase() : '';

    const isAllRecords = (quickDate === 'all' && !startDate && !endDate && !targetDate);

    if (!targetDate && !startDate && !endDate && !isAllRecords) {
      targetDate = getLocalDateYmd();
    }

    const conditions = [];
    const queryParams = [];

    if (orgId && orgId !== 'ALL') {
      conditions.push(`(UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?)`);
      queryParams.push(orgId);
    }

    if (targetDate) {
      conditions.push(`strftime('%Y-%m-%d', a.punch_time) = ?`);
      queryParams.push(targetDate);
    } else {
      if (startDate) {
        conditions.push(`strftime('%Y-%m-%d', a.punch_time) >= ?`);
        queryParams.push(startDate);
      }
      if (endDate) {
        conditions.push(`strftime('%Y-%m-%d', a.punch_time) <= ?`);
        queryParams.push(endDate);
      }
    }

    if (req.query.userId) {
      conditions.push(`a.user_id = ?`);
      queryParams.push(req.query.userId);
    } else if (req.query.includeInactive !== 'true') {
      conditions.push(`COALESCE(e.is_active, 1) = 1`);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const dataSql = `
      SELECT 
        a.id, a.user_sn, a.user_id, a.punch_time, 
        a.verify_mode, a.verify_name, a.punch_state, a.punch_state_name,
        a.work_code, a.temperature, a.mask_status, a.device_ip, a.source,
        e.name as employee_name, e.department, e.role, e.shift_id,
        s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
        s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
        s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
        s.ot_min_mins, s.ot_step_mins,
        s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
        s.work_days
      FROM attendance_records a
      LEFT JOIN employees e ON a.user_id = e.user_id
        AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(a.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      ${whereSql}
      ORDER BY a.punch_time ASC
      LIMIT 100000
    `;

    const records = await dbAll(dataSql, queryParams);
    const holidays = await getHolidaysByOrg(orgId);

    const empConditions = [];
    const empParams = [];
    if (orgId && orgId !== 'ALL') {
      empConditions.push(`(UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?)`);
      empParams.push(orgId);
    }
    if (req.query.userId) {
      empConditions.push(`e.user_id = ?`);
      empParams.push(req.query.userId);
    } else if (req.query.includeInactive !== 'true') {
      empConditions.push(`COALESCE(e.is_active, 1) = 1`);
    }
    const empWhere = empConditions.length > 0 ? `WHERE ${empConditions.join(' AND ')}` : '';

    let allEmployees = [];
    if (!isAllRecords || targetDate || (startDate && endDate && startDate === endDate)) {
      allEmployees = await dbAll(`
        SELECT e.user_id, e.name as employee_name, e.department, e.role, e.photo as employee_photo, e.shift_id,
               s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
               s.grace_period_mins, s.monthly_grace_days, s.late_cover_end, s.half_day_hours, s.late_half_day_hours, s.full_day_hours,
               s.monthly_short_leaves, s.morning_short_leave_start, s.morning_short_leave_end, s.evening_short_leave_start, s.evening_short_leave_end, s.disallow_grace_and_short_leave_same_day,
               s.ot_min_mins, s.ot_step_mins,
               s.enable_morning_grace, s.enable_short_leave, s.enable_half_day_calc, s.enable_overtime, s.rule_priority,
               s.work_days, s.color as shift_color
        FROM employees e
        LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
        ${empWhere}
        ORDER BY CAST(e.user_id AS INTEGER) ASC
      `, empParams);
    }

    const targetDatesList = targetDate ? [targetDate] : (startDate && endDate && startDate === endDate ? [startDate] : []);
    let dailyRows = computeDailyAttendanceSummary(records, holidays, allEmployees, targetDatesList);

    // Filter by statusFilter
    const statusFilter = req.query.statusFilter || 'all';
    if (statusFilter === 'present') {
      dailyRows = dailyRows.filter(r => r.punch_count > 0);
    } else if (statusFilter === 'absent') {
      dailyRows = dailyRows.filter(r => r.punch_count === 0);
    } else if (statusFilter === 'late') {
      dailyRows = dailyRows.filter(r => r.daily_status && (r.daily_status.includes('Late') || r.daily_status.includes('Grace')));
    } else if (statusFilter === 'ontime') {
      dailyRows = dailyRows.filter(r => r.daily_status && (r.daily_status.includes('On Time') || r.daily_status.includes('Full Day')));
    }

    // Filter by search
    if (req.query.search) {
      const term = req.query.search.toLowerCase().trim();
      dailyRows = dailyRows.filter(r => 
        String(r.user_id).toLowerCase().includes(term) ||
        String(r.employee_name).toLowerCase().includes(term) ||
        String(r.department).toLowerCase().includes(term)
      );
    }

    const dateStamp = targetDate || new Date().toISOString().split('T')[0];

    if (format === 'csv') {
      const csvData = generateDailyCsvString(dailyRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Daily_Attendance_${dateStamp}.csv"`);
      return res.send(csvData);
    } else {
      const buffer = generateDailyExcelBuffer(dailyRows);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Daily_Attendance_${dateStamp}.xlsx"`);
      return res.send(buffer);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3B. Reports & Timesheets (Daily, Weekly, Monthly)
// ==========================================

// GET /api/reports/data
router.get('/reports/data', async (req, res) => {
  try {
    const { type = 'daily', scope = 'all', userId, date, startDate, endDate, month, months, periodMode, dutyStatus, attendanceFilter, search, statusFilter, group } = req.query;
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const activeOnly = (req.query.includeInactive === 'true' || req.query.activeOnly === 'false') ? false : true;

    let result;
    if (type === 'daily' || type === 'daily_leaves') {
      result = await generateDailyReport(date, { userId, search, statusFilter, activeOnly, orgId, group });
      if (type === 'daily_leaves') result.type = 'daily_leaves';
    } else if (type === 'weekly') {
      result = await generateWeeklyReport(startDate, endDate, { userId, search, scope, activeOnly, orgId, group });
    } else if (type === 'monthly') {
      result = await generateMonthlyReport(month, { userId, search, scope, activeOnly, orgId, group });
    } else if (type === 'multi_month') {
      result = await generateMultiMonthReport(months || month, { userId, search, scope, activeOnly, orgId, group });
    } else if (type === 'duty_leave') {
      result = await generateDutyLeaveReport({
        month,
        startDate,
        endDate,
        periodMode: periodMode || ((startDate || endDate) && !month ? 'range' : 'month'),
        userId,
        search,
        scope,
        dutyStatus: dutyStatus || 'active',
        attendanceFilter: attendanceFilter || 'all',
        activeOnly,
        orgId,
        group
      });
    } else {
      return res.status(400).json({ success: false, error: 'Invalid report type. Expected daily, daily_leaves, duty_leave, weekly, monthly, or multi_month.' });
    }

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/reports/export
router.get('/reports/export', async (req, res) => {
  try {
    const { type = 'daily', scope = 'all', userId, date, startDate, endDate, month, months, periodMode, dutyStatus, attendanceFilter, search, statusFilter, group, format = 'xlsx' } = req.query;
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const activeOnly = (req.query.includeInactive === 'true' || req.query.activeOnly === 'false') ? false : true;

    if (type === 'daily' || type === 'daily_leaves') {
      const data = await generateDailyReport(date, { userId, search, statusFilter, activeOnly, orgId, group });
      const filename = type === 'daily_leaves' ? `Daily_Status_Remarks_${data.date}` : `Daily_Report_${data.date}`;
      if (format === 'csv') {
        const csvData = generateDailyCsvString(data.records);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
        return res.send(csvData);
      } else {
        const buffer = generateDailyExcelBuffer(data.records);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
        return res.send(buffer);
      }
    } else if (type === 'weekly') {
      const data = await generateWeeklyReport(startDate, endDate, { userId, search, scope, activeOnly, orgId, group });
      if (scope === 'single') {
        const filename = `Timesheet_ID${userId}_Week_${data.startDate}_to_${data.endDate}`;
        if (format === 'csv') {
          const csvData = generateEmployeeTimesheetCsvString(data.employee, data.timesheet, data.totals, data.periodLabel);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateEmployeeTimesheetExcelBuffer(data.employee, data.timesheet, data.totals, data.periodLabel);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      } else {
        const filename = `Weekly_Report_All_Users_${data.startDate}_to_${data.endDate}`;
        if (format === 'csv') {
          const csvData = generateWeeklyAllUsersCsvString(data.records);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateWeeklyAllUsersExcelBuffer(data.records, data.periodLabel);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      }
    } else if (type === 'monthly' || type === 'multi_month') {
      const data = type === 'multi_month'
        ? await generateMultiMonthReport(months || month, { userId, search, scope, activeOnly, orgId, group })
        : await generateMonthlyReport(month, { userId, search, scope, activeOnly, orgId, group });
      const fileSlug = type === 'multi_month'
        ? ((data.months && data.months.length > 1) ? `${data.months[0]}_to_${data.months[data.months.length - 1]}_${data.months.length}m` : (data.months?.[0] || 'MultiMonth'))
        : data.month;
      const prefix = type === 'multi_month' ? 'MultiMonth' : 'Monthly';
      if (scope === 'single') {
        const filename = `Timesheet_ID${userId}_${prefix}_${fileSlug}`;
        if (format === 'csv') {
          const csvData = generateEmployeeTimesheetCsvString(data.employee, data.timesheet, data.totals, data.periodLabel);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateEmployeeTimesheetExcelBuffer(data.employee, data.timesheet, data.totals, data.periodLabel);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      } else if (scope === 'monthly_book') {
        const filename = `${prefix}_Timesheets_All_Staff_Book_${fileSlug}`;
        if (format === 'csv') {
          const csvData = generateMonthlyBookCsvString(data.users || []);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateMonthlyBookExcelBuffer(data.users || [], data.periodLabel);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      } else if (scope === 'monthly_matrix') {
        const filename = `${prefix}_Attendance_Matrix_${fileSlug}`;
        if (format === 'csv') {
          const csvData = generateMonthlyMatrixCsvString(data);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateMonthlyMatrixExcelBuffer(data);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      } else {
        const filename = `${prefix}_Report_All_Users_${fileSlug}`;
        if (format === 'csv') {
          const csvData = generateMonthlyAllUsersCsvString(data.records);
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          return res.send(csvData);
        } else {
          const buffer = generateMonthlyAllUsersExcelBuffer(data.records, data.periodLabel);
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
          return res.send(buffer);
        }
      }
    } else if (type === 'duty_leave') {
      const data = await generateDutyLeaveReport({
        month,
        startDate,
        endDate,
        periodMode: periodMode || ((startDate || endDate) && !month ? 'range' : 'month'),
        userId,
        search,
        scope,
        dutyStatus: dutyStatus || 'active',
        attendanceFilter: attendanceFilter || 'all',
        activeOnly,
        orgId,
        group
      });
      const slug = data.startDate === data.endDate ? data.startDate : `${data.startDate}_to_${data.endDate}`;
      const filename = scope === 'single' && userId
        ? `Duty_Leave_Attendance_ID${userId}_${slug}`
        : `Duty_Leave_Attendance_Report_${slug}`;
      if (format === 'csv') {
        const csvData = generateDutyLeaveCsvString(data.records || []);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
        return res.send(csvData);
      } else {
        const buffer = generateDutyLeaveExcelBuffer(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
        return res.send(buffer);
      }
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3C. User Login / Employee Self-Service Timesheet
// ==========================================
// GET /api/user-login/timesheet
router.get('/user-login/timesheet', async (req, res) => {
  try {
    const { fingerprintId, month } = req.query;
    if (!fingerprintId || !String(fingerprintId).trim()) {
      return res.status(400).json({ success: false, error: 'FingerPrint ID is required.' });
    }

    const trimmedId = String(fingerprintId).trim();
    const orgId = await resolveActiveOrgId(req);
    const hasSpecificOrg = Boolean(orgId && orgId !== 'ALL');

    // 1. Find employee within active partition by user_id, or fallback to employee_service_id / card_no / order_by_id
    let empSql = `
      SELECT e.*, s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
             s.grace_period_mins, s.monthly_grace_days, s.half_day_hours, s.full_day_hours,
             s.monthly_short_leaves, s.ot_min_mins, s.ot_step_mins, s.work_days
      FROM employees e
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      WHERE (e.user_id = ? OR e.employee_service_id = ? OR e.card_no = ? OR e.order_by_id = ?)
    `;
    const empParams = [trimmedId, trimmedId, trimmedId, trimmedId];
    if (hasSpecificOrg) {
      empSql += ` AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`;
      empParams.push(orgId);
    }
    let emp = await dbGet(empSql, empParams);

    // 2. If not found in employees table, check if punches exist for this user_id in active partition
    if (!emp) {
      let punchSql = `SELECT user_id FROM attendance_records WHERE user_id = ?`;
      const punchParams = [trimmedId];
      if (hasSpecificOrg) {
        punchSql += ` AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`;
        punchParams.push(orgId);
      }
      punchSql += ` LIMIT 1`;
      const punchRecord = await dbGet(punchSql, punchParams);
      if (punchRecord) {
        emp = {
          user_id: trimmedId,
          name: `User #${trimmedId}`,
          department: 'General',
          role: 'Staff',
          shift_name: 'General Shift',
          shift_start: '08:30',
          shift_end: '16:15',
          org_id: hasSpecificOrg ? orgId : undefined
        };
      }
    }

    if (!emp) {
      return res.status(404).json({
        success: false,
        error: `FingerPrint ID '${trimmedId}' was not found in partition '${orgId}'.`
      });
    }

    // 3. Generate monthly timesheet report for this employee within active partition
    const targetMonth = month || new Date().toISOString().slice(0, 7);
    const reportData = await generateMonthlyReport(targetMonth, {
      userId: emp.user_id,
      scope: 'single',
      activeOnly: false,
      orgId: hasSpecificOrg ? orgId : null
    });

    // 4. Retrieve partition-specific institution letterhead details
    const partSettings = hasSpecificOrg ? await getPartitionSettingsMap(orgId) : {};
    const partRow = hasSpecificOrg ? await getPartitionById(orgId) : null;

    res.json({
      success: true,
      employee: {
        ...emp,
        ...(reportData.employee || {})
      },
      month: reportData.month,
      periodLabel: reportData.periodLabel,
      totals: reportData.totals,
      timesheet: reportData.timesheet,
      org: {
        name: partSettings.org_name || partRow?.org_name || (hasSpecificOrg ? orgId : 'SpeedFace-V5L Attendance Management'),
        subtitle: partSettings.org_subtitle || '',
        address: partSettings.org_address || '',
        phone: partSettings.org_phone || ''
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// MULTI-TERMINAL FLEET MANAGEMENT & STATUS MONITOR ROUTES
// ==========================================

// GET /api/terminals - List terminals scoped to active partition with live status and fleet summary
router.get('/terminals', async (req, res) => {
  try {
    const orgId = await resolveActiveOrgId(req);
    const terminals = await getAllTerminals(orgId === 'ALL' ? null : orgId);
    const total = terminals.length;
    const online = terminals.filter(t => t.status === 'ONLINE').length;
    const offline = total - online;
    const partSettings = (orgId && orgId !== 'ALL') ? await getPartitionSettingsMap(orgId, ['auto_sync_enabled', 'auto_sync_interval']) : {};
    const autoSyncRow = await dbGet(`SELECT value FROM settings WHERE key = 'auto_sync_enabled'`);
    const intervalRow = await dbGet(`SELECT value FROM settings WHERE key = 'auto_sync_interval'`);

    const autoSyncVal = partSettings.auto_sync_enabled !== undefined ? partSettings.auto_sync_enabled : (autoSyncRow ? autoSyncRow.value : 'true');
    const intervalVal = partSettings.auto_sync_interval !== undefined ? partSettings.auto_sync_interval : (intervalRow ? intervalRow.value : '60');

    res.json({
      success: true,
      orgId,
      count: total,
      kpi: {
        total,
        online,
        offline,
        autoSyncEnabled: autoSyncVal !== 'false',
        autoSyncInterval: parseInt(intervalVal, 10) || 60
      },
      terminals
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals - Register a new biometric terminal under active partition (auto-identifies hardware model)
router.post('/terminals', async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.ip) {
      return res.status(400).json({ success: false, error: 'Terminal IP address is required' });
    }
    const orgId = await resolveActiveOrgId(req);
    const targetOrg = (orgId && orgId !== 'ALL') ? orgId : null;
    let newTerm = await createTerminal(body, targetOrg);
    // Probe terminal immediately to auto-identify hardware model, serial number & firmware
    try {
      await checkTerminalHealth(newTerm);
      const refreshed = await getTerminalById(newTerm.id);
      if (refreshed) newTerm = refreshed;
    } catch (e) {}
    const modelNote = newTerm.model && newTerm.model !== 'Auto-Detect' ? ` (Detected Model: ${newTerm.model})` : '';
    res.json({ success: true, message: `Terminal "${newTerm.name}" registered successfully!${modelNote}`, terminal: newTerm });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET /api/terminals/:id - Get details of a single terminal
router.get('/terminals/:id', async (req, res) => {
  try {
    const terminal = await getTerminalById(req.params.id);
    if (!terminal) return res.status(404).json({ success: false, error: 'Terminal not found' });
    res.json({ success: true, terminal });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/terminals/:id - Update terminal configuration
router.put('/terminals/:id', async (req, res) => {
  try {
    const updated = await updateTerminal(req.params.id, req.body || {});
    // Trigger health test
    checkTerminalHealth(updated).catch(() => {});
    res.json({ success: true, message: `Terminal "${updated.name}" updated successfully!`, terminal: updated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE /api/terminals/:id - Remove a terminal (local SQLite + Cloud Firestore)
router.delete('/terminals/:id', async (req, res) => {
  try {
    const terminal = await getTerminalById(req.params.id);
    await deleteTerminal(req.params.id);
    if (terminal && terminal.ip) {
      const orgId = req.headers['x-organization-id'] || null;
      firebaseService.deleteTerminalFromCloud(terminal.ip, orgId).catch(e => {
        console.warn('[FIREBASE] Background delete terminal notice:', e.message);
      });
    }
    res.json({ success: true, message: 'Terminal removed from local database and cloud' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/:id/test - Ping / test connection to a single terminal
router.post('/terminals/:id/test', async (req, res) => {
  try {
    const terminal = await getTerminalById(req.params.id);
    if (!terminal) return res.status(404).json({ success: false, error: 'Terminal not found' });
    const result = await checkTerminalHealth(terminal, null, { force: true });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/:id/sync - Sync attendance from a specific terminal
router.post('/terminals/:id/sync', async (req, res) => {
  try {
    const terminal = await getTerminalById(req.params.id);
    if (!terminal) return res.status(404).json({ success: false, error: 'Terminal not found' });
    const result = await syncTerminal(terminal.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/:id/time-sync - Sync terminal time (supports individual or 'all', server/cloud/manual/online)
router.post('/terminals/:id/time-sync', async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const mode = body.mode || 'server'; // 'server' | 'cloud' | 'manual' | 'online'
    const customTime = body.customTime || body.time || null;
    const timeZoneSetting = await dbGet(`SELECT value FROM settings WHERE key = 'time_zone'`);
    const timeZone = body.timeZone || (timeZoneSetting ? timeZoneSetting.value : 'Asia/Colombo');
    const ifaceIpSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface_ip'`);
    const localAddress = body.interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    if (id === 'all') {
      const terminals = await getAllTerminals();
      const activeTerminals = terminals.filter(t => t.is_enabled);
      const results = [];
      for (const term of activeTerminals) {
        try {
          const syncRes = await timeService.syncDeviceTime({
            mode,
            customTime,
            ip: term.ip,
            port: term.port || 4370,
            localAddress,
            timeZone
          });
          results.push({ id: term.id, name: term.name, success: true, ...syncRes });
        } catch (tErr) {
          results.push({ id: term.id, name: term.name, success: false, error: tErr.message });
        }
      }
      return res.json({
        success: true,
        message: `Synchronized clocks across ${results.filter(r => r.success).length}/${activeTerminals.length} terminals`,
        results
      });
    }

    const terminal = await getTerminalById(id);
    if (!terminal) return res.status(404).json({ success: false, error: 'Terminal not found' });

    const syncRes = await timeService.syncDeviceTime({
      mode,
      customTime,
      ip: terminal.ip,
      port: terminal.port || 4370,
      localAddress,
      timeZone
    });

    res.json(syncRes);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/test-all - Ping all active terminals
router.post('/terminals/test-all', async (req, res) => {
  try {
    const result = await checkAllTerminalsHealth();
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/sync-all - Sync all active terminals
router.post('/terminals/sync-all', async (req, res) => {
  try {
    const result = await syncAllTerminals();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/:id/push-employees - Push/copy employees to a specific terminal or all terminals
router.post('/terminals/:id/push-employees', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct terminal hardware push is disabled in Cloud Deploy mode. Attendance and employee records are managed via Google Cloud Firestore.'
      });
    }

    const { id } = req.params;
    const { userIds, interfaceIp } = req.body || {};
    const ifaceIpSetting = await dbGet("SELECT value FROM settings WHERE key = 'network_interface_ip'");
    const localAddress = interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    const result = await pushEmployeesToTerminal(id, userIds, localAddress);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/push-employees-all - Push employees across all enabled terminals
router.post('/terminals/push-employees-all', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct terminal hardware push is disabled in Cloud Deploy mode.'
      });
    }

    const { userIds, interfaceIp } = req.body || {};
    const ifaceIpSetting = await dbGet("SELECT value FROM settings WHERE key = 'network_interface_ip'");
    const localAddress = interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    const result = await pushEmployeesToTerminal('all', userIds, localAddress);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/:id/clear-logs - Erase attendance punch buffer on terminal hardware
router.post('/terminals/:id/clear-logs', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct terminal hardware clearing is disabled in Cloud Deploy mode.'
      });
    }

    const { id } = req.params;
    const { interfaceIp } = req.body || {};
    const ifaceIpSetting = await dbGet("SELECT value FROM settings WHERE key = 'network_interface_ip'");
    const localAddress = interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    const result = await purgeTerminalLogsHardware(id, localAddress);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/terminals/clear-logs-all - Erase attendance punch buffer across all active terminals
router.post('/terminals/clear-logs-all', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct terminal hardware clearing is disabled in Cloud Deploy mode.'
      });
    }

    const { interfaceIp } = req.body || {};
    const ifaceIpSetting = await dbGet("SELECT value FROM settings WHERE key = 'network_interface_ip'");
    const localAddress = interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    const result = await purgeTerminalLogsHardware('all', localAddress);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// 4. Trigger manual device sync
router.post('/device/sync', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct device terminal sync is disabled in Cloud Deploy mode. Attendance data is served from Google Cloud Firestore.'
      });
    }

    const body = req.body || {};
    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    const ip = body.ip || primary.ip;
    const port = parseInt(body.port || primary.port || 4370, 10);
    const localAddress = body.interfaceIp || primary.localAddress || null;

    const result = await syncFromDevice(ip, port, localAddress, body.ip ? null : primary.terminalId, body.ip ? null : primary.terminalName);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4b. Stop active device sync
router.post('/device/sync/stop', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: true,
        cloudMode: true,
        message: 'No active device synchronization in Cloud Deploy mode.'
      });
    }

    const result = await cancelDeviceSync();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Live device health and status check
router.get('/device/status', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: true,
        online: true,
        cloudMode: true,
        source: 'Google Cloud Firestore',
        message: 'Cloud Deploy Mode active. Biometric attendance is synchronized via Google Cloud Firestore.',
        deviceInfo: {
          model: 'SpeedFace-V5L (Cloud Sync)',
          ip: 'Edge Machine -> Firestore',
          status: 'Cloud Mode'
        }
      });
    }

    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    const health = primary.terminalId
      ? await checkTerminalHealth(primary.terminalId, primary.localAddress, { force: false })
      : await checkDeviceHealth(primary.ip, primary.port, primary.localAddress);
    res.json({ success: true, ...health });
  } catch (err) {
    res.status(500).json({ success: false, online: false, error: err.message });
  }
});

// Test connection to device on demand
router.post('/device/test', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        online: false,
        cloudMode: true,
        message: 'Direct TCP terminal connection is stopped in Cloud Deploy mode. Attendance data is served from Google Cloud Firestore.'
      });
    }

    const body = req.body || {};
    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    const ip = body.ip || primary.ip;
    const port = parseInt(body.port || primary.port || 4370, 10);
    const localAddress = body.interfaceIp || primary.localAddress || null;

    // If an explicit IP was requested (e.g. from the Add/Edit Terminal modal), probe directly to auto-identify model
    if (body.ip) {
      const commKey = body.comm_key !== undefined ? body.comm_key : (body.commKey !== undefined ? body.commKey : null);
      const client = new SpeedFaceClient(ip, port, 6000, localAddress, commKey);
      const connInfo = await client.testConnection({ retries: 2 });
      return res.json({
        success: Boolean(connInfo && connInfo.success),
        online: Boolean(connInfo && connInfo.success),
        ...connInfo
      });
    }

    const result = primary.terminalId
      ? await checkTerminalHealth(primary.terminalId, localAddress, { force: true })
      : await checkDeviceHealth(ip, port, localAddress);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, online: false, error: err.message });
  }
});

// 6a. Get live time status across device, PC, and online time server
router.get('/device/time-status', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);
      return res.json({
        success: true,
        cloudMode: true,
        deviceTime: nowIso,
        serverTime: { formatted: nowIso, iso: new Date().toISOString() },
        cloudTime: { formatted: nowIso, iso: new Date().toISOString() },
        pcTime: { formatted: nowIso, iso: new Date().toISOString() },
        onlineTime: { formatted: nowIso, iso: new Date().toISOString() },
        driftSeconds: 0,
        inSync: true,
        message: 'Cloud Deploy Mode: Terminal clock managed by Edge Server.'
      });
    }

    let ip = req.query.ip;
    let port = req.query.port ? parseInt(req.query.port, 10) : null;

    if (req.query.terminalId && req.query.terminalId !== 'all') {
      const term = await getTerminalById(req.query.terminalId);
      if (term) {
        ip = term.ip;
        port = term.port || 4370;
      }
    }

    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);
    const timeZoneSetting = await dbGet(`SELECT value FROM settings WHERE key = 'time_zone'`);

    if (!ip) ip = primary.ip;
    if (!port) port = parseInt(primary.port || 4370, 10);
    const localAddress = req.query.interfaceIp || primary.localAddress || null;
    const timeZone = req.query.timeZone || (timeZoneSetting ? timeZoneSetting.value : 'Asia/Colombo');

    const status = await timeService.getDeviceTimeStatus({ ip, port, localAddress, timeZone });
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6b. Get quick online atomic time
router.get('/time/online', async (req, res) => {
  try {
    const timeZoneSetting = await dbGet(`SELECT value FROM settings WHERE key = 'time_zone'`);
    const timeZone = req.query.timeZone || (timeZoneSetting ? timeZoneSetting.value : 'Asia/Colombo');
    const result = await timeService.getOnlineTime(timeZone);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6c. Synchronize device clock (Supports 'server', 'cloud', 'manual', and 'online' modes)
router.post('/device/sync-time', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Terminal clock synchronization is disabled in Cloud Deploy mode.'
      });
    }

    const body = req.body || {};
    const mode = body.mode || 'server'; // 'server' | 'cloud' | 'manual' | 'online'
    const customTime = body.customTime || body.time || null;

    const ifaceIpSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface_ip'`);
    const timeZoneSetting = await dbGet(`SELECT value FROM settings WHERE key = 'time_zone'`);
    const localAddress = body.interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);
    const timeZone = body.timeZone || (timeZoneSetting ? timeZoneSetting.value : 'Asia/Colombo');

    // Multi-terminal support: if terminalId === 'all', sync all enabled terminals
    if (body.terminalId === 'all') {
      const terminals = await getAllTerminals();
      const activeTerminals = terminals.filter(t => t.is_enabled);
      const results = [];
      for (const term of activeTerminals) {
        try {
          const syncRes = await timeService.syncDeviceTime({
            mode,
            customTime,
            ip: term.ip,
            port: term.port || 4370,
            localAddress,
            timeZone
          });
          results.push({ id: term.id, name: term.name, success: true, ...syncRes });
        } catch (tErr) {
          results.push({ id: term.id, name: term.name, success: false, error: tErr.message });
        }
      }
      return res.json({
        success: true,
        message: `Synchronized clocks across ${results.filter(r => r.success).length}/${activeTerminals.length} terminals`,
        results
      });
    }

    let ip = body.ip;
    let port = body.port ? parseInt(body.port, 10) : null;

    if (body.terminalId) {
      const term = await getTerminalById(body.terminalId);
      if (term) {
        ip = term.ip;
        port = term.port || 4370;
      }
    }

    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    if (!ip) ip = primary.ip;
    if (!port) port = parseInt(primary.port || 4370, 10);

    const result = await timeService.syncDeviceTime({
      mode,
      customTime,
      ip,
      port,
      localAddress,
      timeZone
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Reboot terminal
router.post('/device/reboot', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Hardware terminal reboot is disabled in Cloud Deploy mode.'
      });
    }

    const body = req.body || {};
    const reqOrgId = await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    const ip = body.ip || primary.ip;
    const port = parseInt(body.port || primary.port || 4370, 10);
    const localAddress = body.interfaceIp || primary.localAddress || null;

    const client = new SpeedFaceClient(ip, port, 6000, localAddress);
    const result = await client.reboot();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Data metrics summary for Data Management & Reset (partition-scoped)
router.get('/device/data-summary', async (req, res) => {
  try {
    const orgId = await resolveActiveOrgId(req);
    const hasSpecificOrg = Boolean(orgId && orgId !== 'ALL');
    const attCount = hasSpecificOrg
      ? await dbGet(`SELECT COUNT(*) as count FROM attendance_records WHERE UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [orgId])
      : await dbGet(`SELECT COUNT(*) as count FROM attendance_records`);
    const empCount = hasSpecificOrg
      ? await dbGet(`SELECT COUNT(*) as count FROM employees WHERE UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [orgId])
      : await dbGet(`SELECT COUNT(*) as count FROM employees`);
    const logCount = await dbGet(`SELECT COUNT(*) as count FROM sync_logs`);

    res.json({
      success: true,
      orgId,
      attendanceCount: attCount?.count || 0,
      employeeCount: empCount?.count || 0,
      syncLogCount: logCount?.count || 0
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Download full database backup as JSON
router.get('/device/backup-download', async (req, res) => {
  try {
    const attendance = await dbAll(`SELECT * FROM attendance_records ORDER BY punch_time DESC`);
    const employees = await dbAll(`SELECT * FROM employees ORDER BY user_id ASC`);
    const shifts = await dbAll(`SELECT * FROM working_shifts ORDER BY id ASC`);
    const holidays = await dbAll(`SELECT * FROM holidays ORDER BY holiday_date ASC`);
    const settings = await dbAll(`SELECT * FROM settings`);

    const backup = {
      backup_timestamp: new Date().toISOString(),
      attendance_records: attendance,
      employees: employees,
      working_shifts: shifts,
      holidays: holidays,
      settings: settings
    };

    const dateStr = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="attendance_backup_${dateStr}.json"`);
    res.send(JSON.stringify(backup, null, 2));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reset employees, attendance records, and/or terminal logs
router.post('/device/reset-data', async (req, res) => {
  try {
    const {
      resetAttendance = false,
      resetEmployees = false,
      resetSyncLogs = false,
      clearTerminalLogs = false,
      confirmText = ''
    } = req.body || {};

    if (String(confirmText).trim().toUpperCase() !== 'RESET') {
      return res.status(400).json({
        success: false,
        error: 'Confirmation failed. Please type RESET to confirm data deletion.'
      });
    }

    if (!resetAttendance && !resetEmployees && !resetSyncLogs && !clearTerminalLogs) {
      return res.status(400).json({
        success: false,
        error: 'No reset options were selected. Please select at least one item to reset.'
      });
    }

    const orgId = await resolveActiveOrgId(req);
    const hasSpecificOrg = Boolean(orgId && orgId !== 'ALL');

    let deletedAttendance = 0;
    let deletedEmployees = 0;
    let deletedLogs = 0;
    let terminalResult = null;

    if (resetAttendance) {
      if (hasSpecificOrg) {
        const row = await dbGet(`SELECT COUNT(*) as count FROM attendance_records WHERE UPPER(TRIM(org_id)) = ?`, [orgId]);
        deletedAttendance = row ? row.count : 0;
        await dbRun(`DELETE FROM attendance_records WHERE UPPER(TRIM(org_id)) = ?`, [orgId]);
      } else {
        const row = await dbGet(`SELECT COUNT(*) as count FROM attendance_records`);
        deletedAttendance = row ? row.count : 0;
        await dbRun(`DELETE FROM attendance_records`);
      }
    }

    if (resetEmployees) {
      if (hasSpecificOrg) {
        const row = await dbGet(`SELECT COUNT(*) as count FROM employees WHERE UPPER(TRIM(org_id)) = ?`, [orgId]);
        deletedEmployees = row ? row.count : 0;
        await dbRun(`DELETE FROM employees WHERE UPPER(TRIM(org_id)) = ?`, [orgId]);
      } else {
        const row = await dbGet(`SELECT COUNT(*) as count FROM employees`);
        deletedEmployees = row ? row.count : 0;
        await dbRun(`DELETE FROM employees`);
      }
    }

    if (resetSyncLogs) {
      const row = await dbGet(`SELECT COUNT(*) as count FROM sync_logs`);
      deletedLogs = row ? row.count : 0;
      await dbRun(`DELETE FROM sync_logs`);
    }

    // Multi-terminal clearing of punch records on physical hardware terminal(s)
    if (clearTerminalLogs) {
      if (config.isCloudDeploy) {
        terminalResult = { success: false, cloudMode: true, error: 'Direct terminal log clearing is disabled in Cloud Deploy mode' };
      } else {
        const { terminalIds } = req.body || {};
        const ifaceIpSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface_ip'`);
        const localAddress = ifaceIpSetting ? ifaceIpSetting.value : null;

        let targets = [];
        if (Array.isArray(terminalIds) && terminalIds.length > 0) {
          targets = terminalIds;
        } else if (terminalIds === 'all') {
          const allT = await getAllTerminals();
          targets = allT.filter(t => t.is_enabled).map(t => t.id);
        } else {
          // Fallback: all enabled terminals, or terminal ID 1 if available
          const allT = await getAllTerminals();
          if (allT.length > 0) {
            targets = allT.filter(t => t.is_enabled).map(t => t.id);
          }
        }

        if (targets.length === 0) {
          // If no terminals registered in fleet, fallback to legacy device_ip
          const ipSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_ip'`);
          const portSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_port'`);
          const ip = ipSetting ? ipSetting.value : '192.168.10.15';
          const port = parseInt(portSetting ? portSetting.value : 4370, 10);
          try {
            const client = new SpeedFaceClient(ip, port, 6000, localAddress);
            terminalResult = await client.clearAttendanceLogs();
          } catch (tErr) {
            terminalResult = { success: false, error: tErr.message };
          }
        } else {
          const results = [];
          for (const tid of targets) {
            try {
              const resClear = await purgeTerminalLogsHardware(tid, localAddress);
              results.push({ id: tid, success: true, ...resClear });
            } catch (tErr) {
              results.push({ id: tid, success: false, error: tErr.message });
            }
          }
          terminalResult = {
            success: results.some(r => r.success),
            count: results.filter(r => r.success).length,
            total: targets.length,
            details: results
          };
        }
      }
    }

    // Vacuum database to reclaim disk space
    try {
      await dbRun(`VACUUM`);
    } catch (vErr) {}

    // Audit log
    const auditMsg = `Data reset performed: ${deletedAttendance} attendance records deleted, ${deletedEmployees} employees deleted, ${deletedLogs} sync logs cleared.${clearTerminalLogs ? ' Terminal punch logs also wiped.' : ''}`;
    try {
      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('SYSTEM_RESET', 'SUCCESS', 0, 0, ?)
      `, [auditMsg]);
    } catch (lErr) {}

    res.json({
      success: true,
      message: auditMsg,
      deletedAttendance,
      deletedEmployees,
      deletedLogs,
      terminalResult
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Employee Directory management & Export
router.get('/employees/export', async (req, res) => {
  try {
    const format = (req.query.format || 'xlsx').toLowerCase();
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    let whereClause = '';
    let params = [];
    if (orgId && orgId !== 'ALL' && orgId !== 'all') {
      whereClause = `WHERE COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA') = ?`;
      params.push(orgId);
    }

    const employees = await dbAll(`
      SELECT 
        e.*,
        s.name as shift_name,
        s.start_time as shift_start,
        s.end_time as shift_end,
        COUNT(a.id) as total_punches,
        MAX(a.punch_time) as last_seen
      FROM employees e
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      LEFT JOIN leave_categories lc ON COALESCE(e.leave_category_id, 1) = lc.id
      LEFT JOIN attendance_records a ON e.user_id = a.user_id
        AND UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      ${whereClause}
      GROUP BY e.user_id, e.org_id
      ORDER BY CAST(e.user_id AS INTEGER) ASC, e.user_id ASC
    `, params);

    const dateStamp = new Date().toISOString().split('T')[0];

    if (format === 'csv') {
      const csvData = generateEmployeeCsvString(employees);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Employees_${dateStamp}.csv"`);
      return res.send(csvData);
    } else {
      const buffer = generateEmployeeExcelBuffer(employees);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="SpeedFace_Employees_${dateStamp}.xlsx"`);
      return res.send(buffer);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8.1 Employee Sample Template Download
router.get('/employees/sample-template', async (req, res) => {
  try {
    const format = (req.query.format || 'csv').toLowerCase();
    const sampleRows = [
      {
        'FingerPrint ID': '101',
        'Service ID': 'EMP001',
        'NIC': '198512345678',
        'Title': 'Mr',
        'Full Name': 'Sampath Perera',
        'Gender': 'Male',
        'Birthday': '1985-04-12',
        'Appointment Date': '2020-01-15',
        'Status': 'Permanent',
        'Active Status': 'Active',
        'Mobile / Phone': '0771234567',
        'Email': 'sampath@company.com',
        'Department': 'Information Technology',
        'Role': 'Systems Administrator',
        'Assigned Shift': 'General Shift',
        'Card #': '1004523'
      },
      {
        'FingerPrint ID': '102',
        'Service ID': 'EMP002',
        'NIC': '199056781234',
        'Title': 'Ms',
        'Full Name': 'Nirmala Fernando',
        'Gender': 'Female',
        'Birthday': '1990-08-20',
        'Appointment Date': '2021-05-10',
        'Status': 'Permanent',
        'Active Status': 'Active',
        'Mobile / Phone': '0719876543',
        'Email': 'nirmala@company.com',
        'Department': 'Finance & Accounts',
        'Role': 'Senior Accountant',
        'Assigned Shift': 'General Shift',
        'Card #': '1004524'
      },
      {
        'FingerPrint ID': '103',
        'Service ID': 'EMP003',
        'NIC': '199523456789',
        'Title': 'Mr',
        'Full Name': 'Kasun Jayasinghe',
        'Gender': 'Male',
        'Birthday': '1995-11-03',
        'Appointment Date': '2023-02-01',
        'Status': 'Contract',
        'Active Status': 'Active',
        'Mobile / Phone': '0751122334',
        'Email': 'kasun@company.com',
        'Department': 'Operations',
        'Role': 'Field Officer',
        'Assigned Shift': 'General Shift',
        'Card #': ''
      }
    ];

    if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(sampleRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees_Template');
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="SpeedFace_Employees_Template.xlsx"');
      return res.send(buffer);
    } else {
      const worksheet = XLSX.utils.json_to_sheet(sampleRows);
      const csv = XLSX.utils.sheet_to_csv(worksheet);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="SpeedFace_Employees_Template.csv"');
      return res.send(csv);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8.2 Parse Employee File / CSV (for client preview)
router.post('/employees/parse', async (req, res) => {
  try {
    const { csvText, fileData } = req.body;
    let list = { valid: [], errors: [] };
    const shifts = await dbAll('SELECT id, name FROM working_shifts');

    if (fileData) {
      let buffer;
      if (fileData.startsWith('data:')) {
        const base64Data = fileData.split(';base64,')[1];
        buffer = Buffer.from(base64Data, 'base64');
      } else {
        buffer = Buffer.from(fileData, 'base64');
      }
      list = parseEmployeesInput(buffer, shifts);
    } else if (csvText) {
      list = parseEmployeesInput(csvText, shifts);
    } else {
      return res.status(400).json({ success: false, error: 'No file data or CSV text provided' });
    }

    res.json({
      success: true,
      count: list.valid.length,
      employees: list.valid,
      errors: list.errors
    });
  } catch (err) {
    res.status(400).json({ success: false, error: `Parse error: ${err.message}` });
  }
});

// 8.3 Bulk Upload / Import Employees
router.post('/employees/upload', async (req, res) => {
  try {
    const { csvText, fileData, employees: preParsed, replaceExisting = false, syncToDevice = false } = req.body;
    let employeeList = [];
    const shifts = await dbAll('SELECT id, name FROM working_shifts');

    if (Array.isArray(preParsed) && preParsed.length > 0) {
      employeeList = preParsed;
    } else if (fileData) {
      let buffer;
      if (fileData.startsWith('data:')) {
        const base64Data = fileData.split(';base64,')[1];
        buffer = Buffer.from(base64Data, 'base64');
      } else {
        buffer = Buffer.from(fileData, 'base64');
      }
      const parsed = parseEmployeesInput(buffer, shifts);
      employeeList = parsed.valid;
    } else if (csvText) {
      const parsed = parseEmployeesInput(csvText, shifts);
      employeeList = parsed.valid;
    } else {
      return res.status(400).json({ success: false, error: 'No employee records or file data provided' });
    }

    if (employeeList.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid employee records found to import' });
    }

    const activeOrgId = (req.body.org_id && String(req.body.org_id).trim().toUpperCase() !== 'ALL')
      ? String(req.body.org_id).trim().toUpperCase()
      : await resolveActiveOrgId(req);

    if (replaceExisting) {
      await dbRun(`DELETE FROM employees WHERE UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [activeOrgId]);
    }

    let insertedCount = 0;
    for (const emp of employeeList) {
      if (!emp.user_id) continue;
      const sId = parseInt(emp.shift_id, 10) || 1;
      const activeVal = emp.is_active !== undefined ? (emp.is_active ? 1 : 0) : 1;

      const rawEmpOrg = emp.org_id ? String(emp.org_id).trim().toUpperCase() : '';
      const empOrgId = (rawEmpOrg && rawEmpOrg !== 'ALL') ? rawEmpOrg : activeOrgId;

      await dbRun(`
        INSERT INTO employees (
          user_id, name, department, role, email, phone, shift_id,
          employee_service_id, nic, title, first_name, last_name, gender, birthday, appointment_date, employment_status, order_by_id, is_active, card_no, user_group, org_id, synced_to_cloud, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, org_id) DO UPDATE SET
          name = excluded.name,
          department = excluded.department,
          role = excluded.role,
          email = excluded.email,
          phone = excluded.phone,
          shift_id = excluded.shift_id,
          employee_service_id = COALESCE(excluded.employee_service_id, employees.employee_service_id),
          nic = COALESCE(excluded.nic, employees.nic),
          title = COALESCE(excluded.title, employees.title),
          first_name = COALESCE(excluded.first_name, employees.first_name),
          last_name = COALESCE(excluded.last_name, employees.last_name),
          gender = COALESCE(excluded.gender, employees.gender),
          birthday = COALESCE(excluded.birthday, employees.birthday),
          appointment_date = COALESCE(excluded.appointment_date, employees.appointment_date),
          employment_status = COALESCE(excluded.employment_status, employees.employment_status),
          order_by_id = COALESCE(excluded.order_by_id, employees.order_by_id),
          is_active = excluded.is_active,
          card_no = COALESCE(excluded.card_no, employees.card_no),
          user_group = COALESCE(excluded.user_group, employees.user_group),
          org_id = COALESCE(excluded.org_id, employees.org_id),
          synced_to_cloud = 0,
          updated_at = CURRENT_TIMESTAMP
      `, [
        emp.user_id,
        emp.name || `Employee ${emp.user_id}`,
        emp.department || 'General',
        emp.role || 'Staff',
        emp.email || null,
        emp.phone || null,
        sId,
        emp.employee_service_id || null,
        emp.nic || null,
        (emp.title && String(emp.title).trim() !== '-') ? emp.title : null,
        emp.first_name || null,
        emp.last_name || null,
        emp.gender || null,
        emp.birthday || null,
        emp.appointment_date || null,
        emp.employment_status || 'Permanent',
        (emp.order_by_id && String(emp.order_by_id).trim() !== '-') ? emp.order_by_id : null,
        activeVal,
        emp.card_no || null,
        emp.user_group || null,
        empOrgId
      ]);
      insertedCount++;
    }

    let deviceSyncCount = 0;
    let deviceSyncError = null;

    if (syncToDevice && insertedCount > 0 && !config.isCloudDeploy) {
      try {
        const primary = await resolvePrimaryDeviceTarget(activeOrgId);
        const client = new SpeedFaceClient(primary.ip, primary.port || 4370, 8000, primary.localAddress || null);
        const usersToSync = employeeList.filter(e => e.user_id).map(e => ({
          user_id: e.user_id,
          name: e.name || `Employee ${e.user_id}`,
          role: (e.role === 'Admin' || e.role === '14') ? 14 : 0
        }));

        const pushRes = await client.setUsersBatch(usersToSync);
        if (pushRes && pushRes.success) {
          deviceSyncCount = pushRes.count || usersToSync.length;
        } else if (pushRes && pushRes.error) {
          deviceSyncError = pushRes.error;
        }
      } catch (devErr) {
        deviceSyncError = devErr.message;
      }
    }

    // Add audit log entry
    const auditMsg = `Employee batch upload: ${insertedCount} employees ${replaceExisting ? 'imported (replaced)' : 'imported/updated'}.${deviceSyncCount > 0 ? ` ${deviceSyncCount} pushed to terminal.` : ''}`;
    try {
      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_synced, total_records, message)
        VALUES ('EMPLOYEE_IMPORT', 'SUCCESS', ?, ?, ?)
      `, [insertedCount, employeeList.length, auditMsg]);
    } catch (lErr) {}

    res.json({
      success: true,
      count: insertedCount,
      deviceSyncCount,
      deviceSyncError,
      message: auditMsg
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/employees', async (req, res) => {
  try {
    const status = req.query.status || 'all';
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    let whereClauses = [];
    let params = [];

    const group = req.query.group;
    if (group && group !== 'all') {
      if (group === 'unassigned') {
        whereClauses.push("(e.user_group IS NULL OR TRIM(e.user_group) = '')");
      } else {
        whereClauses.push("LOWER(TRIM(e.user_group)) = LOWER(TRIM(?))");
        params.push(group);
      }
    }

    if (status === 'active') {
      whereClauses.push('COALESCE(e.is_active, 1) = 1');
    } else if (status === 'inactive') {
      whereClauses.push('COALESCE(e.is_active, 1) = 0');
    }

    if (orgId && orgId !== 'ALL' && orgId !== 'all') {
      whereClauses.push("COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA') = ?");
      params.push(orgId);
    }

    const whereClause = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const employees = await dbAll(`
      SELECT 
        e.*,
        COALESCE(e.is_active, 1) as is_active,
        COALESCE(e.leave_category_id, 1) as leave_category_id,
        lc.name as leave_category_name,
        lc.color as leave_category_color,
        s.name as shift_name,
        s.start_time as shift_start,
        s.end_time as shift_end,
        s.color as shift_color,
        s.work_days as shift_work_days,
        COUNT(a.id) as total_punches,
        MAX(a.punch_time) as last_seen
      FROM employees e
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      LEFT JOIN leave_categories lc ON COALESCE(e.leave_category_id, 1) = lc.id
      LEFT JOIN attendance_records a ON e.user_id = a.user_id
        AND UPPER(TRIM(COALESCE(a.org_id, e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA')))
      ${whereClause}
      GROUP BY e.user_id, e.org_id
      ORDER BY CAST(e.user_id AS INTEGER) ASC, e.user_id ASC
    `, params);

    let countSql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN COALESCE(is_active, 1) = 1 THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN COALESCE(is_active, 1) = 0 THEN 1 ELSE 0 END) as inactive
      FROM employees
    `;
    let countParams = [];
    if (orgId && orgId !== 'ALL' && orgId !== 'all') {
      countSql += ` WHERE COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA') = ?`;
      countParams.push(orgId);
    }

    const countRow = await dbGet(countSql, countParams);

    res.json({
      success: true,
      employees,
      counts: {
        total: countRow?.total || 0,
        active: countRow?.active || 0,
        inactive: countRow?.inactive || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single employee by ID
router.get(['/employees/:id', '/v1/users/:id', '/users/:id', '/v1/users/:userId', '/employees/:userId'], async (req, res) => {
  try {
    const userId = req.params.userId || req.params.id;
    const orgId = getRequestedOrgId(req);
    const hasSpecificOrg = Boolean(orgId && orgId !== 'ALL');
    const empParams = [userId];
    const orgFilter = hasSpecificOrg ? ` AND UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?` : '';
    if (hasSpecificOrg) empParams.push(orgId);
    const emp = await dbGet(`
      SELECT 
        e.*,
        COALESCE(e.is_active, 1) as is_active,
        COALESCE(e.leave_category_id, 1) as leave_category_id,
        lc.name as leave_category_name,
        lc.color as leave_category_color,
        s.name as shift_name,
        s.start_time as shift_start,
        s.end_time as shift_end,
        s.color as shift_color,
        s.work_days as shift_work_days,
        COUNT(a.id) as total_punches,
        MAX(a.punch_time) as last_seen
      FROM employees e
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      LEFT JOIN leave_categories lc ON COALESCE(e.leave_category_id, 1) = lc.id
      LEFT JOIN attendance_records a ON e.user_id = a.user_id
      WHERE e.user_id = ?${orgFilter}
      GROUP BY e.user_id
    `, empParams);

    if (!emp) {
      return res.status(404).json({ success: false, error: `Employee with User ID ${userId} not found` });
    }

    res.json({
      success: true,
      employee: emp,
      user: emp
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Quick toggle active status for an employee
router.post('/employees/:id/toggle-active', async (req, res) => {
  try {
    const userId = req.params.id;
    const reqOrgId = (req.user && req.user.role !== 'super_admin')
      ? String(req.user.orgId || '').trim().toUpperCase()
      : String(req.body?.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req) || '').trim().toUpperCase();
    const emp = (reqOrgId && reqOrgId !== 'ALL')
      ? await dbGet(`SELECT user_id, name, is_active, org_id FROM employees WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [userId, reqOrgId])
      : await dbGet(`SELECT user_id, name, is_active, org_id FROM employees WHERE user_id = ?`, [userId]);
    if (!emp) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }
    const current = emp.is_active !== undefined && emp.is_active !== null ? emp.is_active : 1;
    const newStatus = current === 1 ? 0 : 1;
    await dbRun(
      `UPDATE employees SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`,
      [newStatus, userId, String(emp.org_id || reqOrgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase()]
    );
    res.json({
      success: true,
      user_id: userId,
      is_active: newStatus,
      message: `Employee ${emp.name || userId} is now ${newStatus === 1 ? 'Active' : 'Inactive'}`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const handleEmployeeSave = async (req, res) => {
  try {
    const rawUserId = req.params.id || req.params.userId || req.body.user_id;
    if (!rawUserId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }
    const user_id = String(rawUserId).trim();

    const {
      name, department, role, email, phone, photo, shift_id, syncToDevice = true,
      employee_service_id, nic, title, first_name, last_name, gender, birthday, appointment_date, employment_status, order_by_id, is_active,
      org_id, user_group, card_no
    } = req.body;

    const cleanBodyOrg = (org_id && String(org_id).trim().toUpperCase() !== 'ALL') ? String(org_id).trim().toUpperCase() : '';
    const cleanHeaderOrg = (req.headers['x-organization-id'] && String(req.headers['x-organization-id']).trim().toUpperCase() !== 'ALL')
      ? String(req.headers['x-organization-id']).trim().toUpperCase()
      : '';
    const employeeOrgId = (req.user && req.user.role !== 'super_admin')
      ? String(req.user.orgId || '').trim().toUpperCase()
      : (cleanBodyOrg || cleanHeaderOrg || await resolveActiveOrgId(req));

    // Fetch existing employee strictly within this organization partition
    const existing = await dbGet(
      `SELECT * FROM employees WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`,
      [user_id, employeeOrgId]
    );
    const activeVal = is_active !== undefined ? (is_active ? 1 : 0) : (existing ? existing.is_active : 1);
    const leaveCatId = (req.body.leave_category_id ?? req.body.leaveCategoryId) !== undefined
      ? (parseInt(req.body.leave_category_id ?? req.body.leaveCategoryId, 10) || 1)
      : (existing ? existing.leave_category_id : 1);

    const finalName = name !== undefined ? name : (existing ? existing.name : '');
    const finalDept = department !== undefined ? (String(department).trim() || 'General') : (existing ? existing.department : 'General');
    const finalRole = role !== undefined ? (String(role).trim() || 'Staff') : (existing ? existing.role : 'Staff');
    const finalEmail = email !== undefined ? email : (existing ? existing.email : '');
    const finalPhone = phone !== undefined ? phone : (existing ? existing.phone : '');
    const finalShiftId = shift_id !== undefined ? (parseInt(shift_id, 10) || 1) : (existing ? existing.shift_id : 1);
    const finalServiceId = employee_service_id !== undefined ? (employee_service_id || null) : (existing ? existing.employee_service_id : null);
    const finalNic = nic !== undefined ? (nic || null) : (existing ? existing.nic : null);
    const finalTitle = title !== undefined ? ((title && String(title).trim() !== '-') ? String(title).trim() : null) : (existing && existing.title !== '-' ? existing.title : null);
    const finalFirstName = first_name !== undefined ? (first_name || null) : (existing ? existing.first_name : null);
    const finalLastName = last_name !== undefined ? (last_name || null) : (existing ? existing.last_name : null);
    const finalGender = gender !== undefined ? (gender || null) : (existing ? existing.gender : null);
    const finalBirthday = birthday !== undefined ? (birthday || null) : (existing ? existing.birthday : null);
    const finalAppointmentDate = appointment_date !== undefined ? (appointment_date || null) : (existing ? existing.appointment_date : null);
    const finalEmploymentStatus = employment_status !== undefined ? (employment_status || null) : (existing ? existing.employment_status : 'Active');
    const finalOrderById = order_by_id !== undefined ? ((order_by_id && String(order_by_id).trim() !== '-') ? String(order_by_id).trim() : null) : (existing && existing.order_by_id !== '-' ? existing.order_by_id : null);
    const finalUserGroup = user_group !== undefined ? (user_group || null) : (existing ? existing.user_group : null);
    const finalCardNo = card_no !== undefined ? (card_no || null) : (existing ? existing.card_no : null);

    let photoPath = null;
    let photoBuffer = null;
    let cleanBase64 = null;

    if (photo) {
      if (photo.startsWith('data:image')) {
        cleanBase64 = photo.replace(/^data:image\/\w+;base64,/, '');
      } else if (photo.startsWith('/uploads/')) {
        photoPath = photo;
      } else if (photo.length > 100) {
        cleanBase64 = photo;
      }

      if (cleanBase64) {
        photoBuffer = Buffer.from(cleanBase64, 'base64');
        const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'photos');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const safePhotoId = String(user_id).replace(/[^A-Za-z0-9_-]/g, '');
        if (!safePhotoId) throw new Error('Invalid user id for photo upload');
        const filePath = path.join(uploadDir, `${safePhotoId}.jpg`);
        fs.writeFileSync(filePath, photoBuffer);
        photoPath = `/uploads/photos/${safePhotoId}.jpg`;
      }
    }

    if (photoPath !== null) {
      await dbRun(`
        INSERT INTO employees (
          user_id, name, department, role, email, phone, photo, shift_id,
          employee_service_id, nic, title, first_name, last_name, gender, birthday, appointment_date, employment_status, order_by_id, is_active, leave_category_id, user_group, card_no, org_id, synced_to_cloud, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, org_id) DO UPDATE SET
          name = excluded.name,
          department = excluded.department,
          role = excluded.role,
          email = excluded.email,
          phone = excluded.phone,
          photo = excluded.photo,
          shift_id = excluded.shift_id,
          employee_service_id = excluded.employee_service_id,
          nic = excluded.nic,
          title = excluded.title,
          first_name = excluded.first_name,
          last_name = excluded.last_name,
          gender = excluded.gender,
          birthday = excluded.birthday,
          appointment_date = excluded.appointment_date,
          employment_status = excluded.employment_status,
          order_by_id = excluded.order_by_id,
          is_active = excluded.is_active,
          leave_category_id = excluded.leave_category_id,
          user_group = excluded.user_group,
          card_no = excluded.card_no,
          org_id = excluded.org_id,
          synced_to_cloud = 0,
          updated_at = CURRENT_TIMESTAMP
      `, [user_id, finalName, finalDept, finalRole, finalEmail, finalPhone, photoPath, finalShiftId,
          finalServiceId, finalNic, finalTitle, finalFirstName, finalLastName, finalGender, finalBirthday, finalAppointmentDate, finalEmploymentStatus, finalOrderById, activeVal, leaveCatId, finalUserGroup, finalCardNo, employeeOrgId]);
    } else {
      await dbRun(`
        INSERT INTO employees (
          user_id, name, department, role, email, phone, shift_id,
          employee_service_id, nic, title, first_name, last_name, gender, birthday, appointment_date, employment_status, order_by_id, is_active, leave_category_id, user_group, card_no, org_id, synced_to_cloud, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, org_id) DO UPDATE SET
          name = excluded.name,
          department = excluded.department,
          role = excluded.role,
          email = excluded.email,
          phone = excluded.phone,
          shift_id = excluded.shift_id,
          employee_service_id = excluded.employee_service_id,
          nic = excluded.nic,
          title = excluded.title,
          first_name = excluded.first_name,
          last_name = excluded.last_name,
          gender = excluded.gender,
          birthday = excluded.birthday,
          appointment_date = excluded.appointment_date,
          employment_status = excluded.employment_status,
          order_by_id = excluded.order_by_id,
          is_active = excluded.is_active,
          leave_category_id = excluded.leave_category_id,
          user_group = excluded.user_group,
          card_no = excluded.card_no,
          org_id = excluded.org_id,
          synced_to_cloud = 0,
          updated_at = CURRENT_TIMESTAMP
      `, [user_id, finalName, finalDept, finalRole, finalEmail, finalPhone, finalShiftId,
          finalServiceId, finalNic, finalTitle, finalFirstName, finalLastName, finalGender, finalBirthday, finalAppointmentDate, finalEmploymentStatus, finalOrderById, activeVal, leaveCatId, finalUserGroup, finalCardNo, employeeOrgId]);
    }

    // Initialize/update employee leave balances for the assigned leave category
    try {
      await initializeEmployeeLeaveBalances(user_id, leaveCatId, new Date().getFullYear(), employeeOrgId);
    } catch (lbErr) {
      console.warn('[LEAVE] Failed to initialize leave balance for employee', user_id, lbErr.message);
    }

    // Push employee update and leave balances to Firebase Cloud in background (UPLOAD only!)
    if (firebaseService) {
      if (typeof firebaseService.syncEmployeeLeaves === 'function') {
        firebaseService.syncEmployeeLeaves({ orgId: employeeOrgId }).catch(e => {
          console.warn('[FIREBASE] Background employee leave balance push notice:', e.message);
        });
      }
      if (typeof firebaseService.syncEmployees === 'function') {
        firebaseService.syncEmployees({ orgId: employeeOrgId, direction: 'upload', userId: user_id }).catch(e => {
          console.warn('[FIREBASE] Background employee upload notice:', e.message);
        });
      }
    }

    let deviceSynced = false;
    let photoSynced = false;
    let deviceError = null;

    if (syncToDevice && !config.isCloudDeploy) {
      try {
        const primary = await resolvePrimaryDeviceTarget(employeeOrgId);
        const ip = primary.ip;
        const port = primary.port || 4370;

        // Query user_sn from attendance_records to pass direct UID
        let userUid = null;
        const punchRow = await dbGet(`SELECT user_sn FROM attendance_records WHERE user_id = ? AND user_sn IS NOT NULL AND user_sn > 0 LIMIT 1`, [user_id]);
        if (punchRow && punchRow.user_sn) {
          userUid = punchRow.user_sn;
        } else if (!isNaN(parseInt(user_id, 10)) && parseInt(user_id, 10) > 0) {
          userUid = parseInt(user_id, 10);
        }

        const client = new SpeedFaceClient(ip, port, 6000, primary.localAddress || null);
        await client.setUser({
          userId: user_id,
          name: finalName || '',
          role: (finalRole === 'Admin' || finalRole === '14' || finalRole === 14) ? 14 : 0,
          uid: userUid
        });
        deviceSynced = true;

        if (photoBuffer && cleanBase64) {
          queuePhotoUpload(user_id, cleanBase64);
          const pRes = await client.uploadUserPhoto(user_id, photoBuffer);
          if (pRes && pRes.success) {
            photoSynced = true;
          }
        }
      } catch (dErr) {
        console.warn('[EMPLOYEE] Could not sync user to device via TCP:', dErr.message);
        deviceError = dErr.message;
      }

      // Also queue to ADMS
      try {
        const roleCode = (finalRole === 'Admin' || finalRole === '14' || finalRole === 14) ? 14 : 0;
        queueUserUpdate(user_id, finalName, roleCode);
      } catch (admsErr) {}
    }

    let msg = 'Employee updated successfully!';
    if (deviceSynced) {
      msg = photoBuffer 
        ? 'Employee details & photo synced to SpeedFace terminal!' 
        : 'Employee updated and synced to SpeedFace device!';
    } else if (deviceError) {
      msg = `Employee updated locally (Device notice: ${deviceError})`;
    }

    res.json({ 
      success: true, 
      deviceSynced,
      photoSynced,
      photoUrl: photoPath,
      deviceError,
      message: msg
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

router.post(['/employees', '/v1/users', '/users'], handleEmployeeSave);
router.put(['/employees', '/employees/:id', '/v1/users/:id', '/users/:id'], handleEmployeeSave);

// DELETE /api/employees/:id (and REST API aliases /v1/users/:id, /users/:id)
router.delete(['/employees/:id', '/v1/users/:id', '/users/:id'], async (req, res) => {
  try {
    const userId = req.params.id;
    const deleteFromDevice = req.body?.deleteFromDevice !== false && req.query?.deleteFromDevice !== 'false';
    const deleteAttendance = req.body?.deleteAttendance === true || req.query?.deleteAttendance === 'true';

    const reqOrgId = (req.user && req.user.role !== 'super_admin')
      ? String(req.user.orgId || '').trim().toUpperCase()
      : String(req.body?.orgId || req.headers['x-organization-id'] || await resolveActiveOrgId(req) || '').trim().toUpperCase();

    // 1. Verify employee exists in database (scoped to partition)
    const emp = (reqOrgId && reqOrgId !== 'ALL')
      ? await dbGet(`SELECT user_id, name, employee_service_id, department, role, org_id FROM employees WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`, [userId, reqOrgId])
      : await dbGet(`SELECT user_id, name, employee_service_id, department, role, org_id FROM employees WHERE user_id = ?`, [userId]);
    if (!emp) {
      return res.status(404).json({ success: false, error: `Employee with User ID ${userId} not found` });
    }
    const orgId = String(emp.org_id || reqOrgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    // 2. Optionally purge historical attendance punch records (scoped to partition)
    let recordsDeleted = 0;
    if (deleteAttendance) {
      const attResult = await dbRun(
        `DELETE FROM attendance_records WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`,
        [userId, orgId]
      );
      recordsDeleted = attResult.changes || 0;
    }

    // 3. Delete from employees registry (scoped to partition)
    await dbRun(
      `DELETE FROM employees WHERE user_id = ? AND UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`,
      [userId, orgId]
    );

    // 3b. Delete from Cloud Firestore (employee profile + optional cloud attendance records)
    firebaseService.deleteEmployeeFromCloud(userId, orgId, deleteAttendance).catch(e => {
      console.warn(`[FIREBASE] Background delete employee ${userId} notice:`, e.message);
    });

    // 4. Optionally delete user from SpeedFace biometric terminal (Direct TCP + ADMS Queue)
    let deviceDeleted = false;
    let deviceError = null;

    if (deleteFromDevice && !config.isCloudDeploy) {
      // Direct TCP command
      try {
        const primary = await resolvePrimaryDeviceTarget(orgId);
        const client = new SpeedFaceClient(primary.ip, primary.port || 4370, 5000, primary.localAddress || null);
        await client.deleteUser(userId);
        deviceDeleted = true;
      } catch (dErr) {
        console.warn(`[EMPLOYEE] Direct TCP delete for user ${userId} notice:`, dErr.message);
        deviceError = dErr.message;
      }

      // ADMS command queue
      try {
        const admsDevices = getConnectedAdmsDevices();
        const cmdDelete = `DATA DELETE USERINFO PIN=${userId}`;
        if (admsDevices && admsDevices.length > 0) {
          for (const dev of admsDevices) {
            queueDeviceCommand(dev.sn, cmdDelete);
            queueDeviceCommand(dev.sn, `DATA DELETE BIOPHOTO PIN=${userId}`);
          }
        } else {
          queueDeviceCommand('DEFAULT', cmdDelete);
        }
      } catch (aErr) {
        console.warn(`[EMPLOYEE] ADMS delete command notice:`, aErr.message);
      }
    }

    // 5. Audit log in sync_logs
    try {
      await dbRun(`
        INSERT INTO sync_logs (sync_type, status, records_count, message)
        VALUES ('DELETE_USER', 'SUCCESS', ?, ?)
      `, [recordsDeleted, `Deleted employee ${emp.name || ''} (ID: ${userId})${deleteFromDevice ? ' [Device: ' + (deviceDeleted ? 'Deleted' : 'Notice: ' + deviceError) + ']' : ''}`]);
    } catch (lErr) {}

    let message = `Employee ${emp.name || userId} deleted from database.`;
    if (deleteFromDevice) {
      if (deviceDeleted) {
        message = `Employee ${emp.name || userId} deleted from database and SpeedFace terminal!`;
      } else if (deviceError) {
        message = `Employee ${emp.name || userId} deleted from database (Device notice: ${deviceError}).`;
      }
    }
    if (deleteAttendance && recordsDeleted > 0) {
      message += ` Purged ${recordsDeleted} punch records.`;
    }

    res.json({
      success: true,
      user_id: userId,
      name: emp.name,
      deviceDeleted,
      deviceError,
      recordsDeleted,
      message
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Bulk assign shift to employees

// ==========================================
// USER DEFINED EMPLOYEE GROUPS API
// ==========================================

// Get all employee groups with member counts
router.get('/employee-groups', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const groups = await getEmployeeGroups(orgId);
    res.json({ success: true, groups });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create or update employee group
router.post('/employee-groups', async (req, res) => {
  try {
    const { id, name, description, color, org_id } = req.body;
    const orgId = org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const group = await saveEmployeeGroup({ id, name, description, color, orgId });
    res.json({ success: true, group });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Delete employee group (local SQLite + Cloud Firestore)
router.delete('/employee-groups/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const success = await deleteEmployeeGroup(id);
    if (success) {
      const orgId = req.headers['x-organization-id'] || null;
      firebaseService.deleteEmployeeGroupFromCloud(id, orgId).catch(e => {
        console.warn('[FIREBASE] Background delete employee group notice:', e.message);
      });
    }
    res.json({ success, message: 'Group deleted from local database and cloud' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Bulk assign group to employees
router.post('/employees/assign-group', async (req, res) => {
  try {
    const { group_name, user_ids, department, org_id } = req.body;
    const orgId = org_id || req.headers['x-organization-id'] || '';
    const result = await assignGroupToEmployees({
      groupName: group_name,
      userIds: user_ids,
      department,
      orgId
    });
    res.json({ success: true, count: result.count, message: `Assigned group to ${result.count} employee(s)` });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.post('/employees/assign-shift', async (req, res) => {
  try {
    const { shift_id, user_ids = [], department = '' } = req.body;
    if (!shift_id) {
      return res.status(400).json({ success: false, error: 'Shift ID is required' });
    }

    const sId = parseInt(shift_id, 10);
    let updatedCount = 0;

    if (Array.isArray(user_ids) && user_ids.length > 0) {
      const placeholders = user_ids.map(() => '?').join(',');
      const result = await dbRun(
        `UPDATE employees SET shift_id = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id IN (${placeholders})`,
        [sId, ...user_ids]
      );
      updatedCount = result.changes;
    } else if (department) {
      const result = await dbRun(
        `UPDATE employees SET shift_id = ?, updated_at = CURRENT_TIMESTAMP WHERE department = ?`,
        [sId, department]
      );
      updatedCount = result.changes;
    } else {
      const result = await dbRun(`UPDATE employees SET shift_id = ?, updated_at = CURRENT_TIMESTAMP`, [sId]);
      updatedCount = result.changes;
    }

    res.json({ success: true, count: updatedCount, message: `Assigned shift to ${updatedCount} employee(s)!` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Working Shifts CRUD
router.get('/shifts', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const shifts = await getShiftsByOrg(orgId);
    res.json({ success: true, shifts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/shifts', async (req, res) => {
  try {
    const { 
      name, 
      start_time, 
      end_time, 
      grace_period_mins = 30, 
      monthly_grace_days = 2,
      late_cover_end = 1,
      half_day_hours = 3.5, 
      late_half_day_hours = 4.0,
      full_day_hours = 7.75, 
      monthly_short_leaves = 2,
      morning_short_leave_start = '09:00',
      morning_short_leave_end = '10:00',
      evening_short_leave_start = '14:45',
      evening_short_leave_end = '16:15',
      disallow_grace_and_short_leave_same_day = 1,
      ot_min_mins = 60,
      ot_step_mins = 15,
      enable_morning_grace = 1,
      enable_short_leave = 1,
      enable_half_day_calc = 1,
      enable_overtime = 1,
      rule_priority = 'morning_grace,short_leave,half_day,overtime',
      work_days = '1,2,3,4,5', 
      color = '#2563eb', 
      is_default = 0,
      org_id
    } = req.body;

    const ALLOWED_RULE_KEYS = ['morning_grace', 'short_leave', 'half_day', 'overtime'];
    const normalizeRulePriority = (raw) => {
      const list = Array.isArray(raw) ? raw : String(raw || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      const out = [];
      for (const k of list) {
        if (ALLOWED_RULE_KEYS.includes(k) && !out.includes(k)) out.push(k);
      }
      for (const k of ALLOWED_RULE_KEYS) {
        if (!out.includes(k)) out.push(k);
      }
      return out.join(',');
    };
    const cleanRulePriority = normalizeRulePriority(rule_priority);

    if (!name || !start_time || !end_time) {
      return res.status(400).json({ success: false, error: 'Shift name, start time, and end time are required' });
    }

    const targetOrg = (org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    if (is_default) {
      await dbRun(`UPDATE working_shifts SET is_default = 0 WHERE (UPPER(org_id) = ? OR org_id = 'DEFAULT')`, [targetOrg]);
    }

    const result = await dbRun(`
      INSERT INTO working_shifts (
        name, start_time, end_time, grace_period_mins, monthly_grace_days, late_cover_end, 
        half_day_hours, late_half_day_hours, full_day_hours, 
        monthly_short_leaves, morning_short_leave_start, morning_short_leave_end, evening_short_leave_start, evening_short_leave_end, disallow_grace_and_short_leave_same_day,
        ot_min_mins, ot_step_mins,
        enable_morning_grace, enable_short_leave, enable_half_day_calc, enable_overtime, rule_priority,
        work_days, color, is_default, org_id, sync_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `, [
      name.trim(), 
      start_time.trim(), 
      end_time.trim(), 
      parseInt(grace_period_mins, 10) || 30, 
      parseInt(monthly_grace_days, 10) || 2,
      late_cover_end ? 1 : 0,
      parseFloat(half_day_hours) || 3.5, 
      parseFloat(late_half_day_hours) || 4.0,
      parseFloat(full_day_hours) || 7.75, 
      parseInt(monthly_short_leaves, 10) || 2,
      (morning_short_leave_start || '09:00').trim(),
      (morning_short_leave_end || '10:00').trim(),
      (evening_short_leave_start || '14:45').trim(),
      (evening_short_leave_end || '16:15').trim(),
      disallow_grace_and_short_leave_same_day ? 1 : 0,
      parseInt(ot_min_mins, 10) || 60,
      parseInt(ot_step_mins, 10) || 15,
      enable_morning_grace !== undefined ? (enable_morning_grace ? 1 : 0) : 1,
      enable_short_leave !== undefined ? (enable_short_leave ? 1 : 0) : 1,
      enable_half_day_calc !== undefined ? (enable_half_day_calc ? 1 : 0) : 1,
      enable_overtime !== undefined ? (enable_overtime ? 1 : 0) : 1,
      cleanRulePriority,
      work_days.trim(), 
      color || '#2563eb', 
      is_default ? 1 : 0,
      targetOrg
    ]);

    // Push new shift to Firestore in background
    const createdShift = await dbGet(`SELECT * FROM working_shifts WHERE id = ?`, [result.lastID]);
    if (createdShift) {
      firebaseService.pushWorkingShiftToCloud(createdShift, targetOrg).catch(e => {
        console.warn('[FIREBASE] Background push shift notice:', e.message);
      });
    }

    res.json({ success: true, id: result.lastID, message: 'Working shift created successfully', org_id: targetOrg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/shifts/:id', async (req, res) => {
  try {
    const shiftId = parseInt(req.params.id, 10);
    const { 
      name, 
      start_time, 
      end_time, 
      grace_period_mins, 
      monthly_grace_days,
      late_cover_end,
      half_day_hours, 
      late_half_day_hours,
      full_day_hours, 
      monthly_short_leaves,
      morning_short_leave_start,
      morning_short_leave_end,
      evening_short_leave_start,
      evening_short_leave_end,
      disallow_grace_and_short_leave_same_day,
      ot_min_mins,
      ot_step_mins,
      enable_morning_grace,
      enable_short_leave,
      enable_half_day_calc,
      enable_overtime,
      rule_priority,
      work_days, 
      color, 
      is_default,
      org_id
    } = req.body;

    const ALLOWED_RULE_KEYS = ['morning_grace', 'short_leave', 'half_day', 'overtime'];
    const normalizeRulePriority = (raw) => {
      const list = Array.isArray(raw) ? raw : String(raw || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      const out = [];
      for (const k of list) {
        if (ALLOWED_RULE_KEYS.includes(k) && !out.includes(k)) out.push(k);
      }
      for (const k of ALLOWED_RULE_KEYS) {
        if (!out.includes(k)) out.push(k);
      }
      return out.join(',');
    };
    const cleanRulePriority = rule_priority !== undefined ? normalizeRulePriority(rule_priority) : null;

    const existingShift = await dbGet(`SELECT * FROM working_shifts WHERE id = ?`, [shiftId]);
    if (!existingShift) {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }

    const targetOrg = (org_id || existingShift.org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    if (is_default) {
      await dbRun(`UPDATE working_shifts SET is_default = 0 WHERE (UPPER(org_id) = ? OR org_id = 'DEFAULT')`, [targetOrg]);
    }

    await dbRun(`
      UPDATE working_shifts SET
        name = COALESCE(?, name),
        start_time = COALESCE(?, start_time),
        end_time = COALESCE(?, end_time),
        grace_period_mins = COALESCE(?, grace_period_mins),
        monthly_grace_days = COALESCE(?, monthly_grace_days),
        late_cover_end = COALESCE(?, late_cover_end),
        half_day_hours = COALESCE(?, half_day_hours),
        late_half_day_hours = COALESCE(?, late_half_day_hours),
        full_day_hours = COALESCE(?, full_day_hours),
        monthly_short_leaves = COALESCE(?, monthly_short_leaves),
        morning_short_leave_start = COALESCE(?, morning_short_leave_start),
        morning_short_leave_end = COALESCE(?, morning_short_leave_end),
        evening_short_leave_start = COALESCE(?, evening_short_leave_start),
        evening_short_leave_end = COALESCE(?, evening_short_leave_end),
        disallow_grace_and_short_leave_same_day = COALESCE(?, disallow_grace_and_short_leave_same_day),
        ot_min_mins = COALESCE(?, ot_min_mins),
        ot_step_mins = COALESCE(?, ot_step_mins),
        enable_morning_grace = COALESCE(?, enable_morning_grace),
        enable_short_leave = COALESCE(?, enable_short_leave),
        enable_half_day_calc = COALESCE(?, enable_half_day_calc),
        enable_overtime = COALESCE(?, enable_overtime),
        rule_priority = COALESCE(?, rule_priority),
        work_days = COALESCE(?, work_days),
        color = COALESCE(?, color),
        is_default = COALESCE(?, is_default),
        org_id = COALESCE(?, org_id),
        sync_status = 'PENDING',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      name ? name.trim() : null,
      start_time ? start_time.trim() : null,
      end_time ? end_time.trim() : null,
      grace_period_mins !== undefined ? parseInt(grace_period_mins, 10) : null,
      monthly_grace_days !== undefined ? parseInt(monthly_grace_days, 10) : null,
      late_cover_end !== undefined ? (late_cover_end ? 1 : 0) : null,
      half_day_hours !== undefined ? parseFloat(half_day_hours) : null,
      late_half_day_hours !== undefined ? parseFloat(late_half_day_hours) : null,
      full_day_hours !== undefined ? parseFloat(full_day_hours) : null,
      monthly_short_leaves !== undefined ? parseInt(monthly_short_leaves, 10) : null,
      morning_short_leave_start ? morning_short_leave_start.trim() : null,
      morning_short_leave_end ? morning_short_leave_end.trim() : null,
      evening_short_leave_start ? evening_short_leave_start.trim() : null,
      evening_short_leave_end ? evening_short_leave_end.trim() : null,
      disallow_grace_and_short_leave_same_day !== undefined ? (disallow_grace_and_short_leave_same_day ? 1 : 0) : null,
      ot_min_mins !== undefined ? parseInt(ot_min_mins, 10) : null,
      ot_step_mins !== undefined ? parseInt(ot_step_mins, 10) : null,
      enable_morning_grace !== undefined ? (enable_morning_grace ? 1 : 0) : null,
      enable_short_leave !== undefined ? (enable_short_leave ? 1 : 0) : null,
      enable_half_day_calc !== undefined ? (enable_half_day_calc ? 1 : 0) : null,
      enable_overtime !== undefined ? (enable_overtime ? 1 : 0) : null,
      cleanRulePriority,
      work_days ? work_days.trim() : null,
      color || null,
      is_default !== undefined ? (is_default ? 1 : 0) : null,
      targetOrg,
      shiftId
    ]);

    // Push updated shift to Firestore in background
    const updatedShift = await dbGet(`SELECT * FROM working_shifts WHERE id = ?`, [shiftId]);
    if (updatedShift) {
      firebaseService.pushWorkingShiftToCloud(updatedShift, targetOrg).catch(e => {
        console.warn('[FIREBASE] Background push updated shift notice:', e.message);
      });
    }

    res.json({ success: true, message: 'Working shift updated successfully', org_id: targetOrg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/shifts/:id', async (req, res) => {
  try {
    const shiftId = parseInt(req.params.id, 10);
    const shift = await dbGet(`SELECT * FROM working_shifts WHERE id = ?`, [shiftId]);
    if (!shift) {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }
    if (shift.is_default || shiftId === 1) {
      return res.status(400).json({ success: false, error: 'Cannot delete the default working shift' });
    }

    // Reassign employees to default shift (1)
    await dbRun(`UPDATE employees SET shift_id = 1 WHERE shift_id = ?`, [shiftId]);
    await dbRun(`DELETE FROM working_shifts WHERE id = ?`, [shiftId]);

    // Delete shift from Firestore in background
    firebaseService.deleteWorkingShiftFromCloud(shiftId, shift.org_id).catch(e => {
      console.warn('[FIREBASE] Background delete shift notice:', e.message);
    });

    res.json({ success: true, message: 'Shift deleted, assigned employees moved to default shift' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Trigger shifts sync under partition
router.post('/shifts/sync', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const direction = req.body.direction || 'two_way';
    const result = await firebaseService.syncWorkingShifts({ orgId, direction });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Holidays CRUD
// 10.0 Holiday Sample Template Download (CSV / Excel)
router.get('/holidays/sample-template', async (req, res) => {
  try {
    const format = (req.query.format || 'csv').toLowerCase();

    // Check if official data file exists, else use standard reference holidays
    let sampleRows = [];
    const holidaysCsvPath = path.join(__dirname, '..', 'data', 'holidays_2026.csv');
    if (fs.existsSync(holidaysCsvPath)) {
      try {
        const rawContent = fs.readFileSync(holidaysCsvPath, 'utf8');
        const workbook = XLSX.read(rawContent, { type: 'string', raw: true });
        const sheetName = workbook.SheetNames[0];
        sampleRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '', raw: false });
      } catch (e) {
        sampleRows = [];
      }
    }

    if (!sampleRows || sampleRows.length === 0) {
      sampleRows = [
        {
          'Date': '2026-01-03',
          'Day': 'Saturday',
          'Holiday Description': 'Duruthu Full Moon Poya Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'False'
        },
        {
          'Date': '2026-01-15',
          'Day': 'Thursday',
          'Holiday Description': 'Tamil Thai Pongal Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        },
        {
          'Date': '2026-02-04',
          'Day': 'Wednesday',
          'Holiday Description': 'National Independence Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        },
        {
          'Date': '2026-04-13',
          'Day': 'Monday',
          'Holiday Description': 'Day prior to Sinhala & Tamil New Year Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        },
        {
          'Date': '2026-04-14',
          'Day': 'Tuesday',
          'Holiday Description': 'Sinhala & Tamil New Year Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        },
        {
          'Date': '2026-05-01',
          'Day': 'Friday',
          'Holiday Description': 'May Day (International Workers\' Day)',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        },
        {
          'Date': '2026-05-02',
          'Day': 'Saturday',
          'Holiday Description': 'Vesak Full Moon Poya Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'False'
        },
        {
          'Date': '2026-12-25',
          'Day': 'Friday',
          'Holiday Description': 'Christmas Day',
          'Bank Holiday': 'True',
          'Public Holiday': 'True',
          'Mercantile Holiday': 'True'
        }
      ];
    }

    if (format === 'xlsx') {
      const worksheet = XLSX.utils.json_to_sheet(sampleRows);
      worksheet['!cols'] = [
        { wch: 14 },
        { wch: 14 },
        { wch: 45 },
        { wch: 15 },
        { wch: 15 },
        { wch: 18 }
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Official_Holidays');
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="SpeedFace_Official_Holidays_Template.xlsx"');
      return res.send(buffer);
    } else {
      const worksheet = XLSX.utils.json_to_sheet(sampleRows);
      const csv = XLSX.utils.sheet_to_csv(worksheet);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="SpeedFace_Official_Holidays_Template.csv"');
      return res.send(csv);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/holidays', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const holidays = await getHolidaysByOrg(orgId);
    res.json({ success: true, holidays });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/holidays', async (req, res) => {
  try {
    const {
      name,
      holiday_date,
      holiday_type = 'Public Holiday',
      is_recurring = 0,
      bank_holiday = 0,
      public_holiday = 1,
      mercantile_holiday = 0,
      org_id
    } = req.body;

    if (!name || !holiday_date) {
      return res.status(400).json({ success: false, error: 'Holiday name and date are required' });
    }

    const targetOrg = (org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    const result = await dbRun(`
      INSERT OR REPLACE INTO holidays (name, holiday_date, holiday_type, bank_holiday, public_holiday, mercantile_holiday, is_recurring, org_id, sync_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `, [
      name.trim(),
      holiday_date.trim(),
      holiday_type.trim(),
      bank_holiday ? 1 : 0,
      public_holiday ? 1 : 0,
      mercantile_holiday ? 1 : 0,
      is_recurring ? 1 : 0,
      targetOrg
    ]);

    // Push new holiday to Firestore in background
    const newHoliday = {
      id: result.lastID,
      name: name.trim(),
      holiday_date: holiday_date.trim(),
      holiday_type: holiday_type.trim(),
      bank_holiday: bank_holiday ? 1 : 0,
      public_holiday: public_holiday ? 1 : 0,
      mercantile_holiday: mercantile_holiday ? 1 : 0,
      is_recurring: is_recurring ? 1 : 0,
      org_id: targetOrg
    };
    firebaseService.pushHolidayToCloud(newHoliday, targetOrg).catch(e => {
      console.warn('[FIREBASE] Background push holiday notice:', e.message);
    });

    res.json({ success: true, message: 'Holiday saved successfully', org_id: targetOrg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/holidays/parse', async (req, res) => {
  try {
    const { csvText, fileData } = req.body;
    let list = [];

    if (fileData) {
      const base64Content = fileData.includes(',') ? fileData.split(',')[1] : fileData;
      const buffer = Buffer.from(base64Content, 'base64');
      list = parseHolidaysInput(buffer);
    } else if (csvText) {
      list = parseHolidaysInput(csvText);
    } else {
      return res.status(400).json({ success: false, error: 'No file data or CSV text provided' });
    }

    res.json({
      success: true,
      count: list.length,
      holidays: list
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/holidays/upload', async (req, res) => {
  try {
    const { csvText, fileData, holidays: preParsed, replaceExisting = false, org_id } = req.body;
    let list = [];

    if (Array.isArray(preParsed) && preParsed.length > 0) {
      list = preParsed;
    } else if (fileData) {
      const base64Content = fileData.includes(',') ? fileData.split(',')[1] : fileData;
      const buffer = Buffer.from(base64Content, 'base64');
      list = parseHolidaysInput(buffer);
    } else if (csvText) {
      list = parseHolidaysInput(csvText);
    } else {
      return res.status(400).json({ success: false, error: 'No file data, CSV text, or holiday records provided' });
    }

    if (!list || list.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid holiday records found in upload' });
    }

    const targetOrg = (org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

    if (replaceExisting) {
      await dbRun(`DELETE FROM holidays WHERE (UPPER(org_id) = ? OR org_id = 'DEFAULT')`, [targetOrg]);
    }

    let insertedCount = 0;
    for (const h of list) {
      if (!h.name || !h.holiday_date) continue;
      await dbRun(`
        INSERT OR REPLACE INTO holidays (name, holiday_date, holiday_type, bank_holiday, public_holiday, mercantile_holiday, is_recurring, org_id, sync_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
      `, [
        h.name.trim(),
        h.holiday_date.trim(),
        (h.holiday_type || 'Public Holiday').trim(),
        h.bank_holiday ? 1 : 0,
        h.public_holiday !== undefined ? (h.public_holiday ? 1 : 0) : 1,
        h.mercantile_holiday ? 1 : 0,
        h.is_recurring ? 1 : 0,
        targetOrg
      ]);
      insertedCount++;
    }

    // Trigger cloud upload for new holidays in background
    firebaseService.syncHolidays({ orgId: targetOrg, direction: 'upload' }).catch(e => {
      console.warn('[FIREBASE] Background holidays upload sync notice:', e.message);
    });

    res.json({
      success: true,
      message: `Successfully processed and saved ${insertedCount} holidays.`,
      count: insertedCount,
      org_id: targetOrg
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/holidays/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const holiday = await dbGet(`SELECT * FROM holidays WHERE id = ?`, [id]);
    if (!holiday) {
      return res.status(404).json({ success: false, error: 'Holiday not found' });
    }

    await dbRun(`DELETE FROM holidays WHERE id = ?`, [id]);

    // Delete from Firestore in background
    firebaseService.deleteHolidayFromCloud(holiday, holiday.org_id).catch(e => {
      console.warn('[FIREBASE] Background delete holiday notice:', e.message);
    });

    res.json({ success: true, message: 'Holiday removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Trigger holidays sync under partition
router.post('/holidays/sync', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const direction = req.body.direction || 'two_way';
    const result = await firebaseService.syncHolidays({ orgId, direction });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Trigger combined two-way sync for both Shifts and Holidays under partition
router.post('/firebase/sync-shifts-holidays', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const direction = req.body.direction || 'two_way';
    const result = await firebaseService.twoWaySyncShiftsAndHolidays({ orgId, direction });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Push all customized employees to SpeedFace device in batch
router.post('/employees/sync-all', async (req, res) => {
  try {
    if (config.isCloudDeploy) {
      return res.json({
        success: false,
        cloudMode: true,
        message: 'Direct terminal push is disabled in Cloud Deploy mode. Attendance data and employee directories are managed via Google Cloud Firestore.'
      });
    }

    const reqOrgId = (req.body?.orgId && String(req.body.orgId).trim().toUpperCase() !== 'ALL')
      ? String(req.body.orgId).trim().toUpperCase()
      : await resolveActiveOrgId(req);
    const primary = await resolvePrimaryDeviceTarget(reqOrgId);

    const employees = await dbAll(
      `SELECT * FROM employees WHERE UPPER(TRIM(COALESCE(org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ? AND name IS NOT NULL AND name != ''`,
      [reqOrgId]
    );
    if (!employees || employees.length === 0) {
      return res.json({ success: true, count: 0, message: 'No employee names configured yet to sync' });
    }

    const client = new SpeedFaceClient(primary.ip, primary.port || 4370, 10000, primary.localAddress || null);
    const result = await client.setUsersBatch(employees);

    res.json({
      success: true,
      count: result.count,
      message: `Successfully synced ${result.count} employee(s) to SpeedFace terminal!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Local network IPs for SpeedFace Cloud Server setup
router.get('/network-ips', async (req, res) => {
  try {
    const ipSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_ip'`);
    const deviceIp = ipSetting ? ipSetting.value : '192.168.10.15';
    const ips = getLocalIps(deviceIp);
    res.json({
      success: true,
      serverPort: 8088,
      ips
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Network interfaces list with active selection and subnet matching
router.get('/network-interfaces', async (req, res) => {
  try {
    const ipSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_ip'`);
    const ifaceSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface'`);
    const ifaceIpSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface_ip'`);

    const deviceIp = ipSetting ? ipSetting.value : '192.168.10.15';
    const interfaces = getLocalIps(deviceIp);

    let selectedInterface = ifaceSetting ? ifaceSetting.value : '';
    let selectedInterfaceIp = ifaceIpSetting ? ifaceIpSetting.value : '';

    // Check if currently saved IP is still valid on this machine
    const isSavedIpActive = selectedInterfaceIp && interfaces.some(i => i.ip === selectedInterfaceIp);
    if (!isSavedIpActive && interfaces.length > 0) {
      const bestMatch = interfaces.find(i => i.inSameSubnet) || interfaces[0];
      selectedInterface = bestMatch.name;
      selectedInterfaceIp = bestMatch.ip;
      // Auto-update DB settings to keep them fresh
      try {
        await dbRun(`UPDATE settings SET value = ? WHERE key = 'network_interface'`, [selectedInterface]);
        await dbRun(`UPDATE settings SET value = ? WHERE key = 'network_interface_ip'`, [selectedInterfaceIp]);
      } catch (e) {}
    }

    res.json({
      success: true,
      interfaces,
      selectedInterface,
      selectedInterfaceIp,
      deviceIp,
      serverPort: 8088
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Test connection on specific network interface
router.post('/network-interfaces/test', async (req, res) => {
  try {
    const body = req.body || {};
    const ipSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_ip'`);
    const portSetting = await dbGet(`SELECT value FROM settings WHERE key = 'device_port'`);
    const ifaceIpSetting = await dbGet(`SELECT value FROM settings WHERE key = 'network_interface_ip'`);

    const deviceIp = body.deviceIp || (ipSetting ? ipSetting.value : '192.168.10.15');
    const port = parseInt(body.port || (portSetting ? portSetting.value : 4370), 10);
    const interfaceIp = body.interfaceIp || (ifaceIpSetting ? ifaceIpSetting.value : null);

    const client = new SpeedFaceClient(deviceIp, port, 4000, interfaceIp);
    const result = await client.testConnection();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Settings management (partition-scoped for organization/device/sync settings)
router.get('/settings', async (req, res) => {
  try {
    const orgId = await resolveActiveOrgId(req);
    const rows = await dbAll(`SELECT key, value FROM settings`);
    const globalSettings = {};
    rows.forEach(r => { globalSettings[r.key] = r.value; });

    if (orgId && orgId !== 'ALL') {
      const partSettings = await getPartitionSettingsMap(orgId);
      const partRow = await getPartitionById(orgId).catch(() => null);

      // Start from non-org global settings (network interface, etc.) and layer ONLY this partition's settings
      const settings = {};
      for (const [k, v] of Object.entries(globalSettings)) {
        if (!PARTITION_SETTING_KEYS.includes(k)) {
          settings[k] = v;
        }
      }

      // Clean per-partition defaults (never leak another partition's letterhead/address/phone/logo!)
      const defaultOrgName = (partRow && partRow.org_name) ? partRow.org_name : orgId.replace(/_/g, ' ');
      settings.firestore_org_id = orgId;
      settings.firestore_org_name = partSettings.firestore_org_name || partSettings.org_name || defaultOrgName;
      settings.org_name = partSettings.org_name || partSettings.firestore_org_name || defaultOrgName;
      settings.org_subtitle = partSettings.org_subtitle || '';
      settings.org_address = partSettings.org_address || '';
      settings.org_phone = partSettings.org_phone || '';
      settings.org_email = partSettings.org_email || '';
      settings.org_website = partSettings.org_website || '';
      settings.org_footer = partSettings.org_footer || 'SpeedFace-V5L Automated Biometric Attendance & Payroll System';
      settings.org_logo = partSettings.org_logo || '';
      settings.device_ip = partSettings.device_ip || '192.168.10.15';
      settings.device_port = partSettings.device_port || '4370';
      settings.auto_sync_interval = partSettings.auto_sync_interval || '60';
      settings.auto_sync_enabled = partSettings.auto_sync_enabled !== undefined ? partSettings.auto_sync_enabled : 'true';
      settings.firestore_enabled = partSettings.firestore_enabled !== undefined ? partSettings.firestore_enabled : (globalSettings.firestore_enabled || '1');
      settings.firestore_auto_sync = partSettings.firestore_auto_sync !== undefined ? partSettings.firestore_auto_sync : (globalSettings.firestore_auto_sync || '1');
      settings.firestore_sync_interval = partSettings.firestore_sync_interval || globalSettings.firestore_sync_interval || '60';
      settings.session_idle_timeout_mins = partSettings.session_idle_timeout_mins !== undefined ? partSettings.session_idle_timeout_mins : '5';

      return res.json({ success: true, orgId, settings });
    }

    res.json({ success: true, orgId, settings: globalSettings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/settings', async (req, res) => {
  try {
    const body = req.body || {};
    const orgId = await resolveActiveOrgId(req);
    const hasSpecificOrg = Boolean(orgId && orgId !== 'ALL');

    const globalOnlyKeys = ['network_interface', 'network_interface_ip'];
    const partitionScopedKeys = [
      'device_ip', 'device_port', 'auto_sync_interval', 'auto_sync_enabled',
      'org_name', 'org_subtitle', 'org_address', 'org_phone', 'org_email', 'org_website', 'org_footer', 'org_logo',
      'session_idle_timeout_mins', 'firestore_org_name', 'firestore_enabled', 'firestore_auto_sync', 'firestore_sync_interval'
    ];

    for (const key of globalOnlyKeys) {
      if (body[key] !== undefined) {
        await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`, [key, String(body[key]).trim()]);
      }
    }

    const partUpdates = {};
    for (const key of partitionScopedKeys) {
      if (body[key] !== undefined) {
        partUpdates[key] = String(body[key]).trim();
      }
    }
    if (partUpdates.org_name && !partUpdates.firestore_org_name) {
      partUpdates.firestore_org_name = partUpdates.org_name;
    }

    if (hasSpecificOrg && Object.keys(partUpdates).length > 0) {
      await upsertPartitionSettings(orgId, partUpdates);
      if (partUpdates.org_name) {
        await savePartition({ org_id: orgId, org_name: partUpdates.org_name }).catch(() => {});
      }
      // Mirror to legacy settings table only if this orgId is currently the server's active org
      const activeRow = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
      if (!activeRow || String(activeRow.value || '').trim().toUpperCase() === orgId) {
        for (const [k, v] of Object.entries(partUpdates)) {
          await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`, [k, v]);
        }
      }
    } else {
      for (const [k, v] of Object.entries(partUpdates)) {
        await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`, [k, v]);
      }
    }

    if (body.auto_sync_enabled !== undefined) {
      if (String(body.auto_sync_enabled) === 'false') {
        stopAutoSync();
      } else {
        startAutoSync(parseInt(body.auto_sync_interval || '60', 10));
      }
    }

    const partSettings = hasSpecificOrg ? await getPartitionSettingsMap(orgId) : {};
    const rows = await dbAll(`SELECT key, value FROM settings`);
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    Object.assign(settings, partSettings);

    // Trigger instant check on newly saved interface & IP in background
    setTimeout(() => {
      checkDeviceHealth(settings.device_ip, settings.device_port, settings.network_interface_ip).catch(() => {});
    }, 100);

    // Push updated partition settings to Cloud Firestore strictly for this orgId
    let cloudSync = null;
    if (hasSpecificOrg && Object.keys(partUpdates).length > 0) {
      try {
        cloudSync = await firebaseService.syncSettings({ orgId, direction: 'upload' });
      } catch (cloudErr) {
        logger.warn('SETTINGS_CLOUD_SYNC', `Failed to push settings to cloud: ${cloudErr.message}`);
      }
    }

    res.json({ success: true, orgId, message: 'Settings saved successfully', settings, cloudSync });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// System Licensing & Activation Routes
// -------------------------------------------------------------

// GET /license/status - Get current license status and remaining days (auto-syncs from cloud partition when expired or ?sync=1)
const lastAutoLicenseCloudSync = new Map();
router.get('/license/status', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const forceSync = req.query.sync === '1' || req.query.sync === 'true';
    let status = await getStoredLicenseStatus(orgId, true);

    const cacheKey = String(orgId || status?.orgId || 'DEFAULT').trim().toUpperCase();
    const lastTried = lastAutoLicenseCloudSync.get(cacheKey) || 0;
    const shouldTryCloudSync = forceSync || (!status?.valid && (Date.now() - lastTried > 15000));

    let syncResult = null;
    if (shouldTryCloudSync) {
      lastAutoLicenseCloudSync.set(cacheKey, Date.now());
      try {
        syncResult = await Promise.race([
          firebaseService.syncPartitionLicense({ orgId: orgId || status?.orgId, direction: 'two_way' }),
          new Promise((resolve) => setTimeout(() => resolve({ success: false, timedOut: true }), 4000))
        ]);
        if (syncResult && syncResult.downloaded > 0) {
          status = await getStoredLicenseStatus(orgId, true);
        }
      } catch (syncErr) {
        syncResult = { success: false, error: syncErr.message };
      }
    }

    res.json({ success: true, license: status, cloudSync: syncResult });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /license/sync - Explicitly two-way synchronize license between Cloud Partition and Local SQLite
router.post('/license/sync', async (req, res) => {
  try {
    const orgId = req.body?.orgId || req.query?.orgId || req.headers['x-organization-id'];
    const direction = req.body?.direction || 'two_way';
    const syncResult = await firebaseService.syncPartitionLicense({ orgId, direction });
    const status = await getStoredLicenseStatus(orgId, true);
    res.json({
      success: Boolean(syncResult && syncResult.success),
      message: syncResult?.message || (syncResult?.error ? `Cloud sync failed: ${syncResult.error}` : 'License sync completed.'),
      sync: syncResult,
      license: status
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /license/generate - Generate cryptographically signed license for a specific timeframe
router.post('/license/generate', async (req, res) => {
  try {
    const {
      orgId,
      orgName,
      plan = 'Enterprise Edition',
      timeFrame,
      durationDays,
      validFrom,
      validUntil,
      maxEmployees,
      maxDevices
    } = req.body;

    let computedDays = parseInt(durationDays, 10) || 0;
    if (!computedDays) {
      if (timeFrame === '30' || timeFrame === '1m') computedDays = 30;
      else if (timeFrame === '90' || timeFrame === '3m') computedDays = 90;
      else if (timeFrame === '180' || timeFrame === '6m') computedDays = 180;
      else if (timeFrame === '365' || timeFrame === '1y') computedDays = 365;
      else if (timeFrame === '730' || timeFrame === '2y') computedDays = 730;
      else if (timeFrame === 'lifetime' || timeFrame === '3650') computedDays = 3650;
      else computedDays = 365;
    }

    const result = generateLicense({
      orgId: (orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase(),
      orgName: orgName || 'Divisional Secretariat Office Lunugamwehera',
      plan,
      durationDays: computedDays,
      validFrom,
      validUntil,
      maxEmployees,
      maxDevices
    });

    res.json({
      success: true,
      message: `License generated successfully for ${result.payload.durationDays} days.`,
      license: result
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /license/activate - Upload license file or paste license key to activate system
router.post('/license/activate', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'];
    let content = req.body.licenseText || '';

    if (req.body.fileData) {
      const b64 = req.body.fileData.includes(',') ? req.body.fileData.split(',')[1] : req.body.fileData;
      content = Buffer.from(b64, 'base64').toString('utf8');
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'No license key or file data provided.' });
    }

    const result = await activateLicense(content, orgId);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /license/download - Download active license as a .lic file
router.get('/license/download', async (req, res) => {
  try {
    const row = await dbGet(`SELECT value FROM settings WHERE key = 'system_license_data'`);
    if (!row || !row.value) {
      return res.status(404).json({ success: false, error: 'No license currently installed to download.' });
    }

    const orgId = req.query.orgId || 'attendance_system';
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="speedface_license_${orgId.toLowerCase()}.lic"`);
    res.send(row.value);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. Sync History Logs
router.get('/sync-logs', async (req, res) => {
  try {
    const logs = await dbAll(`SELECT * FROM sync_logs ORDER BY created_at DESC LIMIT 30`);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Production System Diagnostics & Backups
router.get('/system/logs', (req, res) => {
  try {
    const limit = parseInt(req.query.limit || '100', 10);
    const logs = logger.getRecentLogs(limit);
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/system/backups', (req, res) => {
  try {
    if (!fs.existsSync(config.backupDir)) {
      return res.json({ success: true, backups: [] });
    }
    const files = fs.readdirSync(config.backupDir)
      .filter(f => f.startsWith('attendance_backup_') && f.endsWith('.db'))
      .map(f => {
        const fullPath = path.join(config.backupDir, f);
        const stats = fs.statSync(fullPath);
        return {
          filename: f,
          sizeBytes: stats.size,
          sizeFormatted: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
          createdAt: stats.mtime.toISOString(),
          createdAtFormatted: stats.mtime.toLocaleString()
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, count: files.length, backups: files });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/system/backups/create', async (req, res) => {
  try {
    const result = await runDatabaseBackup();
    if (result.success) {
      res.json({ success: true, message: `Backup created successfully: ${result.filename}`, backup: result });
    } else {
      res.status(500).json({ success: false, error: result.error || 'Failed to create backup' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/system/backups/download/:filename', (req, res) => {
  try {
    const rawFilename = req.params.filename;
    // Security check against directory traversal
    const safeFilename = path.basename(rawFilename);
    const fullPath = path.join(config.backupDir, safeFilename);

    if (!fs.existsSync(fullPath) || !safeFilename.endsWith('.db')) {
      return res.status(404).json({ success: false, error: 'Backup file not found' });
    }

    res.download(fullPath, safeFilename);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// API SERVICE - INTEGRATION REST ENDPOINTS
// =========================================================================

/**
 * GET /api/v1/docs & GET /api/v1
 * Returns metadata and schema documentation for available REST endpoints.
 */
router.get(['/v1', '/v1/docs'], (req, res) => {
  const category = (req.query.category || 'all').toLowerCase();
  let list = API_ENDPOINTS;
  if (category && category !== 'all') {
    list = list.filter(e => e.category.toLowerCase() === category);
  }
  res.json({
    success: true,
    service: 'SpeedFace-V5L Full Attendance & Device API Gateway',
    version: '2.0.0',
    description: 'RESTful API for accessing employee profiles, shifts, calculated attendance records, SpeedFace terminal hardware control, time sync, and cloud services.',
    totalEndpoints: list.length,
    endpoints: list
  });
});

/**
 * GET /api/v1/users & GET /api/users
 * Returns list of all users with full profile details, assigned shift details,
 * active status, and overall punch statistics.
 */
router.get(['/v1/users', '/users'], async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    // Filter by organization partition
    const reqOrgId = getRequestedOrgId(req);
    if (reqOrgId && reqOrgId !== 'ALL') {
      conditions.push(`UPPER(TRIM(COALESCE(e.org_id, 'DSOFFICE_LUNUGAMWEHERA'))) = ?`);
      params.push(reqOrgId);
    }

    // Filter by status
    const status = (req.query.status || 'all').toLowerCase();
    if (status === 'active') {
      conditions.push('COALESCE(e.is_active, 1) = 1');
    } else if (status === 'inactive') {
      conditions.push('COALESCE(e.is_active, 1) = 0');
    }

    // Filter by department
    if (req.query.department) {
      conditions.push('e.department = ?');
      params.push(req.query.department);
    }

    // Filter by search
    if (req.query.search) {
      conditions.push('(e.user_id LIKE ? OR e.name LIKE ? OR e.employee_service_id LIKE ? OR e.nic LIKE ? OR e.phone LIKE ? OR e.email LIKE ?)');
      const term = `%${req.query.search.trim()}%`;
      params.push(term, term, term, term, term, term);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count matching filters
    const countSql = `SELECT COUNT(*) as total FROM employees e ${whereSql}`;
    const countRow = await dbGet(countSql, params);
    const total = countRow ? countRow.total : 0;

    // Pagination
    const page = parseInt(req.query.page, 10);
    const limit = parseInt(req.query.limit, 10);
    let paginationSql = '';
    const queryParams = [...params];

    if (!isNaN(page) && !isNaN(limit) && page > 0 && limit > 0) {
      const offset = (page - 1) * limit;
      paginationSql = 'LIMIT ? OFFSET ?';
      queryParams.push(limit, offset);
    }

    const sql = `
      SELECT 
        e.user_id, e.name, e.department, e.role, e.card_no, e.email, e.phone, e.photo,
        e.employee_service_id, e.nic, e.title, e.first_name, e.last_name, e.gender, 
        e.birthday, e.appointment_date, e.employment_status, e.order_by_id,
        COALESCE(e.is_active, 1) as is_active,
        e.created_at, e.updated_at,
        e.leave_category_id, lc.name as leave_category_name, lc.color as leave_category_color, s.id as shift_id, s.name as shift_name, s.start_time as shift_start, s.end_time as shift_end,
        s.grace_period_mins, s.monthly_grace_days, s.half_day_hours, s.full_day_hours,
        s.monthly_short_leaves, s.work_days, s.color as shift_color, s.enable_overtime,
        COALESCE(att.total_punches, 0) as total_punches,
        att.first_punch, att.last_punch
      FROM employees e
      LEFT JOIN working_shifts s ON COALESCE(e.shift_id, 1) = s.id
      LEFT JOIN leave_categories lc ON COALESCE(e.leave_category_id, 1) = lc.id
      LEFT JOIN (
        SELECT user_id, COUNT(*) as total_punches, MIN(punch_time) as first_punch, MAX(punch_time) as last_punch
        FROM attendance_records
        GROUP BY user_id
      ) att ON e.user_id = att.user_id
      ${whereSql}
      ORDER BY CAST(e.user_id AS INTEGER) ASC
      ${paginationSql}
    `;

    const rows = await dbAll(sql, queryParams);

    const users = rows.map(r => ({
      user_id: r.user_id,
      name: r.name,
      title: r.title || null,
      first_name: r.first_name || null,
      last_name: r.last_name || null,
      department: r.department || 'General',
      role: r.role || 'Staff',
      employee_service_id: r.employee_service_id || null,
      nic: r.nic || null,
      gender: r.gender || null,
      birthday: r.birthday || null,
      appointment_date: r.appointment_date || null,
      employment_status: r.employment_status || null,
      order_by_id: r.order_by_id || null,
      phone: r.phone || null,
      email: r.email || null,
      card_no: r.card_no || null,
      photo: r.photo || null,
      is_active: Boolean(r.is_active),
      shift: {
        id: r.shift_id || 1,
        name: r.shift_name || 'General Shift',
        start_time: r.shift_start || '08:30',
        end_time: r.shift_end || '16:15',
        grace_period_mins: r.grace_period_mins !== undefined ? r.grace_period_mins : 30,
        monthly_grace_days: r.monthly_grace_days !== undefined ? r.monthly_grace_days : 2,
        monthly_short_leaves: r.monthly_short_leaves !== undefined ? r.monthly_short_leaves : 2,
        half_day_hours: r.half_day_hours !== undefined ? r.half_day_hours : 3.5,
        full_day_hours: r.full_day_hours !== undefined ? r.full_day_hours : 7.75,
        enable_overtime: Boolean(r.enable_overtime !== 0),
        work_days: r.work_days || '1,2,3,4,5'
      },
      attendance_summary: {
        total_punches: r.total_punches,
        first_punch: r.first_punch || null,
        last_punch: r.last_punch || null
      },
      created_at: r.created_at,
      updated_at: r.updated_at
    }));

    const response = {
      success: true,
      total,
      count: users.length,
      filters: {
        status,
        department: req.query.department || null,
        search: req.query.search || null
      },
      users
    };

    if (!isNaN(page) && !isNaN(limit) && page > 0 && limit > 0) {
      response.pagination = {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    }

    res.json(response);
  } catch (err) {
    logger.error('API_USERS', `Failed to retrieve users: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/v1/users/:userId/attendance & aliases
 * Returns calculated attendance records and period totals for the given user ID.
 */
router.get([
  '/v1/users/:userId/attendance',
  '/users/:userId/attendance',
  '/attendance/user/:userId'
], async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }

    const attendanceData = await getUserCalculatedAttendance(userId, req.query);
    if (!attendanceData) {
      return res.status(404).json({
        success: false,
        error: `User with ID '${userId}' not found.`
      });
    }

    res.json(attendanceData);
  } catch (err) {
    logger.error('API_USER_ATTENDANCE', `Failed to calculate attendance for user ${req.params.userId}: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================================
// FIREBASE FIRESTORE CLOUD SYNC & MULTI-ORGANIZATION ROUTES
// ============================================================================

// 1. Get Firebase Status & Stats (scoped to requested orgId)
router.get('/firebase/status', async (req, res) => {
  try {
    const orgId = getRequestedOrgId(req);
    const status = await firebaseService.getStatus(orgId);
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Test Connection to Firestore
router.post('/firebase/test-connection', async (req, res) => {
  try {
    const result = await firebaseService.testConnection();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Save Service Account Key (Upload / Paste)
router.post(['/firebase/upload-key', '/firebase/save-credentials'], async (req, res) => {
  try {
    const keyData = req.body?.keyData || req.body?.serviceAccount || req.body;
    if (!keyData || (typeof keyData === 'object' && Object.keys(keyData).length === 0)) {
      return res.status(400).json({ success: false, error: 'No service account key provided' });
    }

    const result = await firebaseService.saveServiceAccountKey(keyData);
    res.json({
      success: true,
      message: 'Firebase Service Account key installed and verified successfully!',
      ...result
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 4. Update Organization & Automatically Pair with Cloud
router.post('/firebase/config', async (req, res) => {
  try {
    const result = await firebaseService.pairOrganization(req.body);
    if (result && result.success) {
      firebaseService.syncSettings({ direction: 'upload' }).catch(() => {});
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4b. Explicit Pair Organization Endpoint
router.post('/firebase/pair-organization', async (req, res) => {
  try {
    const result = await firebaseService.pairOrganization(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Trigger Immediate Attendance Sync (honors partition's configured date range or optional override)
router.post('/firebase/sync-now', async (req, res) => {
  try {
    const body = req.body || {};
    const limit = body.limit ? parseInt(body.limit, 10) : 500;
    const force = body.force === true;
    const orgId = getRequestedOrgId(req);
    const result = await firebaseService.syncPendingAttendance({
      limit,
      force,
      orgId: (orgId && orgId !== 'ALL') ? orgId : undefined,
      startDate: body.startDate || undefined,
      endDate: body.endDate || undefined,
      daysBack: body.daysBack !== undefined ? body.daysBack : undefined,
      syncRangeMode: body.syncRangeMode || undefined
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Sync Employee Directory
router.post('/firebase/sync-employees', async (req, res) => {
  try {
    const forceAll = req.body?.forceAll === true;
    const orgId = getRequestedOrgId(req);
    const result = await firebaseService.syncEmployees({ forceAll, orgId: (orgId && orgId !== 'ALL') ? orgId : undefined });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Reset Cloud Sync Status (Allows re-uploading records strictly for the active Organization partition & date range)
router.post('/firebase/reset-sync', async (req, res) => {
  try {
    const body = req.body || {};
    const scope = body.scope || 'all';
    const orgId = getRequestedOrgId(req);
    const result = await firebaseService.resetCloudSync(scope, orgId, {
      allHistory: body.allHistory === true,
      startDate: body.startDate || undefined,
      endDate: body.endDate || undefined
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Two-Way Sync for Selected Date Range or Full Sync
router.post('/firebase/two-way-sync', async (req, res) => {
  try {
    const { startDate, endDate, direction, orgId, scope } = req.body || {};
    const resolvedOrgId = orgId || getRequestedOrgId(req) || undefined;
    if (scope === 'all') {
      const result = await firebaseService.syncAllCloudFirst({
        startDate,
        endDate,
        orgId: (resolvedOrgId && resolvedOrgId !== 'ALL') ? resolvedOrgId : undefined,
        direction: direction || 'two_way',
        force: true,
        reason: 'MANUAL_TWO_WAY_FULL'
      });
      return res.json(result);
    }
    const result = await firebaseService.twoWaySync({
      startDate,
      endDate,
      direction: direction || 'two_way',
      orgId: (resolvedOrgId && resolvedOrgId !== 'ALL') ? resolvedOrgId : undefined
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8d. Master Cloud-First Synchronization (honors direction / forceDirection: 'download' | 'upload' | 'two_way')
router.post('/firebase/sync-all', async (req, res) => {
  try {
    const { orgId, daysBack, startDate, endDate, force, reason, direction, forceDirection } = req.body || {};
    const resolvedOrgId = orgId || getRequestedOrgId(req) || undefined;
    const resolvedDirection = direction || forceDirection || 'two_way';
    const result = await firebaseService.syncAllCloudFirst({
      orgId: (resolvedOrgId && resolvedOrgId !== 'ALL') ? resolvedOrgId : undefined,
      daysBack,
      startDate,
      endDate,
      direction: resolvedDirection,
      force: force !== undefined ? Boolean(force) : true,
      reason: reason || 'MANUAL_UI'
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8e. Synchronize Biometric Terminal Fleet with Cloud
router.post('/firebase/sync-terminals', async (req, res) => {
  try {
    const { direction, orgId } = req.body || {};
    const result = await firebaseService.syncTerminals({ direction: direction || 'two_way', orgId });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8f. Synchronize Employee Groups with Cloud
router.post('/firebase/sync-groups', async (req, res) => {
  try {
    const { direction, orgId } = req.body || {};
    const result = await firebaseService.syncEmployeeGroups({ direction: direction || 'two_way', orgId });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Stop active Firestore cloud sync
router.post('/firebase/stop-sync', async (req, res) => {
  try {
    const result = await firebaseService.stopSync();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8b. Synchronize Organization & System Settings with Cloud
router.post('/firebase/sync-settings', async (req, res) => {
  try {
    const { direction, orgId } = req.body || {};
    const result = await firebaseService.syncSettings({ direction: direction || 'two_way', orgId });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8c. Complete Disaster Recovery / Restore Database from Cloud
router.post('/firebase/restore-from-cloud', async (req, res) => {
  try {
    const { fromDate, includeMetadata, includeAttendance, orgId } = req.body || {};
    const result = await firebaseService.restoreDatabaseFromCloud({
      fromDate,
      includeMetadata,
      includeAttendance,
      orgId
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8d. Get Cloud vs Local Diff Summary & Writes Saved
router.get('/firebase/diff-summary', async (req, res) => {
  try {
    const orgId = getRequestedOrgId(req);
    const status = await firebaseService.getStatus(orgId);
    res.json({
      success: true,
      orgId: status.orgId,
      orgName: status.orgName,
      writesSaved: firebaseService.writesSavedCount || 0,
      status
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Stop all synchronizations (both device sync and cloud sync)
router.post('/sync/stop', async (req, res) => {
  try {
    const devRes = await cancelDeviceSync();
    const fbRes = await firebaseService.stopSync();
    res.json({
      success: true,
      message: 'All synchronization processes stopped',
      device: devRes,
      firebase: fbRes
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================================
// SYSTEM AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC) ROUTES
// ============================================================================

// 1. System Login (Supports Firebase Auth ID Token & Organization Credentials)
router.post('/auth/login', async (req, res) => {
  try {
    const { identifier, username, email, password, firebaseIdToken, orgId } = req.body || {};
    const inputIdentifier = identifier || username || email;
    const clientIp = req.ip || req.socket?.remoteAddress || '';
    const lockState = loginLimiter.checkLocked(clientIp, inputIdentifier);
    if (lockState.locked) {
      res.setHeader('Retry-After', String(lockState.retryAfterSec));
      return res.status(429).json({
        success: false,
        error: `Too many failed sign-in attempts. Try again in ${Math.ceil(lockState.retryAfterSec / 60)} minute(s).`,
        code: 'LOGIN_LOCKED',
      });
    }

    const trimmedOrgId = String(orgId || req.body?.organizationId || '').trim();
    if (!trimmedOrgId) {
      return res.status(400).json({ success: false, error: 'Organization Partition ID is required to sign in' });
    }

    // Validate Organization Partition ID against recognized system partitions
    let validOrgs = await getValidOrganizationIds();
    let cleanInputOrg = trimmedOrgId.toUpperCase();
    let isOrgKnown = validOrgs.map(o => o.toUpperCase()).includes(cleanInputOrg);

    // If partition is not yet known locally, attempt on-the-fly cloud sync for this partition
    if (!isOrgKnown) {
      try {
        await firebaseService.syncSystemUsersFromCloud(trimmedOrgId);
        validOrgs = await getValidOrganizationIds();
        isOrgKnown = validOrgs.map(o => o.toUpperCase()).includes(cleanInputOrg);
      } catch (e) {}
    }

    if (!isOrgKnown) {
      return res.status(401).json({
        success: false,
        error: `Invalid Organization Partition ID: "${trimmedOrgId}". This organization partition does not exist in the system.`
      });
    }

    // A. Firebase Auth Token Login
    if (firebaseIdToken) {
      const verifyRes = await firebaseService.verifyFirebaseToken(firebaseIdToken);
      if (verifyRes.success) {
        const decoded = verifyRes.decoded;
        const userEmail = decoded.email || '';
        let existingUser = await getSystemUserByIdentifier(userEmail, trimmedOrgId);

        if (!existingUser) {
          // Check if user is registered under a different partition
          const globalUser = await getSystemUserByIdentifier(userEmail);
          if (globalUser) {
            return res.status(401).json({
              success: false,
              error: `Invalid Organization Partition ID. User "${userEmail}" is registered under partition "${globalUser.org_id}". Please enter partition "${globalUser.org_id}" to sign in.`
            });
          }

          // Auto-provision user under organization
          existingUser = await saveSystemUser({
            uid: decoded.uid,
            email: userEmail,
            username: userEmail.split('@')[0],
            display_name: decoded.name || userEmail.split('@')[0],
            role: decoded.role || 'staff',
            org_id: trimmedOrgId,
            firebase_uid: decoded.uid
          });
        }

        // Resolve true organization display name for cleanInputOrg (never leak previous org's settings!)
        let fbOrgName = cleanInputOrg.replace(/_/g, ' ');
        try {
          const partRow = await getPartitionById(cleanInputOrg);
          const partSettings = await getPartitionSettingsMap(cleanInputOrg, ['org_name', 'firestore_org_name']);
          if (partSettings.org_name || partSettings.firestore_org_name) {
            fbOrgName = partSettings.org_name || partSettings.firestore_org_name;
          } else if (partRow && partRow.org_name) {
            fbOrgName = partRow.org_name;
          } else {
            const cloudMeta = await firebaseService.fetchOrganizationMetadataFromCloud(cleanInputOrg).catch(() => null);
            if (cloudMeta && cloudMeta.orgName) {
              fbOrgName = cloudMeta.orgName;
            }
          }
          await savePartition({ org_id: cleanInputOrg, org_name: fbOrgName }).catch(() => {});
        } catch (e) {}

        const approverCtx = await getApproverAssignmentsForUser(existingUser, cleanInputOrg).catch(() => ({
          employeeUserId: null, department: null, isApprover: false, stage1Departments: [], stage2Departments: []
        }));
        const token = signToken({
          uid: existingUser.uid,
          username: existingUser.username,
          displayName: existingUser.display_name,
          employeeUserId: approverCtx.employeeUserId,
          role: existingUser.role,
          orgId: cleanInputOrg });
        return res.json({
          success: true,
          authType: 'FIREBASE_AUTH',
          token,
          user: {
            uid: existingUser.uid,
            email: existingUser.email,
            username: existingUser.username,
            displayName: existingUser.display_name,
            role: existingUser.role,
            employeeUserId: approverCtx.employeeUserId,
            department: approverCtx.department || 'General',
            approverInfo: {
              isApprover: approverCtx.isApprover,
              stage1Departments: approverCtx.stage1Departments,
              stage2Departments: approverCtx.stage2Departments
            },
            orgId: cleanInputOrg,
            orgName: fbOrgName
          }
        });
      } else {
        return res.status(401).json({ success: false, error: 'Invalid Firebase Auth token: ' + verifyRes.error });
      }
    }

    // B. Organization Credentials Login
    if (!inputIdentifier || !password) {
      return res.status(400).json({ success: false, error: 'Please provide username/email and password' });
    }

    let user = await getSystemUserByIdentifier(inputIdentifier, trimmedOrgId);
    if (!user) {
      // Attempt on-the-fly cloud sync in case user was recently added or modified in Firestore
      try {
        await firebaseService.syncSystemUsersFromCloud(trimmedOrgId);
        user = await getSystemUserByIdentifier(inputIdentifier, trimmedOrgId);
      } catch (e) {}
    }

    if (!user) {
      // Fallback C: Allow Employee / Designated Department Approver login via Employee ID/Service ID/Email + PIN
      const cleanIdent = String(inputIdentifier || '').replace(/^emp_/, '').trim();
      const empMatch = await dbGet(
        `SELECT * FROM employees
         WHERE (UPPER(COALESCE(org_id, ?)) = ? OR org_id IS NULL OR org_id = '')
           AND (
             user_id = ?
             OR LOWER(COALESCE(employee_service_id, '')) = LOWER(?)
             OR (email IS NOT NULL AND email != '' AND email != '-' AND LOWER(email) = LOWER(?))
           )
         LIMIT 1`,
        [cleanInputOrg, cleanInputOrg, cleanIdent, cleanIdent, cleanIdent]
      );

      if (empMatch) {
        let validEmpSecret = false;
        let cloudMobRole = 'employee';
        try {
          await firebaseService.init();
          if (firebaseService.firestore) {
            const mobSnap = await firebaseService.firestore
              .doc(`organizations/${cleanInputOrg}/mobile_app_users/${empMatch.user_id}`)
              .get();
            if (mobSnap.exists) {
              const mobData = mobSnap.data() || {};
              const pin = String(mobData.pin || '').trim();
              if (mobData.isMobileEnabled !== false && mobData.status !== 'disabled' && pin && String(password || '').trim().length === pin.length && require('crypto').timingSafeEqual(Buffer.from(pin), Buffer.from(String(password || '').trim()))) {
                validEmpSecret = true;
              }
              if (mobData.role) cloudMobRole = String(mobData.role).toLowerCase();
            }
          }
        } catch (e) {}

        // Also allow if employee is an active Stage 1 / Stage 2 approver using default or configured PIN
        const empApproverCtx = await getApproverAssignmentsForUser({ employeeUserId: empMatch.user_id }, cleanInputOrg);
        // SECURITY: no default PIN. An approver must have an explicit PIN configured.

        if (!validEmpSecret) {
          loginLimiter.recordFailure(clientIp, inputIdentifier);
          return res.status(401).json({
            success: false,
            error: 'Invalid PIN or password for employee/approver account.'
          });
        }

        let empOrgName = cleanInputOrg.replace(/_/g, ' ');
        try {
          const partRow = await getPartitionById(cleanInputOrg);
          if (partRow && partRow.org_name) empOrgName = partRow.org_name;
        } catch (e) {}

        const resolvedWebRole =
          cloudMobRole === 'admin' ? 'admin' :
          cloudMobRole === 'manager' ? 'manager' : 'staff';

        const empToken = signToken({
          uid: `emp_${empMatch.user_id}`,
          username: String(empMatch.user_id),
          displayName: empMatch.name,
          employeeUserId: String(empMatch.user_id),
          role: resolvedWebRole,
          orgId: cleanInputOrg });

        return res.json({
          success: true,
          authType: 'EMPLOYEE_PIN',
          token: empToken,
          user: {
            uid: `emp_${empMatch.user_id}`,
            email: empMatch.email || '',
            username: String(empMatch.user_id),
            displayName: empMatch.name,
            role: resolvedWebRole,
            employeeUserId: String(empMatch.user_id),
            department: empMatch.department || 'General',
            approverInfo: {
              isApprover: empApproverCtx.isApprover,
              stage1Departments: empApproverCtx.stage1Departments,
              stage2Departments: empApproverCtx.stage2Departments
            },
            orgId: cleanInputOrg,
            orgName: empOrgName
          }
        });
      }

      // Check if user exists across other partitions
      loginLimiter.recordFailure(clientIp, inputIdentifier);
      const globalUser = await getSystemUserByIdentifier(inputIdentifier);
      if (globalUser) {
        return res.status(401).json({
          success: false,
          error: `Invalid Organization Partition ID. User "${globalUser.username || inputIdentifier}" is registered under partition "${globalUser.org_id}". Please enter partition "${globalUser.org_id}" to sign in.`
        });
      } else {
        return res.status(401).json({
          success: false,
          error: `Invalid credentials or user "${inputIdentifier}" not found under partition "${trimmedOrgId}"`
        });
      }
    }

    // SECURITY: constant-time verification against a scrypt hash (legacy plain-text values are upgraded on first success).
    const pwdCheck = verifyPassword(password, user.password_hash);
    if (!pwdCheck.valid) {
      loginLimiter.recordFailure(clientIp, inputIdentifier);
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }
    loginLimiter.recordSuccess(clientIp, inputIdentifier);

    const weakPassword = isWeakPassword(password);
    if (pwdCheck.needsUpgrade || !isHashed(user.password_hash)) {
      try {
        const upgraded = hashPassword(password);
        await dbRun(`UPDATE system_users SET password_hash = ? WHERE uid = ?`, [upgraded, user.uid]);
        firebaseService.saveSystemUserToCloud({ ...user, password_hash: upgraded }).catch(() => {});
      } catch (e) {
        logger.warn('AUTH', 'Password hash upgrade failed: ' + e.message);
      }
    }

    // Never upload local user or previous location data to Firestore on login!
    // Resolve the true display name for the logged-in partition (read-only lookup).
    let activeOrgName = cleanInputOrg.replace(/_/g, ' ');
    try {
      const partRow = await getPartitionById(cleanInputOrg);
      const partSettings = await getPartitionSettingsMap(cleanInputOrg, ['org_name', 'firestore_org_name']);
      if (partSettings.org_name || partSettings.firestore_org_name) {
        activeOrgName = partSettings.org_name || partSettings.firestore_org_name;
      } else if (partRow && partRow.org_name) {
        activeOrgName = partRow.org_name;
      } else {
        const cloudMeta = await firebaseService.fetchOrganizationMetadataFromCloud(cleanInputOrg).catch(() => null);
        if (cloudMeta && cloudMeta.orgName) {
          activeOrgName = cloudMeta.orgName;
        }
      }
      await savePartition({ org_id: cleanInputOrg, org_name: activeOrgName }).catch(() => {});
    } catch (e) {}

    const approverCtx = await getApproverAssignmentsForUser(user, cleanInputOrg).catch(() => ({
      employeeUserId: null, department: null, isApprover: false, stage1Departments: [], stage2Departments: []
    }));

    const token = signToken({
      uid: user.uid,
      username: user.username,
      displayName: user.display_name,
      employeeUserId: approverCtx.employeeUserId,
      role: user.role,
      orgId: cleanInputOrg });

    return res.json({
      success: true,
      authType: 'SYSTEM_CREDENTIALS',
      token,
      passwordWarning: weakPassword
        ? 'Your password is weak or a default value. Please change it now (System Settings > User Management).'
        : undefined,
      user: {
        uid: user.uid,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        employeeUserId: approverCtx.employeeUserId,
        department: approverCtx.department || 'General',
        approverInfo: {
          isApprover: approverCtx.isApprover,
          stage1Departments: approverCtx.stage1Departments,
          stage2Departments: approverCtx.stage2Departments
        },
        orgId: cleanInputOrg,
        orgName: activeOrgName
      }
    });
  } catch (err) {
    logger.error('AUTH', 'Login error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 1b. Get Live Approver & Department Context for Current Session
router.get('/auth/approver-context', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const decoded = req.user
      ? { uid: req.user.uid, employeeUserId: req.user.employeeUserId, username: req.user.username, displayName: req.user.displayName }
      : {};
    const hint = {
      uid: decoded.uid || req.query.uid,
      employeeUserId: decoded.employeeUserId || req.query.employeeUserId,
      username: decoded.username || req.query.username,
      displayName: decoded.displayName || req.query.displayName,
    };
    const ctx = await getApproverAssignmentsForUser(hint, orgId);
    const rbacPolicy = await getOrgRbacPolicy(orgId);
    res.json({ success: true, ...ctx, rbacPolicy, modules: RBAC_MODULES });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// ROLE-BASED ACCESS CONTROL (RBAC) MODULE POLICY MANAGEMENT
// -----------------------------------------------------------------------------
router.get('/rbac/policy', async (req, res) => {
  try {
    const orgId = req.userOrgId || req.orgId || req.headers['x-organization-id'] || req.query.orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const policy = await getOrgRbacPolicy(orgId);
    res.json({
      success: true,
      orgId: String(orgId).trim().toUpperCase(),
      policy,
      modules: RBAC_MODULES,
      defaults: DEFAULT_RBAC_MATRIX,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/rbac/policy', async (req, res) => {
  try {
    const orgId = String(req.userOrgId || req.orgId || req.headers['x-organization-id'] || req.body?.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const callerRole = String(req.user?.role || '').toLowerCase();
    if (callerRole !== 'admin' && callerRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Only System Administrators can modify the RBAC permission matrix.',
      });
    }

    const updatedBy = req.user?.displayName || req.user?.username || req.body?.updatedBy || 'Administrator';
    const normalized = normalizeRbacPolicy({
      matrix: req.body?.matrix || req.body?.policy?.matrix || req.body,
      updatedAt: new Date().toISOString(),
      updatedBy,
    });

    await upsertPartitionSettings(orgId, {
      rbac_policy_json: JSON.stringify(normalized),
    });
    invalidateOrgRbacCache(orgId);

    firebaseService.saveRbacPolicyToCloud(normalized, orgId).catch((e) => {
      console.warn('[RBAC] Cloud sync notice:', e.message);
    });

    res.json({
      success: true,
      message: `RBAC module permissions saved and synced for partition ${orgId}.`,
      orgId,
      policy: normalized,
      modules: RBAC_MODULES,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.post('/rbac/policy/reset', async (req, res) => {
  try {
    const orgId = String(req.userOrgId || req.orgId || req.headers['x-organization-id'] || req.body?.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
    const callerRole = String(req.user?.role || '').toLowerCase();
    if (callerRole !== 'admin' && callerRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Only System Administrators can reset the RBAC permission matrix.',
      });
    }

    const resetPolicy = normalizeRbacPolicy({
      matrix: DEFAULT_RBAC_MATRIX,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.displayName || 'Administrator (Factory Reset)',
    });

    await upsertPartitionSettings(orgId, {
      rbac_policy_json: JSON.stringify(resetPolicy),
    });
    invalidateOrgRbacCache(orgId);

    firebaseService.saveRbacPolicyToCloud(resetPolicy, orgId).catch(() => {});

    res.json({
      success: true,
      message: 'RBAC permissions reset to factory defaults.',
      orgId,
      policy: resetPolicy,
      modules: RBAC_MODULES,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 2. Get Current Authenticated User & Role
router.get('/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, error: 'No authorization header provided' });
    }

    const tokenStr = authHeader.replace(/^Bearer\s+/i, '');
    const payload = verifyToken(tokenStr);
    if (!payload) {
      return res.status(401).json({ success: false, error: 'Invalid or expired session token' });
    }

    const user = await getSystemUserByUid(payload.uid, payload.orgId);
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, error: 'User account disabled or not found' });
    }

    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const resolvedOrgId = (user.role === 'super_admin'
      ? (payload.orgId || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA'))
      : (user.org_id || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA'))).trim().toUpperCase();
    const partRow = await getPartitionById(resolvedOrgId).catch(() => null);
    const partSettings = await getPartitionSettingsMap(resolvedOrgId, ['org_name', 'firestore_org_name']).catch(() => ({}));
    const resolvedOrgName = partSettings.org_name || partSettings.firestore_org_name || partRow?.org_name || resolvedOrgId;

    res.json({
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        orgId: resolvedOrgId,
        orgName: resolvedOrgName
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. List Organization System Users (Admin / Manager)
router.get('/auth/users', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = req.query.orgId || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA');
    const users = await getSystemUsersByOrg(targetOrg);
    res.json({ success: true, users, orgId: targetOrg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Create or Update System User (Admin Only)
router.post('/auth/users', async (req, res) => {
  try {
    const { email, username, displayName, role, password, orgId, phone, uid } = req.body || {};
    if (!email || !role) {
      return res.status(400).json({ success: false, error: 'Email and role are required' });
    }

    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = orgId || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA');

    const generatedTemp = (!(password !== undefined && String(password).trim() !== '') && !uid) ? generateTempPassword() : null;
    const cleanPwd = (password !== undefined && String(password).trim() !== '')
      ? String(password).trim()
      : (uid ? '' : generatedTemp);

    const saved = await saveSystemUser({
      uid,
      email,
      username: username || email.split('@')[0],
      display_name: displayName || username || email.split('@')[0],
      role: ['admin', 'manager', 'staff'].includes(role) ? role : 'staff',
      password: cleanPwd,
      org_id: targetOrg,
      phone
    });

    // Save under organizations/{orgId}/system_users in Firestore
    await firebaseService.saveSystemUserToCloud(saved).catch(err => {
      console.warn('[AUTH] Error syncing saved user to cloud:', err.message);
    });

    const { password_hash: _hiddenPasswordHash, ...safeUser } = saved || {};
    res.json({
      success: true,
      message: `User "${saved.display_name}" created/updated with role "${saved.role}" under organization "${targetOrg}" in system_users` + (generatedTemp ? `. TEMPORARY PASSWORD (shown once, ask the user to change it): ${generatedTemp}` : ''),
      temporaryPassword: generatedTemp || undefined,
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Delete System User (Admin Only)
router.delete('/auth/users/:uid', async (req, res) => {
  try {
    const uid = req.params.uid;
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = req.query.orgId || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA');

    await deleteSystemUser(uid);
    // Delete from organizations/{orgId}/system_users in Firestore
    firebaseService.deleteSystemUserFromCloud(targetOrg, uid).catch(() => {});

    res.json({ success: true, message: 'User deleted successfully from organization system_users' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Synchronize Organization Users with Firestore (Upload, Download, or Two-way)
router.post('/auth/sync-users', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = req.body?.orgId || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA');
    const direction = req.body?.direction || 'upload'; // 'upload', 'download', 'two_way'

    if (direction === 'download') {
      const result = await firebaseService.syncSystemUsersFromCloud(targetOrg);
      return res.json(result);
    } else if (direction === 'two_way') {
      const down = await firebaseService.syncSystemUsersFromCloud(targetOrg);
      const up = await firebaseService.syncSystemUsersToCloud(targetOrg);
      return res.json({ success: true, download: down, upload: up });
    }

    const result = await firebaseService.syncSystemUsersToCloud(targetOrg);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Pull & Synchronize System Users from Cloud Firestore to SQLite (On Login & On Demand)
router.post('/auth/sync-users-from-cloud', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const requestedOrg = req.body?.orgId;
    const targetOrg = (requestedOrg && requestedOrg.trim()) ? requestedOrg.trim() : (orgSetting ? orgSetting.value : 'ALL');
    const result = await firebaseService.syncSystemUsersFromCloud(targetOrg);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================================
// MOBILE APP USERS MANAGEMENT API ROUTES (organizations/{orgId}/mobile_app_users)
// ============================================================================

// 1. List all Mobile App Users for an organization
router.get('/mobile-users', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.query.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const result = await firebaseService.getMobileAppUsers(targetOrg);
    if (!result.success) {
      return res.status(503).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Enroll or Update a Mobile App User
router.post('/mobile-users', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.body?.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const result = await firebaseService.saveMobileAppUser(targetOrg, req.body || {});
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json({
      ...result,
      message: result.isNew
        ? `Mobile app user "${result.user.fullName}" enrolled successfully`
        : `Mobile app user "${result.user.fullName}" updated successfully`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Toggle Mobile App Access (Enable / Disable)
router.patch('/mobile-users/:docId/toggle', async (req, res) => {
  try {
    const docId = req.params.docId;
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.body?.orgId || req.query.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const enabled = req.body?.enabled !== undefined ? Boolean(req.body.enabled) : true;
    const result = await firebaseService.toggleMobileAppUserStatus(targetOrg, docId, enabled);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json({
      ...result,
      message: enabled ? 'Mobile app access enabled' : 'Mobile app access disabled'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Delete Mobile App User
router.delete('/mobile-users/:docId', async (req, res) => {
  try {
    const docId = req.params.docId;
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.query.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const result = await firebaseService.deleteMobileAppUser(targetOrg, docId);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json({
      ...result,
      message: 'Mobile app user deleted from Firestore'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Toggle Location Tracking for a Single Mobile App User
router.patch('/mobile-users/:docId/location-tracking', async (req, res) => {
  try {
    const docId = req.params.docId;
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.body?.orgId || req.query.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const enabled = Boolean(req.body?.enabled);
    const result = await firebaseService.setMobileUserLocationTracking(targetOrg, docId, enabled);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json({
      ...result,
      message: enabled
        ? 'Live GPS location tracking enabled for mobile user'
        : 'Location tracking disabled for mobile user'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Bulk Enable / Disable Location Tracking for Mobile App Users
router.post('/mobile-users/location-tracking/bulk', async (req, res) => {
  try {
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.body?.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const enabled = Boolean(req.body?.enabled);
    const docIds = Array.isArray(req.body?.docIds) ? req.body.docIds : null;
    const result = await firebaseService.bulkSetMobileUsersLocationTracking(targetOrg, enabled, docIds);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json({
      ...result,
      message: enabled
        ? `Location tracking enabled for ${result.updatedCount} mobile user(s)`
        : `Location tracking disabled for ${result.updatedCount} mobile user(s)`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Get Daily Location History & Live Position for a Mobile App User
router.get('/mobile-users/:docId/location-history', async (req, res) => {
  try {
    const docId = req.params.docId;
    const orgSetting = await dbGet(`SELECT value FROM settings WHERE key = 'firestore_org_id'`);
    const targetOrg = (req.query.orgId || req.headers['x-organization-id'] || (orgSetting ? orgSetting.value : 'DSOFFICE_LUNUGAMWEHERA')).trim().toUpperCase();
    const date = req.query.date ? String(req.query.date) : undefined;
    const result = await firebaseService.getMobileUserLocationHistory(targetOrg, docId, date);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});



// ============================================================================
// AUTOMATED SQLITE PRUNING & COLD STORAGE EXPORT API ROUTES
// ============================================================================

// 1. Get Maintenance Status & DB Storage Metrics
router.get('/maintenance/status', async (req, res) => {
  try {
    const isSuper = req.user?.role === 'super_admin';
    const targetOrg = isSuper ? (req.query.orgId || 'ALL') : (req.user?.orgId || 'ALL');
    const status = await maintenanceService.getMaintenanceStatus(targetOrg);
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Save Maintenance Settings (Retention Days, Auto-Prune Toggle, Require Cloud Synced, Format)
router.post('/maintenance/settings', authenticateToken, requireTenantAdmin, async (req, res) => {
  try {
    const { retentionDays, autoPruneEnabled, requireSynced, archiveFormat } = req.body || {};
    const updated = await maintenanceService.saveMaintenanceSettings({
      retentionDays,
      autoPruneEnabled,
      requireSynced,
      archiveFormat
    });
    res.json({ success: true, message: 'Maintenance settings saved successfully.', settings: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Trigger Cold Storage Export & Pruning Now
router.post('/maintenance/prune', authenticateToken, requireTenantAdmin, async (req, res) => {
  try {
    const isSuper = req.user?.role === 'super_admin';
    const targetOrg = isSuper ? (req.body?.orgId || 'ALL') : req.user.orgId;
    const { retentionDays, requireSynced, format } = req.body || {};

    const result = await maintenanceService.executeColdStorageExportAndPrune({
      orgId: targetOrg,
      retentionDays,
      requireSynced,
      format: format || 'JSON',
      createdBy: req.user?.username || req.user?.email || 'ADMIN',
      isAuto: false
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. List Cold Storage Archives
router.get('/maintenance/archives', async (req, res) => {
  try {
    const isSuper = req.user?.role === 'super_admin';
    const targetOrg = isSuper ? (req.query.orgId || 'ALL') : (req.user?.orgId || 'ALL');
    const archives = await maintenanceService.getArchiveList(targetOrg);
    res.json({ success: true, archives });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Download Cold Storage Archive
router.get('/maintenance/archives/:id/download', async (req, res) => {
  try {
    const archiveId = req.params.id;
    const fileInfo = await maintenanceService.getArchiveDownloadInfo(archiveId);

    // Tenant boundary check if user authenticated
    if (req.user && req.user.role !== 'super_admin') {
      const archive = await dbGet('SELECT org_id FROM cold_storage_archives WHERE archive_id = ?', [archiveId]);
      if (archive && archive.org_id !== 'ALL' && archive.org_id.toUpperCase() !== req.user.orgId.toUpperCase()) {
        return res.status(403).json({ success: false, error: 'Forbidden: Cannot download cold storage archive belonging to another partition.' });
      }
    }

    res.setHeader('Content-Disposition', 'attachment; filename="' + fileInfo.filename + '"');
    res.setHeader('Content-Type', fileInfo.format === 'CSV' ? 'text/csv' : 'application/json');
    res.setHeader('Content-Length', fileInfo.fileSizeBytes);

    const fileStream = fs.createReadStream(fileInfo.filePath);
    fileStream.pipe(res);
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// 6. Delete Cold Storage Archive (Super Admin Only)
router.delete('/maintenance/archives/:id', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const archiveId = req.params.id;
    await maintenanceService.deleteArchive(archiveId);
    res.json({ success: true, message: 'Archive "' + archiveId + '" deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================================================
// Leave Management API Routes
// ==========================================================================

// Bulk or Single assign leave category to employees
router.post('/employees/assign-leave-category', async (req, res) => {
  try {
    const { leave_category_id, user_ids = [], department = '', reinitialize_balances = true, year } = req.body;
    if (!leave_category_id) {
      return res.status(400).json({ success: false, error: 'Leave Category ID is required' });
    }

    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const result = await assignLeaveCategoryToEmployees({
      leaveCategoryId: leave_category_id,
      userIds: user_ids,
      department,
      orgId,
      reinitializeBalances: reinitialize_balances !== false,
      year: yr
    });

    // Background push updated employee leave balances to Cloud
    firebaseService.syncEmployeeLeaves({ orgId, year: yr }).catch(e => {
      console.warn('[FIREBASE] Background employee leave balance push notice:', e.message);
    });

    res.json({
      success: true,
      count: result.count,
      message: `Assigned Leave Category to ${result.count} employee(s) successfully!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 1. Get all Leave Categories
router.get('/leave/categories', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'];
    const categories = await getLeaveCategories(orgId);
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get single Leave Category
router.get('/leave/categories/:id', async (req, res) => {
  try {
    const category = await getLeaveCategoryById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Leave Category not found' });
    }
    res.json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Create Leave Category
router.post('/leave/categories', async (req, res) => {
  try {
    const { name, description, color, is_default, org_id } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Category name is required' });
    }
    const targetOrg = org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const saved = await saveLeaveCategory({ name, description, color, is_default }, targetOrg);

    firebaseService.pushLeaveCategoryToCloud(saved, targetOrg).catch(e => {
      console.warn('[FIREBASE] Background push leave category notice:', e.message);
    });

    res.json({ success: true, category: saved, message: 'Leave category created successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Update Leave Category
router.put('/leave/categories/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, description, color, is_default, org_id } = req.body;
    const targetOrg = org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const saved = await saveLeaveCategory({ id, name, description, color, is_default }, targetOrg);

    firebaseService.pushLeaveCategoryToCloud(saved, targetOrg).catch(e => {
      console.warn('[FIREBASE] Background push updated leave category notice:', e.message);
    });

    res.json({ success: true, category: saved, message: 'Leave category updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Delete Leave Category
router.delete('/leave/categories/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const orgId = req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const result = await deleteLeaveCategory(id);

    firebaseService.deleteLeaveCategoryFromCloud(id, orgId).catch(e => {
      console.warn('[FIREBASE] Background delete leave category notice:', e.message);
    });

    res.json({ success: true, message: 'Leave category deleted, assigned employees moved to default category', ...result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 6. Get Leave Types by Category
router.get('/leave/categories/:id/types', async (req, res) => {
  try {
    const types = await getLeaveTypesByCategory(req.params.id);
    res.json({ success: true, types });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Create Leave Type
router.post('/leave/types', async (req, res) => {
  try {
    const { category_id, name, code, days_allowed, carry_forward_days, is_paid, color, description, deduction_priority, deductionPriority, enable_auto_deduct, enableAutoDeduct, is_duty_leave, isDutyLeave, is_compensatory_leave, isCompensatoryLeave, work_cover_mode, workCoverMode } = req.body;
    if (!category_id) {
      return res.status(400).json({ success: false, error: 'Category ID is required' });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Leave type name is required' });
    }

    const priority = deduction_priority ?? deductionPriority ?? 1;
    const autoDeduct = enable_auto_deduct !== undefined ? (enable_auto_deduct ? 1 : 0) : (enableAutoDeduct !== undefined ? (enableAutoDeduct ? 1 : 0) : 1);
    const dutyLeave = is_duty_leave !== undefined ? (is_duty_leave ? 1 : 0) : (isDutyLeave !== undefined ? (isDutyLeave ? 1 : 0) : 0);
    const compLeave = is_compensatory_leave !== undefined ? (is_compensatory_leave ? 1 : 0) : (isCompensatoryLeave !== undefined ? (isCompensatoryLeave ? 1 : 0) : 0);
    const wcMode = work_cover_mode ?? workCoverMode ?? 'optional';

    const saved = await saveLeaveType({
      category_id, name, code, days_allowed, carry_forward_days, is_paid, color, description,
      deduction_priority: priority, enable_auto_deduct: autoDeduct, is_duty_leave: dutyLeave,
      is_compensatory_leave: compLeave, work_cover_mode: wcMode
    });

    const orgId = req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    getLeaveCategoryById(category_id).then(cat => {
      if (cat) firebaseService.pushLeaveCategoryToCloud(cat, orgId).catch(() => {});
    }).catch(() => {});

    res.json({ success: true, leave_type: saved, message: 'Leave type created successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Update Leave Type
router.put('/leave/types/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { category_id, name, code, days_allowed, carry_forward_days, is_paid, color, description, deduction_priority, deductionPriority, enable_auto_deduct, enableAutoDeduct, is_duty_leave, isDutyLeave, is_compensatory_leave, isCompensatoryLeave, work_cover_mode, workCoverMode } = req.body;
    const priority = deduction_priority ?? deductionPriority ?? 1;
    const autoDeduct = enable_auto_deduct !== undefined ? (enable_auto_deduct ? 1 : 0) : (enableAutoDeduct !== undefined ? (enableAutoDeduct ? 1 : 0) : 1);
    const dutyLeave = is_duty_leave !== undefined ? (is_duty_leave ? 1 : 0) : (isDutyLeave !== undefined ? (isDutyLeave ? 1 : 0) : 0);
    const compLeave = is_compensatory_leave !== undefined ? (is_compensatory_leave ? 1 : 0) : (isCompensatoryLeave !== undefined ? (isCompensatoryLeave ? 1 : 0) : 0);
    const wcMode = work_cover_mode ?? workCoverMode ?? 'optional';

    const saved = await saveLeaveType({
      id, category_id, name, code, days_allowed, carry_forward_days, is_paid, color, description,
      deduction_priority: priority, enable_auto_deduct: autoDeduct, is_duty_leave: dutyLeave,
      is_compensatory_leave: compLeave, work_cover_mode: wcMode
    });

    const orgId = req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    getLeaveCategoryById(category_id).then(cat => {
      if (cat) firebaseService.pushLeaveCategoryToCloud(cat, orgId).catch(() => {});
    }).catch(() => {});

    res.json({ success: true, leave_type: saved, message: 'Leave type updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Delete Leave Type (local SQLite + re-sync parent category in Cloud Firestore)
router.delete('/leave/types/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await deleteLeaveType(id);
    const orgId = req.headers['x-organization-id'] || null;
    firebaseService.syncLeaveCategories({ orgId, direction: 'upload' }).catch(e => {
      console.warn('[FIREBASE] Background sync leave categories after type delete notice:', e.message);
    });
    res.json({ success: true, message: 'Leave type deleted from local database and cloud', ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Get Employee Leave Balances
router.get('/leave/balances/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const data = await getEmployeeLeaveBalances(userId, year);
    if (!data) {
      return res.status(404).json({ success: false, error: `Employee ${userId} not found` });
    }
    res.json({ success: true, ...data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. Get Yearly Leave Overview for all employees (tab view)
router.get('/leave/yearly-overview', async (req, res) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const orgId = req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const department = req.query.department || '';
    const categoryId = req.query.categoryId || '';
    const search = req.query.search || '';

    const data = await getYearlyLeaveOverview({ year, orgId, department, categoryId, search });
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Calculate / Roll forward yearly leave balances for employees
router.post('/leave/calculate-yearly', async (req, res) => {
  try {
    const { year, overwrite_manual = false, user_ids = [] } = req.body;
    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const yr = parseInt(year, 10) || new Date().getFullYear();

    const result = await calculateYearlyLeaveBalances({
      year: yr,
      orgId,
      overwriteManual: Boolean(overwrite_manual),
      userIds: user_ids
    });

    // Background push to Firebase Cloud
    if (firebaseService && typeof firebaseService.syncEmployeeLeaves === 'function') {
      firebaseService.syncEmployeeLeaves({ orgId, year: yr }).catch(e => {
        console.warn('[FIREBASE] Background employee leave balance push notice:', e.message);
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13. Manually Adjust Employee Leave Balances (Previous balance, allocation, used, notes, cutoff till date, no-pay days)
router.post('/leave/balances/adjust', async (req, res) => {
  try {
    const {
      user_id, userId, year, balances = [], leave_type_id, allocated_days,
      carried_forward_days, used_days, remaining_days, notes,
      carried_fwd_cutoff_date, cutoffDate, no_pay_days, auto_deducted_days, request_deducted_days
    } = req.body;
    const targetUserId = user_id || userId;
    if (!targetUserId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const effectiveCutoff = carried_fwd_cutoff_date || cutoffDate || null;
    const npDays = no_pay_days !== undefined ? (parseFloat(no_pay_days) || 0) : null;

    const savedList = [];
    if (Array.isArray(balances) && balances.length > 0) {
      for (const b of balances) {
        if (!b.leave_type_id) continue;
        const saved = await saveEmployeeLeaveBalance({
          userId: targetUserId,
          leaveTypeId: b.leave_type_id,
          year: yr,
          allocatedDays: b.allocated_days,
          carriedForwardDays: b.carried_forward_days ?? 0,
          usedDays: b.used_days ?? 0,
          remainingDays: b.remaining_days,
          notes: b.notes || '',
          orgId,
          carriedFwdCutoffDate: b.carried_fwd_cutoff_date || effectiveCutoff,
          noPayDays: b.no_pay_days !== undefined ? b.no_pay_days : (npDays !== null ? npDays : 0),
          autoDeductedDays: b.auto_deducted_days ?? 0,
          requestDeductedDays: b.request_deducted_days ?? 0
        });
        savedList.push(saved);
      }
    } else if (leave_type_id) {
      const saved = await saveEmployeeLeaveBalance({
        userId: targetUserId,
        leaveTypeId: leave_type_id,
        year: yr,
        allocatedDays: allocated_days,
        carriedForwardDays: carried_forward_days ?? 0,
        usedDays: used_days ?? 0,
        remainingDays: remaining_days,
        notes: notes || '',
        orgId,
        carriedFwdCutoffDate: effectiveCutoff,
        noPayDays: npDays !== null ? npDays : 0,
        autoDeductedDays: auto_deducted_days ?? 0,
        requestDeductedDays: request_deducted_days ?? 0
      });
      savedList.push(saved);
    } else {
      return res.status(400).json({ success: false, error: 'Either balances array or leave_type_id is required' });
    }

    // Immediate single-employee push to Firebase Cloud so mobile app updates instantly
    if (firebaseService && typeof firebaseService.syncSingleEmployeeBalance === 'function') {
      await firebaseService.syncSingleEmployeeBalance(targetUserId, yr, orgId).catch(e => {
        console.warn('[FIREBASE] Single employee leave balance push notice:', e.message);
      });
    } else if (firebaseService && typeof firebaseService.syncEmployeeLeaves === 'function') {
      firebaseService.syncEmployeeLeaves({ orgId, year: yr }).catch(e => {
        console.warn('[FIREBASE] Background employee leave balance push notice:', e.message);
      });
    }

    res.json({
      success: true,
      user_id: targetUserId,
      year: yr,
      count: savedList.length,
      balances: savedList,
      carried_fwd_cutoff_date: effectiveCutoff,
      no_pay_days: npDays !== null ? npDays : (savedList[0]?.no_pay_days || 0),
      message: `Updated ${savedList.length} leave balance record(s) for User ${targetUserId}`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13B. Auto-Deduct Leaves From Attendance Logs for an Employee (post-cutoff till date)
router.post('/leave/balances/calculate-from-attendance', async (req, res) => {
  try {
    const { userId, user_id, year, cutoffDate, cutoff_date, persist = false } = req.body;
    const targetUserId = userId || user_id;
    if (!targetUserId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const targetCutoff = cutoffDate || cutoff_date || null;
    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const persistFlag = Boolean(persist);

    const result = await calculateAttendanceLeavesForEmployee({
      userId: targetUserId,
      year: yr,
      cutoffDate: targetCutoff,
      orgId,
      persist: persistFlag
    });

    if (persistFlag && result && result.success !== false) {
      firebaseService.syncSingleEmployeeBalance(targetUserId, yr, orgId).catch(e => {
        console.warn('[FIREBASE] Background single balance sync error (calculate-from-attendance):', e.message);
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13C. Batch Auto-Deduct Leaves From Attendance for All Employees
router.post('/leave/balances/calculate-all-attendance', async (req, res) => {
  try {
    const { year, defaultCutoffDate, default_cutoff_date, persist = true } = req.body;
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const cutoff = defaultCutoffDate || default_cutoff_date || null;
    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const persistFlag = Boolean(persist);

    const result = await calculateAllEmployeesAttendanceLeaves({
      year: yr,
      defaultCutoffDate: cutoff,
      orgId,
      persist: persistFlag
    });

    if (persistFlag && result && result.success !== false) {
      firebaseService.syncEmployeeLeaves({ orgId, year: yr }).catch(e => {
        console.warn('[FIREBASE] Background batch balance sync error (calculate-all-attendance):', e.message);
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14. Update Single Employee Leave Balance
router.put('/leave/balances/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const { leave_type_id, year, allocated_days, carried_forward_days, used_days, remaining_days, notes } = req.body;
    if (!leave_type_id) {
      return res.status(400).json({ success: false, error: 'leave_type_id is required' });
    }
    const orgId = req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const yr = parseInt(year, 10) || new Date().getFullYear();
    const updated = await saveEmployeeLeaveBalance({
      userId,
      leaveTypeId: leave_type_id,
      year: yr,
      allocatedDays: allocated_days,
      carriedForwardDays: carried_forward_days ?? 0,
      usedDays: used_days,
      remainingDays: remaining_days,
      notes: notes || '',
      orgId
    });

    if (firebaseService && typeof firebaseService.syncSingleEmployeeBalance === 'function') {
      await firebaseService.syncSingleEmployeeBalance(userId, yr, orgId).catch(e => {
        console.warn('[FIREBASE] Single employee leave balance push notice:', e.message);
      });
    } else if (firebaseService && typeof firebaseService.syncEmployeeLeaves === 'function') {
      firebaseService.syncEmployeeLeaves({ orgId, year: yr }).catch(e => {
        console.warn('[FIREBASE] Background employee leave balance push notice:', e.message);
      });
    }

    res.json({ success: true, balance: updated, message: 'Employee leave balance updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Trigger Cloud Sync for Leave Management (Two-way, Upload, or Download)
router.post(['/leave/sync', '/firebase/sync-leave'], async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const direction = req.body.direction || req.query.direction || 'two_way';
    const year = parseInt(req.body.year || req.query.year, 10) || new Date().getFullYear();

    const result = await firebaseService.twoWaySyncLeaveSystem({ orgId, direction, year });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13. Trigger Push for Employee Leave Balances
router.post('/leave/sync-balances', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const year = parseInt(req.body.year || req.query.year, 10) || new Date().getFullYear();

    const result = await firebaseService.syncEmployeeLeaves({ orgId, year });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14. Trigger Push or Sync for Leave Categories & Policies specifically
router.post(['/leave/sync-policies', '/leave/push-policies'], async (req, res) => {
  try {
    const orgId = req.body.orgId || req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const direction = req.body.direction || 'upload'; // default push/upload

    const result = await firebaseService.syncLeaveManagement({ orgId, direction });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 15. Push individual Leave Category and configured Types to Cloud Firestore
router.post('/leave/categories/:id/push-to-cloud', async (req, res) => {
  try {
    const orgId = req.body.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const catId = parseInt(req.params.id, 10);
    const category = await getLeaveCategoryById(catId);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }
    const result = await firebaseService.pushLeaveCategoryToCloud(category, orgId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// ============================================================================
// Leave Requests & Approval API Endpoints
// ============================================================================

// 1. List Leave Requests (with filters for status, department, user, year, search)
router.get('/leave/requests', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const status = req.query.status || 'ALL';
    const department = req.query.department || 'all';
    const userId = req.query.userId || '';
    const year = req.query.year || '';
    const search = req.query.search || '';
    const limit = parseInt(req.query.limit, 10) || 100;
    const offset = parseInt(req.query.offset, 10) || 0;

    const requests = await getLeaveRequests({ orgId, status, userId, department, year, search, limit, offset });
    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get Leave Request Statistics & KPI
router.get('/leave/requests/stats', async (req, res) => {
  try {
    const orgId = req.query.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const stats = await getLeaveRequestStats(orgId, year);
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Get Single Leave Request
router.get('/leave/requests/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const item = await getLeaveRequestById(id);
    if (!item) return res.status(404).json({ success: false, error: `Leave request #${id} not found` });
    res.json({ success: true, request: item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3.5. Get Compensatory Leave eligible dates for an employee
router.get('/leave/compensatory-eligible-dates', async (req, res) => {
  try {
    const userId = req.query.userId || req.query.user_id;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId is required' });
    }
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const orgId = req.headers['x-organization-id'] || req.query.orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const data = await getCompensatoryEligibleDates({ userId, year, orgId });
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Create New Leave Request (Staff, Manager, or Admin)
router.post('/leave/requests', async (req, res) => {
  try {
    const orgId = req.headers['x-organization-id'] || req.body.orgId || 'DSOFFICE_LUNUGAMWEHERA';
    const {
      user_id, leave_type_id, start_date, end_date, days_requested, day_type, reason, emergency_contact,
      qualifying_date, qualifyingDate, compensatory_source_type, compensatorySourceType,
      work_cover_user_id, workCoverUserId, work_cover_user_name, workCoverUserName, allow_empty_mandatory_cover
    } = req.body;

    if (!user_id || !leave_type_id || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'Employee (user_id), Leave Type (leave_type_id), Start Date, and End Date are required.'
      });
    }

    const actorRole = String(req.user?.role || '').trim().toLowerCase();
    const isAdminOverride = Boolean(allow_empty_mandatory_cover) && ['admin', 'super_admin'].includes(actorRole);
    const canOverrideWorkCoverConflict = ['manager', 'admin', 'super_admin'].includes(actorRole);

    const created = await createLeaveRequest({
      userId: user_id,
      leaveTypeId: leave_type_id,
      startDate: start_date,
      endDate: end_date,
      daysRequested: days_requested || 1.0,
      dayType: day_type || 'FULL_DAY',
      reason: reason || '',
      emergencyContact: emergency_contact || '',
      qualifyingDate: qualifying_date || qualifyingDate || null,
      compensatorySourceType: compensatory_source_type || compensatorySourceType || null,
      workCoverUserId: work_cover_user_id || workCoverUserId || null,
      workCoverUserName: work_cover_user_name || workCoverUserName || null,
      allowEmptyMandatoryCover: isAdminOverride,
      allowWorkCoverOverlapOverride: canOverrideWorkCoverConflict,
      orgId
    });

    if (created) {
      firebaseService.saveLeaveRequestToCloud(created).catch(e => {
        console.warn('[FIREBASE] Background save leave request notice:', e.message);
      });
    }

    res.status(201).json({
      success: true,
      message:
        String(created.status || '').toUpperCase() === 'AWAITING_CONFIRMATION'
          ? `Leave request #${created.id} submitted — routed directly to Stage 2 Confirmation (Stage 1 bypassed).`
          : `Leave request #${created.id} submitted successfully (Pending Approval).`,
      request: created
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 5. Action Leave Request (Approve / Reject / Cancel) - Admin and Manager ONLY!
router.post('/leave/requests/:id/action', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { action, remarks } = req.body;
    const orgId = req.headers['x-organization-id'] || req.body.orgId || 'DSOFFICE_LUNUGAMWEHERA';

    // Verify caller identity & role (Admins, Managers, OR designated Department Stage 1 / Stage 2 Approvers)
    // SECURITY: caller identity/role come ONLY from the verified session token, never from request body/headers.
    const callerRole = String(req.user?.role || '').toLowerCase();
    const callerName = req.user?.displayName || req.user?.username || '';
    const callerUid = req.user?.uid || '';
    const callerUsername = req.user?.username || '';
    const callerEmpIdHint = req.user?.employeeUserId || '';

    const existingReq = await getLeaveRequestById(id);
    if (!existingReq) {
      return res.status(404).json({ success: false, error: `Leave request #${id} not found.` });
    }

    const reqDeptName = String(existingReq.employee_department || existingReq.department || 'General').trim();
    const deptRecord = await getDepartmentByName(reqDeptName, orgId);
    const a1Ids = Array.isArray(deptRecord?.approver_1_ids)
      ? deptRecord.approver_1_ids
      : String(deptRecord?.approver_1_id || '')
          .split(',')
          .map((s) => s.replace(/^emp_/, '').trim())
          .filter(Boolean);
    const a2Ids = Array.isArray(deptRecord?.approver_2_ids)
      ? deptRecord.approver_2_ids
      : String(deptRecord?.approver_2_id || '')
          .split(',')
          .map((s) => s.replace(/^emp_/, '').trim())
          .filter(Boolean);
    const hasStage1Approver = a1Ids.length > 0;
    const hasStage2Confirmer = a2Ids.length > 0;

    const approverCtx = await getApproverAssignmentsForUser(
      { uid: callerUid, employeeUserId: callerEmpIdHint, username: callerUsername, displayName: callerName },
      orgId
    );

    const isSystemAdmin = callerRole === 'super_admin' || callerRole === 'admin';
    const isManager = callerRole === 'manager';
    const isStage1ForDept =
      approverCtx.stage1Departments.some((d) => d.toLowerCase() === reqDeptName.toLowerCase()) ||
      (hasStage1Approver && approverCtx.employeeUserId && a1Ids.includes(String(approverCtx.employeeUserId)));
    const isStage2ForDept =
      approverCtx.stage2Departments.some((d) => d.toLowerCase() === reqDeptName.toLowerCase()) ||
      (hasStage2Confirmer && approverCtx.employeeUserId && a2Ids.includes(String(approverCtx.employeeUserId)));

    if (!isSystemAdmin && !isManager && !isStage1ForDept && !isStage2ForDept) {
      return res.status(403).json({
        success: false,
        error: `Permission denied: You are not assigned as a Leave Approver or Confirmer for the "${reqDeptName}" department.`
      });
    }

    let targetStatus = 'PENDING';
    const act = (action || '').toLowerCase();

    // Prevent any user from approving or confirming their own personal leave request
    if (act !== 'cancel' && approverCtx.employeeUserId && String(approverCtx.employeeUserId) === String(existingReq.user_id)) {
      return res.status(403).json({
        success: false,
        error: 'Self-approval restricted: You cannot approve or confirm your own leave request.'
      });
    }

    let stage = null;
    const curReqStatus = String(existingReq.status || 'PENDING').toUpperCase();
    if (act === 'approve') {
      if (hasStage1Approver) {
        if (!isStage1ForDept) {
          return res.status(403).json({
            success: false,
            error: `Only the assigned Stage 1 Approver (${deptRecord.approver_1_name || 'Employee #' + deptRecord.approver_1_id}) can approve leave requests for "${reqDeptName}".`
          });
        }
      } else if (!isSystemAdmin && !isManager) {
        return res.status(403).json({
          success: false,
          error: `Stage 1 Approval for "${reqDeptName}" requires an assigned Stage 1 Approver or Administrator.`
        });
      }
      stage = 'approve';
      if (curReqStatus === 'PENDING' && hasStage2Confirmer) {
        targetStatus = 'AWAITING_CONFIRMATION';
      } else {
        targetStatus = 'APPROVED';
      }
    } else if (act === 'confirm') {
      if (hasStage2Confirmer) {
        if (!isStage2ForDept) {
          return res.status(403).json({
            success: false,
            error: `Only the assigned Stage 2 Confirmer (${deptRecord.approver_2_name || 'Employee #' + deptRecord.approver_2_id}) can confirm leave requests for "${reqDeptName}".`
          });
        }
      } else if (!isSystemAdmin && !isManager) {
        return res.status(403).json({
          success: false,
          error: `Stage 2 Confirmation for "${reqDeptName}" requires an assigned Stage 2 Confirmer or Administrator.`
        });
      }
      stage = 'confirm';
      targetStatus = 'APPROVED';
    } else if (act === 'reject') {
      if (curReqStatus === 'PENDING') {
        if (hasStage1Approver && !isStage1ForDept) {
          return res.status(403).json({
            success: false,
            error: `Only the assigned Stage 1 Approver (${deptRecord.approver_1_name || 'Employee #' + deptRecord.approver_1_id}) can reject this Stage 1 request.`
          });
        }
        if (!hasStage1Approver && !isSystemAdmin && !isManager) {
          return res.status(403).json({ success: false, error: 'Only an authorized Stage 1 Approver can reject a Stage 1 pending request.' });
        }
      } else if (curReqStatus === 'AWAITING_CONFIRMATION') {
        if (hasStage2Confirmer && !isStage2ForDept) {
          return res.status(403).json({
            success: false,
            error: `Only the assigned Stage 2 Confirmer (${deptRecord.approver_2_name || 'Employee #' + deptRecord.approver_2_id}) can reject this Stage 2 request.`
          });
        }
        if (!hasStage2Confirmer && !isSystemAdmin && !isManager) {
          return res.status(403).json({ success: false, error: 'Only an authorized Stage 2 Confirmer can reject a Stage 2 request.' });
        }
      }
      targetStatus = 'REJECTED';
    } else if (act === 'cancel') {
      if (!isSystemAdmin && !isManager) {
        return res.status(403).json({ success: false, error: 'Only System Administrators or Managers can revoke approved leave requests.' });
      }
      targetStatus = 'CANCELLED';
    } else {
      return res.status(400).json({ success: false, error: `Invalid action "${action}". Allowed: approve, confirm, reject, cancel.` });
    }

    const reviewerDisplayName =
      approverCtx.employeeName ||
      callerName ||
      (isSystemAdmin ? 'System Administrator' : isStage2ForDept ? 'Stage 2 Confirmer' : isStage1ForDept ? 'Stage 1 Approver' : 'Attendance Manager');
    const callerId = approverCtx.employeeUserId || callerUid || (req.user && (req.user.uid || req.user.userId)) || null;

    const updated = await updateLeaveRequestStatus({
      id,
      status: targetStatus,
      actionBy: reviewerDisplayName,
      actionById: callerId,
      actionRemarks: remarks || '',
      orgId,
      stage
    });

    if (updated) {
      const reqYear = parseInt((updated.start_date || '').substring(0, 4), 10) || new Date().getFullYear();
      // Online AI training: immediately learn from this approval/rejection decision
      try {
        aiLeaveModel.learnFromDecision(orgId, updated, targetStatus);
      } catch (aiErr) {
        console.warn('[AI] Online learning notice:', aiErr.message);
      }
      firebaseService.saveLeaveRequestToCloud(updated).catch(e => {
        console.warn('[FIREBASE] Background save leave request action notice:', e.message);
      });
      firebaseService.syncSingleEmployeeBalance(updated.user_id, reqYear, orgId).catch(e => {
        console.warn('[FIREBASE] Background sync leave balance action notice:', e.message);
      });
    }

    res.json({
      success: true,
      message: `Leave request #${id} ${targetStatus.toLowerCase()} successfully by ${reviewerDisplayName}.`,
      request: updated,
      aiModel: aiLeaveModel.getModel(orgId)
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// DEPARTMENT MANAGEMENT & EMPLOYEE DEPARTMENT ASSIGNMENT
// -----------------------------------------------------------------------------
router.get('/departments', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const includeMembers = req.query.includeMembers === 'true' || req.query.includeMembers === '1';
    const departments = await getDepartments(orgId, { includeMembers });
    res.json({ success: true, departments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/departments', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const {
      id, name, code, description, color,
      approver1Id, approver1Name, approver1Ids, approver1Names,
      approver2Id, approver2Name, approver2Ids, approver2Names,
      approver_1_id, approver_1_name, approver_1_ids, approver_1_names,
      approver_2_id, approver_2_name, approver_2_ids, approver_2_names
    } = req.body || {};

    const saved = await saveDepartment({
      id: id ? parseInt(id, 10) : null,
      orgId,
      name,
      code,
      description,
      color,
      approver1Id: approver1Id ?? approver_1_id ?? null,
      approver1Name: approver1Name ?? approver_1_name ?? null,
      approver1Ids: approver1Ids ?? approver_1_ids ?? null,
      approver1Names: approver1Names ?? approver_1_names ?? null,
      approver2Id: approver2Id ?? approver_2_id ?? null,
      approver2Name: approver2Name ?? approver_2_name ?? null,
      approver2Ids: approver2Ids ?? approver_2_ids ?? null,
      approver2Names: approver2Names ?? approver_2_names ?? null,
    });

    if (saved) {
      firebaseService.saveDepartmentToCloud(saved, orgId).catch(() => {});
    }
    res.json({ success: true, department: saved });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.delete('/departments/:id', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const id = parseInt(req.params.id, 10);
    const deleted = await deleteDepartment(id, orgId);
    if (!deleted) {
      return res.status(404).json({ success: false, error: `Department #${id} not found.` });
    }
    firebaseService.deleteDepartmentFromCloud(id, orgId).catch(() => {});
    res.json({ success: true, message: `Department #${id} deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/departments/assign-employees', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const { departmentName, userIds } = req.body || {};
    const result = await assignDepartmentToEmployees({ departmentName, userIds, orgId });
    firebaseService.syncEmployeeDepartmentToCloud(userIds, departmentName, orgId).catch(() => {});
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// AI LEAVE APPROVAL ASSISTANT (Local Self-Learning ML Model)
// -----------------------------------------------------------------------------
router.get('/ai/leave-model/status', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    let model = aiLeaveModel.getModel(orgId);
    if (model.samplesTrained === 0) {
      const history = await dbAll(
        `SELECT * FROM leave_requests WHERE UPPER(org_id) = UPPER(?) OR org_id IS NULL ORDER BY id ASC`,
        [orgId]
      );
      if (history && history.length > 0) {
        model = aiLeaveModel.trainFromHistory(orgId, history);
      }
    }
    res.json({ success: true, model });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/leave-model/train', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    const history = await dbAll(
      `SELECT * FROM leave_requests WHERE UPPER(org_id) = UPPER(?) OR org_id IS NULL ORDER BY id ASC`,
      [orgId]
    );
    const model = aiLeaveModel.trainFromHistory(orgId, history || []);
    res.json({
      success: true,
      message: `AI Leave Model trained on ${model.samplesTrained} historical decisions (${model.accuracy}% accuracy).`,
      model
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ai/leave-model/predict', async (req, res) => {
  try {
    const orgId = req.orgId || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    let model = aiLeaveModel.getModel(orgId);
    if (model.samplesTrained === 0) {
      const history = await dbAll(
        `SELECT * FROM leave_requests WHERE UPPER(org_id) = UPPER(?) OR org_id IS NULL ORDER BY id ASC`,
        [orgId]
      );
      if (history && history.length > 0) {
        aiLeaveModel.trainFromHistory(orgId, history);
      }
    }
    const prediction = aiLeaveModel.predictLeaveDecision(orgId, req.body.request || req.body, req.body.context || {});
    res.json({ success: true, prediction });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 6. Delete Leave Request
router.delete('/leave/requests/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await getLeaveRequestById(id);
    const deleted = await deleteLeaveRequest(id);
    if (!deleted) return res.status(404).json({ success: false, error: `Leave request #${id} not found` });
    const orgId = existing?.org_id || req.headers['x-organization-id'] || 'DSOFFICE_LUNUGAMWEHERA';
    firebaseService.deleteLeaveRequestFromCloud(orgId, id).catch(e => {
      console.warn('[FIREBASE] Background delete leave request notice:', e.message);
    });
    if (existing?.user_id) {
      const reqYear = parseInt((existing.start_date || '').substring(0, 4), 10) || new Date().getFullYear();
      firebaseService.syncSingleEmployeeBalance(existing.user_id, reqYear, orgId).catch(e => {
        console.warn('[FIREBASE] Background balance sync on deleteLeaveRequest error:', e.message);
      });
    }
    res.json({ success: true, message: `Leave request #${id} deleted successfully.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});



// ==========================================
// Organization Partition Management APIs
// ==========================================

// GET /api/partition/list - List all registered organization partitions with live metadata
router.get('/partition/list', async (req, res) => {
  try {
    const { getOrganizationPartitions, getPartitionLicense, dbAll } = require('./db');
    const { getStoredLicenseStatus } = require('./licenseService');

    let partitions = await getOrganizationPartitions();

    // Check if any additional partitions exist in employees or attendance_records
    const empOrgs = await dbAll(`SELECT DISTINCT org_id FROM employees WHERE org_id IS NOT NULL AND org_id != ''`);
    const attOrgs = await dbAll(`SELECT DISTINCT org_id FROM attendance_records WHERE org_id IS NOT NULL AND org_id != ''`);

    const knownIds = new Set(partitions.map(p => p.org_id));
    for (const r of [...empOrgs, ...attOrgs]) {
      const cleanId = (r.org_id || '').trim().toUpperCase();
      if (cleanId && !knownIds.has(cleanId)) {
        const { savePartition } = require('./db');
        await savePartition({ org_id: cleanId, org_name: cleanId.replace(/_/g, ' ') });
        knownIds.add(cleanId);
      }
    }

    // Reload partitions
    partitions = await getOrganizationPartitions();

    const orgConfig = await firebaseService.getOrganizationConfig();
    const activeOrgId = orgConfig.orgId || 'DSOFFICE_LUNUGAMWEHERA';

    const enhanced = await Promise.all(partitions.map(async p => {
      let licStatus = 'ACTIVE';
      let licDays = 365;
      try {
        const lic = await getStoredLicenseStatus(p.org_id);
        licStatus = lic.status;
        licDays = lic.remainingDays;
      } catch (e) {}
      return {
        orgId: p.org_id,
        orgName: p.org_name,
        employeeCount: p.employee_count || 0,
        recordCount: p.record_count || 0,
        licenseStatus: licStatus,
        licenseRemainingDays: licDays,
        isActive: Boolean(p.is_active)
      };
    }));

    res.json({
      success: true,
      activeOrgId,
      activeOrgName: orgConfig.orgName,
      partitions: enhanced,
      organizations: enhanced
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/partition/switch - Switch active organization partition
router.post('/partition/switch', async (req, res) => {
  if (req.user && req.user.role !== 'super_admin') {
    const userOrg = String(req.user.orgId || '').trim().toUpperCase();
    const reqOrg = String(req.body?.orgId || '').trim().toUpperCase();
    if (reqOrg && reqOrg !== userOrg) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Tenant user "' + req.user.username + '" is bound to partition "' + userOrg + '" and cannot switch to partition "' + reqOrg + '". Only super_admin can switch partitions.'
      });
    }
  }
  try {
    const { orgId } = req.body || {};
    if (!orgId) return res.status(400).json({ success: false, error: 'Partition orgId required' });
    const cleanOrgId = String(orgId).trim().toUpperCase();

    const { getPartitionById: getPart, savePartition: savePart, dbRun } = require('./db');
    let partition = await getPart(cleanOrgId);
    if (!partition && cleanOrgId !== 'ALL') {
      let initialName = cleanOrgId.replace(/_/g, ' ');
      if (firebaseService && typeof firebaseService.fetchOrganizationMetadataFromCloud === 'function') {
        const meta = await firebaseService.fetchOrganizationMetadataFromCloud(cleanOrgId).catch(() => null);
        if (meta && meta.orgName) initialName = meta.orgName;
      }
      await savePart({ org_id: cleanOrgId, org_name: initialName });
      partition = await getPart(cleanOrgId);
    }

    // Update SQLite active partition pointer (do NOT overwrite target partition's cloud data!)
    if (cleanOrgId !== 'ALL') {
      await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_org_id', ?)`, [cleanOrgId]);
      await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('cloud_org_id', ?)`, [cleanOrgId]);
      if (partition?.org_name) {
        await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_org_name', ?)`, [partition.org_name]);
      }
    }

    // Switch Firebase real-time listeners and pull ONLY target partition's cloud data (STRICTLY DOWNLOAD-ONLY: 0 uploads!)
    let autoSynced = false;
    let syncedCount = 0;
    let syncedEmployees = 0;
    if (firebaseService) {
      await firebaseService.switchActivePartition(cleanOrgId);

      if (cleanOrgId !== 'ALL') {
        try {
          if (typeof firebaseService.syncAllCloudFirst === 'function') {
            const pullRes = await firebaseService.syncAllCloudFirst({
              orgId: cleanOrgId,
              direction: 'download',
              reason: 'PARTITION_SWITCH',
              daysBack: 30,
              force: true
            });
            if (pullRes && pullRes.success) {
              autoSynced = true;
              syncedCount = pullRes.syncedAttendance || pullRes.summary?.attendance?.newInserted || 0;
              syncedEmployees = pullRes.syncedEmployees || pullRes.summary?.employees?.downloaded || 0;
            }
          }
        } catch (syncErr) {
          console.warn('[PARTITION] Download-only partition pull notice:', syncErr.message);
        }
      }
    }

    // Re-read partition & its partition-scoped settings after download so response has latest cloud metadata
    partition = cleanOrgId !== 'ALL' ? await getPart(cleanOrgId) : null;
    const partSettings = cleanOrgId !== 'ALL' ? await getPartitionSettingsMap(cleanOrgId) : {};
    const resolvedOrgName = partSettings.org_name || partSettings.firestore_org_name || partition?.org_name || cleanOrgId;

    if (cleanOrgId !== 'ALL' && resolvedOrgName) {
      await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('firestore_org_name', ?)`, [resolvedOrgName]);
      await dbRun(`INSERT OR REPLACE INTO settings (key, value) VALUES ('org_name', ?)`, [resolvedOrgName]);
    }

    res.json({
      success: true,
      orgId: cleanOrgId,
      orgName: resolvedOrgName,
      settings: partSettings,
      autoSynced,
      syncedCount,
      syncedEmployees
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/partition/create - Register a new organization partition
router.post('/partition/create', async (req, res) => {
  try {
    const { orgId, orgName, licenseKey } = req.body || {};
    if (!orgId) return res.status(400).json({ success: false, error: 'Partition ID is required' });
    const { savePartition, savePartitionLicense } = require('./db');
    const cleanId = String(orgId).trim().toUpperCase();
    const cleanName = String(orgName || cleanId.replace(/_/g, ' ')).trim();

    await savePartition({ org_id: cleanId, org_name: cleanName, license_key: licenseKey || null });
    let cloudLicenseSaved = false;
    if (licenseKey) {
      await savePartitionLicense(cleanId, licenseKey);
      invalidateLicenseCache();
      try {
        const cloudRes = await firebaseService.savePartitionLicenseToCloud(cleanId, licenseKey);
        cloudLicenseSaved = Boolean(cloudRes && cloudRes.success);
      } catch (cloudErr) {
        logger.warn('PARTITION', `Cloud license mirror deferred for ${cleanId}: ${cloudErr.message}`);
      }
    }

    res.json({ success: true, orgId: cleanId, orgName: cleanName, cloudLicenseSaved });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================================
// SYSTEM SOFTWARE UPDATE (GIT PULL) ENDPOINTS
// ============================================================================

const { execFile } = require('child_process');
const runGitCmd = (args, cwd) => new Promise((resolve, reject) => {
  execFile('git', args, { cwd, timeout: 30000, windowsHide: true }, (err, stdout, stderr) => {
    if (err) return reject(new Error((stderr || err.message || '').trim()));
    resolve((stdout || '').trim());
  });
});

// GET /api/system/update-status - Check if newer commits are available on remote Git branch
router.get('/system/update-status', async (req, res) => {
  const repoDir = path.join(__dirname, '..');
  try {
    const branch = await runGitCmd(['rev-parse', '--abbrev-ref', 'HEAD'], repoDir);
    const currentCommit = await runGitCmd(['rev-parse', '--short', 'HEAD'], repoDir);
    const currentMessage = await runGitCmd(['log', '-1', '--pretty=%s'], repoDir);

    // Fetch latest remote refs (best-effort if offline)
    let fetchError = null;
    try {
      await runGitCmd(['fetch', 'origin', branch], repoDir);
    } catch (fErr) {
      fetchError = fErr.message;
    }

    let commitsBehind = 0;
    let latestCommit = currentCommit;
    let changelog = [];

    if (!fetchError) {
      const behindStr = await runGitCmd(['rev-list', '--count', `HEAD..origin/${branch}`], repoDir);
      commitsBehind = parseInt(behindStr, 10) || 0;
      latestCommit = await runGitCmd(['rev-parse', '--short', `origin/${branch}`], repoDir);
      if (commitsBehind > 0) {
        const logOut = await runGitCmd(['log', `HEAD..origin/${branch}`, '--pretty=%h|%s|%ar', '-n', '10'], repoDir);
        changelog = logOut ? logOut.split(/\r?\n/).filter(Boolean).map(line => {
          const [hash, message, date] = line.split('|');
          return { hash, message, date };
        }) : [];
      }
    }

    res.json({
      success: true,
      branch,
      currentCommit,
      currentMessage,
      latestCommit,
      commitsBehind,
      updateAvailable: commitsBehind > 0,
      changelog,
      offline: Boolean(fetchError),
      fetchError
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/system/update-now - Pull latest updates from Git and install any new dependencies
router.post('/system/update-now', async (req, res) => {
  const repoDir = path.join(__dirname, '..');
  try {
    const branch = await runGitCmd(['rev-parse', '--abbrev-ref', 'HEAD'], repoDir);
    const beforeCommit = await runGitCmd(['rev-parse', '--short', 'HEAD'], repoDir);

    await runGitCmd(['fetch', 'origin', branch], repoDir);
    const pullOutput = await runGitCmd(['pull', '--ff-only', 'origin', branch], repoDir);
    const afterCommit = await runGitCmd(['rev-parse', '--short', 'HEAD'], repoDir);

    let npmInstalled = false;
    if (beforeCommit !== afterCommit) {
      try {
        const diffFiles = await runGitCmd(['diff', '--name-only', `${beforeCommit}..${afterCommit}`], repoDir);
        if (diffFiles.includes('package.json')) {
          await new Promise((resolve, reject) => {
            execFile(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--omit=dev'], { cwd: repoDir, timeout: 120000, windowsHide: true }, (err) => {
              if (err) return reject(err);
              resolve();
            });
          });
          npmInstalled = true;
        }
      } catch (npmErr) {
        console.warn('[UPDATE] npm install notice:', npmErr.message);
      }
    }

    res.json({
      success: true,
      updated: beforeCommit !== afterCommit,
      branch,
      beforeCommit,
      afterCommit,
      npmInstalled,
      output: pullOutput,
      message: beforeCommit !== afterCommit
        ? `Updated from ${beforeCommit} to ${afterCommit}. Restarting server...`
        : 'System is already up to date.'
    });

    // Trigger clean exit after response flushes so Tray/Service restarts with new code
    if (beforeCommit !== afterCommit && req.body?.autoRestart !== false) {
      setTimeout(() => {
        console.log('[UPDATE] Restarting server to apply updated code...');
        process.exit(0);
      }, 1500);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
