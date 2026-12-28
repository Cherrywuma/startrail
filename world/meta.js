// 养成：人物、战衣、武器等级、宠物、星尘。按年级自动切换五年级/二年级专属角色、萌宠、难度与称号
import {isG2} from './grades.js'
import {save,keep,load} from './bank.js'
import {G2_HERO_ART,G2_PET_ART} from './g2art.js'
save.dust??=0;save.up??={};save.skin??={};save.pet??=null;save.day??={};save.exam??={};save.seen??={}

const HERO5={
moon:{n:'月华剑仙',c:0x9fe0ff,g:0x35c4ff,gl:0x33507e,pl:0xe6eefb,css:'#9fe0ff',ult:'月落星沉',ud:'月光一道道落下来',p:'剑心',pd:'暴击机会多一成半',need:0,sk:['月白','紫夜流光','樱雪']},
fire:{n:'赤羽战姬',c:0xff8a3c,g:0xff7a1c,gl:0x7a1c1c,pl:0xe0ac52,css:'#ff9a4a',ult:'涅槃焚城',ud:'一路爆炸，烧着敌人',p:'余烬',pd:'打中会让敌人着火',need:0,sk:['赤金','苍焰','紫凰']},
wind:{n:'青岚弓仙',c:0x6affc0,g:0x2affb0,gl:0x1f5a48,pl:0xdff5ea,css:'#6affc0',ult:'万箭归岚',ud:'天上落下一场箭雨',p:'乘风',pd:'走得更快，闪避能连着用',need:0,sk:['青岚','枫金','星蓝']},
gen:{n:'玄甲将军',c:0xff6a4a,g:0xff4a2a,gl:0x2a3354,pl:0xeab549,css:'#ff8a6a',ult:'镇岳一击',ud:'跳起来砸下去，敌人全被震晕',p:'铁壁',pd:'受伤减少三成',need:0,sk:['朱袍','苍蓝','翠虎']},
mage:{n:'紫霄星使',c:0xc89aff,g:0xa85aff,gl:0x3a2a7a,pl:0xf0c05a,css:'#c89aff',ult:'星河雷狱',ud:'雷电在敌人之间来回跳',p:'星辉',pd:'绝招攒得快一半',need:0,sk:['紫霄','绯星','沧海']},
mech:{n:'常山赵云',c:0x72ecff,g:0x38d8ff,gl:0x26446b,pl:0xeaf6ff,css:'#72ecff',ult:'龙胆破阵',ud:'银枪龙光贯阵扫过全场',p:'满仓',pd:'每次装弹多三成',need:0,sk:['银龙白袍','苍蓝战甲','翠虎神铠']}}

const HERO2={
sprout:{n:'赵云',c:0x72ecff,g:0x38d8ff,gl:0x26446b,pl:0xeaf6ff,css:'#72ecff',ult:'七进七出',ud:'银龙枪影倾泻而下，横扫小怪',p:'龙胆守护',pd:'暴击率高，开局自带星愿护盾',need:0,sk:['常山银甲','苍蓝战袍','翠虎神铠']},
sugar:{n:'月华剑仙',c:0x9fe0ff,g:0x35c4ff,gl:0x33507e,pl:0xe6eefb,css:'#9fe0ff',ult:'月落星沉',ud:'漫天月华剑光落下，守护回血',p:'月影回春',pd:'打中敌人带灵焰，连对回血更多',need:0,sk:['月白仙衣','紫夜流光','樱雪剑裳']},
pinwheel:{n:'周瑜',c:0xffb852,g:0xff9a2e,gl:0x7a2a1e,pl:0xffe8c2,css:'#ffb852',ult:'火烧赤壁',ud:'东风羽扇化出漫天流光扫过全场',p:'江东轻步',pd:'跑得更快，闪避冷却更短',need:0,sk:['赤壁金甲','朱袍大将','苍蓝儒袍']},
pudding:{n:'赤羽战姬',c:0xff8a3c,g:0xff7a1c,gl:0x7a1c1c,pl:0xe0ac52,css:'#ff9a4a',ult:'凤凰震岳',ud:'赤羽腾空震出烈焰冲击波，震晕小怪',p:'赤羽金盾',pd:'受伤减少四成，超级耐打',need:0,sk:['赤金战甲','苍焰凰衣','紫凰轻铠']},
cloud:{n:'诸葛亮',c:0x7cf5df,g:0x48e0c8,gl:0x224a5e,pl:0xe8fffb,css:'#7cf5df',ult:'八阵天雷',ud:'羽扇轻摇引动星河雷电在敌人间弹跳',p:'锦囊妙计',pd:'绝招能量攒得快一倍',need:0,sk:['卧龙鹤氅','紫霄星袍','绯星道衣']},
lego:{n:'青岚弓仙',c:0x6affc0,g:0x2affb0,gl:0x1f5a48,pl:0xdff5ea,css:'#6affc0',ult:'苍穹贯星',ud:'凝出贯穿全场的青岚神箭光束',p:'百步满弦',pd:'每次答对装弹多一半',need:0,sk:['青岚羽衣','枫金猎装','星蓝霓裳']}}

const PET5={
bunny:{n:'玉团兔',d:'每隔几秒回一点血',need:15,c:0xffc8dc},
phoenix:{n:'小火凤',d:'喷火球，烧着敌人',need:70,c:0xff8a3a},
fox:{n:'冰晶狐',d:'冻住离你最近的敌人',need:150,c:0x7ad8ff},
dragon:{n:'雷角龙',d:'放闪电，一次打三个',need:260,c:0x5affd8},
cat:{n:'星纹猫',d:'多得四分之一星尘，还会扔星星',need:420,c:0xffd86a}}

const PET2={
sheep:{n:'棉花羊',d:'软乎乎的，每隔几秒帮你回血',need:5,c:0xffd8e8},
bee:{n:'小蜜蜂',d:'嗡嗡发射蜂蜜小光球，让小怪减速着火',need:18,c:0xffd44a},
bear:{n:'布丁熊',d:'放出冰凉果冻波，冻住最近的调皮怪',need:35,c:0x9ae6ff},
whale:{n:'泡泡鲸',d:'吐出彩虹大泡泡，一次打三个小怪',need:55,c:0x66e0ff},
deer:{n:'星星鹿',d:'额外多得三成五星尘，还会撒星星',need:80,c:0xffe26a}}

export const HERO=isG2?HERO2:HERO5
export const HID=Object.keys(HERO)
export const PET=isG2?PET2:PET5
export const PID=Object.keys(PET)

export const HERO_BACK={
  moon:'h/hero_moon_b.webp',fire:'h/hero_fire_b.webp',wind:'h/hero_wind_b.webp',
  gen:'h/hero_zhouyu_b.webp',mage:'h/hero_zhuge_b.webp',mech:'h/hero_zhaoyun_b.webp',
  sprout:'h/hero_zhaoyun_b.webp',sugar:'h/hero_moon_b.webp',pinwheel:'h/hero_zhouyu_b.webp',
  pudding:'h/hero_fire_b.webp',cloud:'h/hero_zhuge_b.webp',lego:'h/hero_wind_b.webp'
}
export const backImg=h=>HERO_BACK[h]||'h/hero_zhaoyun_b.webp'

export const img=(h,s=save.skin[h]||0)=>{
  if(isG2)return G2_HERO_ART[h]?.[s]||G2_HERO_ART.sprout[0]
  if(h==='mech')return ['h/hero_zhaoyun.webp','h/gen1.webp?v=hero2','h/gen2.webp?v=hero2'][s]||'h/hero_zhaoyun.webp'
  if((h==='moon'||h==='fire')&&!s)return `../battle/art/${h}.webp`
  return `h/${h}${s}.webp${h==='gen'||h==='mage'?'?v=hero2':''}`
}
export const petImg=p=>isG2?(G2_PET_ART[p]||G2_PET_ART.sheep):`h/p_${p}.webp`
export const lit=()=>Object.keys(save.ok).length
// 来过的伙伴不会再走，哪怕后来有考点写错变暗
export const peak=()=>{const n=lit();if(n>(save.top||0))save.top=n;return save.top||0}
export const heroOn=h=>peak()>=HERO[h].need,petOn=p=>peak()>=PET[p].need
// 等级和花费
export const MAXL={h:20,w:15,p:10}
export const lvOf=(k,id)=>save.up[k+id]||1
export const cost=(k,id)=>{const n=lvOf(k,id);return n>=MAXL[k]?0:Math.round({h:isG2?40:60,w:isG2?30:45,p:isG2?45:70}[k]*(1+(n-1)*.5)/5)*5}
export const SKC=isG2?[0,140,280]:[0,240,480]
export const skinOn=(h,s)=>!s||!!save.up['s'+h+s]
export const hpMax=h=>(isG2?120:100)+(lvOf('h',h)-1)*6
export const heroK=h=>1+(lvOf('h',h)-1)*.045,armK=w=>1+(lvOf('w',w)-1)*.07
export function buy(k,id){const c=cost(k,id);if(!c||save.dust<c)return false;save.dust-=c;save.up[k+id]=lvOf(k,id)+1;keep();return true}
export function buySkin(h,s){if(save.dust<SKC[s])return false;save.dust-=SKC[s];save.up['s'+h+s]=1;save.skin[h]=s;keep();return true}
const defHero=isG2?'sprout':(load('arena.v1',{}).hero==='fire'?'fire':'moon')
export let hero=save.hero&&HERO[save.hero]?save.hero:defHero
export function setHero(h){hero=save.hero=h;keep()}

const DIFF5=[
{n:'普通',d:{zh:'选择题为主，每组写一两个词，听不清可以多听几遍',en:'选择题为主，每组写一两个词，听不清可以多听几遍',math:'从最基本的题开始'},hp:1,dm:1,sp:1,add:0,ear:99,dust:1},
{n:'困难',d:{zh:'每组多一道选择题，两个词连着报',en:'每组多一道选择题，两个词连着报，只报中文',math:'全用变式题，每组多一道'},hp:1.7,dm:1.35,sp:1.12,add:1,ear:3,chain:2,dust:1.5},
{n:'噩梦',d:{zh:'选择题混进别的单元，三个词连着报，最多听两遍',en:'选择题混进别的单元，三个词连着报，只报中文',math:'全用变式题，混进别的单元，每层护盾三道'},hp:2.6,dm:1.75,sp:1.26,add:2,ear:2,chain:3,mixed:1,dust:2.2}]

const DIFF2=[
{n:'轻松启蒙',d:{zh:'自带2层魔法护盾＋星愿提示，选择和点字块为主，听不清随便听',en:'自带2层魔法护盾＋星愿提示，听读点选为主，轻松开心学英语',math:'自带2层魔法护盾＋星愿提示，从二上苏教基础母题开始'},hp:.72,dm:.6,sp:.88,add:0,ear:99,dust:1,lvl:0},
{n:'快乐闯关',d:{zh:'每组多 1 道小挑战，保留魔法护盾与连对回血，星尘 1.4 倍',en:'每组多 1 道词句挑战，保留魔法护盾与提示，星尘 1.4 倍',math:'加入趣味变式题，每组多 1 题，星尘 1.4 倍'},hp:1.0,dm:.85,sp:.98,add:1,ear:99,dust:1.4,lvl:1},
{n:'星愿挑战',d:{zh:'跨单元综合大冒险，小怪更活泼，星尘翻倍！',en:'跨单元综合大冒险，考验全册词汇句型，星尘翻倍！',math:'跨单元综合大冒险，全用变式题，星尘翻倍！'},hp:1.35,dm:1.1,sp:1.08,add:1,ear:5,mixed:1,dust:2.0,lvl:2}]

export const DIFF=isG2?DIFF2:DIFF5
export const bkey=(id,d)=>id+(d?'@'+d:'')
export const diffOn=(id,d)=>!d||!!save.best[bkey(id,d-1)]
export const starsOf=id=>[0,1,2].filter(d=>save.best[bkey(id,d)]).length

const RANK5=[[0,'见习星使'],[30,'点灯人'],[80,'逐光者'],[160,'星桥守卫'],[280,'文心星使'],[420,'苍穹学士'],[600,'星河大师'],[850,'万象宗师'],[1100,'星核守护者'],[1500,'银河掌灯人'],[2000,'宇宙大学士']]
const RANK2=[[0,'星芽新生'],[12,'魔法学徒'],[30,'识字小能手'],[55,'妙算小达人'],[90,'彩虹小骑士'],[140,'童话大冒险家'],[200,'星愿小博士'],[280,'童话国守护星']]
export const RANK=isG2?RANK2:RANK5
export const rank=()=>{const n=lit(),i=RANK.findLastIndex?RANK.findLastIndex(r=>n>=r[0]):RANK.length-1-[...RANK].reverse().findIndex(r=>n>=r[0]);return{n:RANK[i][1],next:RANK[i+1]}}
export const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export const streak=()=>save.day.last===today()||save.day.last===today(-1)?save.day.n||0:0
export const streakK=()=>1+Math.min(5,streak())*.1
