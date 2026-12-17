/* 接龙（联网版）：活动列表与表单配置来自网站，成员匿名提交。
   管理功能（新建/配置/查看全部/删除）保留在网站，小程序只做「展示 + 填写提交」。
   接口与网站同源：GET acts / config / mine，POST submit。 */
var BASE = 'https://wjdr.xybin.top';

/* 网站未配置活动时的兜底（与网站 chain/default-data.js 一致），保证空库也能填 */
var FALLBACK_ACTS = [
  {
    id: 'voe2026',
    title: 'VOE雪域联赛最新参战统计',
    notice: '发布人已设置填写的内容不会被其他人查看，保护隐私',
    fields: [
      { id: 'f1', label: '游戏昵称（例:不吃香菜）', type: 'text', required: true, placeholder: '例:不吃香菜' },
      { id: 'f2', label: '是否可以让别人控号', type: 'radio', required: true, options: ['是', '否'] },
      { id: 'f3', label: '诺拉远征1等级', type: 'checkbox', required: true, options: ['5级', '4级', '没有'] }
    ]
  }
];

function api(path, method, data) {
  return new Promise(function (resolve, reject) {
    var m = method || 'GET';
    // 修复 request:fail path not allowed：
    //  GET 请求不要设 content-type: application/json，也不要把参数手写进 URL 的 query。
    //  微信开发者工具/真机会把「带 ? 的 URL + application/json」拼成非法路径而拦截。
    //  改为：URL 只写纯路径，参数放进 data，由微信按标准方式转成 querystring。
    var opt = {
      url: BASE + '/api/chain/' + path,
      method: m,
      header: m === 'GET' ? {} : { 'content-type': 'application/json' },
      timeout: 10000,
      success: function (res) {
        if (res.statusCode === 200) resolve(res.data || {});
        else reject(new Error('HTTP_' + res.statusCode + ' ' + JSON.stringify(res.data || {})));
      },
      fail: function (e) {
        // 把微信底层的真实失败原因带出来（如域名未配置/路径非法/超时），便于定位
        var em = (e && (e.errMsg || e.message)) ? (e.errMsg || e.message) : '请求失败';
        reject(new Error(em));
      }
    };
    if (data) opt.data = data;
    wx.request(opt);
  });
}

/* 生成一个全新的匿名身份（不读写本地缓存） */
function makeCid() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

function getCid(act) {
  var key = 'wjdr_chain_cid_' + act;
  var v = '';
  try { v = wx.getStorageSync(key) || ''; } catch (e) {}
  if (!v) {
    v = makeCid();
    try { wx.setStorageSync(key, v); } catch (e) {}
  }
  return v;
}

/* 把网站字段结构预处理成小程序可直接渲染的形态（含选项 checked、数字范围提示） */
function prepareFields(fields, entryData) {
  return (fields || []).map(function (f) {
    var isText = f.type === 'text' || f.type === 'textarea' || f.type === 'number';
    var v = (entryData && entryData[f.id] !== undefined)
      ? entryData[f.id]
      : (f.type === 'checkbox' ? [] : '');
    var field = {
      id: f.id,
      label: f.label || f.id,
      type: f.type || 'text',
      required: !!f.required,
      placeholder: f.placeholder || '',
      textLike: isText,
      inputType: f.type === 'number' ? 'number' : 'text',
      value: v,
      min: f.min,
      max: f.max,
      rangeHint: '',
      optionsView: []
    };
    if (f.type === 'number' && ((f.min != null && f.min !== '') || (f.max != null && f.max !== ''))) {
      field.rangeHint = '范围：' + ((f.min != null && f.min !== '') ? f.min : '不限') +
        ' ~ ' + ((f.max != null && f.max !== '') ? f.max : '不限');
    }
    if (f.type === 'radio' || f.type === 'checkbox') {
      field.optionsView = (f.options || []).map(function (o) {
        return {
          label: o,
          checked: f.type === 'radio' ? (v === o) : (Array.isArray(v) && v.indexOf(o) >= 0)
        };
      });
    }
    return field;
  });
}

/* 把渲染态字段还原成网站原始配置结构（用于重新 prepareFields） */
function toRawFields(fields) {
  return (fields || []).map(function (f) {
    return {
      id: f.id, label: f.label, type: f.type, required: f.required,
      placeholder: f.placeholder,
      options: (f.optionsView || []).map(function (o) { return o.label; }),
      min: f.min, max: f.max
    };
  });
}

function buildData(fields) {
  var data = {};
  fields.forEach(function (f) {
    data[f.id] = f.textLike ? String(f.value == null ? '' : f.value).trim() : f.value;
  });
  return data;
}

function validate(fields) {
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i];
    var v = f.value;
    var empty = f.type === 'checkbox'
      ? (!Array.isArray(v) || !v.length)
      : !String(v == null ? '' : v).trim();
    if (f.required && empty) return '请填写：' + f.label;
    if (f.type === 'number' && !empty) {
      var n = Number(v);
      if (!isFinite(n)) return f.label + ' 需填写数字';
      if (f.min != null && f.min !== '' && n < Number(f.min)) return f.label + ' 不能小于 ' + f.min;
      if (f.max != null && f.max !== '' && n > Number(f.max)) return f.label + ' 不能大于 ' + f.max;
    }
  }
  return '';
}

function fmtTime(s) {
  if (!s) return '';
  var d = new Date(s);
  if (isNaN(d.getTime())) return '';
  var p = function (n) { return n < 10 ? '0' + n : '' + n; };
  return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

Page({
  data: {
    acts: [],
    currentAct: '',
    actTitle: '',
    notice: '',
    deadlineText: '',
    deadlinePassed: false,
    fields: [],
    myEntry: null,
    myStatus: '',
    isNewMode: false,
    submitting: false,
    loading: true,
    errMsg: ''
  },

  onLoad: function () {
    this.loadActs();
  },

  onPullDownRefresh: function () {
    var self = this;
    this.loadActs(function () { wx.stopPullDownRefresh(); });
  },

  /* 1. 拉取活动列表 */
  loadActs: function (done) {
    var self = this;
    api('acts', 'GET').then(function (r) {
      var acts = Array.isArray(r.acts) ? r.acts : [];
      if (!acts.length) acts = FALLBACK_ACTS.map(function (a) {
        return { id: a.id, title: a.title, deadline: '', fieldCount: a.fields.length };
      });
      self.setData({ acts: acts, errMsg: '', loading: false });
      // 优先沿用上次选中的活动，否则第一个
      var last = '';
      try { last = wx.getStorageSync('wjdr_chain_last_act') || ''; } catch (e) {}
      var pick = acts.filter(function (a) { return a.id === last; })[0] || acts[0];
      if (pick) self.selectAct({ currentTarget: { dataset: { id: pick.id } } });
      else if (done) done();
    }).catch(function (e) {
      self.setData({
        acts: FALLBACK_ACTS.map(function (a) { return { id: a.id, title: a.title, fieldCount: a.fields.length }; }),
        loading: false,
        errMsg: '网络不可用（' + (e.message || '未知') + '），当前显示内置接龙；提交需联网'
      });
      var first = FALLBACK_ACTS[0];
      if (first) self.selectAct({ currentTarget: { dataset: { id: first.id } } });
      else if (done) done();
    });
  },

  /* 2. 选择活动：读配置 + 读自己已提交那条 */
  selectAct: function (event) {
    var self = this;
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    try { wx.setStorageSync('wjdr_chain_last_act', id); } catch (e) {}
    this.setData({ currentAct: id, loading: true, errMsg: '', myEntry: null, myStatus: '', isNewMode: false });

    api('config', 'GET', { act: id }).then(function (r) {
      var cfg = r.config;
      if (!cfg || !cfg.fields) {
        var fb = FALLBACK_ACTS.filter(function (a) { return a.id === id; })[0];
        cfg = fb || { title: id, fields: [], notice: '', deadline: '' };
      }
      var passed = false, deadlineText = '';
      if (cfg.deadline) {
        var t = new Date(cfg.deadline).getTime();
        if (!isNaN(t)) {
          deadlineText = '截止：' + fmtTime(cfg.deadline);
          passed = t <= Date.now();
        }
      }
      self.setData({
        actTitle: cfg.title || id,
        notice: cfg.notice || '',
        deadlineText: deadlineText,
        deadlinePassed: passed,
        fields: prepareFields(cfg.fields, null)
      });
      return self.loadMine(id);
    }).then(function () {
      self.setData({ loading: false });
    }).catch(function (e) {
      self.setData({ loading: false, errMsg: '读取接龙配置失败：' + (e.message || '网络错误') });
    });
  },

  /* 3. 读自己已提交的条目（匿名 cid 隔离） */
  loadMine: function (act) {
    var self = this;
    var cid = getCid(act);
    return api('mine', 'GET', { act: act, cid: cid })
      .then(function (r) {
        var entry = r.entry || null;
        if (entry) {
          var patch = {
            myEntry: entry,
            myStatus: '✅ 你已提交（' + fmtTime(entry.updatedAt || entry.submittedAt) + '），可修改后重新提交覆盖',
            fields: prepareFields(self.data.fields.map(function (f) {
              return {
                id: f.id, label: f.label, type: f.type, required: f.required,
                placeholder: f.placeholder, options: f.optionsView.map(function (o) { return o.label; }),
                min: f.min, max: f.max
              };
            }), entry.data || {})
          };
          self.setData(patch);
        }
      }).catch(function () { /* 读不到自己那条不阻断填写 */ });
  },

  /* 4. 表单交互 */
  onFieldInput: function (e) {
    var fid = e.currentTarget.dataset.fid;
    var v = e.detail.value;
    var idx = -1;
    for (var i = 0; i < this.data.fields.length; i++) {
      if (this.data.fields[i].id === fid) { idx = i; break; }
    }
    if (idx < 0) return;
    var patch = {};
    patch['fields[' + idx + '].value'] = v;
    this.setData(patch);
  },

  onPickRadio: function (e) {
    var fid = e.currentTarget.dataset.fid, opt = e.currentTarget.dataset.opt;
    var fields = this.data.fields.map(function (f) {
      if (f.id !== fid) return f;
      f.value = opt;
      f.optionsView = f.optionsView.map(function (o) { o.checked = (o.label === opt); return o; });
      return f;
    });
    this.setData({ fields: fields });
  },

  onPickCheckbox: function (e) {
    var fid = e.currentTarget.dataset.fid, opt = e.currentTarget.dataset.opt;
    var fields = this.data.fields.map(function (f) {
      if (f.id !== fid) return f;
      var arr = Array.isArray(f.value) ? f.value.slice() : [];
      var i = arr.indexOf(opt);
      if (i >= 0) arr.splice(i, 1); else arr.push(opt);
      f.value = arr;
      f.optionsView = f.optionsView.map(function (o) { o.checked = arr.indexOf(o.label) >= 0; return o; });
      return f;
    });
    this.setData({ fields: fields });
  },

  /* 4.1 新接龙：换新身份 + 清空表单，作为一条全新记录填写（点击即生效，无需二次确认） */
  startNew: function () {
    var self = this;
    var act = this.data.currentAct;
    if (!act) return;
    if (this.data.deadlinePassed) {
      wx.showToast({ title: '接龙已截止', icon: 'none' });
      return;
    }
    // 生成并切换到新 cid：提交时作为新的一条写入
    var newCid = makeCid();
    try { wx.setStorageSync('wjdr_chain_cid_' + act, newCid); } catch (e) {}
    self.setData({
      myEntry: null,
      isNewMode: true,
      myStatus: '🆕 已开启新的接龙，填写后提交将作为新的一条记录',
      fields: prepareFields(toRawFields(self.data.fields), null)
    });
    wx.showToast({ title: '已开启新接龙', icon: 'success' });
  },

  /* 5. 提交 */
  submit: function () {
    var self = this;
    if (this.data.deadlinePassed) {
      wx.showToast({ title: '接龙已截止', icon: 'none' });
      return;
    }
    var msg = validate(this.data.fields);
    if (msg) { wx.showToast({ title: msg, icon: 'none' }); return; }
    var data = buildData(this.data.fields);
    var act = this.data.currentAct;
    if (!act) { wx.showToast({ title: '请先选择接龙', icon: 'none' }); return; }
    this.setData({ submitting: true });
    // act 同时走 query 和 body：兼容旧服务器（只读 query）与新服务器（读 query 或 body）。
    // 实测 POST+query 不会触发 path not allowed（该错误只在 GET 场景出现）。
    api('submit?act=' + encodeURIComponent(act), 'POST', {
      act: act, cid: getCid(act), data: data
    }).then(function (r) {
      self.setData({ submitting: false, myEntry: r.entry || null, isNewMode: false,
        myStatus: '✅ 提交成功（' + fmtTime(r.entry && (r.entry.updatedAt || r.entry.submittedAt)) + '），可继续修改或再开一条新接龙' });
      wx.showToast({ title: '提交成功', icon: 'success' });
    }).catch(function (e) {
      var m = e.message || '';
      wx.showToast({ title: m.indexOf('DEADLINE_PASSED') >= 0 ? '接龙已截止' : '提交失败，请重试', icon: 'none' });
      self.setData({ submitting: false });
    });
  },

  /* 6. 复制公告/说明 */
  copyNotice: function () {
    if (!this.data.notice) { wx.showToast({ title: '暂无说明', icon: 'none' }); return; }
    wx.setClipboardData({ data: this.data.notice });
  }
});
