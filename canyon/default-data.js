/* 峡谷会战大地图 · 建筑点位定义
   坐标系：原图 1824x1824，左上角为原点。前端按百分比定位，自适应缩放。
   zone: left=左岸(S+数字) / right=右岸(F+数字) / south=下方(I+数字) / center=中央据点
   kind: castle=城堡主建筑 / tower=塔 / fort=要塞(圆形大建筑) / core=中心据点
   说明：内部 id 沿用旧值（rN=右岸FN，nN=下方IN），保证历史标注不丢失；显示标签一律用 S/F/I 前缀。 */
(function () {
  'use strict';
  var POINTS = [
    /* ============ 左岸 S+数字（黄色标签） ============ */
    { id: 'S1', label: 'S1', zone: 'left', kind: 'castle', x: 100, y: 665 },
    { id: 'S2', label: 'S2', zone: 'left', kind: 'castle', x: 270, y: 555 },
    { id: 'S3', label: 'S3', zone: 'left', kind: 'castle', x: 190, y: 690 },
    { id: 'S4', label: 'S4', zone: 'left', kind: 'castle', x: 150, y: 795 },
    { id: 'S5', label: 'S5', zone: 'left', kind: 'tower', x: 400, y: 465 },
    { id: 'S6', label: 'S6', zone: 'left', kind: 'tower', x: 300, y: 635 },
    { id: 'S7', label: 'S7', zone: 'left', kind: 'tower', x: 290, y: 735 },
    { id: 'S8', label: 'S8', zone: 'left', kind: 'tower', x: 270, y: 855 },
    { id: 'S9', label: 'S9', zone: 'left', kind: 'castle', x: 500, y: 405 },
    { id: 'S10', label: 'S10', zone: 'left', kind: 'castle', x: 360, y: 595 },
    { id: 'S11', label: 'S11', zone: 'left', kind: 'castle', x: 400, y: 775 },
    { id: 'S12', label: 'S12', zone: 'left', kind: 'castle', x: 360, y: 945 },
    { id: 'S13', label: 'S13', zone: 'left', kind: 'castle', x: 660, y: 405 },
    { id: 'S14', label: 'S14', zone: 'left', kind: 'tower', x: 510, y: 475 },
    { id: 'S15', label: 'S15', zone: 'left', kind: 'tower', x: 450, y: 645 },
    { id: 'S16', label: 'S16', zone: 'left', kind: 'tower', x: 430, y: 735 },
    { id: 'S17', label: 'S17', zone: 'left', kind: 'tower', x: 450, y: 875 },
    { id: 'S18', label: 'S18', zone: 'left', kind: 'tower', x: 270, y: 1015 },
    { id: 'S19', label: 'S19', zone: 'left', kind: 'tower', x: 840, y: 435 },
    { id: 'S20a', label: 'S20①', zone: 'left', kind: 'castle', x: 780, y: 475 },
    { id: 'S20b', label: 'S20②', zone: 'left', kind: 'tower', x: 830, y: 535 },
    { id: 'S21', label: 'S21', zone: 'left', kind: 'castle', x: 530, y: 555 },
    { id: 'S22', label: 'S22', zone: 'left', kind: 'castle', x: 500, y: 695 },
    { id: 'S23', label: 'S23', zone: 'left', kind: 'castle', x: 550, y: 815 },
    { id: 'S24', label: 'S24', zone: 'left', kind: 'fort', x: 680, y: 515 },
    { id: 'S25', label: 'S25', zone: 'left', kind: 'castle', x: 610, y: 615 },
    { id: 'S26', label: 'S26', zone: 'left', kind: 'castle', x: 600, y: 745 },
    { id: 'S27', label: 'S27', zone: 'left', kind: 'tower', x: 580, y: 895 },
    { id: 'S29', label: 'S29', zone: 'left', kind: 'castle', x: 710, y: 685 },
    { id: 'S30', label: 'S30', zone: 'left', kind: 'tower', x: 820, y: 675 },
    { id: 'S31', label: 'S31', zone: 'left', kind: 'tower', x: 720, y: 785 },

    /* ============ 右岸 F+数字（红色标签） ============ */
    { id: 'r1', label: 'F1', zone: 'right', kind: 'castle', x: 1610, y: 695 },
    { id: 'r2', label: 'F2', zone: 'right', kind: 'castle', x: 1460, y: 785 },
    { id: 'r3', label: 'F3', zone: 'right', kind: 'castle', x: 1400, y: 675 },
    { id: 'r4', label: 'F4', zone: 'right', kind: 'castle', x: 1390, y: 555 },
    { id: 'r5', label: 'F5', zone: 'right', kind: 'tower', x: 1370, y: 865 },
    { id: 'r6', label: 'F6', zone: 'right', kind: 'tower', x: 1370, y: 725 },
    { id: 'r7', label: 'F7', zone: 'right', kind: 'tower', x: 1300, y: 625 },
    { id: 'r8', label: 'F8', zone: 'right', kind: 'tower', x: 1310, y: 435 },
    { id: 'r9', label: 'F9', zone: 'right', kind: 'castle', x: 1300, y: 925 },
    { id: 'r10', label: 'F10', zone: 'right', kind: 'castle', x: 1290, y: 785 },
    { id: 'r11', label: 'F11', zone: 'right', kind: 'castle', x: 1300, y: 575 },
    { id: 'r12', label: 'F12', zone: 'right', kind: 'castle', x: 1150, y: 425 },
    { id: 'r13', label: 'F13', zone: 'right', kind: 'castle', x: 1220, y: 1005 },
    { id: 'r14', label: 'F14', zone: 'right', kind: 'tower', x: 1220, y: 855 },
    { id: 'r15', label: 'F15', zone: 'right', kind: 'tower', x: 1220, y: 705 },
    { id: 'r16', label: 'F16', zone: 'right', kind: 'tower', x: 1210, y: 605 },
    { id: 'r17', label: 'F17', zone: 'right', kind: 'tower', x: 1210, y: 475 },
    { id: 'r18', label: 'F18', zone: 'right', kind: 'tower', x: 1010, y: 415 },
    { id: 'r19', label: 'F19', zone: 'right', kind: 'tower', x: 1300, y: 1105 },
    { id: 'r20', label: 'F20', zone: 'right', kind: 'tower', x: 1160, y: 945 },
    { id: 'r21', label: 'F21', zone: 'right', kind: 'castle', x: 1160, y: 805 },
    { id: 'r22', label: 'F22', zone: 'right', kind: 'castle', x: 1160, y: 675 },
    { id: 'r23', label: 'F23', zone: 'right', kind: 'castle', x: 1160, y: 535 },
    { id: 'r24', label: 'F24', zone: 'right', kind: 'fort', x: 1110, y: 875 },
    { id: 'r25', label: 'F25', zone: 'right', kind: 'castle', x: 1110, y: 755 },
    { id: 'r26', label: 'F26', zone: 'right', kind: 'castle', x: 1090, y: 585 },
    { id: 'r27', label: 'F27', zone: 'right', kind: 'tower', x: 1010, y: 555 },
    { id: 'r28', label: 'F28', zone: 'right', kind: 'tower', x: 1080, y: 965 },
    { id: 'r29', label: 'F29', zone: 'right', kind: 'castle', x: 1050, y: 675 },
    { id: 'r30', label: 'F30', zone: 'right', kind: 'tower', x: 1050, y: 765 },
    { id: 'r31', label: 'F31', zone: 'right', kind: 'tower', x: 950, y: 665 },

    /* ============ 下方 I+数字（蓝色标签） ============ */
    { id: 'n1', label: 'I1', zone: 'south', kind: 'castle', x: 890, y: 1515 },
    { id: 'n2', label: 'I2', zone: 'south', kind: 'castle', x: 720, y: 1475 },
    { id: 'n3', label: 'I3', zone: 'south', kind: 'castle', x: 920, y: 1425 },
    { id: 'n4', label: 'I4', zone: 'south', kind: 'castle', x: 1070, y: 1445 },
    { id: 'n5', label: 'I5', zone: 'south', kind: 'tower', x: 630, y: 1385 },
    { id: 'n6', label: 'I6', zone: 'south', kind: 'tower', x: 830, y: 1375 },
    { id: 'n7', label: 'I7', zone: 'south', kind: 'tower', x: 980, y: 1375 },
    { id: 'n8', label: 'I8', zone: 'south', kind: 'tower', x: 1130, y: 1375 },
    { id: 'n9', label: 'I9', zone: 'south', kind: 'castle', x: 580, y: 1315 },
    { id: 'n10', label: 'I10', zone: 'south', kind: 'castle', x: 770, y: 1335 },
    { id: 'n11', label: 'I11', zone: 'south', kind: 'castle', x: 1010, y: 1315 },
    { id: 'n12', label: 'I12', zone: 'south', kind: 'castle', x: 1160, y: 1305 },
    { id: 'n13', label: 'I13', zone: 'south', kind: 'castle', x: 490, y: 1235 },
    { id: 'n14', label: 'I14', zone: 'south', kind: 'tower', x: 640, y: 1245 },
    { id: 'n15', label: 'I15', zone: 'south', kind: 'tower', x: 830, y: 1265 },
    { id: 'n16', label: 'I16', zone: 'south', kind: 'tower', x: 1000, y: 1265 },
    { id: 'n17', label: 'I17', zone: 'south', kind: 'tower', x: 1150, y: 1245 },
    { id: 'n18', label: 'I18', zone: 'south', kind: 'tower', x: 1370, y: 1325 },
    { id: 'n20', label: 'I20', zone: 'south', kind: 'tower', x: 580, y: 1175 },
    { id: 'n21', label: 'I21', zone: 'south', kind: 'castle', x: 740, y: 1185 },
    { id: 'n22', label: 'I22', zone: 'south', kind: 'castle', x: 920, y: 1215 },
    { id: 'n23', label: 'I23', zone: 'south', kind: 'castle', x: 1070, y: 1175 },
    { id: 'n24', label: 'I24', zone: 'south', kind: 'fort', x: 660, y: 1105 },
    { id: 'n25', label: 'I25', zone: 'south', kind: 'castle', x: 830, y: 1135 },
    { id: 'n26', label: 'I26', zone: 'south', kind: 'castle', x: 1000, y: 1135 },
    { id: 'n27', label: 'I27', zone: 'south', kind: 'tower', x: 1160, y: 1155 },
    { id: 'n28', label: 'I28', zone: 'south', kind: 'tower', x: 720, y: 1035 },
    { id: 'n29', label: 'I29', zone: 'south', kind: 'castle', x: 890, y: 1065 },
    { id: 'n30', label: 'I30', zone: 'south', kind: 'tower', x: 850, y: 1005 },
    { id: 'n31', label: 'I31', zone: 'south', kind: 'tower', x: 950, y: 1005 },

    /* ============ 中央据点（原图标注 [100]） ============ */
    { id: 'c100', label: '[100]', zone: 'center', kind: 'core', x: 890, y: 755 }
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
    v: 2,
    map: 'map.jpg',
    mapSize: 1824,
    points: POINTS,
    phases: PHASES,
    marks: {},
    title: '峡谷会战 · 部署提醒标注',
    notice: ''
  };
})();
