// Draw only after a submitted answer. k is the same variant used by models(k).
const teal='#087769',blue='#2156ac',red='#b44b28',ink='#182d4b'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const label=(x,y,s,color=ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${s}</text>`
const line=(x,y,u,v,c=blue,style='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="2" ${style}/>`
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const poly=(points,c)=>`<polygon points="${points}" fill="${c}22" stroke="${c}" stroke-width="2"/>`
function bars(rows){
  const max=Math.max(...rows.map(r=>r[1]))
  return rows.map(([name,v],i)=>{
    const y=13+31*i,w=170*v/max,c=[blue,teal,red,ink][i]
    return label(48,y+15,name,c,13)+rect(96,y,w,18,c)+label(283,y+15,v,c)
  }).join('')
}
function stacks(values,x,y,size,color=teal){
  return values.map((v,i)=>repeat(v,j=>rect(x+i*size,y-(j+1)*size,size-1,size-1,color))).join('')
}
function board(rows,x,head){
  return label(x,20,head)+rows.map((row,i)=>row.map((v,j)=>{
    const u=x-row.length*17+j*34
    return rect(u,32+i*35,32,32,v?'#cdebe6':'#e2e7ee')+label(u+16,54+i*35,v)
  }).join('')).join('')
}
function picture(i,k,x,y){
  const n=k+3,a=n+3,b=n+1,h=n*2,f=Math.floor(n/2)
  switch(i){
    case 0:{
      const s=250/y
      return [0,a,x,y].map((v,j)=>label(24+s*v,20+j*32,v)).join('')+
        [0,a,x].map((v,j)=>line(24+s*v,28+j*32,24+s*[a,x,y][j],28+j*32,j===1?red:teal)+label(j===1?24+s*v+31:24+s*(v+[a,x,y][j])/2,21+j*32,['→ '+a,'← '+f,'→ '+b][j],j===1?red:teal,12)).join('')
    }
    case 1:{
      const pos=(j,r)=>[84+r*Math.sin(j*Math.PI/6),68-r*Math.cos(j*Math.PI/6)]
      return '<circle cx="84" cy="68" r="47" fill="none" stroke="#64758e"/>'+repeat(12,j=>{const [u,v]=pos(j,58);return label(u,v+4,j||12,ink,12)})+line(84,68,...pos(n,44),blue)+line(84,68,...pos(a,44),red)+label(226,42,'每大格 30°')+label(226,72,'第一次到 '+n,blue)+label(226,102,'再走到 '+a,red)
    }
    case 2:{
      const s=120/a
      return line(150,10,150,110,ink,'stroke-dasharray="4 3"')+line(30,58,150-s*x,58,blue)+line(150-s*x,58,150+s*x,58,teal)+label(30,48,'A')+label(150,126,'对称轴')+label(150-s*x,48,'移后',blue)+label(150+s*x,48,'对称点',teal)+label(150-s*x/2,82,x+'格')+label(150+s*x/2,82,x+'格')
    }
    case 3:{
      const s=225/y,r=x*s
      return line(38,110,38,110-r,blue)+label(18,114-r,b,blue)+line(38,110,38+r,110,teal)+line(38+r,110,263,110,red)+label(38,128,'中心')+label(38+r/2,102,b+'格',teal)+label(38+r+a*s/2,102,a+'格',red)+label(197,33,'顺时针转 90°')+`<path d="M38 ${110-r} A${r} ${r} 0 0 1 ${38+r} 110" stroke="${blue}" fill="none" stroke-dasharray="5 3"/>`
    }
    case 4:return bars([['第一天',2*n],['第二天',a],['第三天',y]])
    case 5:return bars([['第一轮',n],['第二轮',b],['第三轮',a],['第四轮',y]])+line(96+170*a/y,6,96+170*a/y,130,red,'stroke-dasharray="3 3"')
    case 6:return bars([['一班纸盒',a],['二班纸盒',n],['一班瓶子',h],['二班瓶子',b]])
    case 7:return bars([['苹果格数',n],['梨的格数',a]])+label(150,110,'每格 '+x+' 个，相差 '+(a-n)+' 格',teal)
    case 8:case 9:case 10:case 11:{
      const w=i===9?b:i===11?a*100:a,H=i===11?n*100:h,s=94/H,W=w*s,left=150-W/2,R=left+W
      const top=i===8?n*s:W,shift=i===9?25:0
      const shape=poly(`${left},112 ${R},112 ${150+top/2+shift},18 ${150-top/2+shift},18`,teal)
      const cut=i===10?poly(`${left},112 ${left+n*s},112 ${left},${112-b*s}`,red)+label(left+n*s/2,104,n,red,12)+label(left-14,116-b*s/2,b,red,12):''
      const high=i===8||i===9?line(150,18,150,112,blue,'stroke-dasharray="4 3"')+label(128,68,H,blue):label(R+23,68,H,blue)
      return shape+high+cut+(i===9?poly(`${left},112 ${R},112 ${R+shift},18`,red):'')+label(150,130,w)+(i===8?label(150,14,n):'')
    }
    case 12:return repeat(100,j=>rect(26+j%10*12,8+Math.floor(j/10)*12,11,11,j<x?teal:'#dae4eb'))+label(222,49,'每格 0.01')+label(222,83,x+' 格 = '+x/100,teal)
    case 13:return repeat(a,j=>rect(13+274*j/a,45,274/a-2,33,teal)+label(13+274*(j+.5)/a,66,y,'white',12))+label(150,28,'共 '+x+' 克')+label(150,108,a+' 份，每份 '+y+' 克')
    case 14:return rect(18,44,195,45,blue)+rect(213,44,n*9.75,45,teal)+label(114,72,'20 个 0.148','white')+label(213+n*4.875,72,n,'white')+label(150,116,'拆成 20 份和 '+n+' 份')
    case 15:return repeat(a+1,j=>rect(12+j*23,22,19,76,'#d9e4ed')+rect(12+j*23,j===a?73:23,19,j===a?25:75,j===a?red:teal))+label(150,122,'装满 '+a+' 瓶，还余 0.2 升')
    case 16:return bars([['蓝球',a],['红球',n]])+label(150,111,'先摸完所有蓝球，再摸一个',red)
    case 17:return bars([['原黄球',b],['加后黄球',h],['红球',h]])
    case 18:return bars([['移走星卡',n],['移走月卡',b],['保留日卡',a]])
    case 19:{
      const p=j=>[78+58*Math.sin(j*Math.PI/(2*n)),68-58*Math.cos(j*Math.PI/(2*n))]
      return repeat(4*n,j=>`<path d="M78 68 L${p(j)} A58 58 0 0 1 ${p(j+1)} Z" fill="${j<h?red:j<h+f?'#f3bc38':blue}" stroke="white"/>`)+label(215,38,'红 '+h+' 格',red)+label(215,72,'黄 '+f+' 格')+label(215,106,'蓝 '+(h-f)+' 格',blue)
    }
    case 20:return bars([['每包铅笔',2],['每包橡皮',3+2*k]])+label(150,109,'同样的礼包共 '+a+' 包')
    case 21:return repeat(2,j=>{const count=j?2:y;return line(26,32+52*j,270,32+52*j)+repeat(count+1,z=>rect(23+244*z/count,26+52*j,6,12,z===count?red:teal))})+label(150,121,'左端是起点，右端同时亮起')
    case 22:{
      const v=[12,16,20,24,28,36][k]
      return repeat(Math.floor(Math.sqrt(v)),j=>v%(j+1)?'':label(150,20+j*20,(j+1)+' × '+v/(j+1)+' = '+v,j===0?red:teal))
    }
    case 23:return line(25,70,275,70)+[n*30,n*30+4,y].map((v,j)=>{const u=25+(v-30*n)*250/30;return line(u,62,u,78,ink)+label(u,j===1?101:48,v,j===1?red:teal)}).join('')+label(150,127,'每跳 30，找下一个倍数')
    case 24:return bars([['书',a],['笔一',a-2],['笔二',a-2],['找回',y]])
    case 25:return line(34,68,266,68)+repeat(3,j=>label(34+116*j,53,x-4+2*j,blue)+line(34+116*j,60,34+116*j,76,ink))+label(92,94,'＋2')+label(208,94,'＋2')
    case 26:{
      const s=264/a
      return repeat(a,j=>line(18+j*s,24,18+(j+1)*s,24,j?teal:blue)+line(18+j*s,24+s,18+(j+1)*s,24+s,j?teal:blue)+line(18+(j+1)*s,24,18+(j+1)*s,24+s,j?teal:blue))+line(18,24,18,24+s,blue)+label(150,108,'蓝色 4 根，后面每格添 3 根')
    }
    case 27:return rect(12,46,276,29,'#dbe4ea')+rect(12,46,276*a/50,29,blue)+rect(288-276*b/50,46,276*b/50,29,teal)+label(150,27,'全程 1000 米')+label(63,101,20*a+' 米 →',blue)+label(232,101,'← '+20*b+' 米',teal)+label(150,66,'剩 '+y)
    case 28:case 29:case 30:{
      const rows=[[[n,1,0],[1,b,2]],[[2,b,1],[n,0,1]],[[n,2],[a,1]]][i-28]
      const vals=i===29?[b,n]:i===28?[n,b,2]:[n,1]
      return board(rows,78,'后排在上')+label(78,121,'格内数字是层数',ink,12)+label(222,20,['正面','左面','被挡住'][i-28])+stacks(vals,222-vals.length*6,125,Math.min(12,97/Math.max(...vals)),i===30?red:teal)
    }
    case 31:return board([[n,b],[1,1]],76,'最少方案')+board([[n,b],[n,b]],222,'最多方案')+label(150,124,'每格数字表示这一堆的层数')
  }
}
export function solution(i,k,q){
  const n=3+k,a=n+3,b=n+1,h=2*n,f=Math.floor(n/2),v=[12,16,20,24,28,36][k]
  const factors=Array.from({length:v},(_,j)=>j+1).filter(j=>v%j===0)
  const [x,y]=q.answers
  const eq=[
    [a+' − '+f,x+' ＋ '+b],
    [n+' × 30°','('+a+' − '+n+') × 30°'],
    [a+' − '+(n-1),x+' × 2'],
    ['旋转后距中心的格数',x+' ＋ '+a],
    [n*2+' ＋ '+a,6*a+' − '+x],
    [a+' × 4',x+' − '+n+' − '+b+' − '+a],
    [h+' ＋ '+b,'('+a+' ＋ '+h+') − ('+n+' ＋ '+b+')'],
    [n*b+' ÷ '+n,'('+a+' − '+n+') × '+x],
    [n+' ＋ '+a,(n+a)*n+' × 2 ÷ '+x],
    [b+' × '+h,x+' ÷ 2'],
    [n+' × '+b+' ÷ 2',a+' × '+h+' − '+x],
    [a*100+' × '+n*100+' ÷ 10000',x+' × 6'],
    [(25+7*k)/100+' ÷ 0.01',x+' × '+n+' ÷ 100'],
    [(11+k)*a/1000+' × 1000',x+' ÷ '+a],
    ['0.148 × 20',x+' ＋ 0.148 × '+n],
    ['取 '+(6*a+2)+' ÷ 6 的整数商',x+' ＋ 1'],
    ['全部蓝球的个数',x+' ＋ 1'],
    [h+' − '+b,h+' × 2'],
    [n+' ＋ '+b,(n+b+a)+' − '+x],
    [4*n+' ÷ 2',x+' − '+f+' − '+f],
    [2*a+' 和 '+(3+2*k)*a+' 的最大公因数',((5+2*k)*a)+' ÷ '+x],
    [2*n+' 和 '+(3+2*k)*n+' 的最小公倍数',x+' ÷ '+2*n],
    [factors.join('、')+' 的个数',x+' − 2'],
    ['2 × 3 × 5',30*n+' ＋ 30'],
    [a+' − 2','50 − '+a+' − 2 × '+x],
    [2*n+1+' ＋ 4',2*n+3+' × 3'],
    ['('+a+' − 1) × 3',x+' ＋ 4'],
    [a*5+' ＋ '+b*5,'1000 − '+x+' × 4'],
    ['2 ＋ 3',n+' ＋ '+b+' ＋ 2'],
    [b+' ＋ '+n,x+' ＋ 2 ＋ 1 ＋ 1'],
    [n+' ＋ 2 ＋ '+a+' ＋ 1',n+' ＋ 1'],
    [n+' ＋ '+b+' ＋ 2','('+n+' ＋ '+b+') × 2']
  ][i]
  return `<div class="master-solution"><p>${q.hint}</p>
    <svg viewBox="0 0 300 138" role="img" aria-label="${q.name}图解" xmlns="http://www.w3.org/2000/svg">${picture(i,k,x,y)}</svg>
    ${eq.map((expression,j)=>`<div>${j+1}. ${q.labels[j]}<br><strong>${expression} ＝ ${q.answers[j]}</strong></div>`).join('')}</div>`
}
