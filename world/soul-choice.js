// Original, source-grounded alternatives for the focus cards. Correct points
// always come from the owner's uploaded review notes, never from the distractor pool.
import {shuffle} from './learning-rules.js?v=learn4'
const norm=s=>String(s??'').normalize('NFKC').replace(/[\s，。！？；：、,.!?;:“”‘’「」《》·—→（）()]/g,'')
const pools={
 author:['琦君','许地山','冯骥才','郭沫若','梁晓声','吴冠中','冰心','谢婉莹','刘洋','梁启超','司马迁','叶圣陶','陆游','林升','龚自珍','林杰','孟郊','张志和','峻青','尤安艾肯','陶渊明','王维','张继','韩愈','维克多雨果'],
 method:['借物抒情','借物喻人','借景抒情','总分总','首尾呼应','时间顺序','空间顺序','列数字','作比较','打比方','举例子','画图表','反复','对比','环境烘托','语言描写','动作描写','神态描写','外貌描写','环境描写','反问','设问','拟人','比喻','排比','夸张','联想','动静结合','以动衬静','一语双关','侧面描写','插叙'],
 feeling:['喜爱桂花','怀念童年','思念故乡','热爱祖国','赞美自然','珍惜时间','向往山居生活','孤独','忧愁','怀念','感恩','震惊','愧疚','心疼','赞美母爱','对未来的期盼','对繁华的向往','对财富的追求','对时间的焦虑','对离别的不舍','渴望自由'],
 quality:['朴实无华','默默无闻','不计较名利','顾全大局','机智勇敢','不畏强权','知错就改','心地善良','吃苦耐劳','心灵手巧','善良勇敢','追求自由','善解人意','知恩图报','镇定自若','忠于职守','舍己救人','热心助人','自私','无情','骄傲自满','贪图名利','畏首畏尾','优柔寡断','推卸责任','自以为是','弄虚作假','独断专行'],
 nature:['距离地球近','体积小','温度低','只有光没有热','自身不发光','距离地球远','体积大','温度高','来得快','下得大','景色美','及时','寒冷','稀疏淡雅','若有若无','细腻滑润','温柔','香气浓郁','色泽鲜艳','声音响亮','形状多样','雨后清新','景色单一'],
 info:['用途','名称由来','现在状况','历史地位','建造年代','重量','大小','建造材料','内部结构','建造方法','建造工艺','技术评价','地理位置','外部形态','旅游路线','传说故事','周围气候','游客数量','作者经历','观赏时间','船票价格'],
 reading:['实事求是','虚心请教','持之以恒','勤奋','心到','眼到','口到','手到','耳到','集中注意力不回读','连词成句地读','借助关键词句读','带着问题读','一知半解地读','反复地读','比较着读','选择性地读','圈画法','列表法','归纳法','列时间轴','逐字回读','只看标题','只看插图','抄写全部原文','不加思考地读','阅读期待','阅读兴趣','人物形象生动','栩栩如生','个性鲜明','耐人寻味','真情实感','质朴浅显','故事情节精彩','只选篇幅长的书','只读有插图的书','语言越复杂越好'],
 idiom:['举世闻名','兴高采烈','足智多谋','呕心沥血','臭名远扬','得意忘形','诡计多端','处心积虑','太平盛世','国泰民安','丰衣足食','安居乐业','政通人和','人寿年丰','夜不闭户','路不拾遗','多事之秋','兵荒马乱','流离失所','生灵涂炭','家破人亡','哀鸿遍野','民不聊生','内忧外患','气急败坏','畏首畏尾','望眼欲穿','直言不讳','饮水思源','百折不挠','泰然自若','身先士卒','神机妙算','勇往直前','坚韧不拔'],
 scene:['月落','江枫','渔火','乌啼','钟声','霜满天','明月高照图','清泉流淌图','水田钓鱼图','枝头闲立图','空中低飞图','红日初升','高楼林立','青山连绵','歌舞升平','雪花飘落','旭日东升','山风呼啸','荷塘月色','鸟群高飞','草色青青'],
 genre:['民间故事','短篇小说','说明文','非连续性文本','抒情散文','记叙文','寓言故事','现代诗','书信','童话','史记','论语','庄子','水浒传','战国','汉代','唐代','宋代','清代','法国','英国','中国','俄国'],
 speed:['人','鸵鸟','猎豹','游隼','喷气式飞机','火箭','流星体','光','声音','海豚','自行车','蜗牛','蝴蝶'],
 poem:['盛年不重来','一日难再晨','及时当勉励','岁月不待人','莫等闲','白了少年头','空悲切','七夕今宵看碧霄','牵牛织女渡河桥','家家乞巧望秋月','穿尽红丝几万条','慈母手中线','游子身上衣','临行密密缝','意恐迟迟归','谁言寸草心','报得三春晖','山外青山楼外楼','西湖歌舞几时休','暖风熏得游人醉','直把杭州作汴州','西塞山前白鹭飞','桃花流水鳜鱼肥','青箬笠','绿蓑衣','斜风细雨不须归'],
 character:['牛郎','织女','老牛','哥嫂','海力布','陆游','母亲','父亲','蔺相如','廉颇','哈尔威船长','爱迪生','岳飞','诸葛亮','愚公','铁路建设者','农民','工人','边防战士','革命先驱','爱国人士','画师','旅行者'],
 structure:['总分总','总分','分总','首尾呼应','时间顺序','地点转换','空间顺序','事情发展顺序','倒叙','详略得当','外形描写','环境描写','人物描写','动作描写','颜色','形状','位置','数量','远近','大小','声音']
}
// Explicit misconception sets for the most important uploaded questions and
// the nuanced comparisons. These override generic thematic pools.
const specific=[
 [/太阳的三个特点/,['距离地球近','体积比地球小','温度较低','自身不发光']],
 [/两个方面介绍太阳/,['太阳的形成过程','太阳在宇宙中的位置','太阳的形状变化','太阳与月球的比较']],
 [/太阳与生命、生活、能源/,['月亮的形成','地震的发生','潮汐的形成']],
 [/太阳与气候、健康/,['火山喷发的形成','月球的引力变化','地壳的运动']],
 [/金字塔.*文本|文章属于哪类文本/,['连续性叙事文本','童话','诗歌']],
 [/四种说明方法/,['环境描写','语言描写','拟人','反复','排比']],
 [/金字塔|部分介绍哪/,pools.info],
 [/桂花香里|香味特点/,['飘','香气淡薄','强调桂花的颜色','赞美花朵的大小']],
 [/母亲比的究竟/,['花的品种','香味的浓淡','桂花树的高度','花朵的数量']],
 [/花生的三种精神/,['讲究外表','贪图名利','炫耀自己','追求名声']],
 [/“新滋味”/,['得意','羡慕同学','嫌弃父亲','只感到兴奋']],
 [/母亲工作环境/,['宽敞','明亮','凉爽','安静','干燥']],
 [/白鹭的外形美/,['声音','体重','栖息地','飞行速度']],
 [/白鹭的三幅/,['枝头鸣唱图','水田追逐图','高空盘旋图']],
 [/白鹭低飞为什么/,['使田野更安静而没有生机','表现白鹭稀有珍贵','说明白鹭善于捕猎']],
 [/写作手法和三层感情/,['借物喻人','怀念老师','赞美都市繁华','对陌生环境的恐惧']],
 [/日积月累|成语|换成成语/,pools.idiom],
 [/古人谈读书|读书三到|哪一到最重要|读书态度/,['手到','耳到','不懂装懂','浅尝辄止','三天打鱼两天晒网']],
 [/提高阅读速度/,['逐字回读','看一个字停一下','只读第一句','跳过所有生词']],
 [/四大民间故事/,['草船借箭','完璧归赵','夸父逐日','女娲补天']],
 [/蔺相如的三个/,['知错就改','贪图名利','意气用事','畏惧强权']],
 [/廉颇有哪些/,['不肯承认错误','只顾个人名声','遇事退缩']],
 [/将相为什么和好/,['两人都想获得奖赏','两人都怕秦王','两人从未产生矛盾']],
 [/青山连绵|三种景象/,['风雨交加','街道冷清','田野荒芜']],
 [/万马齐喑/,['马群奔跑的声音','歌舞升平','人们纷纷发表意见','社会蓬勃发展']],
 [/太阳|第一场雪/,pools.nature],
 [/温和|新鲜/,['天气寒冷刺骨','某人脾气暴躁','食物不再新鲜','对熟悉的事物毫无感觉']]
]
function candidates(card){
 const found=specific.find(([r])=>r.test(card.q))
 if(found)return found[1]
 const q=card.q
 if(/作者是谁|作者姓名|原名|笔名|整理者/.test(q)&&!/朝代|国籍|体裁|题材/.test(q))return pools.author
 if(/作者|笔名|原名|国籍|朝代|谁写给谁|整理者/.test(q))return [...pools.author,...pools.genre]
 if(/手法|描写|结构|顺序写|修辞/.test(q))return [...pools.method,...pools.structure]
 if(/品质|特点是什么|品格|精神|人物形象/.test(q))return [...pools.quality,...pools.nature]
 if(/情感|感情|感受|愿望|心愿|心情/.test(q))return [...pools.feeling,...pools.quality]
 if(/所见|所闻|画面|景象|景色/.test(q))return pools.scene
 if(/读书|梳理信息|阅读|好书/.test(q))return pools.reading
 if(/背默《|背出|名句|古诗|后两句|前两句/.test(q))return [...pools.poem,...pools.scene]
 if(/速度|由慢|从慢/.test(q))return pools.speed
 if(/题材|体裁|朝代|文本/.test(q))return pools.genre
 if(/人物|谁|想到/.test(q))return [...pools.character,...pools.quality]
 if(/哪些方面|特点|用途|内容/.test(q))return [...pools.info,...pools.structure,...pools.nature]
 return [...pools.character,...pools.quality,...pools.method,...pools.scene,...pools.info]
}
// Similar cards in the same lesson provide additional credible alternatives;
// avoid other accepted synonyms and any duplicated or substring answer.
export function focusChoices(card,seed=1,local=[]){
 const correct=card.parts.map(g=>g[0]),valid=new Set(card.parts.flat().map(norm))
 const close=x=>{const n=norm(x);return !n||valid.has(n)||card.parts.flat().some(y=>norm(y).length>=2&&n.includes(norm(y))&&n.length<=norm(y).length+2)}
 const pool=[...candidates(card),...local.filter(t=>t.title===card.title&&t.q!==card.q).flatMap(t=>t.parts.map(g=>g[0]))]
 const unique=[...new Set(pool)].filter(x=>!close(x))
 const lengthCenter=correct.reduce((n,x)=>n+norm(x).length,0)/correct.length
 const sameLength=unique.filter(x=>Math.abs(norm(x).length-lengthCenter)<=Math.max(3,lengthCenter*.7))
 const orderPool=sameLength.length>=3?sameLength:unique
 const wanted=card.ordered&&correct.length>=5?0:correct.length===1?3:Math.min(3,correct.length+1)
 const wrong=shuffle(orderPool.length,seed*17+313).slice(0,wanted).map(i=>orderPool[i])
 const values=[...correct,...wrong],order=shuffle(values.length,seed*41+9)
 return {kind:card.ordered&&correct.length>1?'sequence':correct.length===1?'single':'multi',options:order.map(i=>values[i]),answer:correct,required:correct.length}
}
export function checkChoices(spec,picked){
 if(!Array.isArray(picked)||picked.length!==spec.required||new Set(picked).size!==picked.length)return false
 const a=picked.map(i=>spec.options[i]);if(a.some(x=>x===undefined))return false
 return spec.kind==='sequence'?a.every((x,i)=>x===spec.answer[i]):spec.answer.every(x=>a.includes(x))
}
export function numericChoices(values,seed=1){
 return values.map((a,i)=>{
  const p=[a,...[a*2,a/2,a+1,a-1,...values.filter((_,j)=>j!==i),a+2].map(x=>Number(x.toFixed(3))).filter(x=>x>=0&&x!==a)]
  const opts=[...new Set(p)].slice(0,4)
  return shuffle(opts.length,seed+i*53+11).map(j=>opts[j])
 })
}

// Understanding oral answers are evaluated on the source's mandatory keywords,
// not verbatim recitation. Extra words, order (unless specified), and common
// intensifiers are allowed. A negated point does not satisfy that keyword.
export function keywordCheck(card,input){
 const clean=s=>norm(s).replace(/(?:非常|十分|特别|极其|很|相当|较为|更加|尤其)/g,'').replace(/的/g,'')
 const text=clean(input)
 if(!text||text.length>1200)return {ok:false,missing:card.parts.length}
 const found=[];let cursor=0
 for(const group of card.parts){
  let hit=-1,end=-1
  for(const alias of group){
   const w=clean(alias);if(!w)continue;let from=card.ordered?cursor:0
   while(from<text.length){
    const at=text.indexOf(w,from);if(at===-1)break
    const prefix=text.slice(Math.max(0,at-8),at)
    if(!/(?:不是|并非|没有|不能|并不|不认为|不属于|不包括|错误是|错的是|不)$/.test(prefix)&&!found.some(([a,b])=>at<b&&at+w.length>a)){if(hit===-1||at<hit){hit=at;end=at+w.length}break}
    from=at+Math.max(1,w.length)
   }
  }
  if(hit>=0){found.push([hit,end]);if(card.ordered)cursor=end}
 }
 return {ok:found.length===card.parts.length,missing:card.parts.length-found.length}
}
