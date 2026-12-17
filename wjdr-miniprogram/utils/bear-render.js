/* 熊坑「导出图」渲染引擎
 * 移植自网站 bearpit/app.js 的 exportPNG + drawScene（只读部分）。
 * 输出一张与网站导出图一致的深色布局图，不含任何交互态（hover/drag/select）。
 */
var TILE_W = 78;
var TILE_H = 39;
var PIT_HALF = 1; // 熊坑 3×3
var FONT = 'sans-serif';
var MONO = 'monospace';

var C = {
  emptyFill: 'rgba(14,30,40,0.88)', emptyStroke: 'rgba(58,140,160,0.26)',
  pitFill: '#f0c34a', pitStroke: '#ffe9a8', pitText: '#2a1c00',
  flagFill: 'rgba(88,58,160,0.45)', flagStroke: 'rgba(160,120,255,0.8)', flagText: '#d9caff',
  mineFill: 'rgba(220,60,60,0.38)', mineStroke: 'rgba(255,110,110,0.85)', mineText: '#ffd9d9',
  disFill: 'rgba(110,40,40,0.35)', disStroke: 'rgba(255,120,120,0.45)',
  coordText: 'rgba(159,232,255,0.5)'
};

var CATS = {
  '地球': { fill: 'rgba(62,132,244,0.30)', stroke: 'rgba(112,172,255,0.78)', text: '#cfe2ff' },
  '陨石': { fill: 'rgba(236,188,62,0.30)', stroke: 'rgba(255,216,110,0.80)', text: '#ffeec2' },
  '车身': { fill: 'rgba(56,200,112,0.30)', stroke: 'rgba(108,236,160,0.78)', text: '#c9ffdc' },
  '预留': { fill: 'rgba(70,90,105,0.30)', stroke: 'rgba(120,150,170,0.5)', text: '#aebfcc' }
};

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function cheb(gx, gy) { return Math.max(Math.abs(gx), Math.abs(gy)); }

function diamondPath(ctx, x, y, hx, hy) {
  ctx.beginPath();
  ctx.moveTo(x, y - hy);
  ctx.lineTo(x + hx, y);
  ctx.lineTo(x, y + hy);
  ctx.lineTo(x - hx, y);
  ctx.closePath();
}

function tileCenter(gx, gy, v) {
  return {
    sx: v.ox + (gx - gy) * v.tw / 2,
    sy: v.oy - (gx + gy) * v.th / 2
  };
}

function fitText(ctx, text, maxW) {
  var s = String(text || '');
  if (!ctx.measureText) return s;
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
}

/* 计算导出图尺寸（对齐网站 exportPNG） */
function geometry(opts) {
  var rings = opts.rings || 8;
  var members = opts.members || [];
  var sceneW = (2 * rings + 1) * TILE_W;
  var sceneH = (2 * rings + 1) * TILE_H;
  var listLen = members.length;
  var colCount = listLen > 60 ? 2 : 1;
  var sidebarW = colCount === 2 ? 330 : 225;
  var padX = 56;
  var topH = 104;
  var botH = 86;
  var W = Math.max(padX * 2 + sidebarW + sceneW, 1100);
  var H = topH + sceneH + botH;
  return {
    rings: rings, padX: padX, topH: topH, botH: botH,
    sceneW: sceneW, sceneH: sceneH, sidebarW: sidebarW,
    colCount: colCount, W: W, H: H,
    ox: padX + sidebarW + sceneW / 2,
    oy: topH + sceneH / 2
  };
}

/* 主渲染：ctx 为小程序 canvas 2d 上下文，坐标系已按 dpr scale 过 */
function render(ctx, opts) {
  var g = geometry(opts);
  var members = opts.members || [];   // {name, cat, gx, gy, flag}
  var mines = opts.mines || [];       // {gx, gy}
  var flags = opts.flags || [];       // {gx, gy}
  var center = opts.center || { x: 628, y: 523 };
  var showCoords = opts.showCoords !== false;
  var v = { tw: TILE_W, th: TILE_H, ox: g.ox, oy: g.oy };
  var r = g.rings;

  /* 背景：深色径向渐变 */
  var grad = ctx.createRadialGradient
    ? ctx.createRadialGradient(g.W / 2, g.topH + g.sceneH / 2, 60, g.W / 2, g.topH + g.sceneH / 2, Math.max(g.W, g.H) * 0.75)
    : null;
  if (grad) {
    grad.addColorStop(0, '#0e2130');
    grad.addColorStop(0.55, '#08131c');
    grad.addColorStop(1, '#050b11');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#08131c';
  }
  ctx.fillRect(0, 0, g.W, g.H);

  /* 标题栏 */
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px ' + FONT;
  ctx.fillText('联盟熊坑布局规划', g.padX, 46);
  ctx.fillStyle = '#8fa3b0';
  ctx.font = '13px ' + MONO;
  ctx.fillText(
    '熊坑中心 ' + center.x + ',' + center.y +
    '   ·   已布置 ' + members.length + ' / ' + members.length +
    '   ·   联盟旗 ' + flags.length +
    '   ·   1坐标=1格 · 城镇2×2 · 旗子1格 · 熊坑3×3' +
    '   ·   圈数 ' + r,
    g.padX, 72
  );

  /* 成员占用索引：格 -> 成员 */
  var occ = {};
  members.forEach(function (m) {
    var x0 = m.gx, y0 = m.gy;
    [[x0, y0], [x0 + 1, y0], [x0, y0 + 1], [x0 + 1, y0 + 1]].forEach(function (p) {
      occ[p[0] + ',' + p[1]] = m;
    });
  });

  /* 第一层：空格 */
  for (var gx = -r; gx <= r; gx++) {
    for (var gy = -r; gy <= r; gy++) {
      if (cheb(gx, gy) > r) continue;
      if (cheb(gx, gy) <= PIT_HALF) continue;
      if (occ[gx + ',' + gy]) continue;
      var p = tileCenter(gx, gy, v);
      diamondPath(ctx, p.sx, p.sy, TILE_W / 2, TILE_H / 2);
      ctx.fillStyle = C.emptyFill;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = C.emptyStroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /* 第二层：熊坑 3×3 */
  diamondPath(ctx, v.ox, v.oy, TILE_W * (PIT_HALF + 0.5), TILE_H * (PIT_HALF + 0.5));
  ctx.fillStyle = C.pitFill;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = C.pitStroke;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = C.pitText;
  ctx.font = '700 ' + Math.round(TILE_H * 0.5) + 'px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('熊坑', v.ox, v.oy);

  /* 第三层：成员城镇 2×2 */
  members.forEach(function (m) {
    var sx = v.ox + (m.gx - m.gy) * TILE_W / 2;
    var sy = v.oy - (m.gx + m.gy + 1) * TILE_H / 2;
    var cc = CATS[m.cat] || CATS['车身'];
    diamondPath(ctx, sx, sy, TILE_W, TILE_H);
    ctx.fillStyle = cc.fill;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = cc.stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = cc.text;
    ctx.font = Math.round(TILE_H * 0.34) + 'px ' + FONT;
    ctx.fillText(fitText(ctx, m.name, TILE_W * 1.5), sx, sy + TILE_H * 0.04);
    if (showCoords) {
      ctx.fillStyle = C.coordText;
      ctx.font = Math.round(TILE_H * 0.22) + 'px ' + MONO;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText((center.x + m.gx) + ',' + (center.y + m.gy), sx + TILE_W * 0.78, sy + TILE_H * 0.72);
    }
  });

  /* 第三层半：联盟矿 2×2 */
  mines.forEach(function (m) {
    var sx = v.ox + (m.gx - m.gy) * TILE_W / 2;
    var sy = v.oy - (m.gx + m.gy + 1) * TILE_H / 2;
    diamondPath(ctx, sx, sy, TILE_W, TILE_H);
    ctx.fillStyle = C.mineFill;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = C.mineStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = C.mineText;
    ctx.font = 'bold ' + Math.round(TILE_H * 0.30) + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('联盟矿', sx, sy);
  });

  /* 第四层：联盟旗子 1 格 */
  flags.forEach(function (f) {
    var p = tileCenter(f.gx, f.gy, v);
    diamondPath(ctx, p.sx, p.sy, TILE_W / 2, TILE_H / 2);
    ctx.fillStyle = C.flagFill;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = C.flagStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = C.flagText;
    ctx.font = Math.round(TILE_H * 0.24) + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('旗', p.sx, p.sy);
  });

  /* 左侧成员坐标清单：按距坑心由近到远，>60 人分两列 */
  if (members.length) {
    var px = g.padX, py = g.topH + 6;
    var pw = g.sidebarW - 18, ph = g.sceneH - 12;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.fillStyle = 'rgba(10,24,33,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,140,160,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#9fe8ff';
    ctx.font = '700 13px ' + FONT;
    ctx.fillText('成员坐标', px + 14, py + 24);
    ctx.fillStyle = '#7d93a3';
    ctx.font = '10px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText('按距坑心由近到远 · 共 ' + members.length + ' 人', px + pw - 12, py + 24);
    ctx.strokeStyle = 'rgba(58,140,160,0.3)';
    ctx.beginPath();
    ctx.moveTo(px + 10, py + 33);
    ctx.lineTo(px + pw - 10, py + 33);
    ctx.stroke();

    var rowsPerCol = Math.ceil(members.length / g.colCount);
    var colW = (pw - 20) / g.colCount;
    var listTop = py + 42;
    var rowH = Math.min(18, (ph - 52) / Math.max(rowsPerCol, 1));
    var fs = clamp(Math.floor(rowH - 4), 8, 12);
    var nameW = colW * 0.56;

    members.forEach(function (m, i) {
      var col = Math.floor(i / rowsPerCol);
      var row = i % rowsPerCol;
      var x0 = px + 12 + col * colW;
      var y = listTop + row * rowH + rowH / 2;
      if (row % 2 === 1) {
        ctx.fillStyle = 'rgba(86,200,232,0.05)';
        ctx.fillRect(x0 - 4, y - rowH / 2 + 1, colW - 6, rowH - 2);
      }
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = fs + 'px ' + FONT;
      var nm = (m.flag ? '⚑ ' : '') + m.name;
      ctx.fillStyle = m.flag ? '#c4a6ff' : '#cfe3ee';
      ctx.fillText(fitText(ctx, nm, nameW), x0, y);
      ctx.textAlign = 'right';
      ctx.font = fs + 'px ' + MONO;
      ctx.fillStyle = '#9fe8ff';
      ctx.fillText((center.x + m.gx) + ',' + (center.y + m.gy), x0 + colW - 12, y);
    });
    ctx.restore();
  }

  /* 底部图例 */
  var legendY = g.topH + g.sceneH + 34;
  var lx = g.padX;
  var items = [
    { label: '熊坑(3×3)', color: C.pitStroke, bg: C.pitFill },
    { label: '联盟矿(2×2)', color: 'rgba(255,110,110,0.9)', bg: 'rgba(220,60,60,0.4)' },
    { label: '联盟旗子(1格)', color: 'rgba(160,120,255,0.9)', bg: 'rgba(88,58,160,0.6)' },
    { label: '城镇(2×2)', color: CATS['车身'].stroke, bg: CATS['车身'].fill },
    { label: '地球', color: CATS['地球'].stroke, bg: CATS['地球'].fill },
    { label: '预留', color: CATS['预留'].stroke, bg: CATS['预留'].fill }
  ];
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  items.forEach(function (it) {
    ctx.save();
    ctx.translate(lx + 6, legendY - 4);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = it.bg;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -5, 10, 10);
    ctx.restore();
    ctx.fillStyle = '#8fa3b0';
    ctx.font = '12px ' + FONT;
    ctx.fillText(it.label, lx + 18, legendY);
    lx += 18 + (ctx.measureText ? ctx.measureText(it.label).width : it.label.length * 12) + 20;
  });

  return g;
}

module.exports = { render: render, geometry: geometry, TILE_W: TILE_W, TILE_H: TILE_H };
