#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const FONT = "PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Arial, sans-serif";

const THEMES = {
  classic: {
    name: "classic",
    description: "通用蓝绿色流程板",
    background: "#ffffff",
    canvasFill: "#fbfdff",
    canvasStroke: "#d9e2ef",
    mainFill: "#ffffff",
    mainStroke: "#e2e8f0",
    sharedFill: "#f8fafc",
    footerFill: "#ffffff",
    title: "#0f172a",
    subtitle: "#516177",
    body: "#172033",
    muted: "#516177",
    arrow: "#64748b",
    shadow: "#1f2937",
    shadowOpacity: "0.08",
    itemFill: "#ffffff",
    columnColors: ["#2563eb", "#0f8a4c", "#475569", "#155eef", "#7c3aed", "#d97706"],
    columnFills: ["#f8fbff", "#f7fffb", "#ffffff", "#f8fbff", "#fbf7ff", "#fff7ed"],
    sharedColors: ["#2563eb", "#7c3aed", "#0f8a4c", "#d97706"],
    sharedFills: ["#eef6ff", "#fbf7ff", "#f2fff8", "#fff7ed"],
    radii: { outer: 36, panel: 34, column: 30, item: 16, shared: 20, footer: 24 },
  },
  risk: {
    name: "risk",
    description: "风险识别与控制说明，暖色警示但不刺眼",
    background: "#fffdf8",
    canvasFill: "#fffbeb",
    canvasStroke: "#fde68a",
    mainFill: "#ffffff",
    mainStroke: "#fed7aa",
    sharedFill: "#fff7ed",
    footerFill: "#ffffff",
    title: "#451a03",
    subtitle: "#7c2d12",
    body: "#2f1f14",
    muted: "#7c2d12",
    arrow: "#b45309",
    shadow: "#92400e",
    shadowOpacity: "0.10",
    itemFill: "#fffaf0",
    columnColors: ["#dc2626", "#d97706", "#7c2d12", "#2563eb", "#059669", "#9333ea"],
    columnFills: ["#fff1f2", "#fffbeb", "#fff7ed", "#eff6ff", "#ecfdf5", "#faf5ff"],
    sharedColors: ["#dc2626", "#d97706", "#2563eb", "#059669"],
    sharedFills: ["#fff1f2", "#fffbeb", "#eff6ff", "#ecfdf5"],
    radii: { outer: 28, panel: 26, column: 24, item: 12, shared: 14, footer: 16 },
  },
  trust: {
    name: "trust",
    description: "接口安全、鉴权、信任边界和回调链路",
    background: "#fbfcff",
    canvasFill: "#f5f7ff",
    canvasStroke: "#c7d2fe",
    mainFill: "#ffffff",
    mainStroke: "#dbeafe",
    sharedFill: "#f8fafc",
    footerFill: "#ffffff",
    title: "#1e1b4b",
    subtitle: "#475569",
    body: "#172033",
    muted: "#475569",
    arrow: "#4f46e5",
    shadow: "#312e81",
    shadowOpacity: "0.09",
    itemFill: "#ffffff",
    columnColors: ["#4f46e5", "#0ea5e9", "#7c3aed", "#0f766e", "#dc2626", "#64748b"],
    columnFills: ["#eef2ff", "#eff6ff", "#faf5ff", "#ecfdf5", "#fff1f2", "#f8fafc"],
    sharedColors: ["#4f46e5", "#0ea5e9", "#0f766e", "#dc2626"],
    sharedFills: ["#eef2ff", "#eff6ff", "#ecfdf5", "#fff1f2"],
    radii: { outer: 34, panel: 28, column: 22, item: 10, shared: 16, footer: 20 },
  },
  ops: {
    name: "ops",
    description: "性能、稳定性、容量、排队和运维视角",
    background: "#ffffff",
    canvasFill: "#f8fafc",
    canvasStroke: "#cbd5e1",
    mainFill: "#ffffff",
    mainStroke: "#d9e2ef",
    sharedFill: "#f1f5f9",
    footerFill: "#ffffff",
    title: "#0f172a",
    subtitle: "#475569",
    body: "#111827",
    muted: "#475569",
    arrow: "#334155",
    shadow: "#0f172a",
    shadowOpacity: "0.07",
    itemFill: "#ffffff",
    columnColors: ["#334155", "#0369a1", "#0f766e", "#7c2d12", "#6d28d9", "#be123c"],
    columnFills: ["#f8fafc", "#eff6ff", "#ecfdf5", "#fff7ed", "#f5f3ff", "#fff1f2"],
    sharedColors: ["#0369a1", "#0f766e", "#7c2d12", "#334155"],
    sharedFills: ["#eff6ff", "#ecfdf5", "#fff7ed", "#f8fafc"],
    radii: { outer: 18, panel: 16, column: 14, item: 8, shared: 8, footer: 10 },
  },
  executive: {
    name: "executive",
    description: "汇报、方案评审、管理层阅读，清爽留白",
    background: "#ffffff",
    canvasFill: "#ffffff",
    canvasStroke: "#e5e7eb",
    mainFill: "#fbfdff",
    mainStroke: "#e5e7eb",
    sharedFill: "#ffffff",
    footerFill: "#fbfdff",
    title: "#111827",
    subtitle: "#4b5563",
    body: "#1f2937",
    muted: "#6b7280",
    arrow: "#9ca3af",
    shadow: "#111827",
    shadowOpacity: "0.06",
    itemFill: "#ffffff",
    columnColors: ["#111827", "#2563eb", "#059669", "#d97706", "#7c3aed", "#dc2626"],
    columnFills: ["#ffffff", "#f8fbff", "#f7fffb", "#fffaf0", "#fbf7ff", "#fff7f7"],
    sharedColors: ["#111827", "#2563eb", "#059669", "#d97706"],
    sharedFills: ["#ffffff", "#f8fbff", "#f7fffb", "#fffaf0"],
    radii: { outer: 12, panel: 12, column: 10, item: 8, shared: 8, footer: 8 },
  },
};

function parseArgs(argv) {
  const args = {
    width: 3000,
    height: 1500,
    outputDir: process.cwd(),
    name: "svg-board",
    png: true,
    strict: false,
    style: undefined,
    template: undefined,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--spec") args.spec = argv[++i];
    else if (arg === "--output-dir") args.outputDir = argv[++i];
    else if (arg === "--name") args.name = argv[++i];
    else if (arg === "--title") args.title = argv[++i];
    else if (arg === "--subtitle") args.subtitle = argv[++i];
    else if (arg === "--width") args.width = Number(argv[++i]);
    else if (arg === "--height") args.height = Number(argv[++i]);
    else if (arg === "--style") args.style = argv[++i];
    else if (arg === "--template") args.template = argv[++i];
    else if (arg === "--no-png") args.png = false;
    else if (arg === "--strict") args.strict = true;
    else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}${next ? ` ${next}` : ""}`);
    }
  }
  return args;
}

function printHelp() {
  console.log(`Usage:
  node generate_svg_board.mjs [--spec board.json] [--output-dir /tmp/board] [--name board]

Options:
  --spec         JSON board spec. If omitted, uses the built-in example.
  --output-dir  Directory for SVG/HTML/PNG outputs. Default: current directory.
  --name        Output base name. Default: svg-board.
  --title       Override spec title.
  --subtitle    Override spec subtitle.
  --width       SVG width. Default: 3000.
  --height      SVG height. Default: 1500.
  --style       Visual style: classic | risk | trust | ops | executive.
  --template    Diagram template: layered | flow | matrix | hub | swimlane.
  --no-png      Skip Chrome PNG export.
  --strict      Exit non-zero when layout warnings are detected.
`);
}

function defaultSpec() {
  return {
    title: "通用业务系统分层处理流程图",
    subtitle: "请求从入口进入后，先完成校验与分流，再由处理能力执行并统一返回结果",
    footer: "不同入口可以触发不同处理能力，但状态追踪、权限校验、数据保存和失败原因统一收口。",
    columns: [
      {
        title: "访问入口层",
        note: "用户或系统发起请求",
        color: "#2563eb",
        fill: "#f8fbff",
        items: [
          { label: "Web / App 请求", fill: "#eef6ff", stroke: "#2563eb" },
          { label: "开放 API", fill: "#eef6ff", stroke: "#2563eb" },
          { label: "后台操作", fill: "#f2fff8", stroke: "#0f8a4c" },
          { label: "定时任务", fill: "#fff7ed", stroke: "#d97706" },
        ],
      },
      {
        title: "业务分流层",
        note: "识别处理路径",
        color: "#0f8a4c",
        fill: "#f7fffb",
        items: [
          { label: "查询类", desc: "读取现有数据", fill: "#eef6ff", stroke: "#2563eb" },
          { label: "变更类", desc: "创建或修改数据", fill: "#f2fff8", stroke: "#0f8a4c" },
          { label: "任务类", desc: "进入异步处理", fill: "#fff7ed", stroke: "#d97706" },
        ],
      },
      {
        title: "编排处理层",
        note: "统一组织处理流程",
        color: "#475569",
        fill: "#ffffff",
        items: [
          { label: "参数校验", desc: "格式、范围、必填", fill: "#ffffff", stroke: "#475569" },
          { label: "权限校验", desc: "身份、角色、归属", fill: "#ffffff", stroke: "#475569" },
          { label: "任务编排", desc: "状态、重试、超时", fill: "#ffffff", stroke: "#475569" },
        ],
      },
      {
        title: "能力执行层",
        note: "选择合适能力执行",
        color: "#155eef",
        fill: "#f8fbff",
        items: [
          { label: "同步处理", fill: "#eef6ff", stroke: "#2563eb" },
          { label: "异步执行", fill: "#f2fff8", stroke: "#0f8a4c" },
          { label: "第三方调用", fill: "#effbff", stroke: "#0ea5e9" },
          { label: "规则计算", fill: "#fbf7ff", stroke: "#7c3aed" },
        ],
      },
      {
        title: "结果交付层",
        note: "统一收口返回结果",
        color: "#7c3aed",
        fill: "#fbf7ff",
        items: [
          { label: "数据保存", fill: "#fbf7ff", stroke: "#7c3aed" },
          { label: "状态回写", fill: "#fbf7ff", stroke: "#7c3aed" },
          { label: "结果通知", fill: "#fbf7ff", stroke: "#7c3aed" },
          { label: "失败原因展示", fill: "#f2fff8", stroke: "#059669" },
        ],
      },
    ],
    sharedTitle: "统一收口能力",
    shared: [
      {
        title: "状态统一",
        lines: ["待处理、处理中、成功、失败", "对外状态口径一致"],
        fill: "#eef6ff",
        stroke: "#2563eb",
      },
      {
        title: "数据统一",
        lines: ["业务数据统一归档", "关键标识可追踪"],
        fill: "#fbf7ff",
        stroke: "#7c3aed",
      },
      {
        title: "安全统一",
        lines: ["入口校验身份", "访问结果时校验归属"],
        fill: "#f2fff8",
        stroke: "#0f8a4c",
      },
    ],
  };
}

function loadSpec(args) {
  const spec = args.spec
    ? JSON.parse(fs.readFileSync(args.spec, "utf8"))
    : defaultSpec();
  if (args.title) spec.title = args.title;
  if (args.subtitle) spec.subtitle = args.subtitle;
  if (args.style) spec.style = args.style;
  if (args.template) spec.template = args.template;
  const template = spec.template || "layered";
  const hasColumns = Array.isArray(spec.columns) && spec.columns.length >= 2;
  const hasTemplateData =
    (template === "flow" && Array.isArray(spec.steps) && spec.steps.length >= 2) ||
    (template === "lifecycle" && Array.isArray(spec.steps) && spec.steps.length >= 2) ||
    (template === "matrix" && Array.isArray(spec.rows) && spec.rows.length >= 1) ||
    (template === "table" && Array.isArray(spec.rows) && spec.rows.length >= 1) ||
    (template === "hub" && Array.isArray(spec.nodes) && spec.nodes.length >= 1) ||
    (template === "radial" && Array.isArray(spec.nodes) && spec.nodes.length >= 1) ||
    (template === "swimlane" && Array.isArray(spec.lanes) && spec.lanes.length >= 1) ||
    (template === "lanes" && Array.isArray(spec.lanes) && spec.lanes.length >= 1) ||
    hasColumns;
  if (!hasTemplateData) {
    throw new Error("Spec must include columns, or template-specific data such as steps, rows, nodes, or lanes.");
  }
  return spec;
}

function resolveTheme(style) {
  return THEMES[style || "classic"] || THEMES.classic;
}

function shouldPreserveColors(spec) {
  return spec.preserveColors === true || !spec.style || spec.style === "classic";
}

function pick(list, index) {
  return list[index % list.length];
}

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function textWidthUnits(str) {
  return Array.from(String(str)).reduce((sum, ch) => {
    if (/[A-Za-z0-9 /_.:-]/.test(ch)) return sum + 0.62;
    return sum + 1;
  }, 0);
}

function wrapText(str, maxUnits) {
  const chars = Array.from(String(str));
  const lines = [];
  let line = "";
  let units = 0;
  for (const ch of chars) {
    const u = /[A-Za-z0-9 /_.:-]/.test(ch) ? 0.62 : 1;
    if (units + u > maxUnits && line) {
      lines.push(line.trim());
      line = ch;
      units = u;
    } else {
      line += ch;
      units += u;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function lineCount(value, maxUnits) {
  return Math.max(1, wrapText(value, maxUnits).length);
}

function unitsForPx(px, fontSize, minUnits = 6) {
  return Math.max(minUnits, Math.floor(px / (fontSize * 0.92)));
}

function text({ x, y, value, size = 24, weight = 650, fill = "#172033", anchor = "middle", maxUnits = 18 }) {
  const lines = wrapText(value, maxUnits);
  const tspans = lines
    .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : size * 1.32}">${esc(line)}</tspan>`)
    .join("");
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="${FONT}">${tspans}</text>`;
}

function textLines(value, maxUnits) {
  return wrapText(value, maxUnits);
}

function rect({ x, y, w, h, rx = 18, fill = "#fff", stroke = "#d9e2ef", sw = 2 }) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

function itemMetrics(item, w) {
  const hasDesc = Boolean(item.desc);
  const labelSize = hasDesc ? 28 : 24;
  const descSize = 19;
  const labelMaxUnits = Math.max(8, w / 17);
  const descMaxUnits = Math.max(8, w / 13);
  const labelLines = lineCount(item.label, labelMaxUnits);
  const descLines = hasDesc ? lineCount(item.desc, descMaxUnits) : 0;
  const labelY = yBaseline(34);
  const descY = labelY + (labelLines - 1) * labelSize * 1.32 + 34;
  const h = hasDesc
    ? Math.ceil(descY + (descLines - 1) * descSize * 1.32 + 28)
    : Math.ceil(labelY + (labelLines - 1) * labelSize * 1.32 + 22);
  return {
    h: Math.max(hasDesc ? 96 : 64, h),
    hasDesc,
    labelSize,
    descSize,
    labelLines,
    descLines,
    labelMaxUnits,
    descMaxUnits,
  };
}

function yBaseline(offset) {
  return offset;
}

function itemBox({ x, y, w, item, defaultStroke, theme, preserveColors }) {
  const metrics = itemMetrics(item, w);
  const { h, hasDesc, labelSize, descSize, labelLines, labelMaxUnits, descMaxUnits } = metrics;
  const stroke = preserveColors && item.stroke ? item.stroke : (defaultStroke || item.stroke || "#64748b");
  const fill = preserveColors && item.fill ? item.fill : (theme?.itemFill || item.fill || "#ffffff");
  const labelY = hasDesc ? y + 36 : y + Math.max(38, (h + labelSize) / 2 - (labelLines - 1) * labelSize * 0.66);
  let svg = `<g>${rect({ x, y, w, h, rx: 16, fill, stroke, sw: hasDesc ? 3 : 2.5 })}`;
  svg += text({
    x: x + w / 2,
    y: labelY,
    value: item.label,
    size: labelSize,
    weight: hasDesc ? 850 : 750,
    fill: hasDesc ? stroke : (theme?.body || "#172033"),
    maxUnits: labelMaxUnits,
  });
  if (hasDesc) {
    const descY = labelY + (labelLines - 1) * labelSize * 1.32 + 34;
    svg += text({
      x: x + w / 2,
      y: descY,
      value: item.desc,
      size: descSize,
      weight: 650,
      fill: theme?.body || "#172033",
      maxUnits: descMaxUnits,
    });
  }
  return `${svg}</g>`;
}

function renderLayeredSvg(spec, width, height) {
  const warnings = [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  const theme = resolveTheme(spec.style);
  const preserveColors = shouldPreserveColors(spec);
  if (spec.style && !THEMES[spec.style]) {
    warn("unknown-style", `Unknown style "${spec.style}", falling back to classic.`);
  }
  const outer = { x: 70, y: 48, w: width - 140, h: height - 96 };
  const main = { x: 120, y: 225, w: width - 240, h: Math.round(height * 0.503) };
  const shared = { x: 120, y: Math.round(height * 0.687), w: width - 240, h: 250 };
  const footer = { x: 250, y: height - 150, w: width - 500, h: 48 };
  const columns = spec.columns;
  const titleMaxUnits = unitsForPx(width - 260, 58, 18);
  const subtitleMaxUnits = unitsForPx(width - 320, 29, 24);
  const footerMaxUnits = unitsForPx(footer.w - 80, 24, 20);
  const titleLines = textLines(spec.title, titleMaxUnits);
  const subtitleLines = spec.subtitle ? textLines(spec.subtitle, subtitleMaxUnits) : [];
  if (titleLines.length > 1) {
    warn("title-wrap", `Title wraps to ${titleLines.length} lines; shorten it or increase width.`);
  }
  if (subtitleLines.length > 2) {
    warn("subtitle-wrap", `Subtitle wraps to ${subtitleLines.length} lines; shorten it or increase width.`);
  }
  if (titleLines.length > 1 && spec.subtitle) {
    warn("header-crowded", "Wrapped title can collide with subtitle/main area in the fixed header.");
  }
  if (spec.footer && textLines(spec.footer, footerMaxUnits).length > 1) {
    warn("footer-wrap", "Footer wraps to multiple lines but the footer band is single-line height.");
  }
  if (columns.length === 4 && (width < 2400 || height < 1300)) {
    warn("canvas-small", "Four-column document boards should usually be at least 2400x1300.");
  }
  if (columns.length >= 5 && (width < 3000 || height < 1500)) {
    warn("canvas-small", "Five- or six-column document boards should usually be at least 3000x1500.");
  }
  const gap = Math.max(46, Math.round(width * 0.03));
  const colW = Math.floor((main.w - 60 - gap * (columns.length - 1)) / columns.length);
  const colH = main.h - 125;
  const colY = main.y + 45;
  const colStartX = main.x + 30;
  const parts = [];

  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(`<defs>`);
  parts.push(`<filter id="softShadow" x="-8%" y="-8%" width="116%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="${theme.shadow}" flood-opacity="${theme.shadowOpacity}"/></filter>`);
  parts.push(`<marker id="arrow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" orient="auto"><path d="M 1 1 L 11 6 L 1 11 Z" fill="${theme.arrow}"/></marker>`);
  parts.push(`</defs>`);
  parts.push(rect({ x: 0, y: 0, w: width, h: height, rx: 0, fill: theme.background, stroke: theme.background, sw: 0 }));
  parts.push(rect({ ...outer, rx: theme.radii.outer, fill: theme.canvasFill, stroke: theme.canvasStroke, sw: 3 }));
  parts.push(text({ x: width / 2, y: 120, value: spec.title, size: 58, weight: 850, fill: theme.title, maxUnits: titleMaxUnits }));
  if (spec.subtitle) {
    parts.push(text({ x: width / 2, y: 176, value: spec.subtitle, size: 29, weight: 600, fill: theme.subtitle, maxUnits: subtitleMaxUnits }));
  }
  parts.push(rect({ ...main, rx: theme.radii.panel, fill: theme.mainFill, stroke: theme.mainStroke, sw: 2 }));

  columns.forEach((col, index) => {
    const x = colStartX + index * (colW + gap);
    const color = preserveColors && col.color ? col.color : pick(theme.columnColors, index);
    const colFill = preserveColors && col.fill ? col.fill : pick(theme.columnFills, index);
    const colTitleMaxUnits = unitsForPx(colW - 145, 32, 7);
    const colNoteMaxUnits = unitsForPx(colW - 145, 20, 10);
    const colTitleLines = textLines(col.title, colTitleMaxUnits);
    const colNoteLines = col.note ? textLines(col.note, colNoteMaxUnits) : [];
    const titleY = colY + 70;
    const noteY = titleY + (colTitleLines.length - 1) * 32 * 1.32 + 42;
    if (colTitleLines.length > 2) {
      warn("column-title-wrap", `Column "${col.title}" title wraps to more than two lines; shorten it or widen the canvas.`);
    }
    if (col.note && colNoteLines.length > 2) {
      warn("column-note-wrap", `Column "${col.title}" note wraps to more than two lines; shorten the note.`);
    }
    if (col.note && noteY + (colNoteLines.length - 1) * 20 * 1.32 > colY + 150) {
      warn("column-header-crowded", `Column "${col.title}" header text can collide with its items.`);
    }
    parts.push(`<g filter="url(#softShadow)">`);
    parts.push(rect({ x, y: colY, w: colW, h: colH, rx: theme.radii.column, fill: colFill, stroke: color, sw: 3 }));
    parts.push(`<circle cx="${x + 60}" cy="${colY + 62}" r="30" fill="${color}"/>`);
    parts.push(text({ x: x + 60, y: colY + 74, value: String(index + 1), size: 30, weight: 850, fill: "#fff", maxUnits: 2 }));
    parts.push(text({ x: x + 112, y: titleY, value: col.title, size: 32, weight: 850, fill: color, anchor: "start", maxUnits: colTitleMaxUnits }));
    if (col.note) {
      parts.push(text({ x: x + 112, y: noteY, value: col.note, size: 20, weight: 600, fill: theme.muted, anchor: "start", maxUnits: colNoteMaxUnits }));
    }
    parts.push(`</g>`);
  });

  for (let i = 0; i < columns.length - 1; i += 1) {
    const x1 = colStartX + i * (colW + gap) + colW + 22;
    const x2 = colStartX + (i + 1) * (colW + gap) - 22;
    const y = colY + colH / 2 + 5;
    parts.push(`<path d="M ${x1} ${y} L ${x2} ${y}" fill="none" stroke="${theme.arrow}" stroke-width="5" marker-end="url(#arrow)"/>`);
  }

  columns.forEach((col, index) => {
    const x = colStartX + index * (colW + gap);
    const innerX = x + 55;
    const innerW = colW - 110;
    const items = col.items || [];
    const metrics = items.map((item) => itemMetrics(item, innerW));
    const heights = metrics.map((metric) => metric.h);
    const totalItemsH = heights.reduce((sum, itemH) => sum + itemH, 0);
    const availableGap = colH - 210 - totalItemsH;
    if (items.length > 1 && availableGap < (items.length - 1) * 16) {
      warn("column-crowded", `Column "${col.title}" is crowded: reduce items/text or increase canvas height.`);
    }
    const gapY = items.length > 1 ? Math.min(42, Math.max(16, Math.floor(availableGap / (items.length - 1)))) : 0;
    let y = colY + 166;
    items.forEach((item, itemIndex) => {
      if (metrics[itemIndex].labelLines > 2) {
        warn("item-label-wrap", `Item "${item.label}" in "${col.title}" wraps to more than two label lines.`);
      }
      if (textWidthUnits(item.label) > 18) {
        warn("item-label-long", `Item "${item.label}" in "${col.title}" is too verbose for a diagram label.`);
      }
      if (metrics[itemIndex].descLines > 2) {
        warn("item-desc-wrap", `Description for "${item.label}" in "${col.title}" wraps to more than two lines.`);
      }
      if (item.desc && textWidthUnits(item.desc) > 24) {
        warn("item-desc-long", `Description for "${item.label}" in "${col.title}" is too verbose for a one-line diagram note.`);
      }
      if (y + heights[itemIndex] > colY + colH - 26) {
        warn("item-overflow", `Item "${item.label}" in "${col.title}" overflows its column area.`);
      }
      const itemColor = preserveColors && item.stroke ? item.stroke : (preserveColors && col.color ? col.color : pick(theme.columnColors, index));
      parts.push(itemBox({ x: innerX, y, w: innerW, item, defaultStroke: itemColor, theme, preserveColors }));
      y += heights[itemIndex] + gapY;
    });
  });

  if (Array.isArray(spec.shared) && spec.shared.length > 0) {
    parts.push(rect({ ...shared, rx: theme.radii.panel, fill: theme.sharedFill, stroke: theme.mainStroke, sw: 2 }));
    parts.push(text({ x: shared.x + 50, y: shared.y + 64, value: spec.sharedTitle || "统一能力", size: 32, weight: 850, fill: theme.title, anchor: "start", maxUnits: 12 }));
    const cards = spec.shared;
    if (cards.length > 3 && width < 2600) {
      warn("shared-too-many", "More than three shared cards on a narrow canvas usually makes the shared area unreadable.");
    }
    const sharedGap = Math.max(70, Math.round(width * 0.07));
    const cardW = Math.floor((shared.w - 660 - sharedGap * (cards.length - 1)) / cards.length);
    if (cardW < 220) {
      warn("shared-too-narrow", "Shared area cards are too narrow; reduce shared cards or widen the canvas.");
    }
    const cardY = shared.y + 40;
    const firstX = shared.x + 330;
    cards.forEach((card, index) => {
      const x = firstX + index * (cardW + sharedGap);
      const cardStroke = preserveColors && card.stroke ? card.stroke : pick(theme.sharedColors, index);
      const cardFill = preserveColors && card.fill ? card.fill : pick(theme.sharedFills, index);
      const titleMaxUnits = unitsForPx(cardW - 56, 24, 6);
      const titleLinesForCard = textLines(card.title, titleMaxUnits);
      const bodyMaxUnits = unitsForPx(cardW - 40, 21, 8);
      const bodyLines = (card.lines || []).flatMap((line) => textLines(line, bodyMaxUnits));
      const bodyStartY = cardY + 42 + (titleLinesForCard.length - 1) * 24 * 1.32 + 34;
      const requiredCardH = Math.ceil(bodyStartY - cardY + Math.max(1, bodyLines.length) * 21 * 1.32 + 22);
      const cardH = Math.min(shared.h - 80, Math.max(118, requiredCardH));
      if (titleLinesForCard.length > 2) {
        warn("shared-title-wrap", `Shared card "${card.title}" title wraps to more than two lines.`);
      }
      if (requiredCardH > cardH) {
        warn("shared-overflow", `Shared card "${card.title}" content needs ${requiredCardH}px but only ${cardH}px is available.`);
      }
      parts.push(`<g>`);
      parts.push(rect({ x, y: cardY, w: cardW, h: cardH, rx: theme.radii.shared, fill: cardFill, stroke: cardStroke, sw: 3 }));
      parts.push(text({ x: x + 28, y: cardY + 42, value: card.title, size: 24, weight: 850, fill: cardStroke, anchor: "start", maxUnits: titleMaxUnits }));
      bodyLines.forEach((line, lineIndex) => {
        parts.push(text({
          x: x + cardW / 2,
          y: bodyStartY + lineIndex * 28,
          value: line,
          size: 21,
          weight: 650,
          fill: theme.body,
          maxUnits: bodyMaxUnits + 2,
        }));
      });
      parts.push(`</g>`);
    });
  }

  if (spec.footer) {
    parts.push(rect({ ...footer, rx: theme.radii.footer, fill: theme.footerFill, stroke: theme.canvasStroke, sw: 2 }));
    parts.push(text({ x: width / 2, y: footer.y + 31, value: spec.footer, size: 24, weight: 650, fill: theme.muted, maxUnits: footerMaxUnits }));
  }

  parts.push(`</svg>`);
  return { svg: parts.join("\n"), warnings };
}

function baseParts({ spec, width, height, theme, warnings, titleSize = 56 }) {
  const parts = [];
  const titleMaxUnits = unitsForPx(width - 260, titleSize, 18);
  const subtitleMaxUnits = unitsForPx(width - 320, 28, 24);
  const titleLines = textLines(spec.title, titleMaxUnits);
  const subtitleLines = spec.subtitle ? textLines(spec.subtitle, subtitleMaxUnits) : [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  if (titleLines.length > 1) warn("title-wrap", `Title wraps to ${titleLines.length} lines; shorten it or increase width.`);
  if (subtitleLines.length > 2) warn("subtitle-wrap", `Subtitle wraps to ${subtitleLines.length} lines; shorten it or increase width.`);
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(`<defs>`);
  parts.push(`<filter id="softShadow" x="-8%" y="-8%" width="116%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="${theme.shadow}" flood-opacity="${theme.shadowOpacity}"/></filter>`);
  parts.push(`<marker id="arrow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" orient="auto"><path d="M 1 1 L 11 6 L 1 11 Z" fill="${theme.arrow}"/></marker>`);
  parts.push(`</defs>`);
  parts.push(rect({ x: 0, y: 0, w: width, h: height, rx: 0, fill: theme.background, stroke: theme.background, sw: 0 }));
  parts.push(rect({ x: 70, y: 48, w: width - 140, h: height - 96, rx: theme.radii.outer, fill: theme.canvasFill, stroke: theme.canvasStroke, sw: 3 }));
  parts.push(text({ x: width / 2, y: 120, value: spec.title, size: titleSize, weight: 850, fill: theme.title, maxUnits: titleMaxUnits }));
  if (spec.subtitle) {
    parts.push(text({ x: width / 2, y: 176, value: spec.subtitle, size: 28, weight: 600, fill: theme.subtitle, maxUnits: subtitleMaxUnits }));
  }
  return parts;
}

function footerParts({ spec, width, height, theme, warnings }) {
  if (!spec.footer) return [];
  const footer = { x: 250, y: height - 150, w: width - 500, h: 48 };
  const footerMaxUnits = unitsForPx(footer.w - 80, 24, 20);
  if (textLines(spec.footer, footerMaxUnits).length > 1) {
    warnings.push("[footer-wrap] Footer wraps to multiple lines but the footer band is single-line height.");
  }
  return [
    rect({ ...footer, rx: theme.radii.footer, fill: theme.footerFill, stroke: theme.canvasStroke, sw: 2 }),
    text({ x: width / 2, y: footer.y + 31, value: spec.footer, size: 24, weight: 650, fill: theme.muted, maxUnits: footerMaxUnits }),
  ];
}

function renderFlowSvg(spec, width, height) {
  const warnings = [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  const theme = resolveTheme(spec.style);
  const preserveColors = shouldPreserveColors(spec);
  const steps = spec.steps || (spec.columns || []).map((col) => ({
    label: col.title,
    desc: col.note || (col.items || []).map((item) => item.label).join(" / "),
    color: col.color,
    fill: col.fill,
  }));
  if (steps.length < 2) warn("template-data", "Flow template needs at least two steps.");
  if (steps.length > 7) warn("flow-too-many", "Flow template works best with 3-7 steps; split the diagram if there are more.");
  const parts = baseParts({ spec, width, height, theme, warnings });
  const area = { x: 150, y: 260, w: width - 300, h: height - 480 };
  parts.push(rect({ ...area, rx: theme.radii.panel, fill: theme.mainFill, stroke: theme.mainStroke, sw: 2 }));
  const n = Math.max(1, steps.length);
  const gap = Math.max(42, width * 0.022);
  const cardW = Math.floor((area.w - 120 - gap * (n - 1)) / n);
  const cardH = Math.min(270, area.h - 160);
  const y = area.y + 130;
  if (cardW < 230) warn("flow-card-narrow", "Flow cards are too narrow; reduce steps or widen the canvas.");
  steps.forEach((step, index) => {
    const color = preserveColors && step.color ? step.color : pick(theme.columnColors, index);
    const fill = preserveColors && step.fill ? step.fill : pick(theme.columnFills, index);
    const x = area.x + 60 + index * (cardW + gap);
    if (textWidthUnits(step.label) > 18) warn("flow-label-long", `Step "${step.label}" is too verbose for a flow label.`);
    parts.push(`<g filter="url(#softShadow)">`);
    parts.push(rect({ x, y, w: cardW, h: cardH, rx: theme.radii.column, fill, stroke: color, sw: 3 }));
    parts.push(`<circle cx="${x + cardW / 2}" cy="${y - 38}" r="34" fill="${color}"/>`);
    parts.push(text({ x: x + cardW / 2, y: y - 27, value: String(index + 1), size: 30, weight: 850, fill: "#fff", maxUnits: 2 }));
    parts.push(text({ x: x + cardW / 2, y: y + 76, value: step.label, size: 32, weight: 850, fill: color, maxUnits: unitsForPx(cardW - 56, 32, 8) }));
    if (step.desc) {
      parts.push(text({ x: x + cardW / 2, y: y + 138, value: step.desc, size: 22, weight: 650, fill: theme.body, maxUnits: unitsForPx(cardW - 64, 22, 10) }));
    }
    parts.push(`</g>`);
    if (index < steps.length - 1) {
      const ax1 = x + cardW + 12;
      const ax2 = x + cardW + gap - 16;
      parts.push(`<path d="M ${ax1} ${y + cardH / 2} L ${ax2} ${y + cardH / 2}" fill="none" stroke="${theme.arrow}" stroke-width="5" marker-end="url(#arrow)"/>`);
    }
  });
  parts.push(...footerParts({ spec, width, height, theme, warnings }));
  parts.push(`</svg>`);
  return { svg: parts.join("\n"), warnings };
}

function renderMatrixSvg(spec, width, height) {
  const warnings = [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  const theme = resolveTheme(spec.style);
  const preserveColors = shouldPreserveColors(spec);
  const headers = spec.matrixColumns || spec.headers || ["风险来源", "可能影响", "已有控制", "仍需关注"];
  const rows = spec.rows || (spec.columns || []).map((col) => ({
    label: col.title,
    cells: [col.note || "", ...(col.items || []).slice(0, headers.length - 1).map((item) => item.desc || item.label)],
  }));
  if (headers.length < 2 || rows.length < 1) warn("template-data", "Matrix template needs headers and rows.");
  if (headers.length > 5) warn("matrix-too-wide", "Matrix templates should use no more than five columns.");
  if (rows.length > 6) warn("matrix-too-tall", "Matrix templates should use no more than six rows for document readability.");
  const parts = baseParts({ spec, width, height, theme, warnings, titleSize: 52 });
  const area = { x: 150, y: 245, w: width - 300, h: height - 430 };
  parts.push(rect({ ...area, rx: theme.radii.panel, fill: theme.mainFill, stroke: theme.mainStroke, sw: 2 }));
  const labelW = Math.max(250, Math.floor(area.w * 0.18));
  const colW = Math.floor((area.w - labelW - 80) / headers.length);
  const rowH = Math.floor((area.h - 130) / Math.max(1, rows.length));
  if (rowH < 110) warn("matrix-row-short", "Matrix rows are too short; reduce rows or increase height.");
  const startX = area.x + 40;
  const startY = area.y + 80;
  parts.push(rect({ x: startX, y: startY, w: labelW, h: 64, rx: 10, fill: theme.sharedFill, stroke: theme.mainStroke, sw: 2 }));
  parts.push(text({ x: startX + labelW / 2, y: startY + 41, value: spec.rowHeader || "对象", size: 24, weight: 850, fill: theme.title, maxUnits: unitsForPx(labelW - 30, 24, 6) }));
  headers.forEach((header, index) => {
    const x = startX + labelW + index * colW;
    const color = pick(theme.columnColors, index);
    parts.push(rect({ x, y: startY, w: colW, h: 64, rx: 10, fill: pick(theme.columnFills, index), stroke: color, sw: 2.5 }));
    parts.push(text({ x: x + colW / 2, y: startY + 41, value: header, size: 23, weight: 850, fill: color, maxUnits: unitsForPx(colW - 28, 23, 6) }));
  });
  rows.forEach((row, rowIndex) => {
    const y = startY + 78 + rowIndex * rowH;
    const color = preserveColors && row.color ? row.color : pick(theme.columnColors, rowIndex);
    parts.push(rect({ x: startX, y, w: labelW, h: rowH - 12, rx: 10, fill: pick(theme.sharedFills, rowIndex), stroke: color, sw: 2.5 }));
    parts.push(text({ x: startX + labelW / 2, y: y + rowH / 2, value: row.label, size: 24, weight: 850, fill: color, maxUnits: unitsForPx(labelW - 34, 24, 6) }));
    headers.forEach((_, colIndex) => {
      const x = startX + labelW + colIndex * colW;
      const content = row.cells?.[colIndex] || "";
      if (textWidthUnits(content) > 42) warn("matrix-cell-long", `Cell in row "${row.label}" is too verbose.`);
      parts.push(rect({ x, y, w: colW, h: rowH - 12, rx: 10, fill: "#ffffff", stroke: theme.mainStroke, sw: 1.6 }));
      parts.push(text({ x: x + colW / 2, y: y + 42, value: content, size: 21, weight: 650, fill: theme.body, maxUnits: unitsForPx(colW - 34, 21, 8) }));
    });
  });
  parts.push(...footerParts({ spec, width, height, theme, warnings }));
  parts.push(`</svg>`);
  return { svg: parts.join("\n"), warnings };
}

function renderHubSvg(spec, width, height) {
  const warnings = [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  const theme = resolveTheme(spec.style);
  const preserveColors = shouldPreserveColors(spec);
  const nodes = spec.nodes || (spec.columns || []).flatMap((col) => (col.items || []).map((item) => ({ ...item, group: col.title, color: col.color })));
  const center = spec.center || { label: spec.hubTitle || "核心能力", desc: spec.hubDesc || "统一收口" };
  if (nodes.length > 10) warn("hub-too-many", "Hub template works best with 4-10 surrounding nodes.");
  const parts = baseParts({ spec, width, height, theme, warnings });
  const area = { x: 150, y: 245, w: width - 300, h: height - 430 };
  parts.push(rect({ ...area, rx: theme.radii.panel, fill: theme.mainFill, stroke: theme.mainStroke, sw: 2 }));
  const cx = width / 2;
  const cy = area.y + area.h / 2 + 20;
  const centerW = Math.min(480, area.w * 0.22);
  const centerH = 190;
  const radiusX = area.w * 0.38;
  const radiusY = area.h * 0.34;
  const cardW = Math.min(360, Math.max(250, area.w * 0.16));
  const cardH = 128;
  const connectionParts = [];
  const nodeParts = [];
  nodes.forEach((node, index) => {
    const angle = (-90 + index * (360 / Math.max(1, nodes.length))) * Math.PI / 180;
    const x = cx + Math.cos(angle) * radiusX - cardW / 2;
    const y = cy + Math.sin(angle) * radiusY - cardH / 2;
    const nodeCx = x + cardW / 2;
    const nodeCy = y + cardH / 2;
    const dx = nodeCx - cx;
    const dy = nodeCy - cy;
    const centerScale = 1 / Math.max(Math.abs(dx) / (centerW / 2), Math.abs(dy) / (centerH / 2), 1);
    const nodeScale = 1 / Math.max(Math.abs(dx) / (cardW / 2), Math.abs(dy) / (cardH / 2), 1);
    const startX = cx + dx * centerScale;
    const startY = cy + dy * centerScale;
    const endX = nodeCx - dx * nodeScale;
    const endY = nodeCy - dy * nodeScale;
    const color = preserveColors && node.color ? node.color : pick(theme.columnColors, index);
    const fill = preserveColors && node.fill ? node.fill : pick(theme.columnFills, index);
    connectionParts.push(`<path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}" stroke="${theme.arrow}" stroke-width="3" stroke-dasharray="8 8" fill="none"/>`);
    nodeParts.push(rect({ x, y, w: cardW, h: cardH, rx: theme.radii.item, fill, stroke: color, sw: 2.8 }));
    nodeParts.push(text({ x: x + cardW / 2, y: y + 45, value: node.label, size: 24, weight: 850, fill: color, maxUnits: unitsForPx(cardW - 34, 24, 8) }));
    if (node.desc) nodeParts.push(text({ x: x + cardW / 2, y: y + 86, value: node.desc, size: 18, weight: 650, fill: theme.body, maxUnits: unitsForPx(cardW - 34, 18, 8) }));
  });
  parts.push(...connectionParts);
  parts.push(`<g filter="url(#softShadow)">`);
  parts.push(rect({ x: cx - centerW / 2, y: cy - centerH / 2, w: centerW, h: centerH, rx: theme.radii.column, fill: theme.canvasFill, stroke: theme.title, sw: 4 }));
  parts.push(text({ x: cx, y: cy - 18, value: center.label, size: 34, weight: 900, fill: theme.title, maxUnits: unitsForPx(centerW - 60, 34, 8) }));
  if (center.desc) parts.push(text({ x: cx, y: cy + 38, value: center.desc, size: 22, weight: 650, fill: theme.muted, maxUnits: unitsForPx(centerW - 60, 22, 8) }));
  parts.push(`</g>`);
  parts.push(...nodeParts);
  parts.push(...footerParts({ spec, width, height, theme, warnings }));
  parts.push(`</svg>`);
  return { svg: parts.join("\n"), warnings };
}

function renderSwimlaneSvg(spec, width, height) {
  const warnings = [];
  const warn = (type, message) => warnings.push(`[${type}] ${message}`);
  const theme = resolveTheme(spec.style);
  const preserveColors = shouldPreserveColors(spec);
  const lanes = spec.lanes || (spec.columns || []).map((col) => ({ title: col.title, note: col.note, color: col.color, items: col.items || [] }));
  if (lanes.length > 5) warn("swimlane-too-many", "Swimlane template works best with no more than five lanes.");
  const parts = baseParts({ spec, width, height, theme, warnings });
  const area = { x: 150, y: 240, w: width - 300, h: height - 420 };
  parts.push(rect({ ...area, rx: theme.radii.panel, fill: theme.mainFill, stroke: theme.mainStroke, sw: 2 }));
  const laneH = Math.floor((area.h - 60) / Math.max(1, lanes.length));
  if (laneH < 150) warn("swimlane-short", "Swimlanes are too short; reduce lanes or increase height.");
  lanes.forEach((lane, laneIndex) => {
    const y = area.y + 30 + laneIndex * laneH;
    const color = preserveColors && lane.color ? lane.color : pick(theme.columnColors, laneIndex);
    const labelW = Math.max(260, Math.floor(area.w * 0.15));
    const items = lane.items || [];
    const itemGap = 34;
    const itemW = Math.floor((area.w - labelW - 80 - itemGap * Math.max(0, items.length - 1)) / Math.max(1, items.length));
    if (items.length > 5) warn("swimlane-items", `Lane "${lane.title}" has too many items.`);
    parts.push(rect({ x: area.x + 30, y, w: area.w - 60, h: laneH - 16, rx: theme.radii.column, fill: pick(theme.columnFills, laneIndex), stroke: color, sw: 2.5 }));
    parts.push(text({ x: area.x + 55, y: y + 55, value: lane.title, size: 26, weight: 900, fill: color, anchor: "start", maxUnits: unitsForPx(labelW - 40, 26, 6) }));
    if (lane.note) parts.push(text({ x: area.x + 55, y: y + 94, value: lane.note, size: 18, weight: 650, fill: theme.muted, anchor: "start", maxUnits: unitsForPx(labelW - 40, 18, 6) }));
    items.forEach((item, itemIndex) => {
      const x = area.x + 40 + labelW + itemIndex * (itemW + itemGap);
      const itemY = y + 30;
      const itemColor = preserveColors && item.stroke ? item.stroke : color;
      parts.push(itemBox({ x, y: itemY, w: itemW, item, defaultStroke: itemColor, theme, preserveColors }));
      if (itemIndex < items.length - 1) {
        parts.push(`<path d="M ${x + itemW + 8} ${itemY + 48} L ${x + itemW + itemGap - 8} ${itemY + 48}" fill="none" stroke="${theme.arrow}" stroke-width="3" marker-end="url(#arrow)"/>`);
      }
    });
  });
  parts.push(...footerParts({ spec, width, height, theme, warnings }));
  parts.push(`</svg>`);
  return { svg: parts.join("\n"), warnings };
}

function renderSvg(spec, width, height) {
  const template = spec.template || "layered";
  if (template === "flow" || template === "lifecycle") return renderFlowSvg(spec, width, height);
  if (template === "matrix" || template === "table") return renderMatrixSvg(spec, width, height);
  if (template === "hub" || template === "radial") return renderHubSvg(spec, width, height);
  if (template === "swimlane" || template === "lanes") return renderSwimlaneSvg(spec, width, height);
  if (template !== "layered") {
    const rendered = renderLayeredSvg(spec, width, height);
    rendered.warnings.unshift(`[unknown-template] Unknown template "${template}", falling back to layered.`);
    return rendered;
  }
  return renderLayeredSvg(spec, width, height);
}

function renderHtml(svg, width, height) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:white}svg{display:block;width:${width}px;height:${height}px}</style></head><body>${svg}</body></html>`;
}

function chromeCandidates() {
  if (process.env.CHROME_BIN) return [process.env.CHROME_BIN];
  return [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
  ];
}

function renderPng(htmlPath, pngPath, width, height) {
  for (const chrome of chromeCandidates()) {
    const result = spawnSync(chrome, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ], { encoding: "utf8" });
    if (result.status === 0 && fs.existsSync(pngPath)) return { chrome, stderr: result.stderr };
  }
  return null;
}

function main() {
  const args = parseArgs(process.argv);
  const spec = loadSpec(args);
  fs.mkdirSync(args.outputDir, { recursive: true });
  const base = path.join(args.outputDir, args.name);
  const svgPath = `${base}.svg`;
  const htmlPath = `${base}.html`;
  const pngPath = `${base}.png`;
  const rendered = renderSvg(spec, args.width, args.height);
  const svg = rendered.svg;
  const html = renderHtml(svg, args.width, args.height);
  fs.writeFileSync(svgPath, svg, "utf8");
  fs.writeFileSync(htmlPath, html, "utf8");

  let png = null;
  if (args.png) png = renderPng(path.resolve(htmlPath), path.resolve(pngPath), args.width, args.height);

  const output = {
    svg: svgPath,
    html: htmlPath,
    png: png && fs.existsSync(pngPath) ? pngPath : null,
    template: spec.template || "layered",
    style: spec.style || "classic",
    warnings: rendered.warnings,
  };
  console.log(JSON.stringify(output, null, 2));
  if (args.png && !output.png) {
    console.error("PNG export skipped: Chrome/Chromium was not found or failed to render.");
    process.exitCode = 2;
  }
  if (args.strict && rendered.warnings.length > 0 && !process.exitCode) {
    console.error(`Layout warnings detected in strict mode: ${rendered.warnings.length}`);
    process.exitCode = 3;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
