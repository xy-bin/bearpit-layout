/* 峡谷会战大地图 · 建筑点位定义
   坐标系：原图 1824x1824，左上角为原点。前端按百分比定位，自适应缩放。
   zone: left=左岸(S+数字) / right=右岸(F+数字) / south=下方(I+数字) / center=中央据点
   kind: castle=城堡主建筑 / tower=塔 / fort=要塞(圆形大建筑) / core=中心据点
   坐标来源：OCR 标签锚点 + 建筑主体图像特征检测 + 逐点视觉校验（2026-11-28）。
   内部 id 沿用旧值（rN=右岸FN，nN=下方IN），保证历史标注不丢失。 */
(function () {
  'use strict';
  var POINTS = [
    /* ============ 左岸 S+数字（黄色标签） ============ */
    { id: 'S1', label: 'S1', zone: 'left', kind: 'castle', x: 41, y: 626 },
    { id: 'S2', label: 'S2', zone: 'left', kind: 'castle', x: 249, y: 552 },
    { id: 'S3', label: 'S3', zone: 'left', kind: 'castle', x: 182, y: 684 },
    { id: 'S4', label: 'S4', zone: 'left', kind: 'castle', x: 120, y: 780 },
    { id: 'S5', label: 'S5', zone: 'left', kind: 'tower', x: 390, y: 450 },
    { id: 'S6', label: 'S6', zone: 'left', kind: 'tower', x: 269, y: 622 },
    { id: 'S7', label: 'S7', zone: 'left', kind: 'tower', x: 264, y: 735 },
    { id: 'S8', label: 'S8', zone: 'left', kind: 'tower', x: 230, y: 838 },
    { id: 'S9', label: 'S9', zone: 'left', kind: 'castle', x: 509, y: 376 },
    { id: 'S10', label: 'S10', zone: 'left', kind: 'castle', x: 334, y: 574 },
    { id: 'S11', label: 'S11', zone: 'left', kind: 'castle', x: 334, y: 769 },
    { id: 'S12', label: 'S12', zone: 'left', kind: 'castle', x: 336, y: 923 },
    { id: 'S13', label: 'S13', zone: 'left', kind: 'castle', x: 675, y: 358 },
    { id: 'S14', label: 'S14', zone: 'left', kind: 'tower', x: 519, y: 450 },
    { id: 'S15', label: 'S15', zone: 'left', kind: 'tower', x: 420, y: 622 },
    { id: 'S16', label: 'S16', zone: 'left', kind: 'tower', x: 420, y: 729 },
    { id: 'S17', label: 'S17', zone: 'left', kind: 'tower', x: 452, y: 862 },
    { id: 'S18', label: 'S18', zone: 'left', kind: 'tower', x: 222, y: 1000 },
    { id: 'S19', label: 'S19', zone: 'left', kind: 'tower', x: 815, y: 414 },
    { id: 'S20', label: 'S20', zone: 'left', kind: 'tower', x: 759, y: 442 },
    { id: 'S21', label: 'S21', zone: 'left', kind: 'castle', x: 532, y: 537 },
    { id: 'S22', label: 'S22', zone: 'left', kind: 'castle', x: 493, y: 683 },
    { id: 'S23', label: 'S23', zone: 'left', kind: 'castle', x: 528, y: 793 },
    { id: 'S24', label: 'S24', zone: 'left', kind: 'fort', x: 669, y: 504 },
    { id: 'S25', label: 'S25', zone: 'left', kind: 'castle', x: 593, y: 598 },
    { id: 'S26', label: 'S26', zone: 'left', kind: 'castle', x: 591, y: 745 },
    { id: 'S27', label: 'S27', zone: 'left', kind: 'tower', x: 561, y: 878 },
    { id: 'S28', label: 'S28', zone: 'left', kind: 'castle', x: 740, y: 1015 },
    { id: 'S29', label: 'S29', zone: 'left', kind: 'castle', x: 704, y: 666 },
    { id: 'S30', label: 'S30', zone: 'left', kind: 'tower', x: 789, y: 663 },
    { id: 'S31', label: 'S31', zone: 'left', kind: 'tower', x: 687, y: 775 },

    /* ============ 右岸 F+数字（红色标签） ============ */
    { id: 'r1', label: 'F1', zone: 'right', kind: 'castle', x: 1474, y: 580 },
    { id: 'r2', label: 'F2', zone: 'right', kind: 'castle', x: 1638, y: 791 },
    { id: 'r3', label: 'F3', zone: 'right', kind: 'castle', x: 1613, y: 674 },
    { id: 'r4', label: 'F4', zone: 'right', kind: 'castle', x: 1549, y: 546 },
    { id: 'r5', label: 'F5', zone: 'right', kind: 'tower', x: 1558, y: 857 },
    { id: 'r6', label: 'F6', zone: 'right', kind: 'tower', x: 1547, y: 728 },
    { id: 'r7', label: 'F7', zone: 'right', kind: 'tower', x: 1546, y: 616 },
    { id: 'r8', label: 'F8', zone: 'right', kind: 'tower', x: 1428, y: 448 },
    { id: 'r9', label: 'F9', zone: 'right', kind: 'castle', x: 1440, y: 917 },
    { id: 'r10', label: 'F10', zone: 'right', kind: 'castle', x: 1472, y: 785 },
    { id: 'r11', label: 'F11', zone: 'right', kind: 'castle', x: 1466, y: 571 },
    { id: 'r12', label: 'F12', zone: 'right', kind: 'castle', x: 1267, y: 421 },
    { id: 'r13', label: 'F13', zone: 'right', kind: 'castle', x: 1347, y: 1003 },
    { id: 'r14', label: 'F14', zone: 'right', kind: 'tower', x: 1356, y: 857 },
    { id: 'r15', label: 'F15', zone: 'right', kind: 'tower', x: 1392, y: 728 },
    { id: 'r16', label: 'F16', zone: 'right', kind: 'tower', x: 1393, y: 623 },
    { id: 'r17', label: 'F17', zone: 'right', kind: 'tower', x: 1354, y: 485 },
    { id: 'r18', label: 'F18', zone: 'right', kind: 'tower', x: 1133, y: 412 },
    { id: 'r19', label: 'F19', zone: 'right', kind: 'tower', x: 1475, y: 1112 },
    { id: 'r20', label: 'F20', zone: 'right', kind: 'tower', x: 1265, y: 933 },
    { id: 'r21', label: 'F21', zone: 'right', kind: 'castle', x: 1282, y: 810 },
    { id: 'r22', label: 'F22', zone: 'right', kind: 'castle', x: 1309, y: 665 },
    { id: 'r23', label: 'F23', zone: 'right', kind: 'castle', x: 1282, y: 554 },
    { id: 'r24', label: 'F24', zone: 'right', kind: 'fort', x: 1171, y: 867 },
    { id: 'r25', label: 'F25', zone: 'right', kind: 'castle', x: 1200, y: 747 },
    { id: 'r26', label: 'F26', zone: 'right', kind: 'castle', x: 1196, y: 600 },
    { id: 'r27', label: 'F27', zone: 'right', kind: 'tower', x: 1125, y: 536 },
    { id: 'r28', label: 'F28', zone: 'right', kind: 'tower', x: 1144, y: 952 },
    { id: 'r29', label: 'F29', zone: 'right', kind: 'castle', x: 1104, y: 685 },
    { id: 'r30', label: 'F30', zone: 'right', kind: 'tower', x: 1079, y: 773 },
    { id: 'r31', label: 'F31', zone: 'right', kind: 'tower', x: 982, y: 652 },

    /* ============ 下方 I+数字（蓝色标签） ============ */
    { id: 'n1', label: 'I1', zone: 'south', kind: 'castle', x: 1043, y: 1310 },
    { id: 'n2', label: 'I2', zone: 'south', kind: 'castle', x: 771, y: 1458 },
    { id: 'n3', label: 'I3', zone: 'south', kind: 'castle', x: 902, y: 1419 },
    { id: 'n4', label: 'I4', zone: 'south', kind: 'castle', x: 1038, y: 1455 },
    { id: 'n5', label: 'I5', zone: 'south', kind: 'tower', x: 668, y: 1381 },
    { id: 'n6', label: 'I6', zone: 'south', kind: 'tower', x: 835, y: 1374 },
    { id: 'n7', label: 'I7', zone: 'south', kind: 'tower', x: 999, y: 1375 },
    { id: 'n8', label: 'I8', zone: 'south', kind: 'tower', x: 1155, y: 1353 },
    { id: 'n9', label: 'I9', zone: 'south', kind: 'castle', x: 548, y: 1296 },
    { id: 'n10', label: 'I10', zone: 'south', kind: 'castle', x: 764, y: 1311 },
    { id: 'n11', label: 'I11', zone: 'south', kind: 'castle', x: 1055, y: 1308 },
    { id: 'n12', label: 'I12', zone: 'south', kind: 'castle', x: 1258, y: 1302 },
    { id: 'n13', label: 'I13', zone: 'south', kind: 'castle', x: 458, y: 1239 },
    { id: 'n14', label: 'I14', zone: 'south', kind: 'tower', x: 652, y: 1239 },
    { id: 'n15', label: 'I15', zone: 'south', kind: 'tower', x: 838, y: 1263 },
    { id: 'n16', label: 'I16', zone: 'south', kind: 'tower', x: 989, y: 1258 },
    { id: 'n17', label: 'I17', zone: 'south', kind: 'tower', x: 1181, y: 1243 },
    { id: 'n18', label: 'I18', zone: 'south', kind: 'tower', x: 1159, y: 1377 },
    { id: 'n19', label: 'I19', zone: 'south', kind: 'castle', x: 253, y: 1247 },
    { id: 'n20', label: 'I20', zone: 'south', kind: 'tower', x: 541, y: 1172 },
    { id: 'n21', label: 'I21', zone: 'south', kind: 'castle', x: 725, y: 1188 },
    { id: 'n22', label: 'I22', zone: 'south', kind: 'castle', x: 905, y: 1215 },
    { id: 'n23', label: 'I23', zone: 'south', kind: 'castle', x: 1100, y: 1184 },
    { id: 'n24', label: 'I24', zone: 'south', kind: 'fort', x: 615, y: 1104 },
    { id: 'n25', label: 'I25', zone: 'south', kind: 'castle', x: 798, y: 1132 },
    { id: 'n26', label: 'I26', zone: 'south', kind: 'castle', x: 1014, y: 1133 },
    { id: 'n27', label: 'I27', zone: 'south', kind: 'tower', x: 1205, y: 1161 },
    { id: 'n28', label: 'I28', zone: 'south', kind: 'tower', x: 722, y: 1032 },
    { id: 'n29', label: 'I29', zone: 'south', kind: 'castle', x: 909, y: 1063 },
    { id: 'n30', label: 'I30', zone: 'south', kind: 'tower', x: 810, y: 1012 },
    { id: 'n31', label: 'I31', zone: 'south', kind: 'tower', x: 994, y: 983 },

    /* ============ 中央据点 ============ */
    { id: '[100]', label: '[100]', zone: 'center', kind: 'core', x: 886, y: 817 },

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
    v: 3,
    map: 'map.jpg',
    mapSize: 1824,
    points: POINTS,
    phases: PHASES,
    marks: {},
    title: '峡谷会战 · 部署提醒标注',
    notice: ''
  };
})();
