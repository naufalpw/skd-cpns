import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outDir = path.join(repoRoot, 'storage', 'assets', 'figural');

fs.mkdirSync(outDir, { recursive: true });

// ============================================================================
// Shared Geometry & SVG Helpers (Pure geometric SVG: zero <script>, zero ext)
// ============================================================================

const LABELS = ['A', 'B', 'C', 'D', 'E'];

function polar(cx, cy, r, degFromTopCW) {
  const rad = ((degFromTopCW - 90) * Math.PI) / 180;
  return [+(cx + r * Math.cos(rad)).toFixed(2), +(cy + r * Math.sin(rad)).toFixed(2)];
}

function regularPolygonPoints(cx, cy, r, sides, startDegFromTop = 0) {
  const pts = [];
  for (let i = 0; i < sides; i += 1) {
    const [x, y] = polar(cx, cy, r, startDegFromTop + (i * 360) / sides);
    pts.push(`${x},${y}`);
  }
  return pts.join(' ');
}

function wedgePath(cx, cy, r, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const delta = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = delta > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function assertUniqueAndCorrect(puzzleId, expectedState, options, answerIndex) {
  assert.equal(options.length, 5, `${puzzleId}: must have 5 options`);
  assert.ok(answerIndex >= 0 && answerIndex < 5, `${puzzleId}: invalid answerIndex`);
  const canonical = (s) => JSON.stringify(s);
  assert.equal(
    canonical(options[answerIndex]),
    canonical(expectedState),
    `${puzzleId}: option ${LABELS[answerIndex]} does not match computed expectedState`,
  );
  const seen = new Set(options.map(canonical));
  assert.equal(seen.size, 5, `${puzzleId}: duplicate options detected!`);
}

function wrapMatrixSvg({ title, ariaLabel, defs = '', gridStates, options, renderCell }) {
  // Exact layout matching figural-matriks-3x3-03-opsi.svg (660 x 590)
  const cellCoords = [
    [0, 0],
    [127, 0],
    [254, 0],
    [0, 120],
    [127, 120],
    [254, 120],
    [0, 240],
    [127, 240],
  ];

  const matrixCells = gridStates
    .map(
      (state, idx) => `    <g transform="translate(${cellCoords[idx][0]}, ${cellCoords[idx][1]})">
      <rect width="106" height="106" rx="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>
${renderCell(state, 106)}
    </g>`,
    )
    .join('\n');

  const optX = [28, 152, 276, 400, 524];
  const optionCells = options
    .map(
      (state, idx) => `  <g transform="translate(${optX[idx]}, 448)">
    <rect width="106" height="106" rx="8" fill="#ffffff" stroke="#475569" stroke-width="2"/>
${renderCell(state, 106)}
    <text x="53" y="128" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" fill="#0f172a">${LABELS[idx]}</text>
  </g>`,
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 590" width="660" height="590" role="img" aria-label="${ariaLabel}">
${defs ? `  <defs>\n${defs}\n  </defs>\n` : ''}  <rect width="660" height="590" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="28" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#1e293b">${title}</text>

  <g transform="translate(150, 44)">
${matrixCells}
    <g transform="translate(254, 240)">
      <rect width="106" height="106" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="8 5"/>
      <text x="53" y="68" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="800" fill="#2563eb">?</text>
    </g>
  </g>

  <line x1="28" y1="412" x2="632" y2="412" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="434" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#475569">PILIHAN GAMBAR (A – E)</text>

${optionCells}
</svg>
`;
}

function wrapAnalogiSvg({ title, ariaLabel, defs = '', states, options, renderCell }) {
  // 4 boxes in top row: G1 -> G2 :: G3 -> ?
  // x positions: 28, 178, 376, 526 (each 106x106)
  // 28+106=134 ..arrow.. 178+106=284 ..::.. 376+106=482 ..arrow.. 526+106=632 (28 margin both sides!)
  const boxX = [28, 178, 376];
  const boxLabels = ['Gambar 1', 'Gambar 2', 'Gambar 3'];
  const topBoxes = states
    .map(
      (state, idx) => `  <g transform="translate(${boxX[idx]}, 50)">
    <rect width="106" height="106" rx="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>
${renderCell(state, 106)}
    <text x="53" y="124" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#475569">${boxLabels[idx]}</text>
  </g>`,
    )
    .join('\n');

  const optX = [28, 152, 276, 400, 524];
  const optionCells = options
    .map(
      (state, idx) => `  <g transform="translate(${optX[idx]}, 230)">
    <rect width="106" height="106" rx="8" fill="#ffffff" stroke="#475569" stroke-width="2"/>
${renderCell(state, 106)}
    <text x="53" y="128" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" fill="#0f172a">${LABELS[idx]}</text>
  </g>`,
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 374" width="660" height="374" role="img" aria-label="${ariaLabel}">
${defs ? `  <defs>\n${defs}\n  </defs>\n` : ''}  <rect width="660" height="374" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="28" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#1e293b">${title}</text>

${topBoxes}
  <!-- Arrow 1 -> 2 -->
  <path d="M144 103 H168 M161 96 L168 103 L161 110" fill="none" stroke="#475569" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Analogy colon :: -->
  <circle cx="322" cy="94" r="3.8" fill="#475569"/><circle cx="322" cy="112" r="3.8" fill="#475569"/>
  <circle cx="338" cy="94" r="3.8" fill="#475569"/><circle cx="338" cy="112" r="3.8" fill="#475569"/>
  <!-- Arrow 3 -> 4 -->
  <path d="M492 103 H516 M509 96 L516 103 L509 110" fill="none" stroke="#475569" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Question box 4 -->
  <g transform="translate(526, 50)">
    <rect width="106" height="106" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="8 5"/>
    <text x="53" y="68" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="800" fill="#2563eb">?</text>
    <text x="53" y="124" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#1d4ed8">Gambar 4</text>
  </g>

  <line x1="28" y1="194" x2="632" y2="194" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="216" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#475569">PILIHAN GAMBAR (A – E)</text>

${optionCells}
</svg>
`;
}

function wrapSerialSvg({ title, ariaLabel, defs = '', states, options, renderCell }) {
  // 5 boxes in top row: Pola 1 -> Pola 2 -> Pola 3 -> Pola 4 -> Pola 5 (?)
  // x positions: 24, 151, 278, 405, 532 (each 104x104, arrow gap 23)
  // 24+104=128 -> 151 (+23), 532+104=636 (24 right margin)
  const boxX = [24, 151, 278, 405];
  const topBoxes = states
    .map(
      (state, idx) => `  <g transform="translate(${boxX[idx]}, 50)">
    <rect width="104" height="104" rx="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>
    <g transform="scale(${(104 / 106).toFixed(5)})">
${renderCell(state, 106)}
    </g>
    <text x="52" y="122" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#475569">Pola ${idx + 1}</text>
  </g>`,
    )
    .join('\n');

  const arrowX = [139.5, 266.5, 393.5, 520.5];
  const arrows = arrowX
    .map(
      (cx) =>
        `  <path d="M${cx - 6} 102 H${cx + 6} M${cx + 1} 97 L${cx + 6} 102 L${cx + 1} 107" fill="none" stroke="#64748b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join('\n');

  const optX = [28, 152, 276, 400, 524];
  const optionCells = options
    .map(
      (state, idx) => `  <g transform="translate(${optX[idx]}, 230)">
    <rect width="106" height="106" rx="8" fill="#ffffff" stroke="#475569" stroke-width="2"/>
${renderCell(state, 106)}
    <text x="53" y="128" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" fill="#0f172a">${LABELS[idx]}</text>
  </g>`,
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 374" width="660" height="374" role="img" aria-label="${ariaLabel}">
${defs ? `  <defs>\n${defs}\n  </defs>\n` : ''}  <rect width="660" height="374" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="28" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#1e293b">${title}</text>

${topBoxes}
${arrows}
  <g transform="translate(532, 50)">
    <rect width="104" height="104" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="8 5"/>
    <text x="52" y="67" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="#2563eb">?</text>
    <text x="52" y="122" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#1d4ed8">Pola 5</text>
  </g>

  <line x1="28" y1="194" x2="632" y2="194" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="330" y="216" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#475569">PILIHAN GAMBAR (A – E)</text>

${optionCells}
</svg>
`;
}

// ============================================================================
// 15 PUZZLE DEFINITIONS (8 Matriks 3x3 + 4 Analogi + 3 Serial)
// ============================================================================

const manifest = [];

function writePuzzle(filename, svg, answerIndex, summary) {
  assert.ok(!/<script/i.test(svg), `${filename}: forbidden <script> tag`);
  assert.ok(!/\son[a-z]+\s*=/i.test(svg), `${filename}: forbidden inline event handler`);
  const fullPath = path.join(outDir, filename);
  fs.writeFileSync(fullPath, svg, 'utf8');
  manifest.push({ filename, answer: LABELS[answerIndex], summary });
}

// ----------------------------------------------------------------------------
// 1. figural-matriks-3x3-05.svg (GF-FIG-01, Answer: A)
// Latin square shape (circle, square, triangle) x fill (solid, hollow, striped)
// + corner orange dot rotating 90 deg CW per column & per row
// ----------------------------------------------------------------------------
{
  const stripeDef = `    <pattern id="diagStripe05" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#dbeafe"/>
      <line x1="0" y1="0" x2="0" y2="8" stroke="#1d4ed8" stroke-width="3.5"/>
    </pattern>`;

  const cornerPos = [
    [16, 16], // 0: Kiri-Atas
    [90, 16], // 1: Kanan-Atas
    [90, 90], // 2: Kanan-Bawah
    [16, 90], // 3: Kiri-Bawah
  ];

  const renderCell = ({ shape, fill, corner }) => {
    const fillAttr =
      fill === 'solid' ? '#1d4ed8' : fill === 'striped' ? 'url(#diagStripe05)' : '#ffffff';
    let shapeSvg = '';
    if (shape === 'circle') {
      shapeSvg = `      <circle cx="53" cy="53" r="24" fill="${fillAttr}" stroke="#1e3a8a" stroke-width="3"/>`;
    } else if (shape === 'square') {
      shapeSvg = `      <rect x="30" y="30" width="46" height="46" rx="3" fill="${fillAttr}" stroke="#1e3a8a" stroke-width="3"/>`;
    } else {
      shapeSvg = `      <polygon points="53,27 79,76 27,76" fill="${fillAttr}" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>`;
    }
    const [dx, dy] = cornerPos[corner];
    return `${shapeSvg}\n      <circle cx="${dx}" cy="${dy}" r="6.5" fill="#ea580c" stroke="#ffffff" stroke-width="1.5"/>`;
  };

  const shapes = ['circle', 'square', 'triangle'];
  const fills = ['solid', 'hollow', 'striped'];
  const cellOf = (r, c) => ({
    shape: shapes[(r + c) % 3],
    fill: fills[(c - r + 3) % 3],
    corner: (r + c) % 4,
  });

  const gridStates = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if (r === 2 && c === 2) continue;
      gridStates.push(cellOf(r, c));
    }
  }
  const expected = cellOf(2, 2); // square, solid, corner 0 (Kiri-Atas)
  const options = [
    expected, // A (CORRECT)
    { shape: 'square', fill: 'striped', corner: 0 }, // B
    { shape: 'square', fill: 'solid', corner: 1 }, // C
    { shape: 'circle', fill: 'solid', corner: 0 }, // D
    { shape: 'square', fill: 'hollow', corner: 2 }, // E
  ];
  assertUniqueAndCorrect('matriks-05', expected, options, 0);

  writePuzzle(
    'figural-matriks-3x3-05.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 pola bentuk lingkaran persegi segitiga, isi penuh polos arsir, dan titik jingga berputar searah jarum jam',
      defs: stripeDef,
      gridStates,
      options,
      renderCell,
    }),
    0,
    'Matriks 05: Persegi biru penuh, titik jingga kiri-atas',
  );
}

// ----------------------------------------------------------------------------
// 2. figural-matriks-3x3-06.svg (GF-FIG-02, Answer: B)
// Line Superposition XOR: Col3 = Col1 XOR Col2 across 8 canonical segments
// ----------------------------------------------------------------------------
{
  const SEGMENTS = {
    T: [22, 22, 84, 22],
    R: [84, 22, 84, 84],
    B: [22, 84, 84, 84],
    L: [22, 22, 22, 84],
    H: [22, 53, 84, 53],
    V: [53, 22, 53, 84],
    D1: [22, 22, 84, 84],
    D2: [84, 22, 22, 84],
  };
  const ALL_KEYS = ['T', 'R', 'B', 'L', 'H', 'V', 'D1', 'D2'];
  const norm = (arr) => ALL_KEYS.filter((k) => arr.includes(k));
  const xorSeg = (a, b) => ALL_KEYS.filter((k) => a.includes(k) !== b.includes(k));

  const renderCell = (segKeys) => {
    const dots = [];
    for (const y of [22, 53, 84]) {
      for (const x of [22, 53, 84]) {
        dots.push(`      <circle cx="${x}" cy="${y}" r="2.2" fill="#cbd5e1"/>`);
      }
    }
    const lines = segKeys.map((k) => {
      const [x1, y1, x2, y2] = SEGMENTS[k];
      return `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>`;
    });
    const vertices = [
      [22, 22],
      [84, 22],
      [22, 84],
      [84, 84],
      [53, 53],
    ].map(([x, y]) => `      <circle cx="${x}" cy="${y}" r="3.2" fill="#0f172a"/>`);
    return [...dots, ...lines, ...vertices].join('\n');
  };

  const r1c1 = norm(['T', 'L', 'H', 'D1']);
  const r1c2 = norm(['T', 'R', 'H', 'V']);
  const r1c3 = xorSeg(r1c1, r1c2); // L, R, V, D1

  const r2c1 = norm(['B', 'R', 'V', 'D2']);
  const r2c2 = norm(['T', 'B', 'V', 'D1']);
  const r2c3 = xorSeg(r2c1, r2c2); // T, R, D1, D2

  const r3c1 = norm(['T', 'L', 'B', 'D2']);
  const r3c2 = norm(['L', 'B', 'H', 'D1']);
  const expected = xorSeg(r3c1, r3c2); // T, H, D1, D2

  const gridStates = [r1c1, r1c2, r1c3, r2c1, r2c2, r2c3, r3c1, r3c2];
  const options = [
    norm(['T', 'L', 'B', 'H', 'D1', 'D2']), // A: Union (OR)
    expected, // B (CORRECT): T, H, D1, D2
    norm(['L', 'B']), // C: Intersection (AND)
    norm(['T', 'V', 'D1', 'D2']), // D: V instead of H
    norm(['B', 'H', 'D1', 'D2']), // E: B instead of T
  ];
  assertUniqueAndCorrect('matriks-06', expected, options, 1);

  writePuzzle(
    'figural-matriks-3x3-06.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel: 'Matriks 3x3 superposisi garis XOR kolom 1 dan kolom 2 menghasilkan kolom 3',
      gridStates,
      options,
      renderCell,
    }),
    1,
    'Matriks 06: Superposisi XOR -> garis atas, mendatar tengah, dan dua diagonal',
  );
}

// ----------------------------------------------------------------------------
// 3. figural-matriks-3x3-07.svg (GF-FIG-03, Answer: C)
// Visual Arithmetic: Blue triangles (Col1 + Col2 = Col3), Orange circles (Col1 - Col2 = Col3)
// ----------------------------------------------------------------------------
{
  const renderCell = ({ blueTri, orangeDot }) => {
    const items = [];
    // Top row: blue triangles centered around x=53, y=34
    const triSpacing = 18;
    const triStartX = 53 - ((blueTri - 1) * triSpacing) / 2;
    for (let i = 0; i < blueTri; i += 1) {
      const cx = +(triStartX + i * triSpacing).toFixed(1);
      items.push(
        `      <polygon points="${cx},24 ${(cx + 7).toFixed(1)},40 ${(cx - 7).toFixed(1)},40" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.3" stroke-linejoin="round"/>`,
      );
    }
    // Faint horizontal separator inside cell
    items.push(
      `      <line x1="16" y1="54" x2="90" y2="54" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="3 3"/>`,
    );
    // Bottom row: orange circles centered around x=53, y=75
    const dotSpacing = 18;
    const dotStartX = 53 - ((orangeDot - 1) * dotSpacing) / 2;
    for (let i = 0; i < orangeDot; i += 1) {
      const cx = +(dotStartX + i * dotSpacing).toFixed(1);
      items.push(
        `      <circle cx="${cx}" cy="75" r="6.5" fill="#ea580c" stroke="#9a3412" stroke-width="1.3"/>`,
      );
    }
    return items.join('\n');
  };

  const rows = [
    [
      { blueTri: 1, orangeDot: 5 },
      { blueTri: 2, orangeDot: 1 },
    ],
    [
      { blueTri: 2, orangeDot: 4 },
      { blueTri: 3, orangeDot: 2 },
    ],
    [
      { blueTri: 1, orangeDot: 5 },
      { blueTri: 3, orangeDot: 2 },
    ],
  ];
  const calcCol3 = ([a, b]) => ({
    blueTri: a.blueTri + b.blueTri,
    orangeDot: a.orangeDot - b.orangeDot,
  });

  const gridStates = [
    rows[0][0],
    rows[0][1],
    calcCol3(rows[0]),
    rows[1][0],
    rows[1][1],
    calcCol3(rows[1]),
    rows[2][0],
    rows[2][1],
  ];
  const expected = calcCol3(rows[2]); // 4 blueTri, 3 orangeDot
  const options = [
    { blueTri: 4, orangeDot: 2 }, // A
    { blueTri: 3, orangeDot: 3 }, // B
    expected, // C (CORRECT)
    { blueTri: 5, orangeDot: 3 }, // D
    { blueTri: 4, orangeDot: 4 }, // E
  ];
  assertUniqueAndCorrect('matriks-07', expected, options, 2);

  writePuzzle(
    'figural-matriks-3x3-07.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 penjumlahan segitiga biru dan pengurangan lingkaran jingga dari kolom 1 dan 2 ke kolom 3',
      gridStates,
      options,
      renderCell,
    }),
    2,
    'Matriks 07: 4 segitiga biru dan 3 lingkaran jingga',
  );
}

// ----------------------------------------------------------------------------
// 4. figural-matriks-3x3-08.svg (GF-FIG-04, Answer: D)
// Dual Counter-Rotation: Blue 45° sector (+1 per col, +2 per row)
// + Outer red dot at cardinal N/E/S/W (-1 CCW per col & per row)
// ----------------------------------------------------------------------------
{
  const renderCell = ({ sector, dot }) => {
    const cx = 53;
    const cy = 53;
    const r = 30;
    const startDeg = sector * 45;
    const endDeg = startDeg + 45;
    const spokes = [0, 45, 90, 135].map((deg) => {
      const [x1, y1] = polar(cx, cy, r, deg);
      const [x2, y2] = polar(cx, cy, r, deg + 180);
      return `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#64748b" stroke-width="1.2"/>`;
    });
    const [dx, dy] = polar(cx, cy, 42, dot * 90);
    return [
      `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>`,
      `      <path d="${wedgePath(cx, cy, r, startDeg, endDeg)}" fill="#2563eb"/>`,
      ...spokes,
      `      <circle cx="${cx}" cy="${cy}" r="3" fill="#0f172a"/>`,
      `      <circle cx="${dx}" cy="${dy}" r="6.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.5"/>`,
    ].join('\n');
  };

  const cellOf = (r, c) => ({
    sector: (2 * r + c) % 8,
    dot: (4 - ((r + c) % 4)) % 4,
  });

  const gridStates = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if (r === 2 && c === 2) continue;
      gridStates.push(cellOf(r, c));
    }
  }
  const expected = cellOf(2, 2); // sector 6 (270-315: 09.00-10.30), dot 0 (Atas)
  const options = [
    { sector: 6, dot: 2 }, // A: dot Bawah
    { sector: 7, dot: 0 }, // B: sector 10.30-12.00
    { sector: 6, dot: 3 }, // C: dot Kiri
    expected, // D (CORRECT)
    { sector: 5, dot: 0 }, // E: sector 07.30-09.00
  ];
  assertUniqueAndCorrect('matriks-08', expected, options, 3);

  writePuzzle(
    'figural-matriks-3x3-08.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 rotasi sektor biru 45 derajat searah jarum jam dan titik merah 90 derajat berlawanan jarum jam',
      gridStates,
      options,
      renderCell,
    }),
    3,
    'Matriks 08: Sektor 09.00-10.30 dan titik merah di Atas',
  );
}

// ----------------------------------------------------------------------------
// 5. figural-matriks-3x3-09.svg (GF-FIG-05, Answer: E)
// Outer Shape (Latin square: circle, square, hexagon)
// + Border Style per Row (R1 single, R2 dashed, R3 double)
// + Inner Symbol (Latin square: plus, triangle, diamond)
// ----------------------------------------------------------------------------
{
  const drawOuter = (shape, r, strokeDash, strokeWidth) => {
    const dash = strokeDash ? ` stroke-dasharray="${strokeDash}"` : '';
    if (shape === 'circle') {
      return `      <circle cx="53" cy="53" r="${r}" fill="none" stroke="#1e3a8a" stroke-width="${strokeWidth}"${dash}/>`;
    }
    if (shape === 'square') {
      const s = r * 1.82;
      const o = +(53 - s / 2).toFixed(2);
      return `      <rect x="${o}" y="${o}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" rx="3" fill="none" stroke="#1e3a8a" stroke-width="${strokeWidth}"${dash}/>`;
    }
    return `      <polygon points="${regularPolygonPoints(53, 53, r + 2, 6, 30)}" fill="none" stroke="#1e3a8a" stroke-width="${strokeWidth}" stroke-linejoin="round"${dash}/>`;
  };

  const renderCell = ({ outer, border, inner }) => {
    const parts = [];
    if (border === 'single') {
      parts.push(drawOuter(outer, 36, '', 3));
    } else if (border === 'dashed') {
      parts.push(drawOuter(outer, 36, '7 4', 3));
    } else {
      parts.push(drawOuter(outer, 38, '', 2.4));
      parts.push(drawOuter(outer, 31, '', 2.4));
    }

    if (inner === 'plus') {
      parts.push(
        `      <path d="M53 39 V67 M39 53 H67" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>`,
      );
    } else if (inner === 'triangle') {
      parts.push(
        `      <polygon points="53,38 67,64 39,64" fill="#16a34a" stroke="#14532d" stroke-width="1.8" stroke-linejoin="round"/>`,
      );
    } else {
      parts.push(
        `      <polygon points="53,37 67,53 53,69 39,53" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.8" stroke-linejoin="round"/>`,
      );
    }
    return parts.join('\n');
  };

  const outers = ['circle', 'square', 'hexagon'];
  const borders = ['single', 'dashed', 'double'];
  const inners = ['plus', 'triangle', 'diamond'];
  const cellOf = (r, c) => ({
    outer: outers[(r + c) % 3],
    border: borders[r],
    inner: inners[(c - r + 3) % 3],
  });

  const gridStates = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if (r === 2 && c === 2) continue;
      gridStates.push(cellOf(r, c));
    }
  }
  const expected = cellOf(2, 2); // square, double, plus
  const options = [
    { outer: 'square', border: 'single', inner: 'plus' }, // A
    { outer: 'circle', border: 'double', inner: 'plus' }, // B
    { outer: 'square', border: 'double', inner: 'diamond' }, // C
    { outer: 'square', border: 'dashed', inner: 'plus' }, // D
    expected, // E (CORRECT)
  ];
  assertUniqueAndCorrect('matriks-09', expected, options, 4);

  writePuzzle(
    'figural-matriks-3x3-09.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 kombinasi bentuk luar lingkaran persegi segienam, gaya garis tepi tunggal putus ganda, dan simbol tengah',
      gridStates,
      options,
      renderCell,
    }),
    4,
    'Matriks 09: Persegi bergaris ganda dengan tanda plus di tengah',
  );
}

// ----------------------------------------------------------------------------
// 6. figural-matriks-3x3-10.svg (GF-FIG-06, Answer: A)
// 3x3 Mini-Grid Translation: Blue square (R, C), Orange dot ((C+1)%3, (R+1)%3)
// ----------------------------------------------------------------------------
{
  const renderCell = ({ blue, orange }) => {
    const start = 14;
    const step = 26;
    const parts = [];
    // Draw 3x3 subgrid
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        parts.push(
          `      <rect x="${start + c * step}" y="${start + r * step}" width="${step}" height="${step}" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>`,
        );
      }
    }
    // Blue filled square
    parts.push(
      `      <rect x="${start + blue[1] * step + 3}" y="${start + blue[0] * step + 3}" width="${step - 6}" height="${step - 6}" rx="3" fill="#2563eb"/>`,
    );
    // Orange dot
    parts.push(
      `      <circle cx="${start + orange[1] * step + step / 2}" cy="${start + orange[0] * step + step / 2}" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="1.5"/>`,
    );
    return parts.join('\n');
  };

  const cellOf = (r, c) => ({
    blue: [r, c],
    orange: [(c + 1) % 3, (r + 1) % 3],
  });

  const gridStates = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const st = cellOf(r, c);
      assert.notDeepEqual(st.blue, st.orange, 'matriks-10: markers overlapped');
      if (r === 2 && c === 2) continue;
      gridStates.push(st);
    }
  }
  const expected = cellOf(2, 2); // blue [2,2], orange [0,0]
  const options = [
    expected, // A (CORRECT)
    { blue: [2, 2], orange: [1, 0] }, // B
    { blue: [0, 2], orange: [0, 0] }, // C
    { blue: [2, 2], orange: [0, 2] }, // D
    { blue: [2, 0], orange: [0, 0] }, // E
  ];
  assertUniqueAndCorrect('matriks-10', expected, options, 0);

  writePuzzle(
    'figural-matriks-3x3-10.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 pergeseran kotak biru dan lingkaran oranye di dalam kisi 3x3',
      gridStates,
      options,
      renderCell,
    }),
    0,
    'Matriks 10: Kotak biru di kanan-bawah (3,3) dan lingkaran oranye di kiri-atas (1,1)',
  );
}

// ----------------------------------------------------------------------------
// 7. figural-matriks-3x3-11.svg (GF-FIG-07, Answer: B)
// Reflection + Color Inversion on Asymmetric Flag Glyph:
// C1 -> C2: Horizontal Mirror (flipH toggled)
// C2 -> C3: Vertical Mirror (flipV toggled) + Fill Inversion (solid <-> hollow)
// ----------------------------------------------------------------------------
{
  const renderCell = ({ flipH, flipV, hollow }) => {
    const sx = flipH ? -1 : 1;
    const sy = flipV ? -1 : 1;
    const fillFlag = hollow ? '#ffffff' : '#1d4ed8';
    const fillDot = hollow ? '#ffffff' : '#ea580c';
    return `      <g transform="translate(53, 53) scale(${sx}, ${sy}) translate(-53, -53)">
        <line x1="34" y1="22" x2="34" y2="84" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
        <polygon points="36,24 78,38 36,52" fill="${fillFlag}" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="62" cy="72" r="9" fill="${fillDot}" stroke="#ea580c" stroke-width="3"/>
      </g>`;
  };

  const makeRow = (c1) => {
    const c2 = { flipH: !c1.flipH, flipV: c1.flipV, hollow: c1.hollow };
    const c3 = { flipH: c2.flipH, flipV: !c2.flipV, hollow: !c2.hollow };
    return [c1, c2, c3];
  };

  const r1 = makeRow({ flipH: false, flipV: false, hollow: false });
  const r2 = makeRow({ flipH: true, flipV: true, hollow: true });
  const r3 = makeRow({ flipH: false, flipV: true, hollow: false });

  const gridStates = [r1[0], r1[1], r1[2], r2[0], r2[1], r2[2], r3[0], r3[1]];
  const expected = r3[2]; // flipH: true (kiri), flipV: false (atas), hollow: true (putih)
  const options = [
    { flipH: true, flipV: false, hollow: false }, // A: lupa inversi warna
    expected, // B (CORRECT): kiri-atas, putih bergaris tepi
    { flipH: false, flipV: false, hollow: true }, // C: kanan-atas, putih
    { flipH: true, flipV: true, hollow: true }, // D: kiri-bawah, putih
    { flipH: false, flipV: true, hollow: true }, // E: kanan-bawah, putih
  ];
  assertUniqueAndCorrect('matriks-11', expected, options, 1);

  writePuzzle(
    'figural-matriks-3x3-11.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 pencerminan horizontal dari kolom 1 ke 2 dan pencerminan vertikal disertai inversi warna ke kolom 3',
      gridStates,
      options,
      renderCell,
    }),
    1,
    'Matriks 11: Bendera menghadap kiri di atas dengan isi putih (hollow)',
  );
}

// ----------------------------------------------------------------------------
// 8. figural-matriks-3x3-12.svg (GF-FIG-08, Answer: C)
// Quadrant Union (Col3 = Col1 OR Col2) + Center Badge Latin Square
// ----------------------------------------------------------------------------
{
  const Q_ORDER = ['TR', 'BR', 'BL', 'TL'];
  const Q_DEGS = { TR: [0, 90], BR: [90, 180], BL: [180, 270], TL: [270, 360] };
  const normQ = (arr) => Q_ORDER.filter((q) => arr.includes(q));
  const orQ = (a, b) => Q_ORDER.filter((q) => a.includes(q) || b.includes(q));

  const renderCell = ({ quads, badge }) => {
    const cx = 53;
    const cy = 53;
    const r = 36;
    const parts = [
      `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>`,
    ];
    for (const q of quads) {
      const [s, e] = Q_DEGS[q];
      parts.push(`      <path d="${wedgePath(cx, cy, r, s, e)}" fill="#2563eb"/>`);
    }
    parts.push(
      `      <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#0f172a" stroke-width="1.8"/>`,
      `      <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="#0f172a" stroke-width="1.8"/>`,
      `      <circle cx="${cx}" cy="${cy}" r="14" fill="#ffffff" stroke="#334155" stroke-width="1.8"/>`,
    );
    if (badge === 'circle') {
      parts.push(`      <circle cx="${cx}" cy="${cy}" r="6.5" fill="#ea580c"/>`);
    } else if (badge === 'square') {
      parts.push(
        `      <rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" rx="1.5" fill="#16a34a"/>`,
      );
    } else {
      parts.push(
        `      <polygon points="${cx},${cy - 7} ${cx + 7.5},${cy + 6} ${cx - 7.5},${cy + 6}" fill="#0f172a"/>`,
      );
    }
    return parts.join('\n');
  };

  const badges = ['circle', 'square', 'triangle'];
  const r1 = [
    { quads: normQ(['TL']), badge: badges[0] },
    { quads: normQ(['TR', 'BR']), badge: badges[1] },
  ];
  const r2 = [
    { quads: normQ(['BR', 'BL']), badge: badges[1] },
    { quads: normQ(['TL']), badge: badges[2] },
  ];
  const r3 = [
    { quads: normQ(['TR']), badge: badges[2] },
    { quads: normQ(['BL']), badge: badges[0] },
  ];
  const col3 = (row, rIdx) => ({
    quads: orQ(row[0].quads, row[1].quads),
    badge: badges[(rIdx + 2) % 3],
  });

  const gridStates = [r1[0], r1[1], col3(r1, 0), r2[0], r2[1], col3(r2, 1), r3[0], r3[1]];
  const expected = col3(r3, 2); // quads: ['TR', 'BL'], badge: 'square'
  const options = [
    { quads: normQ(['TL', 'BR']), badge: 'square' }, // A: diagonal terbalik
    { quads: normQ(['TR', 'BL']), badge: 'circle' }, // B: pusat salah
    expected, // C (CORRECT)
    { quads: normQ(['TR', 'BR', 'BL']), badge: 'square' }, // D: kelebihan 1 kuadran
    { quads: normQ(['TR', 'BL']), badge: 'triangle' }, // E: pusat salah
  ];
  assertUniqueAndCorrect('matriks-12', expected, options, 2);

  writePuzzle(
    'figural-matriks-3x3-12.svg',
    wrapMatrixSvg({
      title: 'Penalaran Matriks 3×3 — Pilih satu gambar (A–E) untuk melengkapi kotak (?)',
      ariaLabel:
        'Matriks 3x3 penggabungan kuadran lingkaran biru dan pola Latin square simbol pusat',
      gridStates,
      options,
      renderCell,
    }),
    2,
    'Matriks 12: Kuadran Kanan-Atas dan Kiri-Bawah biru dengan persegi hijau di pusat',
  );
}

// ----------------------------------------------------------------------------
// 9. figural-analogi-09.svg (GF-FIG-09, Answer: D)
// Polygon +1 side, Fill toggle (solid <-> hollow), Corner dot moves 180° opposite
// ----------------------------------------------------------------------------
{
  const cornerPos = [
    [17, 17], // 0: Kiri-Atas
    [89, 17], // 1: Kanan-Atas
    [89, 89], // 2: Kanan-Bawah
    [17, 89], // 3: Kiri-Bawah
  ];

  const renderCell = ({ sides, solid, corner }) => {
    const fill = solid ? '#2563eb' : '#ffffff';
    const startDeg = sides === 4 ? 45 : 0;
    const r = sides === 4 ? 30 : 28;
    const pts = regularPolygonPoints(53, 53, r, sides, startDeg);
    const [dx, dy] = cornerPos[corner];
    return [
      `      <polygon points="${pts}" fill="${fill}" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>`,
      `      <circle cx="${dx}" cy="${dy}" r="7" fill="#ea580c" stroke="#ffffff" stroke-width="1.5"/>`,
    ].join('\n');
  };

  const transform = (s) => ({
    sides: s.sides + 1,
    solid: !s.solid,
    corner: (s.corner + 2) % 4,
  });

  const g1 = { sides: 3, solid: true, corner: 0 }; // Segitiga penuh, titik kiri-atas
  const g2 = transform(g1); // Persegi putih, titik kanan-bawah
  const g3 = { sides: 5, solid: false, corner: 1 }; // Segilima putih, titik kanan-atas
  const expected = transform(g3); // Segienam penuh, titik kiri-bawah

  const options = [
    { sides: 6, solid: false, corner: 3 }, // A: lupa inversi isi
    { sides: 6, solid: true, corner: 2 }, // B: titik kanan-bawah
    { sides: 5, solid: true, corner: 3 }, // C: tetap segilima
    expected, // D (CORRECT)
    { sides: 4, solid: true, corner: 3 }, // E: berkurang sisi
  ];
  assertUniqueAndCorrect('analogi-09', expected, options, 3);

  writePuzzle(
    'figural-analogi-09.svg',
    wrapAnalogiSvg({
      title: 'Analogi Gambar — Pilih gambar (A–E) yang tepat untuk Gambar 4 (?)',
      ariaLabel:
        'Analogi gambar penambahan satu sisi poligon, pembalikan isi warna, dan perpindahan titik sudut 180 derajat',
      states: [g1, g2, g3],
      options,
      renderCell,
    }),
    3,
    'Analogi 09: Segienam biru penuh dengan titik oranye di kiri-bawah',
  );
}

// ----------------------------------------------------------------------------
// 10. figural-analogi-10.svg (GF-FIG-10, Answer: E)
// Half-circle shaded rotates 90° CW + white arrow inside shaded rotates 90° CW
// + black dots inside white half increase by +1
// ----------------------------------------------------------------------------
{
  const renderCell = ({ halfDir, arrowDir, dots }) => {
    // halfDir: 0=Top (270..90), 1=Right (0..180), 2=Bottom (90..270), 3=Left (180..360)
    const cx = 53;
    const cy = 53;
    const r = 36;
    const startDeg = (halfDir * 90 + 270) % 360;
    const endDeg = (startDeg + 180) % 360;

    // Position of shaded centroid & white centroid
    const [scx, scy] = polar(cx, cy, 17, halfDir * 90);
    const [wcx, wcy] = polar(cx, cy, 18, (halfDir * 90 + 180) % 360);

    // Arrow centered at (scx, scy), rotated by arrowDir * 90 (0=Up, 1=Right, 2=Down, 3=Left)
    const arrowRot = arrowDir * 90;
    const arrowSvg = `      <g transform="translate(${scx}, ${scy}) rotate(${arrowRot})">
        <line x1="0" y1="8" x2="0" y2="-4" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="0,-10 -5.5,-2 5.5,-2" fill="#ffffff"/>
      </g>`;

    // Dots arranged perpendicular to split axis inside white half
    const isVertSplit = halfDir === 1 || halfDir === 3;
    const dotStep = 13;
    const dotParts = [];
    for (let i = 0; i < dots; i += 1) {
      const offset = (i - (dots - 1) / 2) * dotStep;
      const dx = +(isVertSplit ? wcx : wcx + offset).toFixed(2);
      const dy = +(isVertSplit ? wcy + offset : wcy).toFixed(2);
      dotParts.push(`      <circle cx="${dx}" cy="${dy}" r="4.3" fill="#0f172a"/>`);
    }

    const [lx1, ly1] = polar(cx, cy, r, startDeg);
    const [lx2, ly2] = polar(cx, cy, r, endDeg);

    return [
      `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>`,
      `      <path d="${wedgePath(cx, cy, r, startDeg, endDeg)}" fill="#2563eb"/>`,
      `      <line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" stroke="#0f172a" stroke-width="2"/>`,
      arrowSvg,
      ...dotParts,
    ].join('\n');
  };

  const transform = (s) => ({
    halfDir: (s.halfDir + 1) % 4,
    arrowDir: (s.arrowDir + 1) % 4,
    dots: s.dots + 1,
  });

  const g1 = { halfDir: 0, arrowDir: 1, dots: 2 }; // Atas biru, panah kanan, 2 titik
  const g2 = transform(g1); // Kanan biru, panah bawah, 3 titik
  const g3 = { halfDir: 2, arrowDir: 3, dots: 1 }; // Bawah biru, panah kiri, 1 titik
  const expected = transform(g3); // Kiri biru, panah atas, 2 titik

  const options = [
    { halfDir: 3, arrowDir: 0, dots: 1 }, // A: lupa +1 titik
    { halfDir: 1, arrowDir: 2, dots: 2 }, // B: rotasi CCW
    { halfDir: 3, arrowDir: 2, dots: 2 }, // C: panah ke bawah
    { halfDir: 0, arrowDir: 1, dots: 2 }, // D: rotasi 180°
    expected, // E (CORRECT)
  ];
  assertUniqueAndCorrect('analogi-10', expected, options, 4);

  writePuzzle(
    'figural-analogi-10.svg',
    wrapAnalogiSvg({
      title: 'Analogi Gambar — Pilih gambar (A–E) yang tepat untuk Gambar 4 (?)',
      ariaLabel:
        'Analogi gambar rotasi separuh lingkaran biru dan panah 90 derajat searah jarum jam serta penambahan 1 titik hitam',
      states: [g1, g2, g3],
      options,
      renderCell,
    }),
    4,
    'Analogi 10: Separuh kiri biru dengan panah ke atas dan 2 titik hitam di sisi kanan',
  );
}

// ----------------------------------------------------------------------------
// 11. figural-analogi-11.svg (GF-FIG-11, Answer: A)
// 180° Flip + Duplication (1 -> 2) + Color Inversion (solid <-> hollow)
// ----------------------------------------------------------------------------
{
  const renderGlyph = (kind, cx, cy, scale, rotDeg, solid) => {
    const fill = solid ? '#1d4ed8' : '#ffffff';
    if (kind === 'tri') {
      return `      <g transform="translate(${cx}, ${cy}) rotate(${rotDeg}) scale(${scale})">
        <polygon points="0,-24 22,18 -22,18" fill="${fill}" stroke="#1e3a8a" stroke-width="${(3 / scale).toFixed(2)}" stroke-linejoin="round"/>
      </g>`;
    }
    // Thick block arrow pointing Up at rot=0
    return `      <g transform="translate(${cx}, ${cy}) rotate(${rotDeg}) scale(${scale})">
      <polygon points="0,-24 20,-4 9,-4 9,22 -9,22 -9,-4 -20,-4" fill="${fill}" stroke="#1e3a8a" stroke-width="${(3 / scale).toFixed(2)}" stroke-linejoin="round"/>
    </g>`;
  };

  const renderCell = ({ kind, count, rot, solid, dotSide, dotCount }) => {
    // rot: 0=Up, 90=Right, 180=Down, 270=Left
    // dotSide: 'bottom'|'top'|'right'|'left'
    const parts = [];
    const horizontal = rot === 90 || rot === 270;
    if (count === 1) {
      const cx = dotSide === 'right' ? 43 : dotSide === 'left' ? 63 : 53;
      const cy = dotSide === 'bottom' ? 43 : dotSide === 'top' ? 63 : 53;
      parts.push(renderGlyph(kind, cx, cy, 1.0, rot, solid));
    } else if (!horizontal) {
      // Two side-by-side shapes (for up/down triangles)
      const cy = dotSide === 'bottom' ? 42 : 64;
      parts.push(renderGlyph(kind, 32, cy, 0.68, rot, solid));
      parts.push(renderGlyph(kind, 74, cy, 0.68, rot, solid));
    } else {
      // Two stacked shapes (for left/right arrows)
      const cx = dotSide === 'right' ? 42 : 64;
      parts.push(renderGlyph(kind, cx, 32, 0.68, rot, solid));
      parts.push(renderGlyph(kind, cx, 74, 0.68, rot, solid));
    }

    const dotCoords = [];
    if (dotSide === 'bottom') {
      if (dotCount === 1) dotCoords.push([53, 86]);
      else dotCoords.push([38, 86], [68, 86]);
    } else if (dotSide === 'top') {
      if (dotCount === 1) dotCoords.push([53, 20]);
      else dotCoords.push([38, 20], [68, 20]);
    } else if (dotSide === 'right') {
      if (dotCount === 1) dotCoords.push([86, 53]);
      else dotCoords.push([86, 38], [86, 68]);
    } else {
      if (dotCount === 1) dotCoords.push([20, 53]);
      else dotCoords.push([20, 38], [20, 68]);
    }
    for (const [dx, dy] of dotCoords) {
      parts.push(
        `      <circle cx="${dx}" cy="${dy}" r="6.5" fill="#ea580c" stroke="#9a3412" stroke-width="1.3"/>`,
      );
    }
    return parts.join('\n');
  };

  const oppositeSide = { bottom: 'top', top: 'bottom', right: 'left', left: 'right' };
  const transform = (s) => ({
    kind: s.kind,
    count: s.count * 2,
    rot: (s.rot + 180) % 360,
    solid: !s.solid,
    dotSide: oppositeSide[s.dotSide],
    dotCount: s.dotCount * 2,
  });

  const g1 = { kind: 'tri', count: 1, rot: 0, solid: true, dotSide: 'bottom', dotCount: 1 };
  const g2 = transform(g1);
  const g3 = { kind: 'arrow', count: 1, rot: 270, solid: false, dotSide: 'right', dotCount: 1 };
  const expected = transform(g3); // 2 arrows right (90), solid, dotSide left, 2 dots

  const options = [
    expected, // A (CORRECT)
    { kind: 'arrow', count: 2, rot: 90, solid: false, dotSide: 'left', dotCount: 2 }, // B: lupa inversi warna
    { kind: 'arrow', count: 2, rot: 270, solid: true, dotSide: 'left', dotCount: 2 }, // C: panah tidak berbalik
    { kind: 'arrow', count: 2, rot: 90, solid: true, dotSide: 'left', dotCount: 1 }, // D: titik tetap 1
    { kind: 'arrow', count: 1, rot: 90, solid: true, dotSide: 'right', dotCount: 2 }, // E: panah 1, titik di kanan
  ];
  assertUniqueAndCorrect('analogi-11', expected, options, 0);

  writePuzzle(
    'figural-analogi-11.svg',
    wrapAnalogiSvg({
      title: 'Analogi Gambar — Pilih gambar (A–E) yang tepat untuk Gambar 4 (?)',
      ariaLabel:
        'Analogi gambar pembalikan arah 180 derajat, penggandaan jumlah elemen, dan inversi warna bangun',
      states: [g1, g2, g3],
      options,
      renderCell,
    }),
    0,
    'Analogi 11: 2 panah biru penuh menghadap kanan dengan 2 titik oranye di sisi kiri',
  );
}

// ----------------------------------------------------------------------------
// 12. figural-analogi-12.svg (GF-FIG-12, Answer: B)
// 2x2 Quadrant Grid: 90° CCW Rotation + Solid <-> Hollow Inversion
// ----------------------------------------------------------------------------
{
  const drawMini = (item, cx, cy) => {
    if (!item) return '';
    const { shape, color, solid } = item;
    const fill = solid ? color : '#ffffff';
    if (shape === 'circle') {
      return `      <circle cx="${cx}" cy="${cy}" r="12" fill="${fill}" stroke="${color}" stroke-width="2.8"/>`;
    }
    if (shape === 'square') {
      return `      <rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" rx="2" fill="${fill}" stroke="${color}" stroke-width="2.8"/>`;
    }
    if (shape === 'triangle') {
      return `      <polygon points="${cx},${cy - 12} ${cx + 13},${cy + 11} ${cx - 13},${cy + 11}" fill="${fill}" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>`;
    }
    if (shape === 'diamond') {
      return `      <polygon points="${cx},${cy - 13} ${cx + 13},${cy} ${cx},${cy + 13} ${cx - 13},${cy}" fill="${fill}" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>`;
    }
    // pentagon
    return `      <polygon points="${regularPolygonPoints(cx, cy, 13, 5, 0)}" fill="${fill}" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>`;
  };

  // state = [TL, TR, BL, BR]
  const renderCell = (quads) => {
    const centers = [
      [31, 31],
      [75, 31],
      [31, 75],
      [75, 75],
    ];
    const lines = [
      `      <rect x="9" y="9" width="88" height="88" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>`,
      `      <line x1="53" y1="9" x2="53" y2="97" stroke="#94a3b8" stroke-width="1.5"/>`,
      `      <line x1="9" y1="53" x2="97" y2="53" stroke="#94a3b8" stroke-width="1.5"/>`,
    ];
    for (let i = 0; i < 4; i += 1) {
      if (quads[i]) lines.push(drawMini(quads[i], centers[i][0], centers[i][1]));
    }
    return lines.join('\n');
  };

  const toggle = (item) => (item ? { ...item, solid: !item.solid } : null);
  // 90° CCW: newTL = oldTR, newTR = oldBR, newBL = oldTL, newBR = oldBL
  const rotCCWInvert = ([tl, tr, bl, br]) => [toggle(tr), toggle(br), toggle(tl), toggle(bl)];
  const rotCWInvert = ([tl, tr, bl, br]) => [toggle(bl), toggle(tl), toggle(br), toggle(tr)];
  const rotCCWOnly = ([tl, tr, bl, br]) => [tr, br, tl, bl];
  const flipHInvert = ([tl, tr, bl, br]) => [toggle(tr), toggle(tl), toggle(br), toggle(bl)];
  const rot180Invert = ([tl, tr, bl, br]) => [toggle(br), toggle(bl), toggle(tr), toggle(tl)];

  const g1 = [
    { shape: 'circle', color: '#2563eb', solid: true },
    { shape: 'triangle', color: '#ea580c', solid: true },
    { shape: 'square', color: '#16a34a', solid: false },
    null,
  ];
  const g2 = rotCCWInvert(g1);

  const g3 = [
    { shape: 'diamond', color: '#2563eb', solid: false },
    null,
    { shape: 'pentagon', color: '#16a34a', solid: true },
    { shape: 'circle', color: '#ea580c', solid: true },
  ];
  const expected = rotCCWInvert(g3);

  const options = [
    rotCWInvert(g3), // A: 90° CW + invert
    expected, // B (CORRECT): 90° CCW + invert
    rotCCWOnly(g3), // C: 90° CCW tanpa inversi
    flipHInvert(g3), // D: cermin horizontal + invert
    rot180Invert(g3), // E: rotasi 180° + invert
  ];
  assertUniqueAndCorrect('analogi-12', expected, options, 1);

  writePuzzle(
    'figural-analogi-12.svg',
    wrapAnalogiSvg({
      title: 'Analogi Gambar — Pilih gambar (A–E) yang tepat untuk Gambar 4 (?)',
      ariaLabel:
        'Analogi gambar rotasi kisi 2x2 sebesar 90 derajat berlawanan jarum jam disertai inversi isi penuh dan polos',
      states: [g1, g2, g3],
      options,
      renderCell,
    }),
    1,
    'Analogi 12: Kisi 2x2 berputar 90° CCW + inversi isi (TL kosong, TR lingkaran polos, BL belah ketupat penuh, BR segilima polos)',
  );
}

// ----------------------------------------------------------------------------
// 13. figural-serial-06.svg (GF-FIG-13, Answer: C)
// Accelerating Arrow Rotation (+45°, +90°, +135°, +180° CW) + Center Solid/Hollow Alternating
// ----------------------------------------------------------------------------
{
  const renderCell = ({ dir8, solidCenter }) => {
    const cx = 53;
    const cy = 53;
    const r = 38;
    const ticks = [];
    for (let i = 0; i < 8; i += 1) {
      const [x1, y1] = polar(cx, cy, r - 5, i * 45);
      const [x2, y2] = polar(cx, cy, r, i * 45);
      ticks.push(
        `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>`,
      );
    }
    const deg = dir8 * 45;
    const centerFill = solidCenter ? '#ea580c' : '#ffffff';
    return [
      `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#334155" stroke-width="2"/>`,
      ...ticks,
      `      <g transform="translate(${cx}, ${cy}) rotate(${deg})">`,
      `        <line x1="0" y1="10" x2="0" y2="-22" stroke="#1d4ed8" stroke-width="4.5" stroke-linecap="round"/>`,
      `        <polygon points="0,-33 -8,-18 8,-18" fill="#1d4ed8"/>`,
      `      </g>`,
      `      <circle cx="${cx}" cy="${cy}" r="8" fill="${centerFill}" stroke="#ea580c" stroke-width="3"/>`,
    ].join('\n');
  };

  // Steps: 0 -> +1(1) -> +2(3) -> +3(6) -> +4(10%8 = 2)
  const states = [
    { dir8: 0, solidCenter: true },
    { dir8: 1, solidCenter: false },
    { dir8: 3, solidCenter: true },
    { dir8: 6, solidCenter: false },
  ];
  const expected = { dir8: (6 + 4) % 8, solidCenter: true }; // dir8=2 (Kanan / 03.00), solidCenter=true

  const options = [
    { dir8: 2, solidCenter: false }, // A: pusat polos
    { dir8: 0, solidCenter: true }, // B: +90° (Atas)
    expected, // C (CORRECT): Kanan + pusat penuh
    { dir8: 1, solidCenter: true }, // D: +135° (Kanan-Atas)
    { dir8: 4, solidCenter: false }, // E: Bawah + pusat polos
  ];
  assertUniqueAndCorrect('serial-06', expected, options, 2);

  writePuzzle(
    'figural-serial-06.svg',
    wrapSerialSvg({
      title: 'Serial Gambar — Pilih gambar (A–E) yang tepat untuk melengkapi Pola 5 (?)',
      ariaLabel:
        'Serial gambar rotasi jarum panah bertingkat 45, 90, 135, 180 derajat searah jarum jam dan titik pusat selang-seling',
      states,
      options,
      renderCell,
    }),
    2,
    'Serial 06: Panah menunjuk Kanan (90°) dengan pusat jingga penuh',
  );
}

// ----------------------------------------------------------------------------
// 14. figural-serial-07.svg (GF-FIG-14, Answer: D)
// 3x3 Perimeter Track (8 slots CW: 0..7):
// Blue square moves +2 CW per step; Orange circle moves -1 CCW per step
// ----------------------------------------------------------------------------
{
  const TRACK = [
    [0, 0], // 0: Kiri-Atas
    [0, 1], // 1: Tengah-Atas
    [0, 2], // 2: Kanan-Atas
    [1, 2], // 3: Tengah-Kanan
    [2, 2], // 4: Kanan-Bawah
    [2, 1], // 5: Tengah-Bawah
    [2, 0], // 6: Kiri-Bawah
    [1, 0], // 7: Tengah-Kiri
  ];

  const renderCell = ({ blueIdx, orangeIdx }) => {
    const start = 14;
    const step = 26;
    const parts = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const bg = r === 1 && c === 1 ? '#e2e8f0' : '#f8fafc';
        parts.push(
          `      <rect x="${start + c * step}" y="${start + r * step}" width="${step}" height="${step}" fill="${bg}" stroke="#94a3b8" stroke-width="1.3"/>`,
        );
      }
    }
    const [br, bc] = TRACK[blueIdx];
    const [or, oc] = TRACK[orangeIdx];
    parts.push(
      `      <rect x="${start + bc * step + 3}" y="${start + br * step + 3}" width="${step - 6}" height="${step - 6}" rx="3" fill="#2563eb"/>`,
      `      <circle cx="${start + oc * step + step / 2}" cy="${start + or * step + step / 2}" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="1.5"/>`,
    );
    return parts.join('\n');
  };

  const stepOf = (k) => ({
    blueIdx: (2 * k) % 8,
    orangeIdx: (5 - k + 8) % 8,
  });

  const states = [0, 1, 2, 3].map(stepOf);
  const expected = stepOf(4); // blueIdx=0 (Kiri-Atas), orangeIdx=1 (Tengah-Atas)
  for (const st of [...states, expected]) {
    assert.notEqual(st.blueIdx, st.orangeIdx, 'serial-07: markers overlapped');
  }

  const options = [
    { blueIdx: 0, orangeIdx: 3 }, // A
    { blueIdx: 2, orangeIdx: 1 }, // B
    { blueIdx: 7, orangeIdx: 1 }, // C
    expected, // D (CORRECT)
    { blueIdx: 0, orangeIdx: 2 }, // E
  ];
  assertUniqueAndCorrect('serial-07', expected, options, 3);

  writePuzzle(
    'figural-serial-07.svg',
    wrapSerialSvg({
      title: 'Serial Gambar — Pilih gambar (A–E) yang tepat untuk melengkapi Pola 5 (?)',
      ariaLabel:
        'Serial gambar perpindahan kotak biru dua langkah searah jarum jam dan lingkaran oranye satu langkah berlawanan jarum jam pada tepi kisi 3x3',
      states,
      options,
      renderCell,
    }),
    3,
    'Serial 07: Kotak biru di Kiri-Atas dan lingkaran oranye di Tengah-Atas',
  );
}

// ----------------------------------------------------------------------------
// 15. figural-serial-08.svg (GF-FIG-15, Answer: E)
// 8-Sector Wheel: Filled blue sectors accumulate +1 CW (1..5 from 12:00)
// + Outer orange dot moves 45° CCW (-1 mod 8 from 12:00)
// ----------------------------------------------------------------------------
{
  const renderCell = ({ filledCount, dotPos }) => {
    const cx = 53;
    const cy = 53;
    const r = 31;
    const parts = [
      `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>`,
    ];
    for (let i = 0; i < filledCount; i += 1) {
      parts.push(
        `      <path d="${wedgePath(cx, cy, r, i * 45, (i + 1) * 45)}" fill="#2563eb"/>`,
      );
    }
    for (const deg of [0, 45, 90, 135]) {
      const [x1, y1] = polar(cx, cy, r, deg);
      const [x2, y2] = polar(cx, cy, r, deg + 180);
      parts.push(
        `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1e293b" stroke-width="1.3"/>`,
      );
    }
    parts.push(`      <circle cx="${cx}" cy="${cy}" r="3" fill="#0f172a"/>`);
    const [dx, dy] = polar(cx, cy, 42, dotPos * 45);
    parts.push(
      `      <circle cx="${dx}" cy="${dy}" r="6.2" fill="#ea580c" stroke="#ffffff" stroke-width="1.5"/>`,
    );
    return parts.join('\n');
  };

  const stepOf = (k) => ({
    filledCount: k + 1,
    dotPos: (8 - k) % 8,
  });

  const states = [0, 1, 2, 3].map(stepOf);
  const expected = stepOf(4); // filledCount=5 (0..225°: 12.00-07.30), dotPos=4 (Bawah / 06.00)

  const options = [
    { filledCount: 5, dotPos: 5 }, // A: titik masih di Kiri-Bawah
    { filledCount: 4, dotPos: 4 }, // B: baru 4 sektor
    { filledCount: 5, dotPos: 3 }, // C: titik terlalu jauh ke Kanan-Bawah
    { filledCount: 6, dotPos: 4 }, // D: 6 sektor
    expected, // E (CORRECT): 5 sektor + titik di Bawah (06.00)
  ];
  assertUniqueAndCorrect('serial-08', expected, options, 4);

  writePuzzle(
    'figural-serial-08.svg',
    wrapSerialSvg({
      title: 'Serial Gambar — Pilih gambar (A–E) yang tepat untuk melengkapi Pola 5 (?)',
      ariaLabel:
        'Serial gambar penambahan bertahap satu sektor biru searah jarum jam dan pergeseran titik oranye 45 derajat berlawanan jarum jam',
      states,
      options,
      renderCell,
    }),
    4,
    'Serial 08: 5 sektor biru (12.00–07.30) dengan titik oranye di Bawah (06.00)',
  );
}

// ============================================================================
// Verify Key Distribution Across All 15 Puzzles
// ============================================================================
assert.equal(manifest.length, 15, 'Must generate exactly 15 SVG files');
const dist = { A: 0, B: 0, C: 0, D: 0, E: 0 };
for (const m of manifest) dist[m.answer] += 1;
for (const k of LABELS) {
  assert.equal(dist[k], 3, `Expected exactly 3 answers for ${k}, got ${dist[k]}`);
}

console.log('[generate-gap-figural-svgs] Successfully generated 15 verified SVG files:');
for (const m of manifest) {
  console.log(`  - ${m.filename} [Key: ${m.answer}] — ${m.summary}`);
}
console.log('[generate-gap-figural-svgs] Key distribution:', dist);
