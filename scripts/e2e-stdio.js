import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import readline from 'node:readline';

const serverPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/index.js');
const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
const rl = readline.createInterface({ input: child.stdout });
const pending = new Map();

rl.on('line', (line) => {
  const msg = JSON.parse(line);
  if (pending.has(msg.id)) {
    const resolve = pending.get(msg.id);
    pending.delete(msg.id);
    resolve(msg);
  }
});

function rpc(id, method, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for id=${id} (${method})`)), 5000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

try {
  const initResp = await rpc(1, 'initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'e2e-smoke', version: '1.0.0' },
  });
  assert.equal(initResp.result.serverInfo.name, 'freeaifloorplan-mcp');

  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

  const listResp = await rpc(2, 'tools/list', {});
  assert.deepEqual(
    listResp.result.tools.map((t) => t.name),
    ['convert_and_validate_room_area', 'check_residential_clearance_code', 'generate_dxf_layer_manifest']
  );

  const areaResp = await rpc(3, 'tools/call', {
    name: 'convert_and_validate_room_area',
    arguments: { width: 12, length: 14, unit: 'ft', room_type: 'bedroom' },
  });
  assert.equal(areaResp.result.isError, false);
  assert.equal(areaResp.result.structuredContent.rooms[0].imperial.area_sq_ft, 168);

  const codeResp = await rpc(4, 'tools/call', {
    name: 'check_residential_clearance_code',
    arguments: { standard: 'irc_residential', unit: 'in', hallway_width: 36, egress_door_clear_width: 32 },
  });
  assert.equal(codeResp.result.isError, false);
  assert.equal(codeResp.result.structuredContent.fail_count, 0);

  const dxfResp = await rpc(5, 'tools/call', {
    name: 'generate_dxf_layer_manifest',
    arguments: { project_type: 'adu_tiny_home', detail_level: 'permit_full', units: 'imperial' },
  });
  assert.equal(dxfResp.result.isError, false);
  assert.equal(dxfResp.result.structuredContent.layer_count, 9);

  console.log('E2E_STDIO_PASS: freeaifloorplan-mcp initialize, tools/list (3 tools), and tools/call (3/3) verified cleanly.');
} finally {
  child.stdin.end();
  child.kill();
}
