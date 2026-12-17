const STORAGE_KEY = 'wjdr_mp_chain_items';

Page({
  data: {
    title: '',
    content: '',
    items: []
  },

  onShow: function () {
    this.loadItems();
  },

  loadItems: function () {
    let items = [];
    try {
      items = wx.getStorageSync(STORAGE_KEY) || [];
    } catch (_) {
      items = [];
    }
    if (!Array.isArray(items)) items = [];
    this.setData({ items: items });
  },

  onTitleInput: function (event) {
    this.setData({ title: event.detail.value });
  },

  onContentInput: function (event) {
    this.setData({ content: event.detail.value });
  },

  addItem: function () {
    const title = this.data.title.trim();
    const content = this.data.content.trim();
    if (!title) {
      wx.showToast({ title: '请填写标题', icon: 'none' });
      return;
    }
    const items = this.data.items.slice();
    items.unshift({
      id: String(Date.now()),
      title: title,
      content: content,
      createdAt: Date.now()
    });
    try {
      wx.setStorageSync(STORAGE_KEY, items);
    } catch (_) {
      wx.showToast({ title: '本地保存失败', icon: 'none' });
      return;
    }
    this.setData({ items: items, title: '', content: '' });
    wx.showToast({ title: '已保存到本机', icon: 'none' });
  },

  removeItem: function (event) {
    const id = event.currentTarget.dataset.id;
    const self = this;
    wx.showModal({
      title: '删除接龙',
      content: '确定删除这条记录吗？',
      success: function (res) {
        if (!res.confirm) return;
        const items = self.data.items.filter(function (item) { return item.id !== id; });
        try { wx.setStorageSync(STORAGE_KEY, items); } catch (_) {}
        self.setData({ items: items });
      }
    });
  },

  copyAll: function () {
    const lines = this.data.items.map(function (item, index) {
      return (index + 1) + '. ' + item.title + (item.content ? '：' + item.content : '');
    });
    if (!lines.length) {
      wx.showToast({ title: '暂无内容', icon: 'none' });
      return;
    }
    wx.setClipboardData({
      data: lines.join('\n'),
      success: function () {
        wx.showToast({ title: '接龙已复制', icon: 'none' });
      }
    });
  }
});
