import { useMemo } from "react";

// Pure isometric projection helper for historically accurate Bete Giyorgis blueprint geometry
function isoPoint(x, z, y, cx = 215, cy = 362) {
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

  // Visible front-facing vertical edges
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
    const l1 = isoPoint(xCenter - 0.42, zVal, yLow);
    const l2 = isoPoint(xCenter + 0.42, zVal, yLow);
    const l3 = isoPoint(xCenter + 0.42, zVal, yLow + 1.05);
    const l4 = isoPoint(xCenter - 0.42, zVal, yLow + 1.05);
    windowPaths.push(pointsToPath([l1, l2, l3, l4]));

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

  const trenchOutline = [
    `M ${pitFloorCorners[3][0]} ${pitFloorCorners[3][1]} L ${pitFloorCorners[0][0]} ${pitFloorCorners[0][1]} L ${pitFloorCorners[1][0]} ${pitFloorCorners[1][1]}`,
    `M ${pitCorners[3][0]} ${pitCorners[3][1]} L ${pitCorners[0][0]} ${pitCorners[0][1]} L ${pitCorners[1][0]} ${pitCorners[1][1]}`,
    `M ${pitCorners[0][0]} ${pitCorners[0][1]} L ${pitFloorCorners[0][0]} ${pitFloorCorners[0][1]}`,
    `M ${pitCorners[3][0]} ${pitCorners[3][1]} L ${pitFloorCorners[3][0]} ${pitFloorCorners[3][1]}`,
    `M ${pitCorners[1][0]} ${pitCorners[1][1]} L ${pitFloorCorners[1][0]} ${pitFloorCorners[1][1]}`,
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

function buildRadarTicks() {
  const ticks = [];
  for (let i = 0; i < 24; i += 1) {
    const angle = (i * 15 * Math.PI) / 180;
    const isMajor = i % 3 === 0;
    const rInner = isMajor ? 174 : 179;
    const rOuter = 186;
    const x1 = (200 + Math.cos(angle) * rInner).toFixed(1);
    const y1 = (200 + Math.sin(angle) * rInner).toFixed(1);
    const x2 = (200 + Math.cos(angle) * rOuter).toFixed(1);
    const y2 = (200 + Math.sin(angle) * rOuter).toFixed(1);
    ticks.push(`M ${x1} ${y1} L ${x2} ${y2}`);
  }
  return ticks.join(" ");
}

export default function HeroHeritageSocBg() {
  const lalibela = useMemo(() => buildBeteGiyorgisBlueprint(), []);
  const radarTicks = useMemo(() => buildRadarTicks(), []);

  return (
    <div className="hero-unified-bg" aria-hidden="true">
      {/* ===================================================================
          CENTER: Animated Cybersecurity SOC Environment + Centered Radar
          =================================================================== */}
      <div className="hero-soc-stage">
        <div className="hero-soc-grid" />
        <div className="hero-soc-scanline" />

        {/* Subtle Server Rack LED Rails */}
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

        {/* Supporting Monitoring Screens positioned away from the center radar */}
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

        {/* Network Topology SVG fanning across the SOC canvas */}
        <svg
          className="hero-soc-topology"
          viewBox="0 0 800 500"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <g className="soc-topo-links">
            <path d="M90 120 L250 185 L400 250 L550 185 L710 120" />
            <path d="M90 380 L250 315 L400 250 L550 315 L710 380" />
            <path d="M250 185 L250 315 M550 185 L550 315" />
            <path d="M165 250 L400 250 L635 250" />
          </g>
          <g className="soc-topo-packets">
            <path className="packet-flow p1" d="M90 120 L250 185 L400 250 L550 185 L710 120" />
            <path className="packet-flow p2" d="M90 380 L250 315 L400 250 L550 315 L710 380" />
            <path className="packet-flow p3" d="M165 250 L400 250 L635 250" />
          </g>
          <g className="soc-topo-nodes">
            <circle cx="90" cy="120" r="3.5" className="topo-node is-cyan" />
            <circle cx="250" cy="185" r="4" className="topo-node is-blue" />
            <circle cx="550" cy="185" r="4" className="topo-node is-red" />
            <circle cx="710" cy="120" r="3.5" className="topo-node is-cyan" />
            <circle cx="90" cy="380" r="3.5" className="topo-node is-blue" />
            <circle cx="250" cy="315" r="4" className="topo-node is-cyan" />
            <circle cx="550" cy="315" r="4" className="topo-node is-blue" />
            <circle cx="710" cy="380" r="3.5" className="topo-node is-red" />
            <circle cx="165" cy="250" r="3.5" className="topo-node is-cyan" />
            <circle cx="635" cy="250" r="3.5" className="topo-node is-cyan" />
          </g>
        </svg>

        {/* Dedicated Circular Cybersecurity Radar centered exactly at 50% / 50% */}
        <div className="hero-soc-radar-wrap">
          <div className="hero-soc-radar-sweep" />
          <div className="hero-soc-radar-beam" />

          <svg
            className="hero-soc-radar-svg"
            viewBox="0 0 400 400"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Outer & concentric circular radar rings */}
            <circle cx="200" cy="200" r="186" className="radar-ring is-outer" />
            <circle cx="200" cy="200" r="142" className="radar-ring is-mid" />
            <circle cx="200" cy="200" r="96" className="radar-ring is-inner" />
            <circle cx="200" cy="200" r="50" className="radar-ring is-core" />

            {/* Crosshairs & diagonal radial grid divisions */}
            <path d="M14 200 H386 M200 14 V386" className="radar-crosshair" />
            <path d="M68 68 L332 332 M332 68 L68 332" className="radar-radial" />

            {/* Perimeter degree ticks */}
            <path d={radarTicks} className="radar-ticks" />

            {/* Network nodes connected directly to the radar */}
            <g className="radar-node-links">
              <path d="M200 58 L268 132 L342 200" />
              <path d="M104 200 L150 264 L200 342" />
              <path d="M296 104 L235 165" />
            </g>
            <circle cx="200" cy="58" r="4" className="radar-net-node is-cyan" />
            <circle cx="342" cy="200" r="4" className="radar-net-node is-blue" />
            <circle cx="104" cy="200" r="4" className="radar-net-node is-cyan" />
            <circle cx="200" cy="342" r="4" className="radar-net-node is-blue" />
            <circle cx="296" cy="104" r="4" className="radar-net-node is-cyan" />

            {/* Center hub */}
            <circle cx="200" cy="200" r="5" className="radar-center-dot" />
          </svg>

          {/* Animated Detection Points, Pulsing Rings & Moving Target Indicator */}
          <span className="radar-target is-cyan t1" />
          <span className="radar-target is-blue t2" />
          <span className="radar-target is-red t3" />
          <span className="radar-target is-red t4" />
          <div className="radar-orbit-track">
            <span className="radar-moving-target" />
          </div>
        </div>
      </div>

      {/* ===================================================================
          LEFT SIDE: Full-Height Axum Hawult Architectural Line Art
          =================================================================== */}
      <div className="hero-heritage-left">
        <svg
          className="hero-axum-svg"
          viewBox="0 0 340 660"
          fill="none"
          preserveAspectRatio="xMinYMid meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Secondary recessed Aksumite stele on far left */}
          <g className="heritage-stroke-secondary">
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M36 604 L46 218 A 20 24 0 0 1 86 218 L96 604 Z"
            />
            <path
              pathLength="100"
              className="sketch-line d3"
              d="M24 604 H108 M18 620 H114 M43 278 H89 M42 342 H90 M40 408 H92 M39 476 H93"
            />
            <circle cx="66" cy="212" r="6" pathLength="100" className="sketch-line d4" />
          </g>

          {/* Primary Great Axum Stele (Hawult) spanning full viewport height */}
          <g className="heritage-stroke-primary">
            <path
              pathLength="100"
              className="sketch-line d1"
              d="M142 608 L160 66 A 36 42 0 0 1 232 66 L250 608 Z"
            />
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M153 602 L169 75 M239 602 L223 75"
            />
            <circle cx="196" cy="58" r="11.5" pathLength="100" className="sketch-line d3" />
            <circle cx="196" cy="58" r="5.5" pathLength="100" className="sketch-line d4" />

            {/* Aksumite stepped offering plinth (meqdem) */}
            <path
              pathLength="100"
              className="sketch-line d2"
              d="M124 608 H268 V626 H124 Z M106 626 H286 V646 H106 Z"
            />

            {/* False Aksumite doorway portal at base */}
            <path
              pathLength="100"
              className="sketch-line d3"
              d="M170 608 V534 H222 V608 M178 608 V542 H214 V608 M196 542 V608"
            />

            {/* Stacked architectural stories */}
            {[480, 420, 360, 300, 240, 180, 122].map((y, idx) => {
              const halfSpan = 48 - idx * 2.5;
              const leftX = 196 - halfSpan;
              const rightX = 196 + halfSpan;
              return (
                <g key={y}>
                  <path
                    pathLength="100"
                    className={`sketch-line d${(idx % 3) + 2}`}
                    d={`M ${leftX - 5} ${y} H ${rightX + 5} M ${leftX - 5} ${y + 7} H ${rightX + 5}`}
                  />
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
                  {idx < 6 && (
                    <path
                      pathLength="100"
                      className="sketch-line d3"
                      d={`M ${196 - halfSpan * 0.58} ${y - 35} h 14 v 25 h -14 z M ${
                        196 + halfSpan * 0.58 - 14
                      } ${y - 35} h 14 v 25 h -14 z`}
                    />
                  )}
                </g>
              );
            })}

            <path
              pathLength="100"
              className="sketch-line d4"
              d="M22 646 H318 M68 646 l10 -10 l10 10 l10 -10 l10 10 M238 646 l10 -10 l10 10 l10 -10 l10 10"
            />
          </g>
        </svg>
      </div>

      {/* ===================================================================
          RIGHT SIDE: Full-Height Lalibela Bete Giyorgis Architectural Line Art
          =================================================================== */}
      <div className="hero-heritage-right">
        <svg
          className="hero-lalibela-svg"
          viewBox="0 0 430 660"
          fill="none"
          preserveAspectRatio="xMaxYMid meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Full-height Lalibela rock-cut canyon strata & architectural elevation lines */}
          <g className="heritage-stroke-secondary">
            <path
              pathLength="100"
              className="sketch-line d3"
              d="M72 32 H396 M112 64 H396 M148 96 H396 M378 32 V628 M346 64 V185 M346 495 V628 M68 588 H396 M40 628 H396"
            />
            <path
              pathLength="100"
              className="sketch-line d4"
              d="M205 24 V145 M205 515 V636 M172 628 l10 -10 l10 10 l10 -10 l10 10"
            />
            <path pathLength="100" className="sketch-line d2" d={lalibela.trenchOutline} />
          </g>

          {/* Monolithic cruciform church of Bete Giyorgis centered vertically */}
          <g className="heritage-stroke-primary">
            <path pathLength="100" className="sketch-line d2" d={lalibela.plinths} />
            <path pathLength="100" className="sketch-line d1" d={lalibela.verticalEdges} />
            <path pathLength="100" className="sketch-line d2" d={lalibela.baseEdges} />
            <path pathLength="100" className="sketch-line d3" d={lalibela.windows} />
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
