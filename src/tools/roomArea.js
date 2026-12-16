const FT_PER_UNIT = {
  ft: 1,
  in: 1 / 12,
  m: 3.280839895013123,
  cm: 0.03280839895013123,
};

const M_PER_FT = 0.3048;
const SQM_PER_SQFT = 0.09290304;

const ROOM_GUIDELINES = {
  bedroom: {
    label: 'Standard Bedroom',
    habitable: true,
    minSqFt: 70,
    recommendedSqFt: [100, 160],
    minWidthFt: 7,
    recommendedWidthFt: 10,
    reference: 'IRC R304.1 (70 sq ft min habitable room, 7 ft min horizontal dimension)',
  },
  primary_bedroom: {
    label: 'Primary Bedroom',
    habitable: true,
    minSqFt: 120,
    recommendedSqFt: [168, 256],
    minWidthFt: 10,
    recommendedWidthFt: 12,
    reference: 'Residential planning guideline for king bed plus 30-36 in perimeter clearance',
  },
  living_room: {
    label: 'Living Room',
    habitable: true,
    minSqFt: 120,
    recommendedSqFt: [180, 320],
    minWidthFt: 10,
    recommendedWidthFt: 12,
    reference: 'IRC R304.1 habitable baseline plus standard seating circulation',
  },
  kitchen: {
    label: 'Kitchen',
    habitable: false,
    minSqFt: 50,
    recommendedSqFt: [90, 200],
    minWidthFt: 7,
    recommendedWidthFt: 9,
    reference: 'NKBA work-aisle guideline (42 in single cook, 48 in two cooks)',
  },
  bathroom: {
    label: 'Full Bathroom',
    habitable: false,
    minSqFt: 35,
    recommendedSqFt: [40, 80],
    minWidthFt: 5,
    recommendedWidthFt: 5,
    reference: 'Standard 5 ft x 8 ft (40 sq ft) full bath footprint with IRC R307 fixture clearances',
  },
  dining_room: {
    label: 'Dining Room',
    habitable: true,
    minSqFt: 80,
    recommendedSqFt: [120, 180],
    minWidthFt: 9,
    recommendedWidthFt: 10,
    reference: 'Allows 36 in chair pull-out clearance around a 6-seat dining table',
  },
  home_office: {
    label: 'Home Office / Study',
    habitable: true,
    minSqFt: 70,
    recommendedSqFt: [80, 140],
    minWidthFt: 7,
    recommendedWidthFt: 9,
    reference: 'IRC R304.1 habitable baseline if used as flex bedroom or full-time workspace',
  },
  hallway: {
    label: 'Hallway / Corridor',
    habitable: false,
    minSqFt: 12,
    recommendedSqFt: [18, 60],
    minWidthFt: 3,
    recommendedWidthFt: 3.5,
    reference: 'IRC R311.6 requires 36 in (3.0 ft) minimum clear hallway width',
  },
  garage: {
    label: 'Residential Garage',
    habitable: false,
    minSqFt: 200,
    recommendedSqFt: [240, 576],
    minWidthFt: 10,
    recommendedWidthFt: 12,
    reference: '1-car baseline 12 ft x 20 ft (240 sq ft); 2-car standard 22 ft x 22 ft (484 sq ft)',
  },
  studio: {
    label: 'Studio / ADU Main Space',
    habitable: true,
    minSqFt: 190,
    recommendedSqFt: [320, 550],
    minWidthFt: 12,
    recommendedWidthFt: 14,
    reference: 'Combined living and sleeping zone with kitchenette and circulation clearance',
  },
  custom: {
    label: 'Custom Room',
    habitable: false,
    minSqFt: 16,
    recommendedSqFt: [40, 400],
    minWidthFt: 3,
    recommendedWidthFt: 6,
    reference: 'General spatial sanity check',
  },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

function validateSingleRoom(input, defaultUnit) {
  const unit = input.unit ?? defaultUnit ?? 'ft';
  if (!FT_PER_UNIT[unit]) {
    throw new Error(`Unsupported unit "${unit}". Expected one of: ft, in, m, cm.`);
  }
  const width = Number(input.width);
  const length = Number(input.length);
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(length) || length <= 0) {
    throw new Error('Room width and length must be positive numbers.');
  }

  const roomType = input.room_type ?? 'custom';
  const guideline = ROOM_GUIDELINES[roomType];
  if (!guideline) {
    throw new Error(`Unsupported room_type "${roomType}".`);
  }

  const factor = FT_PER_UNIT[unit];
  const widthFt = width * factor;
  const lengthFt = length * factor;
  const widthM = widthFt * M_PER_FT;
  const lengthM = lengthFt * M_PER_FT;

  const areaSqFt = widthFt * lengthFt;
  const areaSqM = areaSqFt * SQM_PER_SQFT;
  const perimeterFt = 2 * (widthFt + lengthFt);
  const perimeterM = perimeterFt * M_PER_FT;

  const shortSideFt = Math.min(widthFt, lengthFt);
  const longSideFt = Math.max(widthFt, lengthFt);
  const aspectRatio = longSideFt / shortSideFt;

  const warnings = [];
  let status = 'pass';

  if (areaSqFt < guideline.minSqFt) {
    status = 'fail';
    warnings.push(
      `Area ${round2(areaSqFt)} sq ft (${round2(areaSqM)} sq m) is below the ${guideline.minSqFt} sq ft minimum for ${guideline.label}.`
    );
  } else if (areaSqFt < guideline.recommendedSqFt[0]) {
    if (status === 'pass') status = 'warn';
    warnings.push(
      `Area ${round2(areaSqFt)} sq ft is compact compared to the typical ${guideline.recommendedSqFt[0]}-${guideline.recommendedSqFt[1]} sq ft range for ${guideline.label}.`
    );
  }

  if (shortSideFt < guideline.minWidthFt) {
    status = 'fail';
    warnings.push(
      `Shortest side ${round2(shortSideFt)} ft (${round2(shortSideFt * M_PER_FT)} m) is below the ${guideline.minWidthFt} ft minimum width for ${guideline.label}.`
    );
  }

  if (roomType !== 'hallway' && aspectRatio > 2.5) {
    if (status === 'pass') status = 'warn';
    warnings.push(
      `High aspect ratio (${round2(aspectRatio)}:1) creates a bowling-alley layout that reduces usable furniture placement.`
    );
  }

  if (areaSqFt > 10000) {
    if (status === 'pass') status = 'warn';
    warnings.push('Area exceeds 10,000 sq ft; double-check whether inches or centimeters were intended instead of feet or meters.');
  }

  return {
    name: input.name ?? guideline.label,
    room_type: roomType,
    input: { width, length, unit },
    imperial: {
      width_ft: round2(widthFt),
      length_ft: round2(lengthFt),
      area_sq_ft: round2(areaSqFt),
      perimeter_ft: round2(perimeterFt),
    },
    metric: {
      width_m: round2(widthM),
      length_m: round2(lengthM),
      area_sq_m: round2(areaSqM),
      perimeter_m: round2(perimeterM),
    },
    aspect_ratio: round2(aspectRatio),
    validation: {
      status,
      habitable_code_applies: guideline.habitable,
      min_sq_ft: guideline.minSqFt,
      recommended_sq_ft_range: guideline.recommendedSqFt,
      min_width_ft: guideline.minWidthFt,
      reference: guideline.reference,
      warnings,
    },
  };
}

export function convertAndValidateRoomArea(args = {}) {
  const defaultUnit = args.unit ?? 'ft';
  const roomList = Array.isArray(args.rooms) && args.rooms.length > 0
    ? args.rooms
    : [
        {
          name: args.name,
          width: args.width,
          length: args.length,
          unit: defaultUnit,
          room_type: args.room_type ?? 'bedroom',
        },
      ];

  const evaluated = roomList.map((room) => validateSingleRoom(room, defaultUnit));
  const netSqFt = evaluated.reduce((acc, r) => acc + r.imperial.area_sq_ft, 0);
  const netSqM = netSqFt * SQM_PER_SQFT;
  const grossLowSqFt = netSqFt * 1.12;
  const grossHighSqFt = netSqFt * 1.18;

  const failCount = evaluated.filter((r) => r.validation.status === 'fail').length;
  const warnCount = evaluated.filter((r) => r.validation.status === 'warn').length;

  return {
    summary: {
      room_count: evaluated.length,
      overall_status: failCount > 0 ? 'fail' : warnCount > 0 ? 'warn' : 'pass',
      fail_count: failCount,
      warn_count: warnCount,
      net_area_sq_ft: round2(netSqFt),
      net_area_sq_m: round2(netSqM),
      estimated_gross_footprint_with_walls_and_circulation_sq_ft: [
        round2(grossLowSqFt),
        round2(grossHighSqFt),
      ],
      estimated_gross_footprint_with_walls_and_circulation_sq_m: [
        round2(grossLowSqFt * SQM_PER_SQFT),
        round2(grossHighSqFt * SQM_PER_SQFT),
      ],
    },
    rooms: evaluated,
    companion_tools: {
      room_area_calculator: 'https://freeaifloorplan.com/calculator/room-area-calculator',
      sq_ft_to_sq_m_converter: 'https://freeaifloorplan.com/converter/sq-ft-to-sq-m',
      standard_room_sizes_guide: 'https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart',
    },
  };
}
