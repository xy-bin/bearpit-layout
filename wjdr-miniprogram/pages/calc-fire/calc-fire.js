var C = require('../../utils/calc-core.js');
var B = C.build();
var D = B.data;

var LEVELS = B.levels;  // [{v,l}] v=1..30级,31..40=火晶1..10
var PRESETS = [
  { t: '重置', c: 30, g: 30 },
  { t: '全火三', c: 33, g: 33 },
  { t: '全火五', c: 35, g: 35 },
  { t: '全火八', c: 38, g: 38 },
  { t: '30→火五', c: 30, g: 35 },
  { t: '30→火八', c: 30, g: 38 },
  { t: '火五→火八', c: 35, g: 38 },
  { t: '火八→火十', c: 38, g: 40 },
  { t: '30→火十', c: 30, g: 40 }
];

var PET_LEVELS = [
  { v: 0, l: '未激活 (0%)' },
  { v: 5, l: '1级 (5.00%)' },
  { v: 7, l: '2级 (7.00%)' },
  { v: 9, l: '3级 (9.00%)' },
  { v: 12, l: '4级 (12.00%)' },
  { v: 15, l: '5级 (15.00%)' }
];
var JIN_LEVELS = [
  { v: 0, l: '未激活 (0%)' },
  { v: 3, l: '1级 (3%)' },
  { v: 6, l: '2级 (6%)' },
  { v: 9, l: '3级 (9%)' },
  { v: 12, l: '4级 (12%)' },
  { v: 15, l: '5级 (15%)' }
];

// 等级选择项：value 用 idx（与 currentIdx/targetIdx 对齐）
var LEVEL_PICK = LEVELS.map(function (l, i) { return { v: i, l: l.l }; });

function lvIdx(v) { return v - 1; }  // v=1 -> idx0

function fmtWan(wan) {
  if (wan >= 10000) return (wan / 10000).toFixed(2) + ' 亿';
  return C.fmtInt(Math.round(wan)) + ' 万';
}
function fmtDuration(sec) {
  sec = Math.round(sec);
  if (sec <= 0) return '0';
  var d = Math.floor(sec / 86400); sec -= d * 86400;
  var h = Math.floor(sec / 3600); sec -= h * 3600;
  var m = Math.floor(sec / 60); var s = sec - m * 60;
  var out = '';
  if (d > 0) out += d + '天';
  if (h > 0) out += (out ? ' ' : '') + h + '小时';
  if (m > 0) out += (out ? ' ' : '') + m + '分';
  if (s > 0 && d === 0) out += (out ? ' ' : '') + s + '秒';
  return out || '0';
}

Page({
  data: {
    levels: LEVELS,
    presets: PRESETS,
    cards: [],
    autoPrereq: true,
    // 加成
    speed: 0, pet: 0, jinnman: 0, official: false, decree: false,
    petLabel: '未激活 (0%)', jinnmanLabel: '未激活 (0%)',
    // 等级/技能选择弹层
    pickerShow: false, pickerKind: '', pickerTitle: '', pickerOptions: [], pickerValue: 0,
    pickerIsLevel: false, pickerCardIdx: -1,
    // 输出
    furnaceTargetLabel: '火晶5',
    gateNotes: [], prereqNotes: [],
    result: {}
  },

  onLoad: function () {
    var cards = B.keys.map(function (key) {
      return { key: key, name: D.names[key], currentIdx: lvIdx(30), manualTargetIdx: lvIdx(30), targetIdx: lvIdx(30), auto: false, reqLabel: '' };
    });
    // 默认熔炉目标火晶5，带出前置
    cards[0].manualTargetIdx = lvIdx(35);
    cards[0].targetIdx = lvIdx(35);
    this.setData({ cards: cards }, this.recalc);
  },

  onTogglePrereq: function () { this.setData({ autoPrereq: !this.data.autoPrereq }, this.recalc); },
  onNum: function (e) {
    var f = e.currentTarget.dataset.f;
    var v = Number(e.detail.value) || 0;
    if (v < 0) v = 0;
    var d = {}; d[f] = v;
    this.setData(d, this.recalc);
  },
  onToggle: function (e) {
    var f = e.currentTarget.dataset.f;
    var d = {}; d[f] = !this.data[f];
    this.setData(d, this.recalc);
  },

  // 技能等级弹层（宠物 / 津曼）
  onOpenPicker: function (e) {
    var kind = e.currentTarget.dataset.kind;  // pet | jinnman
    if (kind === 'pet') {
      this.setData({
        pickerShow: true, pickerKind: kind, pickerIsLevel: false, pickerCardIdx: -1,
        pickerTitle: '选择宠物技能等级',
        pickerOptions: PET_LEVELS, pickerValue: this.data.pet
      });
    } else {
      this.setData({
        pickerShow: true, pickerKind: kind, pickerIsLevel: false, pickerCardIdx: -1,
        pickerTitle: '选择津曼技能等级',
        pickerOptions: JIN_LEVELS, pickerValue: this.data.jinnman
      });
    }
  },
  // 建筑当前/目标等级弹层
  onOpenLevel: function (e) {
    var kind = e.currentTarget.dataset.kind;  // cur | tgt
    var idx = Number(e.currentTarget.dataset.idx);
    var card = this.data.cards[idx];
    var val = kind === 'cur' ? card.currentIdx : card.targetIdx;
    this.setData({
      pickerShow: true, pickerKind: kind, pickerIsLevel: true, pickerCardIdx: idx,
      pickerTitle: card.name + ' · ' + (kind === 'cur' ? '选择当前等级' : '选择目标等级'),
      pickerOptions: LEVEL_PICK, pickerValue: val
    });
  },
  onPickLevel: function (e) {
    var v = Number(e.currentTarget.dataset.v);
    var kind = this.data.pickerKind;
    if (kind === 'cur' || kind === 'tgt') {
      this.applyLevel(kind, this.data.pickerCardIdx, v);
      this.setData({ pickerShow: false });
      return;
    }
    var opts = kind === 'pet' ? PET_LEVELS : JIN_LEVELS;
    var label = '';
    for (var i = 0; i < opts.length; i++) if (opts[i].v === v) label = opts[i].l;
    var d = { pickerShow: false, pickerValue: v };
    if (kind === 'pet') { d.pet = v; d.petLabel = label; }
    else { d.jinnman = v; d.jinnmanLabel = label; }
    this.setData(d, this.recalc);
  },
  applyLevel: function (kind, idx, v) {
    var cards = this.data.cards.map(function (c) {
      return { key: c.key, name: c.name, currentIdx: c.currentIdx, manualTargetIdx: c.manualTargetIdx, targetIdx: c.targetIdx, auto: c.auto, reqLabel: c.reqLabel };
    });
    if (kind === 'cur') {
      cards[idx].currentIdx = v;
      if (cards[idx].manualTargetIdx < v) cards[idx].manualTargetIdx = v;
      if (cards[idx].targetIdx < v) cards[idx].targetIdx = v;
    } else {
      if (v < cards[idx].currentIdx) v = cards[idx].currentIdx;
      cards[idx].manualTargetIdx = v;
      cards[idx].targetIdx = v;
    }
    this.setData({ cards: cards }, this.recalc);
  },
  onClosePicker: function () { this.setData({ pickerShow: false }); },
  noop: function () {},

  onCur: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.map(function (c) {
      return { key: c.key, name: c.name, currentIdx: c.currentIdx, manualTargetIdx: c.manualTargetIdx, targetIdx: c.targetIdx, auto: c.auto, reqLabel: c.reqLabel };
    });
    cards[idx].currentIdx = v;
    if (cards[idx].manualTargetIdx < v) cards[idx].manualTargetIdx = v;
    if (cards[idx].targetIdx < v) cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },
  onTgt: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var cards = this.data.cards.map(function (c) {
      return { key: c.key, name: c.name, currentIdx: c.currentIdx, manualTargetIdx: c.manualTargetIdx, targetIdx: c.targetIdx, auto: c.auto, reqLabel: c.reqLabel };
    });
    if (v < cards[idx].currentIdx) v = cards[idx].currentIdx;
    cards[idx].manualTargetIdx = v;
    cards[idx].targetIdx = v;
    this.setData({ cards: cards }, this.recalc);
  },
  applyPreset: function (e) {
    var p = PRESETS[Number(e.currentTarget.dataset.idx)];
    var ci = lvIdx(p.c), ti = lvIdx(p.g);
    var cards = B.keys.map(function (key) {
      return { key: key, name: D.names[key], currentIdx: ci, manualTargetIdx: ti, targetIdx: ti, auto: false, reqLabel: '' };
    });
    this.setData({ cards: cards }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var cards = d.cards.map(function (c) {
      return { key: c.key, name: c.name, currentIdx: c.currentIdx, manualTargetIdx: c.manualTargetIdx == null ? c.targetIdx : c.manualTargetIdx, targetIdx: c.targetIdx, auto: false, reqLabel: '' };
    });
    var furnaceCard = cards.filter(function (c) { return c.key === 'furnace'; })[0] || cards[0];
    var furnaceTarget = LEVELS[furnaceCard.targetIdx].v;

    var gateNotes = [], prereqNotes = [];
    if (d.autoPrereq) {
      D.gates.forEach(function (g) {
        if (g.target <= furnaceTarget) {
          gateNotes.push({
            label: g.label,
            need: '使馆' + B.levelText(g.embassy) + ' + ' + D.names[g.barrack] + B.levelText(g.barrackLevel)
          });
        }
      });
      var reqBy = {};
      D.gates.forEach(function (g) {
        if (g.target > furnaceTarget) return;
        if (!reqBy.embassy || g.embassy > reqBy.embassy) reqBy.embassy = g.embassy;
        if (!reqBy[g.barrack] || g.barrackLevel > reqBy[g.barrack]) reqBy[g.barrack] = g.barrackLevel;
      });
      Object.keys(reqBy).forEach(function (k) {
        var req = reqBy[k];
        if (req <= 30) return;
        var needIdx = lvIdx(req);
        var card = cards.filter(function (c) { return c.key === k; })[0];
        if (!card) return;
        if (card.targetIdx < needIdx) card.targetIdx = needIdx;
        if (card.manualTargetIdx < needIdx) card.auto = true;
        card.reqLabel = B.levelText(req);
        prereqNotes.push({ name: D.names[k], level: B.levelText(req) });
      });
    }

    var states = {};
    cards.forEach(function (c) {
      states[c.key] = { current: LEVELS[c.currentIdx].v, target: LEVELS[c.targetIdx].v };
    });
    var r = B.calcAll(states, {
      speed: d.speed, pet: d.pet, jinnman: d.jinnman,
      official: d.official, decree: d.decree
    });

    var preNameSet = {};
    prereqNotes.forEach(function (n) { preNameSet[n.name] = true; });

    this.setData({
      cards: cards,
      gateNotes: gateNotes, prereqNotes: prereqNotes,
      furnaceTargetLabel: B.levelText(furnaceTarget),
      result: {
        meat: fmtWan(r.meat), wood: fmtWan(r.wood), coal: fmtWan(r.coal), iron: fmtWan(r.iron),
        crystal: C.fmtInt(r.crystal), refine: C.fmtInt(r.refine),
        secBase: fmtDuration(r.secBase), sec: fmtDuration(r.sec),
        speed: r.speed, decree: r.decree, jinnman: r.jinnman,
        bonusLine: '建造速度 +' + r.speed + '%' +
          (r.jinnman ? ' · 基础资源 -' + r.jinnman + '%' : '') +
          (r.decree ? ' · 律令×0.8' : ''),
        rows: r.rows.map(function (row) {
          return {
            name: row.name, current: row.current, target: row.target,
            meat: fmtWan(row.meat), wood: fmtWan(row.wood), coal: fmtWan(row.coal), iron: fmtWan(row.iron),
            crystal: C.fmtInt(row.crystal), refine: C.fmtInt(row.refine),
            sec: fmtDuration(row.sec),
            prereq: d.autoPrereq && !!preNameSet[row.name]
          };
        })
      }
    });
  }
});
