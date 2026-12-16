/**
 * Tenant-Level & Module-Level Role-Based Access Control (RBAC) Frontend Engine
 *
 * Enforces dynamic per-part ('none' | 'view' | 'manage') permissions across all
 * 11 management modules, synchronized with /api/rbac/policy and Cloud Firestore.
 */

(function (window) {
  'use strict';

  const STORAGE_KEY_TOKEN = 'speedface_auth_token';
  const STORAGE_KEY_USER = 'speedface_auth_user';
  const STORAGE_KEY_ORG = 'speedface_cloud_org_id';
  const STORAGE_KEY_POLICY = 'speedface_rbac_policy';

  const LEVEL_RANK = { none: 0, view: 1, manage: 2 };

  const DEFAULT_MODULES = [
    { key: 'dashboard', label: 'Dashboard & Live Analytics', icon: '📊', description: 'Overview KPIs, live punch feed, and attendance summaries' },
    { key: 'attendance_logs', label: 'Attendance Punch Logs', icon: '🕒', description: 'Biometric punch explorer, filtering, and manual log actions' },
    { key: 'reports', label: 'Reports & Timesheets', icon: '📑', description: 'Daily/monthly timesheets, late/OT summaries, Excel/PDF exports' },
    { key: 'employees', label: 'Employee Registry & Profiles', icon: '👥', description: 'Staff directory, add/edit/delete employees, bulk upload & groups' },
    { key: 'departments', label: 'Departments & 2-Stage Approvers', icon: '🏢', description: 'View department members/approvers vs create/edit/assign staff' },
    { key: 'leave_requests', label: 'Leave Requests & Approvals', icon: '📝', description: 'Apply/view leave requests vs approve/confirm/reject & web delete' },
    { key: 'leave_policies', label: 'Leave Balances, Categories & Policies', icon: '🏷️', description: 'Annual leave categories, policy rules, quota edits & recalculation' },
    { key: 'shifts_holidays', label: 'Working Shifts & Public Holidays', icon: '📅', description: 'Shift schedules, grace/short-leave/OT rules, and holiday calendar' },
    { key: 'devices', label: 'Biometric Terminals & Device Control', icon: '📟', description: 'SpeedFace terminals, device sync, push users, time sync & reboot' },
    { key: 'mobile_users', label: 'Mobile App Users & PIN Access', icon: '📱', description: 'Enable/disable mobile login, reset staff PINs, and mobile roles' },
    { key: 'api_settings', label: 'System Settings, Cloud Sync, API & Users', icon: '⚙️', description: 'Organization settings, system users, RBAC matrix, backups & API', adminLocked: true },
  ];

  const DEFAULT_MATRIX = {
    admin: {
      dashboard: 'manage', attendance_logs: 'manage', reports: 'manage', employees: 'manage',
      departments: 'manage', leave_requests: 'manage', leave_policies: 'manage',
      shifts_holidays: 'manage', devices: 'manage', mobile_users: 'manage', api_settings: 'manage',
    },
    manager: {
      dashboard: 'view', attendance_logs: 'view', reports: 'manage', employees: 'view',
      departments: 'view', leave_requests: 'manage', leave_policies: 'view',
      shifts_holidays: 'view', devices: 'none', mobile_users: 'view', api_settings: 'none',
    },
    approver: {
      dashboard: 'view', attendance_logs: 'view', reports: 'view', employees: 'view',
      departments: 'view', leave_requests: 'manage', leave_policies: 'none',
      shifts_holidays: 'view', devices: 'none', mobile_users: 'none', api_settings: 'none',
    },
    staff: {
      dashboard: 'view', attendance_logs: 'view', reports: 'view', employees: 'none',
      departments: 'view', leave_requests: 'view', leave_policies: 'none',
      shifts_holidays: 'none', devices: 'none', mobile_users: 'none', api_settings: 'none',
    },
  };

  let currentUser = null;
  let currentToken = null;
  let currentPolicy = { version: 1, matrix: JSON.parse(JSON.stringify(DEFAULT_MATRIX)) };
  let currentModules = DEFAULT_MODULES;

  try {
    currentToken = localStorage.getItem(STORAGE_KEY_TOKEN) || null;
    const userStr = localStorage.getItem(STORAGE_KEY_USER);
    if (userStr) currentUser = JSON.parse(userStr);
    const polStr = localStorage.getItem(STORAGE_KEY_POLICY);
    if (polStr) {
      const parsed = JSON.parse(polStr);
      if (parsed && parsed.matrix) currentPolicy = parsed;
    }
  } catch (e) {
    currentUser = null;
  }

  const RBAC = {
    STORAGE_KEY_TOKEN,
    STORAGE_KEY_USER,
    STORAGE_KEY_ORG,
    DEFAULT_MODULES,
    DEFAULT_MATRIX,

    getToken: function () {
      return currentToken || localStorage.getItem(STORAGE_KEY_TOKEN) || '';
    },

    getUser: function () {
      if (!currentUser) {
        try {
          const u = localStorage.getItem(STORAGE_KEY_USER);
          if (u) currentUser = JSON.parse(u);
        } catch (e) {}
      }
      return currentUser;
    },

    getRole: function () {
      const u = this.getUser();
      // If no user logged into local dashboard mode yet, default to admin for local desktop operator
      if (!u && !this.getToken()) return 'admin';
      return (u?.role || 'staff').toLowerCase();
    },

    getPolicy: function () {
      return currentPolicy;
    },

    getModules: function () {
      return currentModules;
    },

    setPolicy: function (policy, modules) {
      if (policy && policy.matrix) {
        currentPolicy = policy;
        try { localStorage.setItem(STORAGE_KEY_POLICY, JSON.stringify(policy)); } catch (e) {}
      }
      if (Array.isArray(modules) && modules.length > 0) {
        currentModules = modules;
      }
      this.applyUIPermissions();
      this.renderPolicyMatrixTable();
    },

    getPartitionId: function () {
      const u = this.getUser();
      const storedOrg = localStorage.getItem(STORAGE_KEY_ORG);
      const validStored = (storedOrg && storedOrg !== 'undefined' && storedOrg !== 'null') ? storedOrg.trim().toUpperCase() : null;
      if (u && (u.role || '').toLowerCase() === 'super_admin') {
        return validStored || (u.orgId ? String(u.orgId).trim().toUpperCase() : null) || 'DSOFFICE_LUNUGAMWEHERA';
      }
      if (u && u.orgId) {
        return String(u.orgId).trim().toUpperCase();
      }
      return validStored || 'DSOFFICE_LUNUGAMWEHERA';
    },

    setSession: function (token, user) {
      currentToken = token;
      currentUser = user;
      try {
        if (token) localStorage.setItem(STORAGE_KEY_TOKEN, token);
        if (user) {
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
          if (user.orgId) {
            localStorage.setItem(STORAGE_KEY_ORG, String(user.orgId).trim().toUpperCase());
          }
        }
      } catch (e) {}
      this.applyUIPermissions();
      this.refreshApproverContext();
    },

    clearSession: function () {
      currentToken = null;
      currentUser = null;
      try {
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        localStorage.removeItem(STORAGE_KEY_USER);
      } catch (e) {}
    },

    isSuperAdmin: function () {
      return this.getRole() === 'super_admin';
    },

    isTenantAdmin: function () {
      const r = this.getRole();
      return r === 'admin' || r === 'super_admin';
    },

    isManagerOrAbove: function () {
      const r = this.getRole();
      return r === 'manager' || r === 'admin' || r === 'super_admin';
    },

    getApproverInfo: function () {
      const u = this.getUser();
      const info = u?.approverInfo || {};
      return {
        isApprover: Boolean(info.isApprover || (info.stage1Departments?.length > 0) || (info.stage2Departments?.length > 0)),
        stage1Departments: Array.isArray(info.stage1Departments) ? info.stage1Departments : [],
        stage2Departments: Array.isArray(info.stage2Departments) ? info.stage2Departments : [],
        employeeUserId: u?.employeeUserId || null,
        department: u?.department || 'General',
      };
    },

    isDepartmentApprover: function () {
      return this.getApproverInfo().isApprover;
    },

    canAccessApprovals: function () {
      return this.canManage('leave_requests') || this.isManagerOrAbove() || this.isDepartmentApprover();
    },

    /**
     * Evaluates effective module level ('none' | 'view' | 'manage') for the logged-in user
     */
    getModuleLevel: function (moduleKey) {
      const role = this.getRole();
      if (role === 'super_admin' || role === 'admin') return 'manage';
      const matrix = (currentPolicy && currentPolicy.matrix) ? currentPolicy.matrix : DEFAULT_MATRIX;
      const mappedRole = role === 'employee' ? 'staff' : (matrix[role] ? role : 'staff');
      const baseLevel = matrix[mappedRole]?.[moduleKey] || DEFAULT_MATRIX[mappedRole]?.[moduleKey] || 'none';

      if (this.isDepartmentApprover() && mappedRole === 'staff') {
        const approverLevel = matrix.approver?.[moduleKey] || DEFAULT_MATRIX.approver?.[moduleKey] || 'none';
        return (LEVEL_RANK[approverLevel] || 0) > (LEVEL_RANK[baseLevel] || 0) ? approverLevel : baseLevel;
      }
      return baseLevel;
    },

    canView: function (moduleKey) {
      return (LEVEL_RANK[this.getModuleLevel(moduleKey)] || 0) >= LEVEL_RANK.view;
    },

    canManage: function (moduleKey) {
      return (LEVEL_RANK[this.getModuleLevel(moduleKey)] || 0) >= LEVEL_RANK.manage;
    },

    hasRole: function (roles) {
      if (this.isSuperAdmin()) return true;
      if (!Array.isArray(roles)) roles = [roles];
      const myRole = this.getRole();
      return roles.map(r => String(r).toLowerCase()).includes(myRole);
    },

    getAuthHeaders: function (existingHeaders = {}) {
      const headers = Object.assign({}, existingHeaders);
      const token = this.getToken();
      if (token) headers['Authorization'] = 'Bearer ' + token;
      const role = this.getRole();
      if (role) headers['x-user-role'] = role;
      const partition = this.getPartitionId();
      if (partition) headers['x-organization-id'] = partition;
      return headers;
    },

    fetchPolicyFromServer: async function () {
      try {
        const res = await fetch('/api/rbac/policy', { headers: this.getAuthHeaders() });
        const data = await res.json();
        if (data && data.success && data.policy) {
          this.setPolicy(data.policy, data.modules);
          return data.policy;
        }
      } catch (e) {}
      return currentPolicy;
    },

    refreshApproverContext: async function () {
      const token = this.getToken();
      if (!token) {
        return this.fetchPolicyFromServer();
      }
      try {
        const res = await fetch('/api/auth/approver-context', { headers: this.getAuthHeaders() });
        const data = await res.json();
        if (data && data.success) {
          const u = this.getUser() || {};
          u.employeeUserId = data.employeeUserId || u.employeeUserId || null;
          u.department = data.department || u.department || 'General';
          u.approverInfo = {
            isApprover: Boolean(data.isApprover),
            stage1Departments: data.stage1Departments || [],
            stage2Departments: data.stage2Departments || [],
          };
          currentUser = u;
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(u));
          if (data.rbacPolicy) {
            this.setPolicy(data.rbacPolicy, data.modules);
          } else {
            this.applyUIPermissions();
          }
          return u.approverInfo;
        }
      } catch (e) {}
      return null;
    },

    /**
     * Enforces module-by-module RBAC visibility across all tabs, subtabs, and management buttons
     */
    applyUIPermissions: function () {
      const role = this.getRole();
      const isSuper = this.isSuperAdmin();
      const isAdmin = this.isTenantAdmin();
      const isDeptApprover = this.isDepartmentApprover();
      const user = this.getUser();

      // 1. Topbar Partition Switcher
      const headerPartitionSelect = document.getElementById('headerOrgPartitionSelect');
      if (headerPartitionSelect) {
        headerPartitionSelect.disabled = !isSuper;
        headerPartitionSelect.title = isSuper
          ? 'Switch organization partition'
          : `Partition locked to your organization (${user?.orgId || this.getPartitionId()})`;
        headerPartitionSelect.classList.toggle('opacity-80', !isSuper);
        headerPartitionSelect.classList.toggle('cursor-not-allowed', !isSuper);
      }

      // 2. Sidebar Navigation Tabs Mapping
      const tabVisibility = {
        'tab-dashboard': this.canView('dashboard'),
        'tab-records': this.canView('attendance_logs'),
        'tab-reports': this.canView('reports'),
        'tab-employees': this.canView('employees'),
        'tab-leave': this.canView('leave_requests') || this.canView('departments') || this.canView('leave_policies'),
        'tab-shifts': this.canView('shifts_holidays'),
        'tab-device': this.canView('devices'),
        'tab-guide': this.canView('api_settings'),
        'tab-api': this.canView('api_settings'),
        'tab-settings': this.canView('api_settings'),
      };

      let firstAllowedTab = null;
      let activeTabForbidden = false;

      Object.entries(tabVisibility).forEach(([tabId, allowed]) => {
        if (allowed && !firstAllowedTab) firstAllowedTab = tabId;
        const navBtn = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
        if (navBtn) {
          navBtn.style.display = allowed ? '' : 'none';
          if (!allowed && navBtn.classList.contains('active')) {
            activeTabForbidden = true;
          }
        }
      });

      if (activeTabForbidden && firstAllowedTab && typeof window.switchTab === 'function') {
        window.switchTab(firstAllowedTab);
      }

      // Sidebar Terminal Quick Footer
      const sidebarTerms = document.getElementById('sidebarTerminalsContainer');
      if (sidebarTerms) sidebarTerms.style.display = this.canView('devices') ? '' : 'none';
      const quickSync = document.getElementById('quickSyncBtn');
      if (quickSync) quickSync.style.display = this.canManage('devices') ? '' : 'none';

      // 3. Declarative [data-rbac-roles] & [data-rbac-module]
      document.querySelectorAll('[data-rbac-roles]').forEach(el => {
        const allowedRoles = el.getAttribute('data-rbac-roles').split(',').map(r => r.trim().toLowerCase());
        el.style.display = (isSuper || allowedRoles.includes(role)) ? '' : 'none';
      });

      document.querySelectorAll('[data-rbac-module]').forEach(el => {
        const mod = el.getAttribute('data-rbac-module');
        const lvl = (el.getAttribute('data-rbac-level') || 'view').toLowerCase();
        const ok = lvl === 'manage' ? this.canManage(mod) : this.canView(mod);
        el.style.display = ok ? '' : 'none';
      });

      const toggleIds = (ids, allowed) => {
        ids.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.style.display = allowed ? '' : 'none';
        });
      };

      // 4. Module-Specific Management Button Controls
      // Employees management
      toggleIds([
        'btnAddEmployee', 'btnOpenAddEmployeeModal', 'btnPushAllToDevice',
        'btnManageEmpGroups', 'btnOpenBulkGroupModal', 'btnOpenBulkLeaveModal',
        'btnOpenBulkShiftModal', 'btnUploadEmployees', 'btnSyncUsers',
      ], this.canManage('employees'));

      // Departments management
      toggleIds(['btnManageDepartments'], this.canManage('departments'));

      // Leave Policies & Balances
      toggleIds(['btnSubtabBalances'], this.canView('leave_policies'));
      toggleIds([
        'btnSubtabPolicies', 'btnPushLeaveToCloud', 'btnTwoWaySyncLeave',
        'btnPullLeaveFromCloud', 'btnPushLeaveBalancesOnly',
      ], this.canManage('leave_policies'));

      // Shifts & Holidays management
      toggleIds([
        'btnAddShift', 'btnOpenAddShiftModal', 'btnAddHoliday',
        'btnUploadHolidays', 'btnSyncShiftsCloud', 'btnSyncHolidaysCloud',
      ], this.canManage('shifts_holidays'));

      // System Settings & Maintenance
      toggleIds([
        'sectionSystemUsersManagement', 'cardDbMaintenancePrune', 'btnOpenResetModal',
      ], this.canManage('api_settings'));

      document.querySelectorAll('.rbac-admin-only').forEach(el => {
        el.style.display = isAdmin ? '' : 'none';
      });

      // 5. User Display Badge in Header
      const userNameBadge = document.getElementById('headerLoggedInUserName');
      const userRoleBadge = document.getElementById('headerLoggedInUserRole');
      if (userNameBadge && user) {
        userNameBadge.textContent = user.displayName || user.username || user.email;
      }
      if (userRoleBadge && user) {
        let roleLabel = 'STAFF';
        let roleBg = 'bg-slate-700';
        if (role === 'super_admin') {
          roleLabel = 'SUPER ADMIN';
          roleBg = 'bg-purple-600';
        } else if (role === 'admin') {
          roleLabel = 'TENANT ADMIN';
          roleBg = 'bg-blue-600';
        } else if (role === 'manager') {
          roleLabel = 'HR MANAGER';
          roleBg = 'bg-emerald-600';
        } else if (isDeptApprover) {
          const info = this.getApproverInfo();
          const stages = [];
          if (info.stage1Departments.length) stages.push('S1');
          if (info.stage2Departments.length) stages.push('S2');
          roleLabel = `DEPT APPROVER (${stages.join('/')})`;
          roleBg = 'bg-indigo-600';
        }
        userRoleBadge.textContent = roleLabel;
        userRoleBadge.className = `px-2 py-0.5 rounded text-xs font-semibold text-white ${roleBg}`;
      }
    },

    /**
     * Renders the Interactive RBAC Permission Matrix inside System Settings (#rbacInteractiveMatrixBody)
     */
    renderPolicyMatrixTable: function () {
      const tbody = document.getElementById('rbacInteractiveMatrixBody');
      if (!tbody) return;

      const isAdmin = this.isTenantAdmin();
      const matrix = (currentPolicy && currentPolicy.matrix) ? currentPolicy.matrix : DEFAULT_MATRIX;
      const metaEl = document.getElementById('rbacPolicyUpdatedMeta');
      if (metaEl && currentPolicy?.updatedAt) {
        metaEl.textContent = `Last updated: ${new Date(currentPolicy.updatedAt).toLocaleString()} by ${currentPolicy.updatedBy || 'System'}`;
      }

      const renderCellSelect = (roleKey, modKey) => {
        const val = matrix[roleKey]?.[modKey] || DEFAULT_MATRIX[roleKey]?.[modKey] || 'none';
        const bg = val === 'manage' ? '#ecfdf5' : val === 'view' ? '#eff6ff' : '#fef2f2';
        const color = val === 'manage' ? '#047857' : val === 'view' ? '#1d4ed8' : '#b91c1c';
        const border = val === 'manage' ? '#6ee7b7' : val === 'view' ? '#93c5fd' : '#fecaca';
        return `
          <select
            class="rbac-matrix-select"
            data-role="${roleKey}"
            data-module="${modKey}"
            ${!isAdmin ? 'disabled' : ''}
            onchange="window.RBAC.onMatrixSelectStyle(this)"
            style="width: 100%; min-width: 130px; padding: 5px 8px; border-radius: 6px; font-size: 0.78rem; font-weight: 700; background: ${bg}; color: ${color}; border: 1px solid ${border}; cursor: ${isAdmin ? 'pointer' : 'not-allowed'};"
          >
            <option value="none" ${val === 'none' ? 'selected' : ''}>🚫 No Access</option>
            <option value="view" ${val === 'view' ? 'selected' : ''}>👁️ View Only</option>
            <option value="manage" ${val === 'manage' ? 'selected' : ''}>✏️ Full Manage</option>
          </select>
        `;
      };

      tbody.innerHTML = currentModules.map(mod => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 14px;">
            <div style="font-weight: 700; color: #0f172a; font-size: 0.85rem;">${mod.icon || '🔹'} ${mod.label}</div>
            <div style="font-size: 0.73rem; color: #64748b; margin-top: 2px;">${mod.description || ''}</div>
          </td>
          <td style="padding: 10px 12px; text-align: center;">
            <span class="badge" style="background: #dcfce7; color: #15803d; border: 1px solid #86efac; font-weight: 700; font-size: 0.73rem; padding: 4px 10px;">
              🔒 Full Manage
            </span>
          </td>
          <td style="padding: 10px 12px;">${renderCellSelect('manager', mod.key)}</td>
          <td style="padding: 10px 12px;">${renderCellSelect('approver', mod.key)}</td>
          <td style="padding: 10px 12px;">${renderCellSelect('staff', mod.key)}</td>
        </tr>
      `).join('');
    },

    onMatrixSelectStyle: function (sel) {
      if (!sel) return;
      const val = sel.value;
      sel.style.background = val === 'manage' ? '#ecfdf5' : val === 'view' ? '#eff6ff' : '#fef2f2';
      sel.style.color = val === 'manage' ? '#047857' : val === 'view' ? '#1d4ed8' : '#b91c1c';
      sel.style.borderColor = val === 'manage' ? '#6ee7b7' : val === 'view' ? '#93c5fd' : '#fecaca';
    },

    savePolicyMatrixFromUI: async function () {
      const btn = document.getElementById('btnSaveRbacMatrix');
      const selects = document.querySelectorAll('.rbac-matrix-select');
      const nextMatrix = {
        admin: Object.assign({}, DEFAULT_MATRIX.admin),
        manager: {},
        approver: {},
        staff: {},
      };
      selects.forEach(sel => {
        const r = sel.getAttribute('data-role');
        const m = sel.getAttribute('data-module');
        if (r && m && nextMatrix[r]) {
          nextMatrix[r][m] = sel.value;
        }
      });

      if (btn) { btn.disabled = true; btn.textContent = 'Saving & Syncing...'; }
      try {
        const res = await fetch('/api/rbac/policy', {
          method: 'POST',
          headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ matrix: nextMatrix }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Failed to save RBAC policy');
        this.setPolicy(data.policy, data.modules);
        if (typeof window.showToast === 'function') {
          window.showToast('RBAC permissions saved and synced to Cloud & Mobile App!', 'success');
        } else {
          alert('RBAC permissions saved and synced!');
        }
      } catch (err) {
        alert('Error saving RBAC permissions: ' + err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '💾 Save & Sync Permissions'; }
      }
    },

    resetPolicyMatrixToDefaults: async function () {
      if (!confirm('Reset all Role-Based Access Control permissions for this organization back to factory defaults?')) {
        return;
      }
      try {
        const res = await fetch('/api/rbac/policy/reset', {
          method: 'POST',
          headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Failed to reset RBAC policy');
        this.setPolicy(data.policy, data.modules);
        if (typeof window.showToast === 'function') {
          window.showToast('RBAC permissions reset to factory defaults.', 'success');
        }
      } catch (err) {
        alert('Error resetting RBAC permissions: ' + err.message);
      }
    },
  };

  window.RBAC = RBAC;

  const boot = () => {
    RBAC.applyUIPermissions();
    RBAC.renderPolicyMatrixTable();
    RBAC.refreshApproverContext();
    RBAC.fetchPolicyFromServer();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 80);
  }
})(window);
