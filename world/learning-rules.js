import {languageTrail,curriculumKeys} from './learning-data.js?v=learn3'
const dial=(title,goal,labels,target,why,extra={})=>({kind:'dial',title,goal,labels,target,why,...extra})
const seq=(title,goal,items,why)=>({kind:'sequence',title,goal,items,why})
const pick=(title,goal,items,good,why)=>({kind:'collect',title,goal,items,good,why})
export const mathNames=['宝石船坞','平均分工坊','口诀风车城','算珠云端塔','欢乐购物街','装箱星愿港']
function mathTrail(unit,v){
 const a=[3,4,5,6][v%4],b=[2,3,4,5][v%4],r=[1,2,1,3][v%4],p=[7,8,9,7][v%4],q=[3,4,5,6][v%4]
 const quantities=(n,m,tag='颗')=>({start:Array(n).fill(0),max:Array(n).fill(m),icons:Array(n).fill('💎'),tag})
 const bins=(title,goal,n,m,why)=>dial(title,goal,Array.from({length:n},(_,i)=>'第 '+(i+1)+' 盘'),Array(n).fill(m),why,{...quantities(n,m+2),stock:n*m})
 if(unit===1)return [
  bins('宝石船队','码头有 '+a+' 艘船，每船装 '+b+' 颗宝石。把货装好再发船。',a,b,a+' 个 '+b+' 相加：'+a+' × '+b+' = '+a*b+'。'),
  dial('车间补货','每托盘 '+b+' 件，'+a+' 盘。备好完整的货物数量。',['货物'],[a*b],a+' × '+b+' = '+a*b,{max:[36],icons:['📦'],tag:'件'}),
  dial('口诀建筑','用 '+b+' 根积木搭一层，搭 '+a+' 层。',['每层积木','层数'],[b,a],b+' × '+a+' = '+a*b,{max:[6,6],icons:['🧱','🏢']}),
  dial('空车开出','码头有 '+a+' 艘空船，每艘装 0 件货。清空错误预装的货物。',['货物'],[0],a+'×0＝0。',{start:[3],max:[15],icons:['📦']})
 ]
 if(unit===2)return [
  bins('小动物分果子','把 '+a*b+' 个果子平均分给 '+a+' 只小动物。',a,b,a*b+' ÷ '+a+' = '+b+'，每只同样多。'),
  dial('打包糖果','共有 '+a*b+' 颗糖，每盒 '+a+' 颗。准备合适数量的盒子。',['盒子'],[b],a*b+' ÷ '+a+' = '+b+' 盒。',{max:[6],icons:['🍬']}),
  dial('公平修理','两盘共有 '+2*b+' 颗，左盘 '+(b+1)+'，右盘 '+(b-1)+'。一共移动多少颗能一样多？',['左盘移到右盘'],[1],'两盘差 2 颗，移动 1 颗就相等。',{max:[5],icons:['🍪']})
 ]
 if(unit===3)return [
  bins('风车装叶片','每座风车装 '+p+' 片叶片，一共 '+q+' 座。',q,p,q+' × '+p+' = '+q*p+'。'),
  dial('列车调度',p*q+' 名旅客，每车厢坐 '+p+' 人。安排车厢。',['车厢'],[q],p*q+' ÷ '+p+' = '+q+'。',{max:[9],icons:['🚃']}),
  dial('补充乘除关系','仓库准备 '+p+' 袋零件，每袋 '+q+' 件。先配齐总数，再输入平均分给 '+q+' 组时每组数量。',['总件数','每组'],[p*q,p],p+' × '+q+' = '+p*q+'；'+p*q+' ÷ '+q+' = '+p+'。',{max:[81,9],icons:['⚙️','📦']})
 ]
 if(unit===4){const h=v+2,t=[3,0,7,1][v],o=[5,8,0,9][v],n=100*h+10*t+o
  return [
   dial('拨珠密码','飞艇的密码是 '+n+'。把百、十、个位调成正确数量。',['百位','十位','个位'],[h,t,o],n+' = '+h+' 个百、'+t+' 个十、'+o+' 个一。',{max:[9,9,9],icons:['🔴','🔵','🟡']}),
   dial('进位搬运','地面有 '+(10*a+b)+' 根小棒，10 根捆成一捆。整理成整捆和剩下的小棒。',['十根一捆','单根'],[a,b],a+' 个十和 '+b+' 个一组成 '+(10*a+b)+'。',{max:[9,9],icons:['🪵','▏']}),
   dial('云塔排序','将三个不同高度的云塔从低到高摆好：'+[n+1,n-1,n].join('、')+'。',['第一座','第二座','第三座'],[n-1,n,n+1],'先比百位、再比十位、最后比个位。',{min:[n-1,n-1,n-1],start:[n,n+1,n-1],max:[n+1,n+1,n+1],icons:['🏙️','🏙️','🏙️']})
  ]}
 if(unit===5){const price=10*a+b,pay=10*(a+1),sum=price+pay
  return [
   dial('支付零钱','商品售价 '+a+' 元 '+b+' 角。用一元和一角硬币准备恰好的钱。',['一元','一角'],[a,b],a+' 元 '+b+' 角 = '+price+' 角。',{max:[9,9],icons:['🪙','🟡']}),
   dial('找零柜台','顾客付 '+(a+1)+' 元，商品 '+a+' 元 '+b+' 角。找回几角？',['一角硬币'],[pay-price],pay+' 角 - '+price+' 角 = '+(pay-price)+' 角。',{max:[10],icons:['🟡']}),
   dial('进货小车','第一箱 '+price+' 件，第二箱 '+pay+' 件。合并装车，并按整十与个位整理。',['整十袋','散件'],[Math.floor(sum/10),sum%10],price+' + '+pay+' = '+sum+'，十位和个位分开算，满十进一。',{max:[15,9],icons:['📦','🔹']}),
   dial('仓库退货','原有 '+pay+' 件货物，运走 '+b+' 件。按整十袋和散件重新整理剩余货物。',['整十袋','散件'],[Math.floor((pay-b)/10),(pay-b)%10],pay+'－'+b+'＝'+(pay-b)+'；个位不够减，从十位借一当十。',{max:[15,9],icons:['📦','🔹']})
 ]}
 if(unit===6){const total=a*b+r;return [
  dial('装箱调度','共有 '+total+' 件货，每箱 '+b+' 件。装满的箱和剩下的货放到不同区域。',['满箱','剩余'],[a,r],total+' ÷ '+b+' = '+a+'（箱）……'+r+'（件），余数小于除数。',{max:[8,b+1],icons:['📦','💎']}),
  dial('救援摆渡',total+' 位旅客，每船最多 '+b+' 人。安排最少的船，使所有人都能出发。',['船只'],[a+1],a+' 艘满船还剩 '+r+' 人，需要再派一艘。',{max:[9],icons:['🚤']}),
  dial('最后一组','用 '+total+' 颗珠子排每组 '+b+' 颗，剩余不能再组成一组。',['完整组','散珠'],[a,r],total+' = '+a+' × '+b+' + '+r+'。',{max:[9,b+2],icons:['🔵','🔹']})
 ]}
 return []
}
const m5Names=['镜面神殿 · 修复站','数据都市 · 调度站','丈量大地 · 建设站','小数迷城 · 采购站','命运云台 · 抽取站','因数熔炉 · 数矿勘探','字母密林 · 自动工厂','机械港 · 工程验证站']
function extra5(unit,v){
 const a=[4,6,8,10][v],b=[2,3,4,5][v],h=[4,6,4,2][v],n=a+b
 const job=(title,goal,labels,target,why,max,icons)=>dial(title,goal,labels,target,why,{max,icons})
 if(unit===1)return [
  job('镜面栈桥','一座桥距中线 '+b+' 格，位于第 '+a+' 行。给另一边对称位置补一座桥。',['另一侧距轴','行号'],[b,a],'轴对称图形的对应点到对称轴距离相等，连线与轴垂直。',[6,10],['🌉','📍']),
  job('航向调整','舰船朝北，顺时针转 '+(b*30)+'° 才能进入指定航道。',['顺时针每格 30°'],[b],b+'×30°＝'+b*30+'°。',[12],['🧭']),
  pick('平移镜头','把只改变位置、不改变大小和方向的操作交给平移控制台。',['整张地图向右移动','模型旋转','物体向上移动','图形放大'],[0,2],'平移只改变位置，不改变大小、形状、方向。')
 ]
 if(unit===2)return [
  job('两港物资统计','东港收到 '+a*b+' 件，西港收到 '+(a+2)*b+' 件。统计图每格 '+b+' 件，调好两座统计柱。',['东港柱高','西港柱高'],[a,a+2],'实际数量÷每格数量＝统计柱高。',[14,14],['📊','📊']),
  job('调拨差额','东港 '+a+' 箱，西港 '+(a+2*b)+' 箱。西港向东港调拨几箱可使两港一样多？',['调拨箱数'],[b],'相差 '+2*b+' 箱，移动差值的一半。',[12],['📦']),
  job('统一刻度','统计表的 4 格代表 '+4*b+' 吨。修复每格数值，再按 '+n*b+' 吨绘制柱高。',['每格吨数','柱高'],[b,n],4*b+'÷4＝'+b+'，'+n*b+'÷'+b+'＝'+n+'。',[10,20],['🔢','📊'])
 ]
 if(unit===3)return [
  job('组合地块','外框是 '+a+' 米×'+h+' 米，挖去底 '+b+' 米、高 '+h+' 米的三角形。备好剩余面积所需材料。',['平方米材料'],[a*h-b*h/2],a+'×'+h+'－'+b+'×'+h+'÷2＝'+(a*h-b*h/2)+' 平方米。',[100],['🧱']),
  job('梯形水渠','水渠截面上底 '+b+' 米、下底 '+a+' 米、高 '+h+' 米。准备面积材料。',['平方米材料'],[(a+b)*h/2],'（上底＋下底）×高÷2。',[100],['🌊']),
  pick('工程师挑高度','测量一个平行四边形面积，需要收集哪两种尺寸？',['底边长度','垂直高','任一斜边长度','周长'],[0,1],'面积＝底×对应的垂直高，不把斜边当高。')
 ]
 if(unit===4){const c=[125,75,85,135][v],total=c*b;return [
  job('燃料订单','每升燃料 '+c/100+' 元，购买 '+b+' 升。把总价按元和分配好。',['整元','零分'],[Math.floor(total/100),total%100],c+' 分×'+b+'＝'+total+' 分；小数点按单位换回元。',[20,99],['🪙','🟡']),
  job('平均灌装',total/100+' 升平均分给 '+b+' 个罐。每罐要多少百分之一升？',['百分之一升'],[c],total+'÷'+b+'＝'+c+'，即 '+c/100+' 升。',[150],['🛢️']),
  job('运输安排','货物 '+(a*b+1)/10+' 吨，每车最多 '+b/10+' 吨。用最少车辆运完。',['车辆'],[a+1],'满载车辆为 '+a+' 辆，余料仍需一辆，采用进一法。',[15],['🚚']),
  job('精密称重','检修零件重 '+[0.077,0.125,0.036,0.208][v]+' 千克，电子秤需要输入克数。',['克数'],[[77,125,36,208][v]],'1 千克＝1000 克，所以乘 1000。小数位不能数错。',[250],['⚖️'])
 ]}
 if(unit===5)return [
  job('公平抽取','袋里总共 '+2*a+' 颗球；红蓝两队获胜机会相同。分配红球、蓝球。',['红球','蓝球'],[a,a],'颜色不同、大小相同的球数量相等时机会相同。',[20,20],['🔴','🔵']),
  pick('安全抽签','气球箱里只有红球和蓝球，至少各一个。选择正确描述。',['可能抽到红球','一定抽到绿色球','不可能抽到绿色球','可能抽到蓝球'],[0,2,3],'根据箱中物品判断一定、可能和不可能。'),
  job('蓝队优势','总共 '+n+' 颗晶石，红队有 '+b+' 颗，其他全是蓝色。设置两队数量。',['红','蓝'],[b,a],'红 '+b+' 颗，蓝 '+a+' 颗；蓝色数量更多，被抽到的机会更大。',[20,20],['🔴','🔵'])
 ]
 if(unit===7)return [
  job('智能仓库','仓库初始 '+a*b+' 箱，日出库 '+b+' 箱。第 2 天结束时，仓库还剩几箱？',['剩余箱'],[a*b-2*b],'剩余量＝原有量－每天出库量×天数。把 x＝2 代入。',[60],['📦']),
  job('合并生产线','A 线每天产 '+a+' 件，B 线每天产 '+b+' 件。设 x 为天数，合计式中 x 的系数是多少？',['每一天共生产'],[n],a+'x＋'+b+'x＝'+n+'x。',[20],['⚙️']),
  job('长方形围栏','宽 '+b+' 米，长为 x 米。测试 x＝'+a+' 时周长，给工厂准备围栏。',['围栏米数'],[2*n],'2(x＋'+b+')，将 x＝'+a+' 代入得 '+2*n+' 米。',[40],['🪵'])
 ]
 if(unit===8)return [
  job('甲板堆箱','甲板占地 '+b+' 格，每格叠 '+h+' 箱。装上全部箱子。',['占地格','每格层数','总箱数'],[b,h,b*h],'俯视看占地，每格叠的层数相同，总箱数＝格数×层数。',[10,8,40],['🟦','⬆️','📦']),
  pick('无人机观察','哪些操作能帮助你检查立体堆箱是否符合给定三视图？',['从正面观察','从上面观察','从侧面观察','只数最前面的一排就确定总数'],[0,1,2],'三个方向都需核对，重叠的箱子可能在视图中被遮挡。'),
  job('货物验收','两列货箱前面看到的最高层数为 '+b+' 和 '+h+'，每列只摆一摞。总共至少多少箱？',['最少箱数'],[b+h],'每列至少有一摞达到相应高度，因此至少 '+b+'＋'+h+' 箱。',[20],['📦'])
 ]
 return []
}
export function route(grade,sub,unit,v=0){
 if(sub==='math'&&grade==='2a'&&unit>=1&&unit<=6)return {name:mathNames[unit-1],icon:['💎','🍬','🌬️','🔢','🪙','⚓'][unit-1],tasks:mathTrail(unit,v)}
 if(sub==='math'&&grade==='5a'&&unit===6){const n=[24,30,36,42][v%4],a=[15,21,35,49][v%4],options=Array.from({length:12},(_,i)=>i+1)
  return {name:'因数熔炉 · 数矿勘探',icon:'⛏️',tasks:[
   pick('筛选矿石','只把质数编号的矿石送进炉子。1 不是质数。',options.map(String),options.map((k,i)=>[2,3,5,7,11].includes(k)?i:-1).filter(i=>i>=0),'质数恰有 1 和它本身两个因数。1 只有一个因数。'),
   pick('因数集装箱','把 '+n+' 的全部因数放进箱中。',Array.from({length:n},(_,i)=>String(i+1)),Array.from({length:n},(_,i)=>i).filter(i=>n%(i+1)===0),'所有能整除 '+n+' 的正整数都是它的因数。'),
   pick('三路矿车','从 '+a+' 开始的十辆车里，挑出 3 的倍数。',Array.from({length:10},(_,i)=>String(a+i)),Array.from({length:10},(_,i)=>i).filter(i=>(a+i)%3===0),'各个数位上的数之和是 3 的倍数，这个数就是 3 的倍数。'),
   pick('合数分选线','只收集 1～12 中的合数；1 不属于质数或合数。',options.map(String),options.map((k,i)=>[4,6,8,9,10,12].includes(k)?i:-1).filter(i=>i>=0),'合数除了 1 和本身以外还有其他因数。'),
   pick('奇数运输队','把从 '+a+' 开始的十辆车里，编号为奇数的矿车分拣出来。',Array.from({length:10},(_,i)=>String(a+i)),Array.from({length:10},(_,i)=>i).filter(i=>(a+i)%2===1),'个位是 1、3、5、7、9 的数是奇数。其余整数是偶数。'),
   pick('相邻号码检修','把相邻的 '+n+' 和 '+(n+1)+' 的全部公因数送到检修站。',options.map(String),[0],'相邻两个自然数的最大公因数是 1，因为任何公因数也整除它们的差 1。'),
   dial('同步发车','两条生产线分别每 '+[4,6,8,9][v]+' 秒和 '+[8,12,16,18][v]+' 秒发一车。刚同时发车，设置下一次同发时刻。',['发车间隔（秒）'],[[8,12,16,18][v]],'一个数是另一个数的倍数，最小公倍数就是较大的数。',{max:[36],icons:['🚃']}),
   dial('相邻齿轮','相邻的 '+[3,4,5,6][v]+' 齿与 '+[4,5,6,7][v]+' 齿齿轮同步复位，写出它们的最小公倍数。',['同步齿数'],[[12,20,30,42][v]],'相邻两个自然数互质，最小公倍数等于两数的乘积。',{max:[48],icons:['⚙️']})
  ]}
 }
 if(sub==='math'&&grade==='5a'&&unit>=1&&unit<=8)return {name:m5Names[unit-1],icon:['🧭','📊','📐','🛒','🔮','⛏️','⚙️','⚓'][unit-1],tasks:extra5(unit,v)}
 const t=languageTrail(grade,sub,unit)
 return t||null
}
export function keys(){return [...curriculumKeys(),...Array.from({length:6},(_,i)=>({grade:'2a',sub:'math',unit:i+1})),...Array.from({length:8},(_,i)=>({grade:'5a',sub:'math',unit:i+1}))]}
export function shuffle(n,seed){const a=Array.from({length:n},(_,i)=>i);let s=seed>>>0;for(let i=n-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}if(n>1&&a.every((x,i)=>x===i))[a[0],a[1]]=[a[1],a[0]];return a}
export function check(t,x){
 if(!Array.isArray(x))return false
 if(t.kind==='sequence')return x.length===t.items.length&&new Set(x).size===x.length&&x.every((n,i)=>Number.isInteger(n)&&t.items[n]===t.items[i])
 if(t.kind==='collect')return x.length===t.good.length&&new Set(x).size===x.length&&t.good.every(i=>x.includes(i))
 if(t.kind==='pair')return x.length===t.pairs.length&&new Set(x).size===x.length&&x.every((n,i)=>Number.isInteger(n)&&t.pairs[n]?.[1]===t.pairs[i][1])
 if(t.kind==='dial')return x.length===t.target.length&&x.every((n,i)=>Number.isInteger(n)&&n===t.target[i])
 return false
}
export function recordResult(previous={},correct,assisted,variant){
 return {...previous,attempts:(previous.attempts||0)+1,practice:(previous.practice||0)+(assisted||!correct?1:0),wins:(previous.wins||0)+(correct?1:0),independent:(previous.independent||0)+(correct&&!assisted?1:0),needsReview:!correct||assisted,next:correct?(variant+1)%4:variant}
}
export function initial(t){if(t.kind==='pair')return t.pairs.map(()=>-1);if(t.kind==='dial')return t.start?.slice()||t.labels.map((_,i)=>t.min?.[i]||0);return []}
