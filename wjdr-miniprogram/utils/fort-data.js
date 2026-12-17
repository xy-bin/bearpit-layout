/* 堡垒内置名单数据（只读展示用）
 * 数据源：网站 fortress/default-data.js（「更新最新数据」时改那边），此文件为小程序内置快照。
 * 与网站导出图默认配置一致：显示列 al/fort/time/who，无排除项。 */
module.exports = {
  alliances: ['VOE', 'TOT', 'VCR'],
  notice: '19点开始发奖励 注意通知换盟领取',
  rows: [
    { al: 'VOE', fort: '3 号要塞', time: '10:00', who: '' },
    { al: 'TOT', fort: '4 号堡垒', time: '10:05', who: '' },
    { al: 'VOE', fort: '4 号要塞', time: '12:00', who: '' },
    { al: 'TOT', fort: '2 号堡垒', time: '12:05', who: '' },
    { al: 'VCR', fort: '7 号堡垒', time: '12:10', who: '' },
    { al: 'VOE', fort: '12 号堡垒', time: '15:00', who: '' },
    { al: 'VOE', fort: '5 号堡垒', time: '15:00', who: '' },
    { al: 'VOE', fort: '6 号堡垒', time: '15:00', who: '' },
    { al: 'TOT', fort: '3 号堡垒', time: '15:15', who: '' }
  ],
  exp: { title: '堡垒要塞具体时间人员', sub: '无尽冬日 · 堡垒开启时间表', foot: '永誓盟 · 工具站' },
  exportCols: ['al', 'fort', 'time', 'who'],
  meta: { updated: '2026-11-06 01:35' }
};
