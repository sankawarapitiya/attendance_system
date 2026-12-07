/**
 * Shift & Day Identification Engine
 * Handles Weekday/Weekend classification, Holiday matching, and Punctuality calculation.
 */

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DEFAULT_RULE_PRIORITY = ['morning_grace', 'short_leave', 'half_day', 'overtime'];

/**
 * Parses and normalizes a shift's rule_priority setting into an ordered array
 * containing all 4 canonical rule keys without duplicates.
 */
function parseRulePriority(raw) {
  const parts = Array.isArray(raw)
    ? raw.map(s => String(s || '').trim().toLowerCase()).filter(Boolean)
    : String(raw || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const ordered = [];
  for (const k of parts) {
    if (DEFAULT_RULE_PRIORITY.includes(k) && !ordered.includes(k)) {
      ordered.push(k);
    }
  }
  for (const k of DEFAULT_RULE_PRIORITY) {
    if (!ordered.includes(k)) ordered.push(k);
  }
  return ordered;
}

/**
 * Converts a "HH:MM" string to minutes from midnight.
 */
function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const parts = String(timeStr).split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

/**
 * Classifies a date as WEEKDAY (Working Day), WEEKEND (Weekly Off), or HOLIDAY.
 * @param {string|Date} dateInput - 'YYYY-MM-DD' or Date object
 * @param {Object} shift - { work_days: '1,2,3,4,5', ... }
 * @param {Array} holidays - Array of { holiday_date, name, holiday_type, is_recurring }
 */
function getDayClassification(dateInput, shift = null, holidays = []) {
  let dateStr = '';
  let dt;

  if (typeof dateInput === 'string') {
    dateStr = dateInput.slice(0, 10);
    dt = new Date(dateStr + 'T00:00:00');
  } else if (dateInput instanceof Date) {
    dateStr = dateInput.toISOString().slice(0, 10);
    dt = dateInput;
  } else {
    dt = new Date();
    dateStr = dt.toISOString().slice(0, 10);
  }

  const dayOfWeek = dt.getDay(); // 0 = Sunday, 1 = Monday ... 6 = Saturday
  const dayName = DAY_NAMES[dayOfWeek];

  // 1. Check if matches any holiday
  const monthDay = dateStr.slice(5); // 'MM-DD'
  const matchedHolidays = holidays.filter((h) => {
    if (!h.holiday_date) return false;
    const hDateStr = String(h.holiday_date).slice(0, 10);
    if (hDateStr === dateStr) return true;
    if (h.is_recurring && hDateStr.slice(5) === monthDay) return true;
    return false;
  });

  if (matchedHolidays.length > 0) {
    const combinedName = matchedHolidays.map((h) => h.name).join(' / ');
    const isBank = matchedHolidays.some((h) => h.bank_holiday) ? 1 : 0;
    const isPublic = matchedHolidays.some((h) => h.public_holiday) ? 1 : 0;
    const isMerc = matchedHolidays.some((h) => h.mercantile_holiday) ? 1 : 0;
    let holidayType = matchedHolidays[0].holiday_type || 'Public Holiday';
    if (isPublic && isBank && isMerc) holidayType = 'Public, Bank & Mercantile';
    else if (isPublic && isBank) holidayType = 'Public & Bank Holiday';
    else if (isPublic && isMerc) holidayType = 'Public & Mercantile Holiday';

    return {
      type: 'HOLIDAY',
      label: 'Holiday',
      name: combinedName,
      holidayType,
      bank_holiday: isBank,
      public_holiday: isPublic,
      mercantile_holiday: isMerc,
      dayOfWeek,
      dayName,
      isWorkingDay: false,
      badgeClass: 'badge-holiday',
      icon: '🎉'
    };
  }

  // 2. Check shift working days (default: Mon-Fri '1,2,3,4,5')
  const workDaysList = (shift && shift.work_days)
    ? String(shift.work_days).split(',').map((d) => parseInt(d.trim(), 10))
    : [1, 2, 3, 4, 5];

  const isWorkDay = workDaysList.includes(dayOfWeek);

  if (isWorkDay) {
    return {
      type: 'WEEKDAY',
      label: 'Working Day',
      name: dayName,
      dayOfWeek,
      dayName,
      isWorkingDay: true,
      badgeClass: 'badge-weekday',
      icon: '💼'
    };
  }

  return {
    type: 'WEEKEND',
    label: 'Weekend Off',
    name: dayName,
    dayOfWeek,
    dayName,
    isWorkingDay: false,
    badgeClass: 'badge-weekend',
    icon: '🏖️'
  };
}

/**
 * Calculates Overtime (OT) in hours based on company policy.
 *
 * Policy:
 * 1. Short Leave Days & Half Days are NOT allowed for OT Calculation (OT = 0).
 * 2. Employee must first cover the required full day.
 * 3. OT starts strictly after the first full hour (60 minutes) beyond the required full day end time.
 * 4. Once >= 60 mins, OT adds in 15-minute increments (0.25h):
 *    - 60m - 74m  -> 1.00 H
 *    - 75m - 89m  -> 1.25 H
 *    - 90m - 104m -> 1.50 H
 *    - 105m - 119m -> 1.75 H
 *    - 120m - 134m -> 2.00 H
 *
 * @param {number} extraMinutes - Minutes worked beyond required full day departure
 * @param {boolean} isFullDayEligible - True if day qualifies as Full Day and NO short leave was taken
 * @param {Object} options - { minOtMins: 60, otStepMins: 15 }
 */
function calculateOvertimeHours(extraMinutes, isFullDayEligible = true, options = {}) {
  if (!isFullDayEligible || extraMinutes < 0) {
    return 0;
  }

  const minOtMins = options.minOtMins !== undefined ? options.minOtMins : 60;
  const otStepMins = options.otStepMins !== undefined ? options.otStepMins : 15;

  if (extraMinutes < minOtMins) {
    return 0;
  }

  const quarters = Math.floor(extraMinutes / otStepMins);
  const otHours = (quarters * otStepMins) / 60;
  return parseFloat(otHours.toFixed(2));
}

/**
 * Normalizes all shift policy fields and feature toggles into a single consistent structure
 * used across monthly context evaluation, check-in/check-out evaluation, and daily summaries.
 *
 * Rule Evaluation Priority Order:
 *   1. Morning Grace Period Rules
 *   2. Short Leave Conditions & Rules
 *   3. Half Day & Full Day Calculation Rules
 *   4. Overtime (OT) Calculation Rules
 */
function normalizeShiftRules(shift = {}) {
  const s = shift || {};
  const isFlagEnabled = (val, defaultVal = true) => {
    if (val === undefined || val === null) return defaultVal;
    return val !== 0 && val !== '0' && val !== false && val !== 'false';
  };

  const startTime = s.start_time || s.shift_start || '08:30';
  const endTime = s.end_time || s.shift_end || '16:15';
  const shiftStartMins = timeToMinutes(startTime);
  const shiftEndMins = timeToMinutes(endTime);

  const graceMins = parseInt(s.grace_period_mins, 10) || 30;
  const maxMonthlyGraceDays = parseInt(s.monthly_grace_days, 10) || 2;
  const maxMonthlyShortLeaves = parseInt(s.monthly_short_leaves, 10) || 2;

  const mShortStartMins = timeToMinutes(s.morning_short_leave_start || '09:00');
  const mShortEndMins = timeToMinutes(s.morning_short_leave_end || '10:00');
  const eShortStartMins = timeToMinutes(s.evening_short_leave_start || '14:45');
  const eShortEndMins = timeToMinutes(s.evening_short_leave_end || endTime);

  const halfDayHours = parseFloat(s.half_day_hours) || 3.5;
  const lateHalfDayHours = parseFloat(s.late_half_day_hours) || 4.0;
  const standardHalfDayEndMins = shiftStartMins + Math.round(halfDayHours * 60);
  const lateHalfDayDurationMins = Math.round(lateHalfDayHours * 60);
  const lateHalfDayBaseMins = shiftStartMins + lateHalfDayDurationMins;

  const otMinMins = parseInt(s.ot_min_mins, 10) || 60;
  const otStepMins = parseInt(s.ot_step_mins, 10) || 15;

  return {
    startTime,
    endTime,
    shiftStartMins,
    shiftEndMins,
    // Priority 1: Morning Grace Period Rules
    isMorningGraceEnabled: isFlagEnabled(s.enable_morning_grace, true),
    graceMins,
    maxMonthlyGraceDays,
    // Priority 2: Short Leave Conditions & Rules
    isShortLeaveEnabled: isFlagEnabled(s.enable_short_leave, true),
    maxMonthlyShortLeaves,
    mShortStartMins,
    mShortEndMins,
    eShortStartMins,
    eShortEndMins,
    disallowGraceAndShortLeaveSameDay: isFlagEnabled(s.disallow_grace_and_short_leave_same_day, true),
    // Priority 3: Half Day & Full Day Calculation Rules
    isHalfDayCalcEnabled: isFlagEnabled(s.enable_half_day_calc, true),
    requireLateCover: isFlagEnabled(s.late_cover_end, true),
    halfDayHours,
    lateHalfDayHours,
    standardHalfDayEndMins,
    lateHalfDayDurationMins,
    lateHalfDayBaseMins,
    // Priority 4: Overtime (OT) Calculation Rules
    isOvertimeEnabled: isFlagEnabled(s.enable_overtime, true),
    otMinMins,
    otStepMins,
    rulePriority: parseRulePriority(s.rule_priority),
    workDays: s.work_days || '1,2,3,4,5'
  };
}

/**
 * Evaluates punch punctuality against the assigned shift schedule.
 *
 * Strict Rule Evaluation Priority Order:
 * 1. Morning Grace Period Rules:
 *    - Allowed only at start of day (arrival within shift_start + grace_period_mins).
 *    - Max N days per calendar month (monthly_grace_days).
 *    - When granted, arrival is excused (no late covering required).
 *    - If disallow_grace_and_short_leave_same_day is enabled, blocks Evening Short Leave on the same day.
 *    - If monthly Grace quota is exhausted, falls through to Priority 2 (Short Leave) if arrival is within Short Leave window.
 *
 * 2. Short Leave Conditions & Rules:
 *    - Morning Short Leave: Arrival within [morning_short_leave_start, morning_short_leave_end] (if not already handled by Priority 1 Grace).
 *      - Departs >= shift end -> Full Day (Short Leave). NOT eligible for OT.
 *      - Departs after covering late_half_day_hours (e.g. 4h) -> Half Day (Short Leave). NOT eligible for OT.
 *    - Evening Short Leave: Departure within [evening_short_leave_start, min(evening_short_leave_end, shift_end)).
 *      - Allowed when arrived on time (<= shift_start), or with Morning Grace only if same-day combination is permitted.
 *      - Mutually exclusive with Morning Short Leave. Qualifies as Full Day (Short Leave Evening). NOT eligible for OT.
 *
 * 3. Half Day & Full Day Calculation Rules:
 *    - Arrival after morning_short_leave_end (when Short Leave cutoff applies):
 *      - Covers late_half_day_hours (e.g. 4h) -> Half Day (4h Covered). NOT eligible for OT.
 *    - On-Time or Grace-Excused: Half Day = shift_start + half_day_hours, Full Day = shift_end.
 *    - Late (with late_cover_end): Half Day = shift_start + late_half_day_hours + late_mins, Full Day = shift_end + late_mins.
 *
 * 4. Overtime (OT) Calculation Rules:
 *    - Evaluated ONLY after Full Day is satisfied and NO Short Leave / Half Day applies.
 *    - Starts after ot_min_mins (default 60m) beyond required Full Day departure, adding in ot_step_mins (default 15m) increments.
 *
 * @param {string} punchTimeStr - 'YYYY-MM-DD HH:MM:SS'
 * @param {Object} shift - Shift configuration object
 * @param {Object} dayClassification - Result of getDayClassification
 * @param {number} punchState - 0 = Check-In, 1 = Check-Out, etc.
 * @param {Object} context - Calculation context from buildMonthlyGraceAndLateMap
 */
function evaluatePunchPunctuality(punchTimeStr, shift, dayClassification, punchState = 0, context = {}, punchId = null) {
  if (!punchTimeStr) {
    return { status: 'UNKNOWN', label: '-', badgeClass: 'badge-tag', otHours: 0 };
  }

  const timePart = punchTimeStr.length >= 19 ? punchTimeStr.slice(11, 16) : punchTimeStr.slice(0, 5);
  const punchMins = timeToMinutes(timePart);
  const firstMins = context.firstMins !== undefined ? context.firstMins : punchMins;
  const isExplicitCheckOut = (punchState === 1 || punchState === 5);

  const rules = normalizeShiftRules(shift);
  const {
    shiftStartMins,
    shiftEndMins,
    isMorningGraceEnabled,
    graceMins,
    maxMonthlyGraceDays,
    isShortLeaveEnabled,
    maxMonthlyShortLeaves,
    mShortStartMins,
    mShortEndMins,
    eShortStartMins,
    eShortEndMins,
    disallowGraceAndShortLeaveSameDay,
    isHalfDayCalcEnabled,
    requireLateCover,
    lateHalfDayHours,
    standardHalfDayEndMins,
    lateHalfDayDurationMins,
    lateHalfDayBaseMins,
    isOvertimeEnabled,
    otMinMins,
    otStepMins
  } = rules;

  // ----------------------------------------------------
  // Determine punch role in the daily schedule:
  // First punch = CHECK_IN
  // Last punch (if > 1 punch) = CHECK_OUT
  // Punches in between = INTERMEDIATE
  // ----------------------------------------------------
  let punchRole = 'CHECK_IN';
  if (context && context.totalPunches !== undefined) {
    if (context.totalPunches > 1) {
      if (punchId && context.firstPunchId && punchId === context.firstPunchId) {
        punchRole = 'CHECK_IN';
      } else if (punchId && context.lastPunchId && punchId === context.lastPunchId) {
        punchRole = 'CHECK_OUT';
      } else if (!punchId && context.firstPunchTime && String(punchTimeStr) === String(context.firstPunchTime)) {
        punchRole = 'CHECK_IN';
      } else if (!punchId && context.lastPunchTime && String(punchTimeStr) === String(context.lastPunchTime)) {
        punchRole = 'CHECK_OUT';
      } else {
        punchRole = 'INTERMEDIATE';
      }
    } else {
      punchRole = 'CHECK_IN';
    }
  } else {
    // Fallback when no context available
    punchRole = (isExplicitCheckOut || (isHalfDayCalcEnabled ? punchMins >= standardHalfDayEndMins : punchMins >= (shiftStartMins + 120))) ? 'CHECK_OUT' : 'CHECK_IN';
  }

  // If punched on Holiday or Weekend
  if (!dayClassification.isWorkingDay) {
    let otHours = 0;
    if (isOvertimeEnabled && punchRole === 'CHECK_OUT' && punchMins > firstMins) {
      const workedMins = punchMins - firstMins;
      otHours = calculateOvertimeHours(workedMins, true, { minOtMins: otMinMins, otStepMins });
    }

    if (dayClassification.type === 'HOLIDAY') {
      const label = otHours > 0 ? `Holiday Worked (+${otHours}H OT)` : 'Holiday Worked';
      return {
        status: 'HOLIDAY_WORKED',
        label,
        role: punchRole,
        roleLabel: punchRole === 'CHECK_IN' ? 'Check-In' : (punchRole === 'CHECK_OUT' ? 'Check-Out' : 'Log / Break'),
        roleBadge: punchRole === 'CHECK_IN' ? 'badge-in' : (punchRole === 'CHECK_OUT' ? 'badge-out' : 'badge-tag'),
        otHours,
        badgeClass: 'badge-worked-off',
        icon: '🎉',
        isException: true
      };
    }
    const label = otHours > 0 ? `Weekend Worked (+${otHours}H OT)` : 'Weekend Worked';
    return {
      status: 'WEEKEND_WORKED',
      label,
      role: punchRole,
      roleLabel: punchRole === 'CHECK_IN' ? 'Check-In' : (punchRole === 'CHECK_OUT' ? 'Check-Out' : 'Log / Break'),
      roleBadge: punchRole === 'CHECK_IN' ? 'badge-in' : (punchRole === 'CHECK_OUT' ? 'badge-out' : 'badge-tag'),
      otHours,
      badgeClass: 'badge-worked-off',
      icon: '🏖️',
      isException: true
    };
  }

  // Working day evaluation
  if (!shift || !shift.start_time) {
    return {
      status: 'RECORDED',
      label: 'Present',
      role: punchRole,
      roleLabel: punchRole === 'CHECK_IN' ? 'Check-In' : (punchRole === 'CHECK_OUT' ? 'Check-Out' : 'Log / Break'),
      roleBadge: punchRole === 'CHECK_IN' ? 'badge-in' : (punchRole === 'CHECK_OUT' ? 'badge-out' : 'badge-tag'),
      otHours: 0,
      badgeClass: 'badge-on-time',
      icon: '✓'
    };
  }

  // ----------------------------------------------------
  // Intermediate Punch (between first and last of the day)
  // ----------------------------------------------------
  if (punchRole === 'INTERMEDIATE') {
    return {
      status: 'INTERMEDIATE',
      label: 'Intermediate Punch',
      role: 'INTERMEDIATE',
      roleLabel: 'Log / Break',
      roleBadge: 'badge-tag',
      badgeClass: 'badge-tag',
      otHours: 0,
      icon: '🔄'
    };
  }

  const isMorningGraceUsed = isMorningGraceEnabled && !!context.isMorningGraceUsed;
  const isMorningShortLeaveUsed = isShortLeaveEnabled && !!context.isMorningShortLeave;
  const isEveningShortLeaveUsed = isShortLeaveEnabled && !!context.isEveningShortLeave;
  const morningLateMins = Math.max(0, parseInt(context.morningLateMinutes, 10) || 0);

  // ----------------------------------------------------
  // Check-Out Evaluation (Last punch of the day)
  // Strict Order: Priority 2 (Short Leave) -> Priority 3 (Half/Full Day) -> Priority 4 (OT)
  // Note: Grace Period NEVER applies to evening early sign-off.
  // ----------------------------------------------------
  if (punchRole === 'CHECK_OUT') {
    // ----------------------------------------------------
    // PRIORITY 2: Short Leave Conditions & Rules (evaluated BEFORE Half/Full Day & OT)
    // ----------------------------------------------------
    // 2a. Morning Short Leave used today -> NO OT (Priority 4 disabled)
    if (isShortLeaveEnabled && isMorningShortLeaveUsed) {
      if (punchMins >= shiftEndMins) {
        return {
          status: 'ON_TIME_SHORT_LEAVE',
          label: 'Full Day (Short Leave)',
          role: 'CHECK_OUT',
          roleLabel: 'Check-Out',
          roleBadge: 'badge-out',
          otHours: 0,
          badgeClass: 'badge-on-time',
          icon: '✓'
        };
      }
      if (isHalfDayCalcEnabled && punchMins >= firstMins + lateHalfDayDurationMins) {
        return {
          status: 'HALF_DAY',
          label: 'Half Day (Short Leave)',
          role: 'CHECK_OUT',
          roleLabel: 'Check-Out',
          roleBadge: 'badge-out',
          otHours: 0,
          badgeClass: 'badge-half-day',
          icon: '🌓'
        };
      }
      const targetMins = isHalfDayCalcEnabled ? (firstMins + lateHalfDayDurationMins) : shiftEndMins;
      const shortMins = Math.max(1, targetMins - punchMins);
      return {
        status: 'EARLY_OUT',
        label: `Early Out (${shortMins}m)`,
        earlyMinutes: shortMins,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours: 0,
        badgeClass: 'badge-early-out',
        icon: '⏰'
      };
    }

    // 2b. Evening Short Leave used today -> NO OT (Priority 4 disabled)
    // Strict Mutual Exclusion with Morning Short Leave, and with Morning Grace if configured.
    // Supports both on-time arrivals (eShortStartMins <= out < shiftEndMins) and late arrivals whose late time
    // is covered into the Evening Short Leave window (eShortStartMins + lateMins <= out < shiftEndMins + lateMins).
    const eveningShortLeavePermitted = !isMorningShortLeaveUsed && (!disallowGraceAndShortLeaveSameDay || !isMorningGraceUsed);
    const effectiveLateForSl = (isMorningGraceUsed || !requireLateCover) ? 0 : morningLateMins;
    const requiredEveningSlMin = eShortStartMins + effectiveLateForSl;
    const requiredFullDayEndForSl = shiftEndMins + effectiveLateForSl;
    if (isShortLeaveEnabled && isEveningShortLeaveUsed && eveningShortLeavePermitted && punchMins >= requiredEveningSlMin && punchMins < requiredFullDayEndForSl) {
      const slOrd = parseInt(context.shortLeaveOrdinal, 10) || 1;
      return {
        status: 'ON_TIME_SHORT_LEAVE',
        label: `Full Day (Short Leave Evening ${slOrd}/${maxMonthlyShortLeaves})`,
        shortLeaveOrdinal: slOrd,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours: 0,
        badgeClass: 'badge-on-time',
        icon: '✓'
      };
    }

    // ----------------------------------------------------
    // PRIORITY 3: Half Day & Full Day Calculation Rules
    // (incorporating Priority 1 Morning Grace excuse when isMorningGraceUsed === true)
    // ----------------------------------------------------
    const effectiveMorningLateMins = (isMorningGraceUsed || !requireLateCover) ? 0 : morningLateMins;
    const requiredFullDayEndMins = shiftEndMins + effectiveMorningLateMins;

    // 3a. If Half Day calculation is DISABLED -> simple Full Day check + Priority 4 OT
    if (!isHalfDayCalcEnabled) {
      if (punchMins >= requiredFullDayEndMins) {
        const baseLabel = effectiveMorningLateMins > 0
          ? 'Full Day (Late Covered)'
          : 'Full Day Completed';

        // PRIORITY 4: Overtime (OT) Calculation Rules
        let otHours = 0;
        if (isOvertimeEnabled) {
          const extraMins = punchMins - requiredFullDayEndMins;
          otHours = calculateOvertimeHours(extraMins, true, { minOtMins: otMinMins, otStepMins });
        }
        const displayLabel = otHours > 0 ? `${baseLabel} (+${otHours}H OT)` : baseLabel;
        return {
          status: 'ON_TIME',
          label: displayLabel,
          baseLabel,
          role: 'CHECK_OUT',
          roleLabel: 'Check-Out',
          roleBadge: 'badge-out',
          otHours,
          badgeClass: 'badge-on-time',
          icon: '✓'
        };
      }
      const earlyMins = Math.max(1, requiredFullDayEndMins - punchMins);
      return {
        status: 'EARLY_OUT',
        label: `Early Out (${earlyMins}m)`,
        earlyMinutes: earlyMins,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours: 0,
        badgeClass: 'badge-early-out',
        icon: '⏰'
      };
    }

    // 3b. Arrival after Morning Short Leave cutoff (e.g. > 10:00) -> Can cover late_half_day_hours for Half Day -> NO OT
    if (isShortLeaveEnabled && !isMorningGraceUsed && firstMins > mShortEndMins) {
      const requiredHalfMins = firstMins + lateHalfDayDurationMins;
      if (punchMins >= requiredHalfMins) {
        return {
          status: 'HALF_DAY',
          label: `Half Day (${lateHalfDayHours}h Covered)`,
          role: 'CHECK_OUT',
          roleLabel: 'Check-Out',
          roleBadge: 'badge-out',
          otHours: 0,
          badgeClass: 'badge-half-day',
          icon: '🌓'
        };
      }
      const earlyMins = Math.max(1, requiredHalfMins - punchMins);
      return {
        status: 'EARLY_OUT',
        label: `Early Out (${earlyMins}m)`,
        earlyMinutes: earlyMins,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours: 0,
        badgeClass: 'badge-early-out',
        icon: '⏰'
      };
    }

    // 3c. Standard Full Day & Half Day Target Calculation
    const requiredHalfDayEndMins = effectiveMorningLateMins > 0
      ? (lateHalfDayBaseMins + effectiveMorningLateMins)
      : standardHalfDayEndMins;

    // Full Day
    if (punchMins >= requiredFullDayEndMins) {
      const baseLabel = effectiveMorningLateMins > 0
        ? 'Full Day (Late Covered)'
        : 'Full Day Completed';

      // PRIORITY 4: Overtime (OT) Calculation Rules (only after Full Day is met & no Short Leave)
      let otHours = 0;
      if (isOvertimeEnabled && !isMorningShortLeaveUsed && !isEveningShortLeaveUsed) {
        const extraMins = punchMins - requiredFullDayEndMins;
        otHours = calculateOvertimeHours(extraMins, true, { minOtMins: otMinMins, otStepMins });
      }

      const displayLabel = otHours > 0 ? `${baseLabel} (+${otHours}H OT)` : baseLabel;

      return {
        status: 'ON_TIME',
        label: displayLabel,
        baseLabel,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours,
        badgeClass: 'badge-on-time',
        icon: '✓'
      };
    }

    // Half Day -> NO OT (Priority 4 disabled on Half Days)
    if (punchMins >= requiredHalfDayEndMins) {
      let label = effectiveMorningLateMins > 0
        ? 'Half Day (Late Covered)'
        : 'Half Day Completed';
      if (context.shortLeaveLimitExceeded && punchMins >= requiredEveningSlMin && punchMins < requiredFullDayEndMins) {
        label = 'Half Day (No Short Leaves Available)';
      }
      return {
        status: 'HALF_DAY',
        label,
        role: 'CHECK_OUT',
        roleLabel: 'Check-Out',
        roleBadge: 'badge-out',
        otHours: 0,
        badgeClass: 'badge-half-day',
        icon: '🌓'
      };
    }

    // Early Out -> NO OT
    const targetMins = (punchMins >= standardHalfDayEndMins && punchMins < requiredHalfDayEndMins)
      ? requiredHalfDayEndMins
      : requiredFullDayEndMins;
    const earlyMins = Math.max(1, targetMins - punchMins);
    return {
      status: 'EARLY_OUT',
      label: `Early Out (${earlyMins}m)`,
      earlyMinutes: earlyMins,
      role: 'CHECK_OUT',
      roleLabel: 'Check-Out',
      roleBadge: 'badge-out',
      otHours: 0,
      badgeClass: 'badge-early-out',
      icon: '⏰'
    };
  }

  // ----------------------------------------------------
  // Morning Arrival / Check-In Evaluation
  // Strict Order: On Time -> Priority 1 (Morning Grace) -> Priority 2 (Short Leave) -> Priority 3 (Late)
  // ----------------------------------------------------
  if (punchMins <= shiftStartMins) {
    return {
      status: 'ON_TIME',
      label: 'On Time',
      role: 'CHECK_IN',
      roleLabel: 'Check-In',
      roleBadge: 'badge-in',
      otHours: 0,
      badgeClass: 'badge-on-time',
      icon: '✓'
    };
  }

  const hasContext = context && context.isMorningGraceUsed !== undefined;
  const rulePriority = Array.isArray(rules.rulePriority) ? rules.rulePriority : DEFAULT_RULE_PRIORITY;

  // Evaluate Morning Check-In rules dynamically in configured rulePriority order
  for (const ruleKey of rulePriority) {
    if (ruleKey === 'morning_grace' && isMorningGraceEnabled && punchMins <= shiftStartMins + graceMins) {
      const graceGranted = hasContext
        ? Boolean(context.isMorningGraceUsed)
        : ((parseInt(context.graceOrdinal, 10) || 1) <= maxMonthlyGraceDays);

      if (graceGranted) {
        const graceOrdinal = parseInt(context.graceOrdinal, 10) || 1;
        return {
          status: 'ON_TIME_GRACE',
          label: `Grace (${graceOrdinal}/${maxMonthlyGraceDays})`,
          graceOrdinal,
          role: 'CHECK_IN',
          roleLabel: 'Check-In',
          roleBadge: 'badge-in',
          otHours: 0,
          badgeClass: 'badge-on-time',
          icon: '✓'
        };
      }
      // Grace quota exceeded or not granted -> fall through to next priority rule
    }

    if (ruleKey === 'short_leave' && isShortLeaveEnabled && punchMins >= mShortStartMins && punchMins <= mShortEndMins) {
      const slGranted = hasContext
        ? Boolean(context.isMorningShortLeave)
        : ((parseInt(context.shortLeaveOrdinal, 10) || 1) <= maxMonthlyShortLeaves);

      if (slGranted) {
        const shortLeaveOrdinal = parseInt(context.shortLeaveOrdinal, 10) || 1;
        return {
          status: 'SHORT_LEAVE_MORNING',
          label: `Short Leave Morning (${shortLeaveOrdinal}/${maxMonthlyShortLeaves})`,
          shortLeaveOrdinal,
          role: 'CHECK_IN',
          roleLabel: 'Check-In',
          roleBadge: 'badge-in',
          otHours: 0,
          badgeClass: 'badge-on-time',
          icon: '✓'
        };
      }
    }
  }

  // Fallback: Standard Late Arrival (handled by Half Day / Full Day late-cover calculation)
  const lateMins = punchMins - shiftStartMins;
  let lateLabel = `Late (${lateMins}m)`;
  if (context.shortLeaveLimitExceeded && isShortLeaveEnabled && punchMins >= mShortStartMins && punchMins <= mShortEndMins) {
    lateLabel = `Late (${lateMins}m - SL Limit Exceeded)`;
  } else if (context.graceLimitExceeded) {
    lateLabel = `Late (${lateMins}m - Limit Exceeded)`;
  }
  return {
    status: 'LATE_IN',
    label: lateLabel,
    lateMinutes: lateMins,
    role: 'CHECK_IN',
    roleLabel: 'Check-In',
    roleBadge: 'badge-in',
    otHours: 0,
    badgeClass: 'badge-late-in',
    icon: '⚠️'
  };
}

/**
 * Builds monthly grace & short leave usage maps for all attendance records
 * enforcing strict priority:
 *   1. Morning Grace Period Rules (LT - up to monthly_grace_days per month, MORNING ARRIVAL ONLY):
 *      - Only consumed when actually needed (employee did NOT cover late time).
 *      - Morning Grace: arrived within grace window & signed off >= shift_end without covering late mins -> Full Day (LT).
 *        (If employee stayed until shift_end + late_mins, counted as LC Late Covered and LT quota is preserved!)
 *      - Grace Period NEVER applies to evening early sign-off.
 *   2. Short Leave Conditions & Rules (SL - up to monthly_short_leaves per month):
 *      - Evening early sign-off checks available Short Leaves first; if none remain, falls through to Half Day.
 *   3. Half Day & Full Day Calculation Rules (P / LC / HD)
 *   4. Overtime (OT) Calculation Rules (evaluated in Check-Out)
 *
 * @param {Array} records - Array of attendance records
 * @param {Array} holidays - Array of holidays
 */
function buildMonthlyGraceAndLateMap(records, holidays = []) {
  const userDateMap = {};

  records.forEach((r) => {
    const dateStr = String(r.punch_time).slice(0, 10);
    const userId = String(r.user_id);
    const key = `${userId}_${dateStr}`;
    if (!userDateMap[key]) {
      userDateMap[key] = [];
    }
    userDateMap[key].push(r);
  });

  const userMonthGraceMap = {}; // { 'userId_YYYY-MM': [date1, date2] }
  const userMonthShortLeaveMap = {}; // { 'userId_YYYY-MM': [date1, date2] }
  const userDateInfo = {}; // { 'userId_YYYY-MM-DD': { ... } }
  const todayStr = new Date().toISOString().slice(0, 10);

  const sortedKeys = Object.keys(userDateMap).sort();

  sortedKeys.forEach((key) => {
    const dayRecords = userDateMap[key];
    dayRecords.sort((a, b) => new Date(a.punch_time) - new Date(b.punch_time));

    const firstPunch = dayRecords[0];
    const lastPunch = dayRecords[dayRecords.length - 1];
    const dateStr = String(firstPunch.punch_time).slice(0, 10);
    const monthStr = dateStr.slice(0, 7); // 'YYYY-MM'
    const userId = String(firstPunch.user_id);
    const monthKey = `${userId}_${monthStr}`;

    if (!userMonthGraceMap[monthKey]) userMonthGraceMap[monthKey] = [];
    if (!userMonthShortLeaveMap[monthKey]) userMonthShortLeaveMap[monthKey] = [];

    const rules = normalizeShiftRules(firstPunch);
    const {
      shiftStartMins,
      shiftEndMins,
      isMorningGraceEnabled,
      graceMins,
      maxMonthlyGraceDays,
      isShortLeaveEnabled,
      maxMonthlyShortLeaves,
      mShortStartMins,
      mShortEndMins,
      eShortStartMins,
      eShortEndMins,
      disallowGraceAndShortLeaveSameDay,
      requireLateCover,
      standardHalfDayEndMins,
      lateHalfDayBaseMins,
      workDays
    } = rules;

    const dayClass = getDayClassification(dateStr, { work_days: workDays }, holidays);
    if (!dayClass.isWorkingDay) {
      userDateInfo[key] = {
        firstPunchId: firstPunch.id,
        lastPunchId: lastPunch.id,
        firstPunchTime: firstPunch.punch_time,
        lastPunchTime: lastPunch.punch_time,
        totalPunches: dayRecords.length,
        morningLateMinutes: 0,
        firstMins: timeToMinutes(String(firstPunch.punch_time).slice(11, 16)),
        lastMins: timeToMinutes(String(lastPunch.punch_time).slice(11, 16))
      };
      return;
    }

    const firstMins = timeToMinutes(String(firstPunch.punch_time).slice(11, 16));
    const lastMins = timeToMinutes(String(lastPunch.punch_time).slice(11, 16));

    let morningStatus = 'ON_TIME';
    let morningLateMinutes = 0;
    let isMorningGraceUsed = false;
    let isEveningGraceUsed = false;
    let isMorningShortLeave = false;
    let isEveningShortLeave = false;
    let graceOrdinal = 0;
    let shortLeaveOrdinal = 0;
    let graceLimitExceeded = false;
    let shortLeaveLimitExceeded = false;

    const rulePriority = Array.isArray(rules.rulePriority) ? rules.rulePriority : DEFAULT_RULE_PRIORITY;
    const halfDayBeforeShortLeave = rulePriority.indexOf('half_day') < rulePriority.indexOf('short_leave');

    const tryGrantEveningEarlySignOff = () => {
      if (dayRecords.length < 2) return;
      if (isMorningShortLeave) return;
      if (!(lastMins >= eShortStartMins && lastMins <= eShortEndMins && lastMins < shiftEndMins)) return;
      // If admin explicitly prioritized Half Day above Short Leave, do not consume Evening Short Leave
      if (halfDayBeforeShortLeave && rules.isHalfDayCalcEnabled && lastMins >= standardHalfDayEndMins) return;

      // Grace Period NEVER applies to evening early sign-off.
      // Check if Short Leave (SL) quota is available; otherwise fall through to Half Day.
      if (isShortLeaveEnabled && (!disallowGraceAndShortLeaveSameDay || !isMorningGraceUsed)) {
        if (userMonthShortLeaveMap[monthKey].length < maxMonthlyShortLeaves) {
          userMonthShortLeaveMap[monthKey].push(dateStr);
          isEveningShortLeave = true;
          shortLeaveOrdinal = userMonthShortLeaveMap[monthKey].length;
        } else {
          shortLeaveLimitExceeded = true;
        }
      }
    };

    // Dynamic Rule Evaluation following shift.rule_priority order
    if (firstMins <= shiftStartMins) {
      // Arrived on-time / early
      morningStatus = 'ON_TIME';
      morningLateMinutes = 0;
      // Check Evening early sign-off: available Short Leave (SL) -> else Half Day (no evening grace)
      tryGrantEveningEarlySignOff();
    } else {
      const lateMins = firstMins - shiftStartMins;
      const inGraceWindow = isMorningGraceEnabled && firstMins <= shiftStartMins + graceMins;
      // If employee stayed late enough to cover their late minutes, count as LC (Late Covered) and preserve LT Grace quota!
      const coveredLateTime = requireLateCover && dayRecords.length >= 2 && lastMins >= (shiftEndMins + lateMins);
      const skipSlBecauseCoveredInGrace = inGraceWindow && coveredLateTime;

      let morningRuleResolved = false;
      for (const ruleKey of rulePriority) {
        if (morningRuleResolved) break;

        if (ruleKey === 'morning_grace') {
          // Morning Grace Period Rules (LT) — morning arrival only, both punches, normal shift end
          if (inGraceWindow && !coveredLateTime && dayRecords.length >= 2 && lastMins >= shiftEndMins) {
            if (userMonthGraceMap[monthKey].length < maxMonthlyGraceDays) {
              userMonthGraceMap[monthKey].push(dateStr);
              isMorningGraceUsed = true;
              graceOrdinal = userMonthGraceMap[monthKey].length;
              morningStatus = 'ON_TIME_GRACE';
              morningLateMinutes = 0;
              morningRuleResolved = true;
            } else {
              graceLimitExceeded = true;
            }
          }
        } else if (ruleKey === 'short_leave') {
          // Short Leave Conditions & Rules (Morning Short Leave)
          if (dayRecords.length >= 2 && !skipSlBecauseCoveredInGrace && isShortLeaveEnabled && firstMins >= mShortStartMins && firstMins <= mShortEndMins) {
            if (userMonthShortLeaveMap[monthKey].length < maxMonthlyShortLeaves) {
              userMonthShortLeaveMap[monthKey].push(dateStr);
              isMorningShortLeave = true;
              shortLeaveOrdinal = userMonthShortLeaveMap[monthKey].length;
              morningStatus = 'SHORT_LEAVE_MORNING';
              morningLateMinutes = 0;
              morningRuleResolved = true;
            } else {
              shortLeaveLimitExceeded = true;
            }
          }
        } else if (ruleKey === 'half_day') {
          // If Half Day / Late Cover is prioritized ahead of Grace & Short Leave and employee covered late time, preserve quotas
          if (coveredLateTime) {
            morningStatus = 'LATE_IN';
            morningLateMinutes = lateMins;
            morningRuleResolved = true;
          }
        }
      }

      // Late Arrival -> feeds Half Day & Full Day / Late Covered calculation (plus Evening SL check if SL precedes Half Day)
      if (!isMorningGraceUsed && !isMorningShortLeave) {
        morningStatus = 'LATE_IN';
        morningLateMinutes = lateMins;

        if (!coveredLateTime && !halfDayBeforeShortLeave && isShortLeaveEnabled && dayRecords.length >= 2) {
          const effectiveLateMins = requireLateCover ? lateMins : 0;
          const requiredFullDayEndMins = shiftEndMins + effectiveLateMins;
          const requiredHalfDayEndMins = effectiveLateMins > 0
            ? (lateHalfDayBaseMins + effectiveLateMins)
            : standardHalfDayEndMins;
          const requiredEveningSlMin = eShortStartMins + effectiveLateMins;

          if (
            firstMins <= mShortEndMins &&
            lastMins >= requiredHalfDayEndMins &&
            lastMins < requiredFullDayEndMins &&
            lastMins >= requiredEveningSlMin
          ) {
            if (userMonthShortLeaveMap[monthKey].length < maxMonthlyShortLeaves) {
              userMonthShortLeaveMap[monthKey].push(dateStr);
              isEveningShortLeave = true;
              shortLeaveOrdinal = userMonthShortLeaveMap[monthKey].length;
            } else {
              shortLeaveLimitExceeded = true;
            }
          }
        }
      }
    }

    userDateInfo[key] = {
      firstPunchId: firstPunch.id,
      lastPunchId: lastPunch.id,
      firstPunchTime: firstPunch.punch_time,
      lastPunchTime: lastPunch.punch_time,
      totalPunches: dayRecords.length,
      firstMins,
      lastMins,
      morningStatus,
      morningLateMinutes,
      isMorningGraceUsed,
      isEveningGraceUsed,
      graceOrdinal,
      graceLimitExceeded,
      isMorningShortLeave,
      isEveningShortLeave,
      shortLeaveOrdinal,
      shortLeaveLimitExceeded
    };
  });

  return {
    getContext: (userId, dateStr) => userDateInfo[`${userId}_${dateStr}`] || { morningLateMinutes: 0 },
    getMorningLate: (userId, dateStr) => userDateInfo[`${userId}_${dateStr}`]?.morningLateMinutes || 0,
    getGraceOrdinal: (userId, dateStr) => userDateInfo[`${userId}_${dateStr}`]?.graceOrdinal || 1
  };
}

/**
 * Computes Daily Attendance summary rows (1 row per employee per date)
 * where first punch is Check-In and last punch is Check-Out.
 * If allEmployees is provided, also generates rows for absent employees.
 */
function computeDailyAttendanceSummary(records, holidays = [], allEmployees = [], targetDates = [], leaveRequests = []) {
  const userDateMap = {};
  const foundDates = new Set();

  records.forEach((r) => {
    const dateStr = String(r.punch_time).slice(0, 10);
    const userId = String(r.user_id);
    foundDates.add(dateStr);
    const key = `${dateStr}___${userId}`;
    if (!userDateMap[key]) {
      userDateMap[key] = [];
    }
    userDateMap[key].push(r);
  });

  if (Array.isArray(targetDates) && targetDates.length > 0) {
    targetDates.forEach(d => {
      if (d) foundDates.add(String(d));
    });
  }

  const graceHelper = buildMonthlyGraceAndLateMap(records, holidays);
  const dailyRows = [];
  const processedKeys = new Set();
  const targetDateSet = (Array.isArray(targetDates) && targetDates.length > 0)
    ? new Set(targetDates.map(String))
    : null;
  const allowedUserIds = (Array.isArray(allEmployees) && allEmployees.length > 0)
    ? new Set(allEmployees.map(e => String(e.user_id)))
    : null;

  // 1. Process all punched users on their respective dates
  Object.keys(userDateMap).forEach((key) => {
    const [dateStr, userId] = key.split('___');
    if (targetDateSet && !targetDateSet.has(dateStr)) {
      return;
    }
    if (allowedUserIds && !allowedUserIds.has(String(userId))) {
      return; // Skip inactive or excluded users
    }
    processedKeys.add(key);

    const dayRecords = userDateMap[key];
    dayRecords.sort((a, b) => new Date(a.punch_time) - new Date(b.punch_time));

    const firstPunch = dayRecords[0];
    const lastPunch = dayRecords[dayRecords.length - 1];
    const context = graceHelper.getContext(userId, dateStr);

    const shiftObj = {
      name: firstPunch.shift_name || 'General Shift',
      start_time: firstPunch.shift_start || '08:30',
      end_time: firstPunch.shift_end || '16:15',
      grace_period_mins: firstPunch.grace_period_mins !== undefined ? firstPunch.grace_period_mins : 30,
      monthly_grace_days: firstPunch.monthly_grace_days !== undefined ? firstPunch.monthly_grace_days : 2,
      late_cover_end: firstPunch.late_cover_end !== undefined ? firstPunch.late_cover_end : 1,
      half_day_hours: firstPunch.half_day_hours !== undefined ? firstPunch.half_day_hours : 3.5,
      late_half_day_hours: firstPunch.late_half_day_hours !== undefined ? firstPunch.late_half_day_hours : 4.0,
      full_day_hours: firstPunch.full_day_hours !== undefined ? firstPunch.full_day_hours : 7.75,
      monthly_short_leaves: firstPunch.monthly_short_leaves !== undefined ? firstPunch.monthly_short_leaves : 2,
      morning_short_leave_start: firstPunch.morning_short_leave_start || '09:00',
      morning_short_leave_end: firstPunch.morning_short_leave_end || '10:00',
      evening_short_leave_start: firstPunch.evening_short_leave_start || '14:45',
      evening_short_leave_end: firstPunch.evening_short_leave_end || '16:15',
      disallow_grace_and_short_leave_same_day: firstPunch.disallow_grace_and_short_leave_same_day !== undefined ? firstPunch.disallow_grace_and_short_leave_same_day : 1,
      ot_min_mins: firstPunch.ot_min_mins !== undefined ? firstPunch.ot_min_mins : 60,
      ot_step_mins: firstPunch.ot_step_mins !== undefined ? firstPunch.ot_step_mins : 15,
      enable_morning_grace: firstPunch.enable_morning_grace !== undefined ? firstPunch.enable_morning_grace : 1,
      enable_short_leave: firstPunch.enable_short_leave !== undefined ? firstPunch.enable_short_leave : 1,
      enable_half_day_calc: firstPunch.enable_half_day_calc !== undefined ? firstPunch.enable_half_day_calc : 1,
      enable_overtime: firstPunch.enable_overtime !== undefined ? firstPunch.enable_overtime : 1,
      rule_priority: firstPunch.rule_priority || 'morning_grace,short_leave,half_day,overtime',
      work_days: firstPunch.work_days || '1,2,3,4,5'
    };

    const dayClass = getDayClassification(dateStr, shiftObj, holidays);

    // Evaluate First Punch as Check-In
    const checkInEval = evaluatePunchPunctuality(firstPunch.punch_time, shiftObj, dayClass, firstPunch.punch_state, context, firstPunch.id);

    // Evaluate Last Punch as Check-Out if more than 1 punch
    let checkOutEval = null;
    let workedMinutes = 0;
    let otHours = 0;

    if (dayRecords.length > 1) {
      checkOutEval = evaluatePunchPunctuality(lastPunch.punch_time, shiftObj, dayClass, lastPunch.punch_state, context, lastPunch.id);
      workedMinutes = Math.max(0, context.lastMins - context.firstMins);
      otHours = checkOutEval.otHours || 0;
    } else {
      checkOutEval = {
        status: 'PENDING_CHECK_OUT',
        label: 'Missing / Pending Check-Out',
        badgeClass: 'badge-tag',
        otHours: 0,
        icon: '⏳'
      };
    }

    const hours = Math.floor(workedMinutes / 60);
    const mins = workedMinutes % 60;
    const workFormatted = workedMinutes > 0 ? `${hours}h ${mins}m` : '-';

    // Determine Overall Daily Status (Priority: 1. Morning Grace -> 2. Short Leave -> 3. Half/Full Day -> 4. OT)
    let dailyStatus = 'Present';
    let dailyBadge = 'badge-on-time';

    if (!dayClass.isWorkingDay) {
      dailyStatus = dayClass.label;
      dailyBadge = 'badge-worked-off';
    } else if (dayRecords.length === 1) {
      // One-time (single) punch on a working day counts as Half Day without consuming Grace or Short Leave
      dailyStatus = 'Half Day (Single Punch)';
      dailyBadge = 'badge-half-day';
    } else if (checkOutEval.status === 'ON_TIME_GRACE') {
      dailyStatus = checkOutEval.label;
      dailyBadge = 'badge-on-time';
    } else if (checkOutEval.status === 'ON_TIME_SHORT_LEAVE') {
      if (checkInEval.status === 'ON_TIME_GRACE') {
        dailyStatus = `Full Day (Grace Used ${context.graceOrdinal}/${shiftObj.monthly_grace_days || 2} + Short Leave Evening)`;
        dailyBadge = 'badge-on-time';
      } else {
        dailyStatus = checkOutEval.label;
        dailyBadge = 'badge-on-time';
      }
    } else if (checkOutEval.status === 'ON_TIME') {
      if (checkInEval.status === 'ON_TIME_GRACE') {
        const otText = otHours > 0 ? ` (+${otHours}H OT)` : '';
        dailyStatus = `Full Day (Grace Used ${context.graceOrdinal}/${shiftObj.monthly_grace_days || 2})${otText}`;
        dailyBadge = 'badge-on-time';
      } else {
        dailyStatus = checkOutEval.label;
        dailyBadge = 'badge-on-time';
      }
    } else if (checkOutEval.status === 'HALF_DAY') {
      if (checkInEval.status === 'ON_TIME_GRACE') {
        dailyStatus = `${checkOutEval.label} (Grace Used ${context.graceOrdinal}/${shiftObj.monthly_grace_days || 2})`;
        dailyBadge = 'badge-half-day';
      } else {
        dailyStatus = checkOutEval.label;
        dailyBadge = 'badge-half-day';
      }
    } else if (checkOutEval.status === 'EARLY_OUT') {
      if (checkInEval.status === 'ON_TIME_GRACE') {
        dailyStatus = `Early Out (${checkOutEval.earlyMinutes || ''}m) - Grace Used (${context.graceOrdinal}/${shiftObj.monthly_grace_days || 2})`;
        dailyBadge = 'badge-early-out';
      } else if (checkInEval.status === 'SHORT_LEAVE_MORNING') {
        dailyStatus = `Early Out (${checkOutEval.earlyMinutes || ''}m) - Short Leave Morning`;
        dailyBadge = 'badge-early-out';
      } else {
        dailyStatus = checkOutEval.label;
        dailyBadge = 'badge-early-out';
      }
    } else if (checkInEval.status === 'ON_TIME_GRACE') {
      dailyStatus = `Grace Used (${context.graceOrdinal}/${shiftObj.monthly_grace_days || 2})`;
      dailyBadge = 'badge-on-time';
    } else if (checkInEval.status === 'SHORT_LEAVE_MORNING') {
      dailyStatus = `Short Leave Morning (${context.shortLeaveOrdinal}/${shiftObj.monthly_short_leaves || 2})`;
      dailyBadge = 'badge-on-time';
    } else if (checkInEval.status === 'LATE_IN') {
      dailyStatus = checkInEval.label;
      dailyBadge = 'badge-late-in';
    }

    dailyRows.push({
      date: dateStr,
      user_id: userId,
      employee_name: firstPunch.employee_name || '',
      department: firstPunch.department || 'General',
      user_group: firstPunch.user_group || null,
      shift_name: shiftObj.name,
      shift_start: shiftObj.start_time,
      shift_end: shiftObj.end_time,
      first_punch_time: firstPunch.punch_time,
      first_punch_state: firstPunch.punch_state_name || 'Check-In',
      check_in_time: String(firstPunch.punch_time).slice(11, 19),
      check_in_status: checkInEval.status,
      check_in_label: checkInEval.label,
      check_in_badge: checkInEval.badgeClass,
      last_punch_time: dayRecords.length > 1 ? lastPunch.punch_time : null,
      last_punch_state: dayRecords.length > 1 ? (lastPunch.punch_state_name || 'Check-Out') : null,
      check_out_time: dayRecords.length > 1 ? String(lastPunch.punch_time).slice(11, 19) : '-',
      check_out_status: checkOutEval.status,
      check_out_label: checkOutEval.label,
      check_out_badge: checkOutEval.badgeClass,
      punch_count: dayRecords.length,
      worked_minutes: workedMinutes,
      worked_formatted: workFormatted,
      ot_hours: otHours,
      daily_status: dailyStatus,
      daily_badge: dailyBadge,
      day_type: dayClass.type,
      day_name: dayClass.name
    });
  });

  // 2. If allEmployees is provided, add absent employees for each target date
  if (Array.isArray(allEmployees) && allEmployees.length > 0) {
    const datesToProcess = targetDateSet ? Array.from(targetDateSet) : Array.from(foundDates);
    datesToProcess.forEach((dateStr) => {
      allEmployees.forEach((emp) => {
        const userId = String(emp.user_id);
        const key = `${dateStr}___${userId}`;
        if (!processedKeys.has(key)) {
          const shiftObj = {
            name: emp.shift_name || 'General Shift',
            start_time: emp.shift_start || '08:30',
            end_time: emp.shift_end || '16:15',
            work_days: emp.work_days || '1,2,3,4,5'
          };
          const dayClass = getDayClassification(dateStr, shiftObj, holidays);
          const isWorkingDay = Boolean(dayClass.isWorkingDay);

          dailyRows.push({
            date: dateStr,
            user_id: userId,
            employee_name: emp.employee_name || emp.name || '',
            department: emp.department || 'General',
            user_group: emp.user_group || null,
            shift_name: shiftObj.name,
            shift_start: shiftObj.start_time,
            shift_end: shiftObj.end_time,
            first_punch_time: null,
            first_punch_state: null,
            check_in_time: '-',
            check_in_status: (dateStr > (new Date().toISOString().split('T')[0])) ? (isWorkingDay ? 'FUTURE' : (dayClass.type === 'WEEKEND' ? 'WEEKEND' : 'HOLIDAY')) : (isWorkingDay ? 'ABSENT' : (dayClass.type === 'WEEKEND' ? 'WEEKEND' : 'HOLIDAY')),
            check_in_label: (dateStr > (new Date().toISOString().split('T')[0])) ? (isWorkingDay ? 'Scheduled' : dayClass.label) : (isWorkingDay ? 'Absent (No Punch)' : dayClass.label),
            check_in_badge: (dateStr > (new Date().toISOString().split('T')[0])) ? 'badge-tag' : (isWorkingDay ? 'badge-absent' : 'badge-worked-off'),
            last_punch_time: null,
            last_punch_state: null,
            check_out_time: '-',
            check_out_status: '-',
            check_out_label: '-',
            check_out_badge: 'badge-tag',
            punch_count: 0,
            worked_minutes: 0,
            worked_formatted: '-',
            ot_hours: 0,
            daily_status: (dateStr > (new Date().toISOString().split('T')[0])) ? (isWorkingDay ? 'Scheduled / Future' : dayClass.label) : (isWorkingDay ? 'Absent' : dayClass.label),
            daily_badge: (dateStr > (new Date().toISOString().split('T')[0])) ? (isWorkingDay ? 'badge-tag' : 'badge-worked-off') : (isWorkingDay ? 'badge-absent' : 'badge-worked-off'),
            day_type: dayClass.type,
            day_name: dayClass.name
          });
        }
      });
    });
  }

  // 3. Sort dailyRows: Date DESC (newest first), then User ID ASC (numerical order)
  dailyRows.sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    const idA = parseInt(a.user_id, 10);
    const idB = parseInt(b.user_id, 10);
    if (!isNaN(idA) && !isNaN(idB)) {
      return idA - idB;
    }
    return String(a.user_id).localeCompare(String(b.user_id));
  });

  // 4. Integrate Leave Requests into daily_status and remarks
  const leaveMap = new Map();
  if (Array.isArray(leaveRequests) && leaveRequests.length > 0) {
    leaveRequests.forEach((lr) => {
      const uId = String(lr.user_id);
      const start = String(lr.start_date).slice(0, 10);
      const end = String(lr.end_date).slice(0, 10);
      const [sy, sm, sd] = start.split('-').map(Number);
      const [ey, em, ed] = end.split('-').map(Number);
      const curr = new Date(sy, sm - 1, sd);
      const stop = new Date(ey, em - 1, ed);
      while (curr <= stop) {
        const yStr = curr.getFullYear();
        const mStr = String(curr.getMonth() + 1).padStart(2, '0');
        const dStr = String(curr.getDate()).padStart(2, '0');
        const dKey = `${yStr}-${mStr}-${dStr}`;
        leaveMap.set(`${dKey}___${uId}`, lr);
        curr.setDate(curr.getDate() + 1);
      }
    });
  }

  dailyRows.forEach((row) => {
    const key = `${row.date}___${row.user_id}`;
    const lr = leaveMap.get(key);
    if (lr) {
      row.leave_id = lr.id;
      row.leave_type_id = lr.leave_type_id;
      row.leave_type_name = lr.leave_type_name || 'Leave';
      row.leave_type_code = lr.leave_type_code || '';
      row.leave_type_color = lr.leave_type_color || '#3b82f6';
      const lStatus = String(lr.status || 'PENDING').toUpperCase();
      row.leave_status = lStatus;
      row.leave_day_type = lr.day_type || 'FULL_DAY';
      row.leave_reason = lr.reason || '';
      row.is_duty_leave = lr.is_duty_leave ? 1 : 0;
      row.is_compensatory_leave = lr.is_compensatory_leave ? 1 : 0;
      row.qualifying_date = lr.qualifying_date || null;
      row.compensatory_source_type = lr.compensatory_source_type || null;

      const isApproved = (lStatus === 'APPROVED');
      const isPending = (lStatus === 'PENDING');
      const isRejected = (lStatus === 'REJECTED');

      if (isApproved) {
        if (lr.is_duty_leave) {
          if (row.punch_count > 0) {
            row.daily_status = 'Present (Duty Leave Approved)';
            row.remarks = `Official Duty Approved${lr.reason ? ': ' + lr.reason : ''}`;
            row.daily_badge = 'badge-on-time';
          } else {
            row.daily_status = 'Duty Leave (Approved)';
            row.remarks = `Official Duty: ${lr.reason || 'Approved Duty Leave'}`;
            row.daily_badge = 'badge-worked-off';
            row.check_in_label = 'Duty Leave';
            row.check_in_badge = 'badge-worked-off';
          }
        } else if (lr.is_compensatory_leave) {
          const isDutySource = lr.compensatory_source_type && lr.compensatory_source_type.startsWith('DUTY');
          const qualText = lr.qualifying_date ? ` (${isDutySource ? 'Duty' : 'Worked'}: ${lr.qualifying_date})` : '';
          row.daily_status = 'Compensatory Leave (Approved)';
          row.remarks = `Compensatory Off${qualText}${lr.reason ? ' - ' + lr.reason : ''}`;
          row.daily_badge = 'badge-worked-off';
          if (row.punch_count === 0) {
            row.check_in_label = 'Comp Leave';
            row.check_in_badge = 'badge-worked-off';
          }
        } else if (lr.day_type === 'FIRST_HALF' || lr.day_type === 'SECOND_HALF') {
          const halfName = lr.day_type === 'FIRST_HALF' ? '1st Half' : '2nd Half';
          row.daily_status = `Half-Day Leave (${lr.leave_type_name} - Approved)`;
          row.remarks = `Approved ${halfName} Leave${lr.reason ? ' - ' + lr.reason : ''}`;
          row.daily_badge = 'badge-half-day';
        } else {
          row.daily_status = `Approved Leave (${lr.leave_type_name})`;
          row.remarks = `Approved ${lr.leave_type_name}${lr.reason ? ' - ' + lr.reason : ''}`;
          row.daily_badge = 'badge-holiday';
          if (row.punch_count === 0) {
            row.check_in_label = lr.leave_type_name;
            row.check_in_badge = 'badge-holiday';
          }
        }
      } else if (isPending) {
        const isAbsent = (row.punch_count === 0);
        row.daily_status = isAbsent 
          ? `Absent - Leave Requested (${lr.leave_type_name} Pending)`
          : `${row.daily_status} - Leave Requested (${lr.leave_type_name} Pending)`;
        row.remarks = `Pending Approval: ${lr.leave_type_name}${lr.reason ? ' - ' + lr.reason : ''}`;
        if (isAbsent) {
          row.daily_badge = 'badge-late-in';
          row.check_in_label = 'Leave Pending';
          row.check_in_badge = 'badge-late-in';
        }
      } else if (isRejected) {
        const isAbsent = (row.punch_count === 0);
        row.daily_status = isAbsent 
          ? `Absent - Leave Rejected (${lr.leave_type_name})`
          : `${row.daily_status} (Leave Rejected)`;
        row.remarks = `Leave Rejected: ${lr.leave_type_name}${lr.action_remarks ? ' (' + lr.action_remarks + ')' : ''}`;
        if (isAbsent) {
          row.daily_badge = 'badge-absent';
        }
      }
    } else {
      row.leave_id = null;
      row.leave_status = null;
      row.leave_type_name = null;
      row.is_duty_leave = 0;
      row.is_compensatory_leave = 0;
      if (row.punch_count === 0 && row.day_type === 'WEEKDAY' && row.check_in_status === 'ABSENT') {
        row.daily_status = 'Absent (No Leave Request)';
        row.remarks = 'No punch recorded • No leave requested';
      } else if (row.punch_count > 0) {
        row.remarks = row.check_in_label ? `${row.check_in_label}${row.ot_hours > 0 ? ` (+${row.ot_hours}H OT)` : ''}` : (row.daily_status || '-');
      } else {
        row.remarks = row.daily_status || '-';
      }
    }
  });

  return dailyRows;
}

module.exports = {
  DAY_NAMES,
  DEFAULT_RULE_PRIORITY,
  parseRulePriority,
  timeToMinutes,
  normalizeShiftRules,
  getDayClassification,
  calculateOvertimeHours,
  evaluatePunchPunctuality,
  buildMonthlyGraceAndLateMap,
  computeDailyAttendanceSummary
};
