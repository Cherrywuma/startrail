// 二十八关：每关三段路、五种任务、一个首领。k=环境 v=变化 m=时辰天气
// foes：g石傀 e浮石眼 w石兽 b飞蝠 k持盾卫士 m幽灵法师 c铁甲蟹
// mis：c清场 h守护 p破阵 r落石奔跑（打第二场之前要躲着落石跑过去）
const Z=(k,m,v)=>({k,m,v})
export const LV=[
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
LV.forEach((l,i)=>{l.i=i;l.sub=l.id[0]==='z'?'zh':l.id[0]==='e'?'en':'math';const u=+l.id.replace(/\D/g,'')||0;l.tier=l.fin?9:u;l.z.forEach((z,j)=>{z.s=i*3+j+1;if(z.v===undefined)delete z.v;if(!z.m)delete z.m})})
export const SUB={zh:'语文',en:'英语',math:'数学'}
export const TYPE={g:'golem',e:'eye',w:'wolf',b:'bat',k:'knight',m:'mage',c:'crab'}
