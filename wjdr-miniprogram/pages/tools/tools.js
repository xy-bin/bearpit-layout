const TOOLS = require('../../utils/tools-data.js');

const BASE = 'https://wjdr.xybin.top/';
const NATIVE_PATHS = {
  'kingdom-finder': '/pages/kingdom-finder/kingdom-finder'
};

function fullUrl(url) {
  if (!url) return BASE;
  if (/^https?:\/\//i.test(url)) return url;
  return BASE + url.replace(/^\.\//, '').replace(/^\.\.\//, '');
}

function decorate(tool) {
  return {
    id: tool.id,
    name: tool.name,
    category: tool.category,
    description: tool.description,
    note: tool.note,
    fullUrl: fullUrl(tool.url),
    nativePath: NATIVE_PATHS[tool.id] || ''
  };
}

function match(tool, keywords) {
  const text = (tool.name + ' ' + tool.category + ' ' + tool.description + ' ' + tool.note).toLowerCase();
  for (let i = 0; i < keywords.length; i++) {
    if (text.indexOf(keywords[i]) < 0) return false;
  }
  return true;
}

Page({
  data: {
    keyword: '',
    activeCategory: '全部',
    categories: ['全部'],
    tools: [],
    resultText: ''
  },

  onLoad: function () {
    const categories = ['全部'];
    for (let i = 0; i < TOOLS.length; i++) {
      const cat = TOOLS[i].category;
      if (categories.indexOf(cat) < 0) categories.push(cat);
    }
    this.setData({
      categories: categories,
      tools: TOOLS.map(decorate),
      resultText: '共 ' + TOOLS.length + ' 款工具'
    });
  },

  onInput: function (event) {
    const self = this;
    this.setData({ keyword: event.detail.value }, function () { self.applyFilter(); });
  },

  pickCategory: function (event) {
    const self = this;
    this.setData({ activeCategory: event.currentTarget.dataset.cat }, function () { self.applyFilter(); });
  },

  clearKeyword: function () {
    const self = this;
    this.setData({ keyword: '' }, function () { self.applyFilter(); });
  },

  applyFilter: function () {
    const keyword = this.data.keyword.trim().toLowerCase();
    const keywords = keyword ? keyword.split(/\s+/) : [];
    const cat = this.data.activeCategory;
    const list = TOOLS.filter(function (tool) {
      if (cat !== '全部' && tool.category !== cat) return false;
      return match(tool, keywords);
    }).map(decorate);
    this.setData({
      tools: list,
      resultText: '共 ' + list.length + ' 款工具' + (keyword ? ' · 搜索「' + this.data.keyword.trim() + '」' : '')
    });
  },

  openTool: function (event) {
    const id = event.currentTarget.dataset.id;
    let tool = null;
    for (let i = 0; i < this.data.tools.length; i++) {
      if (this.data.tools[i].id === id) { tool = this.data.tools[i]; break; }
    }
    if (!tool) return;
    if (tool.nativePath) {
      wx.navigateTo({ url: tool.nativePath });
      return;
    }
    wx.navigateTo({ url: '/pages/tool-detail/tool-detail?id=' + encodeURIComponent(id) });
  }
});
