var CORE = require('../../utils/bear-core.js');
var DATA = require('../../utils/bear-data.js');
var RENDER = require('../../utils/bear-render.js');

function cheb(gx, gy) { return Math.max(Math.abs(gx), Math.abs(gy)); }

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
    var parts = String(DATA.meta.center || '628,523').split(',');
    var cx = parseInt(parts[0], 10);
    var cy = parseInt(parts[1], 10);
    var rows = CORE.parseLayout(DATA.csv, cx, cy);

    var members = [];
    var mines = [];
    var flags = [];
    rows.forEach(function (r) {
      var gx = r.x - cx;
      var gy = r.y - cy;
      if (/矿/.test(r.type || '')) {
        mines.push({ gx: gx, gy: gy });
      } else if (/旗/.test(r.type || '')) {
        flags.push({ gx: gx, gy: gy });
      } else {
        members.push({
          name: r.name,
          cat: /地球/.test(r.cat || r.type || '') ? '地球' :
               (/陨石/.test(r.cat || r.type || '') ? '陨石' :
               (/预留/.test(r.cat || r.type || '') ? '预留' : '车身')),
          gx: gx, gy: gy,
          flag: false,
          dist: Math.sqrt(gx * gx + gy * gy)
        });
      }
    });
    // 按距坑心由近到远（与网站 sortedMembers 一致）
    members.sort(function (a, b) { return a.dist - b.dist || a.name.localeCompare(b.name); });

    this.exportData = {
      center: { x: cx, y: cy },
      rings: 8,
      members: members,
      mines: mines,
      flags: flags,
      showCoords: true
    };
    this.zoom = 1;
    this.setData({
      status: '城镇 ' + members.length + ' · 联盟矿 ' + mines.length +
        ' · 联盟旗 ' + flags.length + ' · 8 圈'
    });
  },

  onReady: function () {
    this.setupCanvas();
  },

  setupCanvas: function () {
    var self = this;
    wx.createSelectorQuery().in(this).select('#exportCanvas').fields({ node: true, size: true }).exec(function (res) {
      if (!res[0] || !res[0].node) {
        self.setData({ status: '画布初始化失败，请重新进入' });
        return;
      }
      var canvas = res[0].node;
      var ctx = canvas.getContext('2d');
      var g = RENDER.geometry(self.exportData);
      // 画布按导出图逻辑尺寸 × 2 渲染，保证清晰
      var scale = 2;
      canvas.width = g.W * scale;
      canvas.height = g.H * scale;
      ctx.scale(scale, scale);
      RENDER.render(ctx, self.exportData);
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
