// 苏教版五上 第一单元 图形的运动、图案的还原；第二单元 统计表和条形统计图（二）、绿色出行。原创题目，按教材知识点编写。
(() => {
'use strict'
const {rnd,R,P,N,mix,ink,blue,red,green,gold,pic,T,L,G,C,B,arrow,slide,spin,g,X,Y,at,grid,pt,board,pick,num,table}=window.MathKit
const shapes=[[[0,2],[3,2],[2,3],[1,3]],[[0,0],[2,1],[0,2]],[[0,1],[1,0],[2,1],[2,2],[0,2]],[[1,0],[2,2],[0,2]]]
const wide=s=>Math.max(...s.map(p=>p[0])),faint='#e3f1ff'
const hops=(x,y,d,v)=>Array.from({length:d},(_,i)=>v?T(X(x)+13,Y(y+i)+17,i+1,13,red):T(X(x+i)+12,Y(y)-5,i+1,13,red)).join('')

function shift(k){
  if(k===3){const d=R(4,8),s=shapes[0],a=grid(G(at(s,0,1),faint)+G(at(s,d,1))+pt(3,3,'A')+pt(0,3,'B',green)+pt(3+d,3,"A'")+pt(d,3,"B'",green))
    return {q:`小船向右平移，船头 A 移动了 <b>${d}</b> 格。船尾 B 移动了几格？`,pic:a,...num(d,'格',[[d-3,'你数的是两只船中间的空格。要数 B 到 B′。'],[d+3,'从船尾数到了船头。对应点要同一个角对同一个角。']]),
      steps:[['小船是<b>整个一起</b>移动的，船头走，船尾也走。',a],['从 B 找到它的对应点 B′。',grid(G(at(s,0,1),faint)+G(at(s,d,1))+arrow(X(0),Y(3),X(d),Y(3),green)+pt(0,3,'B',green)+pt(d,3,"B'",green))],[`每个点走的格数都一样。船头走 ${d} 格，船尾也走 <b>${d}</b> 格。`,grid(slide(d*g,0,G(at(s,0,1)))+hops(0,3,d))]]}}
  const down=k===1,s=down?shapes[P([1,2,3])]:P(shapes),d=down?R(3,4):R(wide(s)+1,12-wide(s)-1),y=down?0:R(1,3),x=down?R(1,8):0
  const [ax,ay]=s[0],A=[x+ax,y+ay],Z=down?[A[0],A[1]+d]:[A[0]+d,A[1]],from=G(at(s,x,y),faint),to=G(at(s,x+(down?0:d),y+(down?d:0)))
  if(k===2){
    const back=grid(from+to+pt(...A,'A',red,-9)+pt(...Z,"A'",green,-9))
    return {q:'涂色图形要向哪边平移几格，才能<b>回到</b>浅色图形的位置？',pic:back,...pick(`向左平移 ${d} 格`,`向右平移 ${d} 格`,`向左平移 ${d-wide(s)} 格`,`向左平移 ${d+1} 格`),
      steps:[['先看清要去哪里：从涂色图形走到浅色图形。',back],['浅色的在左边，所以<b>向左</b>。',grid(from+to+arrow(X(Z[0]),Y(Z[1]),X(A[0]),Y(A[1])))],[`从 A′ 数到 A，一共 ${d} 格。答案是<b>向左平移 ${d} 格</b>。`,grid(from+to+hops(A[0],A[1],d)+pt(...A,'A',red,-9)+pt(...Z,"A'",green,-9))]]}
  }
  const base=grid(from+to+arrow(...(down?[X(x+wide(s)+1),Y(1),X(x+wide(s)+1),Y(2)]:[X(5),Y(6),X(7),Y(6)])))
  return {q:`浅色图形向${down?'下':'右'}平移后得到涂色图形。平移了几格？`,pic:base,
    ...num(d,'格',[[down?d-2:d-wide(s),'你数的是两个图形中间空了几格。应该数一个点到它的对应点。'],[down?d+2:d+wide(s),'你从图形的一头数到了另一头。要找同一个角。']]),
    steps:[['别数中间的空格。先在图形上选一个<b>角</b>，叫它 A。',grid(from+to+pt(...A,'A',red,-9))],['在移动后的图形上找到<b>同一个角</b>，叫 A′。',grid(from+to+pt(...A,'A',red,-9)+pt(...Z,"A'",green,-9))],[`从 A 一格一格数到 A′，是 <b>${d}</b> 格。`,grid(from+to+hops(A[0],A[1],d,down)+pt(...A,'A',red,-9)+pt(...Z,"A'",green,-9))],[`整个图形就平移了 <b>${d}</b> 格。看它走一遍。`,grid(to+slide(down?0:d*g,down?d*g:0,G(at(s,x,y),'#ffd9a0',gold)))]]}
}
function landing(k){
  if(k===3){const a=R(2,5),b=R(2,3),q=grid(pt(2,1,'A')+B(X(2),Y(1),g,g))
    return {q:`机器人在方格纸上从 A 出发，向右走 ${a} 格，再向下走 ${b} 格，一共走了几格？`,pic:q,...num(a+b,'格',[[a,'还有向下走的格数没加。'],[b,'还有向右走的格数没加。']]),
      steps:[['分两段走，先看第一段。',grid(pt(2,1,'A')+arrow(X(2),Y(1),X(2+a),Y(1)))],[`第一段 ${a} 格，第二段 ${b} 格。`,grid(pt(2,1,'A')+arrow(X(2),Y(1),X(2+a),Y(1))+arrow(X(2+a),Y(1),X(2+a),Y(1+b),green))],[`${a} + ${b} = ${a+b}，一共 <b>${a+b}</b> 格。`]]}}
  const left=k===1,up=k===1&&rnd()<.5,a=R(3,5),b=R(2,3),x=left?R(8,10):R(1,3),y=up?R(4,6):R(1,2)
  const s=[[0,0],[left?1:-1,0],[0,up?1:-1]],zx=x+(left?-a:a),zy=y+(up?-b:b),h=left?'左':'右',v=up?'上':'下'
  const from=G(at(s,x,y),faint)
  if(k===2){const z=[x+a,y+b],pc=grid(pt(...z,"A'",green))
    return {q:`点 A 向右平移 ${a} 格、再向下平移 ${b} 格，到了 A′。<b>点一点</b>，A 原来在哪里？`,pic:pc,type:'tap',ans:x+','+y,
      steps:[['知道终点找起点，要<b>倒着走</b>。',pc],[`来时向右，回去就向左 ${a} 格。`,grid(pt(...z,"A'",green)+arrow(X(z[0]),Y(z[1]),X(x),Y(z[1])))],[`来时向下，回去就向上 ${b} 格。这里就是 A。`,grid(pt(...z,"A'",green)+arrow(X(z[0]),Y(z[1]),X(x),Y(z[1]))+arrow(X(x),Y(z[1]),X(x),Y(y))+pt(x,y,'A'))]]}}
  const pc=grid(from+pt(x,y,'A',red,left?-9:9,-6))
  return {q:`三角形先向${h}平移 <b>${a}</b> 格，再向${v}平移 <b>${b}</b> 格。<b>点一点</b>，点 A 会到哪里？`,pic:pc,type:'tap',ans:zx+','+zy,
    steps:[['不用管整个图形，先盯住点 A。',pc],[`从 A 开始向${h}数 ${a} 格。起点不算，走一格数 1。`,grid(from+arrow(X(x),Y(y),X(zx),Y(y))+hops(Math.min(x,zx),y,a)+C(X(zx),Y(y),4,gold))],[`再向${v}数 ${b} 格，就是 A′。`,grid(from+arrow(X(x),Y(y),X(zx),Y(y))+arrow(X(zx),Y(y),X(zx),Y(zy),green)+pt(zx,zy,"A'",green,12,4))],['其他点也这样走，图形的样子和大小都不变。',grid(from+G(at(s,zx,zy))+pt(zx,zy,"A'",green,12,4))]]}
}
// Dial with four letters as on page 6.
const names=['A','D','C','B'],where=[[160,28],[232,100],[160,172],[88,100]]
const dial=(n,more='',lit=[])=>pic(C(160,95,72,'#eaf5ff',blue)+L(88,95,232,95,'#9cc4ea',1.4)+L(160,23,160,167,'#9cc4ea',1.4)+names.map((s,i)=>{const [x,y]=where[i];return T(x+(i===1?14:i===3?-14:0),y+(i===0?-9:i===2?10:0),s,17,lit.includes(i)?red:ink)}).join('')+C(160,95,5,ink)+T(172,110,'O',14)+(n===null?'':hand(n))+more,190)
const tips=[[160,34],[221,95],[160,156],[99,95]],hand=(n,c=red)=>arrow(160,95,...tips[n],c,4)
function turning(k){
  if(k===3){const a=R(1,8),n=P([1,2,3,3,4]),b=a+n,cx=160,cy=95,p=(h,r)=>[cx+r*Math.sin(h*Math.PI/6),cy-r*Math.cos(h*Math.PI/6)]
    const face=(h,more='')=>pic(C(cx,cy,82,'#fff',blue)+Array.from({length:12},(_,i)=>T(p(i+1,68)[0],p(i+1,68)[1]+5,i+1,13)).join('')+more+arrow(cx,cy,...p(h,46),red,4)+C(cx,cy,5,ink))
    const cut=m=>Array.from({length:m},(_,i)=>`<path d="M${cx} ${cy}L${p(a+i,52)}A52 52 0 0 1 ${p(a+i+1,52)}Z" fill="${i%2?'#ffe2a3':'#ffc7a0'}"/>`).join('')
    return {q:`时针从 <b>${a}</b> 时走到 <b>${b}</b> 时，绕中心点顺时针旋转了多少度？`,pic:face(a),...num(30*n,'°',[[n*6,'时针走 1 大格是 30°，不是 6°。'],[b*30,'要从出发的时刻开始算，不是从 12 开始。'],[n,'走了几大格还要乘 30°。']]),
      steps:[['钟面一圈是 360°，平均分成 12 大格。',face(a)],['360 ÷ 12 = 30，所以 1 大格是 30°。',face(a,cut(1))],[`从 ${a} 到 ${b} 走了 ${n} 大格。`,face(b,cut(n))],[`30 × ${n} = ${30*n}，旋转了 <b>${30*n}°</b>。`]]}}
  const from=R(0,3),cw=rnd()<.5,half=k===2,to=(from+(half?2:cw?1:3))%4,way=cw?'顺时针':'逆时针'
  const arc=(n,d)=>{const s=[160+34*Math.cos((n-1)*Math.PI/2),95+34*Math.sin((n-1)*Math.PI/2)],e=[160+34*Math.cos((n-1+d)*Math.PI/2),95+34*Math.sin((n-1+d)*Math.PI/2)];return `<path d="M${s}A34 34 0 0 ${d>0?1:0} ${e}" fill="none" stroke="${gold}" stroke-width="4"/>`+C(...e,6,gold)}
  const d=(half?2:1)*(cw?1:-1)
  if(k===1)return {q:`指针从指向 ${names[from]} 转到指向 ${names[to]}，转得最少。它是怎样旋转的？`,pic:dial(from,hand(to,green),[from,to]),...pick(`绕点 O ${way}旋转 90°`,`绕点 O ${cw?'逆时针':'顺时针'}旋转 90°`,`绕点 O ${way}旋转 180°`),
    steps:[['说旋转要讲三件事：<b>绕哪个点、什么方向、转多少度</b>。',dial(from,hand(to,green),[from,to])],['先看方向。和钟表指针走的一样，就是顺时针；相反就是逆时针。',dial(from,arc(from,d))],[`这里是${way}。两条线之间是一个直角，所以是<b>${way} 90°</b>。`,dial(null,spin(160,95,90*d,hand(from))+hand(to,green),[to])]]}
  return {q:`指针绕点 O <b>${way}</b>旋转 <b>${half?180:90}°</b>，会从指向点 ${names[from]} 转到指向哪个点？`,pic:dial(from),...pick(names[to],...names.filter((_,i)=>i!==to)),
    steps:[[`指针现在指着 ${names[from]}。先想钟表：指针走的方向是顺时针。`,dial(from,'',[from])],[`${way}${cw?'和钟表走向一样':'和钟表走向相反'}，从 ${names[from]} 往这边转。`,dial(from,arc(from,d))],[half?'90° 是一个直角，走一格。180° 是两个直角，走两格。':'90° 是一个直角，正好走到旁边一条线。',dial(from,arc(from,d))],[`转到了 <b>${names[to]}</b>。`,dial(null,spin(160,95,90*d,hand(from)),[to])]]}
}
function turned(k){
  if(k===3){const n=R(3,9),blade=G([[160,95],[160,30],[190,62]],'#ffc7a0',red),pc=pic(blade+C(160,95,5,ink)+T(148,60,n+' cm',14,red,'end'))
    return {q:`风车的一片叶子长 ${n} 厘米，绕中心点旋转 90° 后，这片叶子长多少厘米？`,pic:pc,...num(n,'厘米',[[n*2,'旋转不会把图形变大。'],[n+90,'90 是转的角度，不是长度。']]),steps:[['旋转就是绕着一个点转动。',pc],['转的时候叶子没有被拉长，也没有变短。',pic(spin(160,95,90,blade)+C(160,95,5,ink))],[`<b>位置变了，形状和大小不变</b>，还是 <b>${n}</b> 厘米。`]]}}
  const cw=k===1?false:k===2?rnd()<.5:true,w=R(2,3),h=w===3?2:P([1,3]),ax=6,ay=3,sg=P([1,-1]),B0=[sg*w,0],C0=[0,-h]
  const rot=([x,y])=>cw?[-y,x]:[y,-x],nb=rot(B0),nc=rot(C0),way=cw?'顺时针':'逆时针'
  const tri=(b,c,f,cl)=>G(at([[0,0],b,c],ax,ay),f,cl),A=pt(ax,ay,'A',ink,-9,15),old=tri(B0,C0,faint,blue),nw=tri(nb,nc,'#ffd9a0',gold)
  const pB=pt(ax+B0[0],ay,'B',red,0,17)
  if(k===2)return {q:'浅蓝三角形绕点 A 旋转后变成橙色三角形。它是怎样旋转的？（转得最少）',pic:grid(old+nw+A+pB+pt(ax+nb[0],ay+nb[1],"B'",green,14,5)),...pick(`${way}旋转 90°`,`${cw?'逆时针':'顺时针'}旋转 90°`,'旋转 180°'),
    steps:[['整个图形不好看，就盯住<b>一条边</b> AB。',grid(old+A+pB+L(X(ax),Y(ay),X(ax+B0[0]),Y(ay),red,4))],['AB 转到了 AB′。两条边夹成一个直角，就是 90°。',grid(old+nw+L(X(ax),Y(ay),X(ax+B0[0]),Y(ay),red,4)+L(X(ax),Y(ay),X(ax+nb[0]),Y(ay+nb[1]),green,4)+A)],[`想一想钟表指针的走向，这是<b>${way}旋转 90°</b>。`,grid(old+spin(X(ax),Y(ay),cw?90:-90,tri(B0,C0,'#ffd9a0',gold))+A)]]}
  return {q:`三角形绕点 A <b>${way}</b>旋转 <b>90°</b>。<b>点一点</b>，点 B 会转到哪里？`,pic:grid(old+A+pB),type:'tap',ans:(ax+nb[0])+','+(ay+nb[1]),
    steps:[[`点 A 是中心，它<b>不动</b>。看边 AB，长 ${w} 格。`,grid(old+L(X(ax),Y(ay),X(ax+B0[0]),Y(ay),red,4)+A+pB)],[`把 AB 当成钟表指针，${way}转一个直角。横着的边转完就竖起来了。`,grid(old+spin(X(ax),Y(ay),cw?90:-90,L(X(ax),Y(ay),X(ax+B0[0]),Y(ay),red,4))+A)],[`长度不变，还是 ${w} 格。从 A 数 ${w} 格，就是 B′。`,grid(old+L(X(ax),Y(ay),X(ax+nb[0]),Y(ay+nb[1]),green,4)+A+pt(ax+nb[0],ay+nb[1],"B'",green,14,5))],['另一条边也这样转，连起来就完成了。',grid(old+nw+A)]]}
}
const poly=(n,r=70,t=-90)=>Array.from({length:n},(_,i)=>{const a=(t+360*i/n)*Math.PI/180;return [160+r*Math.cos(a),97+r*Math.sin(a)]})
const ray=(d,r=88)=>{const a=d*Math.PI/180;return [160-r*Math.cos(a),97-r*Math.sin(a),160+r*Math.cos(a),97+r*Math.sin(a)]}
const figures=[
  ['长方形',[[80,50],[240,50],[240,144],[80,144]],[0,90],'对角线对折两边不重合，不能算。'],
  ['正方形',[[105,42],[215,42],[215,152],[105,152]],[0,90,45,135],'横、竖、两条斜着的都能重合。'],
  ['等边三角形',poly(3),[90,30,150],'每个角都能对折到对边中间。'],
  ['等腰三角形',[[160,25],[215,160],[105,160]],[90],'只有左右对折能重合。'],
  ['等腰梯形',[[125,50],[195,50],[235,144],[85,144]],[90],'上下不一样长，只能左右对折。'],
  ['菱形',[[160,27],[230,97],[160,167],[90,97]].map(([x,y])=>[160+(x-160)*1.25,97+(y-97)*.8]),[0,90],'沿两条对角线对折能重合。'],
  ['正五边形',poly(5),[90,18,54,126,162],'每个角都有一条。'],
  ['正六边形',poly(6),[90,30,150,0,60,120],'过角的有 3 条，过边中间的也有 3 条。'],
  ['平行四边形',[[115,50],[255,50],[205,144],[65,144]],[],'怎样对折，两边都不能完全重合。']]
const icon=(pts,k=.42)=>`<svg viewBox="0 0 320 190" class="mq-mini">${G(pts,'#bfe0ff',blue)}</svg>`
function axes(k){
  if(k===3){const good=P(['A','M','T','U','H']),bad=mix(['N','S','Z','F','J','G']).slice(0,3),ch=(s,m='')=>pic(T(160,140,s,120,blue)+m)
    return {q:'下面哪个字母（这样端正地写）是<b>轴对称图形</b>？',pic:'',...pick(good,...bad),steps:[['轴对称图形：沿一条直线对折，两边<b>完全重合</b>。',ch(good)],[`把 ${good} 从中间对折，左边和右边一样。`,ch(good,L(160,20,160,170,red,2.5,'8 5'))],[`${bad.join('、')} 对折后都对不上。所以选 <b>${good}</b>。`,ch(bad[0],L(160,20,160,170,red,2.5,'8 5'))]]}}
  if(k===2){const good=P(figures.slice(0,3)),ok=figures.filter(f=>f[2].length!==good[2].length);const bad=mix(ok).filter((f,i,a)=>a.findIndex(z=>z[2].length===f[2].length)===i).slice(0,2),all=mix([good,...bad])
    return {q:`哪个图形正好有 <b>${good[2].length}</b> 条对称轴？`,pic:'',type:'pick',pics:true,ans:icon(good[1]),options:all.map(f=>icon(f[1])),steps:[['一条一条试着对折，能完全重合的折痕才是对称轴。',pic(G(good[1]))],...bad.map(f=>[`${f[0]}有 ${f[2].length} 条，不对。`,pic(G(f[1])+f[2].map(d=>L(...ray(d),red,2.3,'8 5')).join(''))]),[`${good[0]}有 <b>${good[2].length}</b> 条，选它。`,pic(G(good[1],'#c9f2df',green)+good[2].map(d=>L(...ray(d),red,2.3,'8 5')).join(''))]]}}
  const [name,pts,ax,why]=P(k===1?figures.slice(3):figures.slice(0,3)),show=n=>pic(G(pts)+ax.slice(0,n).map(d=>L(...ray(d),red,2.3,'8 5')).join(''))
  const mid=ax.length>2?[[name==='正方形'?'先横着、竖着折，再斜着折，别漏掉。':'一条一条找，按顺序转着找就不会漏。',show(2)]]:[]
  return {q:`这个${name}有几条对称轴？`,pic:show(0),...num(ax.length,'条',[[name==='长方形'?4:-1,'沿对角线对折，长方形的两边不会重合。'],[name==='正方形'?2:-1,'还有两条斜着的对称轴。'],[name==='平行四边形'?2:-1,'分成的两块一样大，但对折后不重合。']]),
    steps:[['想象把它剪下来<b>对折</b>。两边完全重合，折痕就是对称轴。',show(0)],...mid,[why,show(99)],[`一共 <b>${ax.length}</b> 条。`,show(99)]]}
}
function mirror(k){
  if(k===3){const d=R(6,25),pc=(m='')=>pic(B(0,95,320,95,'#cfeaff','none')+L(0,95,320,95,blue,2.5)+G([[140,95],[160,25],[180,95]],'#ffc7a0',red)+G([[140,95],[160,165],[180,95]],'#ffe3d0','#eba08a')+T(200,65,d+' 米',15,ink,'start')+T(258,90,'水面',14,blue)+m)
    return {q:`塔尖离水面 ${d} 米。塔尖到水中倒影的塔尖，看上去相距多少米？`,pic:pc(),...num(2*d,'米',[[d,'只算了水面上面这一段。']]),steps:[['水面就像一条<b>对称轴</b>。',pc()],['塔尖和倒影的塔尖，到水面一样远。',pc(arrow(110,95,110,27)+arrow(110,95,110,163,green)+T(92,65,d,16,red)+T(92,135,d,16,green))],[`${d} × 2 = ${2*d}，相距 <b>${2*d}</b> 米。`]]}}
  if(k===2){const d=R(2,5),pc=grid(L(X(6),Y(0),X(6),Y(7),red,2.4,'8 5')+pt(6-d,3,'A'))
    return {q:`点 A 到对称轴有 ${d} 格。A 和它的对称点 A′ 之间有几格？`,pic:pc,...num(2*d,'格',[[d,'这只是 A 到对称轴的距离，还有另一边。']]),steps:[['对称点在对称轴的另一边。',pc],['两边到对称轴的距离<b>一样</b>。',grid(L(X(6),Y(0),X(6),Y(7),red,2.4,'8 5')+arrow(X(6),Y(3),X(6-d),Y(3))+arrow(X(6),Y(3),X(6+d),Y(3),green)+pt(6-d,3,'A')+pt(6+d,3,"A'",green))],[`${d} + ${d} = ${2*d}，是 <b>${2*d}</b> 格。`]]}}
  const flat=k===1,d=flat?R(1,3):R(2,5),e=flat?R(2,9):R(1,5)
  const m=flat?(x,y)=>[x,8-y]:(x,y)=>[12-x,y],half=flat?[[e-1,4],[e,4-d],[e+2,4-1],[e+2,4]]:[[6,e-1],[6-d,e],[5,e+1],[6,e+1]],A=half[1],Z=m(...A)
  const axis=flat?L(X(0),Y(4),X(12),Y(4),red,2.4,'8 5'):L(X(6),Y(0),X(6),Y(7),red,2.4,'8 5')
  const open=`<polyline points="${at(half).join(' ')}" fill="${faint}" stroke="${blue}" stroke-width="2.4"/>`,pc=grid(axis+open+pt(...A,'A',red,flat?0:-9,-7))
  const foot=flat?[A[0],4]:[6,A[1]]
  return {q:'红虚线是对称轴。要把图形补全，点 A 的对称点在哪里？<b>点一点</b>。',pic:pc,type:'tap',ans:Z.join(),
    steps:[['对称轴像一面<b>镜子</b>。A 在镜子的一边，对称点在另一边。',pc],[`先数 A 到对称轴：${d} 格。`,grid(axis+open+arrow(X(A[0]),Y(A[1]),X(foot[0]),Y(foot[1]))+pt(...A,'A',red,flat?0:-9,-7))],[`穿过对称轴，再数同样的 ${d} 格，就是 A′。`,grid(axis+open+arrow(X(foot[0]),Y(foot[1]),X(Z[0]),Y(Z[1]),green)+pt(...A,'A',red,flat?0:-9,-7)+pt(...Z,"A'",green,flat?0:12,flat?18:-7))],['其他点也这样找，再顺着连起来。',grid(axis+open+`<polyline points="${at(half.map(p=>m(...p))).join(' ')}" fill="#c9f2df" stroke="${green}" stroke-width="2.4"/>`)]]}
}
function restore(k){
  const a=R(3,7),b=R(2,4),tile=(x,y,f='#ffe08a')=>`<path d="M${X(x)} ${Y(y)}h50v50a50 50 0 0 1-50-50Z" fill="${f}" stroke="${gold}" stroke-width="2"/>`+C(X(x)+34,Y(y)+16,3.5,ink)
  const hole=`<rect x="${X(1+a)}" y="${Y(b)}" width="50" height="50" fill="none" stroke="${red}" stroke-width="2" stroke-dasharray="5 4"/>`,q0=grid(tile(1,0)+hole)
  const rec=(x,y,c='→',d='↓')=>`(${c}，${x}) (${d}，${y})`
  if(k===1)return {q:`记录写着 <b>${rec(a,b)}</b>。拼图左上角的点 A 会到哪里？<b>点一点</b>。`,pic:grid(tile(1,0)+pt(1,0,'A',red,-9,5)),type:'tap',ans:(1+a)+','+b,steps:[['箭头表示方向，数字表示格数。',grid(tile(1,0)+pt(1,0,'A',red,-9,5))],[`(→，${a}) 就是向右 ${a} 格。`,grid(tile(1,0)+arrow(X(1),Y(0),X(1+a),Y(0)))],[`(↓，${b}) 就是向下 ${b} 格。到这里。`,grid(tile(1+a,b)+arrow(X(1),Y(0),X(1+a),Y(0))+arrow(X(1+a),Y(0),X(1+a),Y(b),green)+pt(1+a,b,"A'",green,-11,5))]]}
  if(k===2)return {q:`拼图按 ${rec(a,b)} 移好了。要让它<b>回到原来的位置</b>，应该怎样记录？`,pic:grid(tile(1,0,'#fff3cd')+tile(1+a,b)),...pick(rec(a,b,'←','↑'),rec(a,b),rec(b,a,'←','↑'),rec(a,b,'←','↓')),steps:[['还原就是把路<b>倒着走</b>。',grid(tile(1,0,'#fff3cd')+tile(1+a,b))],['格数不变，方向反过来：右变左，下变上。',board([`→ ${a}　变成　← ${a}`,`↓ ${b}　变成　↑ ${b}`])],[`记作 <b>${rec(a,b,'←','↑')}</b>。`,grid(tile(1,0,'#fff3cd')+slide(-a*g,-b*g,tile(1+a,b)))]]}
  if(k===3){const cw=rnd()<.5,w=cw?'顺时针':'逆时针';return {q:`右下角的拼图绕直角顶点 B <b>${w}</b>转了 <b>90°</b> 才摆正。要记录这一步，哪种写法别人能看懂？`,pic:grid(tile(5,2)+pt(5,2,'B')),...pick(`(B，${w}，90°)`,`(${w}，90°)`,'(B，90°)',`(B，${w})`),steps:[['旋转要说清三件事。',board(['绕哪个点','向哪个方向','转多少度'])],['少写一件，别人就不知道怎样转。',grid(spin(X(5),Y(2),cw?90:-90,tile(5,2))+pt(5,2,'B'))],[`三样都写上：<b>(B，${w}，90°)</b>。`]]}}
  return {q:'怎样平移，才能把拼图放进红色虚线框？选出正确的记录。',pic:q0,...pick(rec(a,b),rec(a-2,b),rec(b,a),rec(a,b,'←','↓')),steps:[['先选一个角来看，比如左上角。',grid(tile(1,0)+hole+C(X(1),Y(0),5,red)+C(X(1+a),Y(b),5,green))],[`先横着走。从左上角数到虚线框的左上角，向右 ${a} 格。`,grid(tile(1,0)+hole+arrow(X(1),Y(0),X(1+a),Y(0)))],[`再向下 ${b} 格。`,grid(tile(1,0)+hole+arrow(X(1),Y(0),X(1+a),Y(0))+arrow(X(1+a),Y(0),X(1+a),Y(b),green))],[`记作 <b>${rec(a,b)}</b>。看它拼进去。`,grid(hole+slide(a*g,b*g,tile(1,0)))]]}
}
window.addMath({unit:1,title:'图形的运动',realm:'剪纸幻境',theme:'harbor',tint:'dawn',
guide:[['平移','找一个点和它的对应点来数格子。位置变了，形状和大小不变。'],['旋转','说清绕哪个点、什么方向、转多少度。中心点不动。'],['轴对称','对折后两边完全重合。对称点到对称轴的距离相等。']],
list:[{page:2,title:'平移了几格',tip:'数对应点，不数中间的空格',make:shift},{page:3,title:'平移到哪里',tip:'盯住一个点，走一格数 1',make:landing},{page:4,title:'指针怎样转',tip:'绕哪个点、什么方向、多少度',make:turning},{page:5,title:'图形转 90°',tip:'抓住一条边来转',make:turned},{page:9,title:'找对称轴',tip:'对折后完全重合',make:axes},{page:10,title:'补全对称图形',tip:'两边到对称轴一样远',make:mirror},{page:14,title:'图案的还原',tip:'方向和格数都要记',make:restore}]})

// ---- unit 2 ----
const topics=[['古筝','琵琶','笛子','二胡'],['跳绳','跑步','踢毽','游泳'],['绘画','合唱','围棋','足球']]
const poll=()=>{const c=P(topics).slice(0,3),b=c.map(()=>R(6,20)),w=c.map(()=>R(6,20));return {c,b,w}}
const sum=a=>a.reduce((x,y)=>x+y,0)
function chart(k){
  const {c,b,w}=poll(),i=R(0,2),tot=c.map((_,n)=>b[n]+w[n]),show=(hide=[],mark=[])=>{const v=(r,n,x)=>hide.some(h=>h[0]===r&&h[1]===n)?'？':x;return table(['','合计',...c],[['总计',v(1,1,sum(tot)),...tot.map((x,n)=>v(1,n+2,x))],['男生',v(2,1,sum(b)),...b.map((x,n)=>v(2,n+2,x))],['女生',v(3,1,sum(w)),...w.map((x,n)=>v(3,n+2,x))]],mark)}
  if(k===1){const h=[[1,1]];return {q:'三个小组一共有多少人？（单位：人）',pic:show(h),...num(sum(tot),'人',[[sum(b),'这只是男生的人数。'],[sum(w),'这只是女生的人数。']]),steps:[['“总计”那一行、“合计”那一列交叉的格子，就是全部人数。',show(h,[[1,1]])],['看“合计”这一列：男生合计加女生合计。',show(h,[[2,1],[3,1]])],[`${sum(b)} + ${sum(w)} = ${sum(tot)}，一共 <b>${sum(tot)}</b> 人。`],[`也可以横着加来检查：${tot.join(' + ')} = ${sum(tot)}。结果一样，就对了。`,show([],[[1,2],[1,3],[1,4]])]]}}
  if(k===2){const h=[[2,i+2]],o=[0,1,2].filter(n=>n!==i);return {q:`男生一共 ${sum(b)} 人。${c[i]}小组有男生多少人？`,pic:show([...h,[1,i+2],[1,1]]),...num(b[i],'人',[[sum(b)-b[o[0]],'只减了一个小组，还要再减一个。']]),steps:[['横着看“男生”这一行。',show([...h,[1,i+2],[1,1]],[[2,1],[2,2],[2,3],[2,4]])],['合计里包含了三个小组。减去知道的两个，剩下的就是要求的。'],[`${sum(b)} - ${b[o[0]]} - ${b[o[1]]} = ${b[i]}，是 <b>${b[i]}</b> 人。`,show([],[[2,i+2]])]]}}
  if(k===3){while(new Set(b).size<3)b[R(0,2)]=R(6,20);const m=b.indexOf(Math.max(...b));return {q:'老师想给<b>男生最多</b>的小组多准备器材。应该是哪个小组？',pic:table(['',...c],[['男生',...b],['女生',...w]]),...pick(c[m],...c.filter((_,n)=>n!==m)),steps:[['问题只问男生，所以只看“男生”这一行。',table(['',...c],[['男生',...b],['女生',...w]],[[1,1],[1,2],[1,3]])],[`比较 ${b.join('、')}，最大的是 ${b[m]}。`,table(['',...c],[['男生',...b],['女生',...w]],[[1,m+1]])],[`往上看，它是 <b>${c[m]}</b>小组。`]]}}
  const h=[[3,i+2],[3,1],[1,1]];return {q:`${c[i]}小组的女生有多少人？（单位：人）`,pic:show(h),...num(w[i],'人',[[tot[i]+b[i],'总计已经包含男生了，应该用减法。']]),steps:[[`竖着看“${c[i]}”这一列。`,show(h,[[1,i+2],[2,i+2],[3,i+2]])],['总计 = 男生 + 女生。知道总计和男生，求女生用减法。',show(h,[[1,i+2],[2,i+2]])],[`${tot[i]} - ${b[i]} = ${w[i]}，女生有 <b>${w[i]}</b> 人。`,show([],[[3,i+2]])]]}
}
const bars=(c,b,w,u,o={})=>{const h=u=>u*18,y0=168,top=8,ox=40;let s=''
  for(let i=0;i<=top;i++)s+=L(ox,y0-i*18,312,y0-i*18,'#c5dcf2',1)+T(ox-6,y0-i*18+4,i*u,11,ink,'end')
  c.forEach((n,i)=>{const x=ox+14+i*90;s+=B(x,y0-b[i]/u*18,28,b[i]/u*18,'#7fc4f5',blue)+B(x+28,y0-w[i]/u*18,28,w[i]/u*18,'#ffb3c6','#d8527a')+T(x+28,y0+16,n,13)
    if(o.show)s+=T(x+14,y0-b[i]/u*18-4,b[i],12,blue)+T(x+42,y0-w[i]/u*18-4,w[i],12,'#c33a65')})
  s+=B(196,4,12,10,'#7fc4f5',blue)+T(212,13,'男生',11,ink,'start')+B(252,4,12,10,'#ffb3c6','#d8527a')+T(268,13,'女生',11,ink,'start')+(o.more||'')
  return pic(s,192)}
const graph=(half)=>{const c=P(topics).slice(0,3),u=P([2,5,10]),v=()=>u*(R(2,7)+(half&&u%2===0&&rnd()<.5?.5:0));let b,w;do{b=c.map(v);w=c.map(v)}while(b.some((x,i)=>x===w[i]));return {c,b,w,u}}
function reading(k){
  const {c,b,w,u}=graph(k===1),i=R(0,2),boy=rnd()<.5,who=boy?'男生':'女生',v=(boy?b:w)[i],x=54+i*90+(boy?14:42),y=168-v/u*18
  const guide=L(40,y,x,y,red,2.2,'5 4')+C(40,y,4,red)
  if(k===2){const n=R(2,8);return {q:`条形图里 1 格表示 <b>${u}</b> 人。要画出 <b>${n*u}</b> 人的直条，应该画几格高？`,pic:'',...num(n,'格',[[n*u*u,'应该用除法，看里面有几个'+u+'。']]),steps:[[`1 格代表 ${u} 人。`,pic(B(140,130,40,30)+T(200,150,u+' 人',16,ink,'start'))],[`想：${n*u} 里面有几个 ${u}？`,pic(Array.from({length:n},(_,j)=>B(140,160-(j+1)*18,40,18)).join('')+T(200,100,n*u+' 人',16,ink,'start'))],[`${n*u} ÷ ${u} = ${n}，画 <b>${n}</b> 格。`]]}}
  if(k===3){const t=b[i]+w[i];return {q:`喜欢${c[i]}的男生和女生<b>一共</b>有多少人？`,pic:bars(c,b,w,u),...num(t,'人',[[t/u,'这是格数，还要看 1 格表示几人。'],[b[i],'还有女生没加。'],[w[i],'还有男生没加。']]),steps:[[`先看左边的数：1 格表示 ${u} 人。`,bars(c,b,w,u)],[`${c[i]}：蓝色是男生 ${b[i]} 人，粉色是女生 ${w[i]} 人。`,bars(c,b,w,u,{show:1})],[`${b[i]} + ${w[i]} = ${t}，一共 <b>${t}</b> 人。`]]}}
  return {q:`看图，喜欢${c[i]}的<b>${who}</b>有多少人？`,pic:bars(c,b,w,u),...num(v,'人',[[v/u,'你数的是格数。1 格表示 '+u+' 人。'],[(boy?w:b)[i],'看错颜色了。先看右上角的图例。']]),steps:[[`先看图例：${boy?'蓝色':'粉色'}表示${who}。`,bars(c,b,w,u)],[`再看左边的数：1 格表示 ${u} 人。`,bars(c,b,w,u,{more:L(40,168,40,150,red,4)})],[`找到${c[i]}的${boy?'蓝色':'粉色'}直条，从顶端<b>水平</b>看向左边。`,bars(c,b,w,u,{more:guide})],[v%u?`它在两条线的正中间，是半格。${N(v/u)} × ${u} = ${v}，有 <b>${v}</b> 人。`:`${v/u} × ${u} = ${v}，有 <b>${v}</b> 人。`,bars(c,b,w,u,{more:guide+T(56,y-5,v,14,red)})]]}
}
function gap(k){
  let d;do{d=graph();d.d=d.b.map((x,i)=>Math.abs(x-d.w[i]))}while(new Set(d.d).size<3||sum(d.b)===sum(d.w));const {c,b,w,u}=d,most=k!==2,m=d.d.indexOf(most?Math.max(...d.d):Math.min(...d.d)),i=R(0,2)
  const marks=c.map((_,n)=>{const x=54+n*90+28,a=168-b[n]/u*18,z=168-w[n]/u*18;return L(x,a,x,z,red,4)}).join('')
  if(k===1)return {q:`喜欢${c[i]}的男生和女生<b>相差</b>多少人？`,pic:bars(c,b,w,u),...num(d.d[i],'人',[[d.d[i]/u,'这是相差的格数，还要乘 '+u+'。'],[b[i]+w[i],'相差要用减法。']]),steps:[[`找到${c[i]}这一组的两根直条。`,bars(c,b,w,u,{show:1})],['相差就是高出来的那一段。',bars(c,b,w,u,{more:marks})],[`${Math.max(b[i],w[i])} - ${Math.min(b[i],w[i])} = ${d.d[i]}，相差 <b>${d.d[i]}</b> 人。`,bars(c,b,w,u,{show:1})]]}
  if(k===3){const s=sum(b),t=sum(w),D=Math.abs(s-t);return {q:`把三项加起来，男生和女生的总人数相差多少人？`,pic:bars(c,b,w,u),...num(D,'人',[[s,'这是男生总人数，还要和女生比。'],[t,'这是女生总人数，还要和男生比。']]),steps:[['分别加起来，再比较。',bars(c,b,w,u,{show:1})],[`男生：${b.join(' + ')} = ${s}。`],[`女生：${w.join(' + ')} = ${t}。`],[`${Math.max(s,t)} - ${Math.min(s,t)} = ${D}，相差 <b>${D}</b> 人。`]]}}
  return {q:`哪一项男生和女生的人数相差<b>最${most?'大':'小'}</b>？`,pic:bars(c,b,w,u),...pick(c[m],...c.filter((_,n)=>n!==m)),steps:[['一组一组看，每组两根直条是一对。',bars(c,b,w,u)],['看两根直条的<b>高度差</b>，就是红线这一段。',bars(c,b,w,u,{more:marks})],[c.map((n,j)=>`${n}：${Math.max(b[j],w[j])} - ${Math.min(b[j],w[j])} = ${d.d[j]}`).join('；')+'。',bars(c,b,w,u,{show:1})],[`最${most?'大':'小'}的是 ${d.d[m]}，所以是 <b>${c[m]}</b>。`,bars(c,b,w,u,{more:marks})]]}
}
const clock=(h,m)=>{const t=h*60+m;return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function travel(k){
  const a=R(3,9),b=R(12,28),c=R(2,8),t=a+b+c,road=(m=[1,1,1])=>pic(C(24,90,7,green)+C(296,90,7,red)+[['步行',a,24,80],['公交车',b,80,230],['步行',c,230,296]].map(([n,v,x,y],i)=>L(x+(i?0:7),90,y-(i===2?7:0),90,m[i]?(i===1?blue:gold):'#c5dcf2',i===1?7:4)+T((x+y)/2,76,m[i]?v+' 分':'',14,red)+T((x+y)/2,114,n,13)).join('')+T(24,140,'家',15)+T(292,140,'博物馆',15),160)
  if(k===1){const h=R(8,9),m=R(35,55),arr=clock(h,m+t);return {q:`乐乐 <b>${clock(h,m)}</b> 从家出发，路上一共用 <b>${t}</b> 分钟。他什么时候到？`,pic:road(),...pick(arr,clock(h,m+t+10),clock(h+1,m),clock(h,m+t-5)),steps:[['到达时刻 = 出发时刻 + 用的时间。',road()],[`先凑到整点：从 ${clock(h,m)} 到 ${h+1}:00 要 ${60-m} 分钟。`,pic(L(20,90,300,90,ink,3)+C(40,90,6,green)+C(160,90,6,gold)+C(280,90,6,red)+T(40,120,clock(h,m))+T(160,120,(h+1)+':00')+T(280,120,'？',18,red)+T(100,78,60-m+' 分',14,red),150)],[m+t>=60?`${t} - ${60-m} = ${t-60+m}，过了整点还要走 ${t-60+m} 分钟。`:`${t} 分钟不够走到整点，直接加：${m} + ${t} = ${m+t}。`],[`所以 <b>${arr}</b> 到。`,pic(L(20,90,300,90,ink,3)+C(40,90,6,green)+C(280,90,6,red)+T(40,120,clock(h,m))+T(280,120,arr,16,red)+arrow(48,70,272,70)+T(160,60,t+' 分'),150)]]}}
  if(k===2){const h=R(9,10),e=P([0,10,20,30]),go=clock(h,e+60-t);return {q:`博物馆 <b>${clock(h+1,e)}</b> 开始讲解，路上要 <b>${t}</b> 分钟。最晚几时几分出发？`,pic:road(),...pick(go,clock(h+1,e+t),clock(h,e+60-t+10),clock(h,e+60-t-10)),steps:[['知道到达时刻，倒着往前推。用减法。',road()],[`先想 1 小时：${clock(h+1,e)} 往前 60 分钟是 ${clock(h,e)}。`],[`其实只要 ${t} 分钟，多退了 60 - ${t} = ${60-t} 分钟，要加回来。`],[`${clock(h,e)} 再加 ${60-t} 分钟，是 <b>${go}</b>。`]]}}
  if(k===3){const n=R(3,5),p=P([2,3,4]),taxi=n*p+R(6,20);return {q:`${n} 个人去博物馆。地铁票每人 <b>${p}</b> 元，打车一共 <b>${taxi}</b> 元。坐地铁能省多少元？`,pic:'',...num(taxi-n*p,'元',[[taxi-p,'地铁票要买 '+n+' 张，不是 1 张。'],[n*p,'这是地铁一共花的钱，还要和打车比。']]),steps:[['先算地铁一共要多少钱。',pic(Array.from({length:n},(_,i)=>B(20+i*58,60,48,34,'#d5ebff')+T(44+i*58,83,p+' 元',14)).join(''),150)],[`${p} × ${n} = ${n*p}，地铁一共 ${n*p} 元。`],[`${taxi} - ${n*p} = ${taxi-n*p}，能省 <b>${taxi-n*p}</b> 元。坐地铁还更环保。`]]}}
  return {q:`乐乐先步行，再坐公交车，最后步行到博物馆。路上一共用多少分钟？`,pic:road(),...num(t,'分钟',[[b,'只算了坐车的时间，还有两段步行。'],[a+b,'最后还有一段步行没加。']]),steps:[['从家开始，跟着路线一段一段走。',road([1,0,0])],['每一段的时间都要算上，别漏掉两头的步行。',road()],[`${a} + ${b} + ${c} = ${t}，一共 <b>${t}</b> 分钟。`]]}
}
window.addMath({unit:2,title:'统计表和条形统计图（二）',realm:'数据星城',theme:'sky',tint:'bloom',
guide:[['复式统计表','横着看是一行，竖着看是一列。总计 = 各部分相加。'],['复式条形统计图','先看图例分清颜色，再看 1 格表示几。']],
list:[{page:18,title:'看懂复式统计表',tip:'总计 = 男生 + 女生',make:chart},{page:20,title:'读出直条的数',tip:'先看图例，再看 1 格表示几',make:reading},{page:21,title:'比一比谁差得多',tip:'看两根直条的高度差',make:gap},{page:26,title:'绿色出行算时间',tip:'一段一段加，不漏掉',make:travel}]})
})()
