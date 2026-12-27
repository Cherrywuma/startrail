import {isSpring} from '../grades.js'
import {registerMath} from './spring-math.js'
export const G2_PACKS=[],G2_ZH={},G2_EN={},G2_XZ={},G2_FILL={},G2_SAY={},G2_MATH_C={}
const poems=[
'碧玉妆成一树高|万条垂下绿丝绦|《咏柳》','不知细叶谁裁出|二月春风似剪刀|《咏柳》',
'草长莺飞二月天|拂堤杨柳醉春烟|《村居》','儿童散学归来早|忙趁东风放纸鸢|《村居》',
'两个黄鹂鸣翠柳|一行白鹭上青天|《绝句》','窗含西岭千秋雪|门泊东吴万里船|《绝句》',
'毕竟西湖六月中|风光不与四时同|《晓出净慈寺送林子方》','接天莲叶无穷碧|映日荷花别样红|《晓出净慈寺送林子方》'
]
const chinese=[
['春天 寻找 柳树 姑娘 绿色 鲜花 邮递 礼物 植树 休息 儿童 剪刀',
'《找春天》里，孩子们走到哪里寻找春天？|田野|书房|车站|孩子们走向大自然，观察春天的变化。','开满鲜花的小路源于什么礼物？|花籽|糖果|树叶|花籽漏在路上，后来开出鲜花。','植树时发现树苗歪了，应该怎么做？|扶正树苗|踩倒树苗|立刻离开|扶正后再把土填实。','春天的小草从地下＿＿出头来。|探|深挥|探出头像孩子在张望。','描述你找到的两种春天的变化。|地点|颜色|声音|说出地点；说清两种变化；表达感受|小河边柳树发芽了，燕子也飞回来了。我听见它们叽叽喳喳地叫。'],
['叔叔 足迹 昨天 温暖 爱心 需要 劳动 田野 保护 弱小 雨衣 花朵',
'为什么把普通的糕叫作千人糕？|很多人付出了劳动|必须切成千块|只有千人能吃|从种粮到加工运输，有很多人参与。','雷锋叔叔留下的足迹让人想到什么？|帮助别人|跑步比赛|出门旅行|故事借寻找足迹赞美助人为乐。','萨沙把雨衣盖在什么上面？|蔷薇花|石头|背包|他也能保护比自己弱小的生命。','别人遇到困难时，我们要主动伸出＿＿。|援手|双脚|伸出援手就是给予帮助。','讲一次你帮助别人的经历。|遇到谁|困难|行动|说清对象；说清困难；讲出办法|同桌忘带铅笔，没法写字。我把备用铅笔借给了他。'],
['神州 中华 山川 长江 黄河 民族 节日 龙舟 团圆 贝壳 钱财 美食',
'端午节的传统活动是哪一种？|赛龙舟|赏菊登高|贴春联|端午节还有吃粽子的习俗。','财、购、赔都有贝字旁，多与什么有关？|钱财|树木|水流|古人曾用贝壳当钱币。','蒸、煮、煎的下部都有什么？|四点底|心字底|木字底|这些烹饪方法常要用火。','农历八月十五是＿＿节。|中秋|端午|中秋赏月盼团圆。','介绍一个传统节日。|名称|食物|活动|说对节日；说出相关食物；说出习俗|端午节，我们包粽子，还去河边看龙舟比赛。'],
['彩色 梦想 森林 精灵 草地 绿色 妹妹 波纹 喜鹊 阿姨 游戏 树枝',
'《彩色的梦》中什么在纸上跳蹦？|彩色铅笔|小鸟|雨滴|运用拟人的写法表现画画的快乐。','爸爸给妹妹的“马”实际是什么？|柳枝|玩具马|自行车|妹妹把柳枝想象成马，开心地跑回家。','“我”把喜鹊称为阿姨，表现了什么？|亲近和喜爱|讨厌|害怕|亲切的称呼能传达感情。','一阵风吹过，河面泛起层层＿＿。|波纹|花草|水面细小的起伏形成波纹。','把一朵白云想象成动物，讲一件事。|模样|动作|变化|说出动物；写出动作；说明变化|白云像一只小羊，低头吃草。风一吹，它跑到山后去了。'],
['亡羊补牢 揠苗助长 劝告 禾苗 愿意 应该 角度 画纸 老师 马匹 河水 深浅',
'羊丢了以后，养羊人做什么才阻止了损失？|修补羊圈|拔高禾苗|搬到河边|发现问题要及时补救。','同一个杨桃为什么看起来不同？|观察角度不同|突然变色|画纸不同|换位置观察会看到不同的样子。','老牛与松鼠对河水深浅的判断不同，主要因为？|身高不同|颜色不同|方向不同|要结合自己的实际情况判断。','把禾苗往上拔，希望它长快些，这叫＿＿助长。|揠苗|拔草|揠就是拔，急于求成反而坏事。','为什么小马不能直接照搬松鼠的判断？|松鼠|小马|办法|比较身高；说明深浅相对；提出安全办法|松鼠比小马矮，同样的水对它更深。小马应先向妈妈请教，确认安全。'],
['雷雨 乌云 闪电 窗户 彩虹 向导 帮助 方向 太空 飞船 莲叶 荷花',
'雷雨来临前，天空常有什么变化？|乌云密布|出现彩虹|繁星满天|乌云聚集，天色变暗。','在北半球找到北极星，能大致确定哪边？|北方|东边|南方|面向北极星，前面大致是北方。','航天员在太空睡觉为什么要固定睡袋？|防止飘走|增加亮度|方便浇花|失重环境里身体会飘起来。','雨后，天空有时会出现一道＿＿。|彩虹|雷电|阳光照射空气中的小水滴，可能形成彩虹。','按时间顺序讲一场雷雨。|雨前|雨中|雨后|说清雨前；描述雨中；描述雨后|起初乌云压下来，接着大雨哗哗地下，最后天又亮了。'],
['耳朵 扇子 慢慢 蜘蛛 商店 围巾 青蛙 泥塘 泉水 编织 终于 等待',
'大象的大耳朵有什么用？|扇走虫子|捉住星星|挖泥塘|耳朵各有特点，不必都一样。','蜘蛛给谁织围巾花了很长时间？|长颈鹿|河马|蜈蚣|长颈鹿脖子长，围巾也要织得很长。','青蛙最后为什么不卖泥塘了？|改造后很美|泥塘消失了|找不到路|种草引水后，泥塘成了好地方。','小毛虫最后变成了＿＿。|蝴蝶|蜘蛛|从幼虫到结茧，再到破茧而出。','怎样让泥塘变得更美？|原样|做法|结果|说清问题；讲出办法；讲出变化|泥塘边光秃秃的。青蛙种上草，又引来泉水，周围变得生机勃勃。'],
['传说 首领 光明 灾难 继续 必须 灿烂 洪水 百姓 治服 安居乐业 千辛万苦',
'传说中羿最后留下几个太阳？|一个|九个|十个|留下一个太阳给大地带来光明和温暖。','传说中黄帝造车时，从什么现象受到启发？|草帽滚动|雨水结冰|小鸟飞翔|滚动能让搬运更省力。','大禹主要怎样治理洪水？|疏通河道|不断加高土坝|放弃治理|疏通河道，让水流向大海。','大禹三过家门而不＿。|入|人八|顾不上回家，体现他心系百姓。','讲一个古代传说。|人物|困难|结果|人物明确；说出困难；说清结果|洪水淹没田地，大禹带大家疏通河道，百姓终于可以安居乐业。']
]
const sounds=[
'chūn tiān|xún zhǎo|liǔ shù|gū niang|lǜ sè|xiān huā|yóu dì|lǐ wù|zhí shù|xiū xi|ér tóng|jiǎn dāo',
'shū shu|zú jì|zuó tiān|wēn nuǎn|ài xīn|xū yào|láo dòng|tián yě|bǎo hù|ruò xiǎo|yǔ yī|huā duǒ',
'shén zhōu|zhōng huá|shān chuān|cháng jiāng|huáng hé|mín zú|jié rì|lóng zhōu|tuán yuán|bèi ké|qián cái|měi shí',
'cǎi sè|mèng xiǎng|sēn lín|jīng líng|cǎo dì|lǜ sè|mèi mei|bō wén|xǐ què|ā yí|yóu xì|shù zhī',
'wáng yáng bǔ láo|yà miáo zhù zhǎng|quàn gào|hé miáo|yuàn yì|yīng gāi|jiǎo dù|huà zhǐ|lǎo shī|mǎ pǐ|hé shuǐ|shēn qiǎn',
'léi yǔ|wū yún|shǎn diàn|chuāng hu|cǎi hóng|xiàng dǎo|bāng zhù|fāng xiàng|tài kōng|fēi chuán|lián yè|hé huā',
'ěr duo|shàn zi|màn màn|zhī zhū|shāng diàn|wéi jīn|qīng wā|ní táng|quán shuǐ|biān zhī|zhōng yú|děng dài',
'chuán shuō|shǒu lǐng|guāng míng|zāi nàn|jì xù|bì xū|càn làn|hóng shuǐ|bǎi xìng|zhì fú|ān jū lè yè|qiān xīn wàn kǔ'
]
chinese.forEach(([words,a,b,c,fill,say],i)=>{
  const id='zh'+(i+1),list=words.split(' '),secs=[{k:'w',id:'w',list:list.join('\n')}]
  if(i===0||i===5)secs.push({k:'t',id:'t',list:(i?poems.slice(4):poems.slice(0,4)).join('\n')})
  G2_PACKS.push({id,secs})
  const spell=list.filter(w=>w.length===2).map((w,j,L)=>{
    const wrong=[...new Set(L.map(v=>v[1]))].filter(v=>v!==w[1]&&!L.includes(w[0]+v)).slice(0,3)
    return [`${sounds[i].split('|')[list.indexOf(w)]} 应写作“${w[0]}＿”，选哪个字？`,w[1],...wrong,'词语写作“'+w+'”。'].join('|')
  }).filter(l=>l.split('|').length===6)
  G2_ZH[id]={课文理解:[a,b,c].join('\n'),词语成语:spell.join('\n')}
  G2_FILL[id]=fill
  G2_SAY[id]=say
})
G2_PACKS.push({id:'zh9',secs:[{id:'t',k:'t',list:poems.join('\n')}]})
G2_SAY.zh9='选一首诗，说说你看到了什么。|诗名|景物|感受|说出诗名；说出景物；表达感受|读《绝句》，我仿佛看到了翠绿的柳树和飞向蓝天的白鹭，心情很愉快。'

const english=[
['in|在里面 on|在上面 under|在下面 behind|在后面 sofa|沙发 box|盒子 chair|椅子 cat|猫',
"Where is Kitty?|小猫基蒂在哪里？","She is under the chair.|她在椅子下面。","Look behind the sofa.|看看沙发后面。","My cat is in the box.|我的猫在盒子里。",
'The ball is ___ the desk. 球在桌下。|under|on|in|under 表示在下方。'],
['rice|米饭 soup|汤 meat|肉 fish|鱼 dinner|晚餐 bowl|碗 plate|盘子 hungry|饥饿的',
'Dinner is ready!|晚饭准备好了！','I like rice.|我喜欢米饭。','Some soup, please.|请给我一些汤。','Here is your bowl.|这是你的碗。',
'请别人递汤，怎么说？|Soup, please.|I am a fish.|Open the box.|加上 please 更有礼貌。'],
['PE|体育课 English|英语课 Maths|数学课 Music|音乐课 Art|美术课 Chinese|语文课 like|喜欢 all|全部',
'We all like PE.|我们都喜欢体育课。','I like English.|我喜欢英语课。','Do you like Music?|你喜欢音乐课吗？','Art is fun.|美术课很有趣。',
'你想问对方喜欢美术课吗，应该说什么？|Do you like Art?|I like Music.|This is my book.|用 Do you like 提问。'],
['eye|眼睛 ear|耳朵 mouth|嘴 nose|鼻子 hair|头发 face|脸 big|大的 small|小的',
'I have big eyes.|我有大眼睛。','I have a small nose.|我有一个小鼻子。','Touch your ears.|摸摸你的耳朵。','Look at my face.|看看我的脸。',
'I have two ___. 我有两只耳朵。|ears|ear|nose|two 后面接可数名词复数。'],
['swim|游泳 skate|滑冰 jump|跳 run|跑 sing|唱歌 dance|跳舞 draw|画画 ride|骑',
'Can you swim?|你会游泳吗？','Yes, I can.|是的，我会。',"No, I can't.|不，我不会。",'I can jump.|我会跳。',
'Can you ___? 你会唱歌吗？|sing|sings|singing|can 后面用动词原形。'],
['shop|商店 shopping|购物 dress|连衣裙 shirt|衬衫 skirt|短裙 hat|帽子 shoes|鞋 socks|短袜',
"Let's go shopping.|我们去购物吧。",'I like this dress.|我喜欢这条连衣裙。','How much is it?|它多少钱？','A red hat, please.|请给我一顶红帽子。',
'想问一件衬衫的价格，怎么说？|How much is it?|What time is it?|Where is it?|How much 可以问价格。'],
['summer|夏天 hot|热的 sunny|晴朗的 beach|沙滩 water|水 fan|扇子 cool|凉爽的 watermelon|西瓜',
'It is hot today.|今天很热。','I like summer.|我喜欢夏天。',"Let's go swimming.|我们去游泳吧。",'Have some water.|喝点水吧。',
'It is very ___ in summer. 夏天很热。|hot|cold|short|热用 hot，冷用 cold。'],
['push|推 run|跑 shout|喊叫 talk|说话 wait|等候 line|队列 stop|停止 walk|走',
"Don't push, please.|请不要推挤。","Don't run here.|不要在这里跑。",'Wait in line, please.|请排队等候。','Please be quiet.|请保持安静。',
'在楼梯上提醒别人不要跑，应该说什么？|Don’t run.|Run fast.|Please sing.|Don’t 加动词原形表示不要做某事。']
]
english.forEach(([words,...sentences],i)=>{
  const id='en'+(i+1),extra=sentences.pop(),list=words.split(' ')
  G2_PACKS.push({id,secs:[{id:'w',k:'e',list:list.join('\n')},{id:'s1',k:'e',list:sentences.join('\n')}]})
  const pairs=sentences.map(l=>l.split('|'))
  G2_EN[id]={句型:extra,情景:pairs.map(([en,zh],j)=>[zh+' 用英语怎么说？',en,...pairs.filter((_,k)=>j!==k).map(p=>p[0]),zh+' '+en].join('|')).join('\n')}
  G2_FILL[id]=list.filter(l=>/^[a-z]+\|/.test(l)).map(l=>{
    const [en,zh]=l.split('|')
    return '拼出表示“'+zh+'”的单词。|'+en+'|'+zh+'写作 '+en+'。'
  }).join('\n')
  G2_SAY[id]=['看提示，用英语连说三句。',...pairs.slice(0,3).map(p=>p[1]),pairs.slice(0,3).map(p=>p[0]).join('；'),pairs.slice(0,3).map(p=>p[0]).join(' ')].join('|')
})
if(isSpring)registerMath(G2_SAY)

// 原创短文，同一段的题在阅读波次一起出现。
G2_ZH.zh1.读=[['星期天，宁宁在窗边摆了两盆花。白天她给花浇水。晚上她发现，一只小蜗牛躲在花盆下。第二天，她在花盆旁放了一片菜叶。',`宁宁把花放在哪里？|窗边|门外|书包里|第一句交代了位置。
她在什么时候发现蜗牛？|晚上|早晨|中午|找一找“发现”前的时间词。
她可能为什么放菜叶？|给蜗牛当食物|用来遮雨|做成花盆|联系前一句发现蜗牛的事来想。`]]
G2_ZH.zh2.读=[['放学时下起雨来。小雨把伞往同桌那边挪了挪。到家时，小雨的右肩湿了，同桌的书包却是干的。',`故事发生在什么时候？|放学时|早读时|午休时|第一句告诉了我们时间。
小雨往哪里挪伞？|同桌那边|自己这边|身后|看清“往”后面的方向。
右肩湿了说明什么？|她把同桌照顾得更周到|伞一定破了|她忘了带伞|把挪伞和书包没湿联系起来想。`]]
G2_ZH.zh5.读=[['小松鼠看见松果掉在水面上，就说水很浅。小兔捡起一根长树枝，站在岸边试了试，树枝没碰到底。它们绕路去找小桥。',`小松鼠最初觉得水怎样？|很浅|很深|结冰了|找小松鼠说的话。
小兔用什么试水深？|树枝|松果|石头|注意小兔捡起的物品。
为什么去找桥？|无法确认水深，过桥更安全|小桥在水里|松果沉底了|树枝没碰到底，不能贸然下水。`]]
