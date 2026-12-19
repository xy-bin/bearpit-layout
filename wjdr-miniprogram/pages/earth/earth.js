/* 地心推演：T10/T11 兵比推演。引擎在 workers/earth-optimizer.js，关卡/匹配在 utils/earth-core-data.js。
   OCR 走自有服务器 /api/ocr（网站 earth 页面不动）。 */
var C = require('../../utils/calc-core.js');
var E = require('../../utils/earth-core-data.js');
var HeroBattle = require('../../utils/earth-engine.js');
var EC = E.core;
var STAGES = E.stages;
var BASE = 'https://wjdr.xybin.top';

var troopNames = ['盾兵', '矛兵', '射手'];
var metricNames = ['攻击', '防御', '穿透', '生命'];
var RUNS = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
var DIVISIONS = [
  { v: 'pet', l: '宠物' }, { v: 'gems', l: '宝石' },
  { v: 'research', l: '研究所' }, { v: 'gear', l: '领主装备' }
];

function sideTemplate() {
  return {
    mode: 'counts', total: '', counts: ['', '', ''], tiers: [11, 11, 11],
    bonus: [
      ['', '', '', ''], ['', '', '', ''], ['', '', '', '']
    ]
  };
}
function emptyResult() {
  return { best: null, top: [], distribution: '', wins: '', own: '', enemy: '' };
}

function fmt(n) {
  n = Number(n) || 0;
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function pct(w, total) {
  if (!total) return '0.0%';
  return (w / total * 100).toFixed(1) + '%';
}

Page({
  data: {
    source: 'stage',
    own: sideTemplate(),
    enemy: sideTemplate(),
    enemySourceText: '尚未选择关卡 · 敌方数据只从关卡库读取',
    runs: 20,
    runsOptions: RUNS.map(function (r) { return { v: r, l: fmt(r) + ' 次' }; }),
    troopNames: troopNames, metricNames: metricNames,

    // 关卡模式
    divisions: DIVISIONS,
    divisionIdx: 0,
    stageNumber: '11',
    stageCandidates: [],
    stageMatchInfo: '',

    // 弹层（统一 gsheet）
    sheetShow: false, sheetTitle: '', sheetField: '', sheetValue: null, sheetOptions: [],
    sheetSide: '', sheetK: null,

    // 计算
    calculating: false,
    progress: { percent: 0, phase: '', groups: '', elapsed: '', remaining: '' },
    result: emptyResult(),
    hasResult: false,

    // 优先级
    priDivisionIdx: 0,
    priStep: 10,
    petLink: 'combined',
    priRunning: false,
    priStatus: '',
    priRows: [],
    hasPri: false,

    ocrBusy: false,
    ocrStatus: '',
    enemyLocked: false
  },

  onLoad: function () {
    this.worker = null;
    this.timers = [];
  },
  onUnload: function () {
    if (this.worker) { try { this.worker.terminate(); } catch (e) {} this.worker = null; }
    this.timers.forEach(function (t) { clearTimeout(t); });
    if (this._matchTimer) clearTimeout(this._matchTimer);
  },
  /* ---------- 输入编辑 ---------- */
  onSourceChange: function (e) {
    var src = e.currentTarget.dataset.src;
    // 只有两种录入方式：选择关卡（敌方数据唯一来源）/ 传图识别（仅我方）。
    // 切换来源不影响已载入的敌方关卡数据。
    this.setData({ source: src, hasResult: false, result: emptyResult() });
    if (src === 'stage' && !this.data.enemyLocked) this.matchStage();
  },
  onToggleMode: function (e) {
    var side = e.currentTarget.dataset.side; // own / enemy
    if (side === 'enemy') return; // 敌方数据只从关卡库读取，禁止编辑
    var key = side + '.mode';
    var next = this.data[side].mode === 'counts' ? 'total' : 'counts';
    var patch = {};
    patch[key] = next;
    this.setData(patch);
  },
  // 把任意历史结构的 bonus 归一为标准 3×4 字符串数组（数组 / 数字 key 对象 / 方括号 key 都能读）
  normalizeBonus: function (raw) {
    var out = [];
    for (var k = 0; k < 3; k++) {
      var row = [];
      var src = Array.isArray(raw) ? raw[k] : (raw && (raw[k] != null ? raw[k] : raw[String(k)]));
      for (var j = 0; j < 4; j++) {
        var v = Array.isArray(src) ? src[j] : (src && (src[j] != null ? src[j] : src[String(j)]));
        row.push(v == null ? '' : String(v));
      }
      out.push(row);
    }
    return out;
  },
  setBonusCell: function (side, k, j, value) {
    var bonus = this.normalizeBonus(this.data[side].bonus);
    bonus[k][j] = value;
    var patch = {};
    patch[side + '.bonus'] = bonus;
    this.setData(patch);
  },
  onInput: function (e) {
    var f = e.currentTarget.dataset.f; // 如 own.counts.0 / enemy.bonus.1.2 / runs / stageNumber / priStep
    if (f && f.indexOf('enemy.') === 0) return; // 敌方数据只从关卡库读取，禁止输入
    var v = e.detail.value;
    // 加成编辑走专用写入，强制归一为标准数组，避免历史脏结构导致读取错位
    var m = /^(own|enemy)\.bonus\.(\d)\.(\d)$/.exec(f);
    if (m) { this.setBonusCell(m[1], Number(m[2]), Number(m[3]), v); return; }
    var patch = {};
    patch[f] = v;
    // 关卡编号变更：清空旧候选，防止误点旧候选载入旧数据；防抖自动匹配
    if (f === 'stageNumber') {
      patch.stageCandidates = [];
      patch.stageMatchInfo = '编号已修改，正在匹配…';
      var self = this;
      if (this._matchTimer) clearTimeout(this._matchTimer);
      this._matchTimer = setTimeout(function () { self.matchStage(); }, 350);
    }
    this.setData(patch);
  },
  // 弹层打开：等级、分区、次数、提升来源
  openSheet: function (e) {
    var field = e.currentTarget.dataset.field;
    var opts = [], title = '', value = null;
    if (field === 'runs') {
      opts = this.data.runsOptions; title = '每组重复次数'; value = this.data.runs;
    } else if (field === 'division') {
      opts = this.data.divisions.map(function (d, i) { return { v: i, l: d.l }; });
      title = '地心分区'; value = this.data.divisionIdx;
    } else if (field === 'priDivision') {
      opts = this.data.divisions.map(function (d, i) { return { v: i, l: d.l }; });
      title = '提升来源'; value = this.data.priDivisionIdx;
    } else if (field === 'petLink') {
      opts = [{ v: 'combined', l: '三兵种攻防六项一起提升' }, { v: 'separate', l: '三兵种攻击、防御分别提升' }];
      title = '宠物攻防联动'; value = this.data.petLink;
    } else if (field === 'tier') {
      var side = e.currentTarget.dataset.side, k = Number(e.currentTarget.dataset.k);
      if (side === 'enemy') return;
      opts = [{ v: 10, l: 'T10' }, { v: 11, l: 'T11' }];
      title = (side === 'own' ? '我方' : '对方') + troopNames[k] + '兵种等级';
      value = this.data[side].tiers[k];
    }
    this.setData({
      sheetShow: true, sheetField: field, sheetTitle: title, sheetOptions: opts, sheetValue: value,
      sheetSide: e.currentTarget.dataset.side || '', sheetK: e.currentTarget.dataset.k
    });
  },
  closeSheet: function () { this.setData({ sheetShow: false }); },
  noop: function () {},
  onSheetPick: function (e) {
    var v = e.currentTarget.dataset.v;
    var field = this.data.sheetField;
    var patch = { sheetShow: false };
    if (field === 'runs') patch.runs = Number(v);
    else if (field === 'division') { patch.divisionIdx = Number(v); }
    else if (field === 'priDivision') patch.priDivisionIdx = Number(v);
    else if (field === 'petLink') patch.petLink = v;
    else if (field === 'tier') {
      var side = this.data.sheetSide, k = Number(this.data.sheetK);
      if (side === 'enemy') return;
      patch[side + '.tiers[' + k + ']'] = Number(v);
    }
    this.setData(patch, function () {
      if (field === 'division' && this.data.source === 'stage') this.matchStage();
    }.bind(this));
  },
  /* ---------- 关卡匹配 ---------- */
  matchStage: function () {
    var division = this.data.divisions[this.data.divisionIdx];
    if (!division) {
      this.setData({ stageCandidates: [], stageMatchInfo: '请选择有效分区' });
      return;
    }
    var div = division.v;
    var num = String(this.data.stageNumber || '').replace(/\D/g, '');
    if (!num) { this.setData({ stageCandidates: [], stageMatchInfo: '请输入关卡编号（如 183 表示 18-3）' }); return; }
    var list = STAGES.stages.filter(function (s) {
      return s.division === div && String(s.number) === num;
    });
    if (!list.length) {
      // 模糊：同分区按编号包含
      list = STAGES.stages.filter(function (s) {
        return s.division === div && String(s.number).indexOf(num) === 0;
      }).slice(0, 30);
    }
    if (!list.length) {
      this.setData({ stageCandidates: [], stageMatchInfo: '未匹配到关卡，请检查分区与编号' });
      return;
    }
    var self = this;
    var cands = list.slice(0, 12).map(function (s, i) {
      return {
        idx: i,
        label: s.chapter ? ('第' + s.chapter[0] + '-' + s.chapter[1] + '关') : ('关' + s.number),
        detail: '盾' + fmt(s.counts[0]) + ' 矛' + fmt(s.counts[1]) + ' 射' + fmt(s.counts[2]) +
          ' · T' + s.tiers.join('/T'),
        stage: s
      };
    });
    // 当前分区有精确编号匹配就直接载入该分区关卡，无需再点选。
    // 即使其它分区也有同编号（如 17-10 四个分区都有），也只认当前所选分区。
    var exact = list.filter(function (s) { return String(s.number) === num; });
    if (exact.length >= 1) {
      var pick = cands.filter(function (c) { return c.stage.id === exact[0].id; })[0] || cands[0];
      this.applyStage(pick.stage, pick.label);
      return;
    }
    // 只有模糊匹配（编号前缀）时才列出候选让用户点选
    this.setData({
      stageCandidates: cands,
      stageMatchInfo: '无精确编号，匹配到 ' + list.length + ' 个相近关卡，请点选下方载入敌方数据'
    });
  },
  // 把关卡敌方数据写入并锁定（唯一入口，供自动载入与点选共用）
  applyStage: function (s, label) {
    var bonus = s.panel.map(function (row) {
      return row.map(function (v) { return String(v); });
    });
    var countsText = '盾' + fmt(s.counts[0]) + ' / 矛' + fmt(s.counts[1]) + ' / 射' + fmt(s.counts[2]);
    // 先构造完整 enemy 对象再整体写入，避免路径写法在部分基础库下未合并进 enemy
    var enemy = {
      mode: 'counts', total: '',
      counts: s.counts.map(String),
      tiers: s.tiers.slice(),
      bonus: bonus
    };
    this.setData({
      enemy: enemy,
      enemyLocked: true,
      enemySourceText: '已载入 ' + label + ' · T' + s.tiers.join('/T') + ' · ' + countsText,
      stageMatchInfo: '已载入：' + label + '（敌方数据已锁定为关卡原值）',
      stageCandidates: [],
      hasResult: false, result: emptyResult()
    });
  },
  pickStage: function (e) {
    var idx = Number(e.currentTarget.dataset.idx);
    var cand = this.data.stageCandidates[idx];
    if (!cand) return;
    this.applyStage(cand.stage, cand.label);
  },

  /* ---------- OCR 传图 ---------- */
  chooseImage: function () {
    var self = this;
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function (res) {
        var file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        self.setData({ ocrBusy: true, ocrStatus: '正在读取图片…', hasResult: false });
        wx.getFileSystemManager().readFile({
          filePath: file.tempFilePath, encoding: 'base64',
          success: function (fr) {
            self.doOcr(fr.data);
          },
          fail: function () {
            self.setData({ ocrBusy: false, ocrStatus: '图片读取失败' });
          }
        });
      }
    });
  },
  doOcr: function (base64) {
    var self = this;
    this.setData({ ocrStatus: '正在识别战报（首次约需 20 秒）…' });
    wx.request({
      url: BASE + '/api/ocr',
      method: 'POST',
      header: { 'content-type': 'application/json' },
      timeout: 180000,
      data: { image: 'data:image/png;base64,' + base64 },
      success: function (res) {
        var d = res.data || {};
        if (!d.ok) {
          self.setData({ ocrBusy: false, ocrStatus: '识别失败：' + (d.message || d.error || '未知错误') });
          return;
        }
        self.applyOcrFields(d.fields || []);
        self.setData({
          ocrBusy: false,
          ocrStatus: '识别完成，请核对下方数据（红色为待核对项）'
        });
      },
      fail: function (e) {
        self.setData({ ocrBusy: false, ocrStatus: '识别请求失败：' + (e.errMsg || '网络错误') });
      }
    });
  },
  // 服务端 OCR 交叉修正的兜底：同侧众数修正两位漏位（41→411、13→113）、补全缺失等级。
  // 服务端已部署 c9ce846 时此逻辑幂等，不会误伤；未部署时也能在本端修正。
  correctOcrFields: function (fields) {
    if (!Array.isArray(fields)) return fields;
    var digits = function (v) { return String(v === null || v === undefined ? '' : v).replace(/[^\d]/g, ''); };
    var missingDigit = function (short, long) {
      var a = digits(short), b = digits(long);
      if (b.length !== a.length + 1) return false;
      var i = 0;
      for (var j = 0; j < b.length && i < a.length; j++) if (b[j] === a[i]) i++;
      return i === a.length;
    };
    var sideOf = function (f) { return (f.side === 1 || f.side === '1') ? 1 : 0; };
    // 加成：同侧两位整数若是某高频三位数漏一位，修正为三位数
    var bonus = [[], []];
    fields.forEach(function (f) {
      if (f && f.type === 'bonus' && f.value !== null && f.value !== undefined) bonus[sideOf(f)].push(f);
    });
    bonus.forEach(function (arr) {
      if (arr.length < 2) return;
      var freq = {};
      arr.forEach(function (f) { var k = String(f.value); freq[k] = (freq[k] || 0) + 1; });
      arr.forEach(function (f) {
        if (digits(f.value).length !== 2) return;
        Object.keys(freq).forEach(function (cand) {
          if (freq[cand] < 2 || cand === String(f.value) || !missingDigit(f.value, cand)) return;
          f.value = Number(cand);
        });
      });
    });
    // 等级：同侧多数一致时补全缺失格
    var tiers = [[], []];
    fields.forEach(function (f) {
      if (f && f.type === 'tier' && f.value !== null && f.value !== undefined) tiers[sideOf(f)].push(f);
    });
    fields.forEach(function (f) {
      if (!f || f.type !== 'tier' || (f.value !== null && f.value !== undefined)) return;
      var arr = tiers[sideOf(f)];
      if (arr.length < 2) return;
      var freq = {};
      arr.forEach(function (x) { var k = String(x.value); freq[k] = (freq[k] || 0) + 1; });
      var best = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; })[0];
      if (best && freq[best] >= 2) f.value = Number(best);
    });
    return fields;
  },
  applyOcrFields: function (fields) {
    if (!Array.isArray(fields)) return;
    fields = this.correctOcrFields(fields);
    var num = function (v) {
      var s = String(v === null || v === undefined ? '' : v).trim();
      if (/[a-zA-Z]/.test(s)) s = s.replace(/[oOnN]/g, '0').replace(/[lI]/g, '1').replace(/[^\d.]/g, '');
      if (s === '') return null;
      var n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    var own = this.data.own, enemy = this.data.enemy;
    // 敌方数据只从关卡库读取，OCR 只写我方；识别结果里的敌方字段一律忽略。
    var sides = { own: own };
    var grid = { own: null };
    // 先把结构归一为合法 3×4 / 3 / 3，杜绝脏字段把数组写成对象
    ['own'].forEach(function (name) {
      var s = sides[name];
      var bonus = Array.isArray(s.bonus) ? s.bonus.map(function (row) {
        return Array.isArray(row) && row.length === 4 ? row.slice() : ['0', '0', '0', '0'];
      }) : [];
      while (bonus.length < 3) bonus.push(['0', '0', '0', '0']);
      grid[name] = {
        bonus: bonus.slice(0, 3),
        counts: Array.isArray(s.counts) && s.counts.length === 3 ? s.counts.slice() : ['', '', ''],
        tiers: Array.isArray(s.tiers) && s.tiers.length === 3 ? s.tiers.slice() : [11, 11, 11]
      };
    });
    fields.forEach(function (f) {
      if (!f) return;
      var name = (f.side === 1 || f.side === '1') ? 'enemy' : 'own';
      if (name === 'enemy') return; // 敌方只走关卡库
      var target = grid[name];
      var side = sides[name];
      var k = Number(f.kind), j = Number(f.metric), v = num(f.value);
      if (f.type === 'bonus') {
        if (!(k >= 0 && k < 3 && j >= 0 && j < 4) || v === null) return;
        target.bonus[k][j] = String(v);
      } else if (f.type === 'count') {
        if (!(k >= 0 && k < 3) || v === null || v < 0) return;
        target.counts[k] = String(Math.round(v));
        side.mode = 'counts';
      } else if (f.type === 'tier') {
        if (!(k >= 0 && k < 3) || (v !== 10 && v !== 11)) return;
        target.tiers[k] = v;
      } else if (f.type === 'mode') {
        if (f.value === 'counts' || f.value === 'total') side.mode = f.value;
      }
    });
    ['own'].forEach(function (name) {
      var s = sides[name], t = grid[name];
      s.bonus = t.bonus; s.counts = t.counts; s.tiers = t.tiers;
    });
    this.setData({ own: own });
  },
  /* ---------- 计算 ---------- */
  validateInput: function () {
    var input = this.readFields();
    return input;
  },
  readFields: function () {
    var own = this.data.own, enemy = this.data.enemy;
    // 敌方数据唯一来源是关卡库：未载入关卡不允许推演，避免手填/识别填错红绿列。
    if (!this.data.enemyLocked) throw new Error('请先在上方选择关卡载入敌方数据');
    var num = function (v, label) {
      var s = String(v === null || v === undefined ? '' : v).trim();
      if (s === '') throw new Error('请补全' + label);
      // OCR 常把 0 读成 n/o、1 读成 l/I，含字母时先纠错再校验
      if (/[a-zA-Z]/.test(s)) s = s.replace(/[oOnN]/g, '0').replace(/[lI]/g, '1').replace(/[^\d.]/g, '');
      var n = Number(s);
      if (!Number.isFinite(n) || n < 0) throw new Error(label + '不是有效数字');
      return n;
    };
    var total;
    if (own.mode === 'total') {
      total = num(own.total, '我方总兵量');
    } else {
      var oc = own.counts.map(function (v, k) { return num(v, '我方' + troopNames[k] + '兵数'); });
      total = oc.reduce(function (a, b) { return a + b; }, 0);
    }
    if (!Number.isSafeInteger(total) || total <= 0) throw new Error('我方总兵量须大于0');
    var enemyCounts = enemy.counts.map(function (v, k) { return num(v, '对方' + troopNames[k] + '兵数'); });
    // 加成结构自愈：历史版本用方括号路径写入会把 bonus 写成对象，
    // WXML 里 bonus[k][j] 仍能显示，但结构并非标准数组。统一归一后再读取。
    var self = this;
    var bonus = [own, enemy].map(function (side, si) {
      return self.normalizeBonus(side.bonus).map(function (row) {
        return row.map(function (v) {
          // 加成默认 0，留空不阻断推演
          if (String(v).trim() === '') return 0;
          return num(v, '');
        });
      });
    });
    return {
      total: total,
      enemy: enemyCounts,
      bonus: bonus,
      tiers: [own.tiers.slice(), enemy.tiers.slice()],
      runs: this.data.runs
    };
  },
  freshSeeds: function (n, exclude) {
    var used = new Set(exclude || []), seeds = [], i = 1;
    while (seeds.length < n) {
      var s = String(i++);
      if (!used.has(s)) { seeds.push(s); used.add(s); }
    }
    return seeds;
  },
  // 同步计算（引擎为纯 JS，直接调用；用 setTimeout 让"计算中"先渲染）
  runEngine: function (input, onDone) {
    var __t0 = Date.now();
    var units = ['infantry', 'lancer', 'marksman'];
    var stats = function (sIdx) {
      var o = {};
      units.forEach(function (u, k) {
        o[u] = { attack: input.bonus[sIdx][k][0], defense: input.bonus[sIdx][k][1],
          lethality: input.bonus[sIdx][k][2], health: input.bonus[sIdx][k][3] };
      });
      return o;
    };
    var defenderTroops = {};
    units.forEach(function (u, k) {
      var t = input.enemy[k];
      if (t > 0) defenderTroops[u + '_t' + input.tiers[1][k]] = t;
    });
    var battleInput = {
      engagement_type: 'labyrinth', maxRounds: 1500,
      attacker: { troops: { ['infantry_t' + input.tiers[0][0]]: input.total }, stats: stats(0), heroes: [] },
      defender: { troops: defenderTroops, stats: stats(1), heroes: [] }
    };
    var result = HeroBattle.optimize(battleInput, {
      repeats: input.runs, seed: 'ground-local', totalTroops: input.total,
      tiers: input.tiers[0], sampleSeeds: input.seeds, progress: function () {}
    });
    var candidates = result.top.slice(0, 10);
    var reviewed = HeroBattle.validateCandidates(battleInput, candidates, {
      totalTroops: input.total, tiers: input.tiers[0], sampleSeeds: input.validationSeeds,
      progress: function () {}
    });
    onDone({
      type: 'done', best: reviewed.rows[0], top: reviewed.rows,
      tested: result.tested, runs: input.runs, elapsedMs: Date.now() - __t0
    });
  },
  startCalc: function () {
    var self = this;
    if (this.data.calculating) return;
    var input;
    try { input = this.validateInput(); }
    catch (e) { wx.showToast({ title: e.message, icon: 'none' }); return; }
    input.seeds = this.freshSeeds(input.runs);
    input.validationSeeds = this.freshSeeds(input.runs * 10, input.seeds);
    this.setData({ calculating: true, hasResult: false, calcError: '', result: emptyResult(),
      progress: { percent: 5, phase: '搜索兵比', groups: '遍历 5,151 组…', elapsed: '计算中', remaining: '请稍候' } });
    // 延迟一帧让 UI 渲染"计算中"，再同步执行引擎
    setTimeout(function () {
      try {
        self.runEngine(input, function (msg) {
          self.showResult(msg);
        });
      } catch (e) {
        self.setData({ calculating: false, calcError: '计算失败：' + (e.message || e) });
      }
    }, 50);
  },
  stopCalc: function () {
    // 同步计算无法中断，仅重置状态提示
    this.setData({ calculating: false });
  },
  showResult: function (m) {
    var b = m.best;
    var top = (m.top || []).map(function (row, i) {
      return {
        rank: i + 1,
        ratio: row.p.join(' / '),
        winRate: pct(row.wins, m.runs * 10),
        wins: row.wins + '/' + (m.runs * 10),
        own: fmt(row.ownMean), enemy: fmt(row.enemyMean)
      };
    });
    var status = b.wins === m.runs * 10 ? '全胜' : (b.wins > 0 ? '部分获胜' : '未获胜');
    this.setData({
      calculating: false,
      hasResult: true,
      result: {
        bestRatio: b.p.join(' / '),
        status: status,
        winRate: pct(b.wins, m.runs * 10),
        wins: b.wins,
        total: m.runs * 10,
        own: fmt(b.ownMean),
        enemy: fmt(b.enemyMean),
        top: top,
        tested: fmt(m.tested || 0),
        elapsed: Math.round((m.elapsedMs || 0) / 1000) + '秒'
      }
    });
  },
  /* ---------- 提升优先级分析 ---------- */
  startPriority: function () {
    var self = this;
    if (!this.data.hasResult || this.data.priRunning) {
      wx.showToast({ title: this.data.priRunning ? '分析中' : '请先完成兵比推演', icon: 'none' });
      return;
    }
    var division = this.data.divisions[this.data.priDivisionIdx];
    if (!division) { wx.showToast({ title: '请选择有效分区', icon: 'none' }); return; }
    var div = division.v;
    var step = Number(this.data.priStep);
    if (!Number.isFinite(step) || step <= 0) { wx.showToast({ title: '提升增量须大于0', icon: 'none' }); return; }
    var baseInput;
    try { baseInput = this.validateInput(); }
    catch (e) { wx.showToast({ title: e.message, icon: 'none' }); return; }

    var bundles = EC.bundles(div, this.data.petLink);
    this.setData({ priRunning: true, priStatus: '准备分析 ' + bundles.length + ' 种方案…', priRows: [], hasPri: false });

    var runs = Math.min(baseInput.runs, 20);
    var baseWin = this.data.result.wins / this.data.result.total; // 基准胜率
    var rows = [], i = 0;
    var self2 = this;
    function next() {
      if (i >= bundles.length) {
        rows.sort(function (a, b) { return b.delta - a.delta; });
        self2.setData({ priRunning: false, priStatus: '分析完成（' + bundles.length + ' 种方案）', priRows: rows, hasPri: true });
        return;
      }
      var bundle = bundles[i++];
      self2.setData({ priStatus: '分析 ' + i + '/' + bundles.length + '：' + bundle.label + '…' });
      setTimeout(function () {
        try {
          // improved 只处理我方 3x4 面板；对方面板保持不变
          var improvedOwn = EC.improved(baseInput.bonus[0], bundle, step);
          var input = {
            total: baseInput.total, enemy: baseInput.enemy,
            bonus: [improvedOwn, baseInput.bonus[1]],
            tiers: baseInput.tiers, runs: runs,
            seeds: self2.freshSeeds(runs), validationSeeds: null
          };
          input.validationSeeds = self2.freshSeeds(runs * 10, input.seeds);
          self2.runEngine(input, function (msg) {
            if (msg.type === 'done') {
              var b = msg.best;
              rows.push({
                label: bundle.label,
                winRate: pct(b.wins, runs * 10),
                delta: (b.wins / (runs * 10) - baseWin) * 100,
                ratio: b.p.join('/'),
                own: fmt(b.ownMean), enemy: fmt(b.enemyMean)
              });
            }
            setTimeout(next, 0);
          });
        } catch (e) {
          self2.setData({ priRunning: false, priStatus: '分析失败：' + (e.message || e) });
        }
      }, 30);
    }
    setTimeout(next, 50);
  },

  resetAll: function () {
    this.setData({
      source: 'stage', own: sideTemplate(), enemy: sideTemplate(),
      enemySourceText: '尚未选择关卡 · 敌方数据只从关卡库读取',
      hasResult: false, result: emptyResult(), hasPri: false, priRows: [],
      ocrStatus: '', stageMatchInfo: '', stageCandidates: [], enemyLocked: false
    });
    this.matchStage();
  }
});
