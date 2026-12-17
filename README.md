# FreeAIFloorPlan MCP Server (`freeaifloorplan-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northbeam-dev-freeaifloorplan-mcp-ab3faa39/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northbeam-dev-freeaifloorplan-mcp-ab3faa39)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](https://nodejs.org/)
[![MCP](https://img.shields.io/badge/MCP-stdio-black.svg)](https://modelcontextprotocol.io/)

[![freeaifloorplan-mcp MCP server](https://glama.ai/mcp/servers/northbeam-dev/freeaifloorplan-mcp/badges/card.svg)](https://glama.ai/mcp/servers/northbeam-dev/freeaifloorplan-mcp)

A lightweight, **free, zero-API-key, zero-dependency, read-only** [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for architects, builders, ADU/barndominium planners, and homeowners working on 2D floor plans and CAD exports.

Built and maintained by [FreeAIFloorPlan](https://freeaifloorplan.com).

## Highlights

- **Zero API keys, zero runtime dependencies**: Pure Node.js ESM (`>= 18.0.0`) using built-in `node:readline` over `stdio` JSON-RPC 2.0.
- **Strictly read-only**: Every tool declares MCP `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.
- **Built for real floor plan and CAD workflows**: Convert single or multi-room dimensions between Imperial (`ft / sq ft`) and Metric (`m / sq m`) with IRC R304 sanity checks, audit residential hallway and doorway clearances against IRC 2021/2024 and ADA 2010 minimums, and generate structured AutoCAD R12/R2000 DXF layer schedules.
- **MIT licensed** open-source codebase.

---

## Available Tools

### 1. `convert_and_validate_room_area`

Converts single-room or multi-room floor plan dimensions between Imperial (`ft`, `in`, `sq ft`) and Metric (`m`, `cm`, `sq m`), validates habitable room minimums (such as IRC R304 70 sq ft and 7 ft minimum horizontal dimension), flags awkward aspect ratios, and estimates gross footprint including walls and circulation (+12% to +18%).

- **Browser companion tools**: [Room Area Calculator](https://freeaifloorplan.com/calculator/room-area-calculator) and [Sq Ft to Sq M Converter](https://freeaifloorplan.com/converter/sq-ft-to-sq-m).

### 2. `check_residential_clearance_code`

Audits hallway clear widths, primary egress and interior doorway openings, finished ceiling heights, kitchen work aisles, and stair clear widths against **IRC 2021/2024** residential minimums and **ADA 2010** accessible targets. Call with empty arguments to fetch the full reference baseline table.

- **Outputs**: Exact inch and millimeter deltas, `pass` / `pass_tight` / `fail` verdicts, code references (`IRC R311.6`, `IRC R311.2`, `IRC R305.1`, `IRC R311.7.1`, `ADA 404.2.3`), and practical adjustment recommendations.
- **Reference guide**: [Standard Room Sizes and Dimensions Chart](https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart).

### 3. `generate_dxf_layer_manifest`

Generates a clean AutoCAD R12/R2000 DXF layer schedule and CAD export checklist for `residential_house`, `adu_tiny_home`, `barndominium`, `apartment_remodel`, `office_commercial`, or `fire_evacuation` projects.

- **Core 5-layer profile**: `WALLS`, `DOORS`, `WINDOWS`, `FURNITURE`, and `ROOM_LABELS` (matching FreeAIFloorPlan native 5-layer DXF output), plus optional `permit_full` layer extensions with ACI colors, linetypes, lineweights, entity types, and `$INSUNITS` header values.
- **Companion DXF workflow**: [Best Free AI Floor Plan Generators with DXF Export](https://freeaifloorplan.com/best-free-ai-floor-plan-generators-with-dxf-export).

---

## Quick Installation

Run directly from GitHub with `npx` (no API key or local install required):

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "freeaifloorplan": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/freeaifloorplan-mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "freeaifloorplan": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/freeaifloorplan-mcp"]
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "freeaifloorplan": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/freeaifloorplan-mcp"]
    }
  }
}
```

### Local Development & Testing

```bash
git clone https://github.com/northbeam-dev/freeaifloorplan-mcp.git
cd freeaifloorplan-mcp
npm test
npm run test:e2e
```

## Related FreeAIFloorPlan Browser Tools

- Homepage (AI Floor Plan + 5-Layer DXF Export): [https://freeaifloorplan.com](https://freeaifloorplan.com)
- 2D to 3D Floor Plan Converter: [https://freeaifloorplan.com/2d-to-3d-floor-plan-converter](https://freeaifloorplan.com/2d-to-3d-floor-plan-converter)
- Sketch and Image to Floor Plan: [https://freeaifloorplan.com/ai-floor-plan-from-image](https://freeaifloorplan.com/ai-floor-plan-from-image)
- Room Area Calculator: [https://freeaifloorplan.com/calculator/room-area-calculator](https://freeaifloorplan.com/calculator/room-area-calculator)
- Standard Room Sizes and Dimensions Chart: [https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart](https://freeaifloorplan.com/guides/standard-room-sizes-and-dimensions-chart)

## Glama Directory Listing

Browse tools, inspect the Glama quality score, or test this server online with [MCP Inspector](https://glama.ai/mcp/inspector) on the [freeaifloorplan-mcp Glama server page](https://glama.ai/mcp/servers/northbeam-dev/freeaifloorplan-mcp).

## License

MIT License. Maintained by Northbeam Labs (`hello@freeaifloorplan.com`).
