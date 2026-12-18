/* 4 款数值计算器核心算法（与视图无关，供页面复用） */
var LGEM = require('./calc-lgem-data.js');
var FIRE = require('./calc-fire-data.js');
var T11 = require('./calc-t11-data.js');
var EX = require('./calc-expert-data.js');

function fmtInt(v) {
  var n = Number(v) || 0;
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function fmtSmart(v, d) {
  var n = Number(v) || 0;
  d = d == null ? 2 : d;
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: d });
}
function fmtPct(v) {
  if (!v) return '0%';
  return (v * 100).toFixed(2).replace(/\.?0+$/, '') + '%';
}

/* ---------- 领主装备与宝石 ---------- */
function lgem() {
  var equip = LGEM.equipment || [];
  var gems = LGEM.gems || [];
  var equipBySeq = {};
  equip.forEach(function (e) { equipBySeq[e.seq] = e; });
  var gemByLv = {};
  gems.forEach(function (g) { gemByLv[g.lv] = g; });

  function calcEquip(fromSeq, toSeq, pieces) {
    pieces = Math.max(1, Math.round(Number(pieces) || 1));
    var from = equipBySeq[fromSeq], to = equipBySeq[toSeq];
    var alloy = 0, polish = 0, plan = 0, amber = 0;
    if (from && to && to.seq > from.seq) {
      equip.forEach(function (r) {
        if (r.seq > from.seq && r.seq <= to.seq) {
          alloy += r.alloy; polish += r.polish; plan += r.plan; amber += r.amber;
        }
      });
    }
    return {
      alloy: alloy * pieces, polish: polish * pieces, plan: plan * pieces, amber: amber * pieces,
      attrDelta: from && to ? (to.attr - from.attr) * 100 : 0,
      powerDelta: from && to ? to.power - from.power : 0,
      marchDelta: from && to ? to.march - from.march : 0,
      from: from, to: to, pieces: pieces,
      valid: !!(from && to), higher: !!(from && to && to.seq > from.seq)
    };
  }

  function calcGem(fromLv, toLv, pieces) {
    pieces = Math.max(1, Math.round(Number(pieces) || 1));
    var gf = Number(fromLv) || 1, gt = Number(toLv) || 1;
    var a = 0, b = 0, c = 0;
    if (gt > gf) {
      gems.forEach(function (g) {
        if (g.lv > gf && g.lv <= gt) { a += g.manual; b += g.blueprint; c += g.codex; }
      });
    }
    var from = gemByLv[gf], to = gemByLv[gt];
    return {
      manual: a * pieces, blueprint: b * pieces, codex: c * pieces,
      attrDelta: from && to ? (to.attr - from.attr) * 100 : 0,
      scoreFrom: from ? from.score : 0,
      scoreTo: to ? to.score : 0,
      scoreDelta: from && to ? to.score - from.score : 0,
      from: from, to: to, pieces: pieces, higher: gt > gf
    };
  }

  return {
    equipStages: equip.map(function (e) { return { v: e.seq, l: e.name }; }),
    gemLevels: gems.map(function (g) { return { v: g.lv, l: g.label }; }),
    calcEquip: calcEquip, calcGem: calcGem
  };
}

/* ---------- 火10建筑 ---------- */
var FIRE_STRUCT = [
  { key: 'furnace', name: '熔炉' }, { key: 'embassy', name: '大使馆' },
  { key: 'infirmary', name: '军医所' }, { key: 'command', name: '指挥部' },
  { key: 'shield', name: '盾兵营' }, { key: 'lancer', name: '矛兵营' },
  { key: 'marksman', name: '射手营' }, { key: 'academy', name: '战争学院' }
];
var FIRE_STAGES = [
  { start: 30, name: '30' }, { start: 35, name: '火一' }, { start: 40, name: '火二' },
  { start: 45, name: '火三' }, { start: 50, name: '火四' }, { start: 55, name: '火五' },
  { start: 60, name: '火六' }, { start: 65, name: '火七' }, { start: 70, name: '火八' },
  { start: 75, name: '火九' }, { start: 80, name: '火十' }
];
function fireLevelLabel(lv) {
  var cur = FIRE_STAGES[0];
  for (var i = 0; i < FIRE_STAGES.length; i++) {
    if (lv >= FIRE_STAGES[i].start) cur = FIRE_STAGES[i];
    else break;
  }
  var diff = lv - cur.start;
  return diff > 0 ? cur.name + '-' + diff : cur.name;
}
/* 熔炉火晶升级前置门槛（官方百科 / H5Joy / wjdrapp 三源核对一致）
   门槛卡在每级第一个小阶段 x-1；熔炉要升到目标级，必须通过此前全部门槛。
   gate=熔炉等级，embassy/barrackLevel=对应前置建筑须达到的等级。
   兵营轮换：矛 → 盾 → 射 → 矛 → 盾 → 射 → 矛 → 盾 → 射 */
var FIRE_GATES = [
  { gate: 36, label: '火一-1', embassy: 35, barrack: 'lancer',   barrackLevel: 35 },
  { gate: 41, label: '火二-1', embassy: 40, barrack: 'shield',   barrackLevel: 40 },
  { gate: 46, label: '火三-1', embassy: 45, barrack: 'marksman', barrackLevel: 45 },
  { gate: 51, label: '火四-1', embassy: 50, barrack: 'lancer',   barrackLevel: 50 },
  { gate: 56, label: '火五-1', embassy: 55, barrack: 'shield',   barrackLevel: 55 },
  { gate: 61, label: '火六-1', embassy: 60, barrack: 'marksman', barrackLevel: 60 },
  { gate: 66, label: '火七-1', embassy: 65, barrack: 'lancer',   barrackLevel: 65 },
  { gate: 71, label: '火八-1', embassy: 70, barrack: 'shield',   barrackLevel: 70 },
  { gate: 76, label: '火九-1', embassy: 75, barrack: 'marksman', barrackLevel: 75 }
];
var FIRE_PREREQ_KEYS = ['embassy', 'lancer', 'shield', 'marksman'];
/* 大熔炉每级资源消耗（来源：无尽冬日数据攻略1.0《大熔炉火晶1~5升级需求表》，编辑：甜甜）
   仅火一~火五（等级 31~55）有数据；火六~火十（56~80）源表未提供，标记暂无、不推算。
   数值单位：生肉/木材/煤矿/铁矿 = 万，升级时间 = 天，均为每级消耗。 */
var FIRE_RESOURCE = [
  { from: 31, to: 35, stage: '火一', meat: 6700, wood: 6700, coal: 1300, iron: 330, days: 7 },
  { from: 36, to: 40, stage: '火二', meat: 7200, wood: 7200, coal: 1400, iron: 360, days: 9 },
  { from: 41, to: 45, stage: '火三', meat: 7900, wood: 7900, coal: 1500, iron: 390, days: 11 },
  { from: 46, to: 50, stage: '火四', meat: 8200, wood: 8200, coal: 1600, iron: 410, days: 12 },
  { from: 51, to: 55, stage: '火五', meat: 8400, wood: 8400, coal: 1600, iron: 420, days: 14 }
];
var FIRE_RESOURCE_MAX = 55;
/** 计算大熔炉从 current+1 到 target 的资源消耗；56+ 记为无数据 */
function calcFireResource(current, target, byLevel) {
  var from = Number(current) + 1, to = Number(target);
  var sum = { meat: 0, wood: 0, coal: 0, iron: 0, days: 0, crystal: 0 };
  var unknownLevels = 0, knownLevels = 0;
  for (var lv = from; lv <= to; lv++) {
    if (lv > FIRE_RESOURCE_MAX) { unknownLevels += 1; continue; }
    var row = null;
    for (var i = 0; i < FIRE_RESOURCE.length; i++) {
      if (lv >= FIRE_RESOURCE[i].from && lv <= FIRE_RESOURCE[i].to) { row = FIRE_RESOURCE[i]; break; }
    }
    if (!row) { unknownLevels += 1; continue; }
    sum.meat += row.meat; sum.wood += row.wood; sum.coal += row.coal;
    sum.iron += row.iron; sum.days += row.days;
    var f = byLevel[lv];
    if (f && f.furnace) sum.crystal += f.furnace[0];
    knownLevels += 1;
  }
  return { sum: sum, unknownLevels: unknownLevels, knownLevels: knownLevels };
}
/** 推导熔炉达到 furnaceTarget 时，各前置建筑必须达到的最低等级 */
function deriveFirePrereqs(furnaceTarget) {
  var t = Number(furnaceTarget) || 30;
  var need = { embassy: 30, lancer: 30, shield: 30, marksman: 30 };
  var reason = {};
  FIRE_GATES.forEach(function (g) {
    if (g.gate > t) return;
    if (g.embassy > need.embassy) { need.embassy = g.embassy; reason.embassy = g; }
    if (g.barrackLevel > need[g.barrack]) {
      need[g.barrack] = g.barrackLevel;
      reason[g.barrack] = g;
    }
  });
  return { need: need, reason: reason, keys: FIRE_PREREQ_KEYS };
}
function fire() {
  var byLevel = {};
  FIRE.forEach(function (r) { byLevel[r.level] = r; });
  function calcOne(key, from, to) {
    var crystal = 0, refine = 0;
    for (var lv = from + 1; lv <= to; lv++) {
      var row = byLevel[lv];
      if (row && row[key]) { crystal += row[key][0]; refine += row[key][1]; }
    }
    return { crystal: crystal, refine: refine };
  }
  function calcAll(states, strategyYield, strategyCost) {
    var totalCrystal = 0, totalRefine = 0, rows = [];
    FIRE_STRUCT.forEach(function (s) {
      var st = states[s.key] || { current: 30, target: 30 };
      var r = calcOne(s.key, st.current, st.target);
      totalCrystal += r.crystal; totalRefine += r.refine;
      rows.push({ name: s.name, current: fireLevelLabel(st.current), target: fireLevelLabel(st.target), crystal: r.crystal, refine: r.refine });
    });
    var yieldN = Number(strategyYield) || 0, costN = Number(strategyCost) || 0;
    var weeks = yieldN > 0 ? totalRefine / yieldN : 0;
    return {
      rows: rows, totalCrystal: totalCrystal, totalRefine: totalRefine,
      weeks: weeks, refineCost: weeks * costN, weeklyYield: yieldN, weeklyCost: costN
    };
  }
  return {
    structs: FIRE_STRUCT, stages: FIRE_STAGES, calcAll: calcAll,
    levelLabel: fireLevelLabel, gates: FIRE_GATES, prereqs: deriveFirePrereqs,
    prereqKeys: FIRE_PREREQ_KEYS,
    calcResource: function (current, target) { return calcFireResource(current, target, byLevel); },
    resourceMax: FIRE_RESOURCE_MAX
  };
}

/* ---------- 建筑完整升级（1-30级 + 火晶1~火晶10，全建筑资源/时间） ---------- */
var BUILD_DATA = require('./build-data.js');
function build() {
  var D = BUILD_DATA;
  var KEYS = Object.keys(D.names);
  function levelText(v) {
    v = Number(v) || 1;
    return v <= 30 ? (v + '级') : ('火晶' + (v - 30));
  }
  /** 单建筑从 from 升到 to 的消耗 [生肉,木材,煤矿,铁矿,火晶,精炼,秒]，资源单位=万 */
  function calcOne(key, from, to) {
    var out = [0, 0, 0, 0, 0, 0, 0];
    var c = D.costs[key];
    if (!c) return out;
    from = Number(from) || 1; to = Number(to) || from;
    if (to < from) to = from;
    // 普通段：from+1 .. min(to,30)
    if (from < 30) {
      for (var L = from + 1; L <= 30 && L <= to; L++) {
        var r = c.normal[L - 1] || [0, 0, 0, 0, 0];
        for (var i = 0; i < 4; i++) out[i] += r[i] || 0;
        out[6] += r[4] || 0;
      }
    }
    // 火晶段：N = from-29 .. to-30（from=30 时从火晶1起）
    if (to > 30) {
      var startN = Math.max(from - 29, 1);
      for (var N = startN; N <= to - 30; N++) {
        var fr = c.fire[N - 1] || [0, 0, 0, 0, 0, 0, 0];
        for (var j = 0; j < 6; j++) out[j] += fr[j] || 0;
        out[6] += fr[6] || 0;
      }
    }
    return out;
  }
  /** 全建筑合计；bonus={speed,pet,dispatch,official,decree} */
  function calcAll(states, bonus) {
    bonus = bonus || {};
    var speed = (Number(bonus.speed) || 0) + (Number(bonus.pet) || 0) +
      (Number(bonus.dispatch) || 0) + (bonus.official ? 10 : 0);
    var decree = !!bonus.decree;
    var div = 1 + speed / 100;
    var totals = [0, 0, 0, 0, 0, 0, 0], rows = [];
    KEYS.forEach(function (key) {
      var st = states[key] || { current: 30, target: 30 };
      var v = calcOne(key, st.current, st.target);
      for (var i = 0; i < 7; i++) totals[i] += v[i];
      rows.push({
        key: key, name: D.names[key],
        current: levelText(st.current), target: levelText(st.target),
        meat: v[0], wood: v[1], coal: v[2], iron: v[3],
        crystal: v[4], refine: v[5],
        secBase: v[6], sec: v[6] / div * (decree ? 0.8 : 1)
      });
    });
    return {
      rows: rows,
      meat: totals[0], wood: totals[1], coal: totals[2], iron: totals[3],
      crystal: totals[4], refine: totals[5],
      secBase: totals[6], sec: totals[6] / div * (decree ? 0.8 : 1),
      speed: speed, decree: decree
    };
  }
  return {
    data: D, keys: KEYS, levels: D.levels, gates: D.gates,
    levelText: levelText, calcOne: calcOne, calcAll: calcAll
  };
}

/* ---------- T11 科技 ---------- */
function t11() {
  var rowsByName = {};
  T11.rows.forEach(function (item) {
    if (!rowsByName[item.name]) rowsByName[item.name] = [];
    rowsByName[item.name].push(item);
  });
  Object.keys(rowsByName).forEach(function (k) {
    rowsByName[k].sort(function (a, b) { return a.level - b.level; });
  });
  var FIELDS = ['days', 'particle', 'steel', 'meat', 'wood', 'coal', 'iron'];
  function calcAll(states, speed) {
    var ratio = 1 + (Number(speed) || 0) / 100;
    var totals = { days: 0, particle: 0, steel: 0, meat: 0, wood: 0, coal: 0, iron: 0 };
    var items = [];
    T11.groups.forEach(function (g) {
      var st = states[g.name] || { current: 0, target: 0 };
      var sum = { days: 0, particle: 0, steel: 0, meat: 0, wood: 0, coal: 0, iron: 0 };
      (rowsByName[g.name] || []).forEach(function (item) {
        if (item.level > st.current && item.level <= st.target) {
          FIELDS.forEach(function (f) { sum[f] += item[f] || 0; });
        }
      });
      FIELDS.forEach(function (f) { totals[f] += sum[f]; });
      var it = { name: g.name, current: st.current, target: st.target };
      FIELDS.forEach(function (f) { it[f] = sum[f]; });
      items.push(it);
    });
    return { items: items, totals: totals, adjDays: totals.days / ratio, ratio: ratio };
  }
  return { groups: T11.groups, calcAll: calcAll, presets: {
    unlock: { '烈焰战队': 5, '怒焰猛击': 8, '怒焰坚盾': 8, '烈焰军团': 12, '怒焰战斧': 12, '怒焰护佑': 12, '烈日兵': 1, 'T11急救': 0, 'T11治疗': 0, 'T11训练': 0 },
    full: { '烈焰战队': 5, '怒焰猛击': 8, '怒焰坚盾': 8, '烈焰军团': 12, '怒焰战斧': 12, '怒焰护佑': 12, '烈日兵': 1, 'T11急救': 10, 'T11治疗': 10, 'T11训练': 10 }
  } };
}

/* ---------- 专家技能 ---------- */
function expert() {
  var list = EX.experts || [];
  function getExpert(id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function levelAt(rows, lv) {
    for (var i = 0; i < rows.length; i++) if (rows[i].level === lv) return rows[i];
    return rows[0] || {};
  }
  function relationAt(e, lv) {
    var rel = levelAt(e.levels, lv).relation || '';
    e.relationMilestones.forEach(function (m) { if (m.afterLevel <= lv && m.relation) rel = m.relation; });
    return rel || '-';
  }
  function talentFor(e) {
    for (var i = 0; i < e.skills.length; i++) if (e.skills[i].type === 'talent') return e.skills[i];
    return null;
  }
  function normalSkills(e) { return e.skills.filter(function (s) { return s.type !== 'talent'; }); }
  function matchTalent(talent, lv) {
    if (!talent) return null;
    var cur = talent.levels[0] || null;
    talent.levels.forEach(function (r) { if (r.level <= lv) cur = r; });
    return cur;
  }
  function expertCost(e, from, to) {
    if (!e.hasExpertLevelData) return { available: false, favor: 0, marks: 0 };
    var favor = 0, marks = 0;
    e.levels.forEach(function (r) { if (r.level > from && r.level <= to) favor += r.favor || 0; });
    e.relationMilestones.forEach(function (r) { if (r.afterLevel > from && r.afterLevel <= to) marks += r.mark || 0; });
    return { available: true, favor: favor, marks: marks };
  }
  function skillCost(skill, from, to) {
    var xp = 0, books = 0;
    skill.levels.forEach(function (r) { if (r.level > from && r.level <= to) { xp += r.xp || 0; books += r.books || 0; } });
    return { xp: xp, books: books };
  }
  function calcAll(id, from, to, skillRanges) {
    var e = getExpert(id);
    if (!e) return null;
    if (to < from) to = from;
    var cost = expertCost(e, from, to);
    var targetLv = levelAt(e.levels, to);
    var talent = matchTalent(talentFor(e), to);
    var effectText = talent && talent.description
      ? talent.description + '（' + (e.statLabel || '专家属性') + ' ' + fmtPct(targetLv.stat) + '，关系：' + relationAt(e, to) + '）'
      : (e.statLabel || '专家属性') + ' ' + fmtPct(targetLv.stat) + '，关系：' + relationAt(e, to);
    var skills = normalSkills(e);
    var rows = [], totalXp = 0, totalBooks = 0;
    skills.forEach(function (skill, i) {
      var range = (skillRanges && skillRanges[i]) || { from: skill.levels[0].level, to: (skill.levels[1] || skill.levels[0]).level };
      var f = Number(range.from) || 1, t = Number(range.to) || f;
      if (t < f) t = f;
      var sub = skillCost(skill, f, t);
      totalXp += sub.xp; totalBooks += sub.books;
      rows.push({ name: skill.name, from: f, to: t, xp: sub.xp, books: sub.books, max: skill.levels[skill.levels.length - 1].level, effect: levelAt(skill.levels, t).description || '暂无数据', levels: skill.levels.map(function (r) { return r.level; }) });
    });
    return {
      experts: list.map(function (x) { return { id: x.id, name: x.name }; }),
      expert: e, cost: cost, effect: effectText,
      rows: rows, totalXp: totalXp, totalBooks: totalBooks,
      hasLevelData: e.hasExpertLevelData, levels: e.hasExpertLevelData ? Array.from({length:100},function(_,i){return i+1;}) : []
    };
  }
  return { list: list.map(function (x) { return { id: x.id, name: x.name }; }), calcAll: calcAll, getExpert: getExpert };
}

module.exports = {
  fmtInt: fmtInt, fmtSmart: fmtSmart, fmtPct: fmtPct,
  lgem: lgem, fire: fire, build: build, t11: t11, expert: expert
};
