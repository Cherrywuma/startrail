// 一行一条战役，按既有 story() 的年级和学科顺序。每幕为目标、情境、正确决策、干扰项。
const atlas={
 '2azh':[
 '探护集|找长出后腿的幼体/小蝌蚪/小青蛙|护送受热后升空的水/水汽/冰雹|带回靠风旅行的种子/蒲公英/苍耳',
 '集救守|木字旁的树牌/杨/扬|救出会在高空飞翔的伙伴/雄鹰/熊猫|守住秋天的农事/收稻谷/播春种',
 '机关护|曹冲称象先在船舷做什么/画水线/扔石头|玲玲用什么盖住画上的污点/小花狗/小花猫|护送表达思念的家书/我想念外婆/我弄丢了纸',
 '旗探宝|登楼看得远要怎么走/更上一层楼/原地不动|日月潭北边像什么/太阳/月牙|把葡萄干送去哪儿制作/阴房/水底',
 '救守机|带井底青蛙看完整天空/跳出井口/沉到井底|寒号鸟应在何时筑巢/天暖时/冻僵后|要救葫芦先处理哪里/叶上的蚜虫/摘光绿叶',
 '守护旗|大禹治水选哪条计策/疏导河道/只堵不疏|朱德用扁担和战士们一起做什么/挑粮/钓鱼|泼水节水花传递的是/祝福/责怪',
 '探机救|千山鸟飞绝，山间能看到什么/没有飞鸟/群鸟齐飞|雾把海岸藏起来，能见度怎样/降低/提高|雪孩子化成水是因为/受热/受冷',
 '宝旗护|小獾有了信心源于/称赞/嘲笑|松鼠用什么沿溪流传信/纸船/风筝|朋友闹别扭，想和好可怎么说/我们和好吧/再也不理你',
 '集探旗|桃花潭水深千尺的下一句/不及汪伦送我情/疑是银河落九天|遥知不是雪的线索/为有暗香来/千山鸟飞绝|欲穷千里目接哪一句/更上一层楼/黄河入海流'
 ],
 '2aen':[
 '救探护|Find my mother./妈妈/哥哥|This is my father. 接下去用/He/She|介绍妹妹/This is my sister./This is my brother.',
 '护集救|Find the dog./小狗/小猫|带回白色的兔子/white rabbit/black rabbit|说我有一只仓鼠/I have a hamster./I am a hamster.',
 '探救集|Find the bear./熊/鹿|找长鼻子的大象/a long nose/a short nose|它有四条腿/It has four legs./It have four legs.',
 '集护宝|装一车南瓜/pumpkins/apples|指近处一筐苹果/These are apples./This is apples.|秋天的密码/autumn/spring',
 '宝集护|取果汁/juice/rice|给客人一些牛奶/some milk/a milk|礼貌要杯水/Water, please./Go away!',
 '旗探救|Go to the playground./操场/食堂|读书要去哪里/library/playground|我们喜欢读书/We like reading./We likes reading.',
 '机守集|找窗户/window/door|Open the door./开门/关门|擦桌子的指令/Clean the desk, please./Sit down, please.',
 '救护探|找到医生/doctor/farmer|She is a teacher./护送女教师/护送男教师|询问职业/What does he do?/How old is he?'
 ],
 '2amath':[
 '集机守|每队4人，3队派几人/12/7|5排每排6盏灯/30/11|6面旗各需2根绳/12根/8根',
 '护宝集|12袋分给3队，每队/4袋/9袋|20块糖每5块一包/4包/5包|6盒共有24枚，每盒/4枚/6枚',
 '机探旗|7轮各8齿共几齿/56/54|面向北，向右转/东/西|63面旗每9面一组/7组/8组',
 '探机宝|4个百和6个一的暗号/406/460|703的十位上是/0/3|开数值大的仓库/509/490',
 '宝护守|2元5角换成角/25角/205角|运来46件，用了18件/余28件/余38件|付50元买36元物资/找14元/找24元',
 '救集护|17人每船5人，能坐满/3船/4船|每盒6枚，可能剩/5枚/6枚|19人每船限6人，全运走要/4船/3船'
 ],
 '5azh':[
 '集探护|桂花雨以桂花寄情用什么手法/借物抒情/列数字|挑选符合花生精神的军粮官/朴实有用/只讲体面|让珍珠鸟安心靠近/爱护换来信赖/强行关住',
 '守旗救|守住狭窄子口的优势/易守难攻/四通八达|蔺相如退让是为了/顾全大局/害怕廉颇|哈尔威船长先安排谁撤离/乘客/自己',
 '救宝护|海力布因何得到宝石/救白蛇/救乡亲|谁帮助牛郎结识织女/老牛/哥嫂|选择重逢的节日/七夕/中秋',
 '旗守探|示儿中但悲不见九州同所盼/国家统一/功成名就|先写圆明园昔日辉煌的用意/形成强烈对比/交代修建顺序|梅兰芳蓄须是为了/拒演明志/改变戏装',
 '探机宝|比太阳和地球的大小用什么方法/作比较/画图表|哪些变化和太阳有关/云雨雪的形成/太阳绕地球转|查金字塔内部构造优先看/剖面图/游人照片',
 '护宝救|父亲摇船送考，小船象征/深沉父爱/追逐财富|四个立刻写母亲工作/争分夺秒/从容悠闲|刘洋给孩子的期望/心怀梦想/逃避困难',
 '探集守|竹喧归浣女，莲动下渔舟用什么衬托幽静/以动衬静/夸张|白鹭的文眼/精巧的诗/孤独的歌|瑞雪能为田地做什么/保温滋润/带走水分',
 '宝探机|知之为知之强调/实事求是/不懂装懂|忆读书提倡怎样选书/读好书/只看封面|读一段抓住中心先找/关键语句/标点数量',
 '旗集机|明月松间照的下句/清泉石上流/天气晚来秋|枫桥夜泊中听到的是/乌啼和钟声/月落和江枫|谁言寸草心的下句/报得三春晖/意恐迟迟归'
 ],
 '5aen':[
 '机护探|每天七点起床/I get up at seven./I gets up at seven.|She ___ to school every day./goes/go|询问他的作息/When does he get up?/When do he get up?',
 '救探护|I am thirsty. 送什么/Water/A blanket|He is tired. 让他/Take a rest./Run faster.|询问感受/How do you feel?/How do you feels?',
 '集旗机|美术社要的活动/painting/swimming|I like ___ pictures./drawing/draws|Does she like music?/Yes, she does./Yes, she likes.',
 '护守救|Stop at the red light./停下/快跑|危险水域标志/You should not swim./You should swim.|提醒小心/Be careful!/Hurry up!',
 '探宝旗|去野餐/go for a picnic/go to bed|每一次都去用什么词/always/never|He often ___ football./plays/play',
 '旗救守|next to the gate/紧挨大门/远离大门|向邻居求助/Could you help me?/Go away!|邀请朋友/Would you like to come?/Where did you go?',
 '宝机集|找到鞋子/shoes/shorts|How much ___ the bag?/is/are|How much ___ these shoes?/are/is',
 '护旗宝|选端午活动/dragon boat races/making snowmen|春节用月份短语/ in January or February/ on January or February|发出邀请/Would you like to join us?/Do you joining us?'
 ],
 '5amath':[
 '机旗探|向东平移5格，方向/不变/掉头|对称点到对称轴的距离/相等/相差一格|从北顺时针转90度/东/西',
 '集守探|一格5吨，三格半/17.5吨/15.5吨|两队同时比较三个港口用/复式条形统计图/单列名单|三天运8、11、17包，平均/12包/13包',
 '守机宝|三角帆底8米高5米，面积/20平方米/40平方米|梯田两底4与8米，高5米/30平方米/60平方米|平行四边形底6米，垂直高4米/24平方米/12平方米',
 '宝集救|每包1.25元买8包/10元/1元|7升油每桶0.8升，最多装满/8桶/9桶|7吨每船0.8吨，全运走最少/9船/8船',
 '探集机|袋中只有蓝石，取红石/不可能/可能|同样的球红6蓝2，摸一次/红色更可能/一定是红色|红蓝等可能的配比/各四颗/红五蓝三',
 '集机旗|24块矿每组6块能否分完/能/不能|选唯一的偶质数/2/4|信灯每6秒和8秒亮，下次同亮/24秒/48秒',
 '护宝机|每节桥需3根竹，x节另加2根/3x＋2/5x|仓中20袋每天用2袋，3天后/14袋/16袋|长x宽4的长方形周长/2x＋8/x＋4',
 '探救守|从上看占地5格，最底层/5个/至少10个|正面同一列前后高2和3，看到/3层/5层|底面两排各3格，前视高2、2、1，最多/10个/8个'
 ]
}
export const names={探:'侦察',救:'救援',护:'护送',旗:'夺旗',集:'搜集',宝:'夺宝',机:'机关',守:'守城'}
export function orders(grade,sub,u){
 const line=atlas[grade+sub]?.[u-1]
 if(!line)return []
 const [ids,...steps]=line.split('|')
 return steps.map((s,i)=>{
  const [ask,yes,no]=s.split('/').map(x=>x.trim())
  return {kind:ids[i],ask,yes,no}
 })
}
