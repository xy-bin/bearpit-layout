/* 熊坑落位核心算法：从网站 bear pit 核心逻辑移植到小程序本地运行 */

function cheb(gx, gy) {
  return Math.max(Math.abs(gx), Math.abs(gy));
}

function key(gx, gy) {
  return gx + ',' + gy;
}

function buildSeats(rings, blockedKeys) {
  var blocked = {};
  (blockedKeys || []).forEach(function (k) { blocked[k] = true; });
  var seats = [];
  for (var gx = -rings; gx <= rings; gx++) {
    for (var gy = -rings; gy <= rings; gy++) {
      if (cheb(gx, gy) > rings) continue;
      if (gx === 0 && gy === 0) continue;
      if (blocked[key(gx, gy)]) continue;
      seats.push({ gx: gx, gy: gy, ring: cheb(gx, gy), ang: Math.atan2(gy, gx) });
    }
  }
  seats.sort(function (a, b) {
    return a.ring - b.ring || a.ang - b.ang;
  });
  return seats;
}

function buildBlocks(rings, blockedKeys) {
  var blocked = {};
  (blockedKeys || []).forEach(function (k) { blocked[k] = true; });
  var seats = [];
  for (var gx = -rings; gx <= rings - 1; gx++) {
    for (var gy = -rings; gy <= rings - 1; gy++) {
      var ok = true;
      var offsets = [[0, 0], [1, 0], [0, 1], [1, 1]];
      for (var i = 0; i < offsets.length; i++) {
        var tx = gx + offsets[i][0];
        var ty = gy + offsets[i][1];
        if (cheb(tx, ty) > rings || blocked[key(tx, ty)]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      seats.push({
        gx: gx,
        gy: gy,
        ring: Math.round(Math.max(Math.abs(gx + 0.5), Math.abs(gy + 0.5))),
        ang: Math.atan2(gy + 0.5, gx + 0.5)
      });
    }
  }
  seats.sort(function (a, b) {
    return a.ring - b.ring || a.ang - b.ang;
  });
  return seats;
}

function autoRingsFor(count, blockedKeys, maxRings) {
  var max = maxRings || 10;
  for (var r = 1; r <= max; r++) {
    if (buildSeats(r, blockedKeys).length >= count) return r;
  }
  return max;
}

function assignSeats(members, seats, center) {
  var distOf = function (m) {
    if (m.x == null || m.y == null) return Infinity;
    return Math.hypot(m.x - center.x, m.y - center.y);
  };
  var order = members.map(function (m, i) {
    return { m: m, i: i, d: distOf(m) };
  });
  order.sort(function (a, b) {
    if (!!a.m.flag !== !!b.m.flag) return a.m.flag ? -1 : 1;
    if (a.d !== b.d) return a.d - b.d;
    return a.i - b.i;
  });
  var result = new Array(members.length);
  order.forEach(function (item, idx) {
    var s = seats[idx];
    result[item.i] = s
      ? { gx: s.gx, gy: s.gy, ring: s.ring }
      : null;
  });
  return result;
}

function findCoord(line) {
  var re = /(\d{3,4})\s*([,，、]|\s+)\s*(\d{3,4})/g;
  var m;
  while ((m = re.exec(line)) !== null) {
    var before = m.index > 0 ? line.charAt(m.index - 1) : '';
    var after = line.charAt(m.index + m[0].length) || '';
    if (/\d/.test(before) || /\d/.test(after)) continue;
    return {
      x: parseInt(m[1], 10),
      y: parseInt(m[3], 10),
      start: m.index,
      end: m.index + m[0].length
    };
  }
  return null;
}

function parseRoster(text) {
  var out = [];
  String(text || '').split(/\r?\n/).forEach(function (raw) {
    var line = raw.replace(/\u3000/g, ' ').trim();
    if (!line) return;
    var flag = /^[★☆*·•✪]/.test(line) || /(旗|管理|车头|队长)/.test(line);
    line = line.replace(/^[★☆*·•✪]+\s*/, '');
    var coord = findCoord(line);
    var x = null;
    var y = null;
    var name = line;
    if (coord) {
      x = coord.x;
      y = coord.y;
      name = line.slice(0, coord.start) + ' ' + line.slice(coord.end);
    }
    name = name.replace(/[()（）\[\]【】]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[-—–:：,，\s]+|[-—–:：,，\s]+$/g, '')
      .trim();
    if (!name) return;
    out.push({ name: name, x: x, y: y, flag: flag });
  });
  return out;
}

function csvRows(text) {
  var s = String(text == null ? '' : text).replace(/^\uFEFF/, '');
  var rows = [];
  var row = [];
  var cell = '';
  var quoted = false;
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    if (quoted) {
      if (ch === '"') {
        if (s.charAt(i + 1) === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
      continue;
    }
    if (ch === ',') {
      row.push(cell);
      cell = '';
      continue;
    }
    if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }
    if (ch === '\r') continue;
    cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(function (r) {
    return r.some(function (c) { return String(c).trim() !== ''; });
  });
}

function csvCell(v) {
  var s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

var LAYOUT_HEADERS = ['序号', '游戏名称', '布局分类', '目标X', '目标Y', '圈层', '距离熊坑',
  '备注', '占地格1', '占地格2', '占地格3', '占地格4', '对象类型', '占地数量'];

function parseLayout(csv, centerX, centerY) {
  var rows = csvRows(csv);
  if (rows.length < 2) return [];
  var header = rows[0].map(function (h) { return String(h).replace(/\s/g, ''); });
  var col = function () {
    var keys = Array.prototype.slice.call(arguments);
    for (var k = 0; k < keys.length; k++) {
      var idx = -1;
      for (var i = 0; i < header.length; i++) {
        if (header[i].toUpperCase().indexOf(keys[k].toUpperCase()) >= 0) {
          idx = i;
          break;
        }
      }
      if (idx >= 0) return idx;
    }
    return -1;
  };
  var iName = col('游戏名称', '名称');
  var iCat = col('布局分类', '分类');
  var iX = col('目标X');
  var iY = col('目标Y');
  var iNote = col('备注');
  var iType = col('对象类型');
  var iCells = [col('占地格1'), col('占地格2'), col('占地格3'), col('占地格4')];

  var out = [];
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var g = function (i) {
      return i >= 0 && row[i] != null ? String(row[i]).trim() : '';
    };
    var name = g(iName);
    var x = parseInt(g(iX), 10);
    var y = parseInt(g(iY), 10);
    if (!name || !(x > 0) || !(y > 0)) continue;
    var type = g(iType);
    var note = g(iNote);
    var cells = [];
    iCells.forEach(function (ci) {
      var s = g(ci);
      if (!s || s.indexOf(',') < 0) return;
      var parts = s.split(',');
      var cx = parseInt(parts[0], 10);
      var cy = parseInt(parts[1], 10);
      if (isNaN(cx) || isNaN(cy)) return;
      cells.push({ x: cx, y: cy, gx: cx - centerX, gy: cy - centerY });
    });
    if (!cells.length) {
      var n = /矿/.test(type) || /旗/.test(type) ? 1 : 4;
      for (var c = 0; c < n; c++) {
        var dx = n === 4 ? c % 2 : 0;
        var dy = n === 4 ? Math.floor(c / 2) : 0;
        cells.push({ x: x + dx, y: y + dy, gx: x + dx - centerX, gy: y + dy - centerY });
      }
    }
    out.push({
      id: 'L' + r,
      name: name,
      cat: g(iCat),
      x: x,
      y: y,
      type: type,
      note: note,
      cells: cells
    });
  }
  return out;
}

function formatLayoutCSV(rows) {
  var out = [LAYOUT_HEADERS.join(',')];
  (rows || []).forEach(function (r, i) {
    var cells = r.cells || [];
    out.push([
      i + 1,
      r.name,
      r.cat,
      r.x,
      r.y,
      r.ring,
      r.dist,
      r.note,
      cells[0] ? key(cells[0].x, cells[0].y) : '',
      cells[1] ? key(cells[1].x, cells[1].y) : '',
      cells[2] ? key(cells[2].x, cells[2].y) : '',
      cells[3] ? key(cells[3].x, cells[3].y) : '',
      r.type,
      r.n != null ? r.n : (cells.length || 1)
    ].map(csvCell).join(','));
  });
  return '\uFEFF' + out.join('\r\n') + '\r\n';
}

function calculate(centerX, centerY, rosterText, mode, rings, layoutRows) {
  var members = parseRoster(rosterText);
  var blockedKeys = [];
  (layoutRows || []).forEach(function (row) {
    (row.cells || []).forEach(function (c) {
      blockedKeys.push(key(c.gx, c.gy));
    });
  });
  var seats = mode === 'town'
    ? buildBlocks(rings, blockedKeys)
    : buildSeats(rings, blockedKeys);
  var assigned = assignSeats(members, seats, { x: centerX, y: centerY });
  var result = [];
  members.forEach(function (m, i) {
    var s = assigned[i];
    if (!s) return;
    var x = centerX + s.gx;
    var y = centerY + s.gy;
    var cells = [];
    var n = mode === 'town' ? 4 : 1;
    for (var c = 0; c < n; c++) {
      var dx = n === 4 ? c % 2 : 0;
      var dy = n === 4 ? Math.floor(c / 2) : 0;
      cells.push({ x: x + dx, y: y + dy, gx: s.gx + dx, gy: s.gy + dy });
    }
    result.push({
      id: 'R' + i,
      name: m.name,
      cat: mode === 'town' ? (m.flag ? '旗子' : '车身') : '旗子',
      x: x,
      y: y,
      gx: s.gx,
      gy: s.gy,
      ring: s.ring,
      dist: Math.hypot(s.gx, s.gy),
      note: '',
      type: mode === 'town' ? '城镇' : '联盟旗子',
      n: n,
      cells: cells
    });
  });
  return { members: members, rows: result };
}

module.exports = {
  cheb: cheb,
  key: key,
  buildSeats: buildSeats,
  buildBlocks: buildBlocks,
  autoRingsFor: autoRingsFor,
  assignSeats: assignSeats,
  parseRoster: parseRoster,
  csvRows: csvRows,
  parseLayout: parseLayout,
  formatLayoutCSV: formatLayoutCSV,
  calculate: calculate,
  LAYOUT_HEADERS: LAYOUT_HEADERS
};
