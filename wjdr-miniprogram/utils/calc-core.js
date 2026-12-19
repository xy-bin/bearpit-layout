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
/* 建筑全量数据（内联，避免依赖新增文件） */
  var BUILD_DATA = {"names":{"furnace":"熔炉","embassy":"大使馆","infirmary":"军医所","command":"指挥部","shield":"盾兵营","lancer":"矛兵营","marksman":"射手营","academy":"战争学院"},"costs":{"furnace":{"normal":[[0,0,0,0,0],[180,0,0,0,6],[805,0,0,0,60],[0,360,0,0,180],[1,0,0,0,600],[2,0,960,0,1800],[7,1,0,0,3600],[12,2,1,0,9000],[26,5,1,0,16200],[46,9,2,0,21600],[130,130,26,6,27000],[160,160,33,8,32400],[230,230,47,11,39600],[310,310,63,15,50400],[460,460,93,23,64800],[590,590,110,29,109680],[930,930,180,46,131640],[1200,1200,250,62,157980],[1500,1500,310,78,237000],[2100,2100,430,100,296280],[2700,2700,540,130,385140],[3600,3600,720,180,577740],[4400,4400,890,220,808800],[6000,6000,1200,300,1132380],[8100,8100,1600,400,1585320],[10000,10000,2100,520,1823160],[14000,14000,2400,740,2187780],[19000,19000,3900,990,2515920],[24000,24000,4900,1200,2893320],[30000,30000,6000,1500,3472020]],"fire":[[33500,33500,6500,1650,660,0,3024000],[36000,36000,7000,1800,790,0,3888000],[39500,39500,7500,1950,1190,0,4752000],[41000,41000,8000,2050,1400,0,5184000],[42000,42000,8000,2100,1675,0,6048000],[48000,48000,9500,2400,900,60,6480000],[50000,50000,10500,2700,1080,90,7776000],[65000,65000,13000,3300,1080,120,8640000],[70000,70000,14500,3600,1260,180,5616000],[80000,80000,16500,4200,1575,420,8640000]]},"embassy":{"normal":[[60,0,0,0,2],[90,0,0,0,10],[400,0,0,0,60],[900,180,0,0,120],[0,760,0,0,400],[1,0,480,0,800],[3,1,0,0,1500],[6,1,0,0,2700],[13,3,1,0,7200],[23,5,1,0,14250],[26,26,5,1,17820],[33,33,7,2,21360],[47,47,10,2,26130],[63,63,12,3,33240],[93,93,18,5,42750],[110,110,23,6,72420],[180,180,37,9,86880],[250,250,50,12,104280],[310,310,62,15,156420],[430,430,86,21,195540],[540,540,100,27,254160],[720,720,140,36,381300],[890,890,170,44,533820],[1200,1200,240,60,747360],[1600,1600,320,81,1046280],[2100,2100,420,100,1203240],[2900,2900,590,140,1443900],[3900,3900,790,190,1660500],[4900,4900,980,240,1909560],[6000,6000,1200,300,2291520]],"fire":[[6500,6500,1350,336,165,0,1995600],[7000,7000,1450,388,195,0,2565900],[7500,7500,1550,395,295,0,3136200],[8000,8000,1600,410,350,0,3421200],[8000,8000,1650,420,415,0,3991500],[9500,9500,1900,480,225,13,4276800],[10500,10500,2150,500,270,19,5132100],[13000,13000,2650,650,270,30,5702400],[14500,14500,2900,700,315,43,3706500],[16500,16500,3350,800,391,103,5702400]]},"infirmary":{"normal":[[0,0,0,0,2],[100,0,0,0,9],[460,0,0,0,40],[0,205,0,0,125],[0,865,0,0,250],[1,0,545,0,500],[4,1,0,0,990],[7,1,0,0,1500],[14,3,1,0,1650],[26,5,1,0,3000],[32,32,6,2,3780],[42,42,5,2,4530],[59,59,11,3,5520],[78,78,15,4,7050],[110,110,23,6,9060],[140,140,29,7,15360],[230,230,46,11,18420],[310,310,62,15,22110],[390,390,78,19,33180],[530,530,100,26,41460],[680,680,130,34,53910],[900,900,180,45,80880],[1100,1100,220,56,113220],[1500,1500,300,75,158520],[2000,2000,400,100,221940],[2600,2600,520,130,255240],[3700,3700,740,180,306240],[4900,4900,990,240,352200],[6100,6100,1200,300,405060],[7500,7500,1500,370,486060]],"fire":[[8000,8000,1650,420,130,0,423300],[9000,9000,1800,450,155,0,544200],[9500,9500,1950,495,235,0,665100],[10000,10000,2050,500,280,0,725700],[10500,10500,2100,500,335,0,846600],[12000,12000,2400,600,180,12,907200],[13500,13500,2700,650,216,18,1088400],[16500,16500,3300,800,216,24,1209600],[18000,18000,3600,900,252,36,786000],[21000,21000,4200,1050,315,84,1209600]]},"command":{"normal":[[80,0,0,0,2],[125,0,0,0,8],[565,0,0,0,35],[0,250,0,0,105],[1,0,0,0,215],[1,0,670,0,430],[5,1,0,0,840],[9,2,0,0,1260],[18,4,1,0,1920],[32,6,2,0,2580],[39,39,8,2,3240],[50,50,10,2,3870],[71,71,14,4,4740],[94,94,18,5,6030],[130,130,27,7,7770],[170,170,35,9,13140],[270,270,55,13,15780],[370,370,75,18,18960],[470,470,94,23,28440],[640,640,120,32,35550],[810,810,160,40,46200],[1000,1000,210,54,69330],[1300,1300,260,67,97020],[1800,1800,360,90,135840],[2400,2400,490,120,190200],[3100,3100,630,150,218760],[4400,4400,890,220,262500],[5900,5900,1100,290,301860],[7300,7300,1800,450,347160],[9000,9000,1800,450,416640]],"fire":[[10000,10000,2000,500,130,0,362850],[10500,10500,2150,500,155,0,466500],[11500,11500,2350,550,235,0,570000],[12000,12000,2450,600,280,0,621900],[12500,12500,2500,600,335,0,729300],[14500,14500,2900,700,180,12,777600],[16000,16000,3250,750,216,18,933000],[19500,19500,3950,950,216,24,1036800],[21500,21500,4350,1050,252,36,673800],[25000,25000,5000,1250,315,84,1036800]]},"shield":{"normal":[[0,0,0,0,2],[140,0,0,0,9],[645,0,0,0,45],[0,285,0,0,135],[1,0,0,0,270],[2,0,765,0,540],[6,1,0,0,1080],[10,2,0,0,1620],[20,4,1,0,2430],[36,7,2,0,3240],[46,46,9,2,4050],[58,58,11,3,4860],[83,83,16,4,5940],[110,110,22,6,7560],[160,160,32,8,9720],[200,200,41,10,16440],[320,320,65,16,19740],[430,430,87,21,23700],[540,540,100,27,35550],[750,750,150,37,44430],[950,950,190,47,57750],[1200,1200,250,63,86640],[1500,1500,310,78,121320],[2100,2100,420,100,169860],[2800,2800,570,140,237780],[3600,3600,730,180,273420],[5200,5200,1000,260,328140],[6900,6900,1300,340,377340],[8600,8600,1700,430,433980],[10000,10000,2100,520,520800]],"fire":[[11500,11500,2350,550,295,0,453600],[12500,12100,2500,600,355,0,583200],[13500,13500,2750,650,535,0,712800],[14000,14000,2850,700,630,0,777600],[14500,14500,2950,700,750,0,907200],[16500,16500,3350,800,405,25,972000],[19000,19000,3800,950,486,37,1166400],[23000,23000,4650,1150,486,55,1296000],[25000,25000,5000,1250,567,79,842400],[29500,29500,5500,1450,706,187,1296000]]},"lancer":{"normal":[[95,0,0,0,2],[140,0,0,0,9],[645,0,0,0,45],[0,285,0,0,135],[1,0,0,0,270],[2,0,765,0,540],[6,1,0,0,1080],[10,2,0,0,1620],[20,4,1,0,2430],[36,7,2,0,3240],[46,46,9,2,4050],[58,58,11,3,4860],[83,83,16,4,5940],[110,110,22,6,7560],[160,160,32,8,9720],[200,200,41,10,16440],[320,320,65,16,19740],[430,430,87,21,23700],[540,540,100,27,35550],[750,750,150,37,44430],[950,950,190,47,57750],[1200,1200,250,63,86640],[1500,1500,310,78,121320],[2100,2100,420,100,169860],[2800,2800,570,140,237780],[3600,3600,730,180,273420],[5200,5200,1000,260,328140],[6900,6900,1300,340,377340],[8600,8600,1700,430,433980],[10000,10000,2100,520,520800]],"fire":[[11500,11500,2350,550,295,0,453600],[12500,12100,2500,600,355,0,583200],[13500,13500,2750,650,535,0,712800],[14000,14000,2850,700,630,0,777600],[14500,14500,2950,700,750,0,907200],[16500,16500,3350,800,405,25,972000],[19000,19000,3800,950,486,37,1166400],[23000,23000,4650,1150,486,55,1296000],[25000,25000,5000,1250,567,79,842400],[29500,29500,5500,1450,706,187,1296000]]},"marksman":{"normal":[[95,0,0,0,2],[140,0,0,0,9],[645,0,0,0,45],[0,285,0,0,135],[1,0,0,0,270],[2,0,765,0,540],[6,1,0,0,1080],[10,2,0,0,1620],[20,4,1,0,2430],[36,7,2,0,3240],[46,46,9,2,4050],[58,58,11,3,4860],[83,83,16,4,5940],[110,110,22,6,7560],[160,160,32,8,9720],[200,200,41,10,16440],[320,320,65,16,19740],[430,430,87,21,23700],[540,540,100,27,35550],[750,750,150,37,44430],[950,950,190,47,57750],[1200,1200,250,63,86640],[1500,1500,310,78,121320],[2100,2100,420,100,169860],[2800,2800,570,140,237780],[3600,3600,730,180,273420],[5200,5200,1000,260,328140],[6900,6900,1300,340,377340],[8600,8600,1700,430,433980],[10000,10000,2100,520,520800]],"fire":[[11500,11500,2350,550,295,0,453600],[12500,12100,2500,600,355,0,583200],[13500,13500,2750,650,535,0,712800],[14000,14000,2850,700,630,0,777600],[14500,14500,2950,700,750,0,907200],[16500,16500,3350,800,405,25,972000],[19000,19000,3800,950,486,37,1166400],[23000,23000,4650,1150,486,55,1296000],[25000,25000,5000,1250,567,79,842400],[29500,29500,5500,1450,706,187,1296000]]},"academy":{"normal":[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],"fire":[[0,0,0,0,0,0,2],[18000,18000,3600,900,355,0,777600],[19500,19500,3950,950,535,0,950400],[20500,20500,4100,1000,630,0,1036800],[21000,21000,4100,1050,750,0,1209600],[24000,24000,4800,1200,405,25,1296000],[27000,27000,5000,1350,486,37,1555200],[33000,33000,6500,1650,540,45,1728000],[36000,36000,7000,1800,567,79,1123200],[42000,42000,8000,3600,706,187,1728000]]}},"gates":[{"target":32,"label":"火晶2","embassy":31,"barrack":"lancer","barrackLevel":31},{"target":33,"label":"火晶3","embassy":32,"barrack":"shield","barrackLevel":32},{"target":34,"label":"火晶4","embassy":33,"barrack":"marksman","barrackLevel":33},{"target":35,"label":"火晶5","embassy":34,"barrack":"lancer","barrackLevel":34},{"target":36,"label":"火晶6","embassy":35,"barrack":"shield","barrackLevel":35},{"target":37,"label":"火晶7","embassy":36,"barrack":"marksman","barrackLevel":36},{"target":38,"label":"火晶8","embassy":37,"barrack":"lancer","barrackLevel":37},{"target":39,"label":"火晶9","embassy":38,"barrack":"shield","barrackLevel":38},{"target":40,"label":"火晶10","embassy":39,"barrack":"marksman","barrackLevel":39}],"levels":[{"v":1,"l":"1级"},{"v":2,"l":"2级"},{"v":3,"l":"3级"},{"v":4,"l":"4级"},{"v":5,"l":"5级"},{"v":6,"l":"6级"},{"v":7,"l":"7级"},{"v":8,"l":"8级"},{"v":9,"l":"9级"},{"v":10,"l":"10级"},{"v":11,"l":"11级"},{"v":12,"l":"12级"},{"v":13,"l":"13级"},{"v":14,"l":"14级"},{"v":15,"l":"15级"},{"v":16,"l":"16级"},{"v":17,"l":"17级"},{"v":18,"l":"18级"},{"v":19,"l":"19级"},{"v":20,"l":"20级"},{"v":21,"l":"21级"},{"v":22,"l":"22级"},{"v":23,"l":"23级"},{"v":24,"l":"24级"},{"v":25,"l":"25级"},{"v":26,"l":"26级"},{"v":27,"l":"27级"},{"v":28,"l":"28级"},{"v":29,"l":"29级"},{"v":30,"l":"30级"},{"v":31,"l":"火晶1"},{"v":32,"l":"火晶2"},{"v":33,"l":"火晶3"},{"v":34,"l":"火晶4"},{"v":35,"l":"火晶5"},{"v":36,"l":"火晶6"},{"v":37,"l":"火晶7"},{"v":38,"l":"火晶8"},{"v":39,"l":"火晶9"},{"v":40,"l":"火晶10"}]};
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
  /** 全建筑合计；bonus={speed,pet,jinnman,official,decree} */
  function calcAll(states, bonus) {
    bonus = bonus || {};
    // 津曼「建筑艺术」：建造加速 + 基础资源消耗减少（生肉/木材/煤矿/铁矿，火晶与精炼不减）
    var jinnman = Math.max(0, Math.min(100, Number(bonus.jinnman) || 0));
    var speed = (Number(bonus.speed) || 0) + (Number(bonus.pet) || 0) +
      jinnman + (bonus.official ? 10 : 0);
    var decree = !!bonus.decree;
    var div = 1 + speed / 100;
    var resMul = 1 - jinnman / 100;
    var totals = [0, 0, 0, 0, 0, 0, 0], rows = [];
    KEYS.forEach(function (key) {
      var st = states[key] || { current: 30, target: 30 };
      var v = calcOne(key, st.current, st.target);
      var meat = v[0] * resMul, wood = v[1] * resMul, coal = v[2] * resMul, iron = v[3] * resMul;
      totals[0] += meat; totals[1] += wood; totals[2] += coal; totals[3] += iron;
      totals[4] += v[4]; totals[5] += v[5]; totals[6] += v[6];
      rows.push({
        key: key, name: D.names[key],
        current: levelText(st.current), target: levelText(st.target),
        meat: meat, wood: wood, coal: coal, iron: iron,
        crystal: v[4], refine: v[5],
        secBase: v[6], sec: v[6] / div * (decree ? 0.8 : 1)
      });
    });
    return {
      rows: rows,
      meat: totals[0], wood: totals[1], coal: totals[2], iron: totals[3],
      crystal: totals[4], refine: totals[5],
      secBase: totals[6], sec: totals[6] / div * (decree ? 0.8 : 1),
      speed: speed, decree: decree, jinnman: jinnman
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


/* ---------- 宠物消耗计算（等级食物 / 进阶 / 精炼） ----------
   数据来自 Whiteout Survival Wiki / Community 交叉校验：
   - 食物逐级表：whiteoutsurvivalwiki.com（5档代表宠），与 wiki.wosforge.org 段累计一致
   - 进阶消耗：wiki.wosforge.org / wos-guide.com，同档共享
   - 精炼印记：whiteoutsurvival-community.com，同档共享
   说明：同稀有度宠物共享同一张消耗表。食物 cum[lv]=1→lv 累计，区间用 cum[to]-cum[from]。
*/
var PET_DATA = {"tiers":["Common","Uncommon","Rare","Epic","Legendary"],"tierNames":{"Common":"普通","Uncommon":"稀有","Rare":"精良","Epic":"史诗","Legendary":"传说"},"pets":[{"id":"cave_hyena","name":"洞斑鬣狗","rarity":"Common","maxLv":50,"codex":{"atk":"5.02%","def":"5.02%","cap":"6.7%","skill":"建造速度+15%·持续5分钟 冷却23小时"}},{"id":"arctic_wolf","name":"北极狼","rarity":"Uncommon","maxLv":60,"codex":{"atk":"10.06%","def":"10.06%","cap":"13.41%","skill":"体力+60 冷却23小时"}},{"id":"musk_ox","name":"麝牛","rarity":"Uncommon","maxLv":60,"codex":{"atk":"10.06%","def":"10.06%","cap":"13.41%","skill":"下次野外采集瞬间完成（联盟安全采集点除外）冷却15小时"}},{"id":"giant_tapir","name":"巨貘","rarity":"Rare","maxLv":70,"codex":{"atk":"15.08%","def":"15.08%","cap":"20.11%","skill":"口粮+1500 冷却23小时"}},{"id":"titan_roc","name":"泰坦巨鸟","rarity":"Rare","maxLv":70,"codex":{"atk":"15.08%","def":"15.08%","cap":"20.11%","skill":"敌方生命-5%·持续2小时 冷却20小时"}},{"id":"giant_elk","name":"大角鹿","rarity":"Epic","maxLv":80,"codex":{"atk":"21.78%","def":"21.78%","cap":"29.05%","skill":"寻获1份珍宝 冷却23小时"}},{"id":"snow_leopard","name":"雪豹","rarity":"Epic","maxLv":80,"codex":{"atk":"21.78%","def":"21.78%","cap":"29.05%","skill":"行军速度+30%·敌方穿透-5%·持续2小时 冷却20小时"}},{"id":"cave_lion","name":"洞狮","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"44.69%","skill":"攻击+10%·持续2小时 冷却20小时"}},{"id":"snow_ape","name":"雪猿","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"44.69%","skill":"出征容量+15000·持续2小时 冷却20小时"}},{"id":"iron_rhino","name":"板齿犀","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"49.16%","skill":"集结容量+150000·持续2小时 冷却20小时"}},{"id":"saber_tiger","name":"剑齿虎","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"49.16%","skill":"穿透+10%·持续2小时 冷却20小时"}},{"id":"mammoth","name":"猛犸象","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"49.16%","skill":"防御+10%·持续2小时 冷却20小时"}},{"id":"frost_gorilla","name":"冰霜古猿","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"49.16%","skill":"生命+10%·持续2小时 冷却20小时"}},{"id":"frostscale_chameleon","name":"霜鳞避役","rarity":"Legendary","maxLv":100,"codex":{"atk":"33.52%","def":"33.52%","cap":"58.1%","skill":"敌方防御-10%·持续2小时 冷却20小时"}},{"id":"abyss_turtle","name":"深渊龙龟","rarity":"Legendary","maxLv":150,"solo":true,"codex":{"atk":"167.5%","def":"167.5%","cap":"90%","skill":"常驻 敌方攻击-5%"}}],"food":{"Common":{"food":[0,150,160,170,180,190,200,210,220,235,250,265,280,295,310,325,340,355,370,390,410,430,450,470,490,510,530,550,570,600,630,660,690,720,750,780,810,840,870,910,950,990,1030,1070,1110,1150,1190,1230,1270,1320],"cum":[0,0,150,310,480,660,850,1050,1260,1480,1715,1965,2230,2510,2805,3115,3440,3780,4135,4505,4895,5305,5735,6185,6655,7145,7655,8185,8735,9305,9905,10535,11195,11885,12605,13355,14135,14945,15785,16655,17565,18515,19505,20535,21605,22715,23865,25055,26285,27555,28875],"maxLv":50},"Uncommon":{"food":[0,200,220,240,260,280,300,320,340,370,400,430,460,490,520,550,580,610,640,680,720,760,800,840,880,920,960,1000,1040,1100,1160,1220,1280,1340,1400,1460,1520,1580,1640,1720,1800,1880,1960,2040,2120,2200,2280,2360,2440,2540,2640,2740,2840,2940,3040,3140,3240,3340,3440,3560],"cum":[0,0,200,420,660,920,1200,1500,1820,2160,2530,2930,3360,3820,4310,4830,5380,5960,6570,7210,7890,8610,9370,10170,11010,11890,12810,13770,14770,15810,16910,18070,19290,20570,21910,23310,24770,26290,27870,29510,31230,33030,34910,36870,38910,41030,43230,45510,47870,50310,52850,55490,58230,61070,64010,67050,70190,73430,76770,80210,83770],"maxLv":60},"Rare":{"food":[0,300,330,360,390,420,450,480,510,555,600,645,690,735,780,825,870,915,960,1020,1080,1140,1200,1260,1320,1380,1440,1500,1560,1650,1740,1830,1920,2010,2100,2190,2280,2370,2460,2580,2700,2820,2940,3060,3180,3300,3420,3540,3660,3810,3960,4110,4260,4410,4560,4710,4860,5010,5160,5340,5520,5700,5880,6060,6240,6420,6600,6780,6960,7140],"cum":[0,0,300,630,990,1380,1800,2250,2730,3240,3795,4395,5040,5730,6465,7245,8070,8940,9855,10815,11835,12915,14055,15255,16515,17835,19215,20655,22155,23715,25365,27105,28935,30855,32865,34965,37155,39435,41805,44265,46845,49545,52365,55305,58365,61545,64845,68265,71805,75465,79275,83235,87345,91605,96015,100575,105285,110145,115155,120315,125655,131175,136875,142755,148815,155055,161475,168075,174855,181815,188955],"maxLv":70},"Epic":{"food":[0,400,440,480,520,560,600,640,680,740,800,860,920,980,1040,1100,1160,1220,1280,1360,1440,1520,1600,1680,1760,1840,1920,2000,2080,2200,2320,2440,2560,2680,2800,2920,3040,3160,3280,3440,3600,3760,3920,4080,4240,4400,4560,4720,4880,5080,5280,5480,5680,5880,6080,6280,6480,6680,6880,7120,7360,7600,7840,8080,8320,8560,8800,9040,9280,9520,9760,10000,10240,10480,10720,10960,11200,11440,11680,12000],"cum":[0,0,400,840,1320,1840,2400,3000,3640,4320,5060,5860,6720,7640,8620,9660,10760,11920,13140,14420,15780,17220,18740,20340,22020,23780,25620,27540,29540,31620,33820,36140,38580,41140,43820,46620,49540,52580,55740,59020,62460,66060,69820,73740,77820,82060,86460,91020,95740,100620,105700,110980,116460,122140,128020,134100,140380,146860,153540,160420,167540,174900,182500,190340,198420,206740,215300,224100,233140,242420,251940,261700,271700,281940,292420,303140,314100,325300,336740,348420,360420],"maxLv":80},"Legendary":{"food":[0,500,550,600,650,700,750,800,850,925,1000,1075,1150,1225,1300,1375,1450,1525,1600,1700,1800,1900,2000,2100,2200,2300,2400,2500,2600,2750,2900,3050,3200,3350,3500,3650,3800,3950,4100,4300,4500,4700,4900,5100,5300,5500,5700,5900,6100,6350,6600,6850,7100,7350,7600,7850,8100,8350,8600,8900,9200,9500,9800,10100,10400,10700,11000,11300,11600,11900,12200,12500,12800,13100,13400,13700,14000,14300,14600,15000,15400,15800,16200,16600,17000,17400,17800,18200,18600,19000,19400,19800,20200,20600,21000,21400,21800,22200,22600,23100],"cum":[0,0,500,1050,1650,2300,3000,3750,4550,5400,6325,7325,8400,9550,10775,12075,13450,14900,16425,18025,19725,21525,23425,25425,27525,29725,32025,34425,36925,39525,42275,45175,48225,51425,54775,58275,61925,65725,69675,73775,78075,82575,87275,92175,97275,102575,108075,113775,119675,125775,132125,138725,145575,152675,160025,167625,175475,183575,191925,200525,209425,218625,228125,237925,248025,258425,269125,280125,291425,303025,314925,327125,339625,352425,365525,378925,392625,406625,420925,435525,450525,465925,481725,497925,514525,531525,548925,566725,584925,603525,622525,641925,661725,681925,702525,723525,744925,766725,788925,811525,834625],"maxLv":100}},"adv":{"Common":{"10":{"manual":15,"potion":0,"serum":0},"20":{"manual":30,"potion":0,"serum":0},"30":{"manual":45,"potion":10,"serum":0},"40":{"manual":60,"potion":20,"serum":0},"50":{"manual":90,"potion":30,"serum":10}},"Uncommon":{"10":{"manual":20,"potion":0,"serum":0},"20":{"manual":40,"potion":0,"serum":0},"30":{"manual":60,"potion":10,"serum":0},"40":{"manual":90,"potion":20,"serum":0},"50":{"manual":130,"potion":30,"serum":10},"60":{"manual":175,"potion":50,"serum":20}},"Rare":{"10":{"manual":25,"potion":0,"serum":0},"20":{"manual":50,"potion":0,"serum":0},"30":{"manual":75,"potion":10,"serum":0},"40":{"manual":100,"potion":20,"serum":0},"50":{"manual":155,"potion":30,"serum":10},"60":{"manual":200,"potion":50,"serum":20},"70":{"manual":255,"potion":80,"serum":40}},"Epic":{"10":{"manual":30,"potion":0,"serum":0},"20":{"manual":60,"potion":0,"serum":0},"30":{"manual":95,"potion":10,"serum":0},"40":{"manual":125,"potion":20,"serum":0},"50":{"manual":190,"potion":30,"serum":10},"60":{"manual":250,"potion":50,"serum":20},"70":{"manual":310,"potion":80,"serum":40},"80":{"manual":380,"potion":100,"serum":60}},"Legendary":{"10":{"manual":35,"potion":0,"serum":0},"20":{"manual":70,"potion":0,"serum":0},"30":{"manual":110,"potion":15,"serum":0},"40":{"manual":145,"potion":35,"serum":0},"50":{"manual":220,"potion":50,"serum":10},"60":{"manual":290,"potion":65,"serum":20},"70":{"manual":365,"potion":85,"serum":40},"80":{"manual":440,"potion":100,"serum":60},"90":{"manual":585,"potion":115,"serum":80},"100":{"manual":730,"potion":135,"serum":100}}},"refine":{"Common":{"green":[1,0],"blue":[5,0],"purple":[20,0],"gold":[0,4]},"Uncommon":{"green":[2,0],"blue":[8,0],"purple":[30,0],"gold":[0,5]},"Rare":{"green":[3,0],"blue":[12,0],"purple":[40,0],"gold":[0,7]},"Epic":{"green":[4,0],"blue":[15,0],"purple":[50,0],"gold":[0,8]},"Legendary":{"green":[5,0],"blue":[20,0],"purple":[60,0],"gold":[0,10]}},"solo":{"food":{"food":[0,0,748,812,877,941,1006,1070,1135,1199,1263,1589,1743,1896,2050,2203,2357,2510,2664,2817,2971,3175,3383,3591,3798,4006,4214,4422,4629,4837,5045,5374,5682,5990,6298,6606,6914,7222,7530,7838,8146,8573,8981,9389,9798,10206,10614,11022,11431,11839,12247,12772,13280,13789,14297,14806,15314,15823,16331,16840,17348,18000,18600,19200,19800,20400,21000,21600,22200,22800,23400,23939,24557,25175,25793,26411,27029,27647,28265,28883,29501,30400,31200,32000,32800,33600,34400,35200,36000,36800,37600,38338,39156,39974,40793,41611,42429,43247,44066,44884,45702,47114,48022,48930,49838,50746,51654,52562,53470,54378,55286,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800,54800],"cum":[0,0,748,1560,2437,3378,4384,5454,6589,7788,9051,10640,12383,14279,16329,18532,20889,23399,26063,28880,31851,35026,38409,42000,45798,49804,54018,58440,63069,67906,72951,78325,84007,89997,96295,102901,109815,117037,124567,132405,140551,149124,158105,167494,177292,187498,198112,209134,220565,232404,244651,257423,270703,284492,298789,313595,328909,344732,361063,377903,395251,413251,431851,451051,470851,491251,512251,533851,556051,578851,602251,626190,650747,675922,701715,728126,755155,782802,811067,839950,869451,899851,931051,963051,995851,1029451,1063851,1099051,1135051,1171851,1209451,1247789,1286945,1326919,1367712,1409323,1451752,1494999,1539065,1583949,1629651,1676765,1724787,1773717,1823555,1874301,1925955,1978517,2031987,2086365,2141651,2196451,2251251,2306051,2360851,2415651,2470451,2525251,2580051,2634851,2689651,2744451,2799251,2854051,2908851,2963651,3018451,3073251,3128051,3182851,3237651,3292451,3347251,3402051,3456851,3511651,3566451,3621251,3676051,3730851,3785651,3840451,3895251,3950051,4004851,4059651,4114451,4169251,4224051,4278851,4333650],"maxLv":150},"adv":{"10":{"manual":100,"potion":30,"serum":15},"20":{"manual":200,"potion":60,"serum":30},"30":{"manual":350,"potion":110,"serum":60},"40":{"manual":550,"potion":180,"serum":100},"50":{"manual":800,"potion":270,"serum":150},"60":{"manual":1100,"potion":380,"serum":210},"70":{"manual":1500,"potion":500,"serum":270},"80":{"manual":1900,"potion":620,"serum":330},"90":{"manual":2300,"potion":740,"serum":390},"100":{"manual":2700,"potion":860,"serum":450},"110":{"manual":4000,"potion":1400,"serum":800},"120":{"manual":5500,"potion":1700,"serum":1100},"130":{"manual":7000,"potion":2000,"serum":1400},"140":{"manual":8500,"potion":2300,"serum":1700},"150":{"manual":10000,"potion":2700,"serum":2000}},"milestoneFood":{"10":1450,"20":3000,"30":5100,"40":8200,"50":12300,"60":17400,"70":23400,"80":29600,"90":37600,"100":45800,"110":54800,"120":54800,"130":54800,"140":54800,"150":54800},"refineCaps":[{"lv":10,"cap":10.8},{"lv":20,"cap":21.6},{"lv":30,"cap":36},{"lv":40,"cap":50.4},{"lv":50,"cap":68.4},{"lv":70,"cap":90}],"refineStats":["盾兵穿透","盾兵生命","矛兵穿透","矛兵生命","射手穿透","射手生命"]},"refineOrder":["green","blue","purple","gold"],"refineNames":{"green":"绿色","blue":"蓝色","purple":"紫色","gold":"金色"}};

function pet() {
  var D = PET_DATA;

  function petById(id) {
    for (var i = 0; i < D.pets.length; i++) if (D.pets[i].id === id) return D.pets[i];
    return D.pets[0];
  }

  // 等级选项：1 级 ~ maxLv
  function levelOptions(id) {
    var p = petById(id);
    var arr = [];
    for (var l = 1; l <= p.maxLv; l++) arr.push({ v: l, l: 'Lv.' + l });
    return arr;
  }

  // 计算等级食物：from+1 级到 to 级所需食物（cum[to]-cum[from]）
  function calcFood(id, from, to) {
    var p = petById(id);
    var cum = (p.solo && D.solo) ? D.solo.food.cum : D.food[p.rarity].cum;
    from = Math.max(1, Math.min(p.maxLv, Number(from) || 1));
    to = Math.max(from, Math.min(p.maxLv, Number(to) || from));
    return cum[to] - cum[from];
  }

  // 计算进阶消耗：跨过的每个 10 级节点 (10,20,...)
  // 从 from 级升到 to 级，达到 level>=node 且 from<node 的节点触发一次进阶
  function calcAdv(id, from, to) {
    var p = petById(id);
    var adv = (p.solo && D.solo) ? D.solo.adv : D.adv[p.rarity];
    from = Math.max(1, Math.min(p.maxLv, Number(from) || 1));
    to = Math.max(from, Math.min(p.maxLv, Number(to) || from));
    var manual = 0, potion = 0, serum = 0, nodes = [];
    for (var lv = 10; lv <= p.maxLv; lv += 10) {
      if (from < lv && to >= lv) {
        var a = adv[lv] || { manual: 0, potion: 0, serum: 0 };
        manual += a.manual; potion += a.potion; serum += a.serum;
        nodes.push(lv);
      }
    }
    return { manual: manual, potion: potion, serum: serum, nodes: nodes };
  }

  // 精炼：fromTier -> toTier 累计（普通印记/高级印记）
  // 依次经过 green->blue->purple->gold，每阶消耗对应材料
  function calcRefine(id, fromTier, toTier) {
    var p = petById(id);
    var rf = D.refine[p.rarity];
    var order = D.refineOrder;
    var fi = order.indexOf(fromTier), ti = order.indexOf(toTier);
    if (fi < 0) fi = 0;
    if (ti < fi) ti = fi;
    var common = 0, advanced = 0, steps = [];
    for (var i = fi + 1; i <= ti; i++) {
      var c = rf[order[i]] || [0, 0];
      common += c[0]; advanced += c[1];
      steps.push(order[i]);
    }
    return { common: common, advanced: advanced, steps: steps };
  }

  // 汇总：一次算全三块
  function calcAll(id, from, to, fromTier, toTier) {
    var p = petById(id);
    var food = calcFood(id, from, to);
    var adv = calcAdv(id, from, to);
    var rf = calcRefine(id, fromTier, toTier);
    return {
      pet: p,
      from: Number(from) || 1, to: Number(to) || 1,
      food: food,
      manual: adv.manual, potion: adv.potion, serum: adv.serum, advNodes: adv.nodes,
      markCommon: rf.common, markAdvanced: rf.advanced, refineSteps: rf.steps,
      refineCaps: D.solo.refineCaps, refineStats: D.solo.refineStats,
      codex: p.codex,
      milestone: (function(){
        var a = (p.solo && D.solo) ? D.solo.adv : D.adv[p.rarity];
        var rows = [];
        for (var lv = 10; lv <= p.maxLv; lv += 10) {
          var x = a[lv] || { manual:0, potion:0, serum:0 };
          var mf = (p.solo && D.solo && D.solo.milestoneFood[lv]) ? D.solo.milestoneFood[lv] : null;
          rows.push({ lv: lv, food: mf, manual:x.manual, potion:x.potion, serum:x.serum });
        }
        return rows;
      })()
    };
  }

  return {
    data: D,
    pets: D.pets.map(function (x) { return { v: x.id, l: x.name + '（' + D.tierNames[x.rarity] + '）' }; }),
    tierNames: D.tierNames,
    refineOrder: D.refineOrder,
    refineOptions: D.refineOrder.map(function (k) { return { v: k, l: D.refineNames[k] }; }),
    refineCaps: D.solo.refineCaps, refineStats: D.solo.refineStats,
    petById: petById,
    levelOptions: levelOptions,
    calcFood: calcFood, calcAdv: calcAdv, calcRefine: calcRefine, calcAll: calcAll
  };
}

module.exports = {
  fmtInt: fmtInt, fmtSmart: fmtSmart, fmtPct: fmtPct,
  lgem: lgem, fire: fire, build: build, t11: t11, expert: expert, pet: pet
};
