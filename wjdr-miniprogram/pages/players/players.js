const DATA = require('../../utils/players-data.js');

function matches(player, keywords) {
  const text = [
    player.no,
    player.id,
    player.name,
    player.alliance,
    player.note,
    player.region,
    player.date
  ].join(' ').toLowerCase();
  for (let i = 0; i < keywords.length; i++) {
    if (text.indexOf(keywords[i]) < 0) return false;
  }
  return true;
}

Page({
  data: {
    keyword: '',
    results: [],
    resultText: '输入关键词开始查询',
    meta: DATA.meta
  },

  onInput: function (event) {
    const value = event.detail.value;
    const trimmed = value.trim().toLowerCase();
    const keywords = trimmed ? trimmed.split(/\s+/) : [];
    if (!keywords.length) {
      this.setData({ keyword: value, results: [], resultText: '输入关键词开始查询' });
      return;
    }
    const list = DATA.list.filter(function (p) { return matches(p, keywords); });
    this.setData({
      keyword: value,
      results: list,
      resultText: '命中 ' + list.length + ' 条'
    });
  },

  clearKeyword: function () {
    this.setData({ keyword: '', results: [], resultText: '输入关键词开始查询' });
  },

  copyId: function (event) {
    const id = event.currentTarget.dataset.id;
    wx.setClipboardData({
      data: id,
      success: function () {
        wx.showToast({ title: 'ID 已复制', icon: 'none' });
      }
    });
  }
});
