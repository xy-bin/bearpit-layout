try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

App({
  globalData: {
    appName: '永誓盟 · 工具站',
    originalSite: 'https://wjdr.xybin.top/',
    toolboxUrl: 'https://wjdr.xybin.top/toolbox/index.html',
    playersUrl: 'https://wjdr.xybin.top/players/index.html'
  },
  onLaunch() {
    try {
      const logs = wx.getStorageSync('wjdr_mp_launch_logs') || [];
      logs.unshift({ at: Date.now() });
      wx.setStorageSync('wjdr_mp_launch_logs', logs.slice(0, 20));
    } catch (_) {}
  }
});
