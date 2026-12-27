// 关卡表：按当前年级自动切换。五年级 28 关（星痕远征），二年级 26 关（星愿童话远征）
// k=环境 v=变化 m=时辰天气
// 五年级 foes：g石傀 e浮石眼 w石兽 b飞蝠 k持盾卫士 m幽灵法师 c铁甲蟹
// 二年级 foes：s果冻史莱姆 u发条木偶 o捣蛋泡泡怪 d积木卫兵 b飞蝠 m云朵法师
// mis：c清场 h守护 p破阵 r落石奔跑
import {GRADE,isG2,isSpring} from './grades.js'
const Z=(k,m,v)=>({k,m,v})

const LV5=[
{id:'zh1',n:'第一单元',t:'一花一鸟总关情',name:'金桂秘径',z:[Z('forest','gold','gui'),Z('meadow','day','field'),Z('bamboo','dawn')],zn:['桂花林','花生地','竹鸟林'],foes:['gwb','web','kwm'],mis:'chcpr',b:['wolf','噬香石狼']},
{id:'zh2',n:'第二单元',t:'阅读要有速度',name:'极速追风',z:[Z('cave','night','mine'),Z('meadow','gold','savanna'),Z('ship','storm')],zn:['冀中地道','猎豹草原','风暴巨轮'],foes:['kbg','wwb','cbe'],mis:'crhcp',b:['crab','巨钳海蟹']},
{id:'zh3',n:'第三单元',t:'民间故事',name:'鹊桥星河',z:[Z('forest','mist','pine'),Z('lake','night'),Z('cloud','night')],zn:['海力布的山林','天河渡口','鹊桥'],foes:['gwe','cbm','mkb'],mis:'phcrc',b:['dragon','银河妖龙']},
{id:'zh4',n:'第四单元',t:'家国情怀',name:'山河烽火',z:[Z('ruins','sunset'),Z('town','mist','rain'),Z('wall','dawn')],zn:['圆明园遗址','雨巷戏楼','少年长城'],foes:['kgb','kmw','kkb'],mis:'hcrpc',b:['knight','破城铁将']},
{id:'zh5',n:'第五单元',t:'把事物说明白',name:'日曜远征',z:[Z('sand'),Z('sea'),Z('lava')],zn:['落日金字塔','深海鲸歌','太阳熔炉'],foes:['geb','ece','gkw'],mis:'cchpr',b:['golem','熔岩巨像']},
{id:'zh6',n:'第六单元',t:'舐犊之情',name:'月光归舟',z:[Z('lake','mist'),Z('town','night'),Z('moon','space')],zn:['父爱之舟','灯下小巷','航天员的月亮'],foes:['cbe','mkb','geb'],mis:'hccrp',b:['eye','星渊巨眼']},
{id:'zh7',n:'第七单元',t:'自然之趣',name:'四季行歌',z:[Z('forest','dusk','maple'),Z('lake','dawn','lotus'),Z('snow','winter')],zn:['枫桥秋晚','白鹭荷塘','第一场雪'],foes:['wbg','ceb','gkm'],mis:'rchcp',b:['mage','冻雾女巫']},
{id:'zh8',n:'第八单元',t:'读书明智',name:'万卷星楼',z:[Z('bamboo','night'),Z('cloud','cloud'),Z('library','day')],zn:['竹林夜读','天下云阶','万卷书楼'],foes:['wmb','ekb','mmk'],mis:'cphrc',b:['mage','吞字书灵']},
{id:'zh9',n:'全册古诗文',t:'上句接下句',name:'诗国夜航',z:[Z('lake','night'),Z('forest','day','tao'),Z('wall','winter','snow')],zn:['枫桥夜泊','桃花春雨','雪夜长城'],foes:['bme','wbk','kgw'],mis:'chrpc',b:['dragon','墨海诗龙']},
{id:'zhX',n:'期末大考',t:'语文全册',name:'语文终极试炼',fin:1,z:[Z('wall','gold'),Z('library','night'),Z('cloud','night')],zn:['万里长城','星夜书楼','银河天桥'],foes:['kwb','mkm','mkc'],mis:'chprc',b:['dragon','文曲金龙']},
{id:'en1',n:'Unit 1',t:'Good habits',name:'晨光小镇',z:[Z('town','dawn'),Z('meadow','day','flower'),Z('library','day')],zn:['清晨小巷','花海小路','安静书楼'],foes:['bwg','wbe','mkb'],mis:'chcrp',b:['knight','拖延骑士']},
{id:'en2',n:'Unit 2',t:'I feel good',name:'心情山谷',z:[Z('forest','day','big'),Z('lake','sunset'),Z('cave','night','crystal')],zn:['阳光大树林','落日湖面','水晶洞'],foes:['wgb','ceb','egm'],mis:'cphcr',b:['eye','阴沉巨眼']},
{id:'en3',n:'Unit 3',t:'Hobbies',name:'爱好大冒险',z:[Z('ruins','day'),Z('forest','gold','tao'),Z('city','dusk')],zn:['艺术神殿','花间舞台','机器人街区'],foes:['kbg','wmb','kce'],mis:'hcprc',b:['golem','钢铁机甲']},
{id:'en4',n:'Unit 4',t:'Safety first',name:'雨夜安全令',z:[Z('city','storm'),Z('ship','storm'),Z('lava')],zn:['暴雨街头','风浪甲板','火山口'],foes:['cbk','ebc','gwb'],mis:'rchcp',b:['dragon','熔火飞龙']},
{id:'en5',n:'Unit 5',t:'At weekends',name:'周末假期',z:[Z('meadow','gold','flower'),Z('sea'),Z('snow','dawn')],zn:['野餐草地','海底公园','滑雪山谷'],foes:['wbe','ecb','gwk'],mis:'chcpr',b:['crab','冰壳巨蟹']},
{id:'en6',n:'Unit 6',t:'Getting along with others',name:'六尺巷之约',z:[Z('town','day'),Z('bamboo','mist'),Z('wall','gold')],zn:['六尺巷','薄雾竹林','长城烽台'],foes:['kbw','wmb','kkc'],mis:'cphrc',b:['knight','争路铁将']},
{id:'en7',n:'Unit 7',t:'Shopping smart',name:'霓虹集市',z:[Z('city','night'),Z('town','dusk'),Z('sand','night')],zn:['霓虹大街','灯笼夜市','月下沙洲'],foes:['ceb','kmb','wge'],mis:'chcrp',b:['wolf','流沙石虎']},
{id:'en8',n:'Unit 8',t:'We love festivals!',name:'节日狂欢夜',z:[Z('lake','day','dragon'),Z('town','night','fest'),Z('snow','night','xmas')],zn:['端午龙舟','春节烟花','圣诞雪夜'],foes:['cbw','kbm','gkb'],mis:'rchpc',b:['dragon','霜角年龙']},
{id:'enX',n:'期末大考',t:'英语全册',name:'英语终极试炼',fin:1,z:[Z('city','night'),Z('ruins','night'),Z('snow','night')],zn:['不夜城','月光神殿','极光雪原'],foes:['kcb','mke','mgk'],mis:'chprc',b:['mage','无声女王']},
{id:'m1',n:'第一单元',t:'图形的运动',name:'镜面神殿',z:[Z('cave','night','crystal'),Z('ruins','dawn'),Z('moon','space')],zn:['水晶镜洞','对称神殿','旋转月面'],foes:['egb','kgw','ebc'],mis:'cphcr',b:['eye','旋转魔瞳']},
{id:'m2',n:'第二单元',t:'统计表和条形统计图',name:'数据都市',z:[Z('city','day'),Z('meadow','dawn','field'),Z('ship','day')],zn:['数据大街','丰收田野','远航甲板'],foes:['ckb','wbg','ceb'],mis:'hcrcp',b:['crab','乱码铁蟹']},
{id:'m3',n:'第三单元',t:'多边形的面积',name:'丈量大地',z:[Z('meadow','sunset','field'),Z('sand','gold'),Z('wall','day')],zn:['三角农田','梯形沙海','万里城墙'],foes:['wgb','gew','kgc'],mis:'chpcr',b:['golem','平行巨像']},
{id:'m4',n:'第四单元',t:'小数乘法和除法',name:'小数迷城',z:[Z('city','dusk'),Z('cave','night','ice'),Z('lava')],zn:['价签大街','冰晶洞窟','熔火桥'],foes:['kbc','geb','gwk'],mis:'crhcp',b:['wolf','错位石狼']},
{id:'m5',n:'第五单元',t:'可能性',name:'命运云台',z:[Z('cloud','dawn'),Z('forest','night','big'),Z('library','night')],zn:['云上天阶','萤火森林','占星书楼'],foes:['ebk','wmb','mkm'],mis:'pchcr',b:['mage','掷骰魔女']},
{id:'m6',n:'第六单元',t:'因数与倍数',name:'因数熔炉',z:[Z('lava'),Z('snow','night'),Z('moon','space')],zn:['倍数熔炉','极光雪原','质数月海'],foes:['gwe','gkb','ecg'],mis:'chrpc',b:['dragon','质数之龙']},
{id:'m7',n:'第七单元',t:'用字母表示数量关系',name:'字母密林',z:[Z('bamboo','day'),Z('library','day'),Z('cloud','night')],zn:['a 的竹林','b 的书楼','x 的星桥'],foes:['wbm','mkb','ekm'],mis:'cphcr',b:['knight','代数骑士']},
{id:'m8',n:'第八单元',t:'观察物体',name:'三视魔方',z:[Z('cave','night','mine'),Z('ruins','night'),Z('sand','gold')],zn:['方块矿道','月下石阵','金字塔前'],foes:['gbk','kme','gwg'],mis:'hcpcr',b:['golem','方块巨像']},
{id:'mX',n:'期末大考',t:'数学全册',name:'数学终极试炼',fin:1,z:[Z('cave','night','crystal'),Z('city','storm'),Z('moon','space')],zn:['水晶迷宫','暴雨数据城','无限月海'],foes:['egm','kcb','gek'],mis:'chprc',b:['eye','无限魔瞳']}]

const LV2=[
// 人教版二年级上册语文（10关）
{id:'zh1',n:'第一单元',t:'大自然的秘密',name:'晨露荷塘谷',z:[Z('garden','day'),Z('lake','dawn','lotus'),Z('meadow','day','flower')],zn:['蘑菇晨露径','小蝌蚪荷塘','蒲公英花海'],foes:['suo','sou','dsu'],mis:'chcpc',b:['slime','水泡泡果冻王']},
{id:'zh2',n:'第二单元',t:'万物识字歌',name:'彩虹百树林',z:[Z('forest','day','tao'),Z('garden','gold'),Z('meadow','gold','field')],zn:['桃花识字林','银杏蘑菇坡','金色丰收田'],foes:['usd','sdu','oud'],mis:'cphcc',b:['block','积木大树怪']},
{id:'zh3',n:'第三单元',t:'温暖的童年',name:'彩虹外婆村',z:[Z('toy','day'),Z('candy','dawn'),Z('academy','day')],zn:['彩虹小桥','画笔糖果街','外婆山楂园'],foes:['uds','odu','dsu'],mis:'hccpc',b:['puppet','调皮画笔偶']},
{id:'zh4',n:'第四单元',t:'家乡与山川',name:'云端观景台',z:[Z('cloud','cloud'),Z('lake','day','lotus'),Z('garden','gold')],zn:['鹳雀彩虹云阶','日月碧波湖','葡萄甜心园'],foes:['osu','dso','suo'],mis:'chpcc',b:['bubble','云雾泡泡王']},
{id:'zh5',n:'第五单元',t:'故事里的道理',name:'寓言太阳坡',z:[Z('meadow','day','flower'),Z('forest','gold','gui'),Z('garden','dawn')],zn:['青蛙井边坡','桂花喜鹊林','葫芦阳光棚'],foes:['suo','usd','ods'],mis:'cphcc',b:['puppet','懒洋洋发条鸟']},
{id:'zh6',n:'第六单元',t:'闪亮的英雄',name:'星灯泼水谷',z:[Z('lake','dawn'),Z('town','day'),Z('candy','day')],zn:['八角星灯屋','扁担阳光巷','泼水欢庆广场'],foes:['dsu','oud','sdu'],mis:'hcpcc',b:['block','迷雾守卫怪']},
{id:'zh7',n:'第七单元',t:'冰雪和云雾',name:'软绵雪绒坡',z:[Z('snow','dawn','xmas'),Z('cloud','dawn'),Z('academy','dawn')],zn:['寒江雪舟湾','云雾捉迷藏','雪孩子糖果村'],foes:['osu','sou','dso'],mis:'chcpc',b:['slime','雪绒大果冻']},
{id:'zh8',n:'第八单元',t:'真诚与友谊',name:'称赞友谊桥',z:[Z('garden','day'),Z('meadow','gold','flower'),Z('academy','day')],zn:['称赞木工坊','纸船溪畔','彩虹友谊桥'],foes:['usd','sou','dsu'],mis:'cphcc',b:['bubble','傲娇狐狸泡']},
{id:'zh9',n:'全册古诗文',t:'童诗星光路',name:'梅香诗韵园',z:[Z('forest','day','tao'),Z('snow','dawn','xmas'),Z('academy','cloud')],zn:['春风桃花径','暗香寻梅坡','星愿朗诵台'],foes:['osu','dsu','sdu'],mis:'chcpc',b:['mage','糊涂背诗云']},
{id:'zhX',n:'期末大考',t:'二上语文全册',name:'青芽故事大冒险',fin:1,z:[Z('garden','day'),Z('candy','gold'),Z('academy','cloud')],zn:['百花故事林','糖果识字街','星愿文心台'],foes:['dso','usd','oud'],mis:'chpcc',b:['dragon','彩虹书卷龙']},
// 译林版二年级上册英语（9关）
{id:'en1',n:'Unit 1',t:"She's my aunt",name:'甜心家庭街',z:[Z('candy','day'),Z('town','day'),Z('garden','dawn')],zn:['棒棒糖大道','温暖家庭巷','鲜花小院'],foes:['suo','sou','usd'],mis:'chcpc',b:['puppet','害羞小木偶']},
{id:'en2',n:'Unit 2',t:'I have a rabbit',name:'萌宠草坪园',z:[Z('meadow','day','flower'),Z('garden','day'),Z('candy','dawn')],zn:['白兔蒲公英坡','仓鼠蘑菇屋','甜甜宠乐园'],foes:['sou','osu','dsu'],mis:'cphcc',b:['slime','棉花糖兔怪']},
{id:'en3',n:'Unit 3',t:'It has a short tail',name:'长颈鹿奇幻谷',z:[Z('garden','gold'),Z('forest','day','big'),Z('toy','day')],zn:['长颈鹿风车谷','小熊阳光林','尾巴积木园'],foes:['dsu','usd','sou'],mis:'hccpc',b:['block','长脖子积木熊']},
{id:'en4',n:'Unit 4',t:'Autumn',name:'金秋南瓜园',z:[Z('forest','gold','gui'),Z('meadow','gold','field'),Z('candy','gold')],zn:['金桂果香林','丰收南瓜田','苹果甜心集'],foes:['osu','sdu','usd'],mis:'chpcc',b:['slime','大南瓜果冻王']},
{id:'en5',n:'Unit 5',t:'Have some juice, please',name:'果汁下午茶岛',z:[Z('candy','day'),Z('candy','dawn'),Z('academy','day')],zn:['果汁喷泉街','蛋挞甜点桥','下午茶云台'],foes:['suo','oud','dso'],mis:'cphcc',b:['bubble','汽水泡泡怪']},
{id:'en6',n:'Unit 6',t:'We like our school',name:'星愿奇幻学园',z:[Z('academy','day'),Z('library','day'),Z('garden','day')],zn:['星愿操场','童话图书馆','欢唱花坛'],foes:['usd','dsu','osu'],mis:'hcpcc',b:['puppet','打瞌睡木偶']},
{id:'en7',n:'Unit 7',t:"Let's clean up!",name:'闪亮整洁城',z:[Z('toy','day'),Z('academy','dawn'),Z('candy','day')],zn:['积木大教室','彩虹擦窗台','闪亮小广场'],foes:['dsu','sou','oud'],mis:'chcpc',b:['bubble','灰尘泡泡团']},
{id:'en8',n:'Unit 8',t:'My dad is a doctor',name:'梦想职业镇',z:[Z('town','day'),Z('toy','gold'),Z('academy','cloud')],zn:['阳光职业街','巧手积木坊','梦想彩虹台'],foes:['usd','dso','sdu'],mis:'cphcc',b:['block','万能积木厨师']},
{id:'enX',n:'期末大考',t:'二上英语全册',name:'彩虹英语狂欢夜',fin:1,z:[Z('candy','day'),Z('garden','gold'),Z('academy','cloud')],zn:['糖果彩虹街','百花朗读谷','星愿英语塔'],foes:['oud','dso','usd'],mis:'chpcc',b:['dragon','彩糖字母龙']},
// 苏教版二年级上册数学（7关）
{id:'m1',n:'第一单元',t:'1～6 的表内乘法',name:'口诀积木站',z:[Z('toy','day'),Z('candy','day'),Z('meadow','day','flower')],zn:['宝石积木站','五六口诀街','乘法花海路'],foes:['dsu','usd','suo'],mis:'chcpc',b:['block','六格积木巨人']},
{id:'m2',n:'第二单元',t:'1～6 的表内除法',name:'平均分糖果屋',z:[Z('candy','dawn'),Z('garden','day'),Z('toy','gold')],zn:['平分糖果屋','七巧板花园','商数积木桥'],foes:['sou','dsu','oud'],mis:'cphcc',b:['slime','贪吃果冻王']},
{id:'m3',n:'第三单元',t:'7～9 的表内乘除法',name:'指南针风车城',z:[Z('garden','gold'),Z('toy','day'),Z('academy','day')],zn:['七八九风车坡','东南西北城','寻宝星愿台'],foes:['usd','osu','dso'],mis:'hccpc',b:['puppet','迷路发条船长']},
{id:'m4',n:'第四单元',t:'认识三位数',name:'算珠云端塔',z:[Z('academy','cloud'),Z('cloud','cloud'),Z('toy','dawn')],zn:['百位拨珠台','跨百云端阶','密码积木门'],foes:['osu','dsu','sdu'],mis:'chpcc',b:['bubble','百位泡泡精灵']},
{id:'m5',n:'第五单元',t:'两位数加减与元角分',name:'欢乐购物大街',z:[Z('candy','gold'),Z('town','day'),Z('toy','day')],zn:['元角分糖果店','竖式阳光街','玩具收银台'],foes:['dso','usd','sou'],mis:'cphcc',b:['puppet','粗心算账偶']},
{id:'m6',n:'第六单元',t:'有余数的除法',name:'装箱星愿港',z:[Z('toy','day'),Z('garden','dawn'),Z('academy','day')],zn:['满箱积木港','余数彩虹桥','星愿奇巧屋'],foes:['suo','dsu','oud'],mis:'hcpcc',b:['block','余数小巨人']},
{id:'mX',n:'期末大考',t:'二上数学全册',name:'积木妙算大闯关',fin:1,z:[Z('toy','day'),Z('candy','gold'),Z('academy','cloud')],zn:['彩虹积木城','糖果算珠桥','星愿妙算塔'],foes:['dso','oud','usd'],mis:'chpcc',b:['dragon','七彩积木龙']}]

if(isSpring){
  const titles={
    zh:['春天的发现','关爱与劳动','神州与节日','想象的翅膀','寓言与思考','自然的秘密','改变与成长','远古传说','古诗接龙'],
    en:["Where's Kitty?",'Dinner is ready!','We all like PE!','I have big eyes','Can you?',"Let's go shopping",'Summer',"Don't push, please!"],
    m:GRADE.mathNames
  }
  const names={zh:'故事林',en:'彩虹岛',m:'积木城'}
  LV2.splice(-1,0,{...LV2.find(l=>l.id==='m1'),id:'m7',n:'第七单元',z:[Z('garden','day'),Z('toy','gold'),Z('academy','cloud')]})
  for(const l of LV2){
    const [,s,u]=l.id.match(/^(zh|en|m)(.+)$/)
    if(l.fin){l.t=l.t.replace('二上','二下');continue}
    l.t=titles[s][u-1]
    l.name=names[s]+' · '+u
    l.zn=['探路溪谷','星愿小桥','守护者之门']
    l.b=[l.b[0],names[s]+'守卫']
  }
}
export const LV=isG2?LV2:LV5
LV.forEach((l,i)=>{l.i=i;l.sub=l.id[0]==='z'?'zh':l.id[0]==='e'?'en':'math';const u=+l.id.replace(/\D/g,'')||0;l.tier=l.fin?9:u;l.z.forEach((z,j)=>{z.s=i*3+j+1;if(z.v===undefined)delete z.v;if(!z.m)delete z.m})})
export const SUB={zh:'语文',en:'英语',math:'数学'}
export const TYPE={g:'golem',e:'eye',w:'wolf',b:'bat',k:'knight',m:'mage',c:'crab',s:'slime',u:'puppet',o:'bubble',d:'block'}
