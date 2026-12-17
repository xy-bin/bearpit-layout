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

Page({
  data: {
    tool: null,
    fullUrl: '',
    nativePath: '',
    notFound: false
  },

  onLoad: function (options) {
    const id = options && options.id ? decodeURIComponent(options.id) : '';
    let found = null;
    for (let i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i].id === id) { found = TOOLS[i]; break; }
    }
    if (!found) {
      this.setData({ notFound: true });
      return;
    }
    this.setData({
      tool: found,
      fullUrl: fullUrl(found.url),
      nativePath: NATIVE_PATHS[found.id] || ''
    });
  },

  openNative: function () {
    if (!this.data.nativePath) return;
    wx.navigateTo({ url: this.data.nativePath });
  },

  copyUrl: function () {
    wx.setClipboardData({
      data: this.data.fullUrl,
      success: function () {
        wx.showToast({ title: '链接已复制，可在浏览器打开', icon: 'none' });
      }
    });
  }
});
