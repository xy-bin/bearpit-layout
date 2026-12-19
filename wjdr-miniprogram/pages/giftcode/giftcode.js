/* 兑换码助手：内置码 + 本机自定义码，一键复制，直达官方兑换页。
   不调用官方任何接口、不代兑、不收集账号密码。 */
var OFFICIAL = 'https://wjdr-giftcode.centurygames.cn/';

// 内置兑换码（收集自网络攻略，标注来源分类；有效性以官方为准，随时可能过期）
var BUILTIN = [
  { code: 'WJDR666', tag: '通用' }, { code: 'WJDR888', tag: '通用' },
  { code: 'WJDR899', tag: '通用' }, { code: 'WJDR168', tag: '通用' },
  { code: 'WJDR988', tag: '通用' }, { code: 'WJDR2025', tag: '通用' },
  { code: 'WJDR2026', tag: '通用' }, { code: 'WJDR0101', tag: '通用' },
  { code: 'WJDR111', tag: '通用' }, { code: 'WJDR222', tag: '通用' },
  { code: 'WJDR333', tag: '通用' }, { code: 'WJDR6688', tag: '通用' },
  { code: 'WJDR999', tag: '通用' }, { code: 'WJDRXNKL', tag: '通用' },
  { code: 'WOAIWJDR', tag: '通用' }, { code: 'WJDRTB6666', tag: '通用' },
  { code: 'WJDRtaptap', tag: '通用' }, { code: '666WJDR2024', tag: '通用' },
  { code: 'TILI520', tag: '通用' }, { code: 'CHANGJIA520', tag: '通用' },
  { code: '50W666', tag: '通用' }, { code: 'WJDR300W', tag: '通用' },
  { code: 'FH666', tag: '通用' }, { code: 'FH777', tag: '通用' },
  { code: 'FH888', tag: '通用' }, { code: 'WZY666', tag: '通用' },
  { code: 'WZY777', tag: '通用' }, { code: 'WZY888', tag: '通用' },
  { code: 'JC666', tag: '通用' }, { code: 'JC888', tag: '通用' },
  { code: 'TIM666', tag: '通用' }, { code: 'TIM888', tag: '通用' },
  { code: 'LINGZHU520', tag: '通用' }, { code: 'VIP666', tag: '通用' },
  { code: 'VIP777', tag: '通用' }, { code: 'VIP888', tag: '通用' },
  { code: 'AIXIN', tag: '福利' }, { code: 'XIEXIE', tag: '福利' },
  { code: 'LYJ666', tag: '福利' }, { code: 'LYJ777', tag: '福利' },
  { code: 'LYJ888', tag: '福利' }, { code: 'DONGZHI520', tag: '福利' },
  { code: 'WJ11111', tag: '福利' }, { code: 'WJ88888', tag: '福利' },
  { code: 'WJDR5W', tag: '福利' }, { code: 'WJDR15W', tag: '福利' },
  { code: 'WJDR10W', tag: '福利' }, { code: 'YXQ20W', tag: '福利' },
  { code: 'HAPPY51', tag: '福利' }, { code: '30W666', tag: '福利' },
  { code: 'LNW888', tag: '福利' }, { code: 'LNW666', tag: '福利' },
  { code: 'XSY888', tag: '福利' }, { code: 'XSY666', tag: '福利' },
  { code: 'FM888', tag: '福利' }, { code: 'FM666', tag: '福利' },
  { code: '呆妹666', tag: '主播' }, { code: '呆妹888', tag: '主播' },
  { code: '朱芳雨666', tag: '主播' }, { code: '朱芳雨888', tag: '主播' },
  { code: '林子聪666', tag: '主播' }, { code: '林子聪888', tag: '主播' },
  { code: '吴樾666', tag: '限时·至2027-01-10' }, { code: '吴樾888', tag: '限时·至2027-01-10' },
  { code: '大聪666', tag: '限时·至2027-01-24' }, { code: '大聪888', tag: '限时·至2027-01-24' }
];

var KEY_MINE = 'giftcode_mine_v1';
var KEY_ROLE = 'giftcode_role_v1';

function lsGet(k, def) {
  try { var v = wx.getStorageSync(k); return v === '' || v === null || v === undefined ? def : v; }
  catch (e) { return def; }
}
function lsSet(k, v) { try { wx.setStorageSync(k, v); } catch (e) {} }

Page({
  data: {
    roleId: '',
    kingdom: '',
    newCode: '',
    showAdded: false,
    mine: [],
    codes: [],
    filteredCodes: []
  },

  onLoad: function () {
    var role = lsGet(KEY_ROLE, {});
    var mine = lsGet(KEY_MINE, []);
    if (!Array.isArray(mine)) mine = [];
    this.setData({ roleId: role.roleId || '', kingdom: role.kingdom || '', mine: mine });
    this.rebuild();
  },

  // 合并：自定义码在前（去重，自定义优先），内置码在后
  rebuild: function () {
    var mine = this.data.mine || [];
    var seen = {};
    var codes = [];
    mine.forEach(function (m) {
      var c = String(m.code || '').trim();
      if (!c || seen[c]) return;
      seen[c] = 1;
      codes.push({ code: c, tag: '我添加的', added: true });
    });
    BUILTIN.forEach(function (b) {
      if (seen[b.code]) return;
      seen[b.code] = 1;
      codes.push({ code: b.code, tag: b.tag, added: false });
    });
    var filtered = this.data.showAdded
      ? codes.filter(function (c) { return c.added; })
      : codes;
    this.setData({ codes: codes, filteredCodes: filtered });
  },

  onInput: function (e) {
    var f = e.currentTarget.dataset.f;
    var patch = {};
    patch[f] = e.detail.value;
    this.setData(patch, function () {
      lsSet(KEY_ROLE, { roleId: this.data.roleId, kingdom: this.data.kingdom });
    }.bind(this));
  },

  onNewCode: function (e) { this.setData({ newCode: e.detail.value }); },

  addCode: function () {
    var c = String(this.data.newCode || '').trim();
    if (!c) { wx.showToast({ title: '请输入兑换码', icon: 'none' }); return; }
    var mine = this.data.mine.slice();
    // 允许覆盖内置码：自定义优先
    var dup = mine.some(function (m) { return m.code === c; });
    if (dup) { wx.showToast({ title: '已经添加过了', icon: 'none' }); return; }
    mine.unshift({ code: c });
    lsSet(KEY_MINE, mine);
    this.setData({ mine: mine, newCode: '' });
    this.rebuild();
    wx.showToast({ title: '已添加', icon: 'success' });
  },

  removeCode: function (e) {
    var c = e.currentTarget.dataset.code;
    var mine = this.data.mine.filter(function (m) { return m.code !== c; });
    lsSet(KEY_MINE, mine);
    this.setData({ mine: mine });
    this.rebuild();
    wx.showToast({ title: '已删除', icon: 'success' });
  },

  toggleShowAdded: function () {
    this.setData({ showAdded: !this.data.showAdded }, this.rebuild.bind(this));
  },

  copyOne: function (e) {
    var code = e.currentTarget.dataset.code;
    wx.setClipboardData({
      data: code,
      success: function () { wx.showToast({ title: '已复制：' + code, icon: 'none' }); }
    });
  },

  copyAll: function () {
    var list = this.data.filteredCodes.map(function (c) { return c.code; });
    if (!list.length) { wx.showToast({ title: '没有可复制的码', icon: 'none' }); return; }
    wx.setClipboardData({
      data: list.join('\n'),
      success: function () { wx.showToast({ title: '已复制 ' + list.length + ' 个码', icon: 'success' }); }
    });
  },

  openOfficial: function () {
    // 小程序内不能直接用 navigator，用 web-view 需单独页；这里复制地址并提示
    wx.setClipboardData({
      data: OFFICIAL,
      success: function () {
        wx.showModal({
          title: '官方兑换中心',
          content: '官方地址已复制，请在浏览器中打开 wjdr-giftcode.centurygames.cn 兑换。iOS 用户也可在游戏内头像→设置→兑换码兑换。',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    });
  }
});
