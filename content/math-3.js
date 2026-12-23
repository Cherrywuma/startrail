// 苏教版五上 第六单元 因数与倍数；第七单元 用字母表示数量关系（一）、钉子板上的多边形；第八单元 观察物体（三）；期末复习。原创题目。
(() => {
'use strict'
const {rnd,R,P,N,mix,ink,blue,red,green,gold,pic,T,L,G,C,B,arrow,board,pick,num,table}=window.MathKit
const sum=a=>a.reduce((x,y)=>x+y,0),range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const fac=n=>range(1,n).filter(i=>n%i===0),gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b),prime=n=>fac(n).length===2
const key=a=>a.map(Number).sort((x,y)=>x-y).join()
const multi=(ok,bad)=>({type:'multi',ans:key(ok),options:mix([...ok,...bad]).map(String)})
const tiles=(l,hot=()=>0,per=6)=>pic(l.map((v,i)=>B(14+i%per*(292/per),14+Math.floor(i/per)*38,292/per-5,32,hot(v)?'#ffe08a':'#e3f1ff',hot(v)?gold:blue)+T(12+(i%per+.5)*(292/per),36+Math.floor(i/per)*38,v,17,hot(v)?red:ink)).join(''),Math.ceil(l.length/per)*38+26)
const pairs=n=>fac(n).filter(a=>a*a<=n).map(a=>[a,n/a])
const pairBoard=n=>board(pairs(n).map(([a,b])=>`${a} × ${b} = ${n}`))
// Dots laid out as a rectangle: a pair of factors is a way to line them up.
const block=(a,b,c='#7fc4f5')=>{const s=Math.min(24,280/b,130/a);return Array.from({length:a*b},(_,i)=>C(160-(b-1)*s/2+i%b*s,24+Math.floor(i/b)*s,s*.38,c,blue)).join('')}
const rows=(a,b)=>pic(block(a,b)+T(160,184,`${a} 行，每行 ${b} 个`,14),194)
function factor(k){
  const n=P([12,16,18,20,24,28,30,32,36]),f=fac(n),ps=pairs(n),[pa,pb]=ps[ps.length-1]
  const steps=[['因数就是能把它<b>整整齐齐排完</b>的数。',rows(pa,pb)],['从 1 开始，一对一对地找，就不会漏。',pairBoard(n)],[`${n} 的因数有：<b>${f.join('、')}</b>。`,tiles(f,()=>1)]]
  if(k===1)return {q:`<b>${n}</b> 一共有几个因数？`,pic:rows(pa,pb),...num(f.length,'个',[[ps.length,'这是有几对。一对里有两个因数。'],[f.length-1,'漏了一个。1 和它自己也是因数。'],[f.length-2,'别忘了 1 和它自己。']]),steps:[...steps,[Math.sqrt(n)%1?`${ps.length} 对，每对 2 个，一共 <b>${f.length}</b> 个。`:`${Math.sqrt(n)} × ${Math.sqrt(n)} 是同一个数，只算一次，一共 <b>${f.length}</b> 个。`]]}
  if(k===2)return {q:`一个数的因数从小到大排：<b>${f.slice(0,3).join('、')}、……、${n}</b>。这个数是多少？`,pic:'',...num(n,'',[[n*2,'一个数最大的因数就是它自己。']]),steps:[['每个数都能被自己整除：它 × 1 = 它。',board([`1 × ${n} = ${n}`])],['所以<b>最大的因数就是它自己</b>，最小的因数是 1。',tiles(f,v=>v===n||v===1)],[`最大的因数是 ${n}，这个数就是 <b>${n}</b>。`]]}
  if(k===3){const w=f.length-2;return {q:`<b>${n}</b> 名同学排队做操，每排人数一样多。不能只排 1 排，也不能每排只有 1 人。有几种排法？`,pic:rows(pa,pb),...num(w,'种',[[f.length,'要去掉只排 1 排和每排 1 人这两种。'],[w/2,'2 排每排几人，和几排每排 2 人，是两种排法。']]),steps:[['每排人数 × 排数 = 总人数，所以就是找<b>因数</b>。',rows(pa,pb)],[`${n} 的因数有 ${f.length} 个：${f.join('、')}。`,tiles(f,v=>v!==1&&v!==n)],[`去掉 1 和 ${n}，还有 <b>${w}</b> 种。`]]}}
  const bad=mix(range(2,n-1).filter(i=>n%i)).slice(0,3),ok=mix(f).slice(0,5);return {q:`把 <b>${n}</b> 的因数<b>全部</b>点亮。`,pic:rows(pa,pb),...multi(ok,bad),steps:[...steps,[`${bad.map(b=>`${n} ÷ ${b} 有余数`).join('，')}，都不是。`,tiles([...ok,...bad].sort((a,b)=>a-b),v=>n%v===0)]]}
}
function multiple(k){
  const a=R(3,9),line=(m,hot)=>pic(L(16,80,304,80,ink,2.5)+range(0,m).map(i=>C(20+280*i/m,80,5,i===hot?red:blue)+T(20+280*i/m,108,i*a,13,i===hot?red:ink)+(i?`<path d="M${20+280*(i-1)/m} 72Q${20+280*(i-.5)/m} 40 ${20+280*i/m} 72" fill="none" stroke="${gold}" stroke-width="2.4"/>`:'')).join('')+T(160,28,'每次跳 '+a,15),126)
  if(k===1){const n=R(4,9);return {q:`从小到大，<b>${a}</b> 的第 <b>${n}</b> 个倍数是多少？（从 1 倍开始数）`,pic:line(3),...num(a*n,'',[[a*(n-1),'第 1 个倍数是 '+a+' 自己，不是 0。'],[a+n,'倍数要用乘法。']]),steps:[[`第 1 个是 ${a} × 1，第 2 个是 ${a} × 2。`,line(5)],[`第 ${n} 个就是 ${a} × ${n}。`,line(n,n)],[`${a} × ${n} = <b>${a*n}</b>。`]]}}
  if(k===2){let b,n;do{b=P([3,4,5,6]);n=b*P([6,8,10,12])}while(n>72);const f=fac(n),ok=f.filter(v=>v%b===0).slice(0,4),bad=mix([...f.filter(v=>v%b),...range(1,9).map(i=>i*b).filter(v=>n%v)]).slice(0,4);return {q:`哪些数<b>既</b>是 <b>${n}</b> 的因数，<b>又</b>是 <b>${b}</b> 的倍数？全部点亮。`,pic:'',...multi(ok,bad),steps:[['两个条件要<b>同时</b>满足，一个一个来。',board([`① ${n} 的因数`,`② ${b} 的倍数`])],[`先写 ${n} 的因数：${f.join('、')}。`,tiles(f)],[`再从里面圈出 ${b} 的倍数。`,tiles(f,v=>v%b===0)],[`选项里符合的是 <b>${ok.join('、')}</b>。`]]}}
  if(k===3){const n=a*R(4,9)+R(1,a-1),up=Math.ceil(n/a)*a;return {q:`有 <b>${n}</b> 个鸡蛋，每盒装 <b>${a}</b> 个。至少再添几个，就能<b>正好</b>装满？`,pic:'',...num(up-n,'个',[[n%a,'这是多出来的个数，还要看离装满差几个。'],[up,'这是装满时的总数。']]),steps:[[`正好装满，总数必须是 ${a} 的<b>倍数</b>。`,line(5)],[`比 ${n} 大一点的 ${a} 的倍数是 ${a} × ${up/a} = ${up}。`],[`${up} - ${n} = <b>${up-n}</b>（个）。`,pic(range(0,a-1).map(i=>C(40+i*28,60,11,i<n%a?'#ffd9a0':'#fff',gold)).join('')+T(160,106,`最后一盒还空 ${up-n} 个`,15),120)]]}}
  const ok=mix(range(1,12)).slice(0,4).map(i=>i*a),bad=mix(range(a+1,a*12).filter(v=>v%a)).slice(0,4);return {q:`把 <b>${a}</b> 的倍数<b>全部</b>点亮。`,pic:line(5),...multi(ok,bad),steps:[[`${a} 的倍数，就是从 0 开始每次跳 ${a} 能跳到的数。`,line(6)],[`看一个数是不是，就用它除以 ${a}，<b>没有余数</b>才是。`,board([`${ok[0]} ÷ ${a} = ${ok[0]/a}　是`,[`${bad[0]} ÷ ${a} = ${Math.floor(bad[0]/a)} 余 ${bad[0]%a}　不是`,red,17]])],[`点亮 <b>${ok.slice().sort((x,y)=>x-y).join('、')}</b>。`,tiles([...ok,...bad].sort((x,y)=>x-y),v=>v%a===0,4)]]}
}
const pool=(f,n,bad)=>mix(range(11,99).filter(v=>bad?!f(v):f(v))).slice(0,n)
function ends(k){
  const by=k===1?5:2,ok=v=>v%by===0
  if(k===2){const t=R(1,9),h=R(1,9);return {q:`<b>${h}${t}□</b> 同时是 2 和 5 的倍数，□ 里填几？`,pic:board([[`${h}${t}□`,ink,30]],70),...num(0,'',[[5,'末位是 5，是 5 的倍数，但不是 2 的倍数。'],[2,'末位是 2，不是 5 的倍数。']]),steps:[['2 的倍数，个位是 0、2、4、6、8。',tiles([0,2,4,6,8],v=>v===0,5)],['5 的倍数，个位是 0 或 5。',tiles([0,5],v=>v===0,5)],['两边都有的只有 <b>0</b>。',board([[`${h}${t}0`,red,30]],70)]]}}
  if(k===3){const n=R(31,89),b=P([2,5]);return {q:`有 <b>${n}</b> 个橘子，每 <b>${b}</b> 个装一袋，能正好装完吗？`,pic:'',...pick(n%b?'不能':'能',n%b?'能':'不能'),steps:[[`正好装完，${n} 就要是 ${b} 的倍数。`],[b===2?'2 的倍数看个位：0、2、4、6、8。':'5 的倍数看个位：0 或 5。',tiles(b===2?[0,2,4,6,8]:[0,5],()=>1,5)],[`${n} 的个位是 ${n%10}，${n%b?'不是，所以<b>不能</b>':'是，所以<b>能</b>'}。`]]}}
  const a=pool(ok,4),b=pool(ok,4,1);return {q:`不用计算，把 <b>${by}</b> 的倍数<b>全部</b>点亮。`,pic:'',...multi(a,b),steps:[['只看<b>个位</b>就能知道。'],[by===2?'个位是 0、2、4、6、8 的数，两个两个分正好分完。':'5 的倍数一个接一个，个位总是 5、0、5、0。',by===2?pic(range(0,3).map(i=>C(60+i*60,50,12,'#7fc4f5',blue)+C(60+i*60,82,12,'#7fc4f5',blue)+`<rect x="${42+i*60}" y="32" width="36" height="68" rx="14" fill="none" stroke="${gold}" stroke-width="2"/>`).join('')+T(160,126,'2 个一对，没有剩',14),140):tiles(range(1,12).map(i=>i*5),()=>1)],[`点亮 <b>${a.slice().sort((x,y)=>x-y).join('、')}</b>。`,tiles([...a,...b],ok,4)]]}
}
function three(k){
  const ds=v=>sum([...String(v)].map(Number)),ok=v=>v%3===0
  if(k===1||k===2){const a=R(1,9),b=R(0,9),l=range(0,9).filter(v=>(a+b+v)%3===0),big=k===1,x=big?l[l.length-1]:l[0];return {q:`<b>${a}${b}□</b> 是 3 的倍数，□ 里<b>最${big?'大':'小'}</b>填几？`,pic:board([[`${a}${b}□`,ink,30]],70),...num(x,'',[[big?l[0]:l[l.length-1],'题目问的是最'+(big?'大':'小')+'。'],...range(0,9).filter(v=>!l.includes(v)).map(v=>[v,`${a} + ${b} + ${v} = ${a+b+v}，不是 3 的倍数。`])]),steps:[['3 的倍数要看<b>各位数字的和</b>，不看个位。'],[`${a} + ${b} = ${a+b}，再加上 □ 要是 3 的倍数。`,board([`${a} + ${b} + □`])],[`可以填 ${l.join('、')}。`,tiles(range(0,9),v=>l.includes(v),5)],[`最${big?'大':'小'}的是 <b>${x}</b>。`]]}}
  if(k===3){const n=R(40,98);return {q:`<b>${n}</b> 名同学去划船，每条船坐 <b>3</b> 人，能正好坐满吗？`,pic:'',...pick(ok(n)?'能':'不能',ok(n)?'不能':'能'),steps:[['正好坐满，人数就要是 3 的倍数。'],[`把数字加起来：${[...String(n)].join(' + ')} = ${ds(n)}。`,board([[`${n}　→　${ds(n)}`,ink,24]])],[`${ds(n)} ${ok(n)?'是':'不是'} 3 的倍数，所以<b>${ok(n)?'能':'不能'}</b>。`]]}}
  const a=pool(ok,4),b=mix(range(11,99).filter(v=>!ok(v))).sort((x,y)=>(y%10%3===0)-(x%10%3===0)).slice(0,4),e=P([24,42,15,36]);return {q:'不用除，把 <b>3</b> 的倍数<b>全部</b>点亮。',pic:'',...multi(a,b),steps:[[`看 ${e}：十位的每个十，拿走 9 就剩 1。9 能被 3 分完。`,pic(range(1,Math.floor(e/10)).map((_,i)=>B(20,20+i*30,180,22,'#c9f2df',green)+T(110,36+i*30,'9　分得完',13)+C(216,31+i*30,8,gold)).join('')+range(1,e%10).map((_,i)=>C(244+i%3*20,30+Math.floor(i/3)*22,8,gold)).join('')+T(250,120,'剩下 '+ds(e)+' 个',14,red),170)],['所以只要看<b>各位数字的和</b>，是 3 的倍数就行。',board([`${e}：${[...String(e)].join(' + ')} = ${ds(e)}　是`])],[a.map(v=>`${v}→${ds(v)}`).join('，')+'，都是 3 的倍数。',tiles([...a,...b],ok,4)],['个位是 3、6、9 不一定行，比如 '+b[0]+'→'+ds(b[0])+'。']]}
}
function primes(k){
  if(k===1){const n=P(range(2,49)),a=prime(n)?'质数':'合数',f=fac(n);return {q:`<b>${n}</b> 是质数还是合数？`,pic:'',...pick(a,a==='质数'?'合数':'质数','都不是'),steps:[[`找 ${n} 的因数，看有几个。`,pairBoard(n)],['只有 1 和它自己，是<b>质数</b>。还有别的因数，是<b>合数</b>。'],[`${n} 的因数有 ${f.join('、')}，所以是 <b>${a}</b>。`,tiles(f,()=>1)]]}}
  if(k===2){const ps=range(2,20).filter(prime);let a,b,w;do{[a,b]=mix(ps).slice(0,2).sort((x,y)=>x-y);w=[];for(const x of ps)for(const y of ps)if(x<=y&&x+y===a+b)w.push([x,y])}while(w.length>1);return {q:`两个质数的和是 <b>${a+b}</b>，积是 <b>${a*b}</b>。较<b>大</b>的质数是几？`,pic:'',...num(b,'',[[a,'这是较小的一个。']]),steps:[['先写出小的质数：2、3、5、7、11、13、17、19。',tiles(ps,()=>0,4)],[`找两个加起来是 ${a+b} 的：${a} + ${b}。`,tiles(ps,v=>v===a||v===b,4)],[`检查积：${a} × ${b} = ${a*b}，对了。较大的是 <b>${b}</b>。`]]}}
  if(k===3){const l=mix(range(6,30)),p=l.find(prime),c=l.filter(v=>!prime(v)).slice(0,2);return {q:'同学们要排成长方形队伍（不能只排一行）。哪个人数<b>排不成</b>？',pic:'',...pick(p+' 人',...c.map(v=>v+' 人')),steps:[['能排成几行几列，说明有 1 和它自己<b>以外</b>的因数。',rows(...pairs(c[0]).at(-1))],[c.map(v=>`${v} = ${pairs(v).at(-1).join(' × ')}`).join('，')+'，都能排。'],[`${p} 是质数，只能排成 1 行，所以选 <b>${p} 人</b>。`,rows(1,p)]]}}
  const a=mix(range(2,47).filter(prime)).slice(0,4),b=[...mix([9,15,21,27,33,35,39,45,49,51]).slice(0,2),...mix([1,4,6,8,10,12]).slice(0,2)];return {q:'把<b>质数</b>全部点亮。',pic:'',...multi(a,b),steps:[['质数只有<b>两个</b>因数：1 和它自己。只能排成一行。',rows(1,7)],['合数还能排成别的长方形。',rows(3,5)],[b.map(v=>v===1?'1 只有一个因数，不是质数':`${v} = ${pairs(v).at(-1).join(' × ')}`).join('；')+'。',tiles([...a,...b],v=>prime(v),4)],[`质数是 <b>${a.slice().sort((x,y)=>x-y).join('、')}</b>。单数不一定是质数。`]]}
}
const duo=(a,b,hot,la,lb)=>pic(T(20,34,a+(la||''),15,ink,'start')+T(20,104,b+(lb||''),15,ink,'start')+[a,b].map((_,r)=>hot[r].map((v,i)=>B(14+i*(292/hot[r].length),42+r*70,292/hot[r].length-4,30,hot[1-r].includes(v)?'#ffe08a':'#e3f1ff',hot[1-r].includes(v)?gold:blue)+T(12+(i+.5)*292/hot[r].length,62+r*70,v,hot[r].length>8?12:15,hot[1-r].includes(v)?red:ink)).join('')).join(''),160)
function common(k){
  let a,b,g;do{const m=k===1?R(3,12):k===2?1:R(2,9),x=R(2,6),y=R(2,6);a=k===1?m:k===2?R(4,15):m*x;b=k===1?m*R(2,5):k===2?R(4,15):m*y;g=gcd(a,b)}while(a===b||a>60||b>60||(k===0||k===3)&&(g<3||g===a||g===b)||k===2&&(g!==1||a>b))
  const f=[fac(a),fac(b)],c=fac(g),show=duo(a,b,f,' 的因数',' 的因数')
  const steps=[[`分别写出 ${a} 和 ${b} 的因数。`,show],[`两边<b>都有</b>的（黄色）是公因数：${c.join('、')}。`,show],[`其中最大的是 <b>${g}</b>。`,show]]
  if(k===3){const [w,h]=[Math.max(a,b),Math.min(a,b)],s=Math.min(260/w,130/h),pc=(q)=>pic(B(160-w*s/2,16,w*s,h*s,'#ffe9a8',gold)+(q?range(1,w/g-1).map(i=>L(160-w*s/2+i*g*s,16,160-w*s/2+i*g*s,16+h*s,red)).join('')+range(1,h/g-1).map(i=>L(160-w*s/2,16+i*g*s,160+w*s/2,16+i*g*s,red)).join(''):'')+T(160,36+h*s,w+' cm',14)+T(166+w*s/2,20+h*s/2,h,14,ink,'start'),180);return {q:`一张长 <b>${w}</b> 厘米、宽 <b>${h}</b> 厘米的纸，剪成大小相同的正方形，没有剩余。正方形的边长<b>最大</b>是几厘米？`,pic:pc(),...num(g,'厘米',[...c.slice(0,-1).map(v=>[v,'这样能剪完，但还不是最大的。']),[lcm(a,b),'边长不能比纸还大。这里要找公因数。']]),steps:[['长和宽都要正好剪完，边长就要<b>同时</b>是两个数的因数。',pc()],...steps.slice(0,2),[`最大是 ${g} 厘米。看，正好剪完。答案是 <b>${g}</b>。`,pc(1)]]}}
  const tail=k===1?[[`小窍门：${b} 是 ${a} 的倍数，最大公因数就是较小的 <b>${a}</b>。`]]:k===2?[['它们的公因数只有 1，所以最大公因数就是 <b>1</b>。']]:[]
  return {q:`<b>${a}</b> 和 <b>${b}</b> 的<b>最大公因数</b>是多少？`,pic:'',...num(g,'',[[lcm(a,b),'这是最小公倍数。因数不会比原来的数大。'],...c.slice(0,-1).map(v=>[v,'它是公因数，但还不是最大的。'])]),steps:[...steps,...tail]}
}
function shared(k){
  let a,b,m;do{a=R(2,12);b=R(2,12);m=lcm(a,b)}while(a>=b||m>72||m/a>8||(k===0||k===3)&&(gcd(a,b)===1||m===b)||k===1&&m!==b||k===2&&(gcd(a,b)!==1))
  const l=[range(1,Math.max(4,m/a)).map(i=>i*a),range(1,Math.max(3,m/b)).map(i=>i*b)],show=duo(a,b,l,' 的倍数',' 的倍数')
  const steps=[[`从小到大写出 ${a} 和 ${b} 的倍数。`,show],['第一个两边<b>都有</b>的，就是最小公倍数。',show],[`是 <b>${m}</b>。检查：${m} ÷ ${a} = ${m/a}，${m} ÷ ${b} = ${m/b}。`]]
  if(k===3){const h=R(6,8);return {q:`1 路车每 <b>${a}</b> 分钟发一辆，2 路车每 <b>${b}</b> 分钟发一辆。${h}:00 两车同时发车，<b>最少</b>再过几分钟又同时发车？`,pic:'',...num(m,'分钟',[[a*b,'这时会同时发车，但不是第一次。'],[a+b,'要找两个数共同的倍数，不是相加。'],[gcd(a,b),'这是公因数，时间不会这么短。']]),steps:[['每路车发车的时刻，都是自己间隔的<b>倍数</b>。',duo('1 路','2 路',l)],...steps.slice(1,2),[`第一次相同是 <b>${m}</b> 分钟，也就是 ${h+Math.floor(m/60)}:${String(m%60).padStart(2,'0')}。`,duo('1 路','2 路',l)]]}}
  const tail=k===1?[[`小窍门：${b} 是 ${a} 的倍数，最小公倍数就是较大的 <b>${b}</b>。`]]:k===2?[[`小窍门：${a} 和 ${b} 的公因数只有 1，最小公倍数就是 ${a} × ${b} = <b>${m}</b>。`]]:[]
  return {q:`<b>${a}</b> 和 <b>${b}</b> 的<b>最小公倍数</b>是多少？`,pic:'',...num(m,'',[[gcd(a,b),'这是最大公因数。倍数不会比原来的数小。'],[a*b,'它是公倍数，但还有更小的。'],[a+b,'要找共同的倍数，不是相加。']]),steps:[...steps,...tail]}
}
window.addMath({unit:6,title:'因数与倍数',realm:'数字迷城',theme:'aurora',tint:'dawn',
guide:[['因数和倍数','一对一对找因数，1 和它自己别忘了。倍数用 1、2、3……去乘。'],['2、5、3 的倍数','2 和 5 看个位，3 看各位数字的和。'],['质数和合数','质数只有 1 和它自己两个因数。1 都不是。'],['公因数和公倍数','都有的才是“公”。最大公因数往小找，最小公倍数往大找。']],
list:[{page:74,title:'找因数',tip:'一对一对找，不漏不重',make:factor},{page:'六单元',title:'找倍数',tip:'除一除，没有余数',make:multiple},{page:'六单元',title:'2 和 5 的倍数',tip:'只看个位',make:ends},{page:'六单元',title:'3 的倍数',tip:'看各位数字的和',make:three},{page:'六单元',title:'质数和合数',tip:'数一数有几个因数',make:primes},{page:'六单元',title:'最大公因数',tip:'两边都有的，挑最大',make:common},{page:'六单元',title:'最小公倍数',tip:'第一个相同的倍数',make:shared}]})

// ---- unit 7 ----
const bar=(parts,total)=>{const w=280/parts.length;return pic(parts.map(([t,f='#bfe0ff'],i)=>B(20+i*w,56,w-3,40,f)+T(18+(i+.5)*w,82,t,16)).join('')+T(160,34,total||'',15,red),120)}
function letters(k){
  const x=P(['a','b','x','m']),n=R(3,9),d=R(4,28)
  if(k===1)return {q:`一本练习本 <b>${x}</b> 元，买 <b>${n}</b> 本要多少元？选最简便的写法。`,pic:bar(range(1,n).map(()=>[x]),'共 '+n+' 本'),...pick(`${n}${x}`,`${x}${n}`,`${x} + ${n}`,`${x} ÷ ${n}`),steps:[[`每本 ${x} 元，${n} 本就是 ${n} 个 ${x} 相加。`,bar(range(1,n).map(()=>[x]),n+' 个 '+x)],[`写成乘法：${x} × ${n}。`],[`乘号可以省略，<b>数字写在字母前面</b>：<b>${n}${x}</b>。`,board([`${x} × ${n}`,[`= ${n}${x}`,red]])]]}
  if(k===2){const t=R(5,9)*10;return {q:`有 <b>${t}</b> 元，买了 <b>${n}</b> 支笔，每支 <b>${x}</b> 元。还剩多少元？`,pic:bar([[n+' 支笔','#ffd9a0'],['还剩','#c9f2df']],t+' 元'),...pick(`${t} - ${n}${x}`,`${n}${x} - ${t}`,`${t} - ${n} - ${x}`,`${t} + ${n}${x}`),steps:[['先想：剩下的 = 原来的 - 花掉的。',bar([['花掉的','#ffd9a0'],['还剩','#c9f2df']],t+' 元')],[`花掉的是 ${n} 支，每支 ${x} 元，就是 ${n}${x}。`,bar([[n+x,'#ffd9a0'],['还剩','#c9f2df']],t+' 元')],[`还剩 <b>${t} - ${n}${x}</b>（元）。`]]}}
  if(k===3){const [s,a,b,w]=P([['正方形的边长是 a 厘米，周长是多少厘米？','4a',['a + 4','a × a','2a'],'4 条边一样长，就是 4 个 a。'],['正方形的边长是 a 厘米，面积是多少平方厘米？','a²',['2a','4a','a + a'],'面积 = 边长 × 边长。a × a 写成 a²，读作 a 的平方。'],['一辆车每小时行 v 千米，t 小时行多少千米？','vt',['v + t','v ÷ t','t ÷ v'],'路程 = 速度 × 时间。字母和字母中间的乘号可以省略。']]);return {q:s,pic:'',...pick(a,...b),steps:[['先用学过的数量关系来想，再换成字母。'],[w,s[0]==='正'?pic(B(110,24,100,100)+T(160,144,'a',18)+T(222,80,'a',18),160):undefined],[`写成 <b>${a}</b>。`,board([[a,red,34]],70)]]}}
  return {q:`小红今年 <b>${x}</b> 岁，妈妈比她大 <b>${d}</b> 岁。妈妈今年多少岁？`,pic:bar([['小红 '+x],['大 '+d,'#ffd9a0']],'妈妈'),...pick(`${x} + ${d}`,`${x} - ${d}`,`${d}${x}`,`${d} - ${x}`),steps:[['先用数试一试。小红 1 岁时，妈妈 1 + '+d+' 岁；小红 2 岁时，妈妈 2 + '+d+' 岁。',table(['小红','1','2','3',x],[['妈妈',1+d,2+d,3+d,'？']])],[`不管小红几岁，妈妈总是多 <b>${d}</b>。`,bar([['小红 '+x],['大 '+d,'#ffd9a0']],'妈妈')],[`小红是 ${x} 岁，妈妈就是 <b>${x} + ${d}</b> 岁。`]]}
}
function plug(k){
  const n=R(2,9),x=R(3,12),c=R(5,40)
  if(k===1){const t=n*x+c;return {q:`当 <b>a = ${x}</b> 时，<b>${t} - ${n}a</b> 等于多少？`,pic:board([[`${t} - ${n}a`,ink,26]],70),...num(c,'',[[(t-n)*x,'要先算乘法，再算减法。'],[t-n-x,n+'a 是 '+n+' × a，不是加。']]),steps:[[`${n}a 就是 ${n} × a，中间藏着一个乘号。`,board([`${t} - ${n} × a`])],[`把 a 换成 ${x}：${t} - ${n} × ${x}。`,board([`${t} - ${n} × ${x}`])],[`先算乘法：${n} × ${x} = ${n*x}，再算 ${t} - ${n*x} = <b>${c}</b>。`,board([`${t} - ${n*x}`,[`= ${c}`,red]])]]}}
  if(k===2)return {q:`已知 <b>${n}x + ${c} = ${n*x+c}</b>。x 表示几？`,pic:bar([[n+'x'],[c,'#ffd9a0']],n*x+c),...num(x,'',[[n*x,'这是 '+n+'x 的大小，还要除以 '+n+'。']]),steps:[[`总数里去掉 ${c}，剩下的就是 ${n}x。`,bar([[n+'x'],[c,'#ffd9a0']],n*x+c)],[`${n*x+c} - ${c} = ${n*x}。`],[`${n} 个 x 是 ${n*x}，1 个 x 是 ${n*x} ÷ ${n} = <b>${x}</b>。`,bar(range(1,n).map(()=>[n>6?'x':x]),n*x)]]}
  if(k===3){const p=R(8,14),q=R(2,3),s=R(4,12);return {q:`出租车起步价 <b>${p}</b> 元（3 千米内），超过后每千米 <b>${q}</b> 元。超过 <b>s</b> 千米时要付 ${p} + ${q}s 元。当 <b>s = ${s}</b> 时，要付多少元？`,pic:bar([['起步 '+p],['超过 '+q+'s','#ffd9a0']],'车费'),...num(p+q*s,'元',[[(p+q)*s,'要先算乘法，再加起步价。'],[q*s,'起步价还没有加。']]),steps:[['车费分两部分：起步价和超过的部分。',bar([['起步 '+p],[q+'s','#ffd9a0']],'车费')],[`把 s 换成 ${s}：${p} + ${q} × ${s}。`,board([`${p} + ${q} × ${s}`])],[`先乘后加：${p} + ${q*s} = <b>${p+q*s}</b>（元）。`]]}}
  return {q:`当 <b>x = ${x}</b> 时，<b>${n}x + ${c}</b> 等于多少？`,pic:board([[`${n}x + ${c}`,ink,26]],70),...num(n*x+c,'',[[Number(''+n+x)+c,n+'x 不是把数字排在一起，是 '+n+' × x。'],[n+x+c,n+'x 是 '+n+' × x，不是加。'],[n*(x+c),'要先算乘法，再算加法。']]),steps:[[`${n}x 就是 ${n} 个 x，也就是 ${n} × x。`,bar([...range(1,n).map(()=>['x']),[c,'#ffd9a0']])],[`把 x 换成 ${x}：${n} × ${x} + ${c}。`,board([`${n} × ${x} + ${c}`])],[`先乘后加：${n*x} + ${c} = <b>${n*x+c}</b>。`]]}
}
function sticks(k){
  const sq=k===1||(k>1&&rnd()<.5),e=sq?3:2,n=R(6,20),t=e*n+1,nm=sq?'正方形':'三角形'
  const draw=(m,col=()=>blue)=>{const w=sq?40:44;let s='';for(let i=0;i<m;i++){const x=40+i*(sq?w:w/2);if(sq)s+=(i?'':L(x,50,x,90,red,4))+L(x,50,x+w,50,col(i),4)+L(x+w,50,x+w,90,col(i),4)+L(x+w,90,x,90,col(i),4);else{const u=i%2,p=[[x,u?50:90],[x+w/2,u?90:50],[x+w,u?50:90]];s+=(i?'':L(...p[0],...p[1],red,4))+L(...p[1],...p[2],col(i),4)+L(...p[0],...p[2],col(i),4)}}return pic(s+T(160,128,m+' 个'+nm,15),140)}
  const two=i=>i%2?green:blue
  if(k===2)return {q:`像这样摆，用了 <b>${t}</b> 根小棒，摆出了几个${nm}？`,pic:draw(4),...num(n,'个',[[N(t/e),'要先去掉开头的 1 根。']]),steps:[[`第 1 根红色小棒是开头，后面每个${nm}要 ${e} 根。`,draw(4,two)],[`先去掉开头 1 根：${t} - 1 = ${t-1}。`],[`${t-1} ÷ ${e} = <b>${n}</b>（个）。`,board([`${t} - 1 = ${t-1}`,[`${t-1} ÷ ${e} = ${n}`,red]])]]}
  if(k===3)return {q:`像这样摆 <b>n</b> 个${nm}，要多少根小棒？`,pic:draw(4),...pick(`${e}n + 1`,`${e+1}n`,`${e}n`,`n + ${e}`),steps:[['先数一数，找规律。',table(['个数','1','2','3','4'],[['小棒',e+1,2*e+1,3*e+1,4*e+1]])],[`开头 1 根红色，每多 1 个就多 <b>${e}</b> 根。`,draw(4,two)],[`n 个就是 n 个 ${e}，再加 1：<b>${e}n + 1</b>。`]]}
  return {q:`用小棒这样连着摆${nm}。摆 <b>${n}</b> 个要多少根？`,pic:draw(4),...num(t,'根',[[(e+1)*n,'挨着的'+nm+'共用一根，不能每个都算 '+(e+1)+' 根。'],[e*n,'漏了开头的 1 根。']]),steps:[[`第 1 个要 ${e+1} 根。第 2 个借用了一条边，只要再加 ${e} 根。`,draw(2,two)],[`把第一根红色的单独看，每个${nm}都是 <b>${e}</b> 根。`,draw(4,two)],[`${n} 个：${e} × ${n} + 1 = <b>${t}</b>（根）。`,board([`${e} × ${n} + 1 = ${t}`])]]}
}
// Peg board: random shapes, area by the shoelace rule and checked with Pick's rule in the tests.
const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
function shape(inside,max=99){
  for(;;){
    const pts=[...new Set(range(1,R(3,5)).map(()=>R(0,5)+','+R(0,4)))].map(s=>s.split(',').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),h=[]
    for(const list of [pts,pts.slice().reverse()]){const at=h.length;for(const p of list){while(h.length>=at+2&&cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop()}
    if(h.length<3)continue
    const e=h.map((p,i)=>[p,h[(i+1)%h.length]]),S=Math.abs(sum(e.map(([a,b])=>a[0]*b[1]-b[0]*a[1])))/2,rim=e.flatMap(([a,b])=>{const g=gcd(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));return range(0,g-1).map(i=>[a[0]+(b[0]-a[0])*i/g,a[1]+(b[1]-a[1])*i/g])}),n=rim.length,m=S-n/2+1
    if(m===inside&&n<=max)return {h,S,n,rim,m}
  }
}
const peg=(s,o={})=>{const p=([x,y])=>[85+x*30,20+y*32],on=s.rim.map(q=>q.join());let d='',n=0,m=0
  const ins=q=>s.h.every((a,i)=>cross(a,s.h[(i+1)%s.h.length],q)>0)
  for(let y=0;y<5;y++)for(let x=0;x<6;x++){const q=[x,y],e=on.includes(q.join()),i=!e&&ins(q),[a,b]=p(q);d+=C(a,b,e&&o.rim||i&&o.in?7:3.5,e&&o.rim?red:i&&o.in?green:'#8ba4c4')+(e&&o.rim?T(a+11,b-6,++n,12,red):'')}
  return pic(G(s.h.map(p),'#ffe9a8',gold)+d,170)}
function pegs(k){
  const m=k===1?2:k===3?R(2,3):1,s=shape(m,14),rule=m===1?'n ÷ 2':m===2?'n ÷ 2 + 1':`n ÷ 2 + ${m-1}`
  const show=[['每小格是 1 平方厘米。先数<b>边上</b>的钉子（红色），记作 n。',peg(s,{rim:1})],[`边上有 ${s.n} 颗，里面（绿色）有 ${m} 颗。`,peg(s,{rim:1,in:1})]]
  if(k===2)return {q:'多边形<b>里面只有 1 颗</b>钉子，面积是 <b>'+s.S+'</b> 平方厘米。它<b>边上</b>有几颗钉子？',pic:'',...num(s.n,'颗',[[s.S/2,'要倒着想，用乘 2。'],[s.S,'面积是边上钉子数的一半。']]),steps:[['里面有 1 颗时，规律是：面积 = 边上钉子数 ÷ 2。',board(['S = n ÷ 2'])],['知道面积求钉子数，倒过来乘 2。'],[`${s.S} × 2 = <b>${s.n}</b>（颗）。数一数图来检查。`,peg(s,{rim:1})]]}
  return {q:`钉子板上每小格 1 平方厘米。多边形里面有 <b>${m}</b> 颗钉子，面积是多少平方厘米？`,pic:peg(s),...num(s.S,'平方厘米',[[s.n,'这是边上的钉子数，还要除以 2。'],...(m>1?[[s.n/2,`里面有 ${m} 颗，还要再加 ${m-1}。`],[s.n/2+m,`里面多 1 颗才加 1，应该加 ${m-1}。`]]:[[s.n/2+1,'里面只有 1 颗时，不用再加。']])]),steps:[...show,[m===1?'里面只有 1 颗时，面积 = 边上的颗数 ÷ 2。':`里面 1 颗时是 n ÷ 2；里面每多 1 颗，面积就多 1。现在有 ${m} 颗，要加 ${m-1}。`,board([['S = '+rule,red]])],[`${s.n} ÷ 2${m>1?' + '+(m-1):''} = <b>${s.S}</b>（平方厘米）。`,peg(s,{rim:1,in:1})]]}
}
window.addMath({unit:7,title:'用字母表示数量关系（一）',realm:'符文密室',theme:'sky',tint:'forest',
guide:[['用字母表示','先想数量关系，再写式子。数字写在字母前面，乘号可以省略。'],['代入求值','把字母换成数，先算乘除，再算加减。'],['钉子板','里面 1 颗：S = n ÷ 2。里面每多 1 颗，面积多 1。']],
list:[{page:96,title:'用字母写式子',tip:'先想数量关系',make:letters},{page:'七单元',title:'把字母换成数',tip:'先乘除，后加减',make:plug},{page:'七单元',title:'小棒里的规律',tip:'开头 1 根单独看',make:sticks},{page:110,title:'钉子板上的多边形',tip:'边上的除以 2',make:pegs}]})

// ---- unit 8 ----
// h[z][x] is the height of each stack, z=0 in front. No cube may be fully hidden.
function solid(max=2,cols=3){
  for(;;){
    const h=range(0,1).map(()=>range(1,cols).map(()=>P([0,1,1,max]))),n=sum(h.flat())
    if(n<4||n>8||!h[0].some(Boolean)||!h[1].some(Boolean)||h[0].some((v,x)=>v&&h[1][x]<v&&!(v===1&&h[1][x]===0)))continue
    if(!range(0,cols-1).every(x=>h[0][x]||h[1][x]))continue
    const cell=[];h.forEach((r,z)=>r.forEach((v,x)=>v&&cell.push([x,z])))
    const seen=[cell[0]];for(const c of seen)for(const d of cell)if(!seen.includes(d)&&Math.abs(c[0]-d[0])+Math.abs(c[1]-d[1])===1)seen.push(d)
    if(seen.length===cell.length)return h
  }
}
const draw=(h,hot='',body='')=>{const s=40,dx=18,dy=15,w=h[0].length*s+dx*2,ox=160-w/2,oy=150;let o=''
  for(let z=h.length-1;z>=0;z--)for(let x=0;x<h[z].length;x++)for(let y=0;y<h[z][x];y++){const a=ox+x*s+z*dx,b=oy-y*s-z*dy
    o+=G([[a+s,b],[a+s+dx,b-dy],[a+s+dx,b-dy-s],[a+s,b-s]],hot==='right'?'#7fe0b5':'#8bbce8',ink)+G([[a,b-s],[a+dx,b-s-dy],[a+s+dx,b-s-dy],[a+s,b-s]],hot==='top'?'#ffe08a':'#e3f1ff',ink)+B(a,b-s,s,s,hot==='front'?'#ff9aa8':'#bfe0ff',ink)}
  return pic(o+T(ox+h[0].length*s/2,174,'前面',13,red)+body,184)}
const view=(h,d)=>{const c=[];if(d==='front')h[0].forEach((_,x)=>{for(let y=0;y<Math.max(...h.map(r=>r[x]));y++)c.push([x,-y])})
  if(d==='top')h.forEach((r,z)=>r.forEach((v,x)=>v&&c.push([x,-z])))
  if(d==='right')h.forEach((r,z)=>{for(let y=0;y<Math.max(...r);y++)c.push([z,-y])});return tidy(c)}
const tidy=c=>{const a=Math.min(...c.map(p=>p[0])),b=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-a,y-b]).sort((p,q)=>p[1]-q[1]||p[0]-q[0])}
const id=c=>c.map(p=>p.join()).join(';')
const flat=(c,f='#bfe0ff')=>{const w=Math.max(...c.map(p=>p[0]))+1,h=Math.max(...c.map(p=>p[1]))+1;return `<svg viewBox="0 0 160 120" class="mq-mini">${c.map(([x,y])=>B(80-w*18+x*36,60-h*18+y*36,36,36,f,ink)).join('')}</svg>`}
const big=(c,f)=>pic(c.map(([x,y])=>{const w=Math.max(...c.map(p=>p[0]))+1;return B(160-w*20+x*40,20+y*40,40,40,f,ink)}).join(''),Math.max(...c.map(p=>p[1]))*40+80)
const wrong=(h,d,n=3)=>{const me=view(h,d),seen=new Set([id(me)]),out=[],add=c=>{if(c.length&&!seen.has(id(c))){seen.add(id(c));out.push(c)}}
  add(tidy(me.map(([x,y])=>[-x,y])));for(const e of ['front','top','right'])add(view(h,e));for(let i=0;i<40&&out.length<n;i++)add(view(solid(),d));return out.slice(0,n)}
const how={front:['前面','站在正前方看，前后的方块会叠在一起。','每一列看最高有几层。','#ff9aa8'],top:['上面','像小鸟一样从正上方往下看，看不出有几层。','下面是前排，上面是后排。有方块的位置就画一格。','#ffe08a'],right:['右面','走到右边，侧着看。左右的方块会叠在一起。','左边是前排，右边是后排。每排看最高有几层。','#7fe0b5']}
const looking=d=>k=>{
  const h=solid(),[nm,a,b,f]=how[d],v=view(h,d)
  if(k===3){return {q:`从<b>${nm}</b>看这个物体，能看到几个小正方形？`,pic:draw(h),...num(v.length,'个',[[sum(h.flat()),'这是小正方体的总数。从一面看，有些会被挡住。']]),steps:[[a,draw(h)],[`涂色的这一面就是从${nm}看到的。${b}`,draw(h,d)],[`看到的是这样，一共 <b>${v.length}</b> 个。`,big(v,f)]]}}
  if(k===2){const bad=[];for(let i=0;bad.length<2&&i<400;i++){const o=solid();if(id(view(o,d))!==id(v)&&!bad.some(z=>id(view(z,d))===id(view(o,d))))bad.push(o)}const ps=[h,...bad].map(o=>draw(o));return {q:`从<b>${nm}</b>看，看到的是下面这个图形。它是哪个物体？`,pic:big(v,f),type:'pick',pics:true,ans:ps[0],options:mix(ps),steps:[[`要一个一个看：从${nm}看是什么样？${a}`,big(v,f)],...bad.map(o=>['这个看到的是这样，不对。'+(d==='front'?'':''),draw(o,d)]),['这个和题目一样，选它。',draw(h,d)]]}}
  const other=k===1,ps=[v,...wrong(h,d,other?3:2)].map(c=>flat(c));return {q:`从<b>${nm}</b>看这个物体，看到的是哪个图形？`,pic:draw(h),type:'pick',pics:true,ans:ps[0],options:mix(ps),steps:[[a,draw(h)],[b,draw(h,d)],[`所以从${nm}看是<b>这样</b>。`,big(v,f)]]}
}
function count(k){
  const h=solid(),n=sum(h.flat()),plan=(m)=>pic(h.slice().reverse().map((r,z)=>r.map((v,x)=>v?B(100+x*40,20+z*40,40,40,'#ffe08a',ink)+T(120+x*40,47+z*40,v,20,red):'').join('')).join('')+T(160,122,'下面是前排',13),134)
  if(k===1){return {q:'这是从上面看到的图，数字表示那里叠了几个小正方体。<b>一共</b>用了几个？',pic:plan(),...num(n,'个',[[h.flat().filter(Boolean).length,'这是有几格，还要看每格叠了几个。']]),steps:[['每个数字就是那一叠的个数。',plan()],['想象它搭起来的样子。',draw(h)],[`加起来：${h.flat().filter(Boolean).join(' + ')} = <b>${n}</b>（个）。`,plan()]]}}
  if(k===2){const w=h[0].length,H=Math.max(...h.flat()),t=w*2*H;return {q:`至少再添几个小正方体，才能把它补成一个长 ${w}、宽 2、高 ${H} 的<b>长方体</b>？`,pic:draw(h),...num(t-n,'个',[[t,'这是长方体一共要的个数，还要减去已经有的。'],[n,'这是已经有的个数。']]),steps:[[`先算长方体一共要几个：${w} × 2 × ${H} = ${t}。`,draw(h.map(r=>r.map(()=>H)))],[`数一数现在有几个：${n} 个。`,plan()],[`${t} - ${n} = <b>${t-n}</b>（个）。`]]}}
  if(k===3){const g=R(3,9);return {q:`仓库里堆着这些同样的箱子，每箱重 <b>${g}</b> 千克。一共重多少千克？`,pic:draw(h),...num(n*g,'千克',[[n,'这是箱子的个数，还要乘每箱的重量。']]),steps:[['先数箱子。前排和后排分开数，不会漏。',draw(h)],[`前排 ${sum(h[0])} 个，后排 ${sum(h[1])} 个，一共 ${n} 个。`,plan()],[`${n} × ${g} = <b>${n*g}</b>（千克）。`]]}}
  return {q:'这个物体是由几个小正方体搭成的？（没有悬空的，也没有藏起来的空洞）',pic:draw(h),...num(n,'个',[[view(h,'front').length,'这只是从前面看到的个数，后面还有。'],[h.flat().filter(Boolean).length,'上面一层的还没有数。']]),steps:[['一叠一叠地数，在脑子里从上面往下看。',draw(h)],['每一叠写上个数。被压在下面的也要算。',plan()],[`${h.flat().filter(Boolean).join(' + ')} = <b>${n}</b>（个）。`,plan()]]}
}
window.addMath({unit:8,title:'观察物体（三）',realm:'积木王城',theme:'aurora',tint:'bloom',
guide:[['从前面看','每一列看最高有几层。'],['从上面看','有方块的位置就画一格，看不出层数。'],['从右面看','左边是前排，右边是后排，看每排最高几层。']],
list:[{page:112,title:'从前面看',tip:'每列看最高几层',make:looking('front')},{page:'八单元',title:'从上面看',tip:'有方块就画一格',make:looking('top')},{page:'八单元',title:'从右面看',tip:'左边是前排',make:looking('right')},{page:'八单元',title:'数小正方体',tip:'一叠一叠数',make:count}]})

// ---- review: six fields of the last chapter, drawn from every unit ----
// Every question remembers which key problem it came from.
const from=(n,...at)=>at.map(m=>({u:'sj-2026-5a-m'+n,m})),any=list=>k=>{const f=P(list);return {...window.MathData[f.u][f.m].make(k),from:{...f,k}}}
window.addMath({unit:9,title:'综合复习',realm:'星辰王座',tint:'sunset',
guide:[['复习办法','每一关都从学过的母题里出题，以前错过的会先考。做错了先看讲解，再重做。']],
list:[{page:119,title:'数与运算',tip:'小数乘除、因数倍数',make:any([...from(4,0,1,2,3),...from(6,0,1,2,3,4,5,6)])},{page:'复习',title:'数量关系',tip:'先想关系，再列式',make:any([...from(4,4),...from(7,0,1,2),...from(3,6)])},{page:'复习',title:'图形的认识与测量',tip:'想一想公式怎么来',make:any([...from(3,0,1,2,3,4,5),...from(7,3),...from(8,0,1,2,3)])},{page:'复习',title:'图形的位置与运动',tip:'盯住一个点',make:any(from(1,0,1,2,3,4,5,6))},{page:'复习',title:'数据的整理与表达',tip:'先看图例和单位',make:any(from(2,0,1,2,3))},{page:'复习',title:'可能性',tip:'多的更容易出现',make:any(from(5,0,1,2,3))}]})
})()
