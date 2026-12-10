/**
 * Lightweight Local ML Model — Automated Leave Approval Assistant
 *
 * Uses Online Logistic Regression (SGD with L2 regularization) trained automatically
 * on ongoing leave approval/rejection outcomes. No external API keys required.
 *
 * Model weights are synced to Firestore `organizations/{orgId}/settings/ai_leave_model`
 * so both the Attendance System backend/web and Mobile App share the same trained model.
 */

const FEATURE_NAMES = [
  'daysNorm',           // Normalized days requested (0..1, capped at 7 days)
  'hasConflict',        // 1 if department overlap exists, else 0
  'deptCoverageRatio',  // Fraction of department already away (0..1)
  'balanceRatio',       // Available / total balance (0..1, 1 if quota-exempt)
  'isShortNotice',      // 1 if start_date within 2 days of request, else 0
  'isHalfDay',          // 1 if FIRST_HALF / SECOND_HALF, else 0
  'isPaidStatutory',    // 1 if CAS/MED/ANN, else 0
  'empApprovalRate',    // Employee's historical approval rate (0..1)
];

// Sensible HR cold-start prior weights (refined automatically as real decisions arrive)
const DEFAULT_WEIGHTS = {
  daysNorm: -0.45,
  hasConflict: -1.35,
  deptCoverageRatio: -1.10,
  balanceRatio: 1.20,
  isShortNotice: -0.35,
  isHalfDay: 0.40,
  isPaidStatutory: 0.30,
  empApprovalRate: 0.85,
};

const DEFAULT_BIAS = 0.25;
const LEARNING_RATE = 0.15;
const L2_REG = 0.01;

// In-memory model cache per organization
const orgModels = new Map();

function sigmoid(z) {
  const clamped = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-clamped));
}

function createDefaultModel(orgId) {
  return {
    orgId,
    version: 1,
    weights: { ...DEFAULT_WEIGHTS },
    bias: DEFAULT_BIAS,
    samplesTrained: 0,
    correctPredictions: 0,
    accuracy: 0,
    approvedCount: 0,
    rejectedCount: 0,
    lastTrainedAt: null,
    updatedAt: new Date().toISOString(),
  };
}

function getModel(orgId = 'DSOFFICE_LUNUGAMWEHERA') {
  const key = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
  if (!orgModels.has(key)) {
    orgModels.set(key, createDefaultModel(key));
  }
  return orgModels.get(key);
}

function setModel(orgId, modelData) {
  const key = String(orgId || 'DSOFFICE_LUNUGAMWEHERA').trim().toUpperCase();
  const base = createDefaultModel(key);
  const merged = {
    ...base,
    ...modelData,
    orgId: key,
    weights: { ...DEFAULT_WEIGHTS, ...(modelData?.weights || {}) },
  };
  orgModels.set(key, merged);
  return merged;
}

/**
 * Extracts normalized numeric features [0..1] for a leave request.
 */
function extractFeatures(request, context = {}) {
  const days = Number(request.days_requested ?? request.daysRequested ?? request.totalDays ?? 1) || 1;
  const daysNorm = Math.min(1, Math.max(0, days / 7));

  const hasConflict = context.hasConflict || request.hasConflict ? 1 : 0;
  const deptTotal = Math.max(1, Number(context.departmentSize || 5));
  const deptAway = Math.max(0, Number(context.departmentAwayCount || (hasConflict ? 1 : 0)));
  const deptCoverageRatio = Math.min(1, deptAway / deptTotal);

  const balanceRatio =
    context.balanceRatio !== undefined && context.balanceRatio !== null
      ? Math.min(1, Math.max(0, Number(context.balanceRatio)))
      : 0.8;

  // Short notice check (< 2 days between request creation and start_date)
  let isShortNotice = 0;
  const startStr = String(request.start_date || request.startDate || '').slice(0, 10);
  const createdStr = String(request.created_at || request.createdAt || new Date().toISOString()).slice(0, 10);
  if (startStr && createdStr) {
    const diffDays = (new Date(startStr) - new Date(createdStr)) / (1000 * 60 * 60 * 24);
    if (Number.isFinite(diffDays) && diffDays <= 2) {
      isShortNotice = 1;
    }
  }

  const dayType = String(request.day_type || request.dayType || 'FULL_DAY').toUpperCase();
  const isHalfDay =
    request.isHalfDay || dayType === 'FIRST_HALF' || dayType === 'SECOND_HALF' || dayType === 'HALF_DAY' ? 1 : 0;

  const code = String(request.leave_type_code || request.leaveTypeCode || request.leaveType || '').toUpperCase();
  const isPaidStatutory = ['CAS', 'CL', 'CASUAL', 'MED', 'SL', 'SICK', 'MEDICAL', 'ANN', 'AL', 'ANNUAL', 'VAC'].includes(code)
    ? 1
    : 0;

  const empApprovalRate =
    context.empApprovalRate !== undefined && context.empApprovalRate !== null
      ? Math.min(1, Math.max(0, Number(context.empApprovalRate)))
      : 0.75;

  return {
    daysNorm,
    hasConflict,
    deptCoverageRatio,
    balanceRatio,
    isShortNotice,
    isHalfDay,
    isPaidStatutory,
    empApprovalRate,
  };
}

/**
 * Predicts approval probability and recommendation for a leave request.
 */
function predictLeaveDecision(orgId, request, context = {}) {
  const model = getModel(orgId);
  const features = extractFeatures(request, context);

  let z = model.bias;
  for (const name of FEATURE_NAMES) {
    z += (model.weights[name] || 0) * (features[name] || 0);
  }

  const prob = sigmoid(z);
  const approvalProbability = Math.round(prob * 100);

  let recommendation = 'REVIEW';
  if (approvalProbability >= 68) {
    recommendation = 'APPROVE';
  } else if (approvalProbability <= 38) {
    recommendation = 'REJECT';
  }

  const distanceFromMid = Math.abs(prob - 0.5);
  let confidence = 'Low';
  if (distanceFromMid >= 0.28 && model.samplesTrained >= 5) {
    confidence = 'High';
  } else if (distanceFromMid >= 0.16) {
    confidence = 'Medium';
  }

  const reasons = [];
  if (features.hasConflict === 1) {
    reasons.push('Department coverage overlap detected');
  } else {
    reasons.push('No department coverage conflict');
  }
  if (features.balanceRatio >= 0.5) {
    reasons.push('Healthy leave balance available');
  } else if (features.balanceRatio < 0.25) {
    reasons.push('Low remaining leave balance');
  }
  if (features.isHalfDay === 1) {
    reasons.push('Minimal impact (Half-Day request)');
  } else if (features.daysNorm >= 0.7) {
    reasons.push('Extended duration leave request');
  }
  if (features.isShortNotice === 1) {
    reasons.push('Short notice submission');
  }
  if (model.samplesTrained > 0) {
    reasons.push(`Trained on ${model.samplesTrained} past decisions (${model.accuracy}% accuracy)`);
  } else {
    reasons.push('Using baseline HR policy model (auto-trains as you review)');
  }

  return {
    recommendation,
    approvalProbability,
    confidence,
    reasons,
    features,
    modelStats: {
      samplesTrained: model.samplesTrained,
      accuracy: model.accuracy,
      approvedCount: model.approvedCount,
      rejectedCount: model.rejectedCount,
      lastTrainedAt: model.lastTrainedAt,
    },
  };
}

/**
 * Online SGD update from a single resolved decision ('APPROVED' or 'REJECTED').
 */
function learnFromDecision(orgId, request, decision, context = {}) {
  const statusUpper = String(decision || '').trim().toUpperCase();
  if (statusUpper !== 'APPROVED' && statusUpper !== 'REJECTED') {
    return getModel(orgId);
  }

  const model = getModel(orgId);
  const label = statusUpper === 'APPROVED' ? 1 : 0;
  const features = extractFeatures(request, context);

  let z = model.bias;
  for (const name of FEATURE_NAMES) {
    z += (model.weights[name] || 0) * (features[name] || 0);
  }
  const pred = sigmoid(z);
  const predictedLabel = pred >= 0.5 ? 1 : 0;

  // Track running accuracy before weight update
  model.samplesTrained += 1;
  if (predictedLabel === label) {
    model.correctPredictions += 1;
  }
  if (label === 1) model.approvedCount += 1;
  else model.rejectedCount += 1;

  model.accuracy = Math.round((model.correctPredictions / model.samplesTrained) * 100);

  // SGD weight update with L2 regularization
  const error = pred - label;
  for (const name of FEATURE_NAMES) {
    const w = model.weights[name] || 0;
    const grad = error * (features[name] || 0) + L2_REG * (w - DEFAULT_WEIGHTS[name]);
    model.weights[name] = Number((w - LEARNING_RATE * grad).toFixed(4));
  }
  model.bias = Number((model.bias - LEARNING_RATE * error).toFixed(4));
  model.lastTrainedAt = new Date().toISOString();
  model.updatedAt = model.lastTrainedAt;

  return model;
}

/**
 * Batch-trains the model from scratch on all historical resolved leave requests.
 */
function trainFromHistory(orgId, allRequests = []) {
  const fresh = createDefaultModel(orgId);
  orgModels.set(fresh.orgId, fresh);

  const resolved = allRequests.filter((r) => {
    const s = String(r.status || r.status_upper || '').toUpperCase();
    return s === 'APPROVED' || s === 'REJECTED';
  });

  // Sort chronologically so online learning reflects real progression
  resolved.sort((a, b) =>
    String(a.created_at || a.createdAt || a.start_date || '').localeCompare(
      String(b.created_at || b.createdAt || b.start_date || '')
    )
  );

  // Track per-employee historical approval rates
  const empHistory = new Map();

  for (const req of resolved) {
    const uid = String(req.user_id || req.userId || '');
    const stats = empHistory.get(uid) || { approved: 0, total: 0 };
    const empApprovalRate = stats.total > 0 ? stats.approved / stats.total : 0.75;

    // Check overlap with previously approved requests in same department
    const dept = String(req.department || '').toLowerCase();
    const sA = String(req.start_date || req.startDate || '').slice(0, 10);
    const eA = String(req.end_date || req.endDate || sA).slice(0, 10);
    let deptAwayCount = 0;
    for (const other of resolved) {
      if (other === req) continue;
      if (String(other.status || '').toUpperCase() !== 'APPROVED') continue;
      if (dept && String(other.department || '').toLowerCase() !== dept) continue;
      const sB = String(other.start_date || other.startDate || '').slice(0, 10);
      const eB = String(other.end_date || other.endDate || sB).slice(0, 10);
      if (sA && sB && !(eA < sB || sA > eB)) {
        deptAwayCount += 1;
      }
    }

    const decision = String(req.status || req.status_upper || '').toUpperCase();
    learnFromDecision(orgId, req, decision, {
      hasConflict: deptAwayCount > 0,
      departmentAwayCount: deptAwayCount,
      empApprovalRate,
    });

    stats.total += 1;
    if (decision === 'APPROVED') stats.approved += 1;
    empHistory.set(uid, stats);
  }

  return getModel(orgId);
}

module.exports = {
  FEATURE_NAMES,
  DEFAULT_WEIGHTS,
  getModel,
  setModel,
  extractFeatures,
  predictLeaveDecision,
  learnFromDecision,
  trainFromHistory,
};
