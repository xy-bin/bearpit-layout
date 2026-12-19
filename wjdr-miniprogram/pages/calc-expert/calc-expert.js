var C = require('../../utils/calc-core.js');
var E = C.expert();

Page({
  data: {
    experts: E.list,
    expertIdx: 0,
    from: 1,
    to: 100,
    fromIdx: 0,
    toIdx: 99,
    levels: [],
    hasLevelData: true,
    skillStates: [],
    result: {},
    picked: 0,
    // 通用选择弹层
    sheetShow: false, sheetTitle: '', sheetOptions: [], sheetValue: null, sheetField: '', sheetIdx: -1
  },

  onLoad: function () {
    this.loadExpert(0);
  },

  loadExpert: function (idx) {
    var e = E.getExpert(E.list[idx].id);
    var hasData = e.hasExpertLevelData === true;
    var skills = e.skills.filter(function (s) { return s.type !== 'talent'; });
    var states = skills.map(function (sk) {
      return { name: sk.name, levels: sk.levels.map(function (r) { return r.level; }), fromIdx: 0, toIdx: Math.min(1, sk.levels.length - 1) };
    });
    this.setData({
      expertIdx: idx, picked: idx,
      from: 1, to: 100, fromIdx: 0, toIdx: 99,
      levels: hasData ? Array.from({ length: 100 }, function (_, i) { return i + 1; }) : [],
      hasLevelData: hasData,
      skillStates: states
    }, this.recalc);
  },

  onExpert: function (e) { this.loadExpert(Number(e.detail.value)); },
  onFrom: function (e) {
    var v = Number(e.detail.value);
    var to = this.data.to;
    if (to < v) to = v;
    this.setData({ from: v, to: to, fromIdx: v - 1, toIdx: to - 1 }, this.recalc);
  },
  onTo: function (e) {
    var v = Number(e.detail.value);
    var from = this.data.from;
    if (v < from) v = from;
    this.setData({ to: v, toIdx: v - 1 }, this.recalc);
  },
  onSkillFrom: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var states = this.data.skillStates.slice();
    if (states[idx].toIdx < v) states[idx].toIdx = v;
    states[idx].fromIdx = v;
    this.setData({ skillStates: states }, this.recalc);
  },
  onSkillTo: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var v = Number(e.detail.value);
    var states = this.data.skillStates.slice();
    if (v < states[idx].fromIdx) v = states[idx].fromIdx;
    states[idx].toIdx = v;
    this.setData({ skillStates: states }, this.recalc);
  },
  // 通用选择弹层
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var rawIdx = e.currentTarget.dataset.idx;
    var idx = (rawIdx === undefined || rawIdx === null || rawIdx === '') ? -1 : Number(rawIdx);
    var d = this.data;
    var opts = [], title = '', value = null;
    if (field === 'expert') {
      opts = d.experts.map(function (x, i) { return { v: i, l: x.name }; });
      title = '选择专家'; value = d.expertIdx;
    } else if (field === 'from' || field === 'to') {
      opts = d.levels.map(function (v) { return { v: v, l: 'Lv.' + v }; });
      title = field === 'from' ? '当前等级' : '目标等级';
      value = field === 'from' ? d.from : d.to;
    } else if (field === 'skillFrom' || field === 'skillTo') {
      var st = d.skillStates[idx];
      opts = st.levels.map(function (v) { return { v: v, l: 'Lv.' + v }; });
      title = st.name + ' · ' + (field === 'skillFrom' ? '当前等级' : '目标等级');
      value = st.levels[field === 'skillFrom' ? st.fromIdx : st.toIdx];
    }
    this.setData({ sheetShow: true, sheetField: field, sheetIdx: idx, sheetTitle: title, sheetOptions: opts, sheetValue: value });
  },
  onSheetPick: function (e) {
    var v = Number(e.currentTarget.dataset.v);
    var field = this.data.sheetField;
    var idx = this.data.sheetIdx;
    this.setData({ sheetShow: false });
    if (field === 'expert') { this.loadExpert(v); return; }
    if (field === 'from') {
      var to = this.data.to < v ? v : this.data.to;
      this.setData({ from: v, to: to, fromIdx: v - 1, toIdx: to - 1 }, this.recalc); return;
    }
    if (field === 'to') {
      var from = this.data.from; if (v < from) v = from;
      this.setData({ to: v, toIdx: v - 1 }, this.recalc); return;
    }
    var states = this.data.skillStates.slice();
    var vi = states[idx].levels.indexOf(v);
    if (vi < 0) vi = 0;
    if (field === 'skillFrom') {
      if (states[idx].toIdx < vi) states[idx].toIdx = vi;
      states[idx].fromIdx = vi;
    } else if (field === 'skillTo') {
      if (vi < states[idx].fromIdx) vi = states[idx].fromIdx;
      states[idx].toIdx = vi;
    }
    this.setData({ skillStates: states }, this.recalc);
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},

  reset: function () { this.loadExpert(this.data.expertIdx); },

  recalc: function () {
    var d = this.data;
    var ranges = d.skillStates.map(function (s) {
      return { from: s.levels[s.fromIdx], to: s.levels[s.toIdx] };
    });
    var r = E.calcAll(E.list[d.expertIdx].id, d.from, d.to, ranges);
    if (!r) return;
    this.setData({
      result: {
        effect: r.effect,
        favor: C.fmtInt(r.cost.favor),
        marks: C.fmtInt(r.cost.marks),
        totalXp: C.fmtInt(r.totalXp),
        totalBooks: C.fmtInt(r.totalBooks),
        rows: r.rows.map(function (row, i) {
          var st = d.skillStates[i];
          return {
            name: row.name, from: row.from, to: row.to, max: row.max,
            fromIdx: st.fromIdx, toIdx: st.toIdx, levelOpts: st.levels,
            xp: C.fmtInt(row.xp), books: C.fmtInt(row.books), effect: row.effect
          };
        })
      }
    });
  }
});
