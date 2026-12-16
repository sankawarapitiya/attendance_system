const {
  dbGet,
  getSystemUserByUid,
  getPartitionSettingsMap,
  getApproverAssignmentsForUser,
} = require('../db');
const {
  normalizeRbacPolicy,
  checkModulePermission,
  getEffectiveModuleLevel,
} = require('../rbacPolicy');
const logger = require('../logger');

/**
 * Tenant-Level & Module-Level Role-Based Access Control (RBAC) Middleware Suite
 */

const orgPolicyCache = new Map();

function invalidateOrgRbacCache(orgId) {
  if (!orgId) {
    orgPolicyCache.clear();
    return;
  }
  orgPolicyCache.delete(String(orgId).trim().toUpperCase());
}

async function getOrgRbacPolicy(orgId = 'DSOFFICE_LUNUGAMWEHERA') {
  const cleanOrg = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
  if (orgPolicyCache.has(cleanOrg)) {
    return orgPolicyCache.get(cleanOrg);
  }
  try {
    const map = await getPartitionSettingsMap(cleanOrg, ['rbac_policy_json']);
    const normalized = normalizeRbacPolicy(map?.rbac_policy_json || null);
    orgPolicyCache.set(cleanOrg, normalized);
    return normalized;
  } catch (e) {
    return normalizeRbacPolicy(null);
  }
}

async function resolveUserFromTokenPayload(payload) {
  if (!payload || !payload.uid) return null;
  const uidStr = String(payload.uid);
  const orgId = String(payload.orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();

  // 1. Standard system_users lookup
  const sysUser = await getSystemUserByUid(uidStr, orgId);
  if (sysUser && sysUser.is_active !== 0) {
    const approverCtx = await getApproverAssignmentsForUser(sysUser, sysUser.org_id || orgId).catch(() => ({
      isApprover: false,
      stage1Departments: [],
      stage2Departments: [],
      employeeUserId: null,
    }));
    return {
      id: sysUser.id,
      uid: sysUser.uid,
      username: sysUser.username,
      email: sysUser.email,
      displayName: sysUser.display_name,
      role: sysUser.role,
      orgId: sysUser.org_id || orgId,
      employeeUserId: approverCtx.employeeUserId || payload.employeeUserId || null,
      isApprover: Boolean(approverCtx.isApprover),
      approverInfo: approverCtx,
    };
  }

  // 2. Employee / Department Approver session token (emp_<user_id>)
  const empId = uidStr.startsWith('emp_')
    ? uidStr.replace(/^emp_/, '').trim()
    : (payload.employeeUserId ? String(payload.employeeUserId).trim() : '');
  if (empId) {
    const empRow = await dbGet(
      `SELECT * FROM employees WHERE user_id = ? AND (UPPER(COALESCE(org_id, ?)) = ? OR org_id IS NULL OR org_id = '') LIMIT 1`,
      [empId, orgId, orgId]
    );
    if (empRow && empRow.is_active !== 0) {
      const approverCtx = await getApproverAssignmentsForUser({ employeeUserId: empRow.user_id }, orgId).catch(() => ({
        isApprover: false,
        stage1Departments: [],
        stage2Departments: [],
        employeeUserId: String(empRow.user_id),
      }));
      return {
        id: empRow.user_id,
        uid: `emp_${empRow.user_id}`,
        username: String(empRow.user_id),
        email: empRow.email || '',
        displayName: empRow.name || payload.displayName || `Employee #${empRow.user_id}`,
        role: payload.role || 'staff',
        orgId,
        employeeUserId: String(empRow.user_id),
        isApprover: Boolean(approverCtx.isApprover),
        approverInfo: approverCtx,
      };
    }
  }

  return null;
}

async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. No Authorization header provided.',
      });
    }

    const tokenStr = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!tokenStr) {
      return res.status(401).json({
        success: false,
        error: 'Invalid Authorization header format. Expected "Bearer <token>".',
      });
    }

    let payload = null;
    try {
      payload = JSON.parse(Buffer.from(tokenStr, 'base64').toString('utf8'));
    } catch (e) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authentication session token.',
      });
    }

    const resolved = await resolveUserFromTokenPayload(payload);
    if (!resolved) {
      return res.status(401).json({
        success: false,
        error: 'User account disabled or not found.',
      });
    }

    req.user = resolved;
    req.userRole = resolved.role;
    req.userOrgId = resolved.orgId;
    next();
  } catch (err) {
    logger.error('RBAC', 'Authentication error:', err.message);
    res.status(500).json({ success: false, error: 'Internal authentication error: ' + err.message });
  }
}

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  try {
    const tokenStr = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (tokenStr) {
      const payload = JSON.parse(Buffer.from(tokenStr, 'base64').toString('utf8'));
      const resolved = await resolveUserFromTokenPayload(payload);
      if (resolved) {
        req.user = resolved;
        req.userRole = resolved.role;
        req.userOrgId = resolved.orgId;
      }
    }
  } catch (e) {}
  next();
}

function enforceTenantBoundary(req, res, next) {
  if (!req.user) return next();
  if (req.user.role === 'super_admin') return next();

  const userOrg = String(req.user.orgId || '').trim().toUpperCase();
  const requestedOrg = (
    req.headers['x-organization-id'] ||
    req.query.orgId ||
    (req.body && req.body.orgId) ||
    ''
  ).toString().trim().toUpperCase();

  if (requestedOrg && requestedOrg !== 'ALL' && requestedOrg !== userOrg) {
    logger.warn('RBAC', `Blocked cross-tenant access attempt by user "${req.user.username}" (${userOrg}) to target partition "${requestedOrg}".`);
    return res.status(403).json({
      success: false,
      error: `Access Denied: Tenant boundary violation. User "${req.user.username}" is bound to partition "${userOrg}" and cannot access or modify partition "${requestedOrg}".`,
    });
  }

  req.headers['x-organization-id'] = userOrg;
  req.query.orgId = userOrg;
  if (req.body && typeof req.body === 'object' && req.body.orgId) {
    req.body.orgId = userOrg;
  }
  next();
}

function requireRoles(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required.' });
    }
    const currentRole = (req.user.role || '').toLowerCase();
    const isSuperAdmin = currentRole === 'super_admin';
    const isAllowed = allowedRoles.map((r) => r.toLowerCase()).includes(currentRole);

    if (!isSuperAdmin && !isAllowed) {
      logger.warn('RBAC', `Forbidden action: User "${req.user.username}" with role "${currentRole}" attempted access requiring [${allowedRoles.join(', ')}] on ${req.method} ${req.originalUrl}`);
      return res.status(403).json({
        success: false,
        error: `Forbidden: Insufficient privileges. Required role: [${allowedRoles.join(', ')}]. Current role: "${req.user.role}".`,
      });
    }
    next();
  };
}

/**
 * Module-level RBAC Guard:
 * Checks the organization's live RBAC policy matrix for `moduleKey` and `minLevel` ('view' | 'manage').
 * Works seamlessly whether `req.user` was hydrated by `optionalAuth`/`authenticateToken` OR `x-user-role` header.
 */
function requireModuleAccess(moduleKey, minLevel = 'manage') {
  return async (req, res, next) => {
    try {
      // Populate req.user opportunistically if Authorization header is present
      if (!req.user && req.headers.authorization) {
        await new Promise((resolve) => optionalAuth(req, res, resolve));
      }

      const orgId =
        req.userOrgId ||
        req.orgId ||
        req.headers['x-organization-id'] ||
        req.query?.orgId ||
        req.body?.orgId ||
        'DSOFFICE_LUNUGAMWEHERA';

      // If an authenticated user OR explicit x-user-role header is present, enforce module policy strictly
      const headerRole = String(req.headers['x-user-role'] || req.body?.role || '').trim().toLowerCase();
      if (!req.user && !headerRole) {
        // Local unauthenticated UI fallback (when no session token or role header was sent)
        return next();
      }

      const role = req.user ? req.user.role : headerRole;
      const isApprover = req.user ? Boolean(req.user.isApprover) : false;
      const policy = await getOrgRbacPolicy(orgId);
      const allowed = checkModulePermission(policy, role, isApprover, moduleKey, minLevel);

      if (!allowed) {
        const effective = getEffectiveModuleLevel(policy, role, isApprover, moduleKey);
        return res.status(403).json({
          success: false,
          error: `RBAC Access Denied: Your role ("${role}"${isApprover ? ' / Dept Approver' : ''}) has "${effective}" access on module "${moduleKey}", which requires "${minLevel}".`,
        });
      }
      next();
    } catch (err) {
      res.status(500).json({ success: false, error: 'RBAC policy check failed: ' + err.message });
    }
  };
}

const requireSuperAdmin = requireRoles(['super_admin']);
const requireTenantAdmin = requireRoles(['super_admin', 'admin']);
const requireManagerOrAbove = requireRoles(['super_admin', 'admin', 'manager']);

module.exports = {
  authenticateToken,
  optionalAuth,
  enforceTenantBoundary,
  requireRoles,
  requireModuleAccess,
  getOrgRbacPolicy,
  invalidateOrgRbacCache,
  requireSuperAdmin,
  requireTenantAdmin,
  requireManagerOrAbove,
};
