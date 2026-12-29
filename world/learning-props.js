// Interactive artifacts are modelled according to meaning, not all as identical gems.
// Primitives and palettes are original; each stage reuses the same input validator.
export function propKind(text,arc){
 const s=String(text).toLowerCase()
 const rules=[
  [/👩 阿姨|👨 叔叔|🧒 表兄妹|aunt|uncle|cousin/,'portrait'],[/🐸|青蛙|蝌蚪|frog/,'frog'],[/🐰|🐇|兔|rabbit/,'rabbit'],[/🐕|狗|dog/,'dog'],[/🐈|猫|cat/,'cat'],[/🐹|仓鼠|hamster/,'hamster'],[/🦒|长颈鹿|giraffe/,'giraffe'],[/🐻|熊|bear/,'bear'],[/🐒|猴|monkey/,'monkey'],[/🐯|虎|tiger/,'tiger'],
  [/🍎|苹果|apple/,'apple'],[/🍐|梨|pear/,'pear'],[/🎃|南瓜|pumpkin/,'pumpkin'],[/🥔|土豆|potato/,'potato'],[/🧃|果汁|juice/,'drink'],[/🥛|酸奶|yogurt/,'drink'],[/🥪|三明治|sandwich/,'sandwich'],[/🧁|蛋糕|cupcake|tart/,'cake'],
  [/🚢|🚤|船|boat|ferry/,'boat'],[/🚃|🚚|列车|矿车|车厢|车辆|train/,'cart'],[/📦|箱|盒|仓库/,'crate'],[/🪙|硬币|零钱|元角|coin/,'coin'],[/🎀|bow/,'gift'],[/🧦|socks|👟|shoes|🧥|sweater/,'cloth'],
  [/🪟|窗|window/,'window'],[/🚪|门|door/,'door'],[/🪑|桌|椅|desk|table|chair/,'chair'],[/📚|书|阅读|library|read|档案|诗卷/,'book'],[/🌳|🌲|树|松柏|林|forest/,'tree'],[/🌸|花|桂花|梅/,'flower'],[/🌾|稻|农田|播种|收获/,'wheat'],[/月亮|明月|moon|🌙/,'moon'],[/太阳|阳光|日出|sun/,'sun'],[/云|cloud|水汽|雾/,'cloud'],[/雪|冰|snow/,'snow'],[/灯|光|lantern|light/,'lantern'],
  [/桥|bridge/,'bridge'],[/山|mountain|瀑布/,'mountain'],[/学校|教室|school|classroom|医院|library/,'house'],[/🎹|♟️|🎨|✂️|画|painting|dance|hobby/,'art'],[/时钟|时间|clock|秒/,'clock'],[/邮件|信|纸|letter|packet/,'letter'],[/🧹|打扫|sweep|clean/,'broom'],[/🩺|doctor|nurse|医生|护士/,'medical'],[/⚙️|齿轮|工厂|machine/,'gear']
 ]
 for(const [r,k] of rules)if(r.test(s))return k
 if(/^-?\d+(\.\d+)?$/.test(s))return arc?.motifs?.includes('coin')?'coin':'mineral'
 if(arc?.motifs?.includes('library')||arc?.motifs?.includes('books')||arc?.id?.includes('archive'))return 'book'
 if(arc?.motifs?.includes('market')||arc?.motifs?.includes('shop'))return 'crate'
 return arc?.motifs?.includes('mine')?'mineral':'letter'
}
export function makeProp(p,text,arc,part,color){
 const k=propKind(text,arc),add=(kind,c,x,y,z,w,h,d)=>part(p,kind,c,x,y,z,w,h,d)
 const gold=0xe9b969,white=0xffeed2,green=0x69b486,blue=0x72bce4,red=0xe8796f,wood=0x9e724d,dark=0x293d55
 if(k==='portrait'){add('box',wood,0,.8,0,.94,1.22,.15);add('box',white,0,.8,.09,.8,1.08,.04);add('sphere',color,0,.96,.13,.32,.35,.08);add('sphere',color,0,.58,.13,.6,.44,.08);add('box',wood,0,.15,0,.1,.45,.13)}
 else if(['frog','rabbit','dog','cat','hamster','giraffe','bear','monkey','tiger'].includes(k)){
  const c={frog:0x66c879,rabbit:0xfff0d7,dog:0xc08559,cat:0xf1be75,hamster:0xd6b591,giraffe:0xe2af53,bear:0x956d4e,monkey:0xa67e52,tiger:0xe79044}[k]
  add('sphere',c,0,.36,0,.65,.52,.7);add('sphere',c,0,k==='giraffe'?1.0:.68,.06,.52,.5,.52)
  if(k==='giraffe')add('cyl',c,0,.69,.05,.18,.68,.18)
  for(const x of [-.19,.19]){add('sphere',k==='rabbit'?white:c,x,k==='rabbit'?.98:k==='giraffe'?1.24:.84,.06,.19,k==='rabbit'?.41:.22,.19);add('sphere',dark,x*.62,k==='giraffe'?1.05:.72,.3,.06,.07,.06)}
  if(k==='frog')for(const x of [-.22,.22])add('sphere',white,x,.85,.1,.16,.16,.16)
 }else if(['apple','pear','pumpkin','potato'].includes(k)){
  const c={apple:0xf07660,pear:0xa9cf72,pumpkin:0xf4a34c,potato:0xc59b64}[k]
  add('sphere',c,0,.38,0,.7,k==='pear'?.81:.62,.66)
  if(k==='pear')add('sphere',c,0,.72,0,.4,.37,.4)
  if(k!=='potato'){add('box',wood,0,.8,0,.07,.2,.07);add('sphere',green,.13,.85,0,.28,.07,.16)}
 }else if(k==='drink'){add('cyl',0xdb9d63,0,.38,0,.55,.7,.55);add('cyl',white,0,.73,0,.57,.09,.57);add('cyl',red,.08,.91,0,.055,.35,.055)}
 else if(k==='sandwich'){for(let j=0;j<4;j++)add('box',[gold,green,red,gold][j],0,.18+j*.13,0,.8,.15,.64)}
 else if(k==='cake'){add('cyl',gold,0,.25,0,.54,.46,.54);add('sphere',white,0,.56,0,.67,.34,.67);add('sphere',red,0,.76,0,.15,.15,.15)}
 else if(k==='boat'){add('box',wood,0,.24,0,.94,.32,.55);add('box',white,0,.46,0,.77,.13,.45);add('box',wood,0,.73,0,.055,.58,.055);add('box',white,.18,.78,0,.39,.43,.035)}
 else if(k==='cart'||k==='crate'){add('box',wood,0,.38,0,.78,.63,.65);for(const x of [-.26,.26])add('box',dark,x,.38,.33,.05,.61,.04);if(k==='cart')for(const x of [-.32,.32])for(const z of [-.23,.23])add('sphere',dark,x,.12,z,.19,.19,.19)}
 else if(k==='coin'){for(let i=0;i<4;i++)add('cyl',gold,(i%2-.5)*.18,.13+i*.085,0,.59,.085,.59)}
 else if(k==='gift'||k==='cloth'){add('box',color,0,.38,0,.68,.59,.58);add('box',white,0,.69,0,.72,.05,.62);add('box',red,0,.39,.3,.11,.59,.03);add('sphere',red,0,.74,0,.31,.12,.13)}
 else if(k==='window'||k==='door'){add('box',wood,0,.45,0,.68,.85,.12);add('box',k==='door'?gold:blue,0,.45,.07,.51,.65,.05);if(k==='window'){add('box',white,0,.45,.11,.045,.65,.04);add('box',white,0,.45,.11,.51,.045,.04)}}
 else if(k==='chair'){add('box',wood,0,.48,0,.65,.11,.55);add('box',wood,0,.76,-.23,.65,.46,.12);for(const x of [-.23,.23])for(const z of [-.2,.2])add('box',wood,x,.23,z,.1,.46,.1)}
 else if(k==='book'||k==='letter'){add('box',k==='book'?color:gold,0,.38,0,.74,.1,.64);add('box',white,0,.46,0,.66,.08,.56);if(k==='book')add('box',color,0,.53,0,.74,.08,.64);else add('box',red,0,.53,.07,.17,.04,.17)}
 else if(k==='tree'||k==='flower'||k==='wheat'){add('cyl',wood,0,.31,0,.1,.6,.1);for(let i=0;i<3;i++)add('sphere',k==='flower'?red:k==='wheat'?gold:green,(i-1)*.19,.68+(i%2)*.12,0,.35,.38,.38)}
 else if(k==='moon'||k==='sun'){add('sphere',k==='sun'?gold:white,0,.56,0,.74,.74,.74);if(k==='sun')for(let i=0;i<6;i++){const a=i*Math.PI/3;add('sphere',gold,Math.cos(a)*.42,.56+Math.sin(a)*.42,0,.13,.13,.13)}}
 else if(k==='cloud'||k==='snow'){for(let i=-1;i<=1;i++)add('sphere',white,i*.22,.59+Math.abs(i)*.1,0,.48,.38,.45);if(k==='snow')for(let i=-1;i<=1;i++)add('gem',blue,i*.2,.22,0,.13,.13,.13)}
 else if(k==='lantern'){add('sphere',red,0,.49,0,.63,.76,.63);add('cyl',gold,0,.93,0,.32,.08,.32);add('cyl',gold,0,.1,0,.24,.08,.24)}
 else if(k==='bridge'){for(let i=-1;i<=1;i++)add('box',wood,i*.26,.28+(.2-Math.abs(i)*.08),0,.26,.15,.57);for(const z of [-.3,.3])add('box',gold,0,.58,z,.86,.13,.07)}
 else if(k==='mountain'){for(let i=-1;i<=1;i++)add('gem',i===0?0x7b979c:green,i*.22,.5,0,.47,.8+(-Math.abs(i))*.22,.44)}
 else if(k==='house'){add('box',white,0,.38,0,.7,.56,.64);add('cone',red,0,.85,0,.88,.4,.77);add('box',wood,0,.31,.33,.22,.35,.05)}
 else if(k==='art'){add('box',wood,0,.52,0,.72,.66,.08);add('box',white,0,.52,.05,.6,.54,.025);for(let i=-1;i<=1;i++)add('sphere',[red,blue,gold][i+1],i*.16,.52+(i%2)*.15,.09,.12,.12,.07)}
 else if(k==='clock'){add('cyl',gold,0,.38,0,.69,.18,.69);add('box',dark,0,.49,0,.05,.06,.32)}
 else if(k==='broom'){const m=add('cyl',wood,0,.65,0,.07,.93,.07);m.rotation.z=.24;add('cone',gold,.12,.19,0,.49,.37,.39)}
 else if(k==='medical'){add('box',white,0,.4,0,.65,.62,.55);add('box',red,0,.4,.29,.36,.1,.03);add('box',red,0,.4,.29,.1,.38,.03)}
 else if(k==='gear'){add('cyl',gold,0,.31,0,.68,.22,.68);for(let i=0;i<8;i++){const a=i*Math.PI/4;add('box',dark,Math.cos(a)*.37,.31,Math.sin(a)*.37,.13,.21,.13)}}
 else add('gem',color,0,.43,0,.65,.65,.65)
 return k
}
