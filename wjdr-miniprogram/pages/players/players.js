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
    resultText: '',
    meta: DATA.meta
  },

  onLoad: function () {
    this.setData({
      results: DATA.list,
      resultText: '共 ' + DATA.list.length + ' 条记录'
    });
  },

  onInput: function (event) {
    const value = event.detail.value;
    const trimmed = value.trim().toLowerCase();
    const keywords = trimmed ? trimmed.split(/\s+/) : [];
    const list = keywords.length ? DATA.list.filter(function (p) { return matches(p, keywords); }) : DATA.list;
    this.setData({
      keyword: value,
      results: list,
      resultText: keywords.length ? '命中 ' + list.length + ' 条' : '共 ' + list.length + ' 条记录'
    });
  },

  clearKeyword: function () {
    this.setData({
      keyword: '',
      results: DATA.list,
      resultText: '共 ' + DATA.list.length + ' 条记录'
    });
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
