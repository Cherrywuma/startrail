// Original, contextual operations keyed to the existing textbook units.
// A trail is not a replacement for the complete textbook question bank.
const seq=(title,goal,items,why)=>({title,goal,kind:'sequence',items,why})
const pick=(title,goal,items,good,why)=>({title,goal,kind:'collect',items,good,why})
const pair=(title,goal,pairs,why)=>({title,goal,kind:'pair',pairs,why})
const Z={
'2a':[
 ['池塘寻迹','🐸',[
  seq('跟着蝌蚪长大','把观察到的生命阶段按先后摆进水池。',['小蝌蚪','长出两条后腿','长出两条前腿','尾巴变短','小青蛙'],'蝌蚪在成长中先长后腿，再长前腿，最后尾巴消失。'),
  seq('水滴旅行','帮小水滴完成一次自然循环。',['太阳晒热水面','水变成水汽','遇冷成为云','下雨回到地面'],'水在自然界可以发生形态变化。'),
  pair('植物邮局','把旅行方式送到相应的种子驿站。',[['蒲公英','借助风'],['苍耳','挂在动物皮毛上'],['豌豆','豆荚裂开弹出']],'理解自然现象与课文中的观察顺序。')]],
 ['森林识字园','🌳',[
  pair('树木挂牌','根据树木特点挂牌。',[['杨树','高'],['榕树','壮'],['梧桐','叶子像手掌']],'抓住事物特征来识字、认识树木。'),
  pick('保护动物','布置森林动物展示区，只收集动物图牌。',['🐼 熊猫','🌲 松柏','🦅 雄鹰','🐅 老虎','🌾 稻谷'],[0,2,3],'动物和植物是不同类别。'),
  seq('四季农庄','按四季顺序规划农庄的工作。',['春天播种','夏天田间管理','秋天收获','冬天休整'],'按季节变化理解农事活动。')]],
 ['童年工坊','🎨',[
  seq('整理小画展','把看见的事情按起因、经过、结果排好。',['画了一幅画','不小心弄脏画','想办法把污渍变成图案','画变得更有趣'],'遇到困难先动脑筋，再想办法解决。'),
  pick('外婆的礼物','找出表达关爱而不只是物品的行动。',['🎁 送礼物','💬 耐心倾听','😠 嘲笑他人','🤝 主动帮助'],[0,1,3],'关爱既可以通过物品表达，也可以通过行动表达。'),
  pair('彩虹照相馆','把景物放到合适的位置。',[['彩虹','雨后天空'],['水壶','浇花'],['秋千','院子里']],'在情境里理解词语，与生活联系。')]],
 ['山河观景台','🏞️',[
  pair('旅行导览','把景点介绍牌放到正确的站点。',[['黄山','奇石'],['日月潭','湖水'],['葡萄沟','葡萄']],'根据课文最鲜明的景物特征识别地点。'),
  seq('登楼看远方','按观察位置从低到高安排游览。',['楼脚','一层','更上一层楼','远处山河'],'站得更高，视野更开阔。'),
  pick('写风景手账','选出可以直接描写景物的词语。',['美丽','巨石','诚实','瀑布','风光'],[0,1,3,4],'写景时抓住地点、景物和特点。')]],
 ['寓言小剧场','🐦',[
  seq('带青蛙看天空','按探索过程摆出故事片段。',['青蛙坐在井里','小鸟说天空很大','青蛙不相信','跳出去亲自看看'],'见识不能局限在眼前，要亲自观察。'),
  pair('解决小麻烦','把角色的困难和更好的办法配在一起。',[['口渴','找水喝'],['枯草','及时准备过冬'],['不知道','向别人请教']],'行动比空想更有用。'),
  pick('故事的道理','给寓言剧场选出正确的行动准则。',['听取意见','只相信自己看到的一点','遇事动脑筋','及时行动'],[0,2,3],'寓言借小故事告诉我们生活中的道理。')]],
 ['英雄纪念馆','🏮',[
  pair('展品归位','把展品与熟悉的课文情景配对。',[['八角楼','灯光下工作'],['扁担','挑粮'],['泼水节','共同祝福']],'通过关键事物理解人物和事件。'),
  seq('送粮小队','安排小队完成一项共同任务。',['准备扁担','和伙伴一起出发','把粮食送到需要的地方','检查物资并休息'],'体会劳动与合作，从事件中认识人物。'),
  pick('英雄行动墙','选出值得学习的行为。',['坚持努力','关心群众','推卸责任','与大家同甘共苦'],[0,1,3],'通过人物的具体行为体会品质。')]],
 ['冰雪气象站','❄️',[
  pair('四方景物','为景物选择最符合的画面。',[['孤舟','寒江'],['牛羊','草原'],['云雾','山间']],'抓住景物特点想象画面。'),
  seq('雾的捉迷藏','按观察顺序恢复场景。',['出现雾','景物逐渐被遮住','雾渐渐散开','景物重新出现'],'雾的变化能通过景物的变化观察。'),
  pick('小雪天手账','选出与冰雪景象有关的词语。',['寒江','雪花','烈日','苍茫','冰凉'],[0,1,3,4],'积累描写自然景象的词语。')]],
 ['友谊桥','🤝',[
  seq('纸船传祝福','给朋友传递一份友谊。',['折好纸船','写下祝福','沿溪送出','收到朋友的回应'],'用实际行动表达友谊和关心。'),
  pick('称赞工坊','选择真诚、具体的鼓励。',['你认真做好了这张板凳','你永远不会错','你比昨天进步了','我愿意陪你再试'],[0,2,3],'真诚的称赞应具体，不夸大。'),
  pair('交友约定','把情境与合适的行动匹配。',[['朋友难过','耐心安慰'],['答应的事','守信用'],['伙伴受伤','主动帮助']],'与人友好相处，做到真诚守信。')]],
 ['古诗星光园','🌙',[]]
 ],
'5a':[
 ['一花一鸟展馆','🌸',[
  pair('散文景物柜','把事物与课文中的感情线索配对。',[['白鹭','寻常而有诗意'],['落花生','不图外表、重实用'],['桂花','童年与故乡']],'体会借具体事物表达情感或道理。'),
  seq('桂花香囊','把一次童年回忆按事件先后组织。',['期待桂花开放','摇落桂花','收集桂花','回忆故乡的香味'],'通过事件顺序体会作者的思乡情感。'),
  pick('借物抒情展','挑选能支撑“思念故乡”主题的素材。',['童年院里的花香','亲人做过的点心','流水账式报天气','故乡熟悉的声音'],[0,1,3],'选择有感情联系的具体事物，让情感自然表达。')]],
 ['极速档案馆','📚',[
  seq('快速阅读接力','把阅读策略按实际使用顺序摆好。',['先看题目和任务','集中注意读整段','抓住关键句与词','核对信息是否满足任务'],'带着问题读、抓关键词、不反复逐字读。'),
  pair('情报站','将资料交给相应的情报柜。',[['人物、地点、时间','故事信息'],['说明速度的数据','数字证据'],['段落的核心意思','关键信息']],'区分信息类别能帮助提高阅读效率。'),
  pick('紧急救援索引','快速寻找与救援安排直接相关的信息。',['集合地点','出发时间','救援物品','无关装饰颜色'],[0,1,2],'阅读时先明确目的，提取需要的信息。')]],
 ['民间故事剧场','🌌',[
  seq('海力布的选择','按情节恢复故事演出。',['救小白蛇','得到宝物并听懂动物','听到灾难消息','告诉村民真相','变成石头'],'按起因、经过、结果复述，并理解舍己救人的人物品质。'),
  pair('故事人物档案','把人物行为与其品质联系。',[['海力布救乡亲','舍己为人'],['牛郎勤劳生活','勤劳善良'],['织女追求幸福','勇敢追求']],'评价人物要用具体行为作为证据。'),
  pick('讲故事工具箱','选择能让民间故事讲得生动的办法。',['补充合理细节','保持关键情节','随意改变人物关系','配上动作和语气'],[0,1,3],'创造性复述可以合理想象，但保留基本故事。')]],
 ['山河纪念馆','🏯',[
  seq('圆明园档案','按事件与资料的逻辑线索复原展览。',['昔日园林辉煌','侵略者抢掠破坏','园林遭焚毁','铭记历史、珍惜文化'],'体会对昔日辉煌的赞叹与痛惜。'),
  pair('诗人心愿墙','把诗作与感情线索相配。',[['示儿','盼望国家统一'],['题临安邸','忧虑国事'],['己亥杂诗','渴望人才与变革']],'从诗句与写作背景体会家国情怀。'),
  pick('少年志愿站','选出与家国责任相符的行动。',['爱护历史遗迹','努力学习','尊重他人','破坏公共设施'],[0,1,2],'将课文的情感落实到自己的实际行动。')]],
 ['科学博物馆','🔬',[
  pair('说明方法实验','把说明牌交给对应展示方式。',[['列数字','用具体数据说明'],['作比较','通过异同突出特点'],['举例子','提供具体实例'],['打比方','用相似事物形象说明']],'方法不同，但都服务于把事物说明白。'),
  seq('制作风向袋','安排说明书的合理顺序。',['准备材料','制作袋身','固定在支架上','观察风向'],'按步骤清楚说明制作过程。'),
  pick('太阳科普墙','收集能说明太阳特点的描述。',['距离很远','体积很大','温度很高','味道很甜'],[0,1,2],'准确抓住说明对象的特点。')]],
 ['亲情记忆屋','🕯️',[
  pair('细节档案','把细节与感情线索相连。',[['慈母为孩子操劳','母亲的爱'],['父亲陪孩子求学','父亲的爱'],['平凡生活里的支持','家人的关怀']],'通过场景和细节体会人物感情。'),
  seq('写一封感恩信','把表达感情的结构摆好。',['回想具体事件','写清当时的细节','说出自己的感受','表达感谢'],'从具体事情出发写真实感受。'),
  pick('细节摄影','找出能表现人物关爱的具体细节。',['手上磨出的茧','深夜仍亮着的灯','一句空泛好评','雨中送来的伞'],[0,1,3],'用动作、外貌、环境等细节表达情感。')]],
 ['四季画廊','🍁',[
  pair('古诗画面','让每处景物回到对应诗意。',[['明月松间','清幽山林'],['江枫渔火','夜泊江边'],['风雪征途','旅途思乡']],'联系意象和情境理解古诗文。'),
  seq('四季长卷','按自然季节变化排好长卷。',['春来花开','夏日繁盛','秋叶变色','冬雪落下'],'用连续观察表现景物变化。'),
  pair('动静画师','把景物片段归到合适的画框。',[['池塘水面平静','静态描写'],['鸟儿掠过树梢','动态描写'],['月光照着石阶','静态描写']],'动静结合能够让景物描写更有层次。')]],
 ['读书星楼','📖',[
  seq('阅读书屋','安排读一本书的有效过程。',['选择适合的书','带着问题阅读','记录重要内容','交流自己的感悟'],'读书时要有选择、有思考、有积累。'),
  pair('读书方法','把方法与作用对应。',[['摘录','积累好词佳句'],['批注','记录理解与疑问'],['复述','检验是否理解']],'把阅读过程中的方法变成具体学习行动。'),
  pick('图书推荐墙','选择推荐一本书时必需的信息。',['书名','主要内容','推荐理由','随意编造的内容'],[0,1,2],'推荐一本书，要介绍清楚并给出真实理由。')]],
 ['全册诗词馆','🌙',[]]
 ]
}
const E={
'2a':[
 ['家庭相册','🏠',[
  pair('家庭合照','Help your friend put names on the family photos.',[['👩 阿姨','aunt'],['👨 叔叔','uncle'],['🧒 表兄妹','cousin']],'家庭成员：aunt, uncle, cousin。'),
  seq('介绍家人','Introduce the aunt in your photo.',['She’s','my','aunt.'],'She’s my aunt. 用 She’s 介绍女性家人。'),
  seq('介绍叔叔','Introduce the uncle in your photo.',['He’s','my','uncle.'],'He’s my uncle. 用 He’s 介绍男性家人。')]],
 ['萌宠救助站','🐾',[
  pair('给宠物找家','Find the right homes for the animals.',[['🐰','rabbit'],['🐕','dog'],['🐹','hamster'],['🐈','cat']],'这些是本单元宠物词汇。'),
  pick('照顾白兔','Find the white rabbit.',['🐇 white rabbit','🐕 brown dog','🐈 white cat'],[0],'white rabbit = 白色的兔子。'),
  seq('领养登记','Tell the worker what pet you have.',['I','have','a','rabbit.'],'I have a rabbit.')]],
 ['动物园导游','🦒',[
  pair('动物标识',"Put each animal's name on its home.",[['🐻','bear'],['🦒','giraffe'],['🐒','monkey'],['🐯','tiger']],'用动物名称识别和介绍动物。'),
  pick('寻找长脖子','Find the animal with a long neck.',['🐻 bear','🦒 giraffe','🐯 tiger'],[1],'It has a long neck.'),
  seq('猴子解说','Build a sign about the monkey.',['It','has','a','long','tail.'],'It has a long tail. has 用于第三人称单数。')]],
 ['秋日果园','🍂',[
  pair('果蔬分拣','Put the autumn crops in labeled baskets.',[['🍎','apple'],['🍐','pear'],['🎃','pumpkin'],['🥔','potato']],'用词汇识别秋季果蔬。'),
  pick('摘南瓜','Bring those pumpkins to the stall.',['🎃🎃 pumpkins','🍎 apples','🍐 pears'],[0],'Those are pumpkins.'),
  seq('天气播报','Make a sentence for the autumn weather.',['It','is','cool.'],'It is cool. 秋天天气凉爽。')]],
 ['下午茶店','🧃',[
  pair('整理菜单','Put the English labels on the food.',[['🧃','juice'],['🥛','yogurt'],['🥪','sandwich'],['🧁','cupcake']],'本单元食物和饮料词汇。'),
  pick('客人点餐','Have some juice, please.',['🧃 juice','🧁 cupcake','🥪 sandwich'],[0],'根据英语口令递上果汁。'),
  seq('礼貌递饮料','Build the invitation to drink juice.',['Have','some','juice,','please.'],'Have some juice, please. 用 please 礼貌邀请。')]],
 ['校园小导游','🏫',[
  pair('校园路标','Put each sign at the right place.',[['📚 图书馆','library'],['🏃 操场','playground'],['🪑 教室','classroom']],'library, playground, classroom。'),
  seq('图书馆广播','Tell visitors what we do in the library.',['We','read','in','the','library.'],'We read in the library.'),
  seq('操场广播','Tell visitors where we play.',['We','play','in','the','playground.'],'We play in the playground.')]],
 ['清洁小队','🧹',[
  pair('寻找物品','Put the English tags on the furniture.',[['🪟','window'],['🚪','door'],['🪑','chair'],['🧑‍💻','desk']],'识别常见家具与教室物品。'),
  pick('清扫行动','Sweep the floor, please.',['🧹 sweep the floor','🪟 close the window','🪑 clean the chair'],[0],'Sweep the floor 是扫地。'),
  seq('清洁口令','Give your teammate a polite command.',['Clean','the','table,','please.'],'Clean the table, please.')]],
 ['职业体验镇','🩺',[
  pair('职业衣柜','Give the uniforms to the right workers.',[['🩺','doctor'],['🏫','teacher'],['🍳','cook'],['🌾','farmer']],'本单元职业词汇。'),
  pick('医院求助','Find the nurse at the hospital.',['👩‍⚕️ nurse','👩‍🏫 teacher','🧑‍🍳 cook'],[0],'nurse 是护士。'),
  seq('家庭介绍台','Tell the visitor about your dad.',['My','dad','is','a','doctor.'],'My dad is a doctor. 职业单数前用 a。')]]
 ],
'5a':[
 ['习惯行动日历','📅',[
  pick('布置好习惯房间','Choose actions that make a helpful daily routine.',['🛏️ go to bed early','📝 take notes','🧹 keep the room clean','📱 stay up late'],[0,1,2],'从整理、作息、听课等行动理解 good habits。'),
  seq('班级习惯报告','Report the girl’s habit.',['She','keeps','her','room','clean.'],'主语 She 是第三人称单数，keep 变为 keeps。'),
  pair('课堂任务站','Match each situation with a good habit.',[['Teacher is speaking.','listen carefully'],['Important information','take notes'],['Messy desk','put in order']],'在真实场景中使用短语。')]],
 ['心情救助站','💚',[
  pair('心情记录','Match feelings to the situations.',[['A big competition is coming.','worried'],['I won the high jump.','excited'],['My friend helps me.','happy']],'联系情境理解情绪形容词。'),
  pick('帮助朋友','Choose actions that can help a worried friend.',['💬 talk to a friend','📚 study hard','🙅 give up','🤝 ask for help'],[0,1,3],'用英语谈论情绪及解决办法。'),
  seq('给朋友发消息','Report Mike’s action.',['He','studies','hard.'],'He studies hard. study 的三单形式是 studies。')]],
 ['社团体验馆','🎨',[
  pair('社团报名','Put the hobby cards at the right clubs.',[['🎨','painting'],['✂️','paper-cutting'],['⚽','playing football'],['💃','dancing']],'like doing 中，爱好常用动名词形式。'),
  seq('采访小队','Ask about the girl’s hobby.',['Does','she','like','painting?'],'Does 后动词用原形，like 后接 doing。'),
  seq('人物介绍','Tell the club about the boy.',['He','likes','playing','football.'],'三单 likes，爱好用 playing。')]],
 ['校园安全巡逻','🚦',[
  pick('修复安全路线','Choose safe actions for PE and school.',['🏃 run on the sports ground','🤸 warm up first','🧍 push on the stairs','➡️ keep to the right'],[0,1,3],'should 做安全的事，shouldn’t 做危险的事。'),
  pair('安全标识','Place the safety signs where they are needed.',[['Wet floor','keep the floor dry'],['Stairs','keep to the right'],['Sports ground','warm up first']],'在真实情境里用动词短语表达安全规则。'),
  seq('写安全海报','Warn others about the stairs.',['We','shouldn’t','push','on','the','stairs.'],'shouldn’t 后接动词原形。')]],
 ['周末行程规划','🗺️',[
  pair('周末约活动','Match the places and activities.',[['👴👵','visit grandparents'],['♟️','play Chinese chess'],['🎹','play the piano'],['🧺','have a picnic']],'掌握周末活动词组。'),
  seq('周末采访','Ask your friend about weekends.',['What','do','you','do','at','weekends?'],'What do you do at weekends?'),
  seq('日程记录','Report her regular visit.',['She','usually','visits','her','grandparents.'],'频率副词通常放在实义动词前，visits 为三单。')]],
 ['友好街区','🤝',[
  pair('修好邻里地图','Put the position signs at the right spots.',[['A □ B 中间','between'],['A B 紧挨','next to'],['A · B 靠近','close to']],'在空间场景中理解方位词。'),
  pick('安排约会','Your friend cannot meet at four. Choose friendly replies.',['Why not meet at four thirty?','Good idea!','I will not listen to you.'],[0,1],'用建议与礼貌回应解决冲突。'),
  seq('邀请朋友','Invite your friend to the library.',['Shall','we','go','to','the','library','together?'],'Shall we…? 用于提出建议。')]],
 ['聪明购物城','🛍️',[
  pair('货架布置','Put labels on the correct products.',[['👟','shoes'],['🧥','sweater'],['🧦','socks'],['🎀','bow']],'区分单复数物品。'),
  seq('询问单件价格','Ask the shop assistant about one pen.',['How','much','is','this','pen?'],'单件物品用 How much is…?'),
  seq('询问多件价格','Ask about two pens.',['How','much','are','these','two','pens?'],'复数用 How much are…?')]],
 ['节日博览会','🏮',[
  pair('节日展台','Match each festival with the familiar activity.',[['Spring Festival','red packets'],['Dragon Boat Festival','dragon boat race'],['Mid-Autumn Festival','moon'],['Christmas','stocking']],'将节日名称与文化活动联系。'),
  seq('安排节日日期','Make a notice for the festival month.',['The','festival','is','in','October.'],'月份前用 in。'),
  seq('邀请除夕活动','Ask about activities on a specific day.',['What','do','you','do','on','Christmas','Eve?'],'具体某一天或某晚前用 on。')]]
 ]
}
export function languageTrail(grade,sub,unit){
 const row=(sub==='zh'?Z:E)[grade]?.[unit-1]
 return row?{name:row[0],icon:row[1],tasks:row[2]}:null
}
export function curriculumKeys(){return Object.entries({zh:Z,en:E}).flatMap(([sub,grades])=>Object.entries(grades).flatMap(([grade,rows])=>rows.map((_,i)=>({grade,sub,unit:i+1}))))}
