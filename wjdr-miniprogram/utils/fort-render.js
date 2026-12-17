/* 堡垒「导出图」渲染引擎
 * 移植自网站 fortress/app.js 的导出图片逻辑（btnExport），只读部分。
 * 默认导出列 al/fort/time/who（与网站一致），淡黄斑马纹 + 联盟色块 + 公告横幅 + 页脚署名。
 */

var FONT = 'sans-serif';
var AL_COLORS = ['#56c8e8', '#f0c34a', '#38c870', '#ff8fab', '#b48cff', '#ffa05c', '#7ad0ff', '#c0ff8c', '#ff7b6b', '#8ea9ff'];
var EXPORT_COLS = {
  al: { label: '联盟', w: 140 },
  fort: { label: '堡垒要塞', w: 240 },
  reward: { label: '奖励', w: 170 },
  time: { label: '时间', w: 160 },
  who: { label: '开集结人员', w: 324 }
};

function alColor(name) {
  var h = 0;
  for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AL_COLORS[h % AL_COLORS.length];
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* 计算导出图尺寸与列布局 */
function geometry(d) {
  var rows = d.rows || [];
  var activeCols = (Array.isArray(d.exportCols) && d.exportCols.length) ? d.exportCols : ['al', 'fort', 'time', 'who'];
  activeCols = activeCols.filter(function (k) { return EXPORT_COLS[k]; });
  var W = 920, pad = 28, rowH = 54, titleH = 100, headH = 56;
  var tableW = W - pad * 2;
  var baseSum = activeCols.reduce(function (s, k) { return s + EXPORT_COLS[k].w; }, 0);
  var cols = activeCols.map(function (k) { return EXPORT_COLS[k].w * tableW / baseSum; });
  var notice = d.notice || '';
  var foot = d.exp && d.exp.foot ? d.exp.foot : '';
  var H = titleH + headH + rows.length * rowH + (notice ? 68 : 20) + (foot ? 34 : 16);
  return {
    W: W, H: H, pad: pad, rowH: rowH, titleH: titleH, headH: headH,
    tableW: tableW, activeCols: activeCols, cols: cols, rows: rows,
    notice: notice, foot: foot
  };
}

/* 主渲染：ctx 为小程序 canvas 2d 上下文，坐标系已按 dpr scale 过 */
function render(ctx, d) {
  var g = geometry(d);
  var exp = d.exp || {};
  var W = g.W, H = g.H, pad = g.pad;

  // 背景
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // 标题栏（深蓝渐变）
  var grad = ctx.createLinearGradient ? ctx.createLinearGradient(0, 0, W, g.titleH) : null;
  if (grad) {
    grad.addColorStop(0, '#173f63');
    grad.addColorStop(1, '#2e75b6');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#2e75b6';
  }
  ctx.fillRect(0, 0, W, g.titleH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px ' + FONT;
  if (exp.title) ctx.fillText(exp.title, W / 2, g.titleH / 2 - 10);
  if (exp.sub) {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '14px ' + FONT;
    ctx.fillText(exp.sub, W / 2, g.titleH / 2 + 24);
  }

  // 表头
  var headY = g.titleH;
  var bodyTop = headY + g.headH;
  ctx.fillStyle = '#e8f2fb';
  ctx.fillRect(pad, headY, g.tableW, g.headH);
  ctx.fillStyle = '#2e75b6';
  ctx.fillRect(pad, bodyTop - 3, g.tableW, 3);
  ctx.fillStyle = '#12395c';
  ctx.font = 'bold 19px ' + FONT;
  var hx = pad;
  g.activeCols.forEach(function (k, i) {
    ctx.fillText(EXPORT_COLS[k].label, hx + g.cols[i] / 2, headY + g.headH / 2);
    hx += g.cols[i];
  });

  // 数据行（淡黄斑马纹）
  g.rows.forEach(function (r, ri) {
    var y = bodyTop + ri * g.rowH;
    ctx.fillStyle = ri % 2 ? '#fff2cc' : '#fff8e2';
    ctx.fillRect(pad, y, g.tableW, g.rowH);
    ctx.textBaseline = 'middle';
    var cx = pad;
    g.activeCols.forEach(function (key, ci) {
      var cw = g.cols[ci], mid = cx + cw / 2, vy = y + g.rowH / 2;
      ctx.textAlign = 'center';
      if (key === 'al') {
        if (r.al) {
          ctx.font = 'bold 19px ' + FONT;
          var tw = ctx.measureText ? ctx.measureText(r.al).width : r.al.length * 19;
          var total = 14 + 8 + tw;
          var sx = cx + (cw - total) / 2;
          ctx.fillStyle = alColor(r.al);
          rr(ctx, sx, vy - 7, 14, 14, 4);
          ctx.fill();
          ctx.fillStyle = '#1a1a1a';
          ctx.textAlign = 'left';
          ctx.fillText(r.al, sx + 22, vy);
        } else {
          ctx.fillStyle = '#9aa7b0';
          ctx.font = '18px ' + FONT;
          ctx.fillText('—', mid, vy);
        }
      } else if (key === 'fort') {
        ctx.fillStyle = '#1a1a1a';
        ctx.font = 'bold 19px ' + FONT;
        ctx.fillText(r.fort || '', mid, vy);
      } else if (key === 'time') {
        ctx.fillStyle = r.time ? '#7a4f01' : '#9aa7b0';
        ctx.font = 'bold 20px ' + FONT;
        ctx.fillText(r.time || '—', mid, vy);
      } else if (key === 'who') {
        ctx.fillStyle = r.who ? '#1a1a1a' : '#9aa7b0';
        ctx.font = '18px ' + FONT;
        ctx.fillText(r.who || '—', mid, vy);
      }
      cx += cw;
    });
  });

  // 内部网格线（浅金）
  ctx.strokeStyle = '#ecd9a0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (var i = 1; i < g.rows.length; i++) {
    var gy = bodyTop + i * g.rowH;
    ctx.moveTo(pad, gy); ctx.lineTo(pad + g.tableW, gy);
  }
  var lineX = pad;
  g.cols.slice(0, -1).forEach(function (w) {
    lineX += w;
    ctx.moveTo(lineX, bodyTop);
    ctx.lineTo(lineX, bodyTop + g.rows.length * g.rowH);
  });
  ctx.stroke();

  // 表格外框（蓝）
  ctx.strokeStyle = '#2e75b6';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, headY, g.tableW, g.headH + g.rows.length * g.rowH);

  // 公告（红字圆角横幅）
  var yCur = bodyTop + g.rows.length * g.rowH;
  if (g.notice) {
    var ny = yCur + 14, nh = 50;
    ctx.fillStyle = '#fdecec';
    rr(ctx, pad, ny, g.tableW, nh, 10);
    ctx.fill();
    ctx.strokeStyle = '#f3c1c1';
    ctx.lineWidth = 1.5;
    rr(ctx, pad, ny, g.tableW, nh, 10);
    ctx.stroke();
    ctx.fillStyle = '#d93025';
    ctx.font = 'bold 24px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(g.notice, W / 2, ny + nh / 2);
  }

  // 页脚（仅署名）
  if (g.foot) {
    ctx.fillStyle = '#9aa7b0';
    ctx.font = '13px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText(g.foot, W - pad, H - 16);
  }

  return g;
}

module.exports = { render: render, geometry: geometry };
