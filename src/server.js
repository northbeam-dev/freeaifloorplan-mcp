import { convertAndValidateRoomArea } from './tools/roomArea.js';
import { checkResidentialClearanceCode } from './tools/clearanceCode.js';
import { generateDxfLayerManifest } from './tools/dxfLayers.js';

export const SERVER_INFO = {
  name: 'freeaifloorplan-mcp',
  version: '1.0.0',
};

export const SUPPORTED_PROTOCOL_VERSIONS = [
  '2025-06-18',
  '2025-03-26',
  '2024-11-05',
];

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const TOOLS = [
  {
    name: 'convert_and_validate_room_area',
    description:
      'Convert single or multi-room floor plan dimensions between Imperial (ft, in, sq ft) and Metric (m, cm, sq m), validate aspect ratios and IRC R304 minimum room sizes, and estimate gross footprint with walls and circulation.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Optional room label when checking a single room.' },
        width: { type: 'number', description: 'Room width in the selected unit (single-room mode).' },
        length: { type: 'number', description: 'Room length in the selected unit (single-room mode).' },
        unit: {
          type: 'string',
          enum: ['ft', 'in', 'm', 'cm'],
          description: 'Default measurement unit (default: "ft").',
        },
        room_type: {
          type: 'string',
          enum: [
            'bedroom',
            'primary_bedroom',
            'living_room',
            'kitchen',
            'bathroom',
            'dining_room',
            'home_office',
            'hallway',
            'garage',
            'studio',
            'custom',
          ],
          description: 'Room function used to apply IRC and architectural sizing guidelines.',
        },
        rooms: {
          type: 'array',
          description: 'Optional list of rooms to convert and sum into a total floor plan footprint.',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              width: { type: 'number' },
              length: { type: 'number' },
              unit: { type: 'string', enum: ['ft', 'in', 'm', 'cm'] },
              room_type: {
                type: 'string',
                enum: [
                  'bedroom',
                  'primary_bedroom',
                  'living_room',
                  'kitchen',
                  'bathroom',
                  'dining_room',
                  'home_office',
                  'hallway',
                  'garage',
                  'studio',
                  'custom',
                ],
              },
            },
            required: ['width', 'length'],
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'check_residential_clearance_code',
    description:
      'Audit residential hallway widths, doorway clear openings, ceiling heights, kitchen work aisles, and stair widths against IRC 2021/2024 and ADA 2010 minimum clearances. Call with no measurements to retrieve the reference baseline table.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        standard: {
          type: 'string',
          enum: ['irc_residential', 'ada_accessible', 'both'],
          description: 'Compliance baseline to check against (default: "irc_residential").',
        },
        unit: {
          type: 'string',
          enum: ['in', 'ft', 'cm', 'mm', 'm'],
          description: 'Measurement unit for all supplied clearances (default: "in").',
        },
        hallway_width: { type: 'number', description: 'Measured clear hallway width.' },
        egress_door_clear_width: { type: 'number', description: 'Measured primary egress door clear opening width.' },
        interior_door_clear_width: { type: 'number', description: 'Measured interior bedroom/living door clear opening width.' },
        bathroom_door_clear_width: { type: 'number', description: 'Measured bathroom door clear opening width.' },
        ceiling_height: { type: 'number', description: 'Measured habitable room finished ceiling height.' },
        kitchen_aisle_width: { type: 'number', description: 'Measured kitchen work aisle clear width.' },
        stair_clear_width: { type: 'number', description: 'Measured stair clear width above handrail.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'generate_dxf_layer_manifest',
    description:
      'Generate a structured AutoCAD R12/R2000 compatible DXF layer schedule (ACI colors, linetypes, lineweights, entity types, and $INSUNITS headers) for residential houses, ADUs, barndominiums, remodels, offices, or fire evacuation plans.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        project_type: {
          type: 'string',
          enum: [
            'residential_house',
            'adu_tiny_home',
            'barndominium',
            'apartment_remodel',
            'office_commercial',
            'fire_evacuation',
          ],
          description: 'Building or drawing type (default: "residential_house").',
        },
        detail_level: {
          type: 'string',
          enum: ['core_5_layer', 'permit_full'],
          description: 'Core 5-layer CAD profile (WALLS/DOORS/WINDOWS/FURNITURE/ROOM_LABELS) or expanded permit layer set (default: "core_5_layer").',
        },
        units: {
          type: 'string',
          enum: ['imperial', 'metric'],
          description: 'CAD drawing unit system for DXF $INSUNITS header settings (default: "imperial").',
        },
      },
      additionalProperties: false,
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return jsonRpcError(msg?.id ?? null, -32600, 'Invalid Request: expected JSON-RPC 2.0 object with method.');
  }

  const isNotification = msg.id === undefined;

  if (msg.method === 'initialize') {
    const requested = msg.params?.protocolVersion;
    const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
      ? requested
      : SUPPORTED_PROTOCOL_VERSIONS[0];

    return jsonRpcResult(msg.id, {
      protocolVersion,
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (msg.method === 'notifications/initialized' || msg.method === 'notifications/cancelled') {
    return null;
  }

  if (msg.method === 'ping') {
    return jsonRpcResult(msg.id, {});
  }

  if (msg.method === 'tools/list') {
    return jsonRpcResult(msg.id, { tools: TOOLS });
  }

  if (msg.method === 'tools/call') {
    const toolName = msg.params?.name;
    const toolArgs = msg.params?.arguments ?? {};
    try {
      let data;
      if (toolName === 'convert_and_validate_room_area') {
        data = convertAndValidateRoomArea(toolArgs);
      } else if (toolName === 'check_residential_clearance_code') {
        data = checkResidentialClearanceCode(toolArgs);
      } else if (toolName === 'generate_dxf_layer_manifest') {
        data = generateDxfLayerManifest(toolArgs);
      } else {
        return jsonRpcError(msg.id, -32602, `Unknown tool: "${toolName}".`);
      }

      return jsonRpcResult(msg.id, {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
        isError: false,
      });
    } catch (err) {
      return jsonRpcResult(msg.id, {
        content: [{ type: 'text', text: `Error: ${err.message}` }],
        isError: true,
      });
    }
  }

  if (isNotification) {
    return null;
  }
  return jsonRpcError(msg.id, -32601, `Method not found: "${msg.method}".`);
}
