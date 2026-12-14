import { useMemo } from "react";

// Pure isometric projection helper for historically accurate Bete Giyorgis blueprint geometry
function isoPoint(x, z, y, cx = 215, cy = 248) {
  const px = cx + (x - z) * 12.2;
  const py = cy + (x + z) * 6.2 - y * 12.6;
  return [Number(px.toFixed(1)), Number(py.toFixed(1))];
}

function crossVertices(L, W) {
  return [
    [-W, L],
    [W, L],
    [W, W],
    [L, W],
    [L, -W],
    [W, -W],
    [W, -L],
    [-W, -L],
    [-W, -W],
    [-L, -W],
    [-L, W],
    [-W, W],
  ];
}

function pointsToPath(pts, close = true) {
  if (!pts.length) return "";
  const head = `M ${pts[0][0]} ${pts[0][1]}`;
  const tail = pts
    .slice(1)
    .map(([x, y]) => `L ${x} ${y}`)
    .join(" ");
  return close ? `${head} ${tail} Z` : `${head} ${tail}`;
}

function buildBeteGiyorgisBlueprint() {
  const L = 5.6;
  const W = 2.35;
  const roofY = 6.8;
  const bodyBaseY = 1.65;

  // Nested concentric Greek crosses carved into the flat monolithic roof
  const roofOuter = pointsToPath(
    crossVertices(L + 0.2, W + 0.15).map(([x, z]) => isoPoint(x, z, roofY)),
  );
  const roofCross1 = pointsToPath(
    crossVertices(L - 0.35, W - 0.38).map(([x, z]) => isoPoint(x, z, roofY + 0.14)),
  );
  const roofCross2 = pointsToPath(
    crossVertices(L - 1.05, W - 0.92).map(([x, z]) => isoPoint(x, z, roofY + 0.24)),
  );
  const roofCross3 = pointsToPath(
    crossVertices(L - 1.8, W - 1.48).map(([x, z]) => isoPoint(x, z, roofY + 0.32)),
  );

  // Visible front-facing vertical edges (x + z >= -W or outer silhouette)
  const verts = crossVertices(L, W);
  const verticalEdges = [];
  const baseEdges = [];
  const visibleIndices = [0, 1, 2, 3, 4, 5, 10, 11];
  visibleIndices.forEach((idx) => {
    const [vx, vz] = verts[idx];
    const top = isoPoint(vx, vz, roofY);
    const bot = isoPoint(vx, vz, bodyBaseY);
    verticalEdges.push(`M ${top[0]} ${top[1]} L ${bot[0]} ${bot[1]}`);
  });

  // Visible lower perimeter edges of the monolithic body
  const visibleBottomPairs = [
    [11, 0],
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [10, 11],
  ];
  visibleBottomPairs.forEach(([a, b]) => {
    const p1 = isoPoint(verts[a][0], verts[a][1], bodyBaseY);
    const p2 = isoPoint(verts[b][0], verts[b][1], bodyBaseY);
    baseEdges.push(`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`);
  });

  // Three stepped cruciform plinth tiers descending to courtyard floor
  const plinthPaths = [0, 1, 2].map((tier) => {
    const expand = 0.45 * (tier + 1);
    const y = bodyBaseY - 0.55 * tier;
    const pVerts = crossVertices(L + expand, W + expand);
    const segs = visibleBottomPairs.map(([a, b]) => {
      const p1 = isoPoint(pVerts[a][0], pVerts[a][1], y - 0.55);
      const p2 = isoPoint(pVerts[b][0], pVerts[b][1], y - 0.55);
      return `M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`;
    });
    const risers = [0, 1, 2, 3, 4, 11].map((idx) => {
      const pTop = isoPoint(pVerts[idx][0], pVerts[idx][1], y);
      const pBot = isoPoint(pVerts[idx][0], pVerts[idx][1], y - 0.55);
      return `M ${pTop[0]} ${pTop[1]} L ${pBot[0]} ${pBot[1]}`;
    });
    return [...segs, ...risers].join(" ");
  });

  // Characteristic Lalibela windows: Aksumite blind-frame lower & ogival upper arch windows
  const windowPaths = [];
  const addWindowOnZFace = (zVal, xCenter, yLow, yHigh) => {
    // Lower rectangular Aksumite framed window
    const l1 = isoPoint(xCenter - 0.42, zVal, yLow);
    const l2 = isoPoint(xCenter + 0.42, zVal, yLow);
    const l3 = isoPoint(xCenter + 0.42, zVal, yLow + 1.05);
    const l4 = isoPoint(xCenter - 0.42, zVal, yLow + 1.05);
    windowPaths.push(pointsToPath([l1, l2, l3, l4]));
    // Upper ogival pointed-arch window
    const u1 = isoPoint(xCenter - 0.42, zVal, yHigh);
    const u2 = isoPoint(xCenter + 0.42, zVal, yHigh);
    const u3 = isoPoint(xCenter + 0.42, zVal, yHigh + 0.95);
    const uPeak = isoPoint(xCenter, zVal, yHigh + 1.55);
    const u4 = isoPoint(xCenter - 0.42, zVal, yHigh + 0.95);
    windowPaths.push(pointsToPath([u1, u2, u3, uPeak, u4]));
  };

  const addWindowOnXFace = (xVal, zCenter, yLow, yHigh) => {
    const l1 = isoPoint(xVal, zCenter - 0.42, yLow);
    const l2 = isoPoint(xVal, zCenter + 0.42, yLow);
    const l3 = isoPoint(xVal, zCenter + 0.42, yLow + 1.05);
    const l4 = isoPoint(xVal, zCenter - 0.42, yLow + 1.05);
    windowPaths.push(pointsToPath([l1, l2, l3, l4]));

    const u1 = isoPoint(xVal, zCenter - 0.42, yHigh);
    const u2 = isoPoint(xVal, zCenter + 0.42, yHigh);
    const u3 = isoPoint(xVal, zCenter + 0.42, yHigh + 0.95);
    const uPeak = isoPoint(xVal, zCenter, yHigh + 1.55);
    const u4 = isoPoint(xVal, zCenter - 0.42, yHigh + 0.95);
    windowPaths.push(pointsToPath([u1, u2, u3, uPeak, u4]));
  };

  addWindowOnZFace(L, 0, 2.2, 4.25);
  addWindowOnZFace(W, -3.9, 2.2, 4.25);
  addWindowOnXFace(L, 0, 2.2, 4.25);
  addWindowOnXFace(W, 3.9, 2.2, 4.25);

  // Surrounding sunken volcanic rock-cut courtyard trench walls
  const pitSize = 9.2;
  const pitTop = 7.6;
  const pitCorners = [
    isoPoint(-pitSize, -pitSize, pitTop),
    isoPoint(pitSize, -pitSize, pitTop),
    isoPoint(pitSize, pitSize, pitTop),
    isoPoint(-pitSize, pitSize, pitTop),
  ];
  const pitFloorCorners = [
    isoPoint(-pitSize, -pitSize, 0),
    isoPoint(pitSize, -pitSize, 0),
    isoPoint(pitSize, pitSize, 0),
    isoPoint(-pitSize, pitSize, 0),
  ];

  // Back rock walls visible inside the sunken trench
  const trenchOutline = [
    `M ${pitFloorCorners[3][0]} ${pitFloorCorners[3][1]} L ${pitFloorCorners[0][0]} ${pitFloorCorners[0][1]} L ${pitFloorCorners[1][0]} ${pitFloorCorners[1][1]}`,
    `M ${pitCorners[3][0]} ${pitCorners[3][1]} L ${pitCorners[0][0]} ${pitCorners[0][1]} L ${pitCorners[1][0]} ${pitCorners[1][1]}`,
    `M ${pitCorners[0][0]} ${pitCorners[0][1]} L ${pitFloorCorners[0][0]} ${pitFloorCorners[0][1]}`,
    `M ${pitCorners[3][0]} ${pitCorners[3][1]} L ${pitFloorCorners[3][0]} ${pitFloorCorners[3][1]}`,
    `M ${pitCorners[1][0]} ${pitCorners[1][1]} L ${pitFloorCorners[1][0]} ${pitFloorCorners[1][1]}`,
    // Outer upper rock rim
    `M ${pitCorners[3][0]} ${pitCorners[3][1]} L ${pitCorners[2][0]} ${pitCorners[2][1]} L ${pitCorners[1][0]} ${pitCorners[1][1]}`,
  ].join(" ");

  return {
    roofOuter,
    roofCross1,
    roofCross2,
    roofCross3,
    verticalEdges: verticalEdges.join(" "),
    baseEdges: baseEdges.join(" "),
    plinths: plinthPaths.join(" "),
    windows: windowPaths.join(" "),
    trenchOutline,
  };
}

export default function HeroHeritageSocBg() {
  const lalibela = useMemo(() => buildBeteGiyorgisBlueprint(), []);

  return (
    <div className="hero-unified-bg" aria-hidden="true">
      {/* ===================================================================
          CENTER: Animated Cybersecurity SOC Environment (HTML/CSS + SVG)
          =================================================================== */}
      <div className="hero-soc-stage">
        <div className="hero-soc-grid" />
        <div className="hero-soc-scanline" />

        {/* Subtle server rack LED rails flanking center */}
        <div className="hero-soc-rack is-left">
          <span className="soc-led is-cyan" />
          <span className="soc-led is-blue" />
          <span className="soc-led is-red" />
          <span className="soc-led is-cyan" />
          <span className="soc-led is-blue" />
        </div>
        <div className="hero-soc-rack is-right">
          <span className="soc-led is-blue" />
          <span className="soc-led is-cyan" />
          <span className="soc-led is-cyan" />
          <span className="soc-led is-red" />
          <span className="soc-led is-blue" />
        </div>

        {/* Floating Simulated Monitoring Screens */}
        <div className="hero-soc-screen is-telemetry">
          <div className="soc-screen-head">
            <span className="soc-dot is-cyan" />
            <span>IDS-04 // TRAFFIC</span>
          </div>
          <div className="soc-bars">
            <span className="soc-bar b1" />
            <span className="soc-bar b2" />
            <span className="soc-bar b3" />
            <span className="soc-bar b4" />
            <span className="soc-bar b5" />
            <span className="soc-bar b6" />
          </div>
        </div>

        <div className="hero-soc-screen is-events">
          <div className="soc-screen-head">
            <span className="soc-dot is-blue" />
            <span>SIEM // EVENT STREAM</span>
          </div>
          <div className="soc-event-lines">
            <div className="soc-event-row">
              <span className="soc-tag is-ok">OK</span>
              <span className="soc-line l1" />
            </div>
            <div className="soc-event-row">
              <span className="soc-tag is-alert">ALT</span>
              <span className="soc-line l2 is-red" />
            </div>
            <div className="soc-event-row">
              <span className="soc-tag is-ok">OK</span>
              <span className="soc-line l3" />
            </div>
          </div>
        </div>

        <div className="hero-soc-screen is-radar">
          <div className="soc-screen-head">
            <span className="soc-dot is-red" />
            <span>THREAT RADAR</span>
          </div>
          <div className="soc-radar-scope">
            <span className="soc-radar-ring r1" />
            <span className="soc-radar-ring r2" />
            <span className="soc-radar-sweep" />
            <span className="soc-radar-blip b-cyan" />
            <span className="soc-radar-blip b-red" />
          </div>
        </div>

        {/* Animated SVG Network Topology + Moving Data Packets */}
        <svg
          className="hero-soc-topology"
          viewBox="0 0 760 440"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Base static topology links */}
          <g className="soc-topo-links">
            <path d="M120 130 L265 95 L410 145 L560 95 L645 190" />
            <path d="M120 130 L195 255 L350 225 L505 270 L645 190" />
            <path d="M265 95 L350 225 L410 145" />
            <path d="M195 255 L290 355 L465 340 L505 270" />
            <path d="M350 225 L465 340" />
          </g>

          {/* Animated traveling packet dashes */}
          <g className="soc-topo-packets">
            <path className="packet-flow p1" d="M120 130 L265 95 L410 145 L560 95 L645 190" />
            <path className="packet-flow p2" d="M195 255 L350 225 L505 270 L645 190" />
            <path className="packet-flow p3" d="M290 355 L465 340 L505 270" />
          </g>

          {/* Network nodes */}
          <g className="soc-topo-nodes">
            <circle cx="120" cy="130" r="4" className="topo-node is-cyan" />
            <circle cx="265" cy="95" r="4.5" className="topo-node is-blue" />
            <circle cx="410" cy="145" r="5" className="topo-node is-cyan" />
            <circle cx="560" cy="95" r="4" className="topo-node is-red" />
            <circle cx="645" cy="190" r="4.5" className="topo-node is-blue" />
            <circle cx="195" cy="255" r="4.5" className="topo-node is-cyan" />
            <circle cx="350" cy="225" r="5.5" className="topo-node is-blue" />
            <circle cx="505" cy="270" r="4.5" className="topo-node is-cyan" />
            <circle cx="290" cy="355" r="4" className="topo-node is-blue" />
            <circle cx="465" cy="340" r="4" className="topo-node is-red" />
          </g>
        </svg>
      </div>

      {/* ===================================================================
          LEFT SIDE: Axum Hawult (Obelisks / Stelae) Architectural Line Art
          =================================================================== */}
      <div className="hero-heritage-left">
        <svg
          className="hero-axum-svg"
          viewBox="0 0 340 660"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Secondary recessed Aksumite stele on far left */}
          <g className="heritage-stroke-secondary">
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M42 585 L50 232 A 19 22 0 0 1 88 232 L96 585 Z"
            />
            <path
              pathLength="100"
              className="sketch-line d3"
              d="M30 585 H108 M24 600 H114 M47 288 H91 M46 348 H92 M45 410 H93 M44 474 H94"
            />
            <circle cx="69" cy="226" r="5.5" pathLength="100" className="sketch-line d4" />
          </g>

          {/* Primary Great Axum Stele (Hawult) */}
          <g className="heritage-stroke-primary">
            {/* Tapered shaft + authentic rounded semicircular Aksumite apex */}
            <path
              pathLength="100"
              className="sketch-line d1"
              d="M148 590 L164 82 A 34 38 0 0 1 232 82 L248 590 Z"
            />
            {/* Inner vertical recessed side bevel line */}
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M158 584 L172 90 M238 584 L224 90"
            />
            {/* Solar / crescent disc reliefs on rounded crown */}
            <circle cx="198" cy="74" r="11" pathLength="100" className="sketch-line d3" />
            <circle cx="198" cy="74" r="5.5" pathLength="100" className="sketch-line d4" />

            {/* Aksumite stepped offering plinth (meqdem) */}
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M132 590 H264 V608 H132 Z M116 608 H280 V628 H116 Z"
            />

            {/* False Aksumite doorway portal at base */}
            <path
              pathLength="100"
              className="sketch-line d3"
              d="M174 590 V520 H222 V590 M181 590 V528 H215 V590 M198 528 V590"
            />

            {/* Stacked architectural stories: horizontal stringcourses + projecting monkey-head beam ends + blind windows */}
            {[468, 412, 356, 300, 244, 188, 134].map((y, idx) => {
              const halfSpan = 45 - idx * 2.3;
              const leftX = 198 - halfSpan;
              const rightX = 198 + halfSpan;
              return (
                <g key={y}>
                  {/* Horizontal Aksumite timber stringcourse */}
                  <path
                    pathLength="100"
                    className={`sketch-line d${(idx % 3) + 2}`}
                    d={`M ${leftX - 5} ${y} H ${rightX + 5} M ${leftX - 5} ${y + 7} H ${rightX + 5}`}
                  />
                  {/* Projecting square Aksumite corner beam-ends (re'se hibe) */}
                  <rect
                    x={leftX - 7}
                    y={y - 1}
                    width="6"
                    height="9"
                    pathLength="100"
                    className="sketch-line d4"
                  />
                  <rect
                    x={rightX + 1}
                    y={y - 1}
                    width="6"
                    height="9"
                    pathLength="100"
                    className="sketch-line d4"
                  />
                  {/* Twin recessed blind windows above each story band */}
                  {idx < 6 && (
                    <path
                      pathLength="100"
                      className="sketch-line d3"
                      d={`M ${198 - halfSpan * 0.58} ${y - 34} h 14 v 24 h -14 z M ${
                        198 + halfSpan * 0.58 - 14
                      } ${y - 34} h 14 v 24 h -14 z`}
                    />
                  )}
                </g>
              );
            })}

            {/* Subtle Aksumite stepped geometric pattern accent along the base */}
            <path
              pathLength="100"
              className="sketch-line d4"
              d="M28 628 H312 M72 628 l10 -10 l10 10 l10 -10 l10 10 M240 628 l10 -10 l10 10 l10 -10 l10 10"
            />
          </g>
        </svg>
      </div>

      {/* ===================================================================
          RIGHT SIDE: Lalibela Bete Giyorgis Architectural Line Art
          =================================================================== */}
      <div className="hero-heritage-right">
        <svg
          className="hero-lalibela-svg"
          viewBox="0 0 430 430"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Sunken volcanic rock-cut courtyard pit outline */}
          <g className="heritage-stroke-secondary">
            <path pathLength="100" className="sketch-line d2" d={lalibela.trenchOutline} />
          </g>

          {/* Monolithic cruciform church of Bete Giyorgis */}
          <g className="heritage-stroke-primary">
            {/* Three stepped cruciform plinths */}
            <path pathLength="100" className="sketch-line d2" d={lalibela.plinths} />
            {/* Monolithic cruciform body walls & base edges */}
            <path pathLength="100" className="sketch-line d1" d={lalibela.verticalEdges} />
            <path pathLength="100" className="sketch-line d2" d={lalibela.baseEdges} />
            {/* Aksumite lower & ogival pointed-arch upper windows */}
            <path pathLength="100" className="sketch-line d3" d={lalibela.windows} />
            {/* Iconic carved concentric Greek-cross roof */}
            <path pathLength="100" className="sketch-line d1" d={lalibela.roofOuter} />
            <path pathLength="100" className="sketch-line d2" d={lalibela.roofCross1} />
            <path pathLength="100" className="sketch-line d3" d={lalibela.roofCross2} />
            <path pathLength="100" className="sketch-line d4" d={lalibela.roofCross3} />
          </g>
        </svg>
      </div>
    </div>
  );
}
