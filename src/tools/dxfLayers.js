const CORE_LAYERS = [
  {
    name: 'WALLS',
    aci_color: 7,
    color_name: 'white_black',
    linetype: 'CONTINUOUS',
    lineweight_mm: 0.35,
    plottable: true,
    entities: ['LWPOLYLINE', 'LINE'],
    purpose: 'Exterior load-bearing walls (6 in / 150 mm) and interior partition walls (4.5 in / 115 mm).',
  },
  {
    name: 'DOORS',
    aci_color: 30,
    color_name: 'orange',
    linetype: 'CONTINUOUS',
    lineweight_mm: 0.25,
    plottable: true,
    entities: ['LINE', 'ARC', 'INSERT'],
    purpose: 'Door leaves, swing arcs, pocket/sliding door openings, and garage overheads.',
  },
  {
    name: 'WINDOWS',
    aci_color: 4,
    color_name: 'cyan',
    linetype: 'CONTINUOUS',
    lineweight_mm: 0.2,
    plottable: true,
    entities: ['LINE', 'LWPOLYLINE'],
    purpose: 'Window mullions, glazing sills, and egress window openings.',
  },
  {
    name: 'FURNITURE',
    aci_color: 8,
    color_name: 'dark_gray',
    linetype: 'CONTINUOUS',
    lineweight_mm: 0.15,
    plottable: true,
    entities: ['LWPOLYLINE', 'CIRCLE', 'INSERT'],
    purpose: 'Casework, kitchen islands, bath fixtures, beds, and seating layout blocks.',
  },
  {
    name: 'ROOM_LABELS',
    aci_color: 3,
    color_name: 'green',
    linetype: 'CONTINUOUS',
    lineweight_mm: 0.18,
    plottable: true,
    entities: ['TEXT', 'MTEXT'],
    purpose: 'Room names, net interior dimensions, and area callouts (sq ft / sq m).',
  },
];

const EXTENDED_LAYERS_BY_PROJECT = {
  residential_house: [
    { name: 'DIMENSIONS', aci_color: 2, color_name: 'yellow', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['DIMENSION'], purpose: 'Exterior overall chains, wall-to-wall strings, and opening centerlines.' },
    { name: 'PLUMBING', aci_color: 5, color_name: 'blue', linetype: 'CONTINUOUS', lineweight_mm: 0.25, plottable: true, entities: ['INSERT', 'LINE'], purpose: 'Wet-wall fixture blocks, water heater, and drain stack locations.' },
    { name: 'ELECTRICAL', aci_color: 1, color_name: 'red', linetype: 'DASHED', lineweight_mm: 0.18, plottable: true, entities: ['INSERT', 'ARC'], purpose: 'Outlets, GFCI zones, smoke/CO detectors, switches, and panel location.' },
    { name: 'TITLE_BLOCK', aci_color: 7, color_name: 'white_black', linetype: 'CONTINUOUS', lineweight_mm: 0.3, plottable: true, entities: ['LWPOLYLINE', 'TEXT'], purpose: 'Sheet border, north arrow, drawing scale, and revision metadata.' },
  ],
  adu_tiny_home: [
    { name: 'DIMENSIONS', aci_color: 2, color_name: 'yellow', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['DIMENSION'], purpose: 'Compact interior clearances and total ADU square-footage verification.' },
    { name: 'SETBACKS', aci_color: 6, color_name: 'magenta', linetype: 'DASHED', lineweight_mm: 0.2, plottable: true, entities: ['LWPOLYLINE', 'TEXT'], purpose: 'Property line setbacks, utility easements, and primary residence separation.' },
    { name: 'PLUMBING', aci_color: 5, color_name: 'blue', linetype: 'CONTINUOUS', lineweight_mm: 0.25, plottable: true, entities: ['INSERT', 'LINE'], purpose: 'Shared wet-wall kitchen and bath plumbing core for cost efficiency.' },
    { name: 'TITLE_BLOCK', aci_color: 7, color_name: 'white_black', linetype: 'CONTINUOUS', lineweight_mm: 0.3, plottable: true, entities: ['LWPOLYLINE', 'TEXT'], purpose: 'ADU permit packet title block and area summary.' },
  ],
  barndominium: [
    { name: 'STRUCTURAL_GRID', aci_color: 1, color_name: 'red', linetype: 'CENTER', lineweight_mm: 0.25, plottable: true, entities: ['LINE', 'CIRCLE', 'TEXT'], purpose: 'Post-frame / steel column bay grid (e.g., 40x60 ft, 10-12 ft bay spacing).' },
    { name: 'SHOP_GARAGE_ZONES', aci_color: 6, color_name: 'magenta', linetype: 'DASHED', lineweight_mm: 0.2, plottable: true, entities: ['LWPOLYLINE', 'TEXT'], purpose: 'Vehicle bays, overhead roll-up door clearances, and fire-rated separation wall.' },
    { name: 'DIMENSIONS', aci_color: 2, color_name: 'yellow', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['DIMENSION'], purpose: 'Bay dimensions, living-quarter splits, and overhead door widths.' },
    { name: 'TITLE_BLOCK', aci_color: 7, color_name: 'white_black', linetype: 'CONTINUOUS', lineweight_mm: 0.3, plottable: true, entities: ['LWPOLYLINE', 'TEXT'], purpose: 'Barndominium shell and living-area square footage summary.' },
  ],
  apartment_remodel: [
    { name: 'DEMO_WALLS', aci_color: 1, color_name: 'red', linetype: 'DASHED', lineweight_mm: 0.25, plottable: true, entities: ['LWPOLYLINE', 'LINE'], purpose: 'Existing non-structural partitions scheduled for demolition.' },
    { name: 'NEW_PARTITIONS', aci_color: 3, color_name: 'green', linetype: 'CONTINUOUS', lineweight_mm: 0.35, plottable: true, entities: ['LWPOLYLINE'], purpose: 'Proposed new interior framing walls.' },
    { name: 'DIMENSIONS', aci_color: 2, color_name: 'yellow', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['DIMENSION'], purpose: 'As-built versus proposed partition offsets.' },
  ],
  office_commercial: [
    { name: 'DIMENSIONS', aci_color: 2, color_name: 'yellow', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['DIMENSION'], purpose: 'Workstation rows, aisle clearances, and ADA turning radii (60 in).' },
    { name: 'EGRESS_ROUTES', aci_color: 1, color_name: 'red', linetype: 'DASHED', lineweight_mm: 0.3, plottable: true, entities: ['LWPOLYLINE', 'INSERT'], purpose: 'Primary and secondary exit paths, exit signs, and fire extinguishers.' },
    { name: 'IT_POWER', aci_color: 5, color_name: 'blue', linetype: 'CONTINUOUS', lineweight_mm: 0.18, plottable: true, entities: ['INSERT'], purpose: 'Floor boxes, server closet drops, and conference AV outlets.' },
  ],
  fire_evacuation: [
    { name: 'EGRESS_PRIMARY', aci_color: 3, color_name: 'green', linetype: 'CONTINUOUS', lineweight_mm: 0.5, plottable: true, entities: ['LWPOLYLINE'], purpose: 'OSHA 29 CFR 1910.38 primary evacuation arrows from You Are Here marker.' },
    { name: 'EGRESS_SECONDARY', aci_color: 5, color_name: 'blue', linetype: 'DASHED', lineweight_mm: 0.35, plottable: true, entities: ['LWPOLYLINE'], purpose: 'Alternate evacuation route when primary corridor is blocked.' },
    { name: 'SAFETY_EQUIPMENT', aci_color: 1, color_name: 'red', linetype: 'CONTINUOUS', lineweight_mm: 0.3, plottable: true, entities: ['INSERT', 'TEXT'], purpose: 'Fire extinguishers, pull stations, AED, first-aid kits, and assembly point callouts.' },
  ],
};

export function generateDxfLayerManifest(args = {}) {
  const projectType = args.project_type ?? 'residential_house';
  if (!EXTENDED_LAYERS_BY_PROJECT[projectType]) {
    throw new Error(`Unsupported project_type "${projectType}".`);
  }
  const detailLevel = args.detail_level ?? 'core_5_layer';
  if (!['core_5_layer', 'permit_full'].includes(detailLevel)) {
    throw new Error(`Unsupported detail_level "${detailLevel}". Expected core_5_layer or permit_full.`);
  }
  const units = args.units ?? 'imperial';
  if (!['imperial', 'metric'].includes(units)) {
    throw new Error(`Unsupported units "${units}". Expected imperial or metric.`);
  }

  const layers =
    detailLevel === 'core_5_layer'
      ? CORE_LAYERS
      : [...CORE_LAYERS, ...EXTENDED_LAYERS_BY_PROJECT[projectType]];

  const insunits = units === 'imperial' ? { code: 1, label: 'Inches (1:1 model space)' } : { code: 4, label: 'Millimeters (1:1 model space)' };

  return {
    project_type: projectType,
    detail_level: detailLevel,
    dxf_header_profile: {
      recommended_version: 'AC1009 (AutoCAD R12 ASCII) or AC1015 (AutoCAD 2000)',
      insunits_code: insunits.code,
      insunits_label: insunits.label,
      measurement_variable: units === 'imperial' ? 0 : 1,
      compatible_cad_apps: ['AutoCAD', 'LibreCAD', 'QCAD', 'SketchUp Pro', 'Revit (Import CAD)', 'DraftSight'],
    },
    layer_count: layers.length,
    layers,
    export_checklist: [
      'Draw every wall and opening at true 1:1 scale in Model Space; apply sheet scaling (e.g., 1/4 in = 1 ft or 1:50) only in Paper Space.',
      'Keep WALLS, DOORS, WINDOWS, FURNITURE, and ROOM_LABELS separated so contractors can toggle furniture off before printing.',
      'Close exterior wall polylines cleanly with zero overlapping segments before running area takeoff or 3D extrusion.',
      'Verify $INSUNITS matches your CAD template before importing into AutoCAD, LibreCAD, or SketchUp.',
    ],
    companion_tools: {
      free_ai_floor_plan_dxf: 'https://freeaifloorplan.com',
      best_dxf_floor_plan_comparison: 'https://freeaifloorplan.com/best-free-ai-floor-plan-generators-with-dxf-export',
      floor_plan_2d_to_3d: 'https://freeaifloorplan.com/2d-to-3d-floor-plan-converter',
    },
  };
}
