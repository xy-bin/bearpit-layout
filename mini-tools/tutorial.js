(() => {
 'use strict';
 const config=JSON.parse(document.getElementById('wjdr-tutorial-config').textContent);
 const visible=el=>!!el&&el.isConnected&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const first=selector=>[...document.querySelectorAll(selector)].find(visible);
 const step=(selector,title,text,closest)=>({selector,title,text,closest});
 const commonBattle=[
  step('#drop','导入战报截图','点击选择图片，也可以拖入截图或按 Ctrl+V 粘贴。准备好图片后，再点击开始识别。'),
  step('#recognize','识别后先核对','识别会把读到的数据填进下方表格。请核对标红项，缺少的数据可以手动补上。'),
  step('#count-0-0','填写兵数','分别填写双方各兵种的数量。切换输入方式后，也可以按总兵量和兵比填写。','label'),
  step('#tier-0-0','核对兵种等级','核对双方各兵种的等级。等级和属性加成都会影响推演结果。','label'),
  step('#bonus-0-0-0','填写属性加成','按战报核对攻击、防御等属性。双方的数据都需要填写，未识别的数值请手动补齐。','label'),
  step('#run-count','设置重复次数','每组兵比会按这里的次数重复模拟。次数越多，需要的计算时间也越长。','label')
 ];
 const tools={
  'exploration-arena':{accent:'#087f98',entry:'.header-tools',steps:()=>{
   const at=(tab,...args)=>({...step(...args),prepare:()=>window.ArenaUI?.setTab(tab)});
   const steps=[
    step('#currentGeneration','选择当前代数','支持一至十三代。先选账号当前代数，英雄选择和穿戴者搜索只列出该代及以前的英雄。','label'),
    at('heroes','#scanHeroesInForm','录入自己的英雄','可以上传或粘贴英雄列表截图，也可以在下方手动录入。截图识别后，逐项对照原图，再把核对项写入。'),
    at('heroes','#ownHeroSelect','选择要编辑的英雄','按实际账号选择英雄。这里录入培养信息，普通装备在装备库存中单独管理。','label'),
    at('heroes','.cultivation-main','核对等级和星级','英雄等级与技能等级是两个字段。“英雄一键满级”会填满等级、星级、技能及专武，普攻固定1级，蓝紫英雄无专武。培养未满时请按实际修改，再保存英雄。'),
    at('heroes','.skill-fields','核对技能与专武','技能默认取当前星级上限。满星金色英雄默认满专武，非满星默认0级；蓝色和紫色英雄显示无专武。实际较低时请修改。'),
    at('equipment','.inventory-actions','录入账号装备库存','可从背包截图追加或逐件添加。更新前可一键清空当前方案的装备库存，清空后可撤销。每件装备旁的“一键满级”填为红装突破+100、精炼20级；未满时按实际修改。'),
    at('equipment','#equipmentList','核对装备和归属','装备按盾、矛、弓分组，再按头、手、腰、鞋排序，同类按属性排序。核对品质、强化和精炼，穿戴者支持姓名搜索。锁定后会保留当前归属。'),
    step('#scanEnemy','录入敌方详情截图','准备敌方英雄详情页，尽量拍全头像和装备行。未识别或有误的字段会标出具体位置；点击提示可定位。一键勾选会跳过未通过校验的项目。'),
    at('enemy','#enemyEditor','确认敌方培养信息','逐个核对等级、星级、技能、专武及四件装备。英雄和每件装备都可分别一键满级，填入后仍需按实际核对并确认。未穿装备的部位选择未装备，确认五人后再计算。'),
    step('#enemyBoard','拖动头像摆放敌方站位','敌方位于棋盘对面。前排是1、2号位，后排是3、4、5号位。按游戏摆放头像；详情截图的展示顺序不等于上阵位置。'),
    step('#enemyBoard','点敌方英雄检查装备','点棋盘上的敌方英雄，会在敌方棋盘下方显示已录入的四件装备及专武等级。发现错误后，点修改此英雄进入编辑。'),
    step('#heroPool','缩小候选范围','取消勾选暂不参与计算的英雄，可以减少搜索量。被禁用英雄的普通装备仍可分配给同兵种英雄。'),
    step('#myBoard','摆放我方阵容和锁位','先摆满五名我方英雄。点头像选择位置，点锁固定站位；未锁定的位置会参与搜索。点选己方英雄也能查看穿戴。')
   ];
   if(Number(window.ArenaUI?.getState().settings.generation||13)>=3)steps.push(at('holger','.holger-grid','填写双方霍尔格','三代开始计入霍尔格。分别填写双方实际等级，只考虑角斗之星和勇冠全场两个技能。'));
   steps.push(
    step('#startCurrentEvaluation','计算当前阵容胜率','按当前页签的五名英雄、站位和装备复算，可选择30、50、100、200、500、1000或2000场。完成后显示胜负次数、胜率和参考区间，也可导出复算结果。'),
    step('#searchBudget','选择搜索深度','快速筛选较快，均衡搜索比较更多组合，深入搜索范围更大。三档最终都对前五套推荐各复算200场，并用相同种子复算计算前阵容后比较。单场战斗限时90秒，总搜索耗时另计。','label'),
    step('#searchEquipment','选择是否比较换装','勾选后同时比较库存装备的分配。装备只在同兵种、同部位之间调配，每件只分配一次，专武固定跟随本人。','label'),
    step('#startSearch','开始寻找更优阵容','我方需有五名已启用英雄，敌方五人都要确认录入。开始后，搜到更优方案会更新棋盘预览；请等独立验证完成后再比较。'),
    step('.progress-area','查看时间与进度','这里显示阶段、对局数和方案数，也会显示已运行时间及预计剩余时间。估时会随实际速度调整；停止后可查看阶段最佳方案。'),
    step('#resultContent,#resultEmpty','理解结果的适用范围','百分比表示当前输入在模拟验证种子中的获胜比例，尚未校准为实战胜率，也不保证全局最优。先核对双方输入，再对照游戏战报检查差异。'),
    step('#plansButton','保存与切换方案','方案库支持命名、复制、新建和切换，保存英雄、装备、双方站位及设置。游客按浏览器Cookie保存7天，登录用户按账号永久保存；独立HTML保存在本地。也可导出JSON备份、导入恢复。推荐英雄和装备需在游戏中手动调整。')
   );
   return steps;
  }},
  'capital-march':{accent:'#087dae',entry:'.masthead-inner',steps:()=>{
   if(first('#group-mode'))return [
    step('#add-group','添加分组','每组分别设置共同加成。组内的炉子共享工程站和联盟科技，其他组保持各自设置。'),
    step('.group-name','给分组起名','点击组名直接修改，例如一团、二团或车头名单。修改后自动保存在当前浏览器。'),
    step('.group-shared','配置组内共同加成','勾选远征工程站，选择快速行军Ⅰ的科技等级。其他共同加成只填写这里尚未包含的部分，避免重复计算。'),
    step('.add-furnace','按需添加炉子','每个组可以添加多个炉子。行末的删除按钮只删除对应炉子，删除组会同时移除组内炉子。'),
    step('.furnace-note','填写炉子备注','给炉子标注玩家名或用途，方便对照。备注与这个炉子的坐标和等级一起保存。'),
    step('.furnace-row [data-field="x"]','填写炉子坐标','输入游戏显示的X和Y坐标，范围为0到1198的整数。每个炉子计算到固定王城的行军时间。','.furnace-row'),
    step('.furnace-row [data-field="snowLevel"]','绑定雪豹技能等级','每个炉子分别选择雪豹技能等级；技能没有开启时选择未开启。加成会自动加入这个炉子的计算。','.furnace-cell'),
    step('.furnace-row [data-field="rock"]','绑定岩石岗哨等级','岗哨1到5级分别增加1%到5%的速度。没有岗哨时选择未拥有。','.furnace-cell'),
    step('.furnace-result','读取当前行军时间','修改坐标或加成后，这里立即更新到王城的用时。结果已计入特殊区域减速，不含集结准备时间。'),
    step('.mode-tabs','切换计算模式','单次计算可以核对车头到王城或车身上集结的路线。切换后可以重新播放该模式的教程。')];
   return [
    step('.route-picker','选择计算路线','默认计算车头到王城。勾选添加车身计算，才会展开车身坐标、速度加成和对应结果。'),
    step('#leader-coordinates','填写车头炉子坐标','填写游戏显示的X和Y坐标，王城固定为597、597。计算时会自动使用建筑中心点，不用自行换算。'),
    step('#leader-bonuses','核对四项速度加成','四个区域分别是远征工程站、岩石岗哨、快速行军Ⅰ和雪豹技能。等级选择放在对应区域内；未开启的选项不计入加成。'),
    step('#rider-independent','按需单独设置车身速度','默认车身沿用车头的加成。勾选后可按车身实际情况独立填写。','.settings-section'),
    step('#time-board','查看两段行军时间','到王城使用车头的速度，上集结使用车身的速度。两种路线都开启时还会显示两段合计，不含等待时间。'),
    step('.map-panel','查看特殊区域','路线图会标出王城减速区。计算会分段处理减速，雪豹按速度加成参与计算。'),
    step('#route-details','查看分段说明','展开后可以查看每段距离和用时，核对计算口径。实际以游戏出征界面为准。'),
    step('.mode-tabs','批量记录多个炉子','切换分组计算即可添加组与炉子，保存备注和独立等级。进入后可以重新播放分组教程。')];
  }},
  'expedition-arena':{accent:'#ef123b',entry:'.top-actions',steps:()=>{
   if(first('#roster-view'))return [
    step('#roster-view .roster-bar','录入可用英雄','可以粘贴英雄列表截图，也可以手动勾选实际拥有的英雄。只支持当前代数及以前，未招募英雄不可用。'),
    step('#roster-view .hero-entry','填写星级与专武基础','星级决定基础攻防和可达战斗技能等级，蓝紫英雄没有专武。专武基础属性始终计入，专武特效始终关闭。'),
    step('#roster-view .skills','核对战斗技能','默认取当前星级可达上限。想填较低等级时，取消“技能随星级”再修改；这里只考虑战斗技能。'),
    step('#pins','按需固定英雄','固定盾、矛、弓的某位英雄可缩小搜索量；固定选择也会限制镜像的候选范围。'),
    step('[data-tab="panel"]','回到面板核对','盾、矛、弓各需要至少一名可用英雄。回到面板与宠物，补齐原图数据和三个确认框。'),
    step('#save','导出当前方案','数据会保存在当前浏览器；换设备或浏览器前，用这里导出JSON。搜索断点也随JSON保存。')];
   if(first('#result-view'))return [
    step('#result-view .result-heading,#result-view .empty-state','查看当前找到的方案','完成研究后，这里列出推荐英雄、盾矛弓比例和对应兵数。结果是有限搜索所得，不保证全局最优。'),
    step('#result-view .result-match','比较推荐与镜像','镜像使用相同的背景面板、容量、兵级和宠物，但会更换英雄与兵比。'),
    step('#result-view .result-table','核对胜率对应的对手','胜率只针对列出的镜像配置。采样区间反映模型内随机抽样，不包含机制误差；未决局不计胜。'),
    step('#show-panels','核对最终属性','查看扣回原图效果后的背景，以及重新加上候选英雄和宠物后的最终面板。'),
    step('#save','保存结果与断点','导出JSON可保留本次配置与已完成结果。修改输入后需要重新研究。')];
   return [
    step('#generation','先选当前代数','只支持五代及以前英雄。先选择代数，再核对截图时的英雄和本次可用英雄库。','label'),
    step('[data-path="sides.0.total"]','填写实际容量','直接填本次出征容量，换将时保持不变。旁边是起始兵比；搜索限制盾30%–80%，矛兵和射手各不超过60%。','label'),
    step('[data-path="sides.0.tiers.0"]','核对兵级与火晶','三个兵种分别选择兵级和火晶。截图识别不会自动推断火晶等级。','label'),
    step('[data-upload="attrs"]','粘贴己方属性图','点击后按Ctrl+V，或选择图片文件。选择己方在截图左侧还是右侧，核对12项数值再应用，只写入己方。'),
    step('.attribute-table','核对12项属性','未识别项手动补齐。应用截图后，还需勾选下方的主页面确认框；容量不会被截图兵数覆盖。'),
    step('[data-upload="comparison"]','录入截图时的英雄','使用同一份战报的英雄比较页，识别己方英雄、星级与专武。原图配置用于还原，候选英雄另在英雄库中设置。'),
    step('[data-upload="special"]','核对宠物增益与收到的减益','粘贴特殊加成图，选择己方侧。原图对手施加的减益只用于还原己方，不需要录入敌方整套属性。'),
    step('[data-path="sides.0.source.specialConfirmed"]','剔除原图药物','原图如果有大药，展开上方的排除区核对。药物不进入本次战斗；补齐后勾选确认，未列效果按0处理。','label'),
    step('.toggle-pets','选择本次宠物','沿用核对后的原图宠物，或手动选择七只宠物。手动模式需同时勾选拥有和开启，等级必须满足天赋要求；镜像使用相同效果。'),
    step('[data-tab="roster"]','核对可用英雄','切到这里勾选实际拥有的英雄，填写星级与专武基础等级。当前代数之外、未招募的英雄不参与搜索。'),
    step('#depth','先用快速研究','建议先选快速研究和20%粗搜。想增加最终样本量，再用标准或深入研究；英雄和兵比会联合筛选。','label'),
    step('#check','先检查输入','属性、原图英雄和特殊加成的确认框都要勾选。通过后这里会显示英雄组合与粗兵比数量。'),
    step('#start','开始镜像研究','先粗搜，再细化到1%，并让镜像寻找反制。运行时可暂停，等当前候选结束后保存断点。'),
    step('#save','备份方案与断点','导出JSON后可在下次导入并继续。更改输入或计算版本后需要重新搜索。'),
    step('#guide','随时查阅完整教程','这里有截图准备顺序、计算口径和常见问题。也可以切换英雄库或结果页后，重新播放对应页面的教程。')];
  }},
  'earth':{accent:'#8b5037',entry:'header',steps:()=>[...commonBattle,
   step('#run','开始搜索兵比','数据确认后，点击这里计算整数兵比。下方会显示计算进度，也可以随时停止。'),
   step('.results h2','查看推荐结果','计算完成后，在这里查看推荐兵比和候选配比。当前模型适用于 T10/T11、无英雄和零火晶场景。')]},
  'battle':{accent:'#8b5037',entry:'header',steps:()=>[...commonBattle,
   step('#calculation-mode','选择推演方式','可以预测当前阵容，搜索整数兵比，或查看单次回合演示。选择后，计算按钮的名称也会变化。'),
   step('#run','开始推演','确认英雄、技能和双方输入后再计算。进度会显示在下方，停止按钮可以中断计算。'),
   step('.results h2','查看战损与回合','计算后查看双方战损；选择回合演示时，可以逐回合查看攻击目标和生效效果。实验模型的结果供参考。')]},
  'arsenal-planner':{accent:'#aa602d',entry:'.plan-meta',steps:()=>[
   step('.plan-meta','从空白分组开始','首次打开是五组分区，没有示例人员或队长。新建方案还可选每个建筑一组、完全自定义或自己的模板。'),
   step('#group-nav','选择大分组','五个大组为锅炉组、中转站组、一号试验场组、二号试验场组和皇家兵工厂组。同区的 6 座车间整体作为一个小组。五组模式共 15 个小组；按建筑模式为 11 座固定建筑和 4 个采集区各建立一个大组。'),
   step('.group-settings','安排大车头或大组长','填写当前大组的负责人，名字可从人员库提示中选择，也可以直接输入。'),
   step('.phase-switch','切换三个阶段','第一阶段3–15分钟开放维修厂、试验场、锅炉和中转站；第二阶段15–20分钟开放中心建筑及每角三座车间；第三阶段20分钟后每角六座车间全部开放。'),
   step('#map-viewport','点击建筑安排队长','点击地图建筑，在右侧选择所属小组，再从该小组的组员中选择小组长 / 队长。名字候选显示对应分组，组内建筑共用同一位队长。'),
   step('.arsenal-inspector','设置队长与阶段指令','小组长就是队长，只需选择一次。武器车间可以不安排人员，没有队长时只显示车间名称。三个阶段共用成员，分别填写任务。'),
   step('#roster-float','导入并分配人员','展开人员库，拖入 Excel，标准列名为名字 / 地心 / 参战情况。先选目标大组，再点相应小组的加入按钮；窗口可拖动和收起。'),
   step('#roster-overview','查看层级与拆队','大组下面列出小组及成员。点玩家名字可修改信息和拆分三队，点 × 将本小组分队退回人员库，其他分队保留。'),
   step('[data-action="allocate-remaining"]','只分配剩余人员','勾选大组或具体小组，保留已有安排，只分配参战人员的空闲分队，替补不参与。一键分组也只处理参战人员。准确地心降序，带 < 的玩家随后按 Excel 顺序。'),
   step('[data-action="add-team"]','建立自己的分组','可增加大小分组、移动小组到其他大组，也可让一个小组负责多个建筑。'),
   step('[data-action="template-save"]','保存分组模板','保存分组、各级负责人及阶段指令，也可包含自己的人员和拆队安排，新建时直接选择。'),
   step('[data-action="save"]','保存与备份','游客保存七天，普通账户永久保存，temp 按浏览器 Cookie 长期保存。这里可下载 JSON 或当前方案的可编辑网页。'),
   step('[data-action="export"]','导出完整安排','可选一张长图或四张独立图片，分别为分组总览和三个阶段地图。地图会带各大组的同色范围圈，打印版也会保留；还可导出表格和文字。')]},
  'canyon-planner':{accent:'#2c597e',entry:'.plan-meta',steps:()=>[
   step('.plan-meta','从空白方案开始','首次打开是六个空分组，人员和路线均为空。在这里填写方案名称和作战日期，新建时也可以选完全空白或自己的分组模板。'),
   step('#roster-float','展开参战人员窗口','点击右侧“参战人员”展开悬浮窗，拖入 Excel 或选择文件。标准列名必须是名字 / 地心 / 参战情况。拖动标题栏可以移动窗口，收起后也可拖动侧边标签。'),
   step('#pool-dropzone','选择新增或覆盖','新增按名字去重，同名使用新数据并保留分组；覆盖替换人员库并清空各队人员安排，保留队伍与路线，等待重新分配。'),
   step('.pool-list','核对信息并直接加入队伍','玩家信息可以直接编辑。选择需要分配的三队或单队，再点击加入红队、加入蓝队等目标按钮。分队功能可以分别安排三支队伍。三队分配完后从列表中消失；拆分玩家仍会列出未分配的分队。'),
   step('#roster-overview','核对分组总览','人员安排在三个阶段共用。这里显示名字、地心和参战情况，准确地心按从大到小排列，带 < 的标注保留。点玩家名字可修正信息，点 × 可将本组分队退回人员库。'),
   step('[data-action="auto-group"]','一键分组','准确地心先降序，带 < 的玩家随后按 Excel 顺序，未填写的排最后。按粉、蓝、绿、紫、红、黄循环分配，三队一起安排；替补也包含在内。'),
   step('[data-action="assign-remaining"]','只分配剩余人员','勾选目标队伍后，只安排未分组的玩家或分队，优先补充分队数量较少的组。已有分组保留，取消勾选的队伍不接收新的分队。'),
   step('#team-nav','选择要编辑的队伍','点击一个队伍后，在下方地图编辑它的路线。每队的三个阶段可以分别设置。'),
   step('.map-selector','选择出生方向','S 是左侧，F 是右侧，I 是下方。三个方向分别保存路线。'),
   step('.phase-switch','选择作战阶段','切到第一、第二或第三阶段安排路线。第二阶段开放大堡垒，第三阶段开放中央 100。'),
   step('#map-viewport','点击起点，悬停预览，点击终点','点击建筑选起点，悬停另一建筑显示紫色路线，再点击终点确认加入当前队伍的本阶段。已有路线会从末端接入。Esc 取消预览，撤销可恢复已确认的路线。'),
   step('[data-action="template-save"]','保存自己的分组模板','保存队伍与路线，也可以包含人员和分队安排。新建方案时选择模板，新方案的修改独立保存。'),
   step('[data-action="save"]','保存和备份','未登录保存七天，普通账户永久保存，temp 按浏览器 Cookie 长期保存。这里可下载 JSON 或当前方案的可编辑网页；全部方案 JSON 包含模板。'),
   step('[data-action="export"]','导出分组与三阶段地图','图片可选一张长图或四张独立图片。四张图片分别为分组总览及第一、第二、第三阶段地图；长图和打印版将它们连续排列。')]},
  'castle-planner':{accent:'#6e56cf',entry:'.top-actions',steps:()=>{
   if(first('.operators-heading'))return [
    step('.operator-title','安排控号手','这里是当前方案的控号手安排，记录会随方案一起保存。'),
    step('[data-action="add-operator"]','添加控号手','添加一位控号手后，填写名字，再选择代控账号或玩自己的号。'),
    step('.operator-table input,.operators-empty','填写账号与任务','每位控号手可记录多个代控账号，还可以填写其他任务。'),
    step('[data-action="operators-export"]','单独导出控号手表','这里单独导出控号手安排；排兵表的导出按钮用于车辆和人员安排。'),
    step('.view-switch','切回排兵页面','点击编辑编组继续安排车辆，或切到全表预览检查结果。')];
   if(first('.report-group'))return [
    step('.report-group','核对分组与指挥备注','先核对本组的联盟安排、落位说明和指挥备注。'),
    step('.report-car h4','核对每车人数','每辆车的标题会显示车头和车身人数，下面按人员逐行列出安排。'),
    step('.report-car tbody tr','核对英雄和兵比','检查每位人员的英雄顺序、兵比、宠物时间和备注。'),
    step('[data-action="export"]','导出作战安排','检查完成后导出排兵表。存在待补选项时，可以先修正，也可以选择标记为草稿导出。'),
    step('.view-switch','继续编辑','切回编辑编组修改安排；修改后的内容会自动保存。')];
   return [
    step('.plan-meta','创建并命名方案','给本期作战方案起个名字，也可以在这里新建方案。方案库用于打开以前的方案。'),
    step('.alliance-grid','填写联盟名字','填写 A 盟和 B 盟。第一组常驻 A 盟，后续分组按界面的跳盟规则安排。'),
    step('#quick-presets','先设置快捷预设','在这里管理首英雄、兵比、宠物时间和人员备注预设。下方各行直接选择，预设随方案保存。'),
    step('.group-notes','填写本组指挥备注','把本组的指挥安排写在这里，预览时也会显示。第一组固定保留一车，不能加车或删车。'),
    step('.roster .member-name','填写人员名字','逐行填写车头和车身名字。车辆标题旁的粘贴名单功能，也可以批量填入名字。'),
    step('.roster .hero-options','安排英雄','填写车头英雄；车身的首英雄按换队顺序排列。其他分组的车身至少需要两位首英雄。'),
    step('.hero-options select[data-hero]','快捷选择首英雄','原有的首英雄选择框会直接使用顶部预设。可以逐个选择，或选择整组预设一次套用。'),
    step('[data-cp-value="ratio"]','快捷更换兵比','点击兵比右侧下拉箭头，选择顶部管理的常用兵比。点击顶部兵比也可以进入批量套用。'),
    step('[data-action="bulk-notes"]','批量修改备注','可以按分组、车辆或已勾选人员修改备注，支持替换、追加和清空。修改后可以撤销。'),
    step('[data-cp-value="pet"]','选择宠物时间','这里直接使用顶部的时间预设，也可以选择自定义填写其他时间。'),
    step('[data-cp-value="note"]','选择人员备注','可以直接使用预设备注，选择无备注清空，或选择自定义填写本人的备注。'),
    step('.view-switch','预览后再导出','切到全表预览核对安排，再用右上角的导出按钮分享排兵表。'),
    step('[data-action="save"]','保存与备份','普通账户方案永久保存，游客保存七天；temp 按当前浏览器 Cookie 长期保存。这里还可以下载 JSON 存档作备份。')];
  }},
  'cat-paw':{accent:'#6e4c9e',entry:'.tools',mobileEntry:'.game-head',steps:()=>[
   step('#stageSelect','选择当前进度','先选择你的游戏进度，奖池与档位购买推荐会按对应进度显示。'),
   step('#choices','选择每次许愿次数','这里选择单次或连抽次数，许愿按钮会显示本次需要消耗的券数。'),
   step('#drawBtn','进行模拟许愿','点击后进行一次本地模拟，页面会更新奖励、许愿次数和资源。'),
   step('#specialBtn','查看真挚许愿','获得真挚许愿次数后，可以从这里使用；旁边会显示当前可用次数。'),
   step('#recommendations .plan-modes','比较补购方案','可以按当前进度继续补购，也可以查看从零氪起步的推荐。'),
   step('#plans > :first-child','阅读推荐档位','每个推荐档位会列出补购花费和预期奖励，便于比较不同方案。'),
   step('#saveJson','保存模拟进度','导出 JSON 存档可备份当前进度，旁边的导入按钮用于恢复存档。')]},
  'harvest-planner':{accent:'#176783',entry:'.mast-inner',steps:()=>[
   step('#remaining','填写剩余天数','按活动当前进度填写剩余天数，再核对当天可提交数量。','div.field'),
   step('#dishSelect','选择今日推荐菜','勾选今天的推荐菜，规划会据此安排今天的提交。'),
   step('#dropZone','导入背包截图','可以上传或粘贴背包截图，也支持多张截图合并识别。识别后先核对数量，再写入材料表。'),
   step('#materials > :first-child','核对食材库存','每种食材都可以手动修改。计算前请确认库存与背包中的数量一致。'),
   step('#calculate','计算做菜与捐赠方案','输入确认后开始计算，做菜提交和材料捐赠一起参与总分优化。每份捐赠材料计10分，积分不设上限。需要中断时可以点击停止。'),
   step('.results h2','查看每日安排','计算完成后查看做菜和捐赠的总分，以及每天提交的菜品、索要材料和建议捐赠量。总分相同时，会优先安排做菜。'),
   step('#donationSummary','查看做菜后的可捐材料','这里汇总整段方案中不再用于做菜的材料。这个数量是全期合计，请按下方每日安排捐赠。'),
   step('.donation-line','按每日数量捐赠','先按当天计划索要材料、做菜提交，再捐赠这里列出的材料。后续做菜需要的材料已经预留，请勿把每日结余一次捐完。'),
   step('#exportInput','备份当前输入','保存输入后可以留作备份；导入输入可以恢复之前填写的材料和设置。')]},
  'harvest-budget':{accent:'#176783',entry:'.hero-copy',row:true,align:'left',steps:()=>[
   step('#target','设置目标分数','先确认目标分数，再填写已经获得的分数。','label'),
   step('#estimate','选择食材换分方式','选择与你的活动安排相符的计算方式，并核对下方的来源设置。','label'),
   step('#freeGift','核对食材来源','把已经获得或计划获取的食材来源填完整，避免重复计入。','label'),
   step('#passChoices','设置通行证','按实际购买情况选择通行证，并核对解锁日期。'),
   step('#resourceTab','选择计算模式','可以按已选礼包计算所需资源，也可以切到资源预算模式，寻找费用更低的组合。'),
   step('.resource-inputs','填写资源预算','按当前可用数量填写钻石与加速，结果会随输入更新。'),
   step('#results > :first-child','查看计算结果','比较推荐组合、消耗和费用，再结合自己的活动进度选择。'),
   step('#export','保存当前输入','可以把本次输入保存成文件，之后再导入继续调整。')]},
  'ice-workshop':{accent:'#246d77',entry:'.hero',steps:()=>{
   if(first('#doneView'))return [
    step('#doneRounds','查看完成轮次','这里记录本单完成时使用的轮次。'),
    step('#doneCost','查看本单消耗','这里显示本单记录的消耗。'),
    step('#history','回看每轮反馈','历史记录保留本单的摆法与反馈，便于核对。'),
    step('#againBtn','开始下一单','准备好新的果酱配置后，可以从这里再开一单。')];
   if(first('#gameView'))return [
    step('#roundHint','按推荐顺序摆放','先把游戏中的果酱按当前推荐摆好，结算后再填写反馈。'),
    step('#slots > :first-child','标记正确的果酱','按游戏结算结果标记正确位置，未标记的位置提交时会按炸开处理。'),
    step('#submitBtn','提交本轮反馈','核对标记后提交，工具会结合剩余候选给出下一轮摆法。'),
    step('#undoBtn','修正上一轮反馈','上一轮标错时可以撤销，再重新填写反馈。'),
    step('#history','查看推演记录','这里按轮次记录摆放与反馈，通关后也可以回看。')];
   return [
    step('#colorGrid','选择果酱颜色和数量','按游戏中的果酱填写颜色与数量，支持重复颜色，总格数为一到六格。'),
    step('#selectedCount','核对总数量','确认选中的果酱总数与游戏当前这一单一致。'),
    step('#systemModeBtn','选择首轮方式','可以采用系统推荐的第一轮摆法，也可以选择自己先摆一轮。'),
    step('#customModeBtn','使用自定义首轮','选择自己先摆后，在出现的顺序区域调整首轮摆法。'),
    step('#startBtn','开始逐轮推演','开始后按推荐摆放，再反馈正确或炸开。进入推演界面后，可以再次播放教程查看反馈操作。')];
  }},
  'wish-house':{accent:'#92631e',entry:'.topbar',steps:()=>{
   if(first('#setupModal.show'))return [
    step('#legacyTicketInput','填写往期剩余券','把往期活动留下的许愿券填在这里，本期免费券会另外计入。'),
    step('#firstWishSelect','设置首轮心愿','选择第一轮的心愿奖励，开始后可在主界面查看当前心愿和倍率。'),
    step('#setupTotalPreview','核对起始券数','这里显示合计券数，由本期免费券加上往期剩余券。'),
    step('#startSimBtn','进入许愿模拟','确认后开始模拟。进入主界面后，再次播放教程可以查看许愿、刷新与结算操作。')];
   return [
    step('#stats','查看本次进度','这里记录剩余券、累计花费和当前轮次。'),
    step('#packList > :first-child','配置模拟礼包','按你的模拟计划选择礼包，资源和累计花费会同步更新。'),
    step('#orbs > :first-child','点击许愿','选择一个许愿位置进行模拟。当前倍率和下一次消耗会在附近显示。'),
    step('#peekBtn','查看未开奖励','可以查看当前轮尚未开出的奖励，配合剩余券判断是否继续。'),
    step('#refreshBtn','刷新本轮卡池','准备进入新一轮时使用刷新按钮，先核对旁边显示的刷新消耗。'),
    step('#settleBtn','结束并查看结算','结束模拟后查看本次获得的奖励，也可以从结算界面继续模拟。')];
  }},
  'valorant-sensitivity':{accent:'#a54635',entry:'.header-actions',steps:()=>{
   if(first('#page-calibrate'))return [
    step('#calMode','选择输入方式','先选择鼠标输入方式，无法使用原始输入时可以切换兼容模式。','label'),
    step('#calDistance','填写校准距离','准备好尺子，按实际移动的距离填写厘米数。','label'),
    step('#calStart','按提示完成校准','点击后按界面提示移动鼠标，依次完成三次距离校准。'),
    step('#calFeedback','核对校准反馈','查看校准反馈，确认通过后再进入测评。'),
    step('#calToTest','进入正式测评','通过校准后，从这里进入内嵌测评。')];
   if(first('#page-test'))return [
    step('#overlayTitle','阅读本节说明','每节开始前先看测评说明，确认这一节需要完成的动作。'),
    step('#arenaAction','开始当前小节','准备好后进入测评；测试需要电脑和实体鼠标。'),
    step('#hudTimer','留意时间与成绩','测评期间关注剩余时间和当前成绩，按当前小节要求操作。'),
    step('#sessionProgress','查看整体进度','这里显示本轮测评完成进度，按提示完成后续小节。'),
    step('#viewResultBtn','查看本轮数据','完成本轮后，可以在这里查看数据与推荐方案。')];
   if(first('#page-result'))return [
    step('#resultSens,#resultEmpty','查看推荐灵敏度','完成配置、距离校准和对照测评后，这里会显示本次推荐结果。'),
    step('#copySens','复制到游戏使用','使用推荐灵敏度时，也要保持结果中显示的鼠标 DPI。'),
    step('#refineBtn','精细复测','想继续比较时，可以围绕当前推荐值进行精细复测。'),
    step('#exportSummary,#historyList','保存本次结果','可以下载方案或回看历史测评记录，便于之后比较。')];
   return [
    step('#pDpi','填写鼠标 DPI','填写鼠标当前实际使用的 DPI，后续校准和测评都使用同一档。','label'),
    step('#pSens','填写当前游戏灵敏度','知道当前灵敏度就填写；不确定时可以使用页面提供的未知选项。','label'),
    step('#styleChoices','选择操作习惯','按自己的实际习惯选择手臂、手腕或混合移动方式。'),
    step('#lengthChoices','选择测评长度','先选适合自己的测评长度，再按页面流程完成鼠标校准。'),
    step('#profileForm button[type="submit"]','保存配置后校准','确认配置后进入距离校准，再完成内嵌测评。'),
    step('#saveStatus','保存与备份','配置和测评进度会自动保存，也可以在页面下方导出备份。')];
  }},
  'joey-battle':{accent:'#4263aa',entry:'.wrap',row:true,prepend:true,steps:()=>[
   step('#difficultyGroup','选择乔伊难度','先选择难度，不同场景使用不同的敌方血量设置。'),
   step('#surpriseGroup','设置矛兵奇袭','选择奇袭发生的回合，比较不同锁敌顺序带来的变化。'),
   step('#stepBtn','单步查看过程','每点击一次推进一步，可以仔细查看这一回合的攻击与结算。'),
   step('#playBtn','自动播放演示','也可以自动播放，并使用旁边的速度选项调整播放速度。'),
   step('#enemy-shield','观察目标与血量','演示时注意攻击目标和各兵种剩余血量，查看三回合内的变化。'),
   step('#log','回看战斗日志','日志按顺序记录攻击过程，可以配合下方的模型解释核对。')]},
  'twin-star':{accent:'#235e76',entry:'header',steps:()=>[
   step('#pack6','配置礼包与卡片','先设置礼包和通行证。页面会计算花费、普通卡与精准卡数量。','tr'),
   step('#newGame','按配置建立本局','准备好后使用当前配置新建游戏，地图和资源会按这次配置开始。'),
   step('#currentPosition','查看当前位置','这里显示当前所处的格子，地图会标出事件位置。用卡后可以查看落点变化。','.stat'),
   step('#normalOnce','使用普通卡','可以单次抽取，也可以连抽或自动用完普通卡。'),
   step('#preciseButtons','选择精准步数','使用精准卡时选择点数；也可以设置策略后自动使用全部卡。'),
   step('#mcRuns','设置批量模拟次数','批量模拟用于比较平均奖励与冒险币成本。次数越多，计算时间越长。','label'),
   step('#runMonteCarlo','开始批量比较','选择策略和随机种子后开始，结果会显示在下方。这里的结果是模拟估计。')]
  }
 };
 const tool=tools[config.id];if(!tool)return;
 document.body.dataset.wjdrTutorialTool=config.id;
 let active=false,index=0,steps=[],target=null,root,card,skip,next,previous,highlight,masks;
 let token=0,raf=0,observer,resizeObserver,oldFocus=null,moving=false,hostReady=false;
 const launcher=document.createElement('button');launcher.id='wjdr-tutorial-launch';launcher.type='button';
 launcher.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.6"/><path d="m10 7 7 5-7 5Z" fill="currentColor"/></svg><span>播放教程</span>';
 launcher.setAttribute('aria-label','播放'+config.name+'操作教程');
 const slot=document.createElement('div');slot.className='wjdr-tour-slot';slot.style.setProperty('--wjdr-tour-accent',tool.accent);slot.append(launcher);
 function attachEntry(){
  if(active)return;
  let parent,row=tool.row,prepend=tool.prepend,after=null;
  if(config.id==='wish-house'&&first('#setupModal.show'))parent=first('#setupModal .modal-h,#setupModal .modal-b');
  else if(config.id==='cat-paw'&&matchMedia('(max-width:980px)').matches){after=first('.game-head');parent=after?.parentElement;row=true;}
  else parent=first(tool.entry);
  if(!parent)return;
  const anchor=after?.nextSibling;
  slot.dataset.row=String(!!row);slot.dataset.align=tool.align||'right';
  if(slot.parentElement!==parent){
   if(after)parent.insertBefore(slot,anchor);else if(prepend)parent.prepend(slot);else parent.append(slot);
   if(!row)parent.classList.add('wjdr-tour-toolbar');
  }
 }
 function resolve(s){const el=first(s.selector);return s.closest?el?.closest(s.closest)||el:el;}
 function element(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;}
 function notifyHost(value){if(window.parent!==window)window.parent.postMessage({type:'wjdr-tool-tutorial',active:value,tool:config.id},location.origin);}
 function build(){
  root=element('div','');root.id='wjdr-tour-root';root.hidden=true;root.style.setProperty('--wjdr-tour-accent',tool.accent);
  if(root.showPopover)root.setAttribute('popover','manual');
  masks=Array.from({length:4},()=>element('div','wjdr-tour-mask'));highlight=element('div','wjdr-tour-highlight');highlight.setAttribute('aria-hidden','true');
  card=element('section','wjdr-tour-card');card.setAttribute('role','dialog');card.setAttribute('aria-label','工具操作教程');
  const count=element('span','wjdr-tour-count'),title=element('h2','wjdr-tour-title'),text=element('p','wjdr-tour-text');title.id='wjdr-tour-title';text.id='wjdr-tour-text';
  card.setAttribute('aria-labelledby',title.id);card.setAttribute('aria-describedby',text.id);
  const progress=element('div','wjdr-tour-progress');progress.append(document.createElement('span'));
  const actions=element('div','wjdr-tour-actions');previous=element('button','wjdr-tour-prev','上一步');next=element('button','wjdr-tour-next','下一步');previous.type=next.type='button';actions.append(previous,next);card.append(count,title,text,progress,actions);
  skip=element('button','wjdr-tour-skip','跳过教程');skip.type='button';
  next.onclick=()=>show(index+1);previous.onclick=()=>show(index-1);skip.onclick=finish;
  root.append(...masks,highlight,card,skip);root.addEventListener('click',event=>event.stopPropagation());document.body.append(root);
 }
 function box(el,x,y,width,height){Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.max(0,width)+'px',height:Math.max(0,height)+'px'});}
 function cover(){const w=innerWidth,h=innerHeight;box(masks[0],0,0,w,h);for(let i=1;i<4;i++)box(masks[i],0,0,0,0);}
 function viewport(){return{w:document.documentElement.clientWidth,h:innerHeight};}
 function place(){
  if(!active||moving||!target)return;
  const s=steps[index],current=resolve(s);if(!current){show(index+1);return;}target=current;
  const r=target.getBoundingClientRect(),{w,h}=viewport(),pad=6;
  const left=Math.max(2,r.left-pad),top=Math.max(2,r.top-pad),right=Math.min(w-2,r.right+pad),bottom=Math.min(h-2,r.bottom+pad);
  const x=Math.min(w,left),y=Math.min(h,top),width=Math.max(0,right-x),height=Math.max(0,bottom-y);
  box(highlight,x,y,width,height);box(masks[0],0,0,w,y);box(masks[1],0,y,x,height);box(masks[2],right,y,w-right,height);box(masks[3],0,bottom,w,h-bottom);
  card.style.width=Math.min(340,w-24)+'px';const cw=card.offsetWidth,ch=card.offsetHeight,gap=16;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let cx,cy;
  if(r.right+gap+cw<=w-12){cx=r.right+gap;cy=clamp(r.top,64,h-ch-12);}
  else if(r.left-gap-cw>=12){cx=r.left-gap-cw;cy=clamp(r.top,64,h-ch-12);}
  else if(r.bottom+gap+ch<=h-12){cx=clamp(r.left,12,w-cw-12);cy=r.bottom+gap;}
  else if(r.top-gap-ch>=64){cx=clamp(r.left,12,w-cw-12);cy=r.top-gap-ch;}
  else{cx=clamp(r.left,12,w-cw-12);cy=h-ch-12;}
  card.style.left=cx+'px';card.style.top=Math.max(60,cy)+'px';
 }
 function schedulePlace(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;place();});}
 async function settle(version){
  let old=null,stable=0;const started=performance.now();
  while(active&&token===version&&performance.now()-started<900){
   await new Promise(requestAnimationFrame);const r=target?.getBoundingClientRect();if(!r)return;
   const value=[r.top,r.left,r.width,r.height];stable=old&&value.every((n,i)=>Math.abs(n-old[i])<.5)?stable+1:0;old=value;if(stable>=4)return;
  }
 }
 async function show(value){
  if(!active)return;if(value<0)return;if(value>=steps.length){finish();return;}
  index=value;const version=++token;moving=true;root.dataset.moving='true';cover();previous.disabled=next.disabled=true;
  await steps[index].prepare?.();if(!active||token!==version)return;
  target=resolve(steps[index]);if(!visible(target)){show(index+1);return;}
  card.querySelector('.wjdr-tour-count').textContent=`${config.name} · ${index+1} / ${steps.length}`;
  card.querySelector('h2').textContent=steps[index].title;card.querySelector('p').textContent=steps[index].text;
  card.querySelector('.wjdr-tour-progress span').style.width=((index+1)/steps.length*100)+'%';next.textContent=index===steps.length-1?'完成教程':'下一步';
  target.scrollIntoView({block:'center',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});await settle(version);
  if(!active||token!==version)return;
  // On narrow screens leave room for both the highlighted control and its card.
  const r=target.getBoundingClientRect(),{w,h}=viewport(),cw=Math.min(340,w-24),ch=card.offsetHeight;
  if(r.left<cw+28&&w-r.right<cw+28&&r.top<ch+80&&h-r.bottom<ch+28&&r.height+ch+110<h){
   window.scrollBy({top:r.top-76,behavior:'instant'});await settle(version);
  }
  if(!active||token!==version)return;moving=false;root.dataset.moving='false';previous.disabled=index===0;next.disabled=false;
  resizeObserver?.disconnect();if(resizeObserver)resizeObserver.observe(target);place();next.focus({preventScroll:true});
 }
 function finish(){
  if(!active)return;active=false;token++;moving=false;resizeObserver?.disconnect();
  if(root.hidePopover&&root.matches(':popover-open'))root.hidePopover();root.hidden=true;target=null;hostReady=false;skip.hidden=false;
  notifyHost(false);attachEntry();(oldFocus?.isConnected?oldFocus:launcher).focus({preventScroll:true});
 }
 function start(event){
  event?.stopPropagation();if(active)return;
  steps=tool.steps().filter(s=>s.prepare||visible(resolve(s)));if(!steps.length)return;
  if(!root)build();oldFocus=document.activeElement;active=true;root.hidden=false;root.dataset.moving='true';cover();
  if(root.showPopover)root.showPopover();notifyHost(true);show(0);
 }
 function allowed(el){return root?.contains(el)||(!moving&&target?.contains(el));}
 function guard(event){if(active&&!allowed(event.target)){if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();}}
 function keyboard(event){
  if(!active)return;
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();finish();return;}
  if(event.key==='Tab'){
   const selectors='button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]';
   const nodes=[...root.querySelectorAll(selectors),...(target?[...target.querySelectorAll(selectors),...(target.matches(selectors)?[target]:[])]:[])].filter(visible);
   if(nodes.length){event.preventDefault();event.stopImmediatePropagation();let i=nodes.indexOf(document.activeElement);i=(i+(event.shiftKey?-1:1)+nodes.length)%nodes.length;nodes[i].focus({preventScroll:true});}return;
  }
  guard(event);
 }
 for(const type of ['pointerdown','pointerup','click','dblclick','contextmenu'])window.addEventListener(type,guard,true);
 window.addEventListener('keydown',keyboard,true);window.addEventListener('keyup',guard,true);
 window.addEventListener('wheel',guard,{capture:true,passive:false});window.addEventListener('touchmove',guard,{capture:true,passive:false});
 window.addEventListener('focusin',event=>{if(active&&!allowed(event.target))next.focus({preventScroll:true});},true);
 window.addEventListener('resize',()=>{if(active)schedulePlace();else attachEntry();});window.addEventListener('scroll',schedulePlace,true);
 window.addEventListener('pagehide',finish);
 window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==location.origin)return;
  if(event.data?.type==='wjdr-tutorial-host-ready'&&active){hostReady=true;skip.hidden=true;schedulePlace();}
  if(event.data?.type==='wjdr-tutorial-stop')finish();
 });
 launcher.addEventListener('click',start);
 function init(){
  attachEntry();if(window.ResizeObserver)resizeObserver=new ResizeObserver(schedulePlace);
  let entryTimer;
  observer=new MutationObserver(records=>{
   if(records.every(r=>root?.contains(r.target)||slot.contains(r.target)))return;
   if(active){
    // A real tool dialog opened by the user takes over normally, without
    // leaving an inaccessible native modal under the tutorial layer.
    if(first('dialog[open]')){finish();return;}schedulePlace();
   }else{clearTimeout(entryTimer);entryTimer=setTimeout(attachEntry,80);}
  });observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
