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
    codex: {},
    from: 1, to: 50,
    // 洗炼上限（跟随当前宠物）
    refineRows: [],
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
    var cx = p.codex || {};
    var refineRows = P.refineStats.map(function (s) { return { stat: s, cap: cx.cap || '—' }; });
    this.setData({
      petIdx: idx, petId: p.id, petName: p.name, petMax: p.maxLv,
      petTier: P.data.tierNames[p.rarity],
      codex: cx,
      refineRows: refineRows,
      from: 1, to: to
    }, this.recalc);
  },

  recalc: function () {
    var d = this.data;
    var r = P.calcAll(d.petId, d.from, d.to, 'green', 'gold');
    var advText = r.advNodes.length
      ? '进阶节点 Lv.' + r.advNodes.join(' / Lv.')
      : '未跨越进阶节点';
    var pet = P.petById(d.petId);
    var foodArr = (pet.solo && P.data.solo) ? P.data.solo.food.food : P.data.food[pet.rarity].food;
    var milestone = r.milestone.map(function (m) {
      return {
        lv: m.lv,
        food: C.fmtInt(m.food !== null && m.food !== undefined ? m.food : (foodArr[m.lv] || 0)),
        manual: C.fmtInt(m.manual),
        potion: C.fmtInt(m.potion),
        serum: C.fmtInt(m.serum)
      };
    });
    this.setData({
      result: {
        food: C.fmtInt(r.food),
        manual: C.fmtInt(r.manual),
        potion: C.fmtInt(r.potion),
        serum: C.fmtInt(r.serum),
        advText: advText,
        milestone: milestone,
        hasAdv: r.advNodes.length > 0
      }
    });
  },

  // 通用选择弹层
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var opts = [], title = '', value = null;
    if (field === 'pet') {
      // 选项 v 用索引数字，与 petIdx / loadPet(Number(v)) 对齐
      opts = this.data.pets.map(function (p, i) { return { v: i, l: p.l }; });
      title = '选择宠物'; value = this.data.petIdx;
    } else if (field === 'from' || field === 'to') {
      opts = P.levelOptions(this.data.petId);
      title = field === 'from' ? '当前等级' : '目标等级';
      value = field === 'from' ? this.data.from : this.data.to;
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
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  reset: function () { this.loadPet(this.data.petIdx); }
});
