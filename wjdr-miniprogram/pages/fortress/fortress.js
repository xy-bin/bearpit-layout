/* 堡垒时间 · 显示网站当前数据，格式与网站「一键复制」完全一致
 * 数据源：https://wjdr.xybin.top/api/data?key=fortress 实时拉取；失败回退内置快照。
 * 复制文本 = 每行「联盟 ⇥ 堡垒要塞 ⇥ 时间」+ 末尾公告，与网站 btnCopyPlan 相同。 */
var BASE = 'https://wjdr.xybin.top';
var DATA = require('../../utils/fort-data.js');

Page({
  data: {
    rows: [],
    notice: '',
    copyText: '',
    status: '',
    sourceText: '',
    updated: '',
    loading: true
  },

  onLoad: function () {
    this.reload();
  },

  onPullDownRefresh: function () {
    var self = this;
    this.reload(function () { wx.stopPullDownRefresh(); });
  },

  /* 实时数据优先，失败回退内置快照（保证无网络也能看） */
  reload: function (done) {
    var self = this;
    this.setData({ loading: true });
    wx.request({
      url: BASE + '/api/data',
      method: 'GET',
      // GET 只带 data 参数、不设 content-type，避免 request:fail path not allowed
      data: { key: 'fortress' },
      header: {},
      timeout: 10000,
      success: function (res) {
        var payload = null;
        if (res.statusCode === 200 && res.data) {
          if (res.data.payload && Array.isArray(res.data.payload.rows)) payload = res.data.payload;
          else if (Array.isArray(res.data.rows)) payload = res.data;
        }
        if (payload) {
          self.apply(payload, '实时', res.data.updated_at || '');
        } else {
          self.apply(DATA, '离线快照', DATA.meta && DATA.meta.updated);
        }
      },
      fail: function () {
        self.apply(DATA, '离线快照', DATA.meta && DATA.meta.updated);
      },
      complete: function () {
        if (typeof done === 'function') done();
      }
    });
  },

  apply: function (payload, source, updatedAt) {
    var all = Array.isArray(payload.rows) ? payload.rows : [];
    // 网站一键复制只取已填时间的行
    var filled = all.filter(function (r) { return !!r.time; });
    var lines = filled.map(function (r) {
      return { al: r.al || '', fort: r.fort || '', time: r.time || '' };
    });
    var notice = typeof payload.notice === 'string' ? payload.notice : '';

    var text = lines.map(function (r) {
      return [r.al, r.fort, r.time].join('\t');
    }).join('\n');
    if (notice) text += (text ? '\n' : '') + notice;

    var upd = '';
    if (updatedAt) {
      var m = String(updatedAt).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
      upd = m ? (m[1] + ' ' + m[2]) : String(updatedAt).slice(0, 16);
    }

    this.setData({
      rows: lines,
      notice: notice,
      copyText: text,
      status: lines.length + ' 座已排时间 · 共 ' + all.length + ' 座',
      sourceText: source,
      updated: upd,
      loading: false
    });
  },

  /* 一键复制：内容与网站「一键复制」按钮完全一致 */
  copyPlan: function () {
    var text = this.data.copyText;
    if (!text) {
      wx.showToast({ title: '暂无可复制内容', icon: 'none' });
      return;
    }
    wx.setClipboardData({
      data: text,
      success: function () {
        wx.showToast({ title: '已复制 ' + text.split('\n').length + ' 行', icon: 'success' });
      },
      fail: function () {
        wx.showToast({ title: '复制失败', icon: 'none' });
      }
    });
  }
});
