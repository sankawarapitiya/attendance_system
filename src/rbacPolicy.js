/**
 * Module-by-Module Role-Based Access Control (RBAC) Policy Engine
 *
 * Defines the 11 canonical management parts, 3 access levels ('none' | 'view' | 'manage'),
 * default role permissions, normalization, and permission evaluation.
 */

const RBAC_MODULES = [
  {
    key: 'dashboard',
    label: 'Dashboard & Live Analytics',
    icon: '📊',
    description: 'Overview KPIs, live punch feed, and attendance summaries',
  },
  {
    key: 'attendance_logs',
    label: 'Attendance Punch Logs',
    icon: '🕒',
    description: 'Biometric punch explorer, filtering, and manual log actions',
  },
  {
    key: 'reports',
    label: 'Reports & Timesheets',
    icon: '📑',
    description: 'Daily/monthly timesheets, late/OT summaries, Excel/PDF exports',
  },
  {
    key: 'employees',
    label: 'Employee Registry & Profiles',
    icon: '👥',
    description: 'Staff directory, add/edit/delete employees, bulk upload & groups',
  },
  {
    key: 'departments',
    label: 'Departments & 2-Stage Approvers',
    icon: '🏢',
    description: 'View department members/approvers vs create/edit/assign staff',
  },
  {
    key: 'leave_requests',
    label: 'Leave Requests & Approvals',
    icon: '📝',
    description: 'Apply/view leave requests vs approve/confirm/reject & web delete',
  },
  {
    key: 'leave_policies',
    label: 'Leave Balances, Categories & Policies',
    icon: '🏷️',
    description: 'Annual leave categories, policy rules, quota edits & recalculation',
  },
  {
    key: 'shifts_holidays',
    label: 'Working Shifts & Public Holidays',
    icon: '📅',
    description: 'Shift schedules, grace/short-leave/OT rules, and holiday calendar',
  },
  {
    key: 'devices',
    label: 'Biometric Terminals & Device Control',
    icon: '📟',
    description: 'SpeedFace terminals, device sync, push users, time sync & reboot',
  },
  {
    key: 'mobile_users',
    label: 'Mobile App Users & PIN Access',
    icon: '📱',
    description: 'Enable/disable mobile login, reset staff PINs, and mobile roles',
  },
  {
    key: 'api_settings',
    label: 'System Settings, Cloud Sync, API & Users',
    icon: '⚙️',
    description: 'Organization settings, system users, RBAC matrix, backups & API',
    adminLocked: true,
  },
];

const VALID_LEVELS = ['none', 'view', 'manage'];
const LEVEL_RANK = { none: 0, view: 1, manage: 2 };

const DEFAULT_RBAC_MATRIX = {
  admin: {
    dashboard: 'manage',
    attendance_logs: 'manage',
    reports: 'manage',
    employees: 'manage',
    departments: 'manage',
    leave_requests: 'manage',
    leave_policies: 'manage',
    shifts_holidays: 'manage',
    devices: 'manage',
    mobile_users: 'manage',
    api_settings: 'manage',
  },
  manager: {
    dashboard: 'view',
    attendance_logs: 'view',
    reports: 'manage',
    employees: 'view',
    departments: 'view',
    leave_requests: 'manage',
    leave_policies: 'view',
    shifts_holidays: 'view',
    devices: 'none',
    mobile_users: 'view',
    api_settings: 'none',
  },
  approver: {
    dashboard: 'view',
    attendance_logs: 'view',
    reports: 'view',
    employees: 'view',
    departments: 'view',
    leave_requests: 'manage',
    leave_policies: 'none',
    shifts_holidays: 'view',
    devices: 'none',
    mobile_users: 'none',
    api_settings: 'none',
  },
  staff: {
    dashboard: 'view',
    attendance_logs: 'view',
    reports: 'view',
    employees: 'none',
    departments: 'view',
    leave_requests: 'view',
    leave_policies: 'none',
    shifts_holidays: 'none',
    devices: 'none',
    mobile_users: 'none',
    api_settings: 'none',
  },
};

function normalizeRbacPolicy(raw = null) {
  const parsed = typeof raw === 'string' ? (() => { try { return JSON.parse(raw); } catch { return {}; } })() : (raw || {});
  const sourceMatrix = parsed.matrix || parsed;
  const matrix = {};

  for (const role of ['admin', 'manager', 'approver', 'staff']) {
    matrix[role] = {};
    const defaults = DEFAULT_RBAC_MATRIX[role];
    const customRole = (sourceMatrix && typeof sourceMatrix[role] === 'object') ? sourceMatrix[role] : {};
    for (const mod of RBAC_MODULES) {
      if (role === 'admin') {
        // Admin always retains full management access (prevents lockout)
        matrix[role][mod.key] = 'manage';
      } else {
        const val = String(customRole[mod.key] || defaults[mod.key] || 'none').toLowerCase();
        matrix[role][mod.key] = VALID_LEVELS.includes(val) ? val : defaults[mod.key];
      }
    }
  }

  return {
    version: 1,
    matrix,
    updatedAt: parsed.updatedAt || new Date().toISOString(),
    updatedBy: parsed.updatedBy || 'System',
  };
}

/**
 * Resolves the effective permission level ('none' | 'view' | 'manage') for a user on a module.
 * If a 'staff' user is also a designated Department Approver, they receive the higher of
 * 'staff' and 'approver' permissions for that module.
 */
function getEffectiveModuleLevel(policy, role, isApprover, moduleKey) {
  const cleanRole = String(role || 'staff').toLowerCase();
  if (cleanRole === 'super_admin' || cleanRole === 'admin') {
    return 'manage';
  }
  const norm = policy && policy.matrix ? policy : normalizeRbacPolicy(policy);
  const mappedRole = cleanRole === 'employee' ? 'staff' : (norm.matrix[cleanRole] ? cleanRole : 'staff');
  const baseLevel = norm.matrix[mappedRole]?.[moduleKey] || 'none';

  if (isApprover && mappedRole === 'staff') {
    const approverLevel = norm.matrix.approver?.[moduleKey] || 'none';
    return LEVEL_RANK[approverLevel] > LEVEL_RANK[baseLevel] ? approverLevel : baseLevel;
  }
  return baseLevel;
}

function checkModulePermission(policy, role, isApprover, moduleKey, minLevel = 'view') {
  const effective = getEffectiveModuleLevel(policy, role, isApprover, moduleKey);
  return (LEVEL_RANK[effective] || 0) >= (LEVEL_RANK[minLevel] || 1);
}

module.exports = {
  RBAC_MODULES,
  VALID_LEVELS,
  LEVEL_RANK,
  DEFAULT_RBAC_MATRIX,
  normalizeRbacPolicy,
  getEffectiveModuleLevel,
  checkModulePermission,
};
