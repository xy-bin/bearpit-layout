try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

App({
  globalData: {
    appName: '永誓盟 · 工具站'
  },
  onLaunch() {
    try {
      const logs = wx.getStorageSync('wjdr_mp_launch_logs') || [];
      logs.unshift({ at: Date.now() });
      wx.setStorageSync('wjdr_mp_launch_logs', logs.slice(0, 20));
    } catch (_) {}
  }
});
