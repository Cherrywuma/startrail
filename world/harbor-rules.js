// 行从后到前。右视图从左到右对应前排、后排。
export const count=a=>a.reduce((n,x)=>n+x,0)
export const equal=(a,b)=>a.join()===b.join()
export function project(a,k){
 const w=a.length/2
 if(k==='上')return a.map(x=>+!!x)
 const r=[Math.max(...a.slice(w)),Math.max(...a.slice(0,w))]
 if(k==='右')return r
 if(k==='左')return r.reverse()
 return a.slice(0,w).map((n,i)=>Math.max(n,a[i+w]))
}
export function silhouette(a,k){
 const v=project(a,k)
 if(k==='上')return v
 return [3,2,1].flatMap(z=>v.map(n=>+(n>=z)))
}
export function limits(a,k){
 const w=a.length/2,lo=a.map(n=>+!!n),hi=lo.slice()
 project(a,k).forEach((h,j)=>{
  const ids=a.flatMap((n,i)=>n&&(k==='前'?i%w===j:1-Math.floor(i/w)===j)?[i]:[])
  if(ids.length){lo[ids[0]]=h; for(const i of ids)hi[i]=h}
 })
 return [lo,hi]
}
export const missions=[
 ['无人机巡航','draw',[0,1,2,1,1,0],'上','俯视码头，点亮每个有箱子的位置。','同一摞只露出一个顶面。'],
 ['修好监控','draw',[0,3,1,1,2,0],'前','站在前面，画出监控里的轮廓。','每列取最高的一摞，从下往上涂。'],
 ['清点货箱','count',[0,3,1,1],'上前右','仓库有几箱？同一根高柱只数一次。','底层有三箱。前面和右面看到的三层是同一摞。'],
 ['复建仓库','build',[2,1,0,0,1,1],'上前右','按三张蓝图摆货，三个方向都要吻合。','先铺底层，再找前面和右面高柱的交点。'],
 ['抢修栈桥','min',[1,2,1,0,1,0],'上右','按图搭展台，能省一箱是一箱。','后排只需一摞达到两层。'],
 ['货轮装载','max',[1,1,1,2,0,0,0,1],'上右','保持两张图不变，尽量多装。','从右面看，后排四个位置互相遮挡，都能放两层。'],
 ['隐藏货物','max',[2,2,1,1,1,1],'上前','左列和中列还能藏箱子吗？装到最多。','左、中两列前后都能叠两层，右列只放一层。'],
 ['安全拆除','remove',[0,3,1,1,2,0],'上前','只拿掉一箱，保持上面和前面图不变。','中间前排的第二层被更高的后排挡住，拿走它不影响占地。'],
 ['扩建码头','add',[1,1,0,0,2,1],'上前','只加一箱，保持占地和前面图不变。','中间后排可以升高到和前排一样高。'],
 ['双子塔','other',[2,1,1,1,2,1],'上前右','换一种摆法，箱数和三张图都不变。','把两座高塔移到另一条对角线。'],
 ['侧舷信号','draw',[1,1,3,0,2,1],'右','从右面看，画出前后两排的高度。','站到右侧，左边是前排，右边是后排。'],
 ['独立调度','exam',[1,3,2,0,0,1,1,1],'上前','只看蓝图，算出最少和最多各几箱。','先数底层，再按每列的高度算需要补多少。']
]
export function task(i,variant=0){
 const [name,type,source,dirs,title,hint]=missions[i]
 let a=source.slice()
 if(type==='exam'){
  const h=2+variant%2
  a=[[1,3,2,0,0,1,1,1],[0,h,1,1,1,1,2,1],[2,1,0,1,1,3,1,0],[1,2,3,1,0,1,1,0]][variant%4]
 }
 const [lo,hi]=limits(a,dirs.at(-1)==='右'?'右':'前')
 const goal=type==='min'?lo:type==='max'?hi:a
 const start=type==='build'?a.map(()=>0):['min','max'].includes(type)?a.map(n=>+!!n):a.slice()
 return {i,name,type,a,dirs,title,hint,lo,hi,goal,start}
}
export function judge(t,b,answer){
 const {type,a,goal,dirs,lo,hi}=t
 if(type==='draw')return equal(answer,silhouette(a,dirs))?'':'再看看亮格的位置和高度。'
 if(type==='count')return +answer[0]===count(a)?'':'试着沿着每一层数。'
 if(type==='exam')return +answer[0]===count(lo)&&+answer[1]===count(hi)?'':'请对照两种装法。'
 if(b.length!==a.length||b.some(x=>!Number.isInteger(x)||x<0||x>3))return '检查箱子的位置。'
 if(['remove','add'].includes(type)){
  const diff=b.map((x,i)=>x-a[i])
  if(count(diff.map(Math.abs))!==1||count(diff)!==(type==='remove'?-1:1))return '只改变一箱，点还原可重新试。'
 }
 const wrong=[...dirs].filter(k=>!equal(project(b,k),project(a,k)))
 if(wrong.length)return wrong.join('、')+'面图还不一样。'
 if(type==='other'&&(equal(a,b)||count(a)!==count(b)))return '保持总数，试着把高塔换个位置。'
 if(type==='max'&&count(b)<count(goal))return '视图对了，还能藏进更多箱子。'
 if(type==='min'&&count(b)>count(goal))return '视图对了，还能省下箱子。'
 return ''
}
