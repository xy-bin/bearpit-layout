var C = require('../../utils/calc-core.js');
var L = C.lgem();

Page({
  data: {
    equipStages: L.equipStages,
    gemLevels: L.gemLevels,
    eqFromIdx: 0, eqToIdx: 0, eqPieces: 1,
    gemFromIdx: 0, gemToIdx: 0, gemPieces: 1,
    eq: {}, gem: {}
  },

  onLoad: function () {
    this.recalc();
  },

  onEqFrom: function (e) { this.setData({ eqFromIdx: Number(e.detail.value) }, this.recalc); },
  onEqTo: function (e) { this.setData({ eqToIdx: Number(e.detail.value) }, this.recalc); },
  onEqPieces: function (e) { this.setData({ eqPieces: e.detail.value }, this.recalc); },
  onGemFrom: function (e) { this.setData({ gemFromIdx: Number(e.detail.value) }, this.recalc); },
  onGemTo: function (e) { this.setData({ gemToIdx: Number(e.detail.value) }, this.recalc); },
  onGemPieces: function (e) { this.setData({ gemPieces: e.detail.value }, this.recalc); },

  recalc: function () {
    var d = this.data;
    var from = L.equipStages[d.eqFromIdx], to = L.equipStages[d.eqToIdx];
    var eq = L.calcEquip(from ? from.v : 0, to ? to.v : 0, d.eqPieces);
    var gf = L.gemLevels[d.gemFromIdx], gt = L.gemLevels[d.gemToIdx];
    var gem = L.calcGem(gf ? gf.v : 1, gt ? gt.v : 1, d.gemPieces);
    this.setData({
      eq: {
        alloy: C.fmtInt(eq.alloy), polish: C.fmtInt(eq.polish), plan: C.fmtInt(eq.plan), amber: C.fmtInt(eq.amber),
        attrDelta: eq.attrDelta.toFixed(2), powerDelta: C.fmtInt(eq.powerDelta), marchDelta: C.fmtInt(eq.marchDelta),
        valid: eq.valid, higher: eq.higher,
        attrLine: eq.valid ? (from.l + ' → ' + to.l + ' 属性Δ' + eq.attrDelta.toFixed(2) + '%') : '请选择阶段'
      },
      gem: {
        manual: C.fmtInt(gem.manual), blueprint: C.fmtInt(gem.blueprint), codex: C.fmtInt(gem.codex),
        attrDelta: gem.attrDelta.toFixed(2), higher: gem.higher,
        attrLine: gem.from && gem.to ? (gem.from.label + ' → ' + gem.to.label + ' 属性Δ' + gem.attrDelta.toFixed(2) + '%') : '--'
      }
    });
  }
});
