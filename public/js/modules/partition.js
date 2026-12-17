/**
 * Organization Partition & Multi-Tenant Frontend Module
 * 
 * Manages partition context, topbar switching, and dynamic domain hydration
 */

(function (window) {
  'use strict';

  const STORAGE_KEY_ORG = 'speedface_cloud_org_id';
  let cachedPartitions = [];
  let isSwitching = false;

  function normalizePartition(p) {
    if (!p) return null;
    const orgId = String(p.orgId || p.org_id || '').trim().toUpperCase();
    if (!orgId) return null;
    const orgName = String(p.orgName || p.org_name || orgId.replace(/_/g, ' ')).trim();
    return {
      ...p,
      orgId,
      org_id: orgId,
      orgName,
      org_name: orgName,
      employeeCount: p.employeeCount !== undefined ? p.employeeCount : p.employee_count,
      recordCount: p.recordCount !== undefined ? p.recordCount : p.record_count
    };
  }

  const PartitionManager = {
    getActivePartition: function () {
      if (window.RBAC && window.RBAC.getUser() && !window.RBAC.isSuperAdmin()) {
        const u = window.RBAC.getUser();
        if (u && u.orgId) return String(u.orgId).trim().toUpperCase();
      }
      if (window.state && window.state.selectedOrgPartition) {
        return String(window.state.selectedOrgPartition).trim().toUpperCase();
      }
      const saved = localStorage.getItem(STORAGE_KEY_ORG);
      if (saved && saved !== 'undefined' && saved !== 'null') {
        return String(saved).trim().toUpperCase();
      }
      return 'DSOFFICE_LUNUGAMWEHERA';
    },

    setActivePartition: function (orgId) {
      if (!orgId) return;
      const cleanId = String(orgId).trim().toUpperCase();
      localStorage.setItem(STORAGE_KEY_ORG, cleanId);
      if (window.state) {
        window.state.activePartition = cleanId;
        window.state.selectedOrgPartition = cleanId;
      }
    },

    fetchPartitions: async function () {
      try {
        const headers = window.RBAC ? window.RBAC.getAuthHeaders() : {};
        const res = await fetch('/api/partition/list', { headers });
        const data = await res.json();
        const rawList = (data && data.success && Array.isArray(data.partitions))
          ? data.partitions
          : (data && data.success && Array.isArray(data.organizations) ? data.organizations : null);
        if (rawList) {
          cachedPartitions = rawList.map(normalizePartition).filter(Boolean);
          return cachedPartitions;
        }
      } catch (err) {
        console.warn('[PARTITION] Error fetching partitions list:', err.message);
      }
      return cachedPartitions;
    },

    getCachedPartitions: function () {
      return cachedPartitions;
    },

    /**
     * Populate partition selector dropdowns across the application
     */
    populateDropdowns: function (partitionsList = null, overrideOrgName = null) {
      const rawParts = partitionsList || cachedPartitions;
      const parts = (rawParts || []).map(normalizePartition).filter(Boolean);
      const currentOrg = this.getActivePartition();
      const isSuper = window.RBAC ? window.RBAC.isSuperAdmin() : false;

      // Ensure the active partition is always represented in the list (unless 'ALL')
      const hasCurrent = currentOrg === 'ALL' || parts.some(p => p.orgId === currentOrg);
      if (!hasCurrent && currentOrg) {
        parts.unshift({
          orgId: currentOrg,
          org_id: currentOrg,
          orgName: overrideOrgName || currentOrg.replace(/_/g, ' '),
          org_name: overrideOrgName || currentOrg.replace(/_/g, ' ')
        });
      } else if (overrideOrgName && currentOrg && currentOrg !== 'ALL') {
        const found = parts.find(p => p.orgId === currentOrg);
        if (found) {
          found.orgName = overrideOrgName;
          found.org_name = overrideOrgName;
        }
      }

      if (parts.length === 0) return;

      // 1. Topbar Partition Switcher Select
      const switcherContainer = document.getElementById('headerOrgSwitcherContainer');
      if (switcherContainer) {
        switcherContainer.style.display = 'inline-flex';
      }
      const headerSelect = document.getElementById('headerOrgPartitionSelect');
      if (headerSelect) {
        headerSelect.innerHTML = '';
        parts.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.orgId;
          const staffStr = (p.employeeCount !== undefined && p.employeeCount !== null)
            ? ` (${p.employeeCount} staff)`
            : '';
          opt.textContent = `${p.orgName}${staffStr}`;
          if (p.orgId === currentOrg) {
            opt.selected = true;
          }
          headerSelect.appendChild(opt);
        });
        if (isSuper && parts.length > 1) {
          const allOpt = document.createElement('option');
          allOpt.value = 'ALL';
          allOpt.textContent = '🌐 All Organizations';
          if (currentOrg === 'ALL') allOpt.selected = true;
          headerSelect.appendChild(allOpt);
        }
        headerSelect.value = currentOrg;
      }

      // 2. System Login Partition Select
      const loginSelect = document.getElementById('selectLoginOrgId');
      if (loginSelect) {
        loginSelect.innerHTML = '';
        parts.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.orgId;
          opt.textContent = `🏛️ ${p.orgName} (${p.orgId})`;
          if (p.orgId === currentOrg) {
            opt.selected = true;
          }
          loginSelect.appendChild(opt);
        });
        if (currentOrg !== 'ALL') {
          loginSelect.value = currentOrg;
        }
      }

      // 3. Header Badge & Active Partition Text Elements
      const matched = parts.find(p => p.orgId === currentOrg);
      const displayName = overrideOrgName || (matched ? matched.orgName : currentOrg);
      const headerOrgBadge = document.getElementById('headerOrgBadge') || document.getElementById('headerActivePartitionName');
      if (headerOrgBadge) {
        headerOrgBadge.textContent = displayName;
      }
      document.querySelectorAll('.active-partition-text').forEach(el => {
        el.textContent = currentOrg;
      });

      // Re-apply RBAC to lock/unlock dropdown based on role
      if (window.RBAC) {
        window.RBAC.applyUIPermissions();
      }
    },

    /**
     * Switch the active organization partition (download-only server switch + full UI reload)
     */
    switchPartition: async function (targetOrgId, onCompleteOrOptions = null) {
      if (isSwitching) return;
      if (!targetOrgId) return;

      const options = (typeof onCompleteOrOptions === 'object' && onCompleteOrOptions !== null)
        ? onCompleteOrOptions
        : { onComplete: typeof onCompleteOrOptions === 'function' ? onCompleteOrOptions : null };
      const onComplete = options.onComplete || null;
      const force = Boolean(options.force);
      const hintOrgName = options.orgName || null;

      const cleanOrgId = String(targetOrgId).trim().toUpperCase();
      const currentOrg = this.getActivePartition();

      // Tenant permission check
      if (window.RBAC && window.RBAC.getUser() && !window.RBAC.isSuperAdmin()) {
        const userOrg = (window.RBAC.getUser()?.orgId || '').trim().toUpperCase();
        if (userOrg && cleanOrgId !== userOrg) {
          if (window.showToast) {
            window.showToast(`Access Denied: You are restricted to partition "${userOrg}".`, 'error');
          } else {
            alert(`Access Denied: Tenant users cannot switch to partition "${cleanOrgId}".`);
          }
          this.populateDropdowns();
          return;
        }
      }

      if (!force && cleanOrgId === currentOrg && !onComplete) {
        return; // Already on this partition
      }

      isSwitching = true;
      console.log(`[PARTITION] Switching active partition from "${currentOrg}" to "${cleanOrgId}"...`);

      // Immediately update local active partition & topbar display before async fetch
      this.setActivePartition(cleanOrgId);
      this.populateDropdowns(null, hintOrgName);

      if (window.showToast) {
        window.showToast(`Switching partition to "${hintOrgName || cleanOrgId}"...`, 'info', 2500);
      }

      try {
        const headers = window.RBAC
          ? window.RBAC.getAuthHeaders({ 'Content-Type': 'application/json' })
          : { 'Content-Type': 'application/json', 'x-organization-id': cleanOrgId };
        // Ensure target org header matches cleanOrgId for super_admin switches
        headers['x-organization-id'] = cleanOrgId;

        const res = await fetch('/api/partition/switch', {
          method: 'POST',
          headers,
          body: JSON.stringify({ orgId: cleanOrgId })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to switch partition on server.');
        }

        const resolvedName = data.orgName || hintOrgName || cleanOrgId;

        // Refresh partition list & dropdowns with updated org names and staff counts
        this.setActivePartition(cleanOrgId);
        await this.fetchPartitions();
        this.populateDropdowns(null, resolvedName);

        // Trigger full-system state reset & domain reload across all tabs
        if (typeof window.triggerPartitionReload === 'function') {
          await window.triggerPartitionReload(cleanOrgId, resolvedName, data);
        }

        // Re-populate dropdowns one more time in case counts updated during download
        await this.fetchPartitions();
        this.populateDropdowns(null, resolvedName);

        if (window.showToast) {
          const syncNote = data.autoSynced && (data.syncedEmployees > 0 || data.syncedCount > 0)
            ? ` (Downloaded ${data.syncedEmployees || 0} employees, ${data.syncedCount || 0} records)`
            : '';
          window.showToast(`Active partition loaded: "${resolvedName}"${syncNote}`, 'success', 3500);
        }

        if (typeof onComplete === 'function') {
          onComplete(cleanOrgId, data);
        }
      } catch (err) {
        console.error('[PARTITION] Error switching partition:', err.message);
        if (window.showToast) {
          window.showToast(`Partition sync notice: ${err.message}`, 'warning');
        }
        // If this was a forced login/tenant switch (or user is bound to cleanOrgId),
        // NEVER revert back to another partition's data — keep cleanOrgId and load local data!
        const isTenantLocked = window.RBAC && window.RBAC.getUser() && !window.RBAC.isSuperAdmin();
        if (force || isTenantLocked) {
          this.setActivePartition(cleanOrgId);
          this.populateDropdowns(null, hintOrgName || cleanOrgId);
          if (typeof window.triggerPartitionReload === 'function') {
            await window.triggerPartitionReload(cleanOrgId, hintOrgName || cleanOrgId, null).catch(() => {});
          }
        } else {
          // Revert to previous org on interactive super_admin switch failure
          this.setActivePartition(currentOrg);
          this.populateDropdowns();
        }
      } finally {
        isSwitching = false;
      }
    },

    init: async function () {
      await this.fetchPartitions();
      this.populateDropdowns();

      // Single canonical change listener on topbar partition selector
      const headerSelect = document.getElementById('headerOrgPartitionSelect');
      if (headerSelect && !headerSelect.dataset.partitionBound) {
        headerSelect.dataset.partitionBound = 'true';
        headerSelect.addEventListener('change', (e) => {
          this.switchPartition(e.target.value);
        });
      }
    }
  };

  window.PartitionManager = PartitionManager;

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PartitionManager.init());
  } else {
    setTimeout(() => PartitionManager.init(), 150);
  }
})(window);
