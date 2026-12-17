/* 堡垒时间 · 只读展示网站最新导出图
 * 与熊坑一致：不再在小程序内编辑，直接渲染网站导出的那张时间表图片，支持缩放与保存。
 * 数据来自 utils/fort-data.js（网站 fortress/default-data.js 的快照），渲染逻辑移植自网站导出图。 */
var DATA = require('../../utils/fort-data.js');
var RENDER = require('../../utils/fort-render.js');

Page({
  data: {
    zoom: 1,
    zoomText: '100%',
    baseW: 340,
    baseH: 340,
    status: '',
    updated: DATA.meta.updated || '',
    ready: false
  },

  onLoad: function () {
    var rows = DATA.rows || [];
    var filled = rows.filter(function (r) { return !!r.time; }).length;
    this.setData({
      status: rows.length + ' 座堡垒 · 已填时间 ' + filled + ' · 联盟 ' + (DATA.alliances || []).length + ' 个'
    });
  },

  onReady: function () {
    this.setupCanvas();
  },

  setupCanvas: function () {
    var self = this;
    wx.createSelectorQuery().in(this).select('#fortCanvas').fields({ node: true, size: true }).exec(function (res) {
      if (!res[0] || !res[0].node) {
        self.setData({ status: '画布初始化失败，请重新进入' });
        return;
      }
      var canvas = res[0].node;
      var ctx = canvas.getContext('2d');
      var g = RENDER.geometry(DATA);
      // 按导出图逻辑尺寸 × 2 渲染，保证清晰
      var scale = 2;
      canvas.width = g.W * scale;
      canvas.height = g.H * scale;
      ctx.scale(scale, scale);
      RENDER.render(ctx, DATA);
      self.canvasObj = canvas;
      self.exportSize = g;
      // 默认显示宽度贴合屏宽，按比例算高度
      var sys = wx.getSystemInfoSync();
      var availW = (sys.windowWidth || 375) - 32;
      var baseW = Math.min(availW, 600);
      var baseH = baseW * (g.H / g.W);
      self.setData({ ready: true, baseW: baseW, baseH: baseH });
    });
  },

  setZoom: function (z) {
    z = Math.max(0.5, Math.min(2.5, z));
    this.setData({ zoom: z, zoomText: Math.round(z * 100) + '%' });
  },

  zoomIn: function () {
    this.setZoom(this.data.zoom + 0.25);
  },

  zoomOut: function () {
    this.setZoom(this.data.zoom - 0.25);
  },

  zoomReset: function () {
    this.setZoom(1);
  },

  saveImage: function () {
    var self = this;
    if (!this.canvasObj) {
      wx.showToast({ title: '图片尚未生成', icon: 'none' });
      return;
    }
    wx.canvasToTempFilePath({
      canvas: this.canvasObj,
      success: function (r) {
        wx.saveImageToPhotosAlbum({
          filePath: r.tempFilePath,
          success: function () { wx.showToast({ title: '已保存到相册', icon: 'success' }); },
          fail: function (err) {
            if (/auth deny|authorize/i.test(err.errMsg || '')) {
              wx.showModal({
                title: '需要相册权限',
                content: '请在设置里允许保存到相册后重试',
                confirmText: '去设置',
                success: function (m) { if (m.confirm) wx.openSetting(); }
              });
            } else {
              wx.showToast({ title: '保存失败，可长按图片保存', icon: 'none' });
            }
          }
        });
      },
      fail: function () { wx.showToast({ title: '导出图片失败', icon: 'none' }); }
    });
  }
});
