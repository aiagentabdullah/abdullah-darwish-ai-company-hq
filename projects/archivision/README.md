# ArchiVision AI

An Arabic-first, responsive architectural concept editor inside AI Company HQ.

## Current capabilities
- Arabic design brief parser that distinguishes explicit room dimensions (for example 10 × 12 m) from area values (for example 120 m²), with a local rule-based editable concept layout. This is not a connected generative AI model.
- Browser speech-to-text where supported by the browser; recognition behavior and audio processing are controlled by the browser/provider, not by a paid API bundled with this project.
- Dimensioned rectangular room boundary with width, depth and ceiling-height controls.
- 2D furniture/object placement, selection, drag-to-move, drag-to-draw axis-aligned walls with 0.25 m snapping, delete, undo/redo, zoom and editable object dimensions.
- Room dimension changes and object resizing are bounded to valid room dimensions and participate in undo history.
- Per-object material presets.
- 3D preview presets for floor and wall finishes, warm/neutral/cool light temperature, adjustable preview intensity, and optional ceiling visibility. These are visual controls, not photometric simulation.
- 3D room preview whose floor and perimeter walls follow the room dimensions, with procedural canvas-based wood, marble, tile, fabric and concrete surface textures, basic shadows, and more detailed bed/sofa/table/kitchen geometry.
- Design direction presets (calm modern, contemporary luxury, minimal and warm natural) to influence the concept layout.
- Local browser save, SVG plan export and JSON project export (including visual presets).
- No paid API or paid service is used.

## Limitations
This is a concept visualization tool, not CAD/BIM, structural engineering, code-compliance checking, photometric simulation or a construction-ready plan. The room is currently a single rectangular shell; doors/windows and interior partitions are simplified symbols. Procedural textures improve visual richness but are not scanned PBR material libraries or manufacturer-accurate product assets. The local design rules are not equivalent to a professional human architect or a generative AI model. Speech recognition support and data handling depend on the browser. Three.js is loaded from jsDelivr, so the 3D view needs internet access. Verify dimensions, accessibility, fire egress, structure, MEP and local building requirements with qualified professionals before construction.
