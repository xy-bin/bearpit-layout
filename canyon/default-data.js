/* 峡谷会战大地图 · 建筑点位定义
   坐标系：新图 1076x710，左上角为原点。前端按百分比定位，自适应缩放。
   zone: left=左岸(S+数字) / right=右岸(F+数字) / south=下方(I+数字) / center=中央据点
   kind: castle=城堡主建筑 / tower=塔 / fort=要塞(圆形大建筑) / core=中心据点
   坐标来源：用户带官方标签的新图(2026-11-28)，图像检测建筑中心 + OCR标签匹配 + 逐点视觉校验。
   内部 id 沿用旧值（rN=右岸FN，nN=下方IN），保证历史标注不丢失。 */
(function () {
  'use strict';
  var POINTS = [
    /* ============ 左岸 S+数字（黄色标签） ============ */
    { id: 'S1', label: 'S1', zone: 'left', kind: 'castle', x: 24, y: 232 },
    { id: 'S2', label: 'S2', zone: 'left', kind: 'castle', x: 119, y: 162 },
    { id: 'S3', label: 'S3', zone: 'left', kind: 'castle', x: 91, y: 232 },
    { id: 'S4', label: 'S4', zone: 'left', kind: 'castle', x: 54, y: 292 },
    { id: 'S5', label: 'S5', zone: 'left', kind: 'tower', x: 211, y: 95 },
    { id: 'S6', label: 'S6', zone: 'left', kind: 'tower', x: 141, y: 192 },
    { id: 'S7', label: 'S7', zone: 'left', kind: 'tower', x: 133, y: 262 },
    { id: 'S8', label: 'S8', zone: 'left', kind: 'tower', x: 120, y: 330 },
    { id: 'S9', label: 'S9', zone: 'left', kind: 'castle', x: 287, y: 37 },
    { id: 'S10', label: 'S10', zone: 'left', kind: 'castle', x: 185, y: 166 },
    { id: 'S11', label: 'S11', zone: 'left', kind: 'castle', x: 181, y: 298 },
    { id: 'S12', label: 'S12', zone: 'left', kind: 'castle', x: 191, y: 385 },
    { id: 'S13', label: 'S13', zone: 'left', kind: 'castle', x: 392, y: 41 },
    { id: 'S14', label: 'S14', zone: 'left', kind: 'tower', x: 294, y: 93 },
    { id: 'S15', label: 'S15', zone: 'left', kind: 'tower', x: 236, y: 198 },
    { id: 'S16', label: 'S16', zone: 'left', kind: 'tower', x: 234, y: 262 },
    { id: 'S17', label: 'S17', zone: 'left', kind: 'tower', x: 251, y: 345 },
    { id: 'S18', label: 'S18', zone: 'left', kind: 'tower', x: 126, y: 433 },
    { id: 'S19', label: 'S19', zone: 'left', kind: 'tower', x: 493, y: 65 },
    { id: 'S20', label: 'S20', zone: 'left', kind: 'tower', x: 448, y: 83 },
    { id: 'S21', label: 'S21', zone: 'left', kind: 'castle', x: 305, y: 152 },
    { id: 'S22', label: 'S22', zone: 'left', kind: 'castle', x: 278, y: 232 },
    { id: 'S23', label: 'S23', zone: 'left', kind: 'castle', x: 305, y: 312 },
    { id: 'S24', label: 'S24', zone: 'left', kind: 'fort', x: 395, y: 102 },
    { id: 'S25', label: 'S25', zone: 'left', kind: 'castle', x: 345, y: 184 },
    { id: 'S26', label: 'S26', zone: 'left', kind: 'castle', x: 348, y: 281 },
    { id: 'S27', label: 'S27', zone: 'left', kind: 'tower', x: 323, y: 360 },
    { id: 'S28', label: 'S28', zone: 'left', kind: 'castle', x: 484, y: 138 },
    { id: 'S29', label: 'S29', zone: 'left', kind: 'castle', x: 415, y: 232 },
    { id: 'S30', label: 'S30', zone: 'left', kind: 'tower', x: 454, y: 204 },
    { id: 'S31', label: 'S31', zone: 'left', kind: 'tower', x: 410, y: 282 },

    /* ============ 右岸 F+数字（红色标签） ============ */
    { id: 'r1', label: 'F1', zone: 'right', kind: 'castle', x: 1057, y: 231 },
    { id: 'r2', label: 'F2', zone: 'right', kind: 'castle', x: 1012, y: 284 },
    { id: 'r3', label: 'F3', zone: 'right', kind: 'castle', x: 983, y: 233 },
    { id: 'r4', label: 'F4', zone: 'right', kind: 'castle', x: 930, y: 144 },
    { id: 'r5', label: 'F5', zone: 'right', kind: 'tower', x: 946, y: 334 },
    { id: 'r6', label: 'F6', zone: 'right', kind: 'tower', x: 939, y: 260 },
    { id: 'r7', label: 'F7', zone: 'right', kind: 'tower', x: 933, y: 193 },
    { id: 'r8', label: 'F8', zone: 'right', kind: 'tower', x: 859, y: 91 },
    { id: 'r9', label: 'F9', zone: 'right', kind: 'castle', x: 875, y: 387 },
    { id: 'r10', label: 'F10', zone: 'right', kind: 'castle', x: 889, y: 294 },
    { id: 'r11', label: 'F11', zone: 'right', kind: 'castle', x: 889, y: 166 },
    { id: 'r12', label: 'F12', zone: 'right', kind: 'castle', x: 765, y: 76 },
    { id: 'r13', label: 'F13', zone: 'right', kind: 'castle', x: 813, y: 433 },
    { id: 'r14', label: 'F14', zone: 'right', kind: 'tower', x: 817, y: 343 },
    { id: 'r15', label: 'F15', zone: 'right', kind: 'tower', x: 837, y: 261 },
    { id: 'r16', label: 'F16', zone: 'right', kind: 'tower', x: 837, y: 195 },
    { id: 'r17', label: 'F17', zone: 'right', kind: 'tower', x: 816, y: 110 },
    { id: 'r18', label: 'F18', zone: 'right', kind: 'tower', x: 686, y: 67 },
    { id: 'r19', label: 'F19', zone: 'right', kind: 'tower', x: 877, y: 475 },
    { id: 'r20', label: 'F20', zone: 'right', kind: 'tower', x: 757, y: 387 },
    { id: 'r21', label: 'F21', zone: 'right', kind: 'castle', x: 774, y: 311 },
    { id: 'r22', label: 'F22', zone: 'right', kind: 'castle', x: 790, y: 233 },
    { id: 'r23', label: 'F23', zone: 'right', kind: 'castle', x: 767, y: 152 },
    { id: 'r24', label: 'F24', zone: 'right', kind: 'fort', x: 697, y: 352 },
    { id: 'r25', label: 'F25', zone: 'right', kind: 'castle', x: 721, y: 277 },
    { id: 'r26', label: 'F26', zone: 'right', kind: 'castle', x: 729, y: 183 },
    { id: 'r27', label: 'F27', zone: 'right', kind: 'tower', x: 691, y: 139 },
    { id: 'r28', label: 'F28', zone: 'right', kind: 'tower', x: 697, y: 405 },
    { id: 'r29', label: 'F29', zone: 'right', kind: 'castle', x: 659, y: 232 },
    { id: 'r30', label: 'F30', zone: 'right', kind: 'tower', x: 650, y: 285 },
    { id: 'r31', label: 'F31', zone: 'right', kind: 'tower', x: 598, y: 212 },

    /* ============ 下方 I+数字（蓝色标签） ============ */
    { id: 'n1', label: 'I1', zone: 'south', kind: 'castle', x: 627, y: 700 },
    { id: 'n2', label: 'I2', zone: 'south', kind: 'castle', x: 445, y: 698 },
    { id: 'n3', label: 'I3', zone: 'south', kind: 'castle', x: 536, y: 705 },
    { id: 'n4', label: 'I4', zone: 'south', kind: 'castle', x: 540, y: 692 },
    { id: 'n5', label: 'I5', zone: 'south', kind: 'tower', x: 377, y: 660 },
    { id: 'n6', label: 'I6', zone: 'south', kind: 'tower', x: 490, y: 658 },
    { id: 'n7', label: 'I7', zone: 'south', kind: 'tower', x: 590, y: 658 },
    { id: 'n8', label: 'I8', zone: 'south', kind: 'tower', x: 698, y: 658 },
    { id: 'n9', label: 'I9', zone: 'south', kind: 'castle', x: 322, y: 612 },
    { id: 'n10', label: 'I10', zone: 'south', kind: 'castle', x: 442, y: 619 },
    { id: 'n11', label: 'I11', zone: 'south', kind: 'castle', x: 644, y: 624 },
    { id: 'n12', label: 'I12', zone: 'south', kind: 'castle', x: 757, y: 619 },
    { id: 'n13', label: 'I13', zone: 'south', kind: 'castle', x: 260, y: 577 },
    { id: 'n14', label: 'I14', zone: 'south', kind: 'tower', x: 375, y: 580 },
    { id: 'n15', label: 'I15', zone: 'south', kind: 'tower', x: 500, y: 587 },
    { id: 'n16', label: 'I16', zone: 'south', kind: 'tower', x: 590, y: 590 },
    { id: 'n17', label: 'I17', zone: 'south', kind: 'tower', x: 706, y: 577 },
    { id: 'n18', label: 'I18', zone: 'south', kind: 'tower', x: 836, y: 634 },
    { id: 'n19', label: 'I19', zone: 'south', kind: 'castle', x: 134, y: 573 },
    { id: 'n20', label: 'I20', zone: 'south', kind: 'tower', x: 309, y: 540 },
    { id: 'n21', label: 'I21', zone: 'south', kind: 'castle', x: 431, y: 545 },
    { id: 'n22', label: 'I22', zone: 'south', kind: 'castle', x: 545, y: 562 },
    { id: 'n23', label: 'I23', zone: 'south', kind: 'castle', x: 653, y: 546 },
    { id: 'n24', label: 'I24', zone: 'south', kind: 'fort', x: 309, y: 482 },
    { id: 'n25', label: 'I25', zone: 'south', kind: 'castle', x: 479, y: 510 },
    { id: 'n26', label: 'I26', zone: 'south', kind: 'castle', x: 607, y: 512 },
    { id: 'n27', label: 'I27', zone: 'south', kind: 'tower', x: 724, y: 523 },
    { id: 'n28', label: 'I28', zone: 'south', kind: 'tower', x: 434, y: 446 },
    { id: 'n29', label: 'I29', zone: 'south', kind: 'castle', x: 540, y: 465 },
    { id: 'n30', label: 'I30', zone: 'south', kind: 'tower', x: 490, y: 423 },
    { id: 'n31', label: 'I31', zone: 'south', kind: 'tower', x: 595, y: 423 },

    /* ============ 中央据点（） ============ */
    { id: '[100]', label: '[100]', zone: 'center', kind: 'core', x: 558, y: 307 },

  ];
  /* 阶段图例（来自原图说明） */
  var PHASES = [
    { name: '准备阶段', time: '持续三分钟', items: [{ label: '大本营', score: '+1800/每分钟' }] },
    { name: '第一阶段 · 攻城掠地', time: '开局 3-20 分钟', items: [
      { label: '港口/据点', score: '+60/每分钟' },
      { label: '遗迹', score: '+180/每分钟' },
      { label: '遗迹群', score: '+600/每分钟' }
    ] },
    { name: '第二阶段 · 争夺前哨要塞', time: '开局 20-40 分钟', items: [{ label: '前哨要塞', score: '+1800/每分钟' }] },
    { name: '第三阶段 · 进军冰封殿堂', time: '开局 40-60 分钟', items: [{ label: '冰封殿堂', score: '+1800/每分钟' }] }
  ];

  window.CANYON_DEFAULT = {
    v: 4,
    map: 'map.jpg',
    mapSize: 1076,
    mapHeight: 710,
    points: POINTS,
    phases: PHASES,
    marks: {},
    title: '峡谷会战 · 部署提醒标注',
    notice: ''
  };
})();
