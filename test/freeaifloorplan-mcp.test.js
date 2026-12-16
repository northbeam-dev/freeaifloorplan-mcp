import test from 'node:test';
import assert from 'node:assert/strict';
import { convertAndValidateRoomArea } from '../src/tools/roomArea.js';
import { checkResidentialClearanceCode } from '../src/tools/clearanceCode.js';
import { generateDxfLayerManifest } from '../src/tools/dxfLayers.js';
import { handleJsonRpcMessage } from '../src/server.js';

test('convert_and_validate_room_area converts Imperial single room accurately', () => {
  const res = convertAndValidateRoomArea({ width: 12, length: 14, unit: 'ft', room_type: 'bedroom' });
  assert.equal(res.summary.overall_status, 'pass');
  assert.equal(res.rooms[0].imperial.area_sq_ft, 168);
  assert.equal(res.rooms[0].metric.area_sq_m, 15.61);
});

test('convert_and_validate_room_area flags undersized bedroom below IRC 70 sq ft', () => {
  const res = convertAndValidateRoomArea({ width: 6, length: 10, unit: 'ft', room_type: 'bedroom' });
  assert.equal(res.summary.overall_status, 'fail');
  assert.equal(res.summary.fail_count, 1);
  assert.ok(res.rooms[0].validation.warnings.length >= 2);
});

test('convert_and_validate_room_area sums multi-room metric ADU layout', () => {
  const res = convertAndValidateRoomArea({
    unit: 'm',
    rooms: [
      { name: 'Main Living', width: 4.5, length: 5.5, room_type: 'living_room' },
      { name: 'Bedroom', width: 3.2, length: 3.5, room_type: 'bedroom' },
      { name: 'Bath', width: 1.8, length: 2.5, room_type: 'bathroom' },
    ],
  });
  assert.equal(res.summary.room_count, 3);
  assert.equal(res.summary.overall_status, 'pass');
  assert.ok(res.summary.net_area_sq_ft > 400);
});

test('check_residential_clearance_code returns reference table when empty', () => {
  const res = checkResidentialClearanceCode({});
  assert.equal(res.mode, 'reference_table');
  assert.equal(res.baseline_minimums.length, 7);
});

test('check_residential_clearance_code flags narrow hallway and egress door', () => {
  const res = checkResidentialClearanceCode({
    standard: 'irc_residential',
    unit: 'in',
    hallway_width: 32,
    egress_door_clear_width: 30,
    ceiling_height: 96,
  });
  assert.equal(res.overall_status, 'fail');
  assert.equal(res.fail_count, 2);
  assert.equal(res.checks.find((c) => c.parameter === 'ceiling_height').status, 'pass');
});

test('check_residential_clearance_code enforces ADA 32 in interior door clearance', () => {
  const res = checkResidentialClearanceCode({
    standard: 'ada_accessible',
    unit: 'in',
    interior_door_clear_width: 30,
  });
  assert.equal(res.overall_status, 'fail');
  assert.equal(res.checks[0].delta_inches, -2);
});

test('generate_dxf_layer_manifest returns core 5 layers and expanded permit layers', () => {
  const core = generateDxfLayerManifest({ project_type: 'residential_house', detail_level: 'core_5_layer', units: 'imperial' });
  assert.equal(core.layer_count, 5);
  assert.deepEqual(core.layers.map((l) => l.name), ['WALLS', 'DOORS', 'WINDOWS', 'FURNITURE', 'ROOM_LABELS']);
  assert.equal(core.dxf_header_profile.insunits_code, 1);

  const barn = generateDxfLayerManifest({ project_type: 'barndominium', detail_level: 'permit_full', units: 'metric' });
  assert.equal(barn.layer_count, 9);
  assert.equal(barn.dxf_header_profile.insunits_code, 4);
});

test('JSON-RPC 2.0 server handles initialize, tools/list, tools/call, and errors', () => {
  const init = handleJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(init.result.serverInfo.name, 'freeaifloorplan-mcp');
  const list = handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  assert.equal(list.result.tools.length, 3);
  const bad = handleJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'unknown_tool', arguments: {} } });
  assert.equal(bad.error.code, -32602);
});
