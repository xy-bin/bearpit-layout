var DATA = require('../../utils/guides-data.js');
var MD = require('../../utils/guides-markdown.js');
var STORAGE_KEY = 'wjdr_mp_guides_state_v2';

function hash(text) {
  var h = 5381;
  var s = String(text || '');
  for (var i = 0; i < s.length; i++) {
    h = ((h << 5) + h) + s.charCodeAt(i);
  }
  return String(h >>> 0);
}

function cloneDefault() {
  return JSON.parse(JSON.stringify(DATA.guides));
}

Page({
  data: {
    categories: ['全部'],
    catIdx: 0,
    keyword: '',
    allGuides: [],
    filteredGuides: [],
    showDetail: false,
    activeGuide: null,
    blocks: [],
    unlocked: false,
    showAdminModal: false,
    adminInput: '',
    adminMode: 'unlock',
    showEditor: false,
    editing: null,
    showUrlModal: false,
    imgUrl: ''
  },

  onLoad: function () {
    this.load();
  },

  load: function () {
    var state = null;
    try { state = wx.getStorageSync(STORAGE_KEY); } catch (_) { state = null; }
    var guides = state && Array.isArray(state.guides) ? state.guides : cloneDefault();
    this.setData({
      allGuides: guides,
      adminHash: state && state.adminHash ? state.adminHash : ''
    }, this.refresh);
  },

  persist: function () {
    try {
      wx.setStorageSync(STORAGE_KEY, {
        v: 2,
        guides: this.data.allGuides,
        adminHash: this.data.adminHash || ''
      });
    } catch (_) {
      wx.showToast({ title: '本地保存失败', icon: 'none' });
    }
  },

  refresh: function () {
    var cats = ['全部'];
    this.data.allGuides.forEach(function (g) {
      if (g.category && cats.indexOf(g.category) < 0) cats.push(g.category);
    });
    if (this.data.catIdx >= cats.length) this.setData({ catIdx: 0 });
    var cat = cats[this.data.catIdx] || '全部';
    var tokens = String(this.data.keyword || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    var list = this.data.allGuides.filter(function (g) {
      if (cat !== '全部' && g.category !== cat) return false;
      if (!tokens.length) return true;
      var text = (g.title + ' ' + g.category + ' ' + g.summary + ' ' + (g.body || '')).toLowerCase();
      return tokens.every(function (t) { return text.indexOf(t) >= 0; });
    });
    list.sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.updated || 0) - (a.updated || 0);
    });
    this.setData({ categories: cats, filteredGuides: list });
  },

  onKeyword: function (e) {
    this.setData({ keyword: e.detail.value }, this.refresh);
  },

  onCatChange: function (e) {
    this.setData({ catIdx: Number(e.detail.value) }, this.refresh);
  },

  clearFilter: function () {
    this.setData({ keyword: '', catIdx: 0 }, this.refresh);
  },

  openGuide: function (e) {
    var id = e.currentTarget.dataset.id;
    var guide = null;
    this.data.allGuides.forEach(function (g) { if (g.id === id) guide = g; });
    if (!guide) return;
    this.setData({
      showDetail: true,
      activeGuide: {
        id: guide.id,
        title: guide.title,
        category: guide.category,
        summary: guide.summary,
        pinned: !!guide.pinned
      },
      blocks: MD.parse(guide.body)
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  closeDetail: function () {
    this.setData({ showDetail: false, activeGuide: null, blocks: [] });
  },

  copyText: function () {
    if (!this.data.activeGuide) return;
    var id = this.data.activeGuide.id;
    var guide = null;
    this.data.allGuides.forEach(function (g) { if (g.id === id) guide = g; });
    if (!guide) return;
    wx.setClipboardData({
      data: guide.title + '\n\n' + guide.body,
      success: function () { wx.showToast({ title: '正文已复制', icon: 'none' }); }
    });
  },

  /* ===== 管理员解锁（本地密码，不写入原站口令） ===== */
  showAdmin: function () {
    this.setData({
      showAdminModal: true,
      adminInput: '',
      adminMode: this.data.adminHash ? 'unlock' : 'set'
    });
  },

  onAdminInput: function (e) {
    this.setData({ adminInput: e.detail.value });
  },

  cancelAdmin: function () {
    this.setData({ showAdminModal: false, adminInput: '' });
  },

  confirmAdmin: function () {
    var value = this.data.adminInput;
    if (!value) {
      wx.showToast({ title: '请输入密码', icon: 'none' });
      return;
    }
    var h = hash(value);
    if (this.data.adminMode === 'set') {
      this.setData({ adminHash: h, unlocked: true, showAdminModal: false, adminInput: '' }, this.persist);
      wx.showToast({ title: '本地管理密码已设置', icon: 'none' });
      return;
    }
    if (h === this.data.adminHash) {
      this.setData({ unlocked: true, showAdminModal: false, adminInput: '' });
      wx.showToast({ title: '已解锁编辑', icon: 'none' });
    } else {
      wx.showToast({ title: '密码不正确', icon: 'none' });
    }
  },

  /* ===== 新建 / 编辑 / 删除 ===== */
  requireUnlock: function () {
    if (this.data.unlocked) return true;
    wx.showToast({ title: '请先点管理员解锁', icon: 'none' });
    return false;
  },

  newGuide: function () {
    if (!this.requireUnlock()) return;
    this.setData({
      showEditor: true,
      editing: {
        id: '',
        title: '',
        category: '攻略心得',
        summary: '',
        body: '',
        pinned: false
      }
    });
  },

  editGuide: function () {
    if (!this.requireUnlock()) return;
    var g = this.data.activeGuide;
    if (!g) return;
    var full = null;
    this.data.allGuides.forEach(function (x) { if (x.id === g.id) full = x; });
    if (!full) return;
    this.setData({
      showEditor: true,
      editing: {
        id: full.id,
        title: full.title || '',
        category: full.category || '',
        summary: full.summary || '',
        body: full.body || '',
        pinned: !!full.pinned
      }
    });
  },

  onEditInput: function (e) {
    var field = e.currentTarget.dataset.field;
    var editing = this.data.editing;
    editing[field] = e.detail.value;
    this.setData({ editing: editing });
  },

  onPinToggle: function (e) {
    var editing = this.data.editing;
    editing.pinned = e.detail.value;
    this.setData({ editing: editing });
  },

  cancelEditor: function () {
    this.setData({ showEditor: false, editing: null });
  },

  saveGuide: function () {
    var editing = this.data.editing;
    if (!editing) return;
    var title = String(editing.title || '').trim();
    if (!title) {
      wx.showToast({ title: '请填写标题', icon: 'none' });
      return;
    }
    var guides = this.data.allGuides.slice();
    var now = Date.now();
    var record = {
      id: editing.id || 'g' + now,
      title: title,
      category: String(editing.category || '攻略心得').trim() || '攻略心得',
      summary: String(editing.summary || '').trim(),
      body: String(editing.body || ''),
      pinned: !!editing.pinned,
      updated: now
    };
    var found = false;
    guides.forEach(function (g, i) {
      if (g.id === record.id) { guides[i] = record; found = true; }
    });
    if (!found) guides.unshift(record);
    this.setData({ allGuides: guides, showEditor: false, editing: null }, function () {
      this.persist();
      this.refresh();
      wx.showToast({ title: '攻略已保存', icon: 'none' });
    });
  },

  togglePin: function () {
    if (!this.requireUnlock()) return;
    var id = this.data.activeGuide ? this.data.activeGuide.id : '';
    var guides = this.data.allGuides.slice();
    guides.forEach(function (g) {
      if (g.id === id) { g.pinned = !g.pinned; g.updated = Date.now(); }
    });
    this.setData({ allGuides: guides }, function () {
      this.persist();
      this.refresh();
      wx.showToast({ title: '置顶状态已更新', icon: 'none' });
    });
  },

  deleteGuide: function () {
    if (!this.requireUnlock()) return;
    var self = this;
    var id = this.data.activeGuide ? this.data.activeGuide.id : '';
    wx.showModal({
      title: '删除攻略',
      content: '确定删除这篇文章吗？删除后可用备份恢复。',
      success: function (res) {
        if (!res.confirm) return;
        var guides = self.data.allGuides.filter(function (g) { return g.id !== id; });
        self.setData({ allGuides: guides, showDetail: false, activeGuide: null, blocks: [] }, function () {
          this.persist();
          this.refresh();
        });
      }
    });
  },

  /* ===== Markdown 工具栏 ===== */
  mdTool: function (e) {
    var type = e.currentTarget.dataset.md;
    var snippets = {
      h2: '\n## 小标题\n',
      h3: '\n### 小标题\n',
      bold: '**粗体**',
      italic: '*斜体*',
      ul: '\n- 列表项\n',
      ol: '\n1. 列表项\n',
      quote: '\n> 引用内容\n',
      table: '\n| 列1 | 列2 |\n| --- | --- |\n| 内容 | 内容 |\n',
      code: '\n```\n代码\n```\n',
      hr: '\n---\n'
    };
    var editing = this.data.editing;
    editing.body = String(editing.body || '') + (snippets[type] || '');
    this.setData({ editing: editing });
  },

  pickImage: function () {
    var self = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: function (res) {
        var path = res.tempFiles[0].tempFilePath;
        wx.getFileSystemManager().readFile({
          filePath: path,
          encoding: 'base64',
          success: function (r) {
            var editing = self.data.editing;
            editing.body = String(editing.body || '') + '\n![](data:image/jpeg;base64,' + r.data + ')\n';
            self.setData({ editing: editing });
          },
          fail: function () {
            wx.showToast({ title: '图片读取失败', icon: 'none' });
          }
        });
      }
    });
  },

  showImgUrl: function () {
    this.setData({ showUrlModal: true, imgUrl: '' });
  },

  onImgUrlInput: function (e) {
    this.setData({ imgUrl: e.detail.value });
  },

  cancelImgUrl: function () {
    this.setData({ showUrlModal: false, imgUrl: '' });
  },

  confirmImgUrl: function () {
    var url = String(this.data.imgUrl || '').trim();
    if (!url) return;
    var editing = this.data.editing;
    editing.body = String(editing.body || '') + '\n![](' + url + ')\n';
    this.setData({ editing: editing, showUrlModal: false, imgUrl: '' });
  },

  /* ===== 备份 / 清空 / 原站说明 ===== */
  exportBackup: function () {
    wx.setClipboardData({
      data: JSON.stringify({ v: 2, guides: this.data.allGuides }, null, 2),
      success: function () { wx.showToast({ title: '备份 JSON 已复制', icon: 'none' }); }
    });
  },

  importBackup: function () {
    var self = this;
    wx.getClipboardData({
      success: function (res) {
        try {
          var d = JSON.parse(res.data);
          if (!Array.isArray(d.guides)) throw new Error('bad');
          self.setData({ allGuides: d.guides, catIdx: 0 }, function () {
            this.persist();
            this.refresh();
            wx.showToast({ title: '备份已导入', icon: 'none' });
          });
        } catch (_) {
          wx.showToast({ title: '剪贴板不是有效备份', icon: 'none' });
        }
      }
    });
  },

  clearAll: function () {
    if (!this.requireUnlock()) return;
    var self = this;
    wx.showModal({
      title: '清空全部攻略',
      content: '不可撤销，建议先导出备份。确定清空吗？',
      success: function (res) {
        if (!res.confirm) return;
        self.setData({ allGuides: [], showDetail: false, activeGuide: null, blocks: [] }, function () {
          this.persist();
          this.refresh();
        });
      }
    });
  },

  cloudNotice: function () {
    wx.showModal({
      title: '云端同步说明',
      content: '原站使用 Cloudflare KV 做云端发布与管理员解锁；个人主体小程序没有对应后端接口，当前版本为本机存储与本地管理密码。需要多人同步请继续使用原网站。',
      showCancel: false
    });
  },

  openOriginal: function () {
    wx.setClipboardData({
      data: 'https://wjdr.xybin.top/guides/index.html',
      success: function () { wx.showToast({ title: '原站地址已复制', icon: 'none' }); }
    });
  }
});
