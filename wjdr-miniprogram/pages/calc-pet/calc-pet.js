var C = require('../../utils/calc-core.js');
var P = C.pet();

Page({
  data: {
    // 宠物与等级
    pets: P.pets,
    petIdx: 0,
    petId: 'cave_hyena',
    petName: '',
    petMax: 50,
    petTier: '',
    from: 1, to: 50,
    // 精炼品质
    refineOptions: P.refineOptions,
    fromTier: 'green', toTier: 'gold',
    fromTierLabel: '绿色', toTierLabel: '金色',
    // 结果
    result: {},
    // 通用选择弹层
    sheetShow: false, sheetTitle: '', sheetOptions: [], sheetValue: null,
    sheetField: ''
  },

  onLoad: function () { this.loadPet(0); },

  loadPet: function (idx) {
    var p = P.data.pets[idx];
    var to = Math.min(10, p.maxLv);
    this.setData({
      petIdx: idx, petId: p.id, petName: p.name, petMax: p.maxLv,
      petTier: P.data.tierNames[p.rarity],
      from: 1, to: to,
      fromTier: 'green', toTier: 'gold',
      fromTierLabel: '绿色', toTierLabel: '金色'
    }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var r = P.calcAll(d.petId, d.from, d.to, d.fromTier, d.toTier);
    var advText = r.advNodes.length
      ? '进阶节点 Lv.' + r.advNodes.join(' / Lv.')
      : '未跨越进阶节点';
    var rfText = r.refineSteps.length
      ? r.refineSteps.map(function (s) { return P.data.refineNames[s]; }).join(' → ')
      : '无精炼提升';
    this.setData({
      result: {
        food: C.fmtInt(r.food),
        manual: C.fmtInt(r.manual),
        potion: C.fmtInt(r.potion),
        serum: C.fmtInt(r.serum),
        markCommon: C.fmtInt(r.markCommon),
        markAdvanced: C.fmtInt(r.markAdvanced),
        advText: advText,
        refineText: rfText,
        hasAdv: r.advNodes.length > 0,
        hasRefine: r.refineSteps.length > 0
      }
    });
  },

  // 通用选择弹层
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var opts = [], title = '', value = null;
    if (field === 'pet') {
      opts = this.data.pets;
      title = '选择宠物'; value = this.data.petIdx;
    } else if (field === 'from' || field === 'to') {
      opts = P.levelOptions(this.data.petId);
      title = field === 'from' ? '当前等级' : '目标等级';
      value = field === 'from' ? this.data.from : this.data.to;
    } else if (field === 'fromTier' || field === 'toTier') {
      opts = this.data.refineOptions;
      title = field === 'fromTier' ? '当前品质' : '目标品质';
      value = field === 'fromTier' ? this.data.fromTier : this.data.toTier;
    }
    this.setData({ sheetShow: true, sheetField: field, sheetTitle: title, sheetOptions: opts, sheetValue: value });
  },
  onSheetPick: function (e) {
    var v = e.currentTarget.dataset.v;
    var field = this.data.sheetField;
    this.setData({ sheetShow: false });
    if (field === 'pet') { this.loadPet(Number(v)); return; }
    if (field === 'from') {
      var from = Number(v);
      var to = this.data.to < from ? from : this.data.to;
      this.setData({ from: from, to: to }, this.recalc); return;
    }
    if (field === 'to') {
      var to2 = Number(v);
      if (to2 < this.data.from) to2 = this.data.from;
      this.setData({ to: to2 }, this.recalc); return;
    }
    if (field === 'fromTier') {
      var ft = v;
      var tt = this.data.toTier;
      var order = P.data.refineOrder;
      if (order.indexOf(tt) < order.indexOf(ft)) tt = ft;
      this.setData({
        fromTier: ft, fromTierLabel: P.data.refineNames[ft],
        toTier: tt, toTierLabel: P.data.refineNames[tt]
      }, this.recalc); return;
    }
    if (field === 'toTier') {
      var tt2 = v;
      if (P.data.refineOrder.indexOf(tt2) < P.data.refineOrder.indexOf(this.data.fromTier)) tt2 = this.data.fromTier;
      this.setData({ toTier: tt2, toTierLabel: P.data.refineNames[tt2] }, this.recalc); return;
    }
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  reset: function () { this.loadPet(this.data.petIdx); }
});
