// Small original 3D terrain sets. Each campaign composes a unique collection of
// geography and landmark structures, not a color-only copy of one district.
import * as T from 'three'
const themes={
 pond:[0x7bbfc2,0x568a62],river:[0x638aa9,0x558364],lake:[0x6f9fc1,0x466f6e],dock:[0x81b5c7,0x526d7a],forest:[0x739a83,0x42634a],snow:[0xafcce0,0xc5dce7],cloud:[0x9cbddf,0x8ba6c6],mine:[0x303b5a,0x454957],ruins:[0xc3a17b,0x807464],market:[0x5c799d,0x607485],house:[0xa7c6cc,0x83a477],city:[0x6b8eac,0x68818d],mirror:[0x565f9b,0x486979],field:[0xb3d6d3,0x9da65d],festival:[0x384c76,0x575b80],moon:[0x283451,0x597188],library:[0x53648b,0x676b82],osmanthus:[0xa8c9b6,0x86a36b],cafe:[0xa9cbd6,0xcfab89],school:[0xa3c4da,0x84a1aa],tower:[0x82adcf,0x6b87a7],windmill:[0x9bd4d5,0x86b182],gem:[0x365571,0x416d7a],default:[0x7997b2,0x536f73]}
export function palette(arc){return themes[arc?.motifs?.[0]]||themes.default}
export function terrain(scene,arc,{compact=false}={}){
 const geos={box:new T.BoxGeometry(),cone:new T.ConeGeometry(.5,1,7),cyl:new T.CylinderGeometry(.5,.5,1,16),sphere:new T.SphereGeometry(.5,14,10),gem:new T.OctahedronGeometry(.65),torus:new T.TorusGeometry(.5,.055,8,24)}
 const mats=new Map(),group=new T.Group();scene.add(group)
 const cols={brick:0x976958,roof:0x496272,wood:0x9e6e45,leaf:0x528951,deep:0x376e88,gold:0xe7bc64,white:0xdfe8d6,red:0xd96652,stone:0x82949f}
 function o(p,k,c,x,y,z,w=1,h=1,d=1,rot=0){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}));const m=new T.Mesh(geos[k],mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=rot;p.add(m);return m}
 const b=(...args)=>o(args[0],'box',...args.slice(1))
 const sky=palette(arc);scene.background=new T.Color(sky[0]);const motifs=arc?.motifs||['garden','pavilion']
 const seed=[...(arc?.id||'world')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)
 const sites=[[-6.5,-4.2],[6.5,-4.2],[-6.55,3.9],[6.55,3.9]]
 // Distinct landmarks, each built from a small set of shared primitive meshes.
 function tree(p,kind='forest',x=0,z=0,s=1){b(p,0x895e36,x,.6*s,z,.2*s,1.2*s,.2*s);const c=kind==='plum'?0xf0b5c9:kind==='osmanthus'?0xe4bc56:kind==='leaves'?0xca7047:kind==='bamboo'?0x448967:cols.leaf;o(p,kind==='bamboo'?'cone':'sphere',c,x,1.5*s,z,1.25*s,1.4*s,1.2*s)}
 function pavilion(p,high=1){b(p,cols.stone,0,.1,0,2.6,.2,1.9);for(const x of [-.85,.85])for(const z of [-.55,.55])b(p,cols.brick,x,.9*high,z,.18,1.7*high,.18);o(p,'cone',cols.roof,0,1.88*high,0,3.15,.75,2.7);o(p,'sphere',cols.gold,0,2.28*high,0,.22,.22,.22)}
 function house(p,c=0xe5c7a1){b(p,c,0,.71,0,2.15,1.42,1.6);o(p,'cone',cols.roof,0,1.67,0,2.9,1.1,2.3);b(p,cols.wood,0,.5,.81,.48,.95,.06);for(const x of [-.7,.7])b(p,0xa8dbe5,x,1,.82,.4,.4,.06)}
 function stall(p){b(p,cols.wood,0,.4,0,2.1,.8,1.3);for(const x of [-.92,.92])b(p,cols.wood,x,1.25,0,.12,1.4,.14);for(let i=-2;i<=2;i++)b(p,i%2?cols.red:cols.white,i*.43,1.85,0,.43,.16,1.65)}
 function boat(p){b(p,0x68503c,0,.2,0,2.2,.35,.83);b(p,cols.white,0,.4,0,1.83,.13,.75);b(p,cols.wood,0,1,0,.08,1.3,.08);b(p,cols.white,.38,1,0,.75,.96,.035)}
 function water(p,kind){b(p,kind==='snow'?0xa9def0:0x399bc0,0,.04,0,3.6,.08,2.3);for(let i=-2;i<=2;i++)b(p,0x6bd0d6,i*.55,.1,Math.sin(i)*.56,.28,.035,.06)}
 function books(p){b(p,cols.wood,0,.9,0,2.3,1.8,.45);for(let y=0;y<3;y++){b(p,cols.gold,0,.3+y*.55,.28,2,.07,.4);for(let i=0;i<7;i++)b(p,[0xe37b6e,0x7db8cc,0xe9cd77,0x7b9a72][(i+y)%4],-.85+i*.28,.52+y*.55,.32,.16,.36,.15)}}
 function machine(p){b(p,cols.stone,0,.45,0,2.2,.9,1.7);b(p,cols.deep,-.38,1.15,0,.62,.6,.85);o(p,'cyl',cols.gold,.55,1.1,0,.7,.65,.7);for(const x of [-.7,.7])b(p,cols.white,x,.76,.9,.37,.18,.04)}
 function tower(p){for(let k=0;k<3;k++){const w=2.2-k*.46;b(p,cols.stone,0,.42+k*.72,0,w,.84,w);o(p,'cone',cols.roof,0,.86+k*.72,0,w*1.35,.68,w*1.35)}}
 function landmark(p,key){
  if(['forest','orchard','osmanthus','plum','bamboo','leaves','garden','flowers','field','reeds','grass'].includes(key)){for(let i=0;i<7;i++){const x=(i%3-1)*.85,z=(Math.floor(i/3)-1)*.63;if(['flowers','field','reeds','grass'].includes(key)){b(p,0x557d48,x,.21,z,.12,.42,.12);o(p,'sphere',key==='flowers'?0xffbd78:0x96c95c,x,.5,z,.31,.27,.31)}else tree(p,key,x,z,.62+(i%3)*.17)}return}
  if(key==='park'){tree(p,'forest',-1.1,0,.9);tree(p,'leaves',1.05,.2,.78);b(p,cols.wood,0,.45,.5,1.3,.15,.35);for(const x of [-.5,.5])b(p,cols.stone,x,.22,.5,.13,.44,.35);return}
  if(['pond','lake','river','canal'].includes(key)){water(p,key);if(key==='pond'){for(let i=-2;i<=2;i++)o(p,'cyl',0x80c66e,i*.48,.14,Math.sin(i),.4,.04,.4)}if(key==='canal'){for(const x of [-1.65,1.65])b(p,cols.stone,x,.22,0,.23,.44,2.3)}return}
  if(['mountain','waterfall','pyramid','mine','cave','crystal'].includes(key)){for(let i=0;i<4;i++)o(p,key==='crystal'?'gem':'cone',key==='crystal'?[0x66bdeb,0x7ddbc4,0xb68feb][i%3]:cols.stone,(i-1.5)*.7,.72+i%2*.3,Math.sin(i)*.7,.98,1.5+(i%2)*.9,.95);if(key==='waterfall')b(p,0x8fe0ed,.62,.9,.55,.72,1.85,.07);if(key==='mine')for(const x of [-.7,.7])b(p,cols.wood,x,.65,1,.14,1.3,.15);return}
  if(['pavilion','pagoda','tower','watchtower','gate','ruins','wall'].includes(key)){if(key==='pavilion')pavilion(p);else if(key==='pagoda'||key==='tower')tower(p);else if(key==='ruins'||key==='wall'){for(let i=0;i<5;i++)b(p,cols.stone,(i-2)*.62,.35+i%3*.2,0,.57,.7+i%3*.4,.75)}else{for(const x of [-.9,.9])b(p,cols.stone,x,.84,0,.55,1.68,.7);b(p,cols.roof,0,1.8,0,2.5,.3,1.1)}return}
  if(['house','courtyard','hospital','school','city','warehouse','shop','alley'].includes(key)){house(p,key==='hospital'?0xeff1df:key==='school'?0xf1d4a0:0xe3c9a8);if(key==='city'||key==='alley'){const q=new T.Group();q.position.set(-1.4,0,0);q.scale.setScalar(.65);p.add(q);house(q,0xd2a185)}if(key==='hospital'){b(p,cols.red,0,1.13,.85,.5,.15,.06);b(p,cols.red,0,1.13,.85,.15,.5,.06)}return}
  if(['market','cafe','shop','festival','coin'].includes(key)){stall(p);if(key==='coin')for(let i=-2;i<=2;i++)o(p,'cyl',cols.gold,i*.32,.92,.2,.25,.11,.25);if(key==='festival')for(let i=-2;i<=2;i++)o(p,'sphere',cols.red,i*.45,1.98,.8,.28,.39,.28);return}
  if(['bridge','stairs','trail','rail','dock','boat','crane'].includes(key)){if(key==='boat'){water(p,'river');boat(p)}else if(key==='crane'){b(p,cols.gold,-.65,.85,0,.18,1.7,.2);b(p,cols.gold,0,1.78,0,1.7,.18,.2);b(p,cols.stone,.75,1.2,0,.055,1,.06)}else if(key==='rail'){for(const x of [-.34,.34])b(p,cols.stone,x,.16,0,.07,.1,2.4);for(let i=-3;i<=3;i++)b(p,cols.wood,0,.08,i*.35,.95,.12,.16)}else{for(let i=-4;i<=4;i++)b(p,cols.wood,0,.24+(key==='stairs'?(i+4)*.085:0),i*.28,1.35,.2,.24);if(key==='bridge')for(const x of [-.73,.73])b(p,cols.gold,x,.57,0,.08,.16,2.5)}return}
  if(['library','books','archive','canvas','music'].includes(key)){if(key==='canvas'){for(let i=-1;i<=1;i++){b(p,cols.wood,i*.65,.65,0,.12,1.3,.12);b(p,[0xaccae8,0xe7a4a2,0x97cb98][i+1],i*.65,1,0,.5,.66,.09)}}else if(key==='music'){for(let i=-3;i<=3;i++)b(p,0xf0e9d8,i*.25,.65,0,.21,.1,1.1);b(p,cols.wood,0,.3,0,1.95,.65,1.2)}else books(p);return}
  if(['machine','workshop','gears','scale','abacus','windmill','chart','clock','observatory'].includes(key)){
   if(key==='windmill'){b(p,cols.white,0,.85,0,.72,1.7,.72);for(let i=0;i<4;i++){const m=b(p,cols.gold,0,1.65,.42,.12,1.44,.08);m.rotation.z=i*Math.PI/4}}
   else if(key==='chart'){for(let i=0;i<5;i++)b(p,[0x65d5b8,0xf1c16c][i%2],(i-2)*.4,.4+i*.16,0,.32,.8+i*.32,.6)}
   else if(key==='abacus'){b(p,cols.wood,0,.8,0,2.1,.12,.2);for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)o(p,'sphere',cols.gold,i*.5,.5+j*.23,0,.24,.21,.21)}
   else if(key==='scale'){b(p,cols.stone,0,.15,0,1.5,.3,1.1);b(p,cols.gold,0,.8,0,.12,1.25,.12);b(p,cols.gold,0,1.42,0,1.8,.09,.1);for(const x of [-.7,.7])b(p,cols.deep,x,1.02,0,.55,.11,.52)}
   else if(key==='clock'||key==='observatory'){o(p,'cyl',cols.stone,0,.5,0,1.5,1,1.5);o(p,'sphere',cols.gold,0,1.3,0,1.28,1.1,1.28);const m=b(p,cols.deep,.22,1.65,.2,.28,.35,1.1);m.rotation.x=-.6}
   else if(key==='gears'){for(let i=-1;i<=1;i++)o(p,'cyl',cols.gold,i*.66,.4,0,.75,.3,.75)}else machine(p);return
  }
  if(['lantern','moon','flag','cloud','rain','snow','rainbow','mirror','fountain','well','animal','birds','playground'].includes(key)){
   if(key==='moon'){o(p,'sphere',0xf2df9b,0,2.5,0,1.1,1.1,1.1)}
   else if(key==='lantern'||key==='flag'){for(const x of [-.7,.7]){b(p,cols.wood,x,.9,0,.1,1.8,.1);key==='lantern'?o(p,'sphere',cols.red,x,1.55,0,.44,.6,.44):b(p,cols.red,x+.3,1.48,0,.55,.5,.05)}}
   else if(key==='cloud'||key==='rain'||key==='snow'){for(let i=-2;i<=2;i++)o(p,'sphere',0xe5f1f5,i*.52,1.3+Math.sin(i)*.2,0,.9,.56,.82);if(key!=='cloud')for(let i=-2;i<=2;i++)o(p,'gem',0xc4f2ff,i*.42,.45,0,.1,.2,.1)}
   else if(key==='rainbow'){for(let i=0;i<6;i++){const q=o(p,'torus',[0xff8374,0xf5ae55,0xeacb62,0x8ad6a2,0x73bdf0,0xa893dd][i],0,.75,0,1.7-i*.14,1.7-i*.14,1);q.rotation.z=0}}
   else if(key==='mirror'){b(p,0x71b6db,0,.9,0,1.7,1.65,.1);b(p,cols.gold,0,.15,0,1.95,.12,.45)}
   else if(key==='well'||key==='fountain'){o(p,'cyl',cols.stone,0,.25,0,1.7,.5,1.7);o(p,'cyl',0x65bbd3,0,.53,0,1.28,.08,1.28)}
   else if(key==='animal'||key==='birds'){for(let i=-1;i<=1;i++){o(p,'sphere',[0xf4e7ca,0xc2c0be,0xeead76][i+1],i*.8,.45,0,.6,.75,.5);o(p,'sphere',cols.white,i*.8,.83,-.06,.38,.36,.38)}}
   else {b(p,cols.gold,0,.2,0,2.1,.4,1.3);for(const x of [-.8,.8])b(p,cols.deep,x,.8,0,.12,1.6,.12)}return
  }
  pavilion(p)
 }
 for(let i=0;i<motifs.length;i++){const p=new T.Group();group.add(p);const [x,z]=sites[(i+seed%4)%4];p.position.set(x*(compact?1.05:1),0,z*(compact?1.08:1));p.rotation.y=(seed%11-5)*.12+i*.37;p.scale.setScalar(compact?.75:.94);landmark(p,motifs[i])}
 return {close(){group.removeFromParent();Object.values(geos).forEach(g=>g.dispose());mats.forEach(m=>m.dispose())}}
}
