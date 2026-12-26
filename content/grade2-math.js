// 苏教版二上，按 2022 课标修订教材的六个单元、三次实践活动和期末复习编写。
// 题图、数字、讲解共用同一组随机参数。复习保留出处，错题本可以按种子重放。
(() => {
'use strict'
const {R,P,mix,ink,blue,red,green,gold,pic,T,L,G,C,B,arrow,grid,X,Y,board,pick,num,table}=window.MathKit
const draw=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const card=(op,small='')=>board(small?[[small,blue,16],[op,ink,23]]:[[op,ink,24]])
const lesson=(page,title,tip,make)=>({page,title,tip,make})
const units=[]
function unit(n,title,realm,theme,tint,list){
  const guide=list.map(s=>[s.title,s.tip])
  window.addMath({grade:2,edition:'苏教版 · 新版',unit:n,title,realm,theme,tint,guide,list})
  units.push({title,list})
}
function task(q,picture,answer,idea,work,result,model,solution){
  return {q,pic:picture,...answer,steps:[[idea,picture],[work,model||picture],[result,solution||model||picture]]}
}
const many=(good,bad)=>({type:'multi',ans:good.join(','),options:mix([...good,...bad])})
const order=a=>({type:'order',ans:a.join('|'),options:mix(a)})
const digits='零一二三四五六七八九'
const say=n=>n<10?digits[n]:(n>=20?digits[Math.floor(n/10)]:'')+'十'+(n%10?digits[n%10]:'')
const rhyme=(a,b)=>say(Math.min(a,b))+say(Math.max(a,b))+(a*b<10?'得':'')+say(a*b)
const times=(a,b)=>a+' × '+b+' = '+a*b
const divide=(n,b)=>n+' ÷ '+b+' = '+n/b
// Each row is a tray. The separated last tray can be covered, or contain fewer gems.
function gems(rows,cols,last=cols,hide=false){
  const dy=Math.min(35,155/rows),dx=Math.min(32,270/cols),r=Math.min(10,dy*.33,dx*.33)
  return pic(draw(rows,i=>{
    const y=9+dy*i,x=160-dx*cols/2,end=i===rows-1
    return B(x-5,y,cols*dx+10,dy-3,end&&last!==cols?'#ffefd1':'#e6f3fd','#b3daf4')+
      (hide&&end?T(160,y+dy*.65,'？',16,red):draw(end?last:cols,j=>{
        const cx=x+dx*(j+.5),cy=y+(dy-3)/2
        return C(cx,cy,r,i%2?'#168465':blue)+C(cx-r*.3,cy-r*.3,r*.32,'#baf7ff')
      }))
  }),rows*dy+15)
}
function groups(k){
  const a=R(2,5),b=P([2,3,4,5,6].filter(n=>n!==a)),n=a*b
  const sum=Array(a).fill(b).join(' + '),v=[n,b,a,n][k],part=['一共有几颗宝石？','每排有几颗宝石？','相同的数连加了几次？','共要多少颗宝石？'][k]
  const q=k===2?sum+'，'+part:k===3?`给 ${a} 个盾牌各装 ${b} 颗宝石，`+part:'看宝石盘。'+part
  return task(q,k===2?card(sum):gems(a,b),num(v,k===2?'次':'颗'),
    '先数每排有几颗，再数有几排。',`每排 ${b} 颗，${a} 排就是 ${a} 个 ${b} 相加。`,
    `${sum} = ${n}。${part} 答案是 <b>${v}</b>。`,gems(a,b),card(times(a,b),a+' 个 '+b))
}
function intoTimes(k){
  const a=R(2,5),b=R(2,6),n=a*b,expr=b+' × '+a,wrong=a+' + '+b
  if(k===3&&P([true,false])){
    const empties=pic(draw(a,i=>B(12+i*296/a,12,285/a-4,46,'#e6f3fd','#85bcec')),70)
    return task(`这里有 ${a} 个空盒，每盒 0 颗宝石。盒里一共有几颗？`,empties,num(0,'颗',[[a,'这是盒子的数量，盒里没有宝石。']]),
      '一个空盒里是 0 颗。',a+' 个 0 相加还是 0。',times(a,0)+'，一个数和 0 相乘，积是 0。',card(Array(a).fill(0).join(' + ')),card(times(a,0)))
  }
  const q=['哪道乘法算式表示这盘宝石的总数？','把下面的连加改成乘法。','每排一样多，最后一排被盖住了。一共有几颗？',`每条小船坐 ${b} 人，${a} 条坐满，一共坐几人？`][k]
  return task(q,k===1?card(Array(a).fill(b).join(' + ')):gems(a,b,b,k===2),
    k<2?pick(expr,wrong,(b+1)+' × '+a,b+' × '+(a+1)):num(n,k===2?'颗':'人',[[a+b,'每份都要算进去，不能只把这两个数相加。']]),
    `每份 ${b} 个，每份同样多。`,`有 ${a} 份，写成 ${expr}，也能写成 ${a} × ${b}。`,
    `两个乘数交换位置，积一样。<b>${times(b,a)}</b>。`,gems(a,b),card(times(b,a)))
}
function fact(top){
  return k=>{
    const b=top||R(1,4),a=R(1,b),n=a*b,rev=k===2,school=top>=7
    const q=[`算一算，${a} × ${b} 等于几？`,'补全口诀，积是多少？',school?`${n} ÷ ${b} 等于几？`:`□ × ${b} = ${n}，□ 里填几？`,`每队 ${b} 个小伙伴，${a} 队共几人？`][k]
    const hint=say(a)+say(b)+(n<10?'得':'')
    return task(q,k===0?gems(a,b):k===1?card(hint+'？'):k===2?card(school?n+' ÷ '+b+' = □':'□ × '+b+' = '+n):card(a+' 队','每队 '+b+' 人'),
      num(rev?a:n,k===3?'人':'',rev?[]:[[a+b,'求几个相同数的和，要用乘法。']]),
      rev?`想，几个 ${b} 正好是 ${n}？`:`摆出 ${a} 排，每排 ${b} 个。`,
      `一起读口诀，<b>${rhyme(a,b)}</b>。`,
      rev?`因为 ${times(a,b)}，所以${school?divide(n,b):'方框填 '+a}。`:`${times(a,b)}，一共是 <b>${n}</b>。`,
      gems(a,b),card(school&&rev?divide(n,b):times(a,b),rhyme(a,b)))
  }
}
function uneven(k){
  const a=R(2,5),b=R(3,6),r=R(1,b-1),sum=a*b+r,sub=k===1||k===3
  const op=sub?(a+1)+' × '+b+' - '+(b-r):a+' × '+b+' + '+r
  return task([ '最后一排没放满，共有几颗？','先把空位补满，再减去补的宝石。原来有几颗？',`共 ${sum} 颗，${a} 排各放 ${b} 颗。最后一排放几颗？`,`${a+1} 盒原本每盒 ${b} 颗，送出 ${b-r} 颗。还剩几颗？`][k],
    gems(a+1,b,r,k===2),num(k===2?r:sum,'颗'),
    sub?`满盘能放 ${a+1} 个 ${b}。`:`先看装满的 ${a} 排。`,
    sub?times(a+1,b)+'，空了 '+(b-r)+' 个位置。':times(a,b)+'，这是前面几排的总数。',
    k===2?`用总数减去装满的部分，${sum} - ${a*b} = ${r}（颗）。`:`${op} = <b>${sum}</b>（颗）。`,
    gems(a+1,b,r),card(k===2?sum+' - '+a*b+' = '+r:op+' = '+sum))
}
unit(1,'1～6 的表内乘法','宝石船坞','harbor','dawn',[
  lesson(2,'几排宝石','先找每排有几个，再数一共有几排',groups),
  lesson(4,'把连加变成乘法','每份一样多，才可以直接用乘法',intoTimes),
  lesson(6,'横看竖看','交换两个乘数，积不变',k=>{
    const a=R(2,5),b=P([2,3,4,5,6].filter(v=>v!==a)),n=a*b
    const good=[a+'×'+b,b+'×'+a],bad=[(a+1)+'×'+b,a+'×'+(b-1)]
    return task(['点亮两道能算出宝石总数的乘法。','把托盘横过来，宝石变成了几颗？',`哪些算式的积是 ${n}？全部选出来。`,'把托盘转一下，让每一列变成一排。现在每排有几颗？'][k],
      gems(a,b),k%2?num(k===1?n:a,'颗'):many(good,bad),'横着看，一排算一份。',`横着看是 ${a} 个 ${b}，转过来看是 ${b} 个 ${a}。`,
      `转过来每排 ${a} 颗。两种数法都得到 ${n} 颗。`,gems(b,a),board([times(a,b),times(b,a)]))
  }),
  lesson(9,'五的口诀列车','多一节车厢就再加 5',fact(5)),
  lesson(11,'六的口诀擂台','从会背的一句加一个 6 或减一个 6',fact(6)),
  lesson(13,'一到四的口诀','一乘几还得几，几个几要数清',fact(0)),
  lesson(16,'不满一排怎么办','先乘出整排，再加零散的或减去空位',uneven)
])

function share(k){
  const a=R(2,5),b=R(2,5),n=a*b,off=R(1,b-1),bad=[b+off,b-off,...Array(a-2).fill(b)]
  const uneven=mix(bad),fair=Array(a).fill(b),equal=k<2?P([true,false]):k===3
  return task(['每只盘里一样多吗？',`共 ${n} 颗，这样分是平均分吗？`,`要让每盘一样多，多的那盘要移几颗给少的？`,`把 ${n} 颗分给 ${a} 只小松鼠，平均每只得几颗？`][k],
    k===3?card(n+' 颗',a+' 只小松鼠'):table(Array.from({length:a},(_,i)=>'盘'+(i+1)),[equal?fair:uneven]),
    k<2?pick(equal?'是':'不是',equal?'不是':'是'):num(k===2?off:b,'颗'),
    '每一份都同样多，才叫平均分。',
    !equal?`把 ${b+off} 颗里的 ${off} 颗移给只有 ${b-off} 颗的那盘。`:`每次每盘放一颗，可以放 ${b} 轮。`,
    k<2&&!equal?'原来各盘不同，不是平均分。调整后每盘都一样多。':k===2?`只要移动 ${off} 颗，每盘就是 ${b} 颗了。`:`每盘都是 ${b} 颗，正好平均分。`,gems(a,b))
}
function split(per){
  return k=>{
    const a=R(2,6),b=R(2,6),n=a*b
    const info=per?'每 '+b+' 颗装一盒':'平均装进 '+a+' 盒',ask=per?'能装几盒？':'每盒有几颗？'
    const divisor=per?b:a,v=per?a:b,op=n+' ÷ '+divisor
    const q=k===2?`装好 ${a} 盒，每盒 ${b} 颗。原来有几颗？`:`有 ${n} 颗${k===3?'糖果':'宝石'}，${info}。${ask}${k===1?'选出除法算式。':''}`
    return task(q,k===2?gems(a,b):card(n+' 颗',info),
      k===1?pick(op,n+' × '+divisor,divisor+' ÷ '+n,n+' - '+divisor):num(k===2?n:v,k===2||!per?'颗':'盒'),
      k===2?'把几盒合起来，用乘法。':per?`每数到 ${b} 颗就圈起来。`:`一轮给每个盒子放一颗，一轮放 ${a} 颗。`,
      `正好排成 ${a} 排，每排 ${b} 颗。`,k===2?`一共 ${times(a,b)}（颗）。`:`${divide(n,divisor)}，${per?'能装 '+v+' 盒':'每盒 '+v+' 颗'}。`,
      gems(a,b),card(k===2?times(a,b):divide(n,divisor)))
  }
}
function inverse(max){
  return k=>{
    const b=max===6?R(2,6):R(7,9),a=R(1,b-1),n=a*b
    const q=[n+' ÷ '+a+' 等于几？','有两道除法和这道乘法是一家人。都找出来。',n+' ÷ □ = '+a+'，□ 里填几？',`把 ${n} 枚徽章平均放进 ${b} 个信封，每个信封里有几枚？`][k]
    return task(q,k===1?card(times(a,b)):k===0?gems(a,b):card(k===2?n+' ÷ □ = '+a:n+' 枚',k===3?b+' 个信封':''),
      k===1?many([n+'÷'+a,n+'÷'+b],[n+'÷'+(b+1),(n+1)+'÷'+b]):num(k===3?a:b,k===3?'枚':''),
      '先找出乘法里的两个乘数和积。',rhyme(a,b)+'，'+times(a,b)+'。',`用积除以一个乘数，得到另一个。左边的数都是 ${n}。<br>${divide(n,a)}，${divide(n,b)}。`,
      gems(a,b),board([times(a,b),divide(n,a),divide(n,b)]))
  }
}
// A square dissected on a 4 × 4 lattice. Rotate the board, but keep labels upright.
function tangram(k){
  const parts=[
    ['三角形',[[0,0],[4,0],[2,2]]],['三角形',[[0,0],[2,2],[0,4]]],
    ['三角形',[[4,0],[3,1],[4,2]]],['三角形',[[2,4],[4,2],[4,4]]],
    ['三角形',[[1,3],[2,2],[3,3]]],['正方形',[[2,2],[3,1],[4,2],[3,3]]],
    ['平行四边形',[[0,4],[1,3],[3,3],[2,4]]]]
  const ids=mix(['1','2','3','4','5','6','7']),turn=R(0,3)
  const locate=([a,b])=>{for(let i=0;i<turn;i++)[a,b]=[4-b,a];return [80+40*a,8+40*b]}
  const at=R(0,6),kind=parts[at][0],chosen=[ [at],[5],[5,6],[0,1] ][k]
  const render=solved=>pic(parts.map(([,pts],i)=>{
    const points=pts.map(locate),mid=j=>points.reduce((t,p)=>t+p[j],0)/points.length
    return G(points,solved?(chosen.includes(i)?'#ffcf5c':'#e1ebf4'):['#b9dbff','#ffdea2','#9de8d0','#d5c5fc','#fea3ad','#b8ebff','#b7e893'][i],ink)+T(mid(0),mid(1)+5,ids[i],15)
  }).join(''),176)
  const good=chosen.map(i=>ids[i]),bad=ids.filter(v=>!good.includes(v))
  return task([`第 ${ids[at]} 块是什么形状？`,'正方形是第几块？','把所有有四条边的板都点亮。','点亮最大的两块三角形。'][k],
    render(false),k===0?pick(kind,'三角形','正方形','平行四边形'):k===1?num(+good[0],'号'):many(good,bad),
    '从一个角出发，沿边走一圈，数一数有几条边。',
    k===3?'找两条占满大正方形一整条边的长边。':'三角形有三条边。正方形有四条一样长的边，四个角都是直角。',
    k===0?`第 ${good[0]} 块是${kind}。`:k===1?`转了方向也是正方形，是第 ${good[0]} 块。`:`看黄色，选第 ${good.join('、')} 块。`,render(true))
}
function chooseOp(max){
  return k=>{
    const b=max===9?R(7,9):R(2,6),a=R(2,b),n=a*b
    const q=[`每辆车坐 ${b} 人，${a} 辆坐满，一共几人？`,`${n} 人坐车，每辆坐 ${b} 人，需要几辆？`,`${n} 人平均坐 ${a} 辆车，每辆坐几人？`,`船上有 ${n} 个座位，已经坐了 ${b} 人。空几个？`][k]
    const ops=[a+' × '+b,n+' ÷ '+b,n+' ÷ '+a,n+' - '+b]
    const why=['每辆一样多，求总数，用乘法。','每辆坐几人，求能坐几辆，用除法。','知道总人数和车数，平均分，用除法。','要找空位，从全部座位中减去已坐的。'][k]
    const ans=[n,a,b,n-b][k]
    return task(q,card([a+' 辆，每辆 '+b+' 人',n+' 人，每辆 '+b+' 人',n+' 人，'+a+' 辆',n+' 个座位，坐了 '+b+' 人'][k]),
      num(ans,['人','辆','人','个'][k]),why,'选好算式，想一想每个数表示什么。',ops[k]+' = <b>'+ans+'</b>。',
      card(ops[k]+' = □'),card(ops[k]+' = '+ans))
  }
}
unit(2,'1～6 的表内除法','七彩拼图岛','sky','bloom',[
  lesson(20,'分得公平吗','平均分，每份必须一样多',share),
  lesson(22,'圈一圈，分几份','总数除以每份的个数，得到份数',split(true)),
  lesson(24,'分一分，每份几个','总数除以份数，得到每份的个数',split(false)),
  lesson(28,'用乘法口诀求商','想除数乘几等于被除数',inverse(6)),
  lesson(31,'乘还是除','先找要算的是总数、份数还是每份的个数',chooseOp(6)),
  lesson(33,'奇妙的七巧板','转动图形，边和角的数量都不变',tangram)
])

// The tap target uses the same grid coordinates as the battle engine.
const compass=['北','东','南','西']
function heading(k){
  const i=R(0,3),direction=compass[i],opposite=compass[(i+2)%4]
  const x=R(5,8),y=R(3,4),d=R(1,2),delta=[[0,-d],[d,0],[0,d],[-d,0]][i],tx=x+delta[0],ty=y+delta[1]
  const start=C(X(x),Y(y),7,blue)+T(X(x),Y(y)+(i===0?22:-11),'家',14,ink)
  const goal=C(X(tx),Y(ty),7,red)+T(X(tx),Y(ty)+(i===2?22:-11),'塔',14,red)
  const key=arrow(X(1),Y(2),X(1),Y(1),ink)+T(X(1),Y(1)-6,'北')
  const question=['红塔在家的哪一面？','从红塔回家，向哪面走？','家在塔的哪一面？',`从家向${direction}走 ${d} 格。点击建塔的位置。`][k]
  const ans=k===0?direction:opposite
  return task(question,grid(key+start+(k===3?'':goal)),k===3?{type:'tap',ans:tx+','+ty}:pick(ans,...compass),
    '看北箭头，上北下南，左西右东。',
    `从家到塔，向${direction}数 ${d} 格。`,k===3?`在红点建塔，离家 ${d} 格。`:k===0?'红塔就在家的'+direction+'面。':'换个起点，回家要向'+opposite+'走。',
    grid(key+start+arrow(X(x),Y(y),X(tx),Y(ty))+goal))
}
function trail(k){
  const left=P([-1,1]),up=P([-1,1]),dx=left*R(1,3),dy=up*R(1,2),x=R(5,7),y=R(3,4)
  const a=left<0?'西':'东',b=up<0?'北':'南',go=a+' '+Math.abs(dx)+' 格',then=b+' '+Math.abs(dy)+' 格'
  const key=arrow(X(1),Y(2),X(1),Y(1),ink)+T(X(1),Y(1)-6,'北')
  const start=C(X(x),Y(y),7,blue),end=C(X(x+dx),Y(y+dy),7,red)
  const first=arrow(X(x),Y(y),X(x+dx),Y(y),blue)
  const second=arrow(X(x+dx),Y(y),X(x+dx),Y(y+dy),red)
  const q=[`从蓝点先向${go}，再向${then}。点出终点。`,`先向${then}，再向${go}，点出终点。`,'从蓝点走到红点，先横着再竖着。第二步向哪面走？','从红点沿原路回蓝点，第一步向哪面走？'][k]
  const back=b==='北'?'南':'北'
  return task(q,grid(key+start+(k>=2?first+second+end:'')),k<2?{type:'tap',ans:(x+dx)+','+(y+dy)}:pick(k===2?b:back,...compass),
    '从蓝点出发，走到下一个交叉点才算一格。',
    k===1?'先向'+then+'。':'先向'+go+'。',
    k===3?'去时最后向'+b+'走，回来先向'+back+'走。':k===1?'再向'+go+'，落在红点。':'再向'+then+'，落在红点。',
    grid(key+start+(k===1?arrow(X(x),Y(y),X(x),Y(y+dy),blue):first)),
    grid(key+start+(k===1?arrow(X(x),Y(y),X(x),Y(y+dy),blue)+arrow(X(x),Y(y+dy),X(x+dx),Y(y+dy)):first+second)+end))
}
unit(3,'7～9 的表内乘除法','指南针群岛','harbor','forest',[
  lesson(40,'七的口诀','一个星期有七天，多一周就多 7 天',fact(7)),
  lesson(39,'八的口诀','四个八合起来是三十二，再加一个八是四十',fact(8)),
  lesson(39,'九的口诀','九比十少一，几个九比几个十少几',fact(9)),
  lesson(39,'口诀找家人','乘法和对应的两道除法共用一句口诀',inverse(9)),
  lesson(39,'车船调度员','先辨明是平均分、合起来还是求剩余',chooseOp(9)),
  lesson(56,'生活中的方向','先找北，再看从哪里出发',heading),
  lesson(56,'寻宝路线','走一步停一下，换方向再数格子',trail)
])

// Three abacus rods share positions with the place-value cards.
function beads(n){
  return pic(draw(3,i=>{
    const x=72+i*88,count=+String(n)[i]
    return B(x-40,8,80,150,'#eef6ff','#bdd8ee')+L(x,16,x,128,ink,3)+T(x,150,['百位','十位','个位'][i],16)+
      draw(count,j=>B(x-21,117-12*j,42,9,['#ffbe4a','#58b4fb','#45d5a3'][i],ink))
  }),166)
}
const read=n=>digits[Math.floor(n/100)]+'百'+(Math.floor(n/10)%10?digits[Math.floor(n/10)%10]+'十':n%10?'零':'')+(n%10?digits[n%10]:'')
function places(k){
  const a=R(1,9),b=k===1?0:R(1,9),c=k===2?0:R(1,9),n=100*a+10*b+c
  const v=k===3?b*10:n
  return task(['计数器上表示多少？','十位空着。把这个三位数写出来。','把这个数写出来，注意个位。',`十位上的 ${b} 颗珠子一共表示多少？`][k],beads(n),
    num(v,'',k===3?[[b,'十位上的每一颗珠子表示一个十。']]:[]),
    '从左到右，依次是百位、十位和个位。',`${a} 个百、${b} 个十和 ${c} 个一，空位写 0。`,
    k===3?`${b} 个十是 ${v}。`:`合起来是 <b>${n}</b>，读作${read(n)}。`,
    table(['百','十','个'],[[a,b,c]]),card(n,read(n)))
}
function spell(k){
  const a=R(1,9),b=R(1,9),c=P([1,2,3,4,5,6,7,8,9].filter(v=>v!==b))
  const n=[100*a+c,100*a+10*b,100*a+10*b+c,100*a][k],tens=Math.floor(n/10)%10,ones=n%10
  const others=[100*a+c,100*a+10*c,100*a+10*b+c,a*100,100*a+10*c+b].filter(v=>v!==n)
  return task(k%2?'按读音选出正确的数。':'这个数怎么读？',card(k%2?read(n):n),
    k%2?pick(n,...others):pick(read(n),...others.map(read)),
    '从最高位开始读。百位数字读完要带上“百”。',
    '中间只有十位空着、个位有数时，补读一个“零”。末尾的零不用读。',
    `${tens} 个十、${ones} 个一，和 ${a} 个百合起来是 ${n}，读作<b>${read(n)}</b>。`,beads(n),card(n,read(n)))
}
function skipCount(k){
  const d=[1,10,100,-1][k],cross=R(3,7)*100,start=cross-2*d,values=Array.from({length:5},(_,i)=>start+i*d)
  const at=R(1,3)
  return task('沿着同样的规律走，丢了哪一级台阶？',table(['①','②','③','④','⑤'],[values.map((v,i)=>i===at?'？':v)]),
    num(values[at]),'找两个挨在一起的数，看看每次怎样变。',`每次${d>0?'加':'减'} ${Math.abs(d)}。${d>0?'满十向前一位进一。':'如果个位是 0，就从十位借一个十。'}`,
    `缺的是 ${values[at]}。把这一串数再读一遍。`,table(['①','②','③','④','⑤'],[values],[[1,at]]))
}
function arrange(k){
  const h=100*R(1,9),t=10*R(1,8),d=R(0,5)
  const nums=k===0?[h+d,h+t+d,h+t+d+1,h+t+d+2]:k===1?[h+d,h+10+d,h+20+d,h+30+d]:mix([1,2,3,4,5,6,7,8,9]).slice(0,4).map(v=>100*v+R(0,99)).sort((a,b)=>a-b)
  const a=(k%2?nums.slice().reverse():nums).map(String)
  return task(k%2?'给飞船排队，从大到小点数字。':'给飞船排队，从小到大点数字。',card(mix(nums).join(' '),k%2?'大 → 小':'小 → 大'),
    order(a),'三位数比大小，先比百位。','百位相同，就比十位。十位相同，再比个位。',
    '排好了，'+a.join(k%2?' ＞ ':' ＜ ')+'。',table(['百位','十位','个位'],a.map(v=>v.split(''))),board([[a.join(k%2?' ＞ ':' ＜ '),ink,17]]))
}
function vault(k){
  const ds=mix([1,2,3,4,5,6,7,8,9]).slice(0,3).sort((a,b)=>a-b)
  const [a,b,c]=ds,code=[[c,b,a],[a,b,c],[b,c,a],[b,a,c]][k]
  const v=Number(code.join(''))
  return task('每张卡用一次。'+['拼出最大的三位数。','拼出最小的三位数。',`百位必须是 ${b}，剩下两张怎么拼才能最大？填整个数。`,`百位必须是 ${b}，剩下两张怎么拼才能最小？填整个数。`][k],
    card(mix(ds).join('　　')),num(v),
    '高位更重要，先放百位。',`百位放 ${code[0]}。剩下两张，${k%2?'小':'大'}的放十位。`,
    `保险箱的密码是 <b>${v}</b>。`,table(['百位','十位','个位'],[[code[0],code[1],'？']]),beads(v))
}
unit(4,'认识三位数','百位密码城','aurora','sunset',[
  lesson(61,'拨珠读数','一个百是十个十，哪一位没有珠子就写 0',places),
  lesson(61,'零躲在哪里','中间的零要读，末尾的零不读',spell),
  lesson(61,'跨百台阶','先看每次相差多少，再往前或往后数',skipCount),
  lesson(61,'飞船排队','从最高位比起，相同时再比下一位',arrange),
  lesson(61,'三位密码锁','同样的三个数字，越大的放得越靠左，拼出的数就越大',vault)
])

// A partial column shows the ones first. Red carries and borrow marks appear only in the explanation.
function column(a,b,minus,phase=0){
  const sign=minus?'−':'+',t=Math.floor(a/10),u=a%10,v=b%10,regroup=minus?u<v:u+v>=10
  const full=minus?a-b:a+b
  function row(y,n,color=ink){
    return T(145,y,Math.floor(n/10),24,color)+T(188,y,n%10,24,color)
  }
  return pic(T(145,21,'十',15,blue)+T(188,21,'个',15,blue)+
    B(phase===2?124:167,28,42,115,'#fff0bb','none')+
    row(56,a)+T(100,98,sign,27)+row(98,b)+L(91,107,220,107)+
    (phase&&regroup?(minus?C(145,31,3,red)+T(234,49,'借 1 个十',14,red):T(161,101,1,13,red)+T(254,90,'进 1 个十',14,red)):'')+
    (phase===2?row(135,full,green):T(188,135,phase?full%10:'？',24,green)),154)
}
function written(minus,regroup){
  return k=>{
    const t=minus?R(4,9):R(1,5),s=minus?R(1,t-2):R(1,9-t-(regroup?1:0))
    const u=minus?(regroup?R(0,8):R(1,9)):(regroup?R(1,9):R(0,8))
    const v=minus?(regroup?R(u+1,9):R(0,u)):(regroup?R(10-u,9):R(0,9-u))
    const a=t*10+u,b=s*10+v,sign=minus?' - ':' + ',n=minus?a-b:a+b
    const trap=regroup?n+(minus?10:-10):n+1
    const eq=a+sign+b+' = '+n
    const ones=minus?(regroup?10+u:u)-v:u+v
    const idea=minus?(regroup?'个位不够减，向十位借 1 个十，换成 10 个一。':'个位够减，直接相减。'):(regroup?'个位相加满十，向十位进 1。':'个位相加不满十，不用进位。')
    const work=(minus&&regroup?10+u:u)+sign+v+' = '+ones+'，个位写 '+n%10+'。'
    const lead=minus?(regroup?t-1:t)+' - '+s:t+' + '+s+(regroup?' + 1':'')
    const q=['算一算，答案是多少？',a+sign+b+' 等于几？',`小飞算出 ${a}${sign}${b} = ${trap}。修好它，填正确的结果。`,
      minus?`有 ${a} 张车票，售出 ${b} 张，还剩几张？`:`白船有 ${a} 人，蓝船有 ${b} 人，两船共几人？`][k]
    return task(q,k===1||k===3?card(a+sign+b+' = □'):column(a,b,minus),
      num(n,k===3?(minus?'张':'人'):'',[[trap,regroup?(minus?'借了 1 个十，记得十位少了 1。':'别忘了加上个位进的 1。'):'回到个位，再仔细算一次。']]),
      '相同数位对齐。'+idea,work,'十位算 '+lead+' = '+Math.floor(n/10)+'。所以 '+eq+'。',
      column(a,b,minus,1),column(a,b,minus,2))
  }
}
function compare(k){
  const a=R(22,59),b=R(11,34),n=a+b
  const qs=[`蓝队 ${a} 分，红队比蓝队多 ${b} 分。红队几分？`,`红队 ${n} 分，蓝队比红队少 ${b} 分。蓝队几分？`,`红队 ${n} 分，比蓝队多 ${b} 分。蓝队几分？`,`红队 ${n} 分，蓝队 ${a} 分。红队领先几分？`]
  const scale=216/n,split=66+scale*a
  const bars=(show)=>pic(T(32,40,'红队',14,red)+B(66,20,216,30,'#ffd3d4',red)+L(split,20,split,103,ink,1,'4 3')+
    T(174,40,k===0&&!show?'？':n)+T(32,90,'蓝队',14,blue)+B(66,70,scale*a,30)+T((66+split)/2,90,(k===1||k===2)&&!show?'？':a)+
    T((282+split)/2,90,k===3&&!show?'？':b,14,red)+L(split,99,282,99,red),120)
  const eq=[a+' + '+b,n+' - '+b,n+' - '+b,n+' - '+a][k],v=[n,a,a,b][k]
  return task(qs[k],bars(false),num(v,'分'),
    '红队得分高，所以红条长。','红条和蓝条一样长的部分，再加上领先的部分，就是红队得分。',eq+' = '+v+'（分）。',bars(true),card(eq+' = '+v))
}
function currency(k){
  const a=R(1,8),b=R(1,9),n=a*10+b,c=R(1,9)
  const q=[a+' 元 '+b+' 角，合多少角？',n+' 角是几元几角？',c+' 角能换多少分？',a+' 元能换多少张 1 角的纸币？'][k]
  const money=a+'元'+b+'角',v=[n,money,c*10,a*10][k]
  return task(q,k===1?card(n+' 角'):k===2?card(c+' 角'):card(k===3?a+' 元':money),
    k===1?pick(v,b+'元'+a+'角',(a+1)+'元'+b+'角',a+'元'+(b-1)+'角'):num(v,['角','','分','张'][k]),
    '先看单位。1 元是 10 角，1 角是 10 分。',
    k===2?c+' 角里有 '+c+' 个 10 分。':a+' 元就是 '+a*10+' 角。',
    k===2?c+' 角就是 '+v+' 分。':k===3?'每张 1 角，可以换 '+v+' 张。':money+' = '+n+' 角。',
    board(['1 元 = 10 角','1 角 = 10 分']),card(v+[' 角','',' 分',' 张'][k]))
}
function shop(k){
  const a=R(12,28),b=R(9,21),c=R(29,36),total=a+b,change=50-total
  const display=table(['画笔','贴纸','笔盒'],[[a+' 元',b+' 元',c+' 元']])
  const enough=P([true,false]),money=enough?total+R(0,5):total-R(1,5)
  const q=['买画笔和贴纸，一共几元？','买画笔和贴纸，付 50 元，找回几元？',`有 ${money} 元，买画笔和贴纸够吗？`,'笔盒比画笔贵几元？'][k]
  const v=[total,change,enough?'够':'不够',c-a][k]
  const eq=k===3?c+' - '+a+' = '+v:a+' + '+b+' = '+total
  return task(q,display,
    k===2?pick(v,enough?'不够':'够'):num(v,'元'),
    k===3?'找出两件商品的价格，贵的减便宜的。':'把要买的两件商品的价格加起来。',eq+'（元）。',
    ['一共花 '+v+' 元。','找零是 50 - '+total+' = '+change+'（元）。',money+' 元买 '+total+' 元的东西，钱'+v+'。','笔盒贵 '+v+' 元。'][k],
    card(eq),k===2?card(money+(money>total?' ＞ ':money===total?' = ':' ＜ ')+total):card(v+' 元'))
}
unit(5,'两位数加、减两位数','星光购物街','sky','dawn',[
  lesson(74,'竖式起航','个位对个位，十位对十位',written(false,false)),
  lesson(74,'进位接力','个位满十，向十位进一',written(false,true)),
  lesson(74,'两位数相减','数位对齐，从个位减起',written(true,false)),
  lesson(74,'借来的一个十','向十位借 1，十位上的数要减 1',written(true,true)),
  lesson(74,'比分追踪','先分清谁多谁少，再看求哪一段',compare),
  lesson(86,'元、角、分','1 元等于 10 角，1 角等于 10 分',currency),
  lesson(86,'欢乐购物街','先找价签，再看是求总价、比价还是找零',shop)
])

// Draw whole containers and the loose objects separately, to make the remainder visible.
function leftover(b,a,r,packed){
  const n=b*a+r,dx=Math.min(26,285/(b+1)),dy=23
  const row=(i,m,loose)=>B(14,7+i*dy,dx*b+8,dy-3,loose?'#fff1cf':'#e5f2ff',loose?gold:blue)+
    draw(m,j=>C(18+dx*(j+.5),17+i*dy,7,loose?gold:blue))
  if(packed)return pic(draw(a,i=>row(i,b,false))+row(a,r,true),dy*(a+1)+12)
  return pic(draw(n,i=>C(24+i%10*30,18+23*Math.floor(i/10),8,blue)),Math.ceil(n/10)*23+12)
}
function remainder(mode){
  return k=>{
    const b=R(2,9),a=R(1,5),r=R(1,b-1),n=a*b+r
    const context=[['糖','颗','包'],['花','朵','盒'],['球','个','筐'],['书','本','箱']][k]
    const [item,each,bundle]=context
    const stem=`有 ${n} ${each}${item}，每 ${b} ${each}装一${bundle}。`
    const prompts=[stem+'最多装满几'+bundle+'？',stem+'装满尽可能多的整'+bundle+'后还剩几'+each+'？',
      n+' ÷ '+b+' 的商和余数是多少？',`每${bundle}装 ${b} ${each}${item}。装满了 ${a} ${bundle}，还余 ${r} ${each}。原有几${each}？`,
      `有 ${n} ${each}${item}，每${bundle}最多装 ${b} ${each}，全部装下至少要几${bundle}？`]
    const pair=(v,w)=>'商'+v+'余'+w,op=n+' ÷ '+b+' = '+a+'……'+r
    const val=[a,r,pair(a,r),n,a+1][mode]
    const answer=mode===2?pick(val,pair(a-1,r+b),pair(a,r+1),pair(a+1,r)):
      num(val,[bundle,each,'',each,bundle][mode],mode===4?[[a,'余下的也必须装进去，还要一份。']]:mode===0?[[a+1,'最后一份没有装满。']]:[])
    const end=['最多装满 '+a+bundle+'。','还剩 '+r+each+'。',`余数 ${r} 小于除数 ${b}，所以商是 ${a}，余数是 ${r}。`,
      `一共 ${a*b} + ${r} = ${n}（${each}）。`,`还要给剩下的留一${bundle}。至少需要 ${a} + 1 = ${a+1}（${bundle}）。`][mode]
    return task(prompts[mode],mode===3?leftover(b,a,r,true):k===0?leftover(b,a,r,false):card(n+' ÷ '+b+' = □……□'),
      answer,mode===3?'先算装满的有多少，再加上剩下的。':`找最接近 ${n} 又不超过它的 ${b} 的乘法口诀。`,
      `满的有 ${times(a,b)}（${each}）。`+(mode===3?'':`还剩 ${n} - ${a*b} = ${r}（${each}）。`),
      end,leftover(b,a,r,true),card(mode===3?a+' × '+b+' + '+r+' = '+n:op))
  }
}
function legal(k){
  const b=R(3,8),r=R(1,b-1),a=R(2,7),n=b*a+r
  const op=n+' ÷ '+b+' = '+(a-1)+'……'+(b+r)
  const q=['除数是 '+b+'，余数最大是几？','除数是 '+b+'，下面哪些数可能是余数？都选出来。','余数是 '+r+'，除数最小是几？','小龙写了这道算式。再分一组，正确的余数是几？'][k]
  return task(q,k===3?card(op,'请找错'):card(k===2?'□ ÷ ？ = □……'+r:'□ ÷ '+b+' = □……？'),
    k===1?many(['1',String(b-1)],[String(b),String(b+1)]):num([b-1,0,r+1,r][k]),
    '余数必须比除数小。','如果剩下的够再分一整组，就要继续分。',
    [`比 ${b} 小的最大整数是 ${b-1}。`,`1 和 ${b-1} 都小于 ${b}，可以当余数。`,`比 ${r} 大的最小整数是 ${r+1}。`,`${b+r} - ${b} = ${r}。现在商是 ${a}，余数是 ${r}。`][k],
    k===3?leftover(b,a,r,true):card('余数 ＜ 除数'))
}
unit(6,'有余数的除法','星港货运站','aurora','bloom',[
  lesson(91,'满箱计数','商表示能装满的份数',remainder(0)),
  lesson(91,'散落的宝物','从总数里减去已经装满的部分',remainder(1)),
  lesson(91,'商和余数','先试商，乘一乘，再相减',remainder(2)),
  lesson(91,'余数纠错员','余数一定比除数小',legal),
  lesson(91,'倒推总数','总数等于除数乘商再加余数',remainder(3)),
  lesson(91,'不能落下一个','全部装下时，剩下的也要占一份',remainder(4))
])

// Keep each review stage tied to one chapter so the final exam draws from all six.
const hints=['每份相同，用乘法求总数','找出总数和份数，想一想怎样平均分','用口诀检查乘除法，用北箭头认方向','先看百位，再看十位和个位','数量和单位别看错，进一、退一别忘记','余数一定比除数小，再看剩下的怎样处理']
const review=units.map(({title,list},i)=>lesson(98,title,hints[i],k=>{
  const m=R(0,list.length-1)
  return {...list[m].make(k),from:{u:'sj-new-2a-m'+(i+1),m,k}}
}))
unit(9,'综合复习','星辰王座','aurora','sunset',review)
})()
