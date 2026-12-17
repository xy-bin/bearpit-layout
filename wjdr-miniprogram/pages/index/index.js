const app = getApp();

Page({
  data: {
    title: '永誓盟 · 工具站',
    subtitle: '原生小程序先遣版。原网站完整保留，未改动任何内容。',
    nativeCards: [
      { id: 'players', icon: '🔍', title: '玩家查询', desc: '按 ID、昵称、旧昵称或备注检索 491 位玩家', path: '/pages/players/players' },
      { id: 'tools', icon: '🧰', title: '工具箱', desc: '区服信息查询器，原生可用', path: '/pages/tools/tools' },
      { id: 'calendar', icon: '📅', title: '活动日历', desc: '时间轴/周/月三视图，可看活动排期与详情', path: '/pages/calendar/calendar' },
      { id: 'fortress', icon: '🏯', title: '堡垒时间', desc: '16 座、导出图、奖励图标、CSV、备份', path: '/pages/fortress/fortress' },
      { id: 'bearpit', icon: '🐻', title: '熊坑导出图', desc: '只读展示内置布局导出图，可缩放、保存到相册', path: '/pages/bearpit/bearpit' },
      { id: 'guides', icon: '📚', title: '攻略库', desc: '文档阅读、分类、全文搜索，图片可点开', path: '/pages/guides/guides' },
      { id: 'chain', icon: '📝', title: '接龙（本地）', desc: '本机保存的接龙清单，不联网', path: '/pages/chain/chain' }
    ],
    webCards: [
      { id: 'site', icon: '🌐', title: '原网站首页', desc: '完整原站，浏览器打开', url: 'https://wjdr.xybin.top/' },
      { id: 'bearpit', icon: '🐻', title: '熊坑', desc: '原站完整版：地图落位与拖拽', url: 'https://wjdr.xybin.top/bearpit/index.html' },
      { id: 'fortress', icon: '🏯', title: '堡垒', desc: '原站完整版：导出图与 CSV', url: 'https://wjdr.xybin.top/fortress/index.html' },
      { id: 'arsenal', icon: '⚔️', title: '兵工厂', desc: '原站功能', url: 'https://wjdr.xybin.top/arsenal/index.html' },
      { id: 'canyon', icon: '🗺️', title: '峡谷会战', desc: '原站功能', url: 'https://wjdr.xybin.top/canyon/index.html' },
      { id: 'guides', icon: '📚', title: '攻略库', desc: '原站完整版：编辑与云端同步', url: 'https://wjdr.xybin.top/guides/index.html' }
    ]
  },

  goNative(event) {
    const path = event.currentTarget.dataset.path;
    if (!path) {
      wx.showToast({ title: '即将开放', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: path,
      fail: function () {
        wx.showToast({ title: '页面暂未开放', icon: 'none' });
      }
    });
  },

  copyWeb(event) {
    const url = event.currentTarget.dataset.url;
    if (!url) return;
    wx.setClipboardData({
      data: url,
      success: function () {
        wx.showToast({ title: '链接已复制，可在浏览器打开', icon: 'none' });
      }
    });
  },

  copyHome() {
    this.copyWeb({ currentTarget: { dataset: { url: app.globalData.originalSite } } });
  }
});
