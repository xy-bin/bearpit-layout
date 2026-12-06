/* 峡谷会战部署 —— 地图建筑点位提醒标注工具 */
'use strict';

const KEY = 'canyon.layout.v1';
const DEF = window.CANYON_DEFAULT || { points: [], phases: [], marks: {}, mapSize: 1076, mapHeight: 710 };
const MAP_W = DEF.mapSize || 1076;
const MAP_H = DEF.mapHeight || DEF.mapSize || 1076;
const ZONE_NAMES = { left: '左岸S', right: '右岸F', south: '下方I', center: '中央' };
const KIND_NAMES = { castle: '城堡', tower: '塔', fort: '要塞', core: '中心据点' };
/* 标记颜色：可自行改名 / 增删。key 保持稳定，已有标注靠 key 关联，改名不影响历史数据。
   默认 7 色与旧版完全一致，保证升级后已有标注显示不变。 */
const DEFAULT_COLORS = [
  { key:'red',    hex:'#ff5b5b', label:'BK'   },
  { key:'orange', hex:'#ff9d42', label:'晚风' },
  { key:'green',  hex:'#3fd07f', label:'车身' },
  { key:'blue',   hex:'#4aa8ff', label:'阿瑟' },
  { key:'gray',   hex:'#8fa0ad', label:'备注' },
  { key:'purple', hex:'#a970ff', label:'涛哥' },
  { key:'cyan',   hex:'#22d3d3', label:'兔子' }
];
const EXTRA_HEX = ['#ff6fb5','#ffd65b','#7ee0c0','#b98cff','#ff8f6b','#5ad1ff','#c2e35a','#f58fcf','#9aa7ff','#e0e0e0'];
const TEXT_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'white'];
const TEXT_COLOR_HEX = { red:'#ff5b5b', orange:'#ff9d42', yellow:'#ffd65b', green:'#3fd07f', blue:'#4aa8ff', white:'#ffffff' };

let colorDefs = normalizeColors(DEF.colorDefs);
let colorDraft = null;
let points = clonePoints(DEF.points);
let marks = normalizeMarks(DEF.marks || {});
let arrows = normalizeArrows(DEF.arrows);
let notes = normalizeNotes(DEF.notes);
let squads = normalizeSquads(DEF.squads);
/* 名单池 + 勾选生成的队伍标签（自由放置、可拖动） */
let roster = normalizeRoster(DEF.roster);
let teamTags = normalizeTeamTags(DEF.teamTags);
let rosterDraft = '';
let tagMode = false;               // 标签放置态：点地图空处放下待放置标签
let pendingTag = null;             // 待放置的新标签
let selectedTagId = '';
let editingTagId = '';             // 正在编辑成员的标签 id（非空=编辑态，保留原标签与地图位置）
let editBackup = null;             // 进入编辑态前的勾选快照，取消时恢复
let title = DEF.title || '峡谷会战 · 部署提醒标注';
let noticeLines = Array.isArray(DEF.notice) ? DEF.notice.slice() : (DEF.notice ? String(DEF.notice).split('\n') : []);
let selectedId = null;
let quickColor = '';
let drawMode = false;
let eraseMode = false;
let noteMode = false;
let selectedNoteId = '';
let drawing = null;
let currentTextColor = 'red';
let activeZone = 'all';
let searchText = '';
/* 方案：把当前整套布置存成命名快照，方便随机到不同方位时一键切换 */
let plans = [];
let activePlanId = '';
const selectedIds = new Set();

/* 标签规范化：旧数据里右岸是 [sN]、下方是 [N]，统一改为 F+数字 / I+数字。
   内部 id 保持不变（rN / nN），确保已有标注和坐标校准不丢失。 */
/* 颜色配置规范化：去重 key、校验 hex、名字兜底；至少保留一种颜色 */
function normalizeColors(list) {
  const out = [];
  const seen = new Set();
  (Array.isArray(list) ? list : []).forEach((c, i) => {
    if (!c || typeof c !== 'object') return;
    let key = String(c.key || '').trim();
    if (!key || seen.has(key)) key = newColorKey(out, seen);
    seen.add(key);
    const hex = /^#[0-9a-f]{6}$/i.test(c.hex || '') ? String(c.hex).toLowerCase() : DEFAULT_COLORS[i % DEFAULT_COLORS.length].hex;
    const label = String(c.label == null ? '' : c.label).trim().slice(0, 8) || ('颜色' + (i + 1));
    out.push({ key, hex, label });
  });
  return out.length ? out : DEFAULT_COLORS.map(c => ({ ...c }));
}
function newColorKey(list, seen) {
  const used = seen || new Set((list || []).map(c => c.key));
  let k;
  do { k = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); } while (used.has(k));
  return k;
}
function colorKeys() { return colorDefs.map(c => c.key); }
function hexOf(key) { const c = colorDefs.find(x => x.key === key); return c ? c.hex : ''; }
function labelOf(key) { const c = colorDefs.find(x => x.key === key); return c ? c.label : ''; }
function hexToRgba(hex, a) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#8fa0ad';
  const n = parseInt(h.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

/* ============ 方案（布置快照） ============ */
function newPlanId() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function normalizePlans(list) {
  return (Array.isArray(list) ? list : []).map(p => {
    if (!p || typeof p !== 'object') return null;
    const id = String(p.id || '').trim() || newPlanId();
    return {
      id,
      name: String(p.name || '').trim().slice(0, 24) || '未命名方案',
      marks: normalizeMarks(p.marks || {}),
      arrows: normalizeArrows(p.arrows),
      notes: normalizeNotes(p.notes),
      squads: normalizeSquads(p.squads),
      roster: normalizeRoster(p.roster),
      teamTags: normalizeTeamTags(p.teamTags),
      pickedMembers: normalizeRoster(p.pickedMembers),
      pickedLeader: String(p.pickedLeader == null ? '' : p.pickedLeader).trim().slice(0, 16),
      colorDefs: normalizeColors(p.colorDefs),
      title: typeof p.title === 'string' ? p.title : '',
      notice: Array.isArray(p.notice) ? p.notice.map(String) : [],
      updated: p.updated || ''
    };
  }).filter(Boolean);
}
function planMarkCount(p) { return Object.keys(p.marks || {}).filter(id => !isEmptyMark(p.marks[id])).length; }
function fmtPlanTime(s) {
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d.getTime())) return '';
  const p = n => String(n).padStart(2, '0');
  return (d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
/* 当前工作区快照（不含 points：点位校准是全局共用的） */
function snapshotPlan() {
  return {
    marks: JSON.parse(JSON.stringify(marks)),
    arrows: JSON.parse(JSON.stringify(arrows)),
    notes: JSON.parse(JSON.stringify(notes)),
    squads: JSON.parse(JSON.stringify(squads)),
    roster: roster.slice(),
    teamTags: JSON.parse(JSON.stringify(teamTags)),
    pickedMembers: pickedMembers.slice(),
    pickedLeader: pickedLeader,
    colorDefs: JSON.parse(JSON.stringify(colorDefs)),
    title: title,
    notice: noticeLines.slice()
  };
}
/* ============ 名单勾选面板 ============ */
let pickedMembers = [];           // 当前勾选的人员（顺序即展示顺序）
let pickedLeader = '';            // 当前指定的车头

function renderRosterPanel() {
  const rc = $('#rosterCount');
  if (rc) rc.textContent = roster.length ? (roster.length + ' 人') : '（空）';
  const pc = $('#pickCount');
  if (pc) pc.textContent = pickedMembers.length ? ('已选 ' + pickedMembers.length + ' 人') : '（未选）';
  const tc = $('#tagCount');
  if (tc) tc.textContent = teamTags.length ? (teamTags.length + ' 个') : '（无）';

  // 编辑态提示条与按钮文案
  const editing = !!editingTagId && !!findTag(editingTagId);
  const eb = $('#tagEditBar');
  if (eb) {
    eb.hidden = !editing;
    const label = $('#tagEditLabel');
    if (label) {
      const et = editing ? findTag(editingTagId) : null;
      label.textContent = et ? ('正在改「' + (et.name || '队伍') + '」的成员 · 改完点「保存修改」') : '';
    }
  }
  const createBtn0 = $('#btnTagCreate');
  if (createBtn0) createBtn0.textContent = editing ? '✓ 保存修改' : '生成队伍（显示在导出图）';
  const cancelBtn0 = $('#btnTagEditCancel');
  if (cancelBtn0) cancelBtn0.hidden = !editing;

  // 名册勾选列表
  const pick = $('#rosterPick');
  if (pick) {
    pick.textContent = '';
    if (!roster.length) {
      const e = document.createElement('div'); e.className = 'roster-empty';
      e.textContent = '名册为空。先在上方粘贴名单并点「解析名单」。';
      pick.appendChild(e);
    } else {
      roster.forEach(name => {
        const item = document.createElement('label');
        item.className = 'roster-item' + (pickedMembers.indexOf(name) >= 0 ? ' picked' : '');
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = pickedMembers.indexOf(name) >= 0;
        cb.addEventListener('change', () => {
          if (cb.checked) { if (pickedMembers.indexOf(name) < 0) pickedMembers.push(name); }
          else pickedMembers = pickedMembers.filter(x => x !== name);
          if (!pickedMembers.length) pickedLeader = '';
          else if (!pickedLeader || pickedMembers.indexOf(pickedLeader) < 0) pickedLeader = pickedMembers[0];
          renderRosterPanel();
        });
        const nm = document.createElement('span'); nm.className = 'ri-name'; nm.textContent = name;
        const lead = document.createElement('button'); lead.type = 'button';
        lead.className = 'ri-lead' + (pickedLeader === name && pickedMembers.indexOf(name) >= 0 ? ' active' : '');
        lead.textContent = pickedLeader === name && pickedMembers.indexOf(name) >= 0 ? '★ 车头' : '设车头';
        lead.addEventListener('click', e => {
          e.preventDefault();
          if (pickedMembers.indexOf(name) < 0) { toast('先勾选 ' + name); return; }
          pickedLeader = pickedLeader === name ? '' : name;
          renderRosterPanel();
        });
        item.append(cb, nm, lead);
        pick.appendChild(item);
      });
    }
  }

  // 标题里的队色下拉（生成用）
  const colorSel = $('#inTagColor');
  if (colorSel && !colorSel.dataset.ready) {
    colorSel.textContent = '';
    colorDefs.forEach(c => {
      const op = document.createElement('option'); op.value = c.key; op.textContent = c.label || c.key;
      colorSel.appendChild(op);
    });
    colorSel.dataset.ready = '1';
  }

  // 已生成标签列表
  const box = $('#tagList');
  if (box) {
    box.textContent = '';
    if (!teamTags.length) {
      const e = document.createElement('div'); e.className = 'roster-empty';
      e.textContent = '暂无队伍。勾选人员、起标题后点「生成队伍」，队伍会显示在导出图的左右栏。';
      box.appendChild(e);
    } else {
      teamTags.forEach((t, i) => {
        const row = document.createElement('div');
        row.className = 'tag-row' + (editingTagId === t.id ? ' editing' : '');
        row.dataset.id = t.id;
        const head = document.createElement('div'); head.className = 'tr-head';
        const name = document.createElement('input'); name.className = 'tr-name'; name.type = 'text';
        name.value = t.name; name.placeholder = '标签标题'; name.maxLength = 16;
        name.addEventListener('input', () => { t.name = name.value; persist(); renderTeamTags(); });
        const side = document.createElement('select'); side.className = 'tr-side';
        [['left', '左岸'], ['right', '右岸']].forEach(([v, lab]) => {
          const op = document.createElement('option'); op.value = v; op.textContent = lab;
          if (t.side === v) op.selected = true; side.appendChild(op);
        });
        side.addEventListener('change', () => { t.side = side.value; persist(); });
        const color = document.createElement('select'); color.className = 'tr-color';
        const none = document.createElement('option'); none.value = ''; none.textContent = '默认橙';
        color.appendChild(none);
        colorDefs.forEach(c => {
          const op = document.createElement('option'); op.value = c.key; op.textContent = c.label || c.key;
          if (t.color === c.key) op.selected = true; color.appendChild(op);
        });
        color.addEventListener('change', () => { t.color = color.value; persist(); renderTeamTags(); });
        const del = document.createElement('button'); del.type = 'button'; del.className = 'btn mini danger'; del.textContent = '删除';
        del.addEventListener('click', () => {
          if (!confirm('删除标签「' + (t.name || '未命名') + '」？')) return;
          teamTags = teamTags.filter(x => x.id !== t.id);
          if (selectedTagId === t.id) selectedTagId = '';
          if (editingTagId === t.id) { editingTagId = ''; editBackup = null; }
          persist(); renderRosterPanel(); renderTeamTags(); toast('已删除标签');
        });
        head.append(name, side, color, del);

        const mem = document.createElement('div'); mem.className = 'tr-mem';
        const leadSpan = document.createElement('span'); leadSpan.className = 'tr-lead';
        leadSpan.textContent = '车头：' + (t.leader || '—');
        const memSpan = document.createElement('span'); memSpan.className = 'tr-others';
        memSpan.textContent = '成员：' + (t.members.length ? t.members.join('、') : '—');
        const edit = document.createElement('button'); edit.type = 'button';
        edit.className = 'btn mini ghost' + (editingTagId === t.id ? ' active' : '');
        edit.textContent = editingTagId === t.id ? '编辑中…' : '改成员';
        edit.addEventListener('click', () => {
          if (editingTagId === t.id) { cancelTagEdit(); return; }
          beginTagEdit(t);
        });
        mem.append(leadSpan, memSpan, edit);
        row.append(head, mem);
        box.appendChild(row);
      });
    }
  }
}

/* ---- 成员原地编辑：保留原标签与地图位置，只改勾选成员 ---- */
function beginTagEdit(t) {
  if (!t) return;
  // 若正有另一个标签在编辑，先放弃它（不改动数据）
  if (editingTagId) { editingTagId = ''; editBackup = null; }
  // 备份当前勾选区与输入，取消时恢复
  const n0 = $('#inTagName'), s0 = $('#inTagSide'), c0 = $('#inTagColor');
  editBackup = {
    members: pickedMembers.slice(), leader: pickedLeader,
    name: n0 ? n0.value : '', side: s0 ? s0.value : 'left', color: c0 ? c0.value : ''
  };
  editingTagId = t.id;
  pickedMembers = [t.leader].concat(t.members || []).filter(Boolean);
  pickedLeader = t.leader || pickedMembers[0] || '';
  const n = $('#inTagName'), s = $('#inTagSide'), c = $('#inTagColor');
  if (n) n.value = t.name || '';
  if (s) s.value = t.side || 'left';
  if (c && c.dataset.ready) c.value = t.color || '';
  selectedTagId = t.id;
  if (tagMode) setTagMode(false);
  renderRosterPanel(); renderTeamTags();
  toast('正在改「' + (t.name || '队伍') + '」成员，改完点「保存修改」');
}
function saveTagEdit() {
  if (!editingTagId) return;
  const t = findTag(editingTagId);
  if (!t) { editingTagId = ''; editBackup = null; renderRosterPanel(); return; }
  if (!pickedMembers.length) { alert('至少保留一名成员（车头）；如需删除整个标签请用「删除」'); return; }
  const leader = pickedLeader || pickedMembers[0];
  t.leader = leader;
  t.members = pickedMembers.filter(x => x !== leader);
  const n = $('#inTagName'), s = $('#inTagSide'), c = $('#inTagColor');
  if (n) t.name = n.value.trim().slice(0, 16);
  if (s) t.side = s.value;
  if (c) t.color = c.value;
  editingTagId = ''; editBackup = null;
  pickedMembers = []; pickedLeader = '';
  persist(); renderAll();
  toast('已保存成员修改，导出图已同步更新');
}
function cancelTagEdit() {
  if (!editingTagId) return;
  editingTagId = '';
  if (editBackup) {
    pickedMembers = editBackup.members.slice(); pickedLeader = editBackup.leader;
    const n0 = $('#inTagName'), s0 = $('#inTagSide'), c0 = $('#inTagColor');
    if (n0) n0.value = editBackup.name;
    if (s0) s0.value = editBackup.side;
    if (c0) c0.value = editBackup.color;
  }
  editBackup = null;
  renderRosterPanel(); renderTeamTags();
  toast('已取消编辑，原标签未改动');
}

function applyRosterText() {
  const inp = $('#inRoster');
  if (!inp) return;
  const names = parseRosterText(inp.value);
  if (!names.length) { alert('没解析出名字。请一行一个粘贴成员名单。'); return; }
  roster = normalizeRoster(names);
  pickedMembers = []; pickedLeader = '';
  persist(); renderRosterPanel();
  toast('已解析 ' + roster.length + ' 人，可开始勾选');
}
function clearRoster() {
  if (!confirm('清空成员名册？（已生成的标签不受影响）')) return;
  roster = []; pickedMembers = []; pickedLeader = '';
  const inp = $('#inRoster'); if (inp) inp.value = '';
  persist(); renderRosterPanel();
  toast('名册已清空');
}
function createTag() {
  if (!pickedMembers.length) { alert('请先勾选至少一名人员'); return; }
  const inp = $('#inTagName');
  const name = inp ? inp.value.trim().slice(0, 16) : '';
  const sideEl = $('#inTagSide'), colorEl = $('#inTagColor');
  const leader = pickedLeader || pickedMembers[0];
  const members = pickedMembers.filter(x => x !== leader);
  // 队伍分组只在导出图左右栏显示，不在地图上标记，故生成即创建，无需点地图放置
  teamTags.push({
    id: newTagId(), name: name, leader: leader, members: members,
    color: colorEl ? colorEl.value : '', side: sideEl ? sideEl.value : 'left',
    x: MAP_W / 2, y: MAP_H / 2
  });
  if (inp) inp.value = '';
  pickedMembers = []; pickedLeader = '';
  persist(); renderAll();
  toast('已创建队伍「' + (name || '未命名') + '」，将显示在导出图' + (sideEl && sideEl.value === 'right' ? '右侧' : '左侧'));
}

/* ============ 分队管理面板（旧数据兼容，界面已由名单勾选替代） ============ */
function renderSquads() {
  const box = $('#squadList');
  if (!box) return;
  box.textContent = '';
  const cnt = $('#squadCount');
  if (cnt) {
    const l = squads.filter(s => s.side === 'left').length;
    const r = squads.filter(s => s.side === 'right').length;
    cnt.textContent = squads.length ? ('共 ' + squads.length + ' 队 · 左岸 ' + l + ' / 右岸 ' + r) : '暂无分队';
  }
  if (!squads.length) {
    const el = document.createElement('div'); el.className = 'squad-empty';
    el.textContent = '暂无分队。点「＋ 新增分队」建立车头 / 副队长 / 车身成员。';
    box.appendChild(el);
    return;
  }
  squads.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'squad-row'; row.dataset.side = s.side; row.dataset.id = s.id;

    const head = document.createElement('div'); head.className = 'sq-head';
    const name = document.createElement('input'); name.className = 'sq-name';
    name.type = 'text'; name.value = s.name; name.placeholder = '分队名（如：BK 车队）'; name.maxLength = 16;
    name.setAttribute('aria-label', '分队名');
    name.addEventListener('input', () => { s.name = name.value; persist(); });

    const side = document.createElement('span'); side.className = 'sq-side';
    const sideSel = document.createElement('select'); sideSel.setAttribute('aria-label', '所属岸');
    [['left', '左岸'], ['right', '右岸']].forEach(([v, t]) => {
      const op = document.createElement('option'); op.value = v; op.textContent = t;
      if (s.side === v) op.selected = true;
      sideSel.appendChild(op);
    });
    sideSel.addEventListener('change', () => { s.side = sideSel.value; row.dataset.side = s.side; persist(); });
    side.appendChild(sideSel);

    const color = document.createElement('span'); color.className = 'sq-color';
    const dot = document.createElement('span'); dot.className = 'sq-dot';
    dot.style.background = hexOf(s.color) || 'rgba(255,255,255,.15)';
    const colorSel = document.createElement('select'); colorSel.setAttribute('aria-label', '队色');
    const none = document.createElement('option'); none.value = ''; none.textContent = '无色';
    colorSel.appendChild(none);
    colorDefs.forEach(c => {
      const op = document.createElement('option'); op.value = c.key;
      op.textContent = c.label || c.key;
      if (s.color === c.key) op.selected = true;
      colorSel.appendChild(op);
    });
    colorSel.addEventListener('change', () => {
      s.color = colorSel.value;
      dot.style.background = hexOf(s.color) || 'rgba(255,255,255,.15)';
      persist();
    });
    color.append(dot, colorSel);

    const up = document.createElement('button'); up.className = 'btn mini ghost'; up.textContent = '↑'; up.title = '上移';
    if (i === 0) up.disabled = true;
    up.addEventListener('click', () => { if (i > 0) { [squads[i - 1], squads[i]] = [squads[i], squads[i - 1]]; persist(); renderSquads(); } });
    const down = document.createElement('button'); down.className = 'btn mini ghost'; down.textContent = '↓'; down.title = '下移';
    if (i === squads.length - 1) down.disabled = true;
    down.addEventListener('click', () => { if (i < squads.length - 1) { [squads[i + 1], squads[i]] = [squads[i], squads[i + 1]]; persist(); renderSquads(); } });
    const del = document.createElement('button'); del.className = 'btn mini danger'; del.textContent = '删除';
    del.addEventListener('click', () => {
      if (!confirm('删除分队「' + (s.name || '未命名') + '」？')) return;
      squads = squads.filter(x => x.id !== s.id); persist(); renderSquads(); toast('已删除分队');
    });
    head.append(name, side, color, up, down, del);

    const grid = document.createElement('div'); grid.className = 'sq-grid';
    const mk = (cls, labelText, val, placeholder, isArea, onInput) => {
      const f = document.createElement('div'); f.className = 'sq-field ' + cls;
      const lab = document.createElement('label'); lab.textContent = labelText;
      const inp = isArea ? document.createElement('textarea') : document.createElement('input');
      if (!isArea) inp.type = 'text';
      inp.value = val; inp.placeholder = placeholder; inp.maxLength = 16;
      inp.setAttribute('aria-label', labelText);
      inp.addEventListener('input', () => { onInput(inp.value); persist(); });
      f.append(lab, inp); return f;
    };
    grid.append(
      mk('leader', '车头（队长）', s.leader, '如：BK', false, v => s.leader = v),
      mk('vice', '副队长', s.vice, '如：晚风', false, v => s.vice = v),
      mk('members', '车身成员（每行一位）', s.members.join('\n'), '一行一个名字', true, v => s.members = v.split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 40))
    );
    row.append(head, grid);
    box.appendChild(row);
  });
}
function addSquad() {
  squads.push({ id: newSquadId(), name: '', side: 'left', color: '', leader: '', vice: '', members: [] });
  persist(); renderSquads();
  const box = $('#squadList');
  if (box) box.scrollTop = box.scrollHeight;
}

function renderPlans() {
  const box = $('#planList');
  if (!box) return;
  box.textContent = '';
  const cur = $('#planCurrent');
  if (cur) {
    const active = plans.find(p => p.id === activePlanId);
    cur.textContent = active ? ('当前方案：' + active.name) : '当前工作区（未关联方案）';
  }
  if (!plans.length) {
    const empty = document.createElement('div'); empty.className = 'plan-empty';
    empty.textContent = '暂无方案。布置好后点「💾 保存为方案」，起个名字（如「下方」「左侧」）。';
    box.appendChild(empty);
    return;
  }
  plans.forEach((p, i) => {
    const row = document.createElement('div');
    row.className = 'plan-row' + (p.id === activePlanId ? ' active' : '');
    const info = document.createElement('div'); info.className = 'plan-info';
    const nm = document.createElement('b'); nm.textContent = p.name;
    const meta = document.createElement('small');
    const pTags = (p.teamTags && p.teamTags.length) ? p.teamTags : (p.squads || []);
    meta.textContent = planMarkCount(p) + ' 条标注 · ' + p.arrows.length + ' 箭头' +
      (pTags.length ? ' · ' + pTags.length + ' 个分队' : '') +
      ((p.roster || []).length ? ' · ' + p.roster.length + ' 人名册' : '') +
      ' · ' + (p.updated ? fmtPlanTime(new Date(p.updated)) : '') + (p.id === activePlanId ? ' · 当前' : '');
    info.append(nm, meta);
    // 方案存档里直接展示分队成员，切换前就能看到该方案的车头/车身
    if (pTags.length) {
      const sq = document.createElement('div'); sq.className = 'plan-squads';
      pTags.forEach(t => {
        const names = [t.leader].concat(Array.isArray(t.members) ? t.members : []).filter(Boolean);
        const badge = document.createElement('span'); badge.className = 'plan-squad';
        const dot = document.createElement('i');
        const c = (p.colorDefs || colorDefs).find(x => x.key === t.color);
        dot.style.background = c ? c.hex : '#f0c34a';
        const sideLabel = t.side === 'right' ? '右岸' : '左岸';
        badge.append(dot, document.createTextNode('[' + sideLabel + ']' + (t.name || '队伍') + '：' + (names.join('、') || '—')));
        badge.title = sideLabel + ' · ' + (t.name || '队伍') + '：' + (names.join('、') || '无成员');
        sq.appendChild(badge);
      });
      info.appendChild(sq);
    }
    const ops = document.createElement('div'); ops.className = 'plan-ops';
    const load = document.createElement('button');
    load.className = 'btn mini ghost'; load.textContent = '切换';
    load.title = '用该方案覆盖当前工作区（当前内容会被替换，可先另存）';
    load.addEventListener('click', () => loadPlan(p.id));
    const save = document.createElement('button');
    save.className = 'btn mini'; save.textContent = '覆盖保存';
    save.title = '用当前工作区更新该方案';
    save.addEventListener('click', () => overwritePlan(p.id));
    const ren = document.createElement('button');
    ren.className = 'btn mini'; ren.textContent = '改名';
    ren.addEventListener('click', () => renamePlan(p.id));
    const del = document.createElement('button');
    del.className = 'btn mini danger'; del.textContent = '删除';
    del.addEventListener('click', () => deletePlan(p.id));
    ops.append(load, save, ren, del);
    row.append(info, ops);
    box.appendChild(row);
  });
}
function savePlanAs() {
  const name = prompt('给当前布置起个方案名（如：下方 / 左侧 / 右岸）：', '');
  if (!name || !name.trim()) return;
  const nm = name.trim().slice(0, 24);
  if (plans.some(p => p.name === nm)) { alert('已有同名方案，请换一个名字'); return; }
  const p = Object.assign({ id: newPlanId(), name: nm, updated: new Date().toISOString() }, snapshotPlan());
  plans.push(p);
  activePlanId = p.id;
  persist(); renderAll();
  toast('已保存方案「' + nm + '」');
}
function loadPlan(id) {
  const p = plans.find(x => x.id === id);
  if (!p) return;
  const curN = Object.keys(marks).filter(k => !isEmptyMark(marks[k])).length;
  if (!confirm('切换到方案「' + p.name + '」？\n\n当前工作区（' + curN + ' 条标注）将被替换为该方案（' + planMarkCount(p) + ' 条标注）。\n如要保留当前布置，请先点「另存为方案」。')) return;
  editingTagId = ''; editBackup = null;
  marks = normalizeMarks(JSON.parse(JSON.stringify(p.marks)));
  arrows = normalizeArrows(p.arrows);
  notes = normalizeNotes(p.notes);
  squads = normalizeSquads(p.squads);
  roster = normalizeRoster(p.roster);
  teamTags = normalizeTeamTags(p.teamTags);
  pickedMembers = normalizeRoster(p.pickedMembers).filter(n => roster.includes(n));
  pickedLeader = pickedMembers.includes(p.pickedLeader) ? p.pickedLeader : (pickedMembers[0] || '');
  colorDefs = normalizeColors(p.colorDefs);
  title = p.title;
  noticeLines = p.notice.slice();
  activePlanId = p.id;
  selectedId = null; selectedNoteId = ''; selectedIds.clear(); quickColor = ''; colorDraft = null;
  persist(); renderAll();
  toast('已切换到「' + p.name + '」');
}
function overwritePlan(id) {
  const p = plans.find(x => x.id === id);
  if (!p) return;
  if (!confirm('用当前工作区覆盖方案「' + p.name + '」？该方案原内容将被替换。')) return;
  Object.assign(p, snapshotPlan(), { updated: new Date().toISOString() });
  activePlanId = p.id;
  persist(); renderAll();
  toast('已覆盖保存「' + p.name + '」');
}
function renamePlan(id) {
  const p = plans.find(x => x.id === id);
  if (!p) return;
  const name = prompt('方案新名称：', p.name);
  if (!name || !name.trim()) return;
  const nm = name.trim().slice(0, 24);
  if (plans.some(x => x !== p && x.name === nm)) { alert('已有同名方案'); return; }
  p.name = nm; p.updated = new Date().toISOString();
  persist(); renderAll();
}
function deletePlan(id) {
  const p = plans.find(x => x.id === id);
  if (!p) return;
  if (!confirm('删除方案「' + p.name + '」？此操作不可撤销。')) return;
  plans = plans.filter(x => x.id !== id);
  if (activePlanId === id) activePlanId = '';
  persist(); renderAll();
  toast('已删除方案「' + p.name + '」');
}

/* 标题编辑：点击标题切换输入框，回车/失焦保存，Esc 取消 */
function beginTitleEdit() {
  const h = $('#titleText'), inp = $('#inTitle');
  if (!h || !inp) return;
  h.hidden = true; inp.hidden = false;
  inp.value = title; inp.focus(); inp.select();
}
function commitTitle() {
  const h = $('#titleText'), inp = $('#inTitle');
  if (!h || !inp || inp.hidden) return;
  const v = inp.value.trim().slice(0, 60);
  if (v && v !== title) { title = v; persist(); }
  inp.hidden = true; h.hidden = false;
  h.textContent = title;
}
function cancelTitle() {
  const h = $('#titleText'), inp = $('#inTitle');
  if (!inp || inp.hidden) return;
  inp.value = title;
  inp.hidden = true; if (h) h.hidden = false;
}

function canonicalLabel(p) {
  const id = String(p.id || '');
  if (/^r\d+$/i.test(id)) return 'F' + id.slice(1);
  if (/^n\d+$/i.test(id)) return 'I' + id.slice(1);
  return p.label;
}
function clonePoints(list) {
  return (list || []).map(p => ({ id: p.id, label: canonicalLabel(p), zone: p.zone, kind: p.kind, x: Number(p.x) || 0, y: Number(p.y) || 0 }));
}
function normalizeMarks(o) {
  const out = {};
  Object.keys(o || {}).forEach(id => {
    const m = o[id] || {};
    out[id] = {
      text: String(m.text || ''),
      time: String(m.time || ''),
      color: String(m.color || ''),
      textColor: TEXT_COLORS.indexOf(m.textColor) >= 0 ? m.textColor : 'red',
      done: !!m.done,
      updated: m.updated || ''
    };
  });
  return out;
}
function normalizeArrows(list) {
  return (Array.isArray(list) ? list : []).map(a => ({
    x1: Number(a.x1) || 0, y1: Number(a.y1) || 0,
    x2: Number(a.x2) || 0, y2: Number(a.y2) || 0,
    color: /^#[0-9a-f]{6}$/i.test(a.color || '') ? a.color : '#ff5b5b'
  })).filter(a => Math.hypot(a.x2 - a.x1, a.y2 - a.y1) > 8);
}
/* 自由提醒：不绑定建筑点，可放在地图任意位置 */
function newNoteId() { return 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function normalizeNotes(list) {
  return (Array.isArray(list) ? list : []).filter(n => n && typeof n === 'object').map((n, i) => ({
    id: String(n.id || '').trim() || ('fn' + i),
    x: Math.max(0, Math.min(MAP_W, Number(n.x) || 0)),
    y: Math.max(0, Math.min(MAP_H, Number(n.y) || 0)),
    text: String(n.text == null ? '' : n.text).slice(0, 200),
    color: colorDefs.some(c => c.key === n.color) ? n.color : '',
    textColor: TEXT_COLORS.indexOf(n.textColor) >= 0 ? n.textColor : 'red'
  }));
}
/* 分队：车头(队长) / 副队长 / 车身成员，按左右岸分组显示在导出图两侧竖栏 */
const SQUAD_SIDES = ['left', 'right'];
function newSquadId() { return 'sq' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function normalizeSquads(list) {
  return (Array.isArray(list) ? list : []).filter(s => s && typeof s === 'object').map((s, i) => ({
    id: String(s.id || '').trim() || newSquadId(),
    name: String(s.name == null ? '' : s.name).trim().slice(0, 16),
    side: SQUAD_SIDES.indexOf(s.side) >= 0 ? s.side : 'left',
    color: colorDefs.some(c => c.key === s.color) ? s.color : '',
    leader: String(s.leader == null ? '' : s.leader).trim().slice(0, 16),
    vice: String(s.vice == null ? '' : s.vice).trim().slice(0, 16),
    members: (Array.isArray(s.members) ? s.members : [])
      .map(m => String(m == null ? '' : m).trim().slice(0, 16)).filter(Boolean).slice(0, 40)
  }));
}
/* 名单池：粘贴文本解析成一行一个名字（支持换行/顿号/逗号/制表符分隔） */
function parseRosterText(text) {
  return String(text || '').split(/[\r\n,，、;；\t]+/)
    .map(s => s.trim().replace(/^\d+[.、)]\s*/, '')).filter(Boolean)
    .map(s => s.slice(0, 16)).filter(Boolean);
}
function normalizeRoster(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .map(x => String(x == null ? '' : x).trim().slice(0, 16)).filter(Boolean)
    .filter(x => { if (seen.has(x)) return false; seen.add(x); return true; }).slice(0, 300);
}
/* 队伍标签：{id,name,leader,members[],color,side,x,y}
   name=橙色胶囊标题；leader=车头大名牌；members=车身小名牌；side=导出图左右栏归属 */
function newTagId() { return 'tg' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function normalizeTeamTags(list) {
  return (Array.isArray(list) ? list : []).filter(t => t && typeof t === 'object').map((t, i) => ({
    id: String(t.id || '').trim() || newTagId(),
    name: String(t.name == null ? '' : t.name).trim().slice(0, 16),
    leader: String(t.leader == null ? '' : t.leader).trim().slice(0, 16),
    members: (Array.isArray(t.members) ? t.members : [])
      .map(m => String(m == null ? '' : m).trim().slice(0, 16)).filter(Boolean).slice(0, 40),
    color: colorDefs.some(c => c.key === t.color) ? t.color : '',
    side: SQUAD_SIDES.indexOf(t.side) >= 0 ? t.side : 'left',
    x: Math.max(0, Math.min(MAP_W, Number(t.x) || 0)),
    y: Math.max(0, Math.min(MAP_H, Number(t.y) || 0))
  }));
}
function findTag(id) { return teamTags.find(t => t.id === id) || null; }
function findSquad(id) { return squads.find(s => s.id === id) || null; }
function findNote(id) { return notes.find(n => n.id === id) || null; }
function isEmptyMark(m) {
  return !m || (!m.text && !m.time && !m.done && !m.color);
}

const $ = s => document.querySelector(s);

/* ============ 持久化 ============ */
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      v: 10, title, notice: noticeLines, points, marks, arrows, notes, squads, roster, teamTags, pickedMembers, pickedLeader, colorDefs, plans, activePlanId
    }));
  } catch (e) { /* 存储不可用 */ }
  if (window.kvSync) kvSync.push();
}
function load() {
  let needSave = false;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    if (!o) return;
    // v4 换成新底图(1076x710)，坐标全部重测：v4 以下存档只保留标注，点位用新版数据
    // v5 新增画箭头，v6 新增 colorDefs，v7 新增 plans，v8 新增自由提醒 notes，v9 新增分队 squads，v10 新增名单池 roster/队伍标签 teamTags
    if (Number(o.v) >= 4 && Array.isArray(o.points) && o.points.length) {
      points = clonePoints(o.points);
    } else {
      points = clonePoints(DEF.points);
      needSave = true;
    }
    if (o.marks) marks = normalizeMarks(o.marks);
    arrows = normalizeArrows(o.arrows);
    notes = normalizeNotes(o.notes);
    if (Array.isArray(o.colorDefs) && o.colorDefs.length) colorDefs = normalizeColors(o.colorDefs);
    if (Array.isArray(o.squads) && o.squads.length) squads = normalizeSquads(o.squads);
    if (Array.isArray(o.roster)) roster = normalizeRoster(o.roster);
    if (Array.isArray(o.teamTags)) teamTags = normalizeTeamTags(o.teamTags);
    if (Array.isArray(o.pickedMembers)) pickedMembers = normalizeRoster(o.pickedMembers).filter(n => roster.includes(n));
    if (typeof o.pickedLeader === 'string') pickedLeader = o.pickedLeader;
    if (!pickedLeader && pickedMembers.length) pickedLeader = pickedMembers[0];
    if (typeof o.title === 'string') title = o.title;
    if (Array.isArray(o.notice)) noticeLines = o.notice.map(String);
    if (Array.isArray(o.plans)) plans = normalizePlans(o.plans);
    if (typeof o.activePlanId === 'string') activePlanId = o.activePlanId;
    if (activePlanId && !plans.some(p => p.id === activePlanId)) activePlanId = '';
  } catch (e) { /* 忽略损坏存档 */ }
  if (needSave) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 10, title, notice: noticeLines, points, marks, arrows, notes, squads, roster, teamTags, pickedMembers, pickedLeader, colorDefs, plans, activePlanId }));
    } catch (e) { /* 存储不可用 */ }
  }
}

/* ============ 云端同步 ============ */
const kvSync = window.makeKVSync ? window.makeKVSync({
  key: 'canyon',
  debounceMs: 1200,
  pollMs: 30000,
  collect: () => ({ v: 10, title, notice: noticeLines, points, marks, arrows, notes, squads, roster, teamTags, pickedMembers, pickedLeader, colorDefs, plans, activePlanId }),
  apply: o => {
    try {
      if (!o || !Array.isArray(o.points)) return;
      points = Number(o.v) >= 4 ? clonePoints(o.points) : clonePoints(DEF.points);
      marks = normalizeMarks(o.marks || {});
      arrows = normalizeArrows(o.arrows);
      notes = normalizeNotes(o.notes);
      if (Array.isArray(o.colorDefs) && o.colorDefs.length) colorDefs = normalizeColors(o.colorDefs);
      if (Array.isArray(o.squads) && o.squads.length) squads = normalizeSquads(o.squads);
      if (Array.isArray(o.roster)) roster = normalizeRoster(o.roster);
      if (Array.isArray(o.teamTags)) teamTags = normalizeTeamTags(o.teamTags);
      if (Array.isArray(o.pickedMembers)) pickedMembers = normalizeRoster(o.pickedMembers).filter(n => roster.includes(n));
      if (typeof o.pickedLeader === 'string') pickedLeader = o.pickedLeader;
      if (!pickedLeader && pickedMembers.length) pickedLeader = pickedMembers[0];
      if (typeof o.title === 'string') title = o.title;
      if (Array.isArray(o.notice)) noticeLines = o.notice.map(String);
      if (Array.isArray(o.plans)) plans = normalizePlans(o.plans);
      if (typeof o.activePlanId === 'string') activePlanId = o.activePlanId;
      if (activePlanId && !plans.some(p => p.id === activePlanId)) activePlanId = '';
      renderAll();
    } catch (e) { /* 云端数据损坏 */ }
  },
  onStatus: t => { if (window.setCloudStatus) setCloudStatus(t); },
  onLockExpired: () => { const b = $('#btnCloud'); if (b) b.textContent = '🔒 管理员'; }
}) : null;
window.kvSync = kvSync;

function setupCloudUI() {
  const btn = $('#btnCloud');
  if (!btn || !kvSync) { if (btn) btn.hidden = true; return; }
  btn.addEventListener('click', async () => {
    if (kvSync.isUnlocked()) {
      if (confirm('已解锁云端同步。要退出管理模式吗？')) {
        window.KVStore.setPass('');
        btn.textContent = '🔒 管理员';
        $('#cloudStatus').textContent = '';
        renderPoints();
      }
      return;
    }
    const p = prompt('输入管理口令（修改将实时同步）');
    if (!p) return;
    btn.disabled = true;
    try {
      const ok = await kvSync.unlock(p);
      if (ok) {
        btn.textContent = '🔓 已解锁';
        renderPoints();
        kvSync.push();
      } else alert('口令不正确');
    } catch (e) { alert(String(e.message || e)); }
    btn.disabled = false;
  });
}
function unlocked() { return !!(window.kvSync && kvSync.isUnlocked()); }

/* ============ 渲染 ============ */
function renderAll() {
  $('#titleText').textContent = title;
  $('#inTitle').value = title;
  $('#inNotice').value = noticeLines.join('\n');
  renderColorPickers();
  renderLegend();
  renderPoints();
  renderArrows();
  renderNotes();
  renderTeamTags();
  renderSide();
  renderNoteEditor();
  renderList();
  renderPhases();
  renderStats();
  renderColorAdmin();
  renderRosterPanel();
  renderSquads();
  renderPlans();
}
/* 颜色选择控件：快捷上色栏 + 侧栏标记色，全部由 colorDefs 动态生成 */
function renderColorPickers() {
  const qb = $('#quickColorBar');
  if (qb) {
    qb.textContent = '';
    const lab = document.createElement('span');
    lab.className = 'qc-label'; lab.textContent = '圆标直接上色：';
    qb.appendChild(lab);
    colorDefs.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'qc qc-custom' + (quickColor === c.key ? ' active' : '');
      b.dataset.color = c.key; b.textContent = c.label;
      b.title = '点击后直接点圆标上色（' + c.key + '）';
      if (quickColor === c.key) b.style.color = c.hex;
      b.addEventListener('click', () => {
        quickColor = c.key; setEraseMode(false);
        qb.querySelectorAll('.qc').forEach(x => {
          x.classList.toggle('active', x === b);
          x.style.color = x === b ? (hexOf(x.dataset.color) || '') : '';
        });
        toast('上色模式：' + c.label + ' · 直接点圆标上色' + (drawMode ? '（箭头也用这个颜色）' : ''));
      });
      qb.appendChild(b);
    });
    const off = document.createElement('button');
    off.type = 'button'; off.className = 'qc qc-off' + (quickColor === '' ? ' active' : '');
    off.dataset.color = ''; off.textContent = '关闭上色'; off.title = '退出直接上色模式';
    off.addEventListener('click', () => {
      quickColor = '';
      qb.querySelectorAll('.qc').forEach(x => { x.classList.toggle('active', x === off); if (x !== off) x.style.color = ''; });
      toast('已退出上色模式');
    });
    qb.appendChild(off);
  }
  const fillColorGrid = sel => {
    const cg = $(sel);
    if (!cg) return;
    cg.textContent = '';
    colorDefs.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'color-opt';
      b.dataset.color = c.key;
      const sw = document.createElement('i'); sw.className = 'sw sw-custom'; sw.style.background = c.hex;
      const tx = document.createElement('span'); tx.textContent = c.label;
      b.append(sw, tx);
      b.addEventListener('click', () => {
        cg.querySelectorAll('.color-opt').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
      });
      cg.appendChild(b);
    });
  };
  fillColorGrid('#colorGrid');
  fillColorGrid('#noteColorGrid');
}
function renderLegend() {
  const lb = $('#legendBar');
  if (!lb) return;
  lb.textContent = '';
  colorDefs.forEach(c => {
    const s = document.createElement('span');
    const i = document.createElement('i'); i.className = 'lg lg-custom'; i.style.background = c.hex;
    s.append(i, document.createTextNode(c.label));
    lb.appendChild(s);
  });
}

/* 颜色管理面板：改名 / 改色 / 增删；改动先进草稿，点「应用」才保存 */
function renderColorAdmin() {
  const rows = $('#colorAdminRows');
  if (!rows) return;
  if (!colorDraft) colorDraft = colorDefs.map(c => ({ ...c }));
  rows.textContent = '';
  colorDraft.forEach((c, i) => {
    const used = Object.keys(marks).filter(id => marks[id] && marks[id].color === c.key).length;
    const row = document.createElement('div'); row.className = 'ca-row';
    const pick = document.createElement('input');
    pick.type = 'color'; pick.className = 'ca-pick'; pick.value = c.hex; pick.title = '点击改颜色';
    pick.addEventListener('input', e => { c.hex = e.target.value; const sw = row.querySelector('.ca-preview'); if (sw) sw.style.background = c.hex; });
    const name = document.createElement('input');
    name.type = 'text'; name.className = 'ca-name'; name.value = c.label; name.maxLength = 8;
    name.placeholder = '队长名'; name.title = '圆标内显示的名字，最多 8 字';
    name.addEventListener('input', e => { c.label = e.target.value; const t = row.querySelector('.ca-preview-label'); if (t) t.textContent = c.label || '颜色'; });
    const prev = document.createElement('span'); prev.className = 'ca-preview';
    prev.style.background = hexToRgba(c.hex, 0.9);
    const prevLab = document.createElement('b'); prevLab.className = 'ca-preview-label'; prevLab.textContent = c.label || '颜色';
    prev.appendChild(prevLab);
    const cnt = document.createElement('span'); cnt.className = 'ca-used'; cnt.textContent = used + ' 处';
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn mini danger'; del.textContent = '删除';
    del.title = '删除该颜色（使用该颜色的标注将变为无颜色）';
    del.addEventListener('click', () => removeColorDraft(i));
    row.append(pick, name, prev, cnt, del);
    rows.appendChild(row);
  });
  const btnDel = $('#btnColorResetDefault');
  if (btnDel) btnDel.disabled = colorDraft.length === DEFAULT_COLORS.length && colorDraft.every((c, i) => c.key === DEFAULT_COLORS[i].key && c.hex === DEFAULT_COLORS[i].hex && c.label === DEFAULT_COLORS[i].label);
}
function removeColorDraft(i) {
  if (!colorDraft || colorDraft.length <= 1) { toast('至少保留一种颜色'); return; }
  const c = colorDraft[i];
  const used = Object.keys(marks).filter(id => marks[id] && marks[id].color === c.key).length;
  const msg = '删除颜色「' + (c.label || c.key) + '」？' + (used ? '\n有 ' + used + ' 条标注使用该颜色，删除后这些标注将变为无颜色。' : '');
  if (!confirm(msg)) return;
  colorDraft.splice(i, 1);
  renderColorAdmin();
}
function addColorDraft() {
  if (!colorDraft) colorDraft = colorDefs.map(c => ({ ...c }));
  const usedHex = new Set(colorDraft.map(c => c.hex.toLowerCase()));
  const hex = EXTRA_HEX.find(h => !usedHex.has(h.toLowerCase())) || ('#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'));
  colorDraft.push({ key: newColorKey(colorDraft), hex, label: '新颜色' + (colorDraft.length + 1) });
  renderColorAdmin();
  const rows = $('#colorAdminRows');
  if (rows) { const last = rows.lastElementChild; if (last) { const n = last.querySelector('.ca-name'); if (n) { n.focus(); n.select(); } } }
}
function applyColorDraft() {
  if (!colorDraft) return;
  const list = [];
  const seen = new Set();
  colorDraft.forEach(c => {
    let key = String(c.key || '').trim();
    if (!key || seen.has(key)) key = newColorKey(list, seen);
    seen.add(key);
    const hex = /^#[0-9a-f]{6}$/i.test(c.hex || '') ? c.hex.toLowerCase() : '#8fa0ad';
    const label = String(c.label || '').trim().slice(0, 8) || ('颜色' + (list.length + 1));
    list.push({ key, hex, label });
  });
  const oldKeys = new Set(colorDefs.map(c => c.key));
  const newKeys = new Set(list.map(c => c.key));
  let cleared = 0;
  Object.keys(marks).forEach(id => {
    const m = marks[id];
    if (m && oldKeys.has(m.color) && !newKeys.has(m.color)) { m.color = ''; cleared++; }
  });
  colorDefs = list;
  colorDraft = null;
  // 若被删除/改名的颜色正用于快捷上色或当前编辑，重置到安全态
  if (quickColor && !newKeys.has(quickColor)) quickColor = '';
  persist(); renderAll();
  toast('颜色配置已保存' + (cleared ? '，' + cleared + ' 条标注已变为无颜色' : '') + '（解锁后同步云端）');
}
function cancelColorDraft() {
  colorDraft = null;
  renderColorAdmin();
  toast('已取消修改');
}
function resetColorDraft() {
  if (!confirm('恢复为默认 7 种颜色及名字？（尚未应用，不会立即影响标注）')) return;
  colorDraft = DEFAULT_COLORS.map(c => ({ ...c }));
  renderColorAdmin();
}

function renderStats() {
  const n = Object.keys(marks).filter(id => !isEmptyMark(marks[id])).length;
  $('#stats').textContent = points.length + ' 个建筑 · ' + n + ' 条标注';
  $('#listCount').textContent = '共 ' + n + ' 条';
}
function renderPoints() {
  const layer = $('#pointsLayer');
  layer.textContent = '';
  const wrap = $('#mapWrap');
  wrap.classList.toggle('hide-labels', !$('#chkShowLabels').checked);
  wrap.classList.toggle('hide-unmarked', $('#chkOnlyMarked').checked);

  points.forEach(p => {
    if (activeZone !== 'all' && p.zone !== activeZone) return;
    const m = marks[p.id];
    const marked = !!m && !isEmptyMark(m);
    const el = document.createElement('div');
    el.className = 'pin kind-' + (p.kind || 'castle') + (marked ? ' marked' : '') + (m && m.done ? ' done' : '');
    el.dataset.id = p.id;
    if (marked) {
      el.dataset.color = m.color || 'gray';
      const hex = hexOf(m.color);
      if (hex) el.style.background = hexToRgba(hex, 0.88);
    }
    el.style.left = (p.x / MAP_W * 100).toFixed(3) + '%';
    el.style.top = (p.y / MAP_H * 100).toFixed(3) + '%';
    el.title = p.label + ' · ' + (ZONE_NAMES[p.zone] || '') + (marked && m.text ? '\n' + m.text : '');
    if (marked && m.color && labelOf(m.color)) {
      const own = document.createElement('span');
      own.className = 'pin-owner';
      const name = labelOf(m.color);
      own.textContent = name;
      own.style.fontSize = (name.length >= 4 ? 7.5 : name.length === 3 ? 8.5 : 10) + 'px';
      el.appendChild(own);
    }
    if (marked && m.text) {
      const tip = document.createElement('span');
      tip.className = 'pin-note';
      tip.style.color = TEXT_COLOR_HEX[m.textColor] || TEXT_COLOR_HEX.red;
      tip.textContent = m.text;
      el.appendChild(tip);
    }
    el.addEventListener('click', e => {
      if (el._didDrag) { el._didDrag = false; return; }
      e.stopPropagation();
      if (eraseMode) {
        if (marks[p.id]) {
          delete marks[p.id]; selectedIds.delete(p.id);
          if (selectedId === p.id) selectedId = null;
          persist(); renderAll();
          toast('已清除 ' + p.label + ' 的标注');
        } else {
          toast(p.label + ' 暂无标注');
        }
        return;
      }
      if (quickColor) {
        const old = marks[p.id] || {};
        marks[p.id] = {
          text: old.text || '', time: old.time || '',
          color: quickColor, textColor: old.textColor || 'red',
          done: !!old.done, updated: new Date().toISOString()
        };
        persist(); renderAll();
        toast('已上色：' + p.label);
        return;
      }
      if (drawMode) return;
      selectPoint(p.id);
    });
    layer.appendChild(el);
  });
}
function renderArrows() {
  const svg = $('#arrowsLayer');
  if (!svg) return;
  svg.textContent = '';
  const all = drawing ? arrows.concat([drawing]) : arrows;
  all.forEach((a, i) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const ang = Math.atan2(a.y2 - a.y1, a.x2 - a.x1);
    const len = Math.min(16, Math.hypot(a.x2 - a.x1, a.y2 - a.y1) * 0.42);
    const p1x = a.x2 - len * Math.cos(ang - 0.42), p1y = a.y2 - len * Math.sin(ang - 0.42);
    const p2x = a.x2 - len * Math.cos(ang + 0.42), p2y = a.y2 - len * Math.sin(ang + 0.42);
    path.setAttribute('d', 'M' + a.x1 + ' ' + a.y1 + ' L' + a.x2 + ' ' + a.y2 +
      ' M' + p1x + ' ' + p1y + ' L' + a.x2 + ' ' + a.y2 + ' L' + p2x + ' ' + p2y);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', a.color || '#ff5b5b');
    path.setAttribute('stroke-width', drawing && i === all.length - 1 ? '5' : '4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('opacity', drawing && i === all.length - 1 ? '0.85' : '0.95');
    svg.appendChild(path);
  });
}
/* 自由提醒：地图任意位置的独立提醒，不绑定建筑点 */
function renderNotes() {
  const layer = $('#pointsLayer');
  if (!layer) return;
  // 先清掉旧气泡再重建：本函数会被点击气泡/删除等场景单独调用，
  // 若不清空会往 pointsLayer 里重复追加同一条提醒（pin 由 renderPoints 负责，不能整层清空）
  layer.querySelectorAll('.free-note').forEach(x => x.remove());
  notes.forEach(n => {
    const el = document.createElement('div');
    el.className = 'free-note' + (selectedNoteId === n.id ? ' selected' : '');
    el.dataset.id = n.id;
    el.style.left = (n.x / MAP_W * 100).toFixed(3) + '%';
    el.style.top = (n.y / MAP_H * 100).toFixed(3) + '%';
    const hex = hexOf(n.color);
    const tip = document.createElement('span');
    tip.className = 'fn-note';
    tip.style.color = TEXT_COLOR_HEX[n.textColor] || TEXT_COLOR_HEX.red;
    if (hex) tip.style.borderLeftColor = hex;
    tip.textContent = n.text || '（空提醒）';
    el.appendChild(tip);
    /* 普通模式下拖动气泡可直接改显示位置；点击（未拖动）仍打开编辑
       边界：按气泡实际尺寸留出边距，保证整块气泡不被地图裁掉；触边给视觉提示 */
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, halfW = 0, halfH = 0, atEdge = false;
    el.addEventListener('pointerdown', e => {
      if (eraseMode || noteMode || drawMode || quickColor || e.button !== 0) return;
      e.stopPropagation();
      dragging = true; el._didDrag = false; atEdge = false;
      sx = e.clientX; sy = e.clientY; ox = n.x; oy = n.y;
      const mapRect = $('#mapWrap').getBoundingClientRect();
      const r = el.getBoundingClientRect();
      halfW = Math.min(MAP_W / 2 - 2, r.width / Math.max(1, mapRect.width) * MAP_W / 2 + 4);
      halfH = Math.min(MAP_H / 2 - 2, r.height / Math.max(1, mapRect.height) * MAP_H / 2 + 4);
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件无指针捕获 */ }
    });
    el.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) el._didDrag = true;
      const rect = $('#mapWrap').getBoundingClientRect();
      const wantX = ox + dx / rect.width * MAP_W;
      const wantY = oy + dy / rect.height * MAP_H;
      const nx = Math.max(halfW, Math.min(MAP_W - halfW, wantX));
      const ny = Math.max(halfH, Math.min(MAP_H - halfH, wantY));
      atEdge = Math.abs(nx - wantX) > 1 || Math.abs(ny - wantY) > 1;
      n.x = nx; n.y = ny;
      el.style.left = (n.x / MAP_W * 100).toFixed(3) + '%';
      el.style.top = (n.y / MAP_H * 100).toFixed(3) + '%';
      el.classList.toggle('at-edge', atEdge);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (el._didDrag) {
        persist();
        if (selectedNoteId === n.id) {
          const pos = $('#notePos');
          if (pos) pos.textContent = '坐标 ' + Math.round(n.x) + ', ' + Math.round(n.y) + (atEdge ? ' · 已贴边' : '');
        }
        toast(atEdge ? '已贴到地图边缘 · 气泡自动留出边距，不会被截断' : '已移动自由提醒');
      }
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (el._didDrag) { el._didDrag = false; return; }
      if (eraseMode) {
        notes = notes.filter(x => x.id !== n.id);
        if (selectedNoteId === n.id) selectedNoteId = '';
        persist(); renderAll(); toast('已清除自由提醒');
        return;
      }
      if (quickColor) {
        n.color = quickColor;
        persist(); renderAll(); toast('已给自由提醒上色');
        return;
      }
      if (drawMode || noteMode) return;
      selectedNoteId = n.id; selectedId = null;
      renderNotes(); renderSide(); renderNoteEditor();
    });
    layer.appendChild(el);
  });
}
/* 队伍标签：按截图样式——橙色胶囊标题 + 车头大名牌 + 车身小名牌，自由放置可拖动 */
function renderTeamTags() {
  // 队伍分组只在导出图左右栏显示，不再在地图上标记气泡
  const layer = $('#pointsLayer');
  if (!layer) return;
  layer.querySelectorAll('.team-tag').forEach(x => x.remove());
  return;
  teamTags.forEach(t => {
    const el = document.createElement('div');
    el.className = 'team-tag' + (selectedTagId === t.id ? ' selected' : '');
    el.dataset.id = t.id;
    el.style.left = (t.x / MAP_W * 100).toFixed(3) + '%';
    el.style.top = (t.y / MAP_H * 100).toFixed(3) + '%';
    const hex = hexOf(t.color);
    if (hex) el.style.setProperty('--tag-accent', hex);

    const cap = document.createElement('div'); cap.className = 'tt-cap';
    cap.textContent = t.name || '队伍';
    el.appendChild(cap);

    if (t.leader) {
      const ld = document.createElement('div'); ld.className = 'tt-leader';
      ld.textContent = t.leader;
      el.appendChild(ld);
    }
    t.members.forEach(m => {
      const mb = document.createElement('div'); mb.className = 'tt-member';
      mb.textContent = m;
      el.appendChild(mb);
    });

    /* 拖动：与普通提醒一致，按气泡实际尺寸约束边界；点击（未拖动）选中 */
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, halfW = 0, halfH = 0, atEdge = false;
    el.addEventListener('pointerdown', e => {
      if (eraseMode || noteMode || drawMode || tagMode || quickColor || e.button !== 0) return;
      e.stopPropagation();
      dragging = true; el._didDrag = false; atEdge = false;
      sx = e.clientX; sy = e.clientY; ox = t.x; oy = t.y;
      const mapRect = $('#mapWrap').getBoundingClientRect();
      const r = el.getBoundingClientRect();
      halfW = Math.min(MAP_W / 2 - 2, r.width / Math.max(1, mapRect.width) * MAP_W / 2 + 4);
      halfH = Math.min(MAP_H / 2 - 2, r.height / Math.max(1, mapRect.height) * MAP_H / 2 + 4);
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) el._didDrag = true;
      const rect = $('#mapWrap').getBoundingClientRect();
      const wantX = ox + dx / rect.width * MAP_W;
      const wantY = oy + dy / rect.height * MAP_H;
      const nx = Math.max(halfW, Math.min(MAP_W - halfW, wantX));
      const ny = Math.max(halfH, Math.min(MAP_H - halfH, wantY));
      atEdge = Math.abs(nx - wantX) > 1 || Math.abs(ny - wantY) > 1;
      t.x = nx; t.y = ny;
      el.style.left = (t.x / MAP_W * 100).toFixed(3) + '%';
      el.style.top = (t.y / MAP_H * 100).toFixed(3) + '%';
      el.classList.toggle('at-edge', atEdge);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (el._didDrag) { persist(); toast(atEdge ? '标签已贴边（自动留边距不截断）' : '已移动队伍标签'); }
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (el._didDrag) { el._didDrag = false; return; }
      if (eraseMode) {
        teamTags = teamTags.filter(x => x.id !== t.id);
        if (selectedTagId === t.id) selectedTagId = '';
        if (editingTagId === t.id) { editingTagId = ''; editBackup = null; }
        persist(); renderRosterPanel(); renderTeamTags(); toast('已删除队伍标签');
        return;
      }
      if (tagMode || noteMode || drawMode || quickColor) return;
      selectedTagId = selectedTagId === t.id ? '' : t.id;
      renderTeamTags();
    });
    layer.appendChild(el);
  });
}
function renderNoteEditor() {
  const ed = $('#noteEditor');
  if (!ed) return;
  const n = findNote(selectedNoteId);
  if (!n) { ed.hidden = true; return; }
  ed.hidden = false;
  const empty = $('#sideEmpty'), side = $('#sideEditor');
  if (empty) empty.hidden = true;
  if (side) side.hidden = true;
  $('#notePos').textContent = '坐标 ' + Math.round(n.x) + ', ' + Math.round(n.y);
  $('#inNoteText').value = n.text;
  $('#inNoteText').style.color = TEXT_COLOR_HEX[n.textColor] || TEXT_COLOR_HEX.red;
  document.querySelectorAll('#noteColorGrid .color-opt').forEach(b => b.classList.toggle('active', b.dataset.color === (n.color || '')));
  document.querySelectorAll('.note-text-color-opt').forEach(b => b.classList.toggle('active', b.dataset.color === n.textColor));
}
function renderSide() {
  const p = points.find(x => x.id === selectedId);
  if (!p) {
    $('#sideEmpty').hidden = false;
    $('#sideEditor').hidden = true;
    return;
  }
  $('#sideEmpty').hidden = true;
  $('#sideEditor').hidden = false;
  $('#editLabel').textContent = p.label;
  $('#editZone').textContent = (ZONE_NAMES[p.zone] || '') + ' · ' + (KIND_NAMES[p.kind] || '建筑');
  const m = marks[p.id] || { text: '', time: '', color: '', textColor: 'red', done: false };
  currentTextColor = TEXT_COLORS.indexOf(m.textColor) >= 0 ? m.textColor : 'red';
  $('#inText').value = m.text || '';
  $('#inText').style.color = TEXT_COLOR_HEX[currentTextColor];
  $('#inTime').value = m.time || '';
  $('#chkDone').checked = !!m.done;
  document.querySelectorAll('.color-opt').forEach(b => b.classList.toggle('active', b.dataset.color === (m.color || '')));
  document.querySelectorAll('.text-color-opt').forEach(b => b.classList.toggle('active', b.dataset.color === currentTextColor));
}
function renderList() {
  const tb = $('#markTbody');
  tb.textContent = '';
  const q = searchText.trim().toLowerCase();
  const rows = points.filter(p => {
    const m = marks[p.id];
    if (!m || isEmptyMark(m)) return false;
    if (!q) return true;
    return (p.label + ' ' + (ZONE_NAMES[p.zone] || '') + ' ' + m.text + ' ' + m.time + ' ' + (labelOf(m.color) || '')).toLowerCase().indexOf(q) >= 0;
  });
  rows.forEach(p => {
    const m = marks[p.id];
    const tr = document.createElement('tr');
    const td = (html, cls) => { const t = document.createElement('td'); if (cls) t.className = cls; t.innerHTML = html; return t; };

    const chkTd = document.createElement('td');
    const chk = document.createElement('input');
    chk.type = 'checkbox'; chk.className = 'row-chk'; chk.dataset.id = p.id;
    chk.checked = selectedIds.has(p.id);
    chk.title = '勾选后可用「清除所选」批量删除';
    chk.addEventListener('change', () => {
      if (chk.checked) selectedIds.add(p.id); else selectedIds.delete(p.id);
      updateSelectedCount();
    });
    chkTd.appendChild(chk);
    tr.appendChild(chkTd);

    const labelTd = td('');
    const labelSpan = document.createElement('span');
    labelSpan.className = 'm-label'; labelSpan.textContent = p.label;
    labelSpan.style.cursor = 'pointer';
    labelSpan.title = '点击在地图上定位';
    labelSpan.addEventListener('click', () => selectPoint(p.id));
    labelTd.appendChild(labelSpan);
    tr.appendChild(labelTd);

    tr.appendChild(td(ZONE_NAMES[p.zone] || ''));
    const colorName = labelOf(m.color) || '备注';
    const colorHex = hexOf(m.color) || '#5a6a75';
    tr.appendChild(td('<span class="tag-dot" style="background:' + colorHex + '"></span>' + escapeHtml(colorName)));
    const textTd = td(escapeHtml(m.text).replace(/\n/g, '<br>') || '<span style="color:#5a6a75">—</span>', 'm-text');
    textTd.style.color = TEXT_COLOR_HEX[m.textColor] || TEXT_COLOR_HEX.red;
    tr.appendChild(textTd);
    tr.appendChild(td(escapeHtml(m.time) || '—', 'm-time'));
    tr.appendChild(td(m.done ? '<span class="done-badge">✓ 已完成</span>' : '<span style="color:#8fa9b8">待处理</span>', 'm-status'));

    const opTd = document.createElement('td'); opTd.className = 'm-ops';
    const edit = document.createElement('button');
    edit.className = 'btn mini'; edit.textContent = '编辑';
    edit.addEventListener('click', () => selectPoint(p.id));
    const del = document.createElement('button');
    del.className = 'btn mini danger'; del.textContent = '清除';
    del.addEventListener('click', () => {
      if (!confirm('清除 ' + p.label + ' 的标注？')) return;
      delete marks[p.id]; selectedIds.delete(p.id); persist(); renderAll();
    });
    opTd.append(edit, del);
    tr.appendChild(opTd);
    tb.appendChild(tr);
  });
  $('#emptyList').hidden = rows.length > 0;
  // 清理已不存在的勾选，并同步全选框状态
  Array.from(selectedIds).forEach(id => { if (!marks[id] || isEmptyMark(marks[id])) selectedIds.delete(id); });
  const all = $('#chkAllMarks');
  if (all) all.checked = rows.length > 0 && rows.every(p => selectedIds.has(p.id));
  updateSelectedCount();
}
function updateSelectedCount() {
  const el = $('#selCount');
  if (el) el.textContent = '(' + selectedIds.size + ')';
  const btn = $('#btnClearSelected');
  if (btn) btn.disabled = selectedIds.size === 0;
}
function clearSelectedMarks() {
  if (!selectedIds.size) { toast('请先勾选要清除的标注'); return; }
  const n = selectedIds.size;
  if (!confirm('清除勾选的 ' + n + ' 条标注？此操作不可撤销。')) return;
  selectedIds.forEach(id => { delete marks[id]; });
  selectedIds.clear();
  if (selectedId && !marks[selectedId]) selectedId = null;
  persist(); renderAll();
  toast('已清除 ' + n + ' 条标注');
}
function renderPhases() {
  const box = $('#phaseGrid');
  box.textContent = '';
  (DEF.phases || []).forEach(ph => {
    const d = document.createElement('div'); d.className = 'phase-item';
    const h = document.createElement('h4'); h.textContent = ph.name;
    const t = document.createElement('div'); t.className = 't'; t.textContent = ph.time;
    const ul = document.createElement('ul');
    (ph.items || []).forEach(it => {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.textContent = it.label;
      const b = document.createElement('b'); b.textContent = it.score;
      li.append(a, b); ul.appendChild(li);
    });
    d.append(h, t, ul); box.appendChild(d);
  });
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ============ 选择 / 编辑标注 ============ */
function selectPoint(id) {
  selectedId = id;
  renderPoints();
  renderSide();
  const p = points.find(x => x.id === id);
  if (p && window.innerWidth <= 1100) $('#sidePanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function saveMark() {
  if (!selectedId) return;
  marks[selectedId] = {
    text: $('#inText').value.trim(),
    time: $('#inTime').value || '',
    color: (document.querySelector('.color-opt.active') || {}).dataset?.color || '',
    textColor: currentTextColor,
    done: $('#chkDone').checked,
    updated: new Date().toISOString()
  };
  if (isEmptyMark(marks[selectedId])) delete marks[selectedId];
  persist();
  renderAll();
  toast('标注已保存');
}
function clearMark() {
  if (!selectedId) return;
  if (!marks[selectedId] || !confirm('清除当前建筑的标注？')) return;
  delete marks[selectedId];
  persist(); renderAll();
}

/* 点位已固定为当前坐标：不再提供拖拽校准，避免误改；存档/KV 仍保留 points 供多端一致 */

/* ============ 导出 CSV ============ */
function timeStamp(d) {
  const t = d || new Date();
  const p = n => String(n).padStart(2, '0');
  return '' + t.getFullYear() + p(t.getMonth() + 1) + p(t.getDate()) + '_' + p(t.getHours()) + p(t.getMinutes());
}
function download(name, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function exportCsv() {
  const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const lines = ['建筑编号,区域,建筑类型,标记,提醒内容,提醒时间,状态,坐标X,坐标Y'];
  points.forEach(p => {
    const m = marks[p.id];
    if (!m || isEmptyMark(m)) return;
    lines.push([
      q(p.label), q(ZONE_NAMES[p.zone] || ''), q(KIND_NAMES[p.kind] || ''),
      q(labelOf(m.color) || '备注'),
      q(m.text), q(m.time), q(m.done ? '已完成' : '待处理'),
      Math.round(p.x), Math.round(p.y)
    ].join(','));
  });
  notes.forEach(n => {
    lines.push([
      q('自由提醒'), q(''), q(''), q(labelOf(n.color) || '提醒'),
      q(n.text), q(''), q('待处理'), Math.round(n.x), Math.round(n.y)
    ].join(','));
  });
  download('峡谷会战部署标注_' + timeStamp() + '.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
  toast('CSV 已导出');
}

/* ============ 导出图配色：跟随全站主题 ============
   只覆盖「框架色」（整图背景 / 标题栏 / 提醒 / 阶段规则区 / 页脚）；
   地图底图、标注圆标与队色、手绘箭头、自选文字色、完成勾均保持原样。 */
const EXPORT_THEMES = {
  default: {
    pageBg: '#0e1c2a', headBg: '#dcecfb', headText: '#16324a', notice: '#8a2b2b',
    rulesBg: '#13293d', rulesTitle: '#1d3d59',
    ruleGold: '#ffd065', cardBg: 'rgba(86,200,232,.06)', cardBorder: 'rgba(86,200,232,.28)',
    phaseName: '#ffd065', phaseTime: '#8fb8cc', itemLabel: '#dcecfb', itemScore: '#3fd07f',
    foot: '#8fa9b8'
  },
  'sci-blue': {
    pageBg: '#040b16', headBg: '#bfeaff', headText: '#06263a', notice: '#b3264a',
    rulesBg: '#071a2e', rulesTitle: '#0e2942',
    ruleGold: '#7ee8ff', cardBg: 'rgba(69,200,255,.07)', cardBorder: 'rgba(69,200,255,.34)',
    phaseName: '#7ee8ff', phaseTime: '#86b4d8', itemLabel: '#d8edff', itemScore: '#3ee0a8',
    foot: '#86b4d8'
  },
  'pearl-white': {
    pageBg: '#f7f8fa', headBg: '#eef3f8', headText: '#23364a', notice: '#a32323',
    rulesBg: '#ffffff', rulesTitle: '#eef3f8',
    ruleGold: '#997124', cardBg: 'rgba(47,127,184,.06)', cardBorder: 'rgba(47,127,184,.30)',
    phaseName: '#205d8a', phaseTime: '#61778c', itemLabel: '#23364a', itemScore: '#2f9e74',
    foot: '#61778c'
  },
  gold: {
    pageBg: '#120d06', headBg: '#fdf3dc', headText: '#3a2c0a', notice: '#c0392b',
    rulesBg: '#1b1308', rulesTitle: '#261c0d',
    ruleGold: '#ffd76e', cardBg: 'rgba(240,195,74,.07)', cardBorder: 'rgba(240,195,74,.32)',
    phaseName: '#ffd76e', phaseTime: '#b9a274', itemLabel: '#f4e7c8', itemScore: '#7fce8b',
    foot: '#b9a274'
  }
};
function currentExportTheme() {
  let id = 'default';
  try { id = (window.getSiteTheme && window.getSiteTheme()) || 'default'; } catch (e) {}
  return EXPORT_THEMES[id] || EXPORT_THEMES.default;
}

/* 导出图左右竖栏宽度（地图两侧各一条） */
const EXPORT_SIDE_W = 210;

/* 导出图队伍栏数据源：优先用勾选生成的 teamTags，未用时兼容旧 squads */
function exportTeams() {
  if (teamTags.length) {
    return teamTags.map(t => ({ name: t.name, leader: t.leader, members: t.members, color: t.color, side: t.side }));
  }
  // 老数据兼容：旧分队没有 teamTags 时仍按旧结构渲染
  return squads.map(s => ({
    name: s.name, leader: s.leader,
    members: (s.vice ? [s.vice] : []).concat(s.members || []),
    color: s.color, side: s.side
  }));
}
/* 在地图左右两侧绘制队伍名单：截图风格——橙色胶囊标题 + 车头大名牌 + 成员小名牌 */
function drawSquadColumns(ctx, mapX, mapY, mapW, mapH, TH, FONT) {
  const SW = mapX;
  const pad = 8;
  const teams = exportTeams();
  [['left', 0], ['right', mapX + mapW]].forEach(([side, sx]) => {
    const list = teams.filter(t => t.side === side);
    // 竖栏底色 + 内侧分隔线
    ctx.fillStyle = TH.rulesBg;
    ctx.fillRect(sx, mapY, SW, mapH);
    ctx.strokeStyle = TH.cardBorder; ctx.lineWidth = 1;
    const lx = side === 'left' ? sx + SW - 0.5 : sx + 0.5;
    ctx.beginPath(); ctx.moveTo(lx, mapY); ctx.lineTo(lx, mapY + mapH); ctx.stroke();

    if (!list.length) {
      ctx.fillStyle = TH.foot; ctx.font = '400 12px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(side === 'left' ? '（左岸队伍）' : '（右岸队伍）', sx + SW / 2, mapY + mapH / 2);
      return;
    }
    // 每个队伍占 1 标题 + 1 车头 + N 成员行；行高按总量自适应
    const linesOf = t => 2 + Math.max(0, t.members.length);
    const totalLines = list.reduce((a, t) => a + linesOf(t) + 1, 0);
    const avail = mapH - pad * 2;
    const lineH = Math.max(7, Math.min(19, avail / Math.max(1, totalLines)));
    const fs = Math.max(7.5, Math.min(12, lineH - 2));

    let y = mapY + pad;
    list.forEach(t => {
      const ch = linesOf(t) * lineH + 5;
      const accent = hexOf(t.color) || '#ff9d42';
      ctx.fillStyle = TH.cardBg;
      ctx.fillRect(sx + 4, y - 2, SW - 8, ch);
      ctx.strokeStyle = TH.cardBorder; ctx.lineWidth = 1;
      ctx.strokeRect(sx + 4.5, y - 1.5, SW - 9, ch - 1);

      ctx.textBaseline = 'middle';
      let cy = y + lineH / 2;
      // 橙色胶囊标题（截图风格）
      const title = t.name || ((labelOf(t.color) || '队伍') + '队');
      ctx.font = '800 ' + (fs + 1) + 'px ' + FONT;
      const tw = Math.min(SW - 22, ctx.measureText(title).width + 22);
      ctx.fillStyle = '#ff9d42';
      roundRect(ctx, sx + (SW - tw) / 2, cy - lineH * .42, tw, lineH * .84, lineH * .42);
      ctx.fill();
      ctx.fillStyle = '#2a1000'; ctx.textAlign = 'center';
      ctx.fillText(title, sx + SW / 2, cy, tw - 8);
      cy += lineH;

      // 车头大名牌：白底深字 + 左色条
      const plateY = cy - lineH * .38, plateH = lineH * .78;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, sx + 8, plateY, SW - 16, plateH, 3); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(sx + 8, plateY, 3, plateH);
      ctx.fillStyle = '#14202b'; ctx.textAlign = 'left';
      ctx.font = '800 ' + (fs + .5) + 'px ' + FONT;
      ctx.fillText(t.leader || '—', sx + 14, cy, SW - 26);
      cy += lineH;

      // 成员小名牌
      ctx.font = '600 ' + fs + 'px ' + FONT;
      t.members.forEach(m => {
        const my = cy - lineH * .34, mh = lineH * .7;
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        roundRect(ctx, sx + 10, my, SW - 20, mh, 3); ctx.fill();
        ctx.fillStyle = accent;
        ctx.fillRect(sx + 10, my, 2, mh);
        ctx.fillStyle = '#22313f'; ctx.textAlign = 'left';
        ctx.fillText(m, sx + 15, cy, SW - 28);
        cy += lineH;
      });
      y += ch + 2;
    });
  });
}
/* 圆角矩形路径（导出画布用） */
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ============ 导出标注图片 ============ */
function exportImage() {
  const img = new Image();
  img.onload = () => drawExport(img);
  img.onerror = () => alert('地图图片加载失败，无法导出');
  img.src = 'map.jpg?t=' + Date.now();
}
function drawExport(img) {
  const teams = exportTeams();
  const SIDE_W = teams.length ? EXPORT_SIDE_W : 0;
  const MW = MAP_W;
  const W = MW + SIDE_W * 2;          // 总宽 = 地图 + 左右分队栏
  const mapX = SIDE_W;                // 地图绘制起点（左侧栏之后）
  const mapH = MAP_H;
  const headH = noticeLines.length ? 46 + noticeLines.length * 30 : 46;
  const footH = 34;
  const phases = DEF.phases || [];
  const padR = 16, gapR = 10, titleHR = 30, rowHR = 19;
  const colN = Math.max(1, phases.length);
  const cardWR = (W - padR * 2 - gapR * (colN - 1)) / colN;
  const maxItems = Math.max(1, ...phases.map(ph => (ph.items || []).length));
  const cardHR = 46 + maxItems * rowHR + 8;
  const rulesH = phases.length ? titleHR + cardHR + 12 : 0;
  const H = mapH + headH + rulesH + footH;
  const scale = 1.5;
  const c = document.createElement('canvas');
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  const FONT = '"Microsoft YaHei","PingFang SC",system-ui,sans-serif';
  const TH = currentExportTheme();

  ctx.fillStyle = TH.pageBg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = TH.headBg; ctx.fillRect(0, 0, W, headH);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = TH.headText; ctx.font = '800 26px ' + FONT;
  ctx.fillText(title, W / 2, 30);
  let yy = 54;
  noticeLines.forEach(s => {
    ctx.fillStyle = TH.notice; ctx.font = '700 16px ' + FONT;
    ctx.fillText(s, W / 2, yy); yy += 30;
  });

  /* 左右分队竖栏（在地图下方先垫底，地图随后覆盖中间区域） */
  if (SIDE_W) drawSquadColumns(ctx, mapX, headH, MW, mapH, TH, FONT);

  ctx.drawImage(img, mapX, headH, MW, mapH);

  /* 手绘箭头 */
  arrows.forEach(a => {
    const x1 = mapX + a.x1, y1 = headH + a.y1, x2 = mapX + a.x2, y2 = headH + a.y2;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.min(16, Math.hypot(x2 - x1, y2 - y1) * 0.42);
    const p1x = x2 - len * Math.cos(ang - 0.42), p1y = y2 - len * Math.sin(ang - 0.42);
    const p2x = x2 - len * Math.cos(ang + 0.42), p2y = y2 - len * Math.sin(ang + 0.42);
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.moveTo(p1x, p1y); ctx.lineTo(x2, y2); ctx.lineTo(p2x, p2y);
    ctx.strokeStyle = a.color || '#ff5b5b';
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke();
  });

  /* 标注气泡 */
  points.forEach(p => {
    const m = marks[p.id];
    if (!m || isEmptyMark(m)) return;
    const x = mapX + p.x, y = headH + p.y;
    const col = hexOf(m.color) || '#8fa0ad';
    ctx.beginPath(); ctx.arc(x, y, p.kind === 'core' ? 22 : 15, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
    if (m.color && labelOf(m.color)) {
      const name = labelOf(m.color);
      const fs = name.length >= 4 ? 8 : name.length === 3 ? 9.5 : 11;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '800 ' + fs + 'px ' + FONT;
      ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 3;
      ctx.fillStyle = '#fff';
      ctx.fillText(name, x, y + .5);
      ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    }
    if (m.done) {
      ctx.beginPath(); ctx.arc(x + 14, y + 14, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#3fd07f'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#06160c'; ctx.font = '900 11px ' + FONT;
      ctx.fillText('✓', x + 14, y + 15);
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '800 13px ' + FONT;

    if (m.text) {
      const lineH = 17, maxW = 190;
      const lines = [];
      String(m.text).split(/\r?\n/).forEach(raw => {
        const s = raw.trim();
        if (!s) { lines.push(''); return; }
        let cur = '';
        for (const ch of s) {
          if (cur && ctx.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
          else cur += ch;
        }
        lines.push(cur);
      });
      const w = Math.max(24, ...lines.map(l => ctx.measureText(l).width));
      const bx = Math.max(mapX + 6, Math.min(mapX + MW - w - 6, x - w / 2));
      const by = y + 22;
      const bh = lines.length * lineH + 8;
      ctx.fillStyle = 'rgba(8,16,24,.86)';
      ctx.fillRect(bx, by, w + 12, bh);
      ctx.fillStyle = col; ctx.fillRect(bx, by, 3, bh);
      ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 3;
      ctx.fillStyle = TEXT_COLOR_HEX[m.textColor] || TEXT_COLOR_HEX.red;
      ctx.textBaseline = 'top';
      lines.forEach((l, i) => ctx.fillText(l, bx + 7, by + 4 + i * lineH));
      ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
      ctx.textBaseline = 'middle';
    }
  });

  /* 自由提醒：只画文字气泡，坐标即气泡中心（与页面拖动定位一致） */
  ctx.font = '800 13px ' + FONT;
  notes.forEach(n => {
    if (!n.text) return;
    const x = mapX + n.x, y = headH + n.y;
    const col = hexOf(n.color) || '#ffd065';
    const lineH = 17, maxW = 171, lines = [];
    String(n.text).split(/\r?\n/).forEach(raw => {
      const s = raw.trim();
      if (!s) { lines.push(''); return; }
      let cur = '';
      for (const ch of s) {
        if (cur && ctx.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
        else cur += ch;
      }
      lines.push(cur);
    });
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const w = Math.max(24, ...lines.map(l => ctx.measureText(l).width));
    const bw = w + 14, bh = lines.length * lineH + 10;
    const bx = Math.max(mapX + 6, Math.min(mapX + MW - bw - 6, x - bw / 2));
    const by = Math.max(headH + 6, Math.min(headH + mapH - bh - 6, y - bh / 2));
    ctx.fillStyle = 'rgba(8,16,24,.88)'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = col; ctx.fillRect(bx, by, 3, bh);
    ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 3;
    ctx.fillStyle = TEXT_COLOR_HEX[n.textColor] || TEXT_COLOR_HEX.red;
    lines.forEach((l, i) => ctx.fillText(l, bx + 8, by + 5 + i * lineH));
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    ctx.textBaseline = 'middle';
  });

  /* 峡谷会战阶段与积分规则 */
  if (phases.length) {
    const rulesY = headH + mapH;
    ctx.fillStyle = TH.rulesBg; ctx.fillRect(0, rulesY, W, rulesH);
    ctx.fillStyle = TH.rulesTitle; ctx.fillRect(0, rulesY, W, titleHR);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = TH.ruleGold; ctx.font = '800 17px ' + FONT;
    ctx.fillText('峡谷会战阶段与积分规则', padR, rulesY + titleHR / 2);

    phases.forEach((ph, i) => {
      const cx = padR + i * (cardWR + gapR);
      const cy = rulesY + titleHR + 8;
      ctx.fillStyle = TH.cardBg; ctx.fillRect(cx, cy, cardWR, cardHR);
      ctx.strokeStyle = TH.cardBorder; ctx.lineWidth = 1;
      ctx.strokeRect(cx + .5, cy + .5, cardWR - 1, cardHR - 1);

      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = TH.phaseName; ctx.font = '800 13px ' + FONT;
      ctx.fillText(ph.name, cx + 9, cy + 9, cardWR - 18);
      ctx.fillStyle = TH.phaseTime; ctx.font = '400 11px ' + FONT;
      ctx.fillText(ph.time || '', cx + 9, cy + 28, cardWR - 18);

      let iy = cy + 48;
      (ph.items || []).forEach(it => {
        ctx.textAlign = 'left'; ctx.fillStyle = TH.itemLabel; ctx.font = '600 11.5px ' + FONT;
        ctx.fillText(it.label, cx + 9, iy, cardWR * .52);
        ctx.textAlign = 'right'; ctx.fillStyle = TH.itemScore; ctx.font = '700 11.5px ' + FONT;
        ctx.fillText(it.score, cx + cardWR - 9, iy, cardWR * .46);
        iy += rowHR;
      });
    });
  }

  ctx.fillStyle = TH.foot; ctx.font = '400 13px ' + FONT;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('永誓盟 · 工具站 · 峡谷会战部署', 16, H - 16);
  ctx.textAlign = 'right'; ctx.fillText(fmtLocal(), W - 16, H - 16);

  const a = document.createElement('a');
  a.download = '峡谷会战部署_' + timeStamp() + '.png';
  a.href = c.toDataURL('image/png'); a.click();
  toast('标注图片已导出');
}
function fmtLocal() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

/* ============ 更新最新数据（云端优先，可撤销） ============ */
function parseDefaultFromText(txt) {
  const i = txt.indexOf('CANYON_DEFAULT =');
  if (i < 0) return null;
  const s = txt.indexOf('{', i);
  if (s < 0) return null;
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let k = s; k < txt.length; k++) {
    const ch = txt[k];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (!depth) { end = k; break; } }
  }
  if (end < 0) return null;
  try { return JSON.parse(txt.slice(s, end + 1)); } catch (e) { return null; }
}
async function refreshData() {
  const btn = $('#btnRefreshData');
  const label = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = '获取中…'; }

  if (window.KVStore && KVStore.ok()) {
    try {
      const row = await KVStore.load('canyon');
      const p = row && row.payload;
      if (p && Array.isArray(p.points)) {
        if (btn) { btn.disabled = false; btn.textContent = label; }
        const nm = Object.keys(p.marks || {}).filter(id => !isEmptyMark(p.marks[id])).length;
        if (!confirm('将用云端实时数据覆盖当前内容（更新于 ' + fmtKVTime(row.updated_at, true) + '）：\n' +
          '· ' + p.points.length + ' 个建筑 · ' + nm + ' 条标注' +
          '\n\n当前内容将被替换，可点「撤销更新」恢复。继续？')) return;
        backup();
        points = clonePoints(p.points); marks = normalizeMarks(p.marks || {}); arrows = normalizeArrows(p.arrows); notes = normalizeNotes(p.notes);
        if (Array.isArray(p.colorDefs) && p.colorDefs.length) colorDefs = normalizeColors(p.colorDefs);
        if (Array.isArray(p.squads) && p.squads.length) squads = normalizeSquads(p.squads);
        if (Array.isArray(p.roster)) roster = normalizeRoster(p.roster);
        if (Array.isArray(p.teamTags)) teamTags = normalizeTeamTags(p.teamTags);
        if (Array.isArray(p.pickedMembers)) pickedMembers = normalizeRoster(p.pickedMembers).filter(n => roster.includes(n));
        if (typeof p.pickedLeader === 'string') pickedLeader = p.pickedLeader;
        if (!pickedLeader && pickedMembers.length) pickedLeader = pickedMembers[0];
        if (typeof p.title === 'string') title = p.title;
        if (Array.isArray(p.notice)) noticeLines = p.notice.map(String);
        if (Array.isArray(p.plans)) plans = normalizePlans(p.plans);
        if (typeof p.activePlanId === 'string') activePlanId = p.activePlanId;
        if (activePlanId && !plans.some(x => x.id === activePlanId)) activePlanId = '';
        renderAll();
        $('#btnUndoRefresh').hidden = false;
        alert('已更新为云端最新数据（' + fmtKVTime(row.updated_at, true) + '），可撤销');
        return;
      }
    } catch (e) { /* 云端不可用，走默认数据 */ }
  }

  let data = null;
  try {
    const res = await fetch('default-data.js?t=' + Date.now(), { cache: 'no-store' });
    if (res.ok) data = parseDefaultFromText(await res.text());
  } catch (e) { /* ignore */ }
  if (!data) data = DEF;
  if (btn) { btn.disabled = false; btn.textContent = label; }
  if (!data || !Array.isArray(data.points)) { alert('没有可用的点位数据'); return; }
  if (!confirm('将用最新内置点位覆盖当前内容（保留标注）。\n当前点位位置将被替换，可点「撤销更新」恢复。继续？')) return;
  backup();
  points = clonePoints(data.points);
  if (data.marks) marks = normalizeMarks(data.marks);
  arrows = normalizeArrows(data.arrows);
  if (Array.isArray(data.colorDefs) && data.colorDefs.length) colorDefs = normalizeColors(data.colorDefs);
  if (Array.isArray(data.squads) && data.squads.length) squads = normalizeSquads(data.squads);
  if (Array.isArray(data.roster)) roster = normalizeRoster(data.roster);
  if (Array.isArray(data.teamTags)) teamTags = normalizeTeamTags(data.teamTags);
  if (Array.isArray(data.pickedMembers)) pickedMembers = normalizeRoster(data.pickedMembers).filter(n => roster.includes(n));
  if (typeof data.pickedLeader === 'string') pickedLeader = data.pickedLeader;
  if (!pickedLeader && pickedMembers.length) pickedLeader = pickedMembers[0];
  renderAll();
  $('#btnUndoRefresh').hidden = false;
  alert('已更新为最新内置数据（可撤销）');
}
function backup() {
  try {
    const cur = localStorage.getItem(KEY);
    if (cur) localStorage.setItem(KEY + '.prev', cur);
  } catch (e) { /* ignore */ }
}
function undoRefresh() {
  let raw = null;
  try { raw = localStorage.getItem(KEY + '.prev'); } catch (e) {}
  if (!raw) { alert('没有可撤销的备份'); return; }
  try { localStorage.setItem(KEY, raw); } catch (e) { alert('恢复失败'); return; }
  load(); renderAll();
  $('#btnUndoRefresh').hidden = true;
  alert('已恢复到更新前的内容');
}

/* ============ 轻提示 ============ */
let toastTimer = null;
function toast(msg) {
  let el = document.getElementById('_toast');
  if (!el) {
    el = document.createElement('div'); el.id = '_toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:rgba(10,20,30,.95);border:1px solid rgba(86,200,232,.4);color:#bfeaf7;padding:9px 18px;border-radius:999px;font-size:12.5px;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.5)';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 1800);
  el.style.display = 'block';
}

/* ============ 事件绑定 ============ */
$('#inNotice').addEventListener('input', e => { noticeLines = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); persist(); });
$('#titleText').addEventListener('click', beginTitleEdit);
$('#inTitle').addEventListener('blur', commitTitle);
$('#inTitle').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); commitTitle(); }
  else if (e.key === 'Escape') { e.preventDefault(); cancelTitle(); }
});
$('#btnSaveMark').addEventListener('click', saveMark);
$('#btnClearMark').addEventListener('click', clearMark);
$('#btnCloseSide').addEventListener('click', () => { selectedId = null; renderSide(); renderPoints(); });
function saveNote() {
  const n = findNote(selectedNoteId);
  if (!n) return;
  const text = $('#inNoteText').value.trim();
  if (!text) { alert('请输入提醒内容'); return; }
  n.text = text;
  const cb = $('#noteColorGrid .color-opt.active');
  n.color = cb ? cb.dataset.color : '';
  const tb = $('.note-text-color-opt.active');
  n.textColor = tb ? tb.dataset.color : 'red';
  persist(); renderAll(); toast('自由提醒已保存');
}
if ($('#btnCloseNote')) $('#btnCloseNote').addEventListener('click', () => {
  selectedNoteId = ''; renderNoteEditor(); renderSide(); renderNotes();
});
if ($('#btnSaveNote')) $('#btnSaveNote').addEventListener('click', saveNote);
if ($('#btnDeleteNote')) $('#btnDeleteNote').addEventListener('click', () => {
  if (!selectedNoteId) return;
  if (!confirm('删除这条自由提醒？')) return;
  notes = notes.filter(n => n.id !== selectedNoteId);
  selectedNoteId = ''; persist(); renderAll(); toast('已删除自由提醒');
});
document.querySelectorAll('.note-text-color-opt').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.note-text-color-opt').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  $('#inNoteText').style.color = TEXT_COLOR_HEX[b.dataset.color];
}));
function setTagMode(on) {
  tagMode = !!on;
  if (!tagMode) pendingTag = null;
  $('#mapWrap').classList.toggle('tag-mode', tagMode);
  const b = $('#btnTagCreate'); if (b) b.classList.toggle('active', tagMode);
  if (tagMode) {
    if (eraseMode) setEraseMode(false);
    if (noteMode) setNoteMode(false);
    if (drawMode) setDrawMode(false);
    quickColor = '';
    document.querySelectorAll('#quickColorBar .qc').forEach(x => { x.classList.toggle('active', !x.dataset.color); if (x.dataset.color) x.style.color = ''; });
  }
}
function setEraseMode(on) {
  eraseMode = !!on;
  $('#btnErase').classList.toggle('active', eraseMode);
  $('#mapWrap').classList.toggle('erase-mode', eraseMode);
  if (eraseMode) {
    quickColor = '';
    document.querySelectorAll('#quickColorBar .qc').forEach(x => { x.classList.toggle('active', !x.dataset.color); if (x.dataset.color) x.style.color = ''; });
    if (drawMode) setDrawMode(false);
    if (noteMode) { noteMode = false; const b = $('#btnAddNote'); if (b) b.classList.remove('active'); $('#mapWrap').classList.remove('note-mode'); }
    if (tagMode) setTagMode(false);
  }
}
$('#btnErase').addEventListener('click', () => {
  setEraseMode(!eraseMode);
  toast(eraseMode ? '快速清除：点圆标删标注、点箭头删箭头、点📌删自由提醒（无需确认），再点一次退出' : '已退出快速清除');
});
function setDrawMode(on) {
  drawMode = !!on;
  $('#btnDrawArrow').classList.toggle('active', drawMode);
  $('#mapWrap').classList.toggle('draw-arrow', drawMode);
}
$('#btnDrawArrow').addEventListener('click', () => {
  setDrawMode(!drawMode);
  if (drawMode) {
    if (eraseMode) setEraseMode(false);
    if (noteMode) { noteMode = false; const b = $('#btnAddNote'); if (b) b.classList.remove('active'); $('#mapWrap').classList.remove('note-mode'); }
    if (tagMode) setTagMode(false);
  }
  toast(drawMode ? '在地图上拖动画箭头' : '已退出画箭头');
});
function setNoteMode(on) {
  noteMode = !!on;
  const b = $('#btnAddNote');
  if (b) b.classList.toggle('active', noteMode);
  $('#mapWrap').classList.toggle('note-mode', noteMode);
  if (noteMode) {
    quickColor = '';
    document.querySelectorAll('#quickColorBar .qc').forEach(x => { x.classList.toggle('active', !x.dataset.color); if (x.dataset.color) x.style.color = ''; });
    if (eraseMode) setEraseMode(false);
    if (drawMode) setDrawMode(false);
    if (tagMode) setTagMode(false);
  }
}
if ($('#btnAddNote')) $('#btnAddNote').addEventListener('click', () => {
  setNoteMode(!noteMode);
  toast(noteMode ? '加提醒：点地图任意位置放置提醒（可换行编辑）' : '已退出加提醒');
});
$('#btnUndoArrow').addEventListener('click', () => {
  if (!arrows.length) { toast('没有箭头'); return; }
  arrows.pop(); persist(); renderAll(); toast('已撤销一条箭头');
});
$('#btnClearArrows').addEventListener('click', () => {
  if (!arrows.length) { toast('没有箭头'); return; }
  if (!confirm('确定清除全部 ' + arrows.length + ' 条箭头？')) return;
  arrows = []; persist(); renderAll(); toast('已清除箭头');
});
const mapWrap = $('#mapWrap');
function mapCoords(e) {
  const r = mapWrap.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(MAP_W, (e.clientX - r.left) / r.width * MAP_W)),
    y: Math.max(0, Math.min(MAP_H, (e.clientY - r.top) / r.height * MAP_H))
  };
}
mapWrap.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  if (noteMode) {
    if (e.target.closest && e.target.closest('.pin, .free-note')) return;
    e.preventDefault();
    const p = mapCoords(e);
    const n = { id: newNoteId(), x: p.x, y: p.y, text: '', color: quickColor || '', textColor: 'red' };
    notes.push(n);
    selectedNoteId = n.id; selectedId = null;
    setNoteMode(false);
    persist(); renderAll();
    toast('已放置提醒，可在右侧填写内容');
    return;
  }
  if (!drawMode) return;
  e.preventDefault();
  const p = mapCoords(e);
  drawing = { x1: p.x, y1: p.y, x2: p.x, y2: p.y, color: quickColor ? (hexOf(quickColor) || '#ff5b5b') : '#ff5b5b' };
  renderArrows();
});
/* 快速清除：点箭头附近即可删除该箭头（圆标/自由提醒各自处理，不冲突） */
function distToSeg(px, py, a) {
  const dx = a.x2 - a.x1, dy = a.y2 - a.y1;
  const L = dx * dx + dy * dy;
  let t = L ? ((px - a.x1) * dx + (py - a.y1) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a.x1 + t * dx), py - (a.y1 + t * dy));
}
mapWrap.addEventListener('click', e => {
  if (!eraseMode) return;
  if (e.target.closest && e.target.closest('.pin, .free-note')) return;
  const p = mapCoords(e);
  let best = -1, bd = 14;
  arrows.forEach((a, i) => { const d = distToSeg(p.x, p.y, a); if (d < bd) { bd = d; best = i; } });
  if (best >= 0) { arrows.splice(best, 1); persist(); renderAll(); toast('已清除一条箭头'); }
});
mapWrap.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = mapCoords(e);
  drawing.x2 = p.x; drawing.y2 = p.y;
  renderArrows();
});
function finishArrow() {
  if (!drawing) return;
  const a = drawing; drawing = null;
  arrows = normalizeArrows(arrows.concat([a]));
  renderArrows();
  persist();
}
mapWrap.addEventListener('pointerup', finishArrow);
mapWrap.addEventListener('pointercancel', finishArrow);
mapWrap.addEventListener('pointerleave', () => { if (drawing) finishArrow(); });
document.querySelectorAll('.text-color-opt').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.text-color-opt').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  currentTextColor = b.dataset.color;
  $('#inText').style.color = TEXT_COLOR_HEX[currentTextColor];
}));
document.querySelectorAll('#zoneFilters .chip').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#zoneFilters .chip').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  activeZone = b.dataset.zone;
  renderPoints();
}));
$('#chkShowLabels').addEventListener('change', renderPoints);
$('#chkOnlyMarked').addEventListener('change', renderPoints);
$('#searchMark').addEventListener('input', e => { searchText = e.target.value; renderList(); });
$('#chkAllMarks').addEventListener('change', e => {
  const on = e.target.checked;
  document.querySelectorAll('#markTbody .row-chk').forEach(c => {
    c.checked = on;
    if (on) selectedIds.add(c.dataset.id); else selectedIds.delete(c.dataset.id);
  });
  updateSelectedCount();
});
$('#btnClearSelected').addEventListener('click', clearSelectedMarks);
$('#btnExportCsv').addEventListener('click', exportCsv);
$('#btnExport').addEventListener('click', exportImage);
$('#btnRefreshData').addEventListener('click', refreshData);
$('#btnUndoRefresh').addEventListener('click', undoRefresh);
if ($('#btnColorAdd')) $('#btnColorAdd').addEventListener('click', addColorDraft);
if ($('#btnColorApply')) $('#btnColorApply').addEventListener('click', applyColorDraft);
if ($('#btnColorCancel')) $('#btnColorCancel').addEventListener('click', cancelColorDraft);
if ($('#btnColorResetDefault')) $('#btnColorResetDefault').addEventListener('click', resetColorDraft);
if ($('#btnSquadAdd')) $('#btnSquadAdd').addEventListener('click', addSquad);
/* 名单勾选面板 */
if ($('#btnRosterParse')) $('#btnRosterParse').addEventListener('click', applyRosterText);
if ($('#btnRosterClear')) $('#btnRosterClear').addEventListener('click', clearRoster);
if ($('#btnPickAll')) $('#btnPickAll').addEventListener('click', () => {
  pickedMembers = roster.slice(); pickedLeader = pickedMembers[0] || ''; renderRosterPanel();
});
if ($('#btnPickNone')) $('#btnPickNone').addEventListener('click', () => {
  pickedMembers = []; pickedLeader = ''; renderRosterPanel();
});
if ($('#btnTagCreate')) $('#btnTagCreate').addEventListener('click', () => {
  if (editingTagId) { saveTagEdit(); return; }
  createTag();
});
if ($('#btnTagEditCancel')) $('#btnTagEditCancel').addEventListener('click', cancelTagEdit);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && editingTagId) cancelTagEdit();
});
if ($('#btnPlanSaveAs')) $('#btnPlanSaveAs').addEventListener('click', savePlanAs);
$('#btnClearAll').addEventListener('click', () => {
  if (!Object.keys(marks).length) { toast('暂无标注'); return; }
  if (!confirm('确定清空全部 ' + Object.keys(marks).length + ' 条标注？此操作不可撤销（除非重新更新数据）。')) return;
  marks = {}; selectedIds.clear(); selectedId = null; persist(); renderAll();
});
if ($('#btnResetLayout')) $('#btnResetLayout').addEventListener('click', () => {
  const n = Object.keys(marks).filter(k => !isEmptyMark(marks[k])).length;
  if (!n && !arrows.length && !notes.length) { toast('暂无标注、箭头或自由提醒'); return; }
  if (!confirm('重置工作区？将清除 ' + n + ' 条标注、' + arrows.length + ' 条箭头、' + notes.length + ' 条自由提醒。\n点位、颜色/队长名、标题、公告和已存方案不受影响。')) return;
  marks = {}; arrows = []; notes = [];
  selectedId = null; selectedNoteId = ''; selectedIds.clear();
  persist(); renderAll(); toast('已重置标注和箭头');
});

/* ============ 启动 ============ */
load();
renderAll();
setupCloudUI();
if (window.bindPublishButton) bindPublishButton(kvSync, $('#btnPublish'), $('#btnCloud'));
if (window.initCloudSync) initCloudSync(kvSync, $('#btnCloud'));
