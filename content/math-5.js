// 苏教版五下（旧版）第五单元 分数加法和减法；第六单元 长方体和正方体、表面涂色的正方体；第七单元 分数乘法；综合复习。原创题目。
(() => {
'use strict'
const {rnd,R,P,N,mix,ink,blue,red,green,gold,pic,T,L,G,C,B,arrow,board,pick,num,table,F,FT,gcd,low,frac}=window.MathKit
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),lcm=(a,b)=>a*b/gcd(a,b)
const co=(lo,hi)=>{let d,n;do{d=R(lo,hi);n=R(1,d-1)}while(gcd(n,d)>1);return [n,d]}
const f=(n,d)=>{const [a,b]=low(n,d);return F(a,b)}
const eqs=(...s)=>pic(s.map((e,i)=>{const w=300/s.length,x=10+w*i+w/2;return Array.isArray(e)?FT(x,46,e[0],e[1],22,e[2]||ink):T(x,56,e,22)}).join(''),92)
// A bar for each whole, cut into d parts: the first x parts yellow, the next y parts pink, o.off of them crossed out.
const cut=(x,y,d,o={})=>{const n=x+y,rows=Math.max(1,Math.ceil(n/d)),h=rows>2?22:34;return pic(range(0,rows-1).map(r=>range(0,d-1).map(i=>{const k=r*d+i,X=20+i*280/d,Y=16+r*(h+8),off=o.off&&k<n&&k>=n-o.off;return B(X,Y,280/d,h,k<x?'#ffd166':k<n?'#ffb3c6':'#fff')+(off?L(X+2,Y+h-3,X+280/d-2,Y+3,red,2.5):'')}).join('')).join('')+(o.t?T(160,16+rows*(h+8)+16,o.t,15,red):''),rows*(h+8)+(o.t?48:24))}
// Two fractions as two bars, each cut in its own way.
const both=(a,b,c,d)=>pic([[a,b,'#ffd166'],[c,d,'#ffb3c6']].map(([n,m,col],r)=>range(0,m-1).map(i=>B(60+i*240/m,16+r*48,240/m,32,i<n?col:'#fff')).join('')+FT(32,30+r*48,n,m,15)).join(''),112)

// 'a/b = x/m', once for each fraction that really changes.
const to=(a,b,c,d,m)=>[[a,b],[c,d]].filter(p=>p[1]!==m).map(([p,q])=>`${F(p,q)} = ${F(p*m/q,m)}`).join('，')
// ---- unit 5 ----
const unlike=(max=30)=>{let a,b,c,d,m;do{[a,b]=co(2,10);[c,d]=co(2,10);m=lcm(b,d)}while(b===d||m>max);return [a,b,c,d,m]}
function add(k){
  if(k===2){let a,b,c;do{b=P([5,7,8,9,10,11,12]);a=R(1,b-1);c=R(1,b-1)}while(a===c);return {q:`算一算：${F(a,b)} + ${F(c,b)}`,pic:cut(a,c,b),...frac(a+c,b,[[a+c,2*b,'分母表示每份的大小，相加时分母<b>不变</b>。'],[Math.abs(a-c),b,'这是加法。']]),steps:[[`两个分数的每份都是 ${F(1,b)}，一样大，可以直接加。`,cut(a,c,b)],[`${a} 个加 ${c} 个，是 ${a+c} 个 ${F(1,b)}。`,cut(a+c,0,b)],[`${F(a,b)} + ${F(c,b)} = ${F(a+c,b)}${gcd(a+c,b)>1?` = ${f(a+c,b)}`:''}，答案是 <b>${f(a+c,b)}</b>。`]]}}
  const [a,b,c,d,m]=unlike(),x=a*m/b,y=c*m/d,st=k===3||k===1,[p,q,w]=P([['看故事书','写字','小时'],['上午修路','下午修路','千米'],['用红布','用蓝布','米']])
  return {q:k===3?`${p} ${F(a,b)} ${w}，${q} ${F(c,d)} ${w}。一共多少${w}？`:k===1?`菜地里，${F(a,b)} 公顷种白菜，${F(c,d)} 公顷种萝卜。两种菜<b>一共</b>种了多少公顷？`:`算一算：${F(a,b)} + ${F(c,d)}`,pic:both(a,b,c,d),...frac(x+y,m,[[a+c,b+d,'不能分子加分子、分母加分母。要先通分。'],[a+c,m,'通分时，分子也要一起变。']]),
    steps:[[(st?'求一共，用加法。':'')+'分母不同，每份<b>不一样大</b>，不能直接加。',both(a,b,c,d)],[`先通分，把每份变得一样大：${to(a,b,c,d,m)}。`,both(x,m,y,m)],[`${F(x,m)} + ${F(y,m)} = ${F(x+y,m)}。`,cut(x,y,m)],[gcd(x+y,m)>1?`约分，得 <b>${f(x+y,m)}</b>。`:`不能再约分，就是 <b>${F(x+y,m)}</b>。`]]}
}
function sub(k){
  if(k===1){const [n,d]=co(3,12);return {q:`算一算：1 - ${F(n,d)}`,pic:cut(d,0,d),...frac(d-n,d,[[n,d,'这是减掉的部分。'],[n-1,d,'1 要看成分母相同的分数再减。']]),steps:[[`把 1 看成 ${F(d,d)}，就是 ${d} 份都在。`,cut(d,0,d)],[`拿走 ${n} 份。`,cut(d,0,d,{off:n})],[`${F(d,d)} - ${F(n,d)} = <b>${F(d-n,d)}</b>。`,cut(d-n,0,d)]]}}
  let a,b,c,d,m,x,y;do{[a,b,c,d,m]=unlike();x=a*m/b;y=c*m/d}while(x<=y)
  if(k===2)return {q:`一个数加上 ${F(c,d)} 等于 ${F(a,b)}。这个数是多少？`,pic:eqs('？','+',[c,d],'=',[a,b]),...frac(x-y,m,[[x+y,m,'要倒着想，用减法。'],[Math.abs(a-c),Math.abs(b-d),'不能分子减分子、分母减分母。']]),steps:[['加上它才等于和，倒回去就要<b>减</b>掉它。',eqs([a,b],'-',[c,d],'=','？')],[`通分：${to(a,b,c,d,m)}。`,both(x,m,y,m)],[`${F(x,m)} - ${F(y,m)} = ${F(x-y,m)}，是 <b>${f(x-y,m)}</b>。`,cut(x,0,m,{off:y})]]}
  const st=k===3;return {q:st?`一根绳子长 ${F(a,b)} 米，用去 ${F(c,d)} 米。还剩多少米？`:`算一算：${F(a,b)} - ${F(c,d)}`,pic:both(a,b,c,d),...frac(x-y,m,[[Math.abs(a-c),Math.abs(b-d),'不能分子减分子、分母减分母。'],[Math.abs(a-c),m,'通分时，分子也要一起变。'],[x+y,m,'这是减法。']]),steps:[[(st?'求还剩多少，用减法。':'')+'每份不一样大，先通分。',both(a,b,c,d)],[`${to(a,b,c,d,m)}。`,both(x,m,y,m)],[`${x} 份拿走 ${y} 份，剩 ${x-y} 份：${F(x-y,m)}。`,cut(x,0,m,{off:y})],[gcd(x-y,m)>1?`约分，得 <b>${f(x-y,m)}</b>。`:`不能再约分，就是 <b>${F(x-y,m)}</b>。`]]}
}
function chain(k){
  let a,b,c,d,m,x,y;do{[a,b,c,d,m]=unlike(24);x=a*m/b;y=c*m/d}while(x+y>=m)
  if(k===1){let p,q,z;do{[p,q]=co(2,9);z=R(1,q-1)}while(z===p||gcd(z,q)>1||m===q);return {q:`怎样简便怎样算：${F(p,q)} + ${F(c,d)} - ${F(p,q)}`,pic:eqs([p,q],'+',[c,d],'-',[p,q]),...frac(c,d,[[2*p*d+c*q,q*d,'最后一个是减，不是加。']]),steps:[['先看有没有<b>一样</b>的数。',eqs([p,q,red],'+',[c,d],'-',[p,q,red])],[`加了 ${F(p,q)}，又减去 ${F(p,q)}，正好抵消。`],[`只剩 <b>${F(c,d)}</b>。先观察，再动笔。`]]}}
  if(k===2){let q,p;do{q=P([5,7,8,9,11]);p=R(1,q-1)}while(gcd(p,q)>1||q===d);return {q:`怎样简便怎样算：${F(p,q)} + ${F(c,d)} + ${F(q-p,q)}`,pic:eqs([p,q],'+',[c,d],'+',[q-p,q]),...frac(d+c,d,[[c,d,'前后两个加起来是 1，不能漏掉。']]),steps:[['找能凑成 <b>1</b> 的两个数。',eqs([p,q,red],'+',[c,d],'+',[q-p,q,red])],[`${F(p,q)} + ${F(q-p,q)} = 1。加法交换律，先算它们。`,cut(p,q-p,q)],[`1 + ${F(c,d)} = <b>${F(d+c,d)}</b>。`,cut(d+c,0,d)]]}}
  const r=m-x-y,st=k===3,it=P([['一块地','种花','种草','种树'],['一本书','第一天看了','第二天看了','还剩'],['一桶水','洗菜用了','浇花用了','还剩']])
  return {q:st?`${it[0]}，${F(a,b)} ${it[1]}，${F(c,d)} ${it[2]}，剩下的${it[3]}。剩下几分之几？`.replace('的还剩。','都留着。'):`算一算：1 - ${F(a,b)} - ${F(c,d)}`,pic:st?cut(x,y,m):eqs('1','-',[a,b],'-',[c,d]),...frac(r,m,[[x+y,m,'这是减去的部分，还要用 1 减。'],[m-x,m,'只减了一个，还要再减一个。']]),steps:[[st?`${it[0]}是单位“1”。剩下 = 1 - ${F(a,b)} - ${F(c,d)}。`:'可以从左往右减，也可以先把减去的合起来。',cut(x,y,m)],[`通分：1 = ${F(m,m)}，${to(a,b,c,d,m)}。`,cut(x,y,m)],[`减去的一共 ${x} + ${y} = ${x+y} 份，剩 ${m} - ${x+y} = ${r} 份。`,cut(x,y,m,{t:`白色的还有 ${r} 份`})],[gcd(r,m)>1?`是 ${F(r,m)}，约分得 <b>${f(r,m)}</b>。`:`不能再约分，就是 <b>${F(r,m)}</b>。`]]}
}
window.addMath({old:1,unit:5,title:'分数加法和减法',realm:'碎晶熔炉',theme:'sky',tint:'ember',
guide:[['异分母相加减','先通分，变成同分母分数，再相加减。'],['为什么要通分','每份一样大，才能合在一起数。'],['简便计算','整数的加法交换律、结合律，对分数同样适用。先找能凑成 1 或能抵消的。']],
list:[{page:76,title:'分数加法',tip:'先让每份一样大',make:add},{page:77,title:'分数减法',tip:'先通分，再看剩几份',make:sub},{page:79,title:'连加连减',tip:'先观察，再动笔',make:chain}]})

// ---- unit 6: boxes ----
const box=(l,w,h,o={})=>{
  const s=Math.min(200/(l+.5*w),112/(h+.4*w)),a=l*s,b=h*s,dx=w*s*.5,dy=w*s*.4,x=160-(a+dx)/2-(o.u?10:0),y=20+dy+b,f=o.fill||{},E=(p,q,c,wd=3.6)=>L(p[0],p[1],q[0],q[1],c,wd)
  const p=[[x,y],[x+a,y],[x+a,y-b],[x,y-b]],q=p.map(([i,j])=>[i+dx,j-dy])
  let r=G([p[3],p[2],q[2],q[3]],f.top||'#e3f1ff')+G([p[1],q[1],q[2],p[2]],f.side||'#9ccbf2')+G(p,f.front||'#bfe0ff')
  if(o.open)r=G([p[3],p[2],q[2],q[3]],'#fff')+G([q[3],q[2],p[2],p[3]],'#dfeaf5')+G([p[1],q[1],q[2],p[2]],'#9ccbf2')+G(p,'#bfe0ff')
  if(o.grid){for(let i=1;i<l;i++)r+=L(x+i*s,y,x+i*s,y-b,blue,1.2)+L(x+i*s,y-b,x+i*s+dx,y-b-dy,blue,1.2);for(let i=1;i<h;i++)r+=L(x,y-i*s,x+a,y-i*s,blue,1.2)+L(x+a,y-i*s,x+a+dx,y-i*s-dy,blue,1.2);for(let i=1;i<w;i++){const t=i/w;r+=L(x+dx*t,y-b-dy*t,x+a+dx*t,y-b-dy*t,blue,1.2)+L(x+a+dx*t,y-dy*t,x+a+dx*t,y-b-dy*t,blue,1.2)}}
  if(o.edge)r+=E(p[0],p[1],red)+E(p[1],q[1],green)+E(p[0],p[3],gold)
  const u=o.u||'',n=o.names||[l,w,h].map(v=>v+(u?' '+u:''))
  return pic(r+(o.bare?'':T(x+a/2,y+17,n[0],14,red)+T(x+a+dx/2+8,y-dy/2+10,n[1],14,green,'start')+T(x-6,y-b/2+5,n[2],14,'#a86f00','end')),y+26)
}
const dims=(lo=2,hi=9)=>{let l,w,h;do{l=R(lo+1,hi);w=R(lo,hi);h=R(lo,hi)}while(l===w||w===h||l===h||l<w);return [l,w,h]}
function know(k){
  const [l,w,h]=dims(3,12)
  if(k===1){const a=R(2,12);return {q:`一个正方体所有棱长的和是 <b>${a*12}</b> 厘米。它的一条棱长多少厘米？`,pic:box(4,4,4,{names:['？','','']}),...num(a,'厘米',[[a*2,'正方体有 12 条棱，不是 6 条。6 是面的个数。'],[a*3,'正方体有 12 条棱，不是 4 条。']]),steps:[['正方体有 <b>12</b> 条棱，每条都一样长。',box(4,4,4,{edge:1,names:['','','']})],['棱长 × 12 = 总和，倒过来用除法。'],[`${a*12} ÷ 12 = <b>${a}</b>（厘米）。`]]}}
  if(k===2){const [n,v,why]=P([['面',6,'前后、左右、上下，一共 3 对。'],['棱',12,'长、宽、高各有 4 条，3 × 4 = 12。'],['顶点',8,'上面 4 个，下面 4 个。']]);return {q:`一个长方体有几个（条）<b>${n}</b>？`,pic:box(6,4,4,{bare:1}),...num(v,'',[6,8,12].filter(z=>z!==v).map(z=>[z,`这是${z===6?'面':z===8?'顶点':'棱'}的数量。`])),steps:[['图上只能看到一部分，后面还有藏起来的。',box(6,4,4,{bare:1})],['分组数，就不会漏。'],[`${why}所以有 <b>${v}</b> 个（条）。`,box(6,4,4,{edge:n==='棱',bare:1})]]}}
  if(k===3){const [nm,x,y]=P([['下',l,w],['前',l,h],['右',w,h]]),fl=nm==='前'?{front:'#ffe08a'}:nm==='右'?{side:'#ffe08a'}:{top:'#ffe08a'};return {q:`这个长方体（单位：厘米）的<b>${nm}面</b>是一个长方形，面积是多少平方厘米？`,pic:box(l,w,h),...num(x*y,'平方厘米',[[l*w,'这是上、下面。'],[l*h,'这是前、后面。'],[w*h,'这是左、右面。']]),steps:[[`先找到${nm}面${nm==='下'?'，它和上面完全一样':''}。`,box(l,w,h,{fill:fl})],[`它的两条边是 ${x} 厘米和 ${y} 厘米。`,box(l,w,h,{fill:fl})],[`${x} × ${y} = <b>${x*y}</b>（平方厘米）。相对的面完全相同。`]]}}
  const t=4*(l+w+h);return {q:`用铁丝做一个长方体框架，长 <b>${l}</b>、宽 <b>${w}</b>、高 <b>${h}</b>（单位：分米）。至少要多少分米铁丝？`,pic:box(l,w,h),...num(t,'分米',[[l+w+h,'这只是一条长、一条宽、一条高。每种都有 4 条。'],[2*(l+w+h),'每种棱有 4 条，不是 2 条。'],[l*w*h,'这是体积。铁丝要算棱的总长。']]),steps:[['铁丝围的是<b>棱</b>。一个顶点出发有三条：长、宽、高。',box(l,w,h,{edge:1})],['长有 4 条，宽有 4 条，高有 4 条。'],[`${l} + ${w} + ${h} = ${l+w+h}，再乘 4。`],[`${l+w+h} × 4 = <b>${t}</b>（分米）。`,box(l,w,h,{edge:1})]]}
}
// Roll a die over the net: six different faces touch the paper only when it folds into a cube.
const roll=(s,x,y)=>{const [b,t,n,so,e,w]=s;return x>0?[e,w,n,so,t,b]:x<0?[w,e,n,so,b,t]:y<0?[n,so,t,b,e,w]:[so,n,b,t,e,w]}
const fold=c=>{const at={},key=p=>p.join(),q=[[c[0],[0,1,2,3,4,5]]];at[key(c[0])]=[0,1];while(q.length){const [p,s]=q.shift();for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[p[0]+x,p[1]+y];if(at[key(n)]||!c.some(z=>key(z)===key(n)))continue;const t=roll(s,x,y);at[key(n)]=[t[0],t[1]];q.push([n,t])}}return c.map(p=>at[key(p)])}
const okNet=c=>new Set(fold(c).map(v=>v[0])).size===6
const hexo=good=>{for(;;){const c=[[0,0]];while(c.length<6){const [x,y]=P(c),[a,b]=P([[1,0],[-1,0],[0,1],[0,-1]]);if(!c.some(p=>p[0]===x+a&&p[1]===y+b))c.push([x+a,y+b])}const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1])),z=c.map(([x,y])=>[x-mx,y-my]).sort((p,q)=>p[1]-q[1]||p[0]-q[0]);if(Math.max(...z.map(p=>p[1]))>3||Math.max(...z.map(p=>p[0]))>4)continue;if(okNet(z)===good)return z}}
const cells=(c,s,x0,y0,o={})=>c.map(([x,y],i)=>B(x0+x*s,y0+y*s,s,s,o.hot?.includes(i)?'#ffe08a':'#bfe0ff',ink)+(o.t?T(x0+x*s+s/2,y0+y*s+s*.68,o.t[i],s*.55,o.hot?.includes(i)?red:ink):'')).join('')
const size=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1]
const mini=(c,o)=>{const [w,h]=size(c),s=27;return `<svg viewBox="0 0 160 120" class="mq-mini">${cells(c,s,80-w*s/2,60-h*s/2,o)}</svg>`}
const wide=(c,o)=>{const [w,h]=size(c),s=36;return pic(cells(c,s,160-w*s/2,12,o),h*s+24)}
function net(k){
  if(k===0||k===2){const good=k===0,a=hexo(good),bad=[];while(bad.length<3){const c=hexo(!good),s=mini(c);bad.some(z=>z[1]===s)||bad.push([c,s])}
    const s=mini(a),opp=good?a:bad[0][0],fo=fold(opp),pair=opp.map((p,i)=>[i,fo.findIndex(v=>v[0]===fo[i][1])]).find(([i,j])=>opp[i][0]===opp[j][0]&&Math.abs(opp[i][1]-opp[j][1])===2||opp[i][1]===opp[j][1]&&Math.abs(opp[i][0]-opp[j][0])===2);return {q:good?'哪一个图形<b>能</b>折成正方体？':'哪一个图形<b>不能</b>折成正方体？',pic:'',type:'pick',pics:true,ans:s,options:mix([s,...bad.map(b=>b[1])]),steps:[['选一个面当<b>底</b>，其他的面在脑子里往上折。',wide(opp,{hot:[0]})],['能折成的：六个面正好围住，没有重叠。中间隔一个的两个面是<b>对面</b>。',wide(opp,{hot:pair})],[good?'不能折成的，会有两个面<b>叠在一起</b>，比如四个挤成“田”字，或者五个连成一排。':'不能折成的，会有两个面<b>叠在一起</b>，盒子就少一个面。',wide(good?bad[0][0]:a)],[good?'这个能折成，选它。':'这个折起来有重叠，选它。',wide(a)]]}}
  const a=hexo(true),t=mix([1,2,3,4,5,6]),fo=fold(a),i=R(0,5),j=fo.findIndex(v=>v[0]===fo[i][1])
  if(k===1)return {q:`把它折成正方体，数字 <b>${t[i]}</b> 的<b>对面</b>是几？`,pic:wide(a,{t}),...num(t[j],'',t.filter((_,n)=>n!==j&&n!==i).slice(0,3).map(v=>[v,'折起来它们是<b>挨着</b>的，不是对面。'])),steps:[[`让 ${t[i]} 当底，对面就是盖子。`,wide(a,{t,hot:[i]})],['同一排里，<b>隔一个</b>的就是对面。拐弯的，就一步一步折。'],[`折起来，和 ${t[i]} 相对的是 <b>${t[j]}</b>。`,wide(a,{t,hot:[i,j]})]]}
  const [l,w,h]=dims(2,6),q=[[l,w],[l,h],[w,h]],n=R(0,2),nm=['上面和下面','前面和后面','左面和右面'];return {q:`做一个长 ${l}、宽 ${w}、高 ${h}（分米）的纸盒，剪出了六块纸板。长 <b>${Math.max(...q[n])}</b>、宽 <b>${Math.min(...q[n])}</b> 的两块，是哪两个面？`,pic:box(l,w,h),...pick(nm[n],...nm.filter((_,z)=>z!==n)),steps:[['每个面都由两条不同的棱围成。',box(l,w,h,{edge:1})],['上下面：长和宽。前后面：长和高。左右面：宽和高。'],[`${q[n].join(' 和 ')} 是${['长和宽','长和高','宽和高'][n]}，所以是<b>${nm[n]}</b>。`,box(l,w,h,{fill:[{top:'#ffe08a'},{front:'#ffe08a'},{side:'#ffe08a'}][n]})]]}
}
function surface(k){
  const [l,w,h]=dims(2,9),a=l*w,b=l*h,c=w*h,t=2*(a+b+c)
  if(k===1){const e=R(2,12);return {q:`一个正方体棱长 <b>${e}</b> 厘米。它的<b>表面积</b>是多少平方厘米？`,pic:box(4,4,4,{names:[e,e,e]}),...num(e*e*6,'平方厘米',[[e*e,'这只是一个面。'],[e*12,'这是棱长的和。'],[e*e*e,'这是体积。'],[e*e*4,'正方体有 6 个面。']]),steps:[['表面积就是六个面的面积<b>总和</b>。',box(4,4,4,{names:[e,e,e]})],[`一个面：${e} × ${e} = ${e*e}。`],[`六个面一样大：${e*e} × 6 = <b>${e*e*6}</b>（平方厘米）。`]]}}
  if(k===2){const e=R(2,10);return {q:`一个正方体的表面积是 <b>${e*e*6}</b> 平方分米。它<b>一个面</b>的面积是多少平方分米？`,pic:box(4,4,4,{names:['？','','']}),...num(e*e,'平方分米',[[e,'这是棱长，题目问一个面的面积。'],[N(e*e*1.5),'正方体有 6 个面，不是 4 个。']]),steps:[['六个面一样大。',box(4,4,4,{bare:1})],['一个面 × 6 = 表面积，倒过来用除法。'],[`${e*e*6} ÷ 6 = <b>${e*e}</b>（平方分米）。`]]}}
  if(k===3){const e=R(2,6);return {q:`两个棱长 <b>${e}</b> 厘米的正方体拼成一个长方体。表面积比原来两个<b>少</b>了多少平方厘米？`,pic:box(2,1,1,{grid:1,names:['','','']}),...num(e*e*2,'平方厘米',[[e*e,'贴在一起的是<b>两个</b>面，一边一个。'],[e*e*10,'这是拼好以后的表面积。']]),steps:[['拼在一起的地方看不见了。',box(2,1,1,{grid:1,names:['','','']})],[`左边少一个面，右边也少一个面，一共少 <b>2</b> 个面。`],[`${e} × ${e} × 2 = <b>${e*e*2}</b>（平方厘米）。`]]}}
  return {q:`长方体长 <b>${l}</b>、宽 <b>${w}</b>、高 <b>${h}</b>（单位：厘米）。表面积是多少平方厘米？`,pic:box(l,w,h),...num(t,'平方厘米',[[a+b+c,'每种面都有 <b>2</b> 个，还要乘 2。'],[l*w*h,'这是体积。'],[4*(l+w+h),'这是棱长的和。']]),steps:[['相对的面完全一样，所以有<b>三对</b>。',box(l,w,h,{fill:{top:'#ffe08a',front:'#ffb3c6',side:'#9ee6c4'}})],[`上面 ${l} × ${w} = ${a}，前面 ${l} × ${h} = ${b}，右面 ${w} × ${h} = ${c}。`,box(l,w,h,{fill:{top:'#ffe08a',front:'#ffb3c6',side:'#9ee6c4'}})],[`三个面的和：${a} + ${b} + ${c} = ${a+b+c}。`],[`每种两个：${a+b+c} × 2 = <b>${t}</b>（平方厘米）。`]]}
}
function open(k){
  const [l,w,h]=dims(2,9),a=l*w,b=l*h,c=w*h
  if(k===1){const n=R(2,6),s=R(1,4),H=R(5,15);return {q:`一根方形烟囱，底面是边长 <b>${s}</b> 分米的正方形，高 <b>${H}</b> 分米，<b>上下都通</b>。做 <b>${n}</b> 根要多少平方分米铁皮？`,pic:box(s,s,Math.min(H,s*4),{open:1,names:[s,s,H]}),...num(s*H*4*n,'平方分米',[[(s*H*4+s*s*2)*n,'上下都通，没有上面和下面。'],[s*H*4,'这是一根的，还要乘 '+n+'。']]),steps:[['上下都通，只有<b>四周</b> 4 个面。',box(s,s,Math.min(H,s*4),{open:1,names:[s,s,H]})],[`一个面：${s} × ${H} = ${s*H}。四个面：${s*H} × 4 = ${s*H*4}。`],[`${n} 根：${s*H*4} × ${n} = <b>${s*H*4*n}</b>（平方分米）。`]]}}
  if(k===2){const [it,f,why]=P([['给教室刷墙（地面不刷）',5,'上面和四周要刷，下面是地面，不刷'],['做一个没有盖的鱼缸',5,'上面是敞开的'],['给长方体饼干盒四周贴一圈商标',4,'上面和下面不贴'],['做一个带盖的纸箱',6,'每个面都要有纸板'],['做一个抽屉',5,'抽屉上面是空的'],['做一节通风管',4,'两头是通的']]);return {q:`${it}，要算<b>几个面</b>的面积？`,pic:'',...num(f,'个',[4,5,6].filter(v=>v!==f).map(v=>[v,'在脑子里转一圈，看看哪些面有、哪些面没有。'])),steps:[['长方体一共 6 个面：上、下、前、后、左、右。',box(6,4,4,{bare:1})],['生活里不一定都要算，先想实际的样子。'],[`${why}，所以算 <b>${f}</b> 个面。`]]}}
  if(k===3){const L1=R(7,9),W=R(5,6),H=3,d=R(8,20),t=L1*W+2*(L1*H+W*H)-d;return {q:`教室长 <b>${L1}</b> 米、宽 <b>${W}</b> 米、高 <b>${H}</b> 米。粉刷屋顶和四面墙，扣除门窗 <b>${d}</b> 平方米。要刷多少平方米？`,pic:box(L1,W,H),...num(t,'平方米',[[t+d,'门窗不刷，还要减去 '+d+'。'],[t+L1*W,'地面不刷，屋顶只算一次。']]),steps:[['要刷：屋顶 1 个、墙 4 个。<b>地面不刷</b>。',box(L1,W,H,{fill:{top:'#ffe08a'}})],[`屋顶：${L1} × ${W} = ${L1*W}。`],[`四面墙：${L1*H} × 2 = ${L1*H*2}，${W*H} × 2 = ${W*H*2}。`],[`${L1*W} + ${L1*H*2} + ${W*H*2} - ${d} = <b>${t}</b>（平方米）。`]]}}
  const t=a+2*(b+c);return {q:`做一个<b>没有盖</b>的长方体玻璃鱼缸，长 <b>${l}</b>、宽 <b>${w}</b>、高 <b>${h}</b>（分米）。至少要多少平方分米玻璃？`,pic:box(l,w,h,{open:1}),...num(t,'平方分米',[[t+a,'没有盖，上面不用算。'],[l*w*h,'这是体积，玻璃要算面积。'],[t-a,'底面还是要有的。']]),steps:[['没有盖，只有 <b>5</b> 个面：底面 1 个，四周 4 个。',box(l,w,h,{open:1})],[`底面：${l} × ${w} = ${a}（只算一次）。`],[`前后：${b} × 2 = ${b*2}。左右：${c} × 2 = ${c*2}。`],[`${a} + ${b*2} + ${c*2} = <b>${t}</b>（平方分米）。`]]}
}
function units(k){
  if(k===1){const [s,a,...x]=P([['一块橡皮的体积约是 8','立方厘米','立方分米','立方米'],['一个粉笔盒的体积约是 1','立方分米','立方厘米','立方米'],['一台冰箱的体积约是 1','立方米','立方分米','立方厘米'],['一瓶矿泉水约有 550','毫升','升','立方米'],['一桶花生油约有 5','升','毫升','立方米'],['一粒骰子的体积约是 1','立方厘米','立方分米','立方米'],['一个热水瓶约能装水 2','升','毫升','立方厘米'],['一间教室的体积约是 180','立方米','立方分米','立方厘米']]);return {q:`${s}（　）。填哪个单位合适？`,pic:'',...pick(a,...x),steps:[['记住三个“1”的大小。',pic(B(30,96,10,10)+T(40,134,'1 立方厘米',12)+T(40,150,'手指尖',12)+B(110,66,40,40)+T(130,134,'1 立方分米',12)+T(130,150,'粉笔盒',12)+B(210,16,90,90)+T(255,134,'1 立方米',12)+T(255,150,'大洗衣机箱',12),162)],['装水、装油常用升和毫升。1 升就是 1 立方分米，1 毫升就是 1 立方厘米。'],[`和它们比一比，用<b>${a}</b>合适。`]]}}
  if(k===2){const n=R(2,9);return {q:`把 <b>${n}</b> 个棱长 1 分米的正方体木块，全部切成棱长 1 厘米的小方块。一共能切多少块？`,pic:box(4,4,4,{names:['1 分米','1 分米','1 分米']}),...num(n*1000,'块',[[n*100,'100 是<b>面积</b>单位的进率。'],[n*10,'10 是<b>长度</b>单位的进率。'],[1000,'这是一个木块切成的，还要乘 '+n+'。']]),steps:[['1 分米 = 10 厘米，每条棱都能切成 10 份。',box(10,10,10,{grid:1,names:['10 厘米','10 厘米','10 厘米']})],['一个木块：10 × 10 × 10 = 1000。所以 1 立方分米 = 1000 立方厘米。'],[`${n} 个：1000 × ${n} = <b>${n*1000}</b>（块）。`]]}}
  const up=k===3,[b,s]=P([['立方米','立方分米'],['立方分米','立方厘米'],['升','毫升']]),v=N(R(11,99)/10),x=N(v*1000);return {q:up?`<b>${x}</b> ${s} =（　）${b}`:`<b>${v}</b> ${b} =（　）${s}`,pic:'',...num(up?v:x,b===''?'':up?b:s,up?[[N(x/100),'体积单位的进率是 <b>1000</b>。'],[N(x*1000),'换成大单位，数要变小。']]:[[N(v*100),'100 是面积单位的进率，体积是 <b>1000</b>。'],[N(v*10),'体积单位的进率是 <b>1000</b>。'],[N(v/1000),'换成小单位，数要变大。']]),steps:[[`1 ${b} = <b>1000</b> ${s}。`,board([[`1 ${b} = 1000 ${s}`,ink,20]])],[up?'小单位换成大单位，<b>除以</b> 1000，小数点向左移三位。':'大单位换成小单位，<b>乘</b> 1000，小数点向右移三位。'],[up?`${x} ÷ 1000 = <b>${v}</b>。`:`${v} × 1000 = <b>${x}</b>。`]]}
}
function volume(k){
  const [l,w,h]=dims(2,6),v=l*w*h
  if(k===1){const e=R(2,10);return {q:`一个正方体棱长 <b>${e}</b> 分米。体积是多少立方分米？`,pic:box(4,4,4,{names:[e,e,e]}),...num(e**3,'立方分米',[[e*3,`${e}³ 是 3 个 ${e} 相<b>乘</b>，不是 ${e} × 3。`],[e*e*6,'这是表面积。'],[e*e,'这是一个面的面积。']]),steps:[['正方体的长、宽、高都一样。',box(4,4,4,{names:[e,e,e]})],['体积 = 棱长 × 棱长 × 棱长。'],[`${e} × ${e} × ${e} = <b>${e**3}</b>（立方分米）。`]]}}
  if(k===2){const s=R(6,40),H=R(2,15);return {q:`一个长方体的体积是 <b>${s*H}</b> 立方厘米，底面积是 <b>${s}</b> 平方厘米。高是多少厘米？`,pic:box(5,4,5,{fill:{top:'#ffe08a'},names:['底面积 '+s,'','？']}),...num(H,'厘米',[[s*H-s,'体积是底面积<b>乘</b>高。'],[s*s*H,'要倒着算，用除法。']]),steps:[['底面积就是一层有多少，高就是有几层。',box(5,4,5,{grid:1,names:['','','？']})],['底面积 × 高 = 体积。'],[`${s*H} ÷ ${s} = <b>${H}</b>（厘米）。`]]}}
  if(k===3){const L1=R(3,8)*10,W=R(2,5)*10,H=R(2,4)*10,up=R(1,4),g=L1*W*up;return {q:`长方体水箱从里面量，长 <b>${L1}</b> 厘米、宽 <b>${W}</b> 厘米。放进一块石头，完全没入，水面<b>上升 ${up}</b> 厘米（水没有溢出）。石头的体积是多少立方厘米？`,pic:pic(B(60,20,200,110,'#fff')+B(60,64,200,66,'#7fc4f5')+B(60,48,200,16,'#ffe08a',gold)+C(160,112,16,'#9aa5b1',ink)+T(272,62,'升 '+up,14,red,'start')+T(160,150,L1+' 厘米',14),162),...num(g,'立方厘米',[[L1*W,'这是底面积，还要乘上升的高度。'],[L1*W*H,'不用水箱的高，只看上升的那一层。']]),steps:[['石头占了地方，把水挤高了。上升的那层水 = <b>石头的体积</b>。',null],[`上升的水是一个长方体：长 ${L1}、宽 ${W}、高 ${up}。`],[`${L1} × ${W} × ${up} = <b>${g}</b>（立方厘米）。`]].map(([a,b])=>[a,b])}}
  return {q:`用 1 立方厘米的小方块摆成这个长方体，长 <b>${l}</b>、宽 <b>${w}</b>、高 <b>${h}</b>（厘米）。体积是多少立方厘米？`,pic:box(l,w,h,{grid:1}),...num(v,'立方厘米',[[l*w,'这只是<b>一层</b>，还要乘层数。'],[l+w+h,'体积是相乘，不是相加。'],[2*(l*w+l*h+w*h),'这是表面积。']]),steps:[[`一行摆 ${l} 个，摆 ${w} 行，一层有 ${l} × ${w} = ${l*w} 个。`,box(l,w,1,{grid:1})],[`一共摆 <b>${h}</b> 层。`,box(l,w,h,{grid:1})],[`${l*w} × ${h} = <b>${v}</b>。所以体积 = 长 × 宽 × 高。`]]}
}
const lacquer=(n,hot)=>{const s=112/(n*1.4),x=160-n*s*.75,y=136,dx=s*.5,dy=s*.4,col=q=>q===hot?'#ff9f5a':'#e3f1ff',on=(a,b)=>1+(a===0||a===n-1)+(b===0||b===n-1);let o=''
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){o+=G([[x+i*s+j*dx,y-n*s-j*dy],[x+(i+1)*s+j*dx,y-n*s-j*dy],[x+(i+1)*s+(j+1)*dx,y-n*s-(j+1)*dy],[x+i*s+(j+1)*dx,y-n*s-(j+1)*dy]],col(on(i,j)),ink)
    o+=G([[x+n*s+i*dx,y-i*dy-j*s],[x+n*s+(i+1)*dx,y-(i+1)*dy-j*s],[x+n*s+(i+1)*dx,y-(i+1)*dy-(j+1)*s],[x+n*s+i*dx,y-i*dy-(j+1)*s]],col(on(i,j)),ink)+B(x+i*s,y-(j+1)*s,s,s,col(on(i,j)),ink)}
  return pic(o,150)}
function paint(k){
  const n=R(3,6),m=n-2,want=[2,3,1,0][k],ans=want===3?8:want===2?12*m:want===1?6*m*m:m**3
  const why={3:['三面涂色的在<b>顶点</b>上。','正方体有 8 个顶点。',`不管切多细，都是 <b>8</b> 个。`],2:['两面涂色的在<b>棱</b>上，去掉两头的顶点。',`每条棱上有 ${n} - 2 = ${m} 个，一共 12 条棱。`,`${m} × 12 = <b>${ans}</b>（个）。`],1:['一面涂色的在<b>面的中间</b>，去掉四周一圈。',`每个面中间有 ${m} × ${m} = ${m*m} 个，一共 6 个面。`,`${m*m} × 6 = <b>${ans}</b>（个）。`],0:['没有涂色的<b>藏在里面</b>，剥掉外面一层就看见了。',`里面是一个每边 ${n} - 2 = ${m} 个的小正方体。`,`${m} × ${m} × ${m} = <b>${ans}</b>（个）。`]}[want]
  return {q:`正方体表面涂满颜色，每条棱平均切成 <b>${n}</b> 份，切成小正方体。<b>${['没有','一面','两面','三面'][want]}</b>涂色的有几个？`,pic:lacquer(n,9),...num(ans,'个',[[8,'这是三面涂色的个数。'],[12*m,'这是两面涂色的个数。'],[6*m*m,'这是一面涂色的个数。'],[m**3,'这是没有涂色的个数。'],[n**3,'这是小正方体的总数。']]),steps:[[why[0],want?lacquer(n,want):lacquer(m<2?1:m,9)],[why[1],want?lacquer(n,want):null],[why[2],want?lacquer(n,want):null]]}
}
window.addMath({old:1,unit:6,title:'长方体和正方体',realm:'魔方要塞',theme:'harbor',tint:'sunset',
guide:[['认识','都有 6 个面、12 条棱、8 个顶点。长方体相对的面完全相同。'],['表面积','长方体：（长 × 宽 + 长 × 高 + 宽 × 高）× 2。正方体：棱长 × 棱长 × 6。先想要算几个面。'],['体积','长方体：长 × 宽 × 高。正方体：棱长 × 棱长 × 棱长。也都等于底面积 × 高。'],['单位','1 立方米 = 1000 立方分米，1 立方分米 = 1000 立方厘米。1 升 = 1 立方分米。']],
list:[{page:81,title:'面、棱、顶点',tip:'长、宽、高各有 4 条',make:know},{page:83,title:'展开图',tip:'选一个面当底，往上折',make:net},{page:86,title:'表面积',tip:'三对面，每对一样大',make:surface},{page:88,title:'几个面的面积',tip:'先想实际有几个面',make:open},{page:91,title:'体积单位和进率',tip:'相邻体积单位进率是 1000',make:units},{page:95,title:'体积计算',tip:'一层几个，有几层',make:volume},{page:106,title:'表面涂色的正方体',tip:'顶点三面，棱上两面，面上一面',make:paint}]})

// ---- unit 7 ----
const area=(a,b,c,d)=>{const w=220,h=110;let s='';for(let i=0;i<b;i++)for(let j=0;j<d;j++)s+=B(50+i*w/b,12+j*h/d,w/b,h/d,i<a&&j<c?'#ff9f5a':i<a?'#ffe9a8':'#fff');return pic(s+T(160,140,`橙色：${a*c} 格，一共 ${b*d} 格`,14,red),152)}
function byWhole(k){
  let n,d,m;do{[n,d]=co(3,12);m=R(2,9)}while(n*m>4*d||m===d)
  if(k===1){const [x,y]=co(3,9),z=y*R(2,5);return {q:`算一算：<b>${z}</b> × ${F(x,y)}`,pic:eqs(z,'×',[x,y]),...frac(z*x,y,[[z*x,z*y,'整数只和<b>分子</b>相乘，分母不变。'],[z*y,x,'分子和分母看反了。']]),steps:[[`先看能不能约分：${z} 和分母 ${y} 可以同时除以 ${y}。`,eqs(z,'×',[x,y])],[`${z} ÷ ${y} = ${z/y}，分母变成 1。`],[`${z/y} × ${x} = <b>${z*x/y}</b>。先约分，数小更好算。`]]}}
  if(k===2){return {q:`<b>${m}</b> 个 ${F(n,d)} 相加，写成乘法再算出来，得多少？`,pic:cut(n*m,0,d),...frac(n*m,d,[[n+m,d,'几个相同的数相加，要用乘法。'],[n*m,d*m,'分母不变。']]),steps:[[`${m} 个相同的数相加，可以写成 ${F(n,d)} × ${m}。`],[`一个有 ${n} 份，${m} 个就有 ${n} × ${m} = ${n*m} 份。`,cut(n*m,0,d)],[`每份是 ${F(1,d)}，所以是 ${F(n*m,d)}${gcd(n*m,d)>1?`，约分得 ${f(n*m,d)}`:''}。答案 <b>${f(n*m,d)}</b>。`]]}}
  const st=k===3,it=P([['做一朵绸花用','米','朵'],['一瓶果汁有','升','瓶'],['一袋糖重','千克','袋']]);return {q:st?`${it[0]} ${F(n,d)} ${it[1]}，<b>${m}</b> ${it[2]}一共多少${it[1]}？`:`算一算：${F(n,d)} × <b>${m}</b>`,pic:cut(n,0,d),...frac(n*m,d,[[n*m,d*m,'分母表示每份的大小，<b>不变</b>。只有份数变多。'],[n+m,d,'这是乘法，不是加法。']]),steps:[[`${F(n,d)} × ${m}，就是 ${m} 个 ${F(n,d)}。`,cut(n,0,d)],[`分子乘 ${m}，分母不变：${n} × ${m} = ${n*m}，得 ${F(n*m,d)}。`,cut(n*m,0,d)],[gcd(n*m,d)>1?`约分，得 <b>${f(n*m,d)}</b>。计算前先约分更简便。`:`不能再约分，就是 <b>${F(n*m,d)}</b>。`]]}
}
const part=(n,d,all,q)=>pic(range(0,d-1).map(i=>B(20+i*280/d,40,280/d,36,i<n?'#ffd166':'#fff')).join('')+T(160,28,'一共 '+all,15)+T(20+140*n/d,98,q,15,red),110)
function ofIt(k){
  const [n,d]=co(3,9),u=R(2,12),all=d*u,it=P([['朵花','红花','其他花'],['棵树','梨树','其他树'],['本书','故事书','其他书']]),un=it[0][0]
  if(k===1)return {q:`一共 <b>${all}</b> ${it[0]}，${it[1]}占 ${F(n,d)}，其余是${it[2]}。<b>${it[2]}</b>有多少${un}？`,pic:part(n,d,all,it[1]),...num(all-n*u,un,[[n*u,`这是${it[1]}的数量，还要用总数减。`],[u,'这是 1 份的数量。']]),steps:[[`把 ${all} 平均分成 ${d} 份，1 份是 ${all} ÷ ${d} = ${u}。`,part(n,d,all,it[1])],[`${it[1]}：${u} × ${n} = ${u*n}。`],[`${it[2]}：${all} - ${u*n} = <b>${all-n*u}</b>（${un}）。`]]}
  if(k===2){const more=rnd()<.5;return {q:`红花 <b>${all}</b> 朵，黄花比红花<b>${more?'多':'少'}</b> ${F(n,d)}。黄花比红花${more?'多':'少'}多少朵？`,pic:part(n,d,all,(more?'多':'少')+'这些'),...num(n*u,'朵',[[more?all+n*u:all-n*u,'这是黄花的朵数。题目只问'+(more?'多':'少')+'<b>多少朵</b>。'],[u,'这是 1 份的数量。']]),steps:[[`“${more?'多':'少'} ${F(n,d)}”是说：${more?'多':'少'}的部分是<b>红花</b>的 ${F(n,d)}。`,part(n,d,all,'')],[`求 ${all} 的 ${F(n,d)}，用乘法。`],[`${all} × ${F(n,d)}：${all} ÷ ${d} = ${u}，${u} × ${n} = <b>${n*u}</b>（朵）。`,part(n,d,all,(more?'多':'少')+' '+n*u)]]}}
  if(k===3){const [s,t,r]=P([['小时','分',60],['千克','克',1000],['米','厘米',100]]);let a,b;do{[a,b]=co(2,10)}while(r%b);return {q:`${F(a,b)} ${s} =（　）${t}`,pic:part(a,b,`1 ${s} = ${r} ${t}`,'？'),...num(r*a/b,t,[[r/b,'这是 '+f(1,b)+' 的，要取 '+a+' 份。']]),steps:[[`1 ${s} = ${r} ${t}，就是求 ${r} 的 ${F(a,b)}。`,part(a,b,r+' '+t,'？')],[`1 份：${r} ÷ ${b} = ${r/b}。`],[`${a} 份：${r/b} × ${a} = <b>${r*a/b}</b>（${t}）。`]]}}
  return {q:`一共 <b>${all}</b> ${it[0]}，${it[1]}占 ${F(n,d)}。${it[1]}有多少${un}？`,pic:part(n,d,all,'？'),...num(n*u,un,[[u,`这只是 1 份，${it[1]}有 ${n} 份。`],[all-n*u,`这是剩下的数量。`]]),steps:[[`求一个数的<b>几分之几</b>是多少，用乘法：${all} × ${F(n,d)}。`,part(n,d,all,'？')],[`平均分成 ${d} 份，1 份是 ${all} ÷ ${d} = ${u}。`,part(1,d,all,u)],[`${n} 份是 ${u} × ${n} = <b>${n*u}</b>（${un}）。`,part(n,d,all,n*u)]]}
}
function byFrac(k){
  let a,b,c,d;do{[a,b]=co(2,7);[c,d]=co(2,7)}while(k===1&&gcd(a,d)*gcd(b,c)===1)
  if(k===2){const big=rnd()<.5,x=R(12,60),[p,q]=co(2,9),[m,n]=big?[q,p]:[p,q];return {q:`不计算，${x} × ${F(m,n)} 的积和 ${x} 比，哪个大？`,pic:'',...pick(big?'积比 '+x+' 大':'积比 '+x+' 小',big?'积比 '+x+' 小':'积比 '+x+' 大','一样大'),steps:[[`${x} × 1 还是 ${x}。所以先看另一个因数和 <b>1</b> 比。`],[`${F(m,n)} ${big?'大于':'小于'} 1。`,cut(m,0,n)],[`乘一个${big?'大于':'小于'} 1 的数，积就<b>比 ${x} ${big?'大':'小'}</b>。`]]}}
  const st=k===3;return {q:st?`一块地有 ${F(a,b)} 公顷，其中 ${F(c,d)} 种玉米。玉米地有多少公顷？`:`算一算：${F(a,b)} × ${F(c,d)}`,pic:st?cut(a,0,b):eqs([a,b],'×',[c,d]),...frac(a*c,b*d,[[a*d,b*c,'分子乘分子，分母乘分母，不要交叉乘。'],[a*d+b*c,b*d,'这是乘法，不用通分。']]),steps:[[`先画出 ${F(a,b)}，竖着分成 ${b} 份取 ${a} 份。`,cut(a,0,b)],[`再取它的 ${F(c,d)}：横着分成 ${d} 份，取 ${c} 份。`,area(a,b,c,d)],[`分子相乘 ${a} × ${c} = ${a*c}，分母相乘 ${b} × ${d} = ${b*d}，得 ${F(a*c,b*d)}。`,area(a,b,c,d)],[gcd(a*c,b*d)>1?`约分，得 <b>${f(a*c,b*d)}</b>。先交叉约分再乘，更简便。`:`不能再约分，就是 <b>${F(a*c,b*d)}</b>。`]]}
}
function steps3(k){
  const [a,b]=co(2,6),[c,d]=co(2,6),u=R(2,6),all=b*d*u,mid=a*d*u,end=a*c*u
  if(k===1){let p,q,r,s;do{[p,q]=co(2,7);[r,s]=co(2,7)}while(q===s);const m=R(2,4)*q;return {q:`算一算：${F(p,q)} × ${m} × ${F(r,s)}`,pic:eqs([p,q],'×',m,'×',[r,s]),...frac(p*m*r,q*s,[[p*m*r,q*s*m,'整数只和分子相乘。'],[p*m,q,'还有一个 '+f(r,s)+' 没有乘。']]),steps:[['连乘可以一起看，先约分。',eqs([p,q],'×',m,'×',[r,s])],[`${m} 和分母 ${q} 约分：${m} ÷ ${q} = ${m/q}。`],[`剩下 ${p} × ${m/q} = ${p*m/q}，再乘 ${F(r,s)}，得 ${F(p*m/q*r,s)}。`],[`写成最简：<b>${f(p*m*r,q*s)}</b>。`]]}}
  if(k===2)return {q:`六年级有 <b>${all}</b> 人，五年级人数是六年级的 ${F(a,b)}，四年级人数是<b>五年级</b>的 ${F(c,d)}。四年级是六年级的几分之几？`,pic:'',...frac(a*c,b*d,[[c,d,'这是和五年级比，不是和六年级比。'],[a*d+b*c,b*d,'要用乘法，不是加法。']]),steps:[[`五年级 = 六年级 × ${F(a,b)}。`,cut(a,0,b)],[`四年级 = 五年级 × ${F(c,d)}，就是六年级的 ${F(a,b)} 的 ${F(c,d)}。`,area(a,b,c,d)],[`${F(a,b)} × ${F(c,d)} = <b>${f(a*c,b*d)}</b>。`]]}
  const it=k===3?['一本书','页','第一天看了全书','第二天看了第一天']:['果园里有果树','棵','苹果树占全部','红苹果树占苹果树'];return {q:k===3?`一本书 <b>${all}</b> 页，第一天看了全书的 ${F(a,b)}，第二天看的是<b>第一天</b>的 ${F(c,d)}。第二天看了多少页？`:`果园有 <b>${all}</b> 棵果树，苹果树占 ${F(a,b)}，苹果树里的 ${F(c,d)} 是红苹果树。红苹果树有多少棵？`,pic:part(a,b,all,k===3?'第一天':'苹果树'),...num(end,it[1],[[mid,`这是${k===3?'第一天看的':'苹果树的'}数量，还差一步。`],[all*c/d,`${F(c,d)} 是${k===3?'第一天':'苹果树'}的，不是全部的。`]]),steps:[['每一步先问：是<b>谁</b>的几分之几？',part(a,b,all,k===3?'第一天':'苹果树')],[`${k===3?'第一天':'苹果树'}：${all} × ${F(a,b)}，${all} ÷ ${b} = ${all/b}，${all/b} × ${a} = ${mid}。`],[`${k===3?'第二天':'红苹果树'}：${mid} × ${F(c,d)}，${mid} ÷ ${d} = ${mid/d}，${mid/d} × ${c} = <b>${end}</b>（${it[1]}）。`,part(c,d,mid,end)]]}
}
function flip(k){
  const [n,d]=co(2,12),m=R(2,20)
  if(k===1)return {q:`<b>${m}</b> 的倒数是多少？`,pic:'',...frac(1,m,[[m,1,'它自己乘自己不等于 1。']]),steps:[['乘积是 <b>1</b> 的两个数互为倒数。'],[`整数可以看成分母是 1：${m} 就是 ${F(m,'1')}。`,eqs(m,'=',[m,'1'])],[`分子、分母调换位置，是 <b>${F(1,m)}</b>。`,eqs(m,'×',[1,m],'=',1)]]}
  if(k===2){const v=P([[.5,1,2],[.2,1,5],[.25,1,4],[.4,2,5],[.6,3,5],[.75,3,4],[.8,4,5],[.7,7,10],[.3,3,10]]);return {q:`<b>${v[0]}</b> 的倒数是多少？`,pic:'',...frac(v[2],v[1],[[v[1],v[2],'这是把小数化成分数，还没有调换位置。']]),steps:[['小数先化成最简分数。'],[`${v[0]} = ${F(v[1],v[2])}。`,cut(v[1],0,v[2])],[`调换位置，是 <b>${F(v[2],v[1])}</b>。`,eqs([v[1],v[2]],'×',[v[2],v[1]],'=',1)]]}}
  if(k===3){const [s,a,w]=P([['1 的倒数是 1','对','1 × 1 = 1'],['0 没有倒数','对','0 乘任何数都得 0，得不到 1'],['真分数的倒数一定大于 1','对','分子小分母大，调换以后分子大'],['所有的数都有倒数','错','0 没有倒数'],['假分数的倒数一定小于 1','错','分子分母相等时，倒数等于 1'],['两个数相加得 1，它们互为倒数','错','倒数看<b>乘积</b>，不看和'],['一个数的倒数一定比它小','错','比如二分之一的倒数是 2，变大了']]);return {q:`“${s}。”这句话对吗？`,pic:'',...pick(a,a==='对'?'错':'对'),steps:[['先想倒数的意思：<b>乘积是 1</b> 的两个数互为倒数。'],['举例子试一试，也想想特别的数：0 和 1。'],[`${w}，所以是<b>${a}</b>的。`]]}}
  return {q:`${F(n,d)} 的<b>倒数</b>是多少？`,pic:'',...frac(d,n,[[n,d,'要调换分子和分母的位置。'],[d-n,d,'倒数看乘积是不是 1，不是和是不是 1。']]),steps:[['乘积是 <b>1</b> 的两个数互为倒数。',eqs([n,d],'×','？','=',1)],['把分子、分母<b>调换位置</b>，乘起来上下就一样了。'],[`是 <b>${F(d,n)}</b>。检查：分子、分母都是 ${n*d}，等于 1。`,eqs([n,d],'×',[d,n],'=',1)]]}
}
window.addMath({old:1,unit:7,title:'分数乘法',realm:'倍影回廊',theme:'aurora',tint:'forest',
guide:[['分数乘整数','分子和整数相乘，分母不变。能约分的先约分。'],['求一个数的几分之几','用乘法。先找清楚是“谁”的几分之几。'],['分数乘分数','分子相乘的积做分子，分母相乘的积做分母。'],['倒数','乘积是 1 的两个数互为倒数。0 没有倒数，1 的倒数是 1。']],
list:[{page:108,title:'分数乘整数',tip:'份数变多，每份大小不变',make:byWhole},{page:109,title:'求一个数的几分之几',tip:'先求 1 份，再求几份',make:ofIt},{page:113,title:'分数乘分数',tip:'分子乘分子，分母乘分母',make:byFrac},{page:115,title:'分数连乘',tip:'每一步都问：是谁的几分之几',make:steps3},{page:117,title:'倒数',tip:'乘积是 1',make:flip}]})

// ---- review: five fields, drawn from every unit of the volume ----
const from=(n,...at)=>at.map(m=>({u:'sj-old-5b-m'+n,m})),any=list=>k=>{const q=P(list);return {...window.MathData[q.u][q.m].make(k),from:{...q,k}}}
window.addMath({old:1,unit:9,title:'综合复习',realm:'星辰王座',tint:'sunset',
guide:[['复习办法','每一关都从学过的母题里出题，以前错过的会先考。做错了先看讲解，再重做。']],
list:[{page:120,title:'方程',tip:'先说清谁和谁相等',make:any(from(1,0,1,2,3,4,5,6))},{page:'复习',title:'分数的认识',tip:'分母看一共几份',make:any(from(4,0,1,2,3,4,5,6,7))},{page:'复习',title:'分数的计算',tip:'加减先通分，乘法先约分',make:any([...from(5,0,1,2),...from(7,0,2,4)])},{page:'复习',title:'分数的应用',tip:'先找单位“1”',make:any([...from(7,1,3),...from(5,2),...from(4,2)])},{page:'复习',title:'长方体和正方体',tip:'先想算几个面，还是有几层',make:any(from(6,0,1,2,3,4,5,6))},{page:'复习',title:'折线统计图',tip:'先看图例和单位',make:any(from(2,0,1,2,3))}]})
})()
