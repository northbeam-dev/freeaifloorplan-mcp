const IN_PER_UNIT = {
  in: 1,
  ft: 12,
  cm: 1 / 2.54,
  mm: 1 / 25.4,
  m: 100 / 2.54,
};

const MM_PER_IN = 25.4;

const CLEARANCE_RULES = {
  hallway_width: {
    label: 'Hallway Clear Width',
    irc_min_in: 36,
    ada_min_in: 36,
    recommended_in: 42,
    code_ref: 'IRC R311.6 (36 in min clear hallway width); ADA 403.5.1 (36 in continuous, 60 in passing)',
  },
  egress_door_clear_width: {
    label: 'Primary Egress Door Clear Opening',
    irc_min_in: 32,
    ada_min_in: 32,
    recommended_in: 36,
    code_ref: 'IRC R311.2 (32 in min clear width measured at 90-degree open door; typically 36 in nominal door leaf)',
  },
  interior_door_clear_width: {
    label: 'Interior Bedroom / Living Door Clear Opening',
    irc_min_in: 28,
    ada_min_in: 32,
    recommended_in: 32,
    code_ref: 'Standard residential 30-32 in nominal leaf (~28-30 in clear); ADA 404.2.3 requires 32 in clear opening',
  },
  bathroom_door_clear_width: {
    label: 'Bathroom Door Clear Opening',
    irc_min_in: 24,
    ada_min_in: 32,
    recommended_in: 30,
    code_ref: 'Minimum functional residential 24 in clear (28 in nominal); ADA accessible bath requires 32 in clear opening',
  },
  ceiling_height: {
    label: 'Habitable Room Ceiling Height',
    irc_min_in: 84,
    ada_min_in: 84,
    recommended_in: 96,
    code_ref: 'IRC R305.1 (7 ft / 84 in min for habitable rooms; 6 ft 8 in / 80 in for hallways and bathrooms)',
  },
  kitchen_aisle_width: {
    label: 'Kitchen Work Aisle Clear Width',
    irc_min_in: 36,
    ada_min_in: 40,
    recommended_in: 42,
    code_ref: 'IRC circulation baseline 36 in; ADA 804.2.1 pass-through 40 in (U-shaped 60 in); NKBA 42 in single-cook / 48 in two-cook',
  },
  stair_clear_width: {
    label: 'Stairway Clear Width Above Handrail',
    irc_min_in: 36,
    ada_min_in: 36,
    recommended_in: 42,
    code_ref: 'IRC R311.7.1 (36 in min clear width above handrail height; 31.5 in min below single handrail)',
  },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function checkResidentialClearanceCode(args = {}) {
  const unit = args.unit ?? 'in';
  if (!IN_PER_UNIT[unit]) {
    throw new Error(`Unsupported unit "${unit}". Expected one of: in, ft, cm, mm, m.`);
  }
  const standard = args.standard ?? 'irc_residential';
  if (!['irc_residential', 'ada_accessible', 'both'].includes(standard)) {
    throw new Error(`Unsupported standard "${standard}". Expected irc_residential, ada_accessible, or both.`);
  }

  const providedKeys = Object.keys(CLEARANCE_RULES).filter(
    (key) => args[key] !== undefined && args[key] !== null
  );

  if (providedKeys.length === 0) {
    return {
      mode: 'reference_table',
      standard,
      unit,
      baseline_minimums: Object.entries(CLEARANCE_RULES).map(([key, rule]) => ({
        parameter: key,
        label: rule.label,
        irc_min_in: rule.irc_min_in,
        irc_min_mm: Math.round(rule.irc_min_in * MM_PER_IN),
        ada_min_in: rule.ada_min_in,
        ada_min_mm: Math.round(rule.ada_min_in * MM_PER_IN),
        recommended_in: rule.recommended_in,
        code_reference: rule.code_ref,
      })),
      disclaimer:
        'Reference checks reflect IRC 2021/2024 and ADA 2010 baseline minimums. Always verify local municipal amendments and AHJ permit requirements with a licensed architect or building official.',
      companion_url: 'https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart',
    };
  }

  const checks = providedKeys.map((key) => {
    const raw = Number(args[key]);
    if (!Number.isFinite(raw) || raw <= 0) {
      throw new Error(`Measurement "${key}" must be a positive number.`);
    }
    const rule = CLEARANCE_RULES[key];
    const measuredIn = raw * IN_PER_UNIT[unit];
    const measuredMm = measuredIn * MM_PER_IN;

    const requiredIn =
      standard === 'irc_residential'
        ? rule.irc_min_in
        : standard === 'ada_accessible'
          ? rule.ada_min_in
          : Math.max(rule.irc_min_in, rule.ada_min_in);

    const deltaIn = measuredIn - requiredIn;
    const status =
      deltaIn < 0 ? 'fail' : measuredIn < rule.recommended_in ? 'pass_tight' : 'pass';

    let action = 'Meets minimum and comfortable clearance targets.';
    if (status === 'fail') {
      action = `Increase ${rule.label.toLowerCase()} by at least ${round2(Math.abs(deltaIn))} in (${Math.round(Math.abs(deltaIn) * MM_PER_IN)} mm) to reach the ${requiredIn} in minimum.`;
    } else if (status === 'pass_tight') {
      action = `Passes minimum code (${requiredIn} in), but widening to ${rule.recommended_in} in improves furniture movement and daily ergonomics.`;
    }

    return {
      parameter: key,
      label: rule.label,
      measured: {
        input_value: raw,
        input_unit: unit,
        inches: round2(measuredIn),
        millimeters: Math.round(measuredMm),
      },
      required: {
        standard,
        min_inches: requiredIn,
        min_millimeters: Math.round(requiredIn * MM_PER_IN),
        recommended_inches: rule.recommended_in,
      },
      delta_inches: round2(deltaIn),
      delta_millimeters: Math.round(deltaIn * MM_PER_IN),
      status,
      action,
      code_reference: rule.code_ref,
    };
  });

  const failCount = checks.filter((c) => c.status === 'fail').length;
  const tightCount = checks.filter((c) => c.status === 'pass_tight').length;

  return {
    mode: 'audit',
    standard,
    overall_status: failCount > 0 ? 'fail' : tightCount > 0 ? 'pass_with_tight_clearances' : 'pass',
    fail_count: failCount,
    tight_count: tightCount,
    checked_count: checks.length,
    checks,
    disclaimer:
      'Reference checks reflect IRC 2021/2024 and ADA 2010 baseline minimums. Always verify local municipal amendments and AHJ permit requirements with a licensed architect or building official.',
    companion_url: 'https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart',
  };
}
