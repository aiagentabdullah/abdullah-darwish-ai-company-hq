# ArchiVision AI · 2D Studio

Arabic-first 2D architectural concept-planning workspace inside Abdullah Darwish AI Company HQ.

## Rebuilt 2D scope

- Project intake for villas/homes, apartments, chalets, schools, farms/agricultural buildings, restaurants, offices, retail, warehouses, hotels, clinics, mosques, gyms, kindergartens, workshops, libraries, event halls and custom buildings.
- Area-first generation, with optional explicit width and depth. Explicit dimensions must match the entered area within 1%; the calculated width × depth becomes the canonical project area. Selected brief keywords can add extra requested spaces such as a majlis, laundry room, prayer room, maid room, store or private office.
- Three alternative zoning concepts for each brief, with the ground floor shown in this first 2D iteration.
- Separate visibility controls for the architectural plan, dimensions, conceptual electrical layout, and conceptual plumbing/drainage layout.
- Room-area schedule, overall dimensions, room labels, north indicator, drawing sheet and schematic symbols.
- 2D editing tools for selecting/moving rooms, adding schematic walls, snapping placed doors/windows to nearby room boundaries, and editing room coordinates and dimensions. Internal door symbols are generated from detected shared room edges; windows are placed only on the generated north exterior edge.
- Undo/redo, zoom by wheel, pan by dragging empty drawing canvas, local browser save/restore, SVG export and browser print-to-PDF.
- Basic project-type room programs and initial code-review checklist mapped to the official Saudi Building Code family: SBC 201, SBC 401, SBC 501, SBC 601/602, SBC 701/702, SBC 801 and, where applicable, SBC 1101/1102.
- Free, local rule-based generation. No paid APIs or subscriptions are integrated.

## Important technical limitations

This version is a rule-based concept zoning tool, not a generative AI architect, CAD/BIM authoring system, structural design package, or permit-ready drawing system. The three concepts are different zoning arrangements, not independently engineered architectural solutions. It does not calculate setbacks, occupancy loads, fire egress compliance, accessibility, structural members, HVAC loads, electrical demand, pipe sizing, drainage slopes, or hydraulic/photometric performance. Electrical and plumbing symbols are indicative placeholders only; they are not construction routing or circuit design. The initial space planning uses rectangular zoning and should be treated as a starting geometry for professional editing. It does not yet include site boundaries, setbacks, stair/shaft cores, detailed door swings and window schedules, column grids, or a fully parametric wall/door/window model.

Saudi Building Code references are a checklist for professional review, not an automated compliance verdict. Applicable code parts depend on occupancy, height, building classification, project location, and current authority requirements. Final plans require verification and approval by a Saudi-licensed engineering office and the competent authority.

## Official reference

- [Saudi Building Code 2024 portal](https://sbc.gov.sa/Ar/BC/Pages/BuildingCode/BC.aspx?year=2024)

## Run

Open `index.html` through the HQ project link or a static web server. No build step is required.