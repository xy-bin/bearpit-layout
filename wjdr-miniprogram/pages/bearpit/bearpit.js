/* 联盟熊坑布局 · 只读导出图
 * 数据源：https://wjdr.xybin.top/api/data?key=bearpit 实时拉取；失败回退内置快照。
 * 支持双指 pinch 缩放 + 按钮缩放 + 保存图片。
 */
var BASE = 'https://wjdr.xybin.top';
// 双指缩放手感：死区过滤轻微抖动，阻尼让位移只有一部分转化为缩放（避免太"弹"）
var PINCH_DEADZONE = 4;   // 最小阻力：两指距离变化小于 4px 不响应
var PINCH_DAMPING = 0.6;  // 阻尼系数：越小越沉稳，0.6 表示位移的 60% 生效
var CORE = require('../../utils/bear-core.js');
var DATA = require('../../utils/bear-data.js');
var RENDER = require('../../utils/bear-render.js');

Page({
  data: {
    zoom: 1,
    zoomText: '100%',
    baseW: 340,
    baseH: 340,
    scrollH: 240,
    status: '',
    updated: '',
    sourceText: '',
    loading: true,
    ready: false
  },

  onLoad: function () {
    this.reload();
  },

  onPullDownRefresh: function () {
    var self = this;
    this.reload(function () { wx.stopPullDownRefresh(); });
  },

  /* 实时数据优先，失败回退内置快照 */
  reload: function (done) {
    var self = this;
    this.setData({ loading: true, ready: false });
    wx.request({
      url: BASE + '/api/data',
      method: 'GET',
      // GET 只带 data 参数、不设 content-type，避免 request:fail path not allowed
      data: { key: 'bearpit' },
      header: {},
      timeout: 10000,
      success: function (res) {
        var payload = null;
        if (res.statusCode === 200 && res.data) {
          if (res.data.payload && res.data.payload.data) payload = res.data.payload;
          else if (res.data.data) payload = res.data;
        }
        if (payload) {
          self.applyOnline(payload, res.data.updated_at || '');
        } else {
          self.applySnapshot();
        }
      },
      fail: function () {
        self.applySnapshot();
      },
      complete: function () {
        if (typeof done === 'function') done();
      }
    });
  },

  /* 线上数据 -> 渲染格式；成员用 seat.gx/gy，圈数/坐标开关/水印取线上值 */
  applyOnline: function (payload, updatedAt) {
    var d = payload.data || {};
    var center = d.center || { x: 628, y: 523 };
    var rings = d.rings || 8;
    var members = (d.members || []).map(function (m) {
      var seat = m.seat || {};
      return {
        name: m.name || '',
        cat: m.cat || '车身',
        gx: typeof seat.gx === 'number' ? seat.gx : (m.x || center.x) - center.x,
        gy: typeof seat.gy === 'number' ? seat.gy : (m.y || center.y) - center.y,
        flag: !!m.flag
      };
    });
    var mines = (d.mines || []).map(function (m) { return { gx: m.gx, gy: m.gy }; });
    var flags = (d.flags || []).map(function (f) { return { gx: f.gx, gy: f.gy }; });

    this.exportData = {
      center: center,
      rings: rings,
      members: members,
      mines: mines,
      flags: flags,
      // 名字下方坐标始终显示（线上开关为 false 时也强制开启，与离线快照保持一致）
      showCoords: true,
      watermark: payload.watermark || ''
    };
    this.upd = formatTime(updatedAt) || (payload.ts ? formatTime(payload.ts) : '');
    this.setData({
      loading: false,
      sourceText: '实时数据',
      updated: this.upd,
      status: '城镇 ' + members.length + ' · 联盟矿 ' + mines.length +
        ' · 联盟旗 ' + flags.length + ' · ' + rings + ' 圈'
    }, this.setupCanvas.bind(this));
  },

  /* 内置快照（CSV）-> 渲染格式 */
  applySnapshot: function () {
    var meta = DATA.meta || {};
    var parts = String(meta.center || '628,523').split(',');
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
          flag: false
        });
      }
    });
    members.sort(function (a, b) { return a.gx - b.gx || a.gy - b.gy; });

    this.exportData = {
      center: { x: cx, y: cy },
      rings: 8,
      members: members,
      mines: mines,
      flags: flags,
      showCoords: true,
      watermark: ''
    };
    this.upd = meta.updated || '';
    this.setData({
      loading: false,
      sourceText: '离线快照',
      updated: this.upd,
      status: '城镇 ' + members.length + ' · 联盟矿 ' + mines.length +
        ' · 联盟旗 ' + flags.length + ' · 8 圈'
    }, this.setupCanvas.bind(this));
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
      // 容器高度：图片实际高度，但不超过屏高 70%（放大后靠 scroll-view 滚动查看）
      self.maxScrollH = (sys.windowHeight || 667) * 0.7;
      // 重置缩放（重新载入数据时回到 100%），并清空手势状态
      self.zoom = 1;
      self.pinchRef = 0;
      self.pinchAnchor = 0;
      self.setData({
        ready: true, zoom: 1, zoomText: '100%',
        baseW: baseW, baseH: baseH,
        scrollH: Math.min(baseH, self.maxScrollH)
      });
    });
  },

  setZoom: function (z) {
    z = Math.max(0.5, Math.min(4, z));
    this.zoom = z;
    this.setData({
      zoom: z,
      zoomText: Math.round(z * 100) + '%',
      scrollH: Math.min(this.data.baseH * z, this.maxScrollH || this.data.baseH * z)
    });
  },

  zoomIn: function () { this.setZoom(this.zoom + 0.25); },
  zoomOut: function () { this.setZoom(this.zoom - 0.25); },
  zoomReset: function () { this.setZoom(1); },

  /* 双指 pinch：死区阻力 + 阻尼，避免轻微抖动就大幅缩放 */
  onTouchStart: function (e) {
    if (e.touches.length === 2) {
      var d = this.touchDist(e.touches);
      // ref 固定：像素位移换算成比例；anchor 跟随：用于消耗死区，避免回缩时跳变
      this.pinchRef = d;
      this.pinchAnchor = d;
    }
  },

  onTouchMove: function (e) {
    if (e.touches.length === 2 && this.pinchRef) {
      var dist = this.touchDist(e.touches);
      var delta = dist - this.pinchAnchor;
      // 最小阻力：位移不足阈值不响应，过滤手指轻微抖动
      if (Math.abs(delta) < PINCH_DEADZONE) return;
      // 扣掉死区后推进锚点，剩余位移按阻尼系数转化为缩放
      var step = delta - (delta > 0 ? PINCH_DEADZONE : -PINCH_DEADZONE);
      this.pinchAnchor += step;
      this.setZoom(this.zoom * (1 + (step * PINCH_DAMPING) / this.pinchRef));
    }
  },

  onTouchEnd: function (e) {
    if (e.touches.length < 2) {
      this.pinchRef = 0;
      this.pinchAnchor = 0;
    }
  },

  touchDist: function (touches) {
    var dx = touches[0].clientX - touches[1].clientX;
    var dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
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

function formatTime(v) {
  if (!v) return '';
  if (typeof v === 'number') {
    var d = new Date(v);
    return fmt(d);
  }
  var s = String(v).replace('T', ' ').slice(0, 16);
  return s;
}

function fmt(d) {
  function p(n) { return n < 10 ? '0' + n : '' + n; }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
    ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
