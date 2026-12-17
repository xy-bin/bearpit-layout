var DATA = require('../../utils/guides-data.js');
var MD = require('../../utils/guides-markdown.js');

Page({
  data: {
    categories: ['全部'],
    catIdx: 0,
    keyword: '',
    allGuides: [],
    filteredGuides: [],
    showDetail: false,
    activeGuide: null,
    blocks: []
  },

  onLoad: function () {
    var guides = JSON.parse(JSON.stringify(DATA.guides || []));
    this.setData({ allGuides: guides }, this.refresh);
  },

  refresh: function () {
    var cats = ['全部'];
    this.data.allGuides.forEach(function (g) {
      if (g.category && cats.indexOf(g.category) < 0) cats.push(g.category);
    });
    if (this.data.catIdx >= cats.length) this.setData({ catIdx: 0 });
    var cat = cats[this.data.catIdx] || '全部';
    var tokens = String(this.data.keyword || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    var list = this.data.allGuides.filter(function (g) {
      if (cat !== '全部' && g.category !== cat) return false;
      if (!tokens.length) return true;
      var text = (g.title + ' ' + g.category + ' ' + g.summary + ' ' + (g.body || '')).toLowerCase();
      return tokens.every(function (t) { return text.indexOf(t) >= 0; });
    });
    list.sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.updated || 0) - (a.updated || 0);
    });
    this.setData({ categories: cats, filteredGuides: list });
  },

  onKeyword: function (e) {
    this.setData({ keyword: e.detail.value }, this.refresh);
  },

  onCatChange: function (e) {
    this.setData({ catIdx: Number(e.detail.value) }, this.refresh);
  },

  clearFilter: function () {
    this.setData({ keyword: '', catIdx: 0 }, this.refresh);
  },

  openGuide: function (e) {
    var id = e.currentTarget.dataset.id;
    var guide = null;
    this.data.allGuides.forEach(function (g) { if (g.id === id) guide = g; });
    if (!guide) return;
    this.currentGuide = guide;
    this.setData({
      showDetail: true,
      activeGuide: {
        title: guide.title,
        category: guide.category,
        summary: guide.summary,
        pinned: !!guide.pinned
      },
      blocks: MD.parse(guide.body)
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  closeDetail: function () {
    this.setData({ showDetail: false, activeGuide: null, blocks: [] });
  },

  copyText: function () {
    var guide = this.currentGuide;
    if (!guide) return;
    wx.setClipboardData({
      data: guide.title + '\n\n' + guide.body,
      success: function () { wx.showToast({ title: '正文已复制', icon: 'none' }); }
    });
  },

  previewImage: function (e) {
    var url = e.currentTarget.dataset.src;
    if (!url) return;
    wx.previewImage({ current: url, urls: [url] });
  }
});
