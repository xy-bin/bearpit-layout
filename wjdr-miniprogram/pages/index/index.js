Page({
  data: {
    title: '永誓盟 · 工具站',
    nativeCards: [
      { id: 'players', icon: '🔍', title: '玩家查询', desc: '按 ID、昵称、旧昵称或备注检索 491 位玩家', path: '/pages/players/players' },
      { id: 'kingdom-finder', icon: '🌐', title: '区服信息查询', desc: '输入区服号，查英雄换代、火晶与战争学院开放时间', path: '/pages/kingdom-finder/kingdom-finder' },
      { id: 'calendar', icon: '📅', title: '活动日历', desc: '时间轴/周/月三视图，可看活动排期与详情', path: '/pages/calendar/calendar' },
      { id: 'fortress', icon: '🏯', title: '堡垒时间', desc: '网站当前开启时间，与一键复制同款，可直接复制', path: '/pages/fortress/fortress' },
      { id: 'bearpit', icon: '🐻', title: '熊坑导出图', desc: '只读展示内置布局导出图，可缩放、保存到相册', path: '/pages/bearpit/bearpit' },
      { id: 'chain', icon: '📝', title: '活动接龙', desc: '查看正在进行的接龙，在线填写提交，内容仅发布人可见', path: '/pages/chain/chain' },
      { id: 'calc-lgem', icon: '💎', title: '装备宝石计算', desc: '领主装备与宝石升级材料、属性战力变化', path: '/pages/calc-lgem/calc-lgem' },
      { id: 'calc-fire', icon: '🔥', title: '火晶建筑计算', desc: '8类建筑火晶消耗与精炼周数推算', path: '/pages/calc-fire/calc-fire' },
      { id: 'calc-t11', icon: '⚔️', title: 'T11科技计算', desc: '10组科技7类资源与加速天数', path: '/pages/calc-t11/calc-t11' },
      { id: 'calc-expert', icon: '🧠', title: '专家升级消耗计算', desc: '11位专家好感印记与技能书经验', path: '/pages/calc-expert/calc-expert' },
      { id: 'calc-pet', icon: '🐾', title: '宠物消耗计算', desc: '15只宠物食物、进阶材料与洗炼上限', path: '/pages/calc-pet/calc-pet' },
      { id: 'earth', icon: '🜨', title: '地心推演', desc: 'T10/T11兵比推演，敌方按关卡读取，5,151组搜索', path: '/pages/earth/earth' },
      { id: 'giftcode', icon: '🎁', title: '兑换码助手', desc: '兑换码一键复制、自建码本地保存、直达官方兑换页', path: '/pages/giftcode/giftcode' }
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
  }
});
