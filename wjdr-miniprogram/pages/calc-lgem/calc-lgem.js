var C = require('../../utils/calc-core.js');
var L = C.lgem();

function signInt(v) { var s = C.fmtInt(v); return v > 0 ? '+' + s : s; }
function signPct(v) { var s = v.toFixed(2) + '%'; return v > 0 ? '+' + s : s; }

/* 目标选项只保留比当前高的项，保证目标一定大于当前 */
function higherThan(list, curIdx) {
  var cur = list[curIdx];
  var out = [];
  if (!cur) return out;
  for (var i = 0; i < list.length; i++) {
    if (list[i].v > cur.v) out.push(list[i]);
  }
  return out;
}

Page({
  data: {
    equipStages: L.equipStages,
    equipToOpts: [],
    gemLevels: L.gemLevels,
    gemToOpts: [],
    eqFromIdx: 0, eqToIdx: 0, eqPieces: 1,
    gemFromIdx: 0, gemToIdx: 0, gemPieces: 1,
    eq: {}, gem: {},
    // 通用选择弹层
    sheetShow: false, sheetTitle: '', sheetOptions: [], sheetValue: null, sheetField: ''
  },

  onLoad: function () {
    // 默认：当前=第一项，目标=紧邻的下一项，进入即自动计算
    this.setData({
      equipToOpts: higherThan(L.equipStages, 0), eqToIdx: 0,
      gemToOpts: higherThan(L.gemLevels, 0), gemToIdx: 0
    }, this.recalc);
  },

  onEqFrom: function (e) {
    var idx = Number(e.detail.value);
    this.setData({
      eqFromIdx: idx,
      equipToOpts: higherThan(L.equipStages, idx),
      eqToIdx: 0
    }, this.recalc);
  },
  onEqTo: function (e) { this.setData({ eqToIdx: Number(e.detail.value) }, this.recalc); },
  onEqPieces: function (e) { this.setData({ eqPieces: e.detail.value }, this.recalc); },

  onGemFrom: function (e) {
    var idx = Number(e.detail.value);
    this.setData({
      gemFromIdx: idx,
      gemToOpts: higherThan(L.gemLevels, idx),
      gemToIdx: 0
    }, this.recalc);
  },
  onGemTo: function (e) { this.setData({ gemToIdx: Number(e.detail.value) }, this.recalc); },
  onGemPieces: function (e) { this.setData({ gemPieces: e.detail.value }, this.recalc); },

  // 通用选择弹层
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var d = this.data;
    var list, title, value;
    if (field === 'eqFrom') { list = d.equipStages; title = '装备当前阶段'; value = list[d.eqFromIdx].v; }
    else if (field === 'eqTo') { list = d.equipToOpts; title = '装备目标阶段'; value = list.length ? list[d.eqToIdx].v : null; }
    else if (field === 'gemFrom') { list = d.gemLevels; title = '宝石当前等级'; value = list[d.gemFromIdx].v; }
    else { list = d.gemToOpts; title = '宝石目标等级'; value = list.length ? list[d.gemToIdx].v : null; }
    var opts = list.map(function (x) { return { v: x.v, l: x.l }; });
    this.setData({ sheetShow: true, sheetField: field, sheetTitle: title, sheetOptions: opts, sheetValue: value });
  },
  onSheetPick: function (e) {
    var v = Number(e.currentTarget.dataset.v);
    var field = this.data.sheetField;
    this.setData({ sheetShow: false });
    if (field === 'eqFrom') {
      var idx = -1; L.equipStages.forEach(function (x, i) { if (x.v === v) idx = i; });
      if (idx < 0) idx = 0;
      this.setData({ eqFromIdx: idx, equipToOpts: higherThan(L.equipStages, idx), eqToIdx: 0 }, this.recalc); return;
    }
    if (field === 'gemFrom') {
      var gi = -1; L.gemLevels.forEach(function (x, i) { if (x.v === v) gi = i; });
      if (gi < 0) gi = 0;
      this.setData({ gemFromIdx: gi, gemToOpts: higherThan(L.gemLevels, gi), gemToIdx: 0 }, this.recalc); return;
    }
    var ti = -1;
    var list = field === 'eqTo' ? this.data.equipToOpts : this.data.gemToOpts;
    list.forEach(function (x, i) { if (x.v === v) ti = i; });
    if (ti < 0) ti = 0;
    if (field === 'eqTo') this.setData({ eqToIdx: ti }, this.recalc);
    else this.setData({ gemToIdx: ti }, this.recalc);
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  recalc: function () {
    var d = this.data;
    var from = L.equipStages[d.eqFromIdx];
    var to = d.equipToOpts[d.eqToIdx];
    var eq = L.calcEquip(from ? from.v : 0, to ? to.v : 0, d.eqPieces);
    var gf = L.gemLevels[d.gemFromIdx];
    var gt = d.gemToOpts[d.gemToIdx];
    var gem = L.calcGem(gf ? gf.v : 1, gt ? gt.v : 1, d.gemPieces);
    this.setData({
      eq: {
        alloy: C.fmtInt(eq.alloy), polish: C.fmtInt(eq.polish), plan: C.fmtInt(eq.plan), amber: C.fmtInt(eq.amber),
        attrDelta: signPct(eq.attrDelta), powerDelta: signInt(eq.powerDelta), marchDelta: signInt(eq.marchDelta),
        valid: eq.valid, higher: eq.higher,
        attrLine: from && to ? (from.l + ' → ' + to.l) : '已到最高阶段'
      },
      gem: {
        manual: C.fmtInt(gem.manual), blueprint: C.fmtInt(gem.blueprint), codex: C.fmtInt(gem.codex),
        attrDelta: signPct(gem.attrDelta),
        scoreFrom: C.fmtInt(gem.scoreFrom), scoreTo: C.fmtInt(gem.scoreTo), scoreDelta: signInt(gem.scoreDelta),
        valid: !!(gf && gt), higher: gem.higher,
        attrLine: gf && gt ? (gf.l + ' → ' + gt.l) : '已到最高等级'
      }
    });
  }
});
