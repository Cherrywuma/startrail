// 养成：人物、战衣、武器等级、宠物、星尘。所有东西只能靠写对、答对考点换来
import {save,keep,load} from './bank.js'
save.dust??=0;save.up??={};save.skin??={};save.pet??=null;save.day??={};save.exam??={};save.seen??={}
// c 光的颜色；gl 手套，pl 护甲；need 要点亮多少个考点才来
export const HERO={
moon:{n:'月华剑仙',c:0x9fe0ff,g:0x35c4ff,gl:0x33507e,pl:0xe6eefb,css:'#9fe0ff',ult:'月落星沉',ud:'月光一道道落下来',p:'剑心',pd:'暴击机会多一成半',need:0,sk:['月白','紫夜流光','樱雪']},
fire:{n:'赤羽战姬',c:0xff8a3c,g:0xff7a1c,gl:0x7a1c1c,pl:0xe0ac52,css:'#ff9a4a',ult:'涅槃焚城',ud:'一路爆炸，烧着敌人',p:'余烬',pd:'打中会让敌人着火',need:0,sk:['赤金','苍焰','紫凰']},
wind:{n:'青岚弓仙',c:0x6affc0,g:0x2affb0,gl:0x1f5a48,pl:0xdff5ea,css:'#6affc0',ult:'万箭归岚',ud:'天上落下一场箭雨',p:'乘风',pd:'走得更快，闪避能连着用',need:40,sk:['青岚','枫金','星蓝']},
gen:{n:'玄甲将军',c:0xff6a4a,g:0xff4a2a,gl:0x2a3354,pl:0xeab549,css:'#ff8a6a',ult:'镇岳一击',ud:'跳起来砸下去，敌人全被震晕',p:'铁壁',pd:'受伤减少三成',need:110,sk:['朱袍','苍蓝','翠虎']},
mage:{n:'紫霄星使',c:0xc89aff,g:0xa85aff,gl:0x3a2a7a,pl:0xf0c05a,css:'#c89aff',ult:'星河雷狱',ud:'雷电在敌人之间来回跳',p:'星辉',pd:'绝招攒得快一半',need:220,sk:['紫霄','绯星','沧海']},
mech:{n:'玉兔机神',c:0xff9ae0,g:0xff5ac8,gl:0x5a2a5a,pl:0xf8e8f4,css:'#ff9ae0',ult:'月光炮',ud:'一道大光束扫过去',p:'满仓',pd:'每次装弹多三成',need:360,sk:['粉晶','碧空','星夜']}}
export const HID=Object.keys(HERO)
export const PET={
bunny:{n:'玉团兔',d:'每隔几秒回一点血',need:15,c:0xffc8dc},
phoenix:{n:'小火凤',d:'喷火球，烧着敌人',need:70,c:0xff8a3a},
fox:{n:'冰晶狐',d:'冻住离你最近的敌人',need:150,c:0x7ad8ff},
dragon:{n:'雷角龙',d:'放闪电，一次打三个',need:260,c:0x5affd8},
cat:{n:'星纹猫',d:'多得四分之一星尘，还会扔星星',need:420,c:0xffd86a}}
export const PID=Object.keys(PET)
export const img=(h,s=save.skin[h]||0)=>(h==='moon'||h==='fire')&&!s?`../battle/art/${h}.webp`:`h/${h}${s}.webp`
export const lit=()=>Object.keys(save.ok).length
// 来过的伙伴不会再走，哪怕后来有考点写错变暗
export const peak=()=>{const n=lit();if(n>(save.top||0))save.top=n;return save.top||0}
export const heroOn=h=>peak()>=HERO[h].need,petOn=p=>peak()>=PET[p].need
// 等级和花费
export const MAXL={h:20,w:15,p:10}
export const lvOf=(k,id)=>save.up[k+id]||1
export const cost=(k,id)=>{const n=lvOf(k,id);return n>=MAXL[k]?0:Math.round({h:60,w:45,p:70}[k]*(1+(n-1)*.55)/5)*5}
export const SKC=[0,240,480]
export const skinOn=(h,s)=>!s||!!save.up['s'+h+s]
export const hpMax=h=>100+(lvOf('h',h)-1)*6
export const heroK=h=>1+(lvOf('h',h)-1)*.045,armK=w=>1+(lvOf('w',w)-1)*.07
export function buy(k,id){const c=cost(k,id);if(!c||save.dust<c)return false;save.dust-=c;save.up[k+id]=lvOf(k,id)+1;keep();return true}
export function buySkin(h,s){if(save.dust<SKC[s])return false;save.dust-=SKC[s];save.up['s'+h+s]=1;save.skin[h]=s;keep();return true}
export let hero=save.hero&&HERO[save.hero]?save.hero:load('arena.v1',{}).hero==='fire'?'fire':'moon'
export function setHero(h){hero=save.hero=h;keep()}
// 三个难度
export const DIFF=[
{n:'普通',d:{zh:'选择题为主，每组写一两个词，听不清可以多听几遍',en:'选择题为主，每组写一两个词，听不清可以多听几遍',math:'从最基本的题开始'},hp:1,dm:1,sp:1,add:0,ear:99,dust:1},
{n:'困难',d:{zh:'每组多一道选择题，两个词连着报',en:'每组多一道选择题，两个词连着报，只报中文',math:'全用变式题，每组多一道'},hp:1.7,dm:1.35,sp:1.12,add:1,ear:3,chain:2,dust:1.5},
{n:'噩梦',d:{zh:'选择题混进别的单元，三个词连着报，最多听两遍',en:'选择题混进别的单元，三个词连着报，只报中文',math:'全用变式题，混进别的单元，每层护盾三道'},hp:2.6,dm:1.75,sp:1.26,add:2,ear:2,chain:3,mixed:1,dust:2.2}]
export const bkey=(id,d)=>id+(d?'@'+d:'')
export const diffOn=(id,d)=>!d||!!save.best[bkey(id,d-1)]
export const starsOf=id=>[0,1,2].filter(d=>save.best[bkey(id,d)]).length
// 称号：按点亮的考点
export const RANK=[[0,'见习星使'],[30,'点灯人'],[80,'逐光者'],[160,'星桥守卫'],[280,'文心星使'],[420,'苍穹学士'],[600,'星河大师'],[850,'万象宗师'],[1100,'星核守护者'],[1500,'银河掌灯人'],[2000,'宇宙大学士']]
export const rank=()=>{const n=lit(),i=RANK.findLastIndex?RANK.findLastIndex(r=>n>=r[0]):RANK.length-1-[...RANK].reverse().findIndex(r=>n>=r[0]);return{n:RANK[i][1],next:RANK[i+1]}}
// 每天的日期（按本机时间）
export const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export const streak=()=>save.day.last===today()||save.day.last===today(-1)?save.day.n||0:0
export const streakK=()=>1+Math.min(5,streak())*.1
