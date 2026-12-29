// Staged source inventory for the ORIGINAL game. References are not claimed as
// unique textbook knowledge points; subjective expression stays in review.
import {GRADE} from './grades.js'
import {evidence} from './learning-bank.js?v=learn4'
import {pool as masteryPool} from './mastery.js'
import {eligibleSoul} from './soul-rules.js?v=soul2'
const stages={
 '5a':{
 zh:[
  ['桂花雨·词句与乡情','落花生·借物喻人','珍珠鸟与园地·信赖、成语'],
  ['地道与将相·阅读抓要点','猎豹草原·快速阅读和顺序','风暴巨轮·人物品质与园地'],
  ['海力布山林·因果和品质','天河渡口·牛郎织女（一）','鹊桥·续篇、成语与古诗'],
  ['园林遗址·对比与布局','雨巷戏楼·民族气节','少年长城·诗意和少年中国'],
  ['日曜金字塔·太阳特点与说明方法','日照海域·太阳与生活、气候','太阳熔炉·金字塔图文信息与方法'],
  ['父爱之舟·细节和题意','灯下小巷·慈母情深','星空来信·航天员与园地'],
  ['枫桥秋晚·三首诗、动静','白鹭荷塘·外形与韵味','第一场雪·语言和园地'],
  ['竹林夜读·古人谈读书','云阶·忆读书、信息梳理','万卷书楼·阅读运用'],
  ['月夜诗舟·诗句识记','诗林·词意和诗人','星楼·上下句与顺序']
 ],
 en:[
  ['晨光作息·日常习惯','课堂资料·三单和动词变化','书楼·习惯报告'],
  ['树林·情绪词汇','落日湖·情感交流','水晶洞·句型迁移'],
  ['艺术神殿·兴趣词汇','花间舞台·like doing','街区·Does问答和三单'],
  ['暴雨街头·安全指令','风浪甲板·should和否定','火山口·安全情境理解'],
  ['野餐草地·周末活动','海底公园·频率副词','滑雪山谷·问答与三单'],
  ['六尺巷·方位词','竹林·礼貌建议','长城·邀请和友好交流'],
  ['霓虹集市·购物词汇','灯笼夜市·单数价格','月下沙洲·复数价格和问答'],
  ['端午龙舟·节日词汇','春节庆典·日期和介词','雪夜·节日活动与邀请']
 ],
 math:[
  ['水晶镜洞·平移','对称神殿·轴对称','旋转月面·方向与角度'],
  ['数据大街·统计表','丰收田野·条形图与刻度','远航甲板·复式比较'],
  ['三角农田·平行四边形和三角形','梯形沙海·梯形与组合面积','城墙·面积单位与应用'],
  ['价签大街·小数乘法','冰晶洞·小数除法','熔火桥·换算和实际问题'],
  ['云阶·一定与可能','森林·机会比较','书楼·公平与保证'],
  ['倍数熔炉·因数和倍数','极光雪原·奇偶、质合数','质数月海·公因数公倍数'],
  ['竹林·字母表示数量','书楼·合并与代入','星桥·通式应用'],
  ['方块矿道·三方向观察','月下石阵·还原与遮挡','金字塔前·最少最多与增减']
 ]},
 '2a':{
 zh:[
  ['荷塘·小蝌蚪','水汽湖·我是什么','花海·植物妈妈'],
  ['识字林·树木和偏旁','动物坡·动物词语','丰收田·四季农事'],
  ['童年小桥·称象与顺序','画笔街·人物和事件','外婆园·句子与表达'],
  ['观景云阶·古诗和方位','日月湖·景物特征','葡萄园·风景词语'],
  ['井边坡·坐井观天','喜鹊林·寒号鸟','葫芦棚·道理与因果'],
  ['星灯屋·英雄故事','扁担巷·合作与品质','泼水广场·事件和情感'],
  ['寒江·诗句画面','云雾·自然变化','雪孩子村·故事和词语'],
  ['木工坊·称赞','纸船溪·友谊','彩虹桥·理解和表达'],
  ['桃花径·古诗上句','梅香坡·诗意','朗诵台·诗句顺序']
 ],
 en:[
  ['家庭街·家人词汇','家庭巷·She和He','小院·介绍家人'],
  ['萌宠坡·动物词汇','仓鼠屋·外形颜色','乐园·I have句型'],
  ['风车谷·动物名字','小熊林·外形特征','积木园·It has句型'],
  ['桂香林·秋季果蔬','南瓜田·指示词与复数','果园·季节天气'],
  ['果汁街·饮品食物','点心桥·礼貌请求','茶台·情境对话'],
  ['操场·校园地点','图书馆·校园活动','花坛·We like句型'],
  ['教室·家具物品','窗台·动作词汇','广场·礼貌清洁指令'],
  ['职业街·职业词汇','巧手坊·人物辨认','梦想台·家人职业介绍']
 ],
 math:[
  ['积木站·几个相同加数','口诀街·1～6表内乘法','花海·乘法应用'],
  ['糖果屋·平均分','七巧板园·除法口诀','积木桥·乘除关系'],
  ['风车坡·7～9口诀','方向城·方位与距离','寻宝台·乘除应用'],
  ['拨珠台·百十个位','云阶·数的组成','密码门·大小比较'],
  ['糖果店·元角分','阳光街·两位数加减','收银台·找零应用'],
  ['积木港·商和余数','彩虹桥·余数约束','奇巧屋·有余数实际问题']
 ]}
}
const focusStages={
 1:[['桂花雨'],['落花生'],['珍珠鸟','语文园地一']],
 2:[['冀中的地道战','将相和'],['什么比猎豹的速度更快'],['“诺曼底号”遇难记','语文园地二']],
 3:[['猎人海力布'],['牛郎织女（一）'],['牛郎织女（二）','语文园地三']],
 4:[['圆明园的毁灭'],['梅兰芳蓄须明志'],['古诗三首','少年中国说（节选）','语文园地四']],
 5:[['太阳'],['太阳'],['金字塔']],
 6:[['父爱之舟'],['慈母情深'],['航天员写给孩子的信','语文园地六']],
 7:[['古诗词三首'],['白鹭'],['第一场雪','语文园地七']],
 8:[['古人谈读书'],['忆读书'],['走遍天下书为伴','忆读书']]
}
export function stagePlan(grade,sub,u){return stages[grade]?.[sub]?.[u-1]||[]}
export function stageTitle(l,zone){return stagePlan(GRADE.id,l.sub,l.tier)[zone]||l.zn?.[zone]||l.t}
const plain=s=>String(s??'').replace(/<[^>]+>/g,'').trim()
const cache=new Map()
function categoryStage(sub,q,e,i,n){
 const s=plain(q?.q)+' '+plain(e.cat)
 if(sub==='math')return Math.min(2,Math.floor(i*3/Math.max(n,1)))
 if(/语法|连词|句型|填空/.test(s))return 1
 if(/阅读|口语|表达|课文要点|古诗/.test(s))return 2
 return 0
}
export function inventory(l){
 if(!eligibleSoul(GRADE.id,l))return []
 if(cache.has(l.id))return cache.get(l.id)
 const stage=stagePlan(GRADE.id,l.sub,l.tier)
 const items=masteryPool(l,GRADE.id).map((item,i)=>{
  const match=GRADE.id==='5a'&&l.sub==='zh'?focusStages[l.tier]?.map((ts,j)=>ts.includes(item.title)?j:-1).filter(j=>j>=0):null
  return {key:item.key,mode:'focus',cat:item.math?'两步母题':item.title,label:item.q,stages:match?.length?match:[Math.min(2,Math.floor(i*3/Math.max(1,masteryPool(l,GRADE.id).length)))],item}
 })
 const pool=evidence(l.sub,l.tier),seen=new Set()
 for(let i=0;i<pool.length;i++){
  const e=pool[i];if(seen.has(e.id))continue;seen.add(e.id)
  let q;try{q=e.get(0)}catch{}
  const recall=!!q&&!q.auto&&(q.k==='w'||q.k==='t'||q.kind==='en'&&q.zh)&&!/[|／]/.test(q.t||'')
  const objective=!!q&&!!q.auto&&!!q.ch&&['pick','multi','tile','num','tap'].includes(q.ch.w)
  const mode=objective?'bank':recall?'recall':'review'
  let label=q?.q?plain(q.q):q?.k==='t'?'古诗文上句与下句':q?.zh?'教材英文词句 '+plain(q.zh):e.cat+' · 原题 '+(i+1)
  if(label.length>110)label=label.slice(0,110)+'…'
  items.push({key:e.id,mode,cat:e.cat,label,stages:[categoryStage(l.sub,q,e,i,pool.length)],get:e.get})
 }
 cache.set(l.id,items);return items
}
export function challengeFor(entry,seed){
 if(!entry||entry.mode==='review')return null
 if(entry.mode==='focus')return {kind:'focus',key:entry.key,task:{item:entry.item,seed:seed%6},label:entry.cat}
 let q;try{q=entry.get(seed)}catch{}
 return q?{kind:entry.mode,key:entry.key,x:q,label:entry.cat}:null
}
// Use status before lesson affinity: never replay a well-known item at the
// expense of the whole unit's not-yet-seen topics. Avoid immediate retries.
export function selectEntry(items,{serial=0,zone=0,runTag='',record={},pending={},requested='',prefer='',exclude=[]}={}){
 const valid=items.filter(e=>e.mode!=='review'&&!exclude.includes(e.key))
 if(requested){const t=valid.find(e=>e.key===requested);if(t)return t}
 const due=valid.filter(e=>pending[e.key]&&(pending[e.key].run!==runTag||Number(pending[e.key].due||0)<=serial))
 const open=valid.filter(e=>!pending[e.key]||due.includes(e))
 const pool=due.length?due:open.length?open:valid
 const score=e=>{
  const r=record[e.key],p=pending[e.key],recent=r?.lastRun===runTag&&serial-(r.lastSerial||0)<3
  return (p&&due.includes(e)?-100:!r?.attempts?-35:r.pending?-25:r.independent===0?-18:r.confirmed<2?-4:25)+(recent?80:0)+(e.stages.includes(zone)?-12:0)+(e.mode===prefer?-6:0)+(e.mode==='recall'&&prefer!=='recall'?9:0)
 }
 return pool.slice().sort((a,b)=>score(a)-score(b)||a.key.localeCompare(b.key,'zh-CN'))[0]||null
}
export function recordStudy(record,key,result,runTag,serial,now=Date.now()){
 if(!result?.submitted||!key)return
 const r=record[key]??={attempts:0,independent:0,assisted:0,wrong:0,confirmed:0,pending:false}
 r.attempts++;r.lastRun=runTag;r.lastSerial=serial;r.lastAt=now
 if(!result.ok){r.wrong++;r.pending=true;r.confirmed=0;return r}
 if(result.assisted){r.assisted++;r.pending=true;r.confirmed=0;return r}
 r.independent++;r.pending=false;const method=result.method||'choice';(r.methods??={})[method]=(r.methods[method]||0)+1
 const separate=r.independent===1||r.independentRun!==runTag||serial-(r.independentSerial??-100)>=3
 if(separate){r.confirmed=Math.min(2,r.confirmed+1);r.independentRun=runTag;r.independentSerial=serial}
 return r
}
export function stats(items,record={}){
 const eligible=items.filter(e=>e.mode!=='review')
 return {total:items.length,eligible:eligible.length,review:items.length-eligible.length,attempted:eligible.filter(e=>record[e.key]?.attempts).length,independent:eligible.filter(e=>record[e.key]?.independent).length,verified:eligible.filter(e=>record[e.key]?.confirmed>=2&&!record[e.key]?.pending).length,pending:eligible.filter(e=>record[e.key]?.pending).length}
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function coveragePanel(l,record){
 const items=inventory(l);if(!items.length)return ''
 const total=stats(items,record),groups={}
 for(const e of items)(groups[e.cat]??=[]).push(e)
 const label=e=>e.mode==='review'?'表达/待人工核对':record[e.key]?.pending?'待复练':record[e.key]?.confirmed>=2?'独立复测通过':record[e.key]?.independent?'独立答对一次':record[e.key]?.attempts?'练过':'未练'
 const stage=stagePlan(GRADE.id,l.sub,l.tier)
 return '<details class="soul-fold soul-coverage"><summary>家长知识档案 · 独立复测 '+total.verified+'/'+total.eligible+'</summary><div class="soul-stage-list">'+stage.map((x,i)=>'<p><b>第 '+(i+1)+' 幕</b> '+esc(x)+'</p>').join('')+'</div><p>题库引用 '+total.total+' 个；战斗可验证 '+total.eligible+' 个；表达/其它还需人工复核 '+total.review+' 个。已练 '+total.attempted+'，独立一次 '+total.independent+'，待复练 '+total.pending+'。</p><small>两次相隔挑战独立正确才记复测通过；选择识别不等于会背默。原题库引用不等同教材考点总数。</small>'+Object.entries(groups).map(([k,es])=>'<details><summary>'+esc(k)+' · '+es.filter(e=>record[e.key]?.confirmed>=2&&!record[e.key]?.pending).length+'/'+es.length+'</summary><ul>'+es.map(e=>'<li><b>'+esc(label(e))+'</b> '+esc(e.label)+'</li>').join('')+'</ul></details>').join('')+'</details>'
}
