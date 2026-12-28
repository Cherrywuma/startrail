// 全能可打印错题本 / 错题练习卷（战后一键打印本局错题 + 跨局汇总全部错题本，支持 A4 预览、直接打印/存 PDF 与独立 HTML 导出）
import {GRADE} from './grades.js'
import {SUB} from './levels.js'
import {pack,fromRef} from './bank.js'
import {SK,errs,fixed,sync} from './skill.js'

const CN='零一二三四五六七八九'
const SUB_ORDER=['zh','math','en']
const SUB_CN={zh:'语文',math:'数学',en:'英语'}
const memo=new Map()

export function unitLabel(u){
  if(!u)return '综合练习'
  if(u==='pk')return '长城对战'
  if(u==='zh9')return '全册古诗文'
  if(u.startsWith('zh'))return '语文第'+(CN[+u.slice(2)]||u.slice(2))+'单元'
  if(u.startsWith('en'))return '英语 Unit '+u.slice(2)
  if(u.startsWith('m'))return '数学第'+(CN[+u.slice(1)]||u.slice(1))+'单元'
  return u
}
export function subOfUnit(u){
  if(!u||u==='pk')return 'zh'
  return u[0]==='m'?'math':u.slice(0,2)==='en'?'en':'zh'
}
export function subOfItem(x,id=''){
  if(x?.kind==='math'||/^m\d/.test(x?.pid||id))return 'math'
  if(x?.kind==='en'||/^en\d/.test(x?.pid||id)||x?.ttsLang==='en-US')return 'en'
  if(/^zh\d/.test(x?.pid||id))return 'zh'
  return ''
}
export function unitOfItem(x,id=''){
  if(x?.kind==='math'&&x.u)return 'm'+x.u
  if(x?.pid)return x.pid
  const m=String(id||'').match(/^(zh|en|m)\d+/)
  return m?m[0]:'pk'
}
export function resolveErrItem(e){
  if(e?.x)return e.x
  const key=e?.id||''
  if(!key)return null
  if(memo.has(key))return memo.get(key)
  let x=null
  try{
    if(e.ref)x=fromRef(e.ref)
    else{
      const m=key.match(/^(zh|en)\d+/)
      if(m)x=pack(m[0]).find(q=>q.id===key)
    }
  }catch{}
  memo.set(key,x||null)
  return x||null
}

const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
export const plain=h=>String(h??'').replace(/<svg[\s\S]*?<\/svg>/g,'（看图）').replace(/<br\s*\/?>|<\/tr>|<\/p>/gi,'\n').replace(/<\/t[dh]>/gi,'　').replace(/<sup>2<\/sup>/gi,'²').replace(/<[^>]+>/g,'').replace(/\n{3,}/g,'\n\n').trim()
const todayStr=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const dateCN=d=>d?`${d.slice(0,4)}年${+d.slice(5,7)}月${+d.slice(8,10)}日`:''

const listenNote=x=>x.cat!=='选择·听力'?'':`（家长报读：${x.gen==='l3'?x.t:String(x.why||'').replace(/^听到的是[：\s]*/,'').replace(/，.*$/,'')}）`
const promptHtml=x=>{
  if(x.k==='s')return x.q||'口语/思维表达题'
  if(x.k==='w')return `看拼音/听写词语（家长报读，答案在末页）：${x.py||x.tip||''}`
  if(x.k==='t'){const p=String(x.full||'').split(/[，,]/);return `古诗文默写：${p[0]?p[0]+'，＿＿＿＿＿＿＿＿':'默写全句'} ${x.from?`<small>（${x.from}）</small>`:''}`}
  if(x.k==='e'||(x.kind==='en'&&!x.auto))return `写出对应英文：${x.zh||x.q||x.tip||''}`
  if(x.q)return x.q+listenNote(x)
  return x.tip||'根据提示完成作答'
}
const promptText=x=>plain(promptHtml(x))

const optsText=x=>x.ch?.L&&!x.ch.pic?x.ch.L.map((o,i)=>'ABCDEF'[i]+'. '+plain(o.h)).join('　　'):x.ch?.w==='tile'?(x.ch.sep?'备选词块：'+x.ch.T.join(' / '):''):''
const optsHtml=x=>{
  if(x.ch?.pic&&x.ch.L)return`<div class="p-opts pic">${x.ch.L.map((o,i)=>`<span class="po"><b>${'ABCDEF'[i]}.</b> ${o.h}</span>`).join('')}</div>`
  if(x.ch?.L)return`<div class="p-opts">${x.ch.L.map((o,i)=>`<span><b>${'ABCDEF'[i]}.</b> ${o.h}</span>`).join('')}</div>`
  if(x.ch?.w==='tile'&&x.ch.T?.length)return`<div class="p-tiles">备选字词：${x.ch.T.map(t=>`<em>${esc(t)}</em>`).join(' ')}</div>`
  return''
}
const answerText=(x,withPic=false)=>{
  if(x.ch?.L&&(withPic||!x.ch.pic))return x.ch.L.map((o,i)=>o.ok?'ABCDEF'[i]+(x.ch.pic?'':' '+plain(o.h)):'').filter(Boolean).join('、')
  if(/<svg/.test(String(x.t||'')))return '见原题图形'
  return x.full||x.t||''
}

// 真实田字格 SVG（语文生字/听写/古诗默写）
function tianzigeHtml(n){
  const cnt=Math.max(2,Math.min(14,n||4))
  return`<div class="p-tzg">${Array.from({length:cnt},()=>`<svg class="tz" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" fill="#fff" stroke="#c85a5a" stroke-width="1.4"/><line x1="20" y1="1" x2="20" y2="39" stroke="#e4a4a4" stroke-width=".9" stroke-dasharray="2.5 2.5"/><line x1="1" y1="20" x2="39" y2="20" stroke="#e4a4a4" stroke-width=".9" stroke-dasharray="2.5 2.5"/></svg>`).join('')}</div>`
}
// 英语四线三格作答区
function enLinesHtml(rows=1){
  return`<div class="p-en">${Array.from({length:rows},()=>'<div class="en4"><i></i><i></i><i></i><i></i></div>').join('')}</div>`
}
// 智能作答留白区
function workAreaHtml(x){
  if(x.ch?.L)return`<div class="p-blank">答：（　　　　）</div>`
  if(x.k==='w'||x.k==='t'||x.kind==='box'){
    const chars=[...String(x.t||'').replace(/[，。！？、；：“”‘’\s]/g,'')].length
    return tianzigeHtml(Math.max(2,Math.min(12,chars||4)))
  }
  if(x.k==='e'||(x.kind==='en'&&!x.auto))return enLinesHtml(String(x.t||'').length>26?2:1)
  if(x.kind==='math')return`<div class="p-math"><span>列式与计算：</span><div class="p-math-ans">答：＿＿＿＿＿＿＿＿＿＿</div></div>`
  if(x.k==='s')return`<div class="p-say">要点 1：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿<br>要点 2：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿<br>要点 3：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</div>`
  return`<div class="p-line"></div>`
}

// 收集本局错题（支持 main.js 的 log 与 league.js 的 failed）
export function collectSessionWrongItems(log=[],fallbackSub=''){
  const seen=new Set(),out=[]
  for(const raw of log||[]){
    if(!raw)continue
    const isLogEntry='x' in raw&&raw.x
    if(isLogEntry&&raw.ok&&!raw.miss)continue
    const x=isLogEntry?raw.x:raw
    if(!x)continue
    const id=x.id||('q:'+plain(x.q||x.t||''))
    if(seen.has(id))continue
    seen.add(id)
    const u=unitOfItem(x,id)
    const sub=subOfItem(x,id)||fallbackSub||'zh'
    out.push({
      id,x,u,sub,
      n:1,
      sel:isLogEntry?(raw.sel||''):'',
      fromSession:true,
      k:x.k==='s'?'s':x.kind==='math'?(x.auto?'c':'m'):x.k==='f'||x.ch?.w==='num'?'f':x.auto?'c':x.k==='w'||x.k==='e'?'w':'r'
    })
  }
  return out
}

// 收集跨局累积错题本
export function collectAllWrongItems({sub='',includeFixed=false}={}){
  sync()
  const out=[]
  for(const e of errs()){
    if(!includeFixed&&fixed(e))continue
    const x=resolveErrItem(e)
    if(!x)continue
    const u=unitOfItem(x,e.id),s=subOfItem(x,e.id)||'zh'
    if(sub&&s!==sub)continue
    out.push({id:e.id,x,u,sub:s,n:e.n||1,r:e.r||0,d:e.d||'',sel:e.a||'',k:e.k||'c',fixed:fixed(e)})
  }
  return out.sort((a,b)=>(a.fixed-b.fixed)||(b.n-a.n)||(b.d>a.d?1:-1))
}

// 生成可打印 A4 错题卷 HTML（按科目分大题 + 田字格/四线三格/数学演算框 + 可撕末页答案解析）
export function buildWorksheetHtml(items,{title='',subtitle='',includeAnswers=true,groupBySub=true}={}){
  const list=(items||[]).filter(it=>it?.x)
  const dt=dateCN(todayStr())
  const headTitle=title||`${GRADE.title}（${GRADE.label}）错题练习卷`
  if(!list.length){
    return`<div class="prt-doc"><div class="prt-hd"><h1>${esc(headTitle)}</h1><p>${dt}</p></div><p class="prt-empty">当前筛选条件下没有错题，真棒！</p></div>`
  }
  const subCounts=SUB_ORDER.map(s=>[s,list.filter(it=>it.sub===s)]).filter(([,a])=>a.length)
  const useGroups=groupBySub&&subCounts.length>1
  let idx=0
  const numbered=[]
  const renderItem=it=>{
    const no=++idx
    numbered.push({no,it})
    const x=it.x
    const skName=it.k==='m'?'计算应用':SK[it.k]?.n||''
    const metaTag=`${unitLabel(it.u)}${skName?' · '+skName:''}`
    const errBadge=it.fromSession?'本局错题':`错 ${it.n} 次${it.fixed?'（已掌握）':''}`
    return`<div class="prt-item"><div class="prt-ih"><b>${no}.</b><span class="prt-meta">${esc(metaTag)}</span><span class="prt-err">${esc(errBadge)}</span><span class="prt-chk">□ 已订正</span></div>${x.ps?`<div class="prt-ps">${x.ps.split('／').join('<br>')}</div>`:''}${x.pic?`<div class="prt-pic">${x.pic}</div>`:''}<div class="prt-q">${promptHtml(x)}</div>${optsHtml(x)}${workAreaHtml(x)}</div>`
  }
  const bodyHtml=useGroups
    ?subCounts.map(([s,arr],gi)=>`<section class="prt-sec"><h2>${'一二三四'[gi]}、${SUB_CN[s]||SUB[s]||s}错题（共 ${arr.length} 题）</h2>${arr.map(renderItem).join('')}</section>`).join('')
    :`<section class="prt-sec">${list.map(renderItem).join('')}</section>`
  const summaryTags=subCounts.map(([s,a])=>`${SUB_CN[s]||s} ${a.length} 题`).join('　|　')
  const ansHtml=includeAnswers?`<div class="pa prt-ans"><h2>参考答案与错因解析（可沿虚线裁下供家长核对）</h2><ol>${numbered.map(({no,it})=>{
    const x=it.x,a=answerText(x,true)
    const steps=x.steps?.length?`<div class="prt-st">${x.steps.map((q,i)=>`<span>${i+1}. ${plain(q[0])}</span>`).join(' ')}</div>`:''
    const pts=x.k==='s'&&x.pts?.length?`<div class="prt-st">要点：${x.pts.join('；')}</div>`:''
    const wrongPrev=it.sel&&!/<svg/.test(it.sel)?`<span class="prt-prev">（上次误答：${esc(plain(it.sel))}）</span>`:''
    return`<li><b>第 ${no} 题：</b><span class="prt-ok">${esc(a)}</span>${wrongPrev}${x.why?`<div class="prt-why">解析：${esc(plain(x.why))}</div>`:''}${steps}${pts}</li>`
  }).join('')}</ol></div>`:''
  return`<div class="prt-doc"><div class="prt-hd"><h1>${esc(headTitle)}</h1>${subtitle?`<p class="prt-sub">${esc(subtitle)}</p>`:''}<div class="prt-info"><span>日期：${dt}</span><span>共 <b>${list.length}</b> 题（${summaryTags}）</span><span>姓名：＿＿＿＿＿＿</span><span>家长签字：＿＿＿＿＿＿</span></div></div>${bodyHtml}${ansHtml}</div>`
}

// 纯文本导出（方便直接复制粘贴发微信 / Word）
export function buildWorksheetText(items,title=''){
  const list=(items||[]).filter(it=>it?.x)
  const head=`${title||`${GRADE.title}（${GRADE.label}）错题本`} · ${dateCN(todayStr())} · 共 ${list.length} 题`
  if(!list.length)return head+'\n\n当前没有错题！'
  return head+'\n\n'+list.map((it,i)=>{
    const x=it.x
    return`${i+1}. 【${unitLabel(it.u)}${it.fromSession?' · 本局错题':` · 错 ${it.n} 次`}】\n${x.ps?x.ps+'\n':''}${promptText(x)}\n${optsText(x)?optsText(x)+'\n':''}${it.sel&&!/<svg/.test(it.sel)?'上次误答：'+plain(it.sel)+'\n':''}参考答案：${answerText(x)}${x.why?'\n解析：'+plain(x.why):''}`
  }).join('\n\n')
}

const STANDALONE_CSS=`@page{size:A4;margin:13mm}*{box-sizing:border-box}body{margin:0;padding:18px;font:14px/1.65 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;color:#111;background:#f2f4f8}.bar{max-width:820px;margin:0 auto 14px;display:flex;gap:10px;justify-content:center}.bar button{padding:10px 22px;border-radius:10px;border:0;background:#1a4ea8;color:#fff;font-size:15px;font-weight:700;cursor:pointer}.prt-doc{max-width:820px;margin:0 auto;background:#fff;padding:24px 28px;border-radius:10px;box-shadow:0 4px 20px #0001}.prt-hd{border-bottom:2px solid #222;padding-bottom:10px;margin-bottom:14px;text-align:center}.prt-hd h1{margin:0 0 6px;font-size:21px}.prt-sub{margin:0 0 6px;color:#444;font-size:13px}.prt-info{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:13px;color:#222}.prt-sec h2{font-size:16px;margin:14px 0 8px;padding:4px 10px;background:#eef3fb;border-left:4px solid #1a4ea8}.prt-item{padding:9px 0 11px;border-bottom:1px dashed #ccc;break-inside:avoid}.prt-ih{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#444;margin-bottom:4px}.prt-ih b{font-size:15px;color:#111}.prt-err{background:#ffe9ec;color:#a81c30;padding:1px 6px;border-radius:4px;font-weight:700}.prt-chk{margin-left:auto;color:#444}.prt-ps{background:#f7f9fc;border-left:3px solid #8aa4d6;padding:6px 10px;margin:4px 0 6px;font-size:13px}.prt-pic svg{max-width:78mm;max-height:42mm;display:block;margin:6px 0}.prt-q{font-size:14.5px;font-weight:600;margin:3px 0 6px}.p-opts{display:flex;flex-wrap:wrap;gap:6px 18px;margin:4px 0 6px}.p-opts.pic .po{display:inline-flex;align-items:center;gap:4px}.p-opts.pic svg{width:30mm;height:auto}.p-tiles em{font-style:normal;display:inline-block;border:1px solid #999;border-radius:4px;padding:1px 7px;margin:2px 3px}.p-blank{margin-top:6px;color:#333}.p-tzg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.p-tzg .tz{width:34px;height:34px}.p-en{display:grid;gap:8px;margin-top:8px}.en4{display:grid;gap:6px;padding:2px 0}.en4 i{display:block;height:0;border-bottom:1px solid #8aa4c8}.en4 i:nth-child(2),.en4 i:nth-child(3){border-bottom-style:dashed}.en4 i:nth-child(3){border-bottom-color:#d47a7a}.p-math{margin-top:6px;border:1px dashed #aaa;border-radius:6px;padding:6px 10px 38px;position:relative;color:#666;font-size:12.5px}.p-math-ans{position:absolute;right:12px;bottom:8px;color:#111;font-size:13.5px}.p-say{margin-top:6px;line-height:2;color:#333}.p-line{height:28px;border-bottom:1px solid #888;margin-top:4px}.pa{break-before:page;border-top:2px dashed #666;margin-top:18px;padding-top:12px}.pa h2{font-size:16px;margin:0 0 8px}.pa ol{padding-left:1.5em;margin:0}.pa li{margin-bottom:6px;break-inside:avoid;font-size:13.5px}.prt-ok{color:#0f6c3c;font-weight:700}.prt-prev{color:#b0203a;margin-left:6px;font-size:12.5px}.prt-why,.prt-st{color:#444;font-size:12.5px;margin-top:2px}@media print{body{background:#fff;padding:0}.bar{display:none!important}.prt-doc{box-shadow:none;padding:0;max-width:none}}`

export function buildStandaloneHtml(items,opts={}){
  const body=buildWorksheetHtml(items,opts)
  const t=opts.title||`${GRADE.title}错题卷`
  return`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)}</title><style>${STANDALONE_CSS}</style></head><body><div class="bar"><button onclick="window.print()">🖨️ 打印 / 存为 PDF</button></div>${body}</body></html>`
}

// 弹出 A4 错题卷预览与打印窗（支持切换「本局错题 / 全部错题本」、按科目筛选、开关答案页、直接打印或导出 HTML）
export function openPrintSheet({title='',sessionItems=null,defaultScope,subject='',includeAnswers=true}={}){
  document.getElementById('prtModal')?.remove()
  const hasSession=Array.isArray(sessionItems)&&sessionItems.length>0
  let scope=defaultScope||(hasSession?'session':'all')
  if(scope==='session'&&!hasSession)scope='all'
  let sub=subject||'',incAns=includeAnswers,incFixed=false

  const modal=document.createElement('div')
  modal.id='prtModal'
  modal.className='prt-modal'
  document.body.appendChild(modal)

  const currentList=()=>{
    if(scope==='session'){
      return (sessionItems||[]).filter(it=>!sub||it.sub===sub)
    }
    return collectAllWrongItems({sub,includeFixed:incFixed})
  }
  const currentTitle=()=>{
    const subTag=sub?` · ${SUB_CN[sub]||sub}`:''
    if(scope==='session')return (title||`${GRADE.short} 本局错题练习卷`)+subTag
    return `${GRADE.title}（${GRADE.label}）错题本${subTag}`
  }

  const render=()=>{
    const allOpen=collectAllWrongItems({includeFixed:false})
    const list=currentList()
    const sheetTitle=currentTitle()
    const subtitle=scope==='session'?'本局闯关/练习错题自动汇总，请独立订正后再核对末页答案':'跨局自动汇总全部错题，按语文/数学/英语分类排版，可直接 A4 打印'
    const html=buildWorksheetHtml(list,{title:sheetTitle,subtitle,includeAnswers:incAns,groupBySub:true})

    modal.innerHTML=`<div class="pm-bar">
      <div class="pm-top"><b>🖨️ 错题打印与预览</b><button type="button" class="dim" id="pmClose">关闭</button></div>
      <div class="pm-ctrl">
        <div class="pm-pills">
          ${hasSession?`<button type="button" data-sc="session" aria-pressed="${scope==='session'}">本局错题 (${sessionItems.length})</button>`:''}
          <button type="button" data-sc="all" aria-pressed="${scope==='all'}">全部错题本 (${allOpen.length})</button>
        </div>
        <div class="pm-pills">
          ${[['','全科'],['zh','语文'],['math','数学'],['en','英语']].map(([k,n])=>`<button type="button" data-sb="${k}" aria-pressed="${sub===k}">${n}</button>`).join('')}
        </div>
        <div class="pm-togs">
          <label><input type="checkbox" id="pmAns" ${incAns?'checked':''}> 末页附参考答案与解析</label>
          ${scope==='all'?`<label><input type="checkbox" id="pmFix" ${incFixed?'checked':''}> 包含已改好错题</label>`:''}
        </div>
      </div>
      <div class="pm-acts">
        <button type="button" class="gold" id="pmPrint" ${list.length?'':'disabled'}>🖨️ 立即打印 / 存 PDF（${list.length} 题）</button>
        <button type="button" class="dim" id="pmSave" ${list.length?'':'disabled'}>📄 下载 A4 打印页</button>
        <button type="button" class="dim" id="pmCopy" ${list.length?'':'disabled'}>📋 复制文本</button>
      </div>
      <p class="pm-tip" id="pmTip">苹果手机点「立即打印」可直接隔空打印或双指放大存 PDF；若主屏幕快捷方式无法调起打印，点「下载 A4 打印页」用 Safari / 微信打开即可打印。</p>
    </div>
    <div class="pm-preview"><div class="pm-paper">${html}</div></div>`

    modal.querySelector('#pmClose').onclick=()=>modal.remove()
    modal.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{scope=b.dataset.sc;render()})
    modal.querySelectorAll('[data-sb]').forEach(b=>b.onclick=()=>{sub=b.dataset.sb;render()})
    modal.querySelector('#pmAns').onchange=e=>{incAns=e.target.checked;render()}
    const fixBox=modal.querySelector('#pmFix')
    if(fixBox)fixBox.onchange=e=>{incFixed=e.target.checked;render()}

    modal.querySelector('#pmPrint').onclick=()=>{
      let p=document.getElementById('prt')
      if(!p){p=document.createElement('div');p.id='prt';document.body.appendChild(p)}
      p.innerHTML=html
      const tip=modal.querySelector('#pmTip')
      if(tip)tip.textContent='正在调起系统打印面板（可选择打印机或存储为 PDF）……'
      setTimeout(()=>{try{window.print()}catch{if(tip)tip.textContent='当前浏览器限制了直接打印，请点「下载 A4 打印页」或「复制文本」打印。'}},80)
    }
    modal.querySelector('#pmSave').onclick=()=>{
      const full=buildStandaloneHtml(list,{title:sheetTitle,subtitle,includeAnswers:incAns,groupBySub:true})
      const blob=new Blob([full],{type:'text/html;charset=utf-8'})
      const url=URL.createObjectURL(blob)
      const a=document.createElement('a')
      a.href=url;a.download=`星痕远征_${scope==='session'?'本局错题':'错题本'}_${todayStr()}.html`
      document.body.appendChild(a);a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(url),4000)
      const tip=modal.querySelector('#pmTip')
      if(tip)tip.textContent='已导出独立 A4 错题网页！用浏览器或发到微信/电脑打开即可一键打印。'
    }
    modal.querySelector('#pmCopy').onclick=async()=>{
      const txt=buildWorksheetText(list,sheetTitle)
      let ok=false
      try{await navigator.clipboard.writeText(txt);ok=true}catch{
        const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:0;top:0;opacity:.01'
        document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch{}ta.remove()
      }
      modal.querySelector('#pmCopy').textContent=ok?'✓ 已复制':'复制失败'
    }
  }
  render()
  return modal
}
