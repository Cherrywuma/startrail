const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const src=require('node:fs').readFileSync(require.resolve('../world/pvp.js'),'utf8')
  .replace(/^import .*$/gm,'').replace(/^export /gm,'')

function phone(grade,bus=[]){
  const sockets=[],elements={},jobs=new Map(),matches=[]
  const node=()=>({querySelector:get,remove(){}})
  const get=k=>elements[k]??=node()
  const later=(fn,ms)=>{jobs.set(fn,ms);return fn}
  class Socket{
    constructor(url){this.url=url;this.readyState=1;sockets.push(this);bus.push(this)}
    receive(...bytes){this.onmessage({data:Uint8Array.from(bytes)})}
    close(){this.readyState=3;this.onclose?.()}
    send(buf){
      if(buf[0]===130)this.subscribed=true
      if(buf[0]===48)for(const peer of bus)if(peer!==this&&peer.url===this.url&&peer.readyState===1&&peer.subscribed)peer.receive(...buf)
    }
    join(){this.onopen();this.receive(32,2,0,0);this.receive(144,3,0,1,0)}
  }
  const noop=()=>{}
  const env={TextEncoder,TextDecoder,Uint8Array,WebSocket:Socket,addEventListener:noop,
    setTimeout:later,setInterval:later,clearInterval:f=>jobs.delete(f),clearTimeout:f=>jobs.delete(f),
    document:{getElementById:()=>null,createElement:node,body:{append:noop}},
    isResting:()=>false,hero:0,HERO:[{}],img:()=>'',outfit:()=>[0,0,0],isG2:grade===2,
    GRADE:{id:grade,short:String(grade)},dealer:noop,league:o=>{matches.push(o);return noop}}
  vm.runInNewContext(src+';this.room=()=>presenceRoom',env)
  env.initPvp({save:{},$:get,$$:()=>[],unlock:noop,sheet:noop,S:{get:noop,ui:noop,bad:noop}})
  env.startPresence()
  return {env,sockets,matches,get,expire(ms){for(const [f,t] of jobs)if(ms===t)f()},
    invite(){const p=env.onlinePeers()[0];env.sendInvite(p.id,p.player,'math',p.via)}}
}
test('分片确认、粘包、订阅失败及重连',()=>{
  const {env,sockets,expire}=phone(5)
  const [a,b,c]=sockets
  a.receive(32,2,0)
  assert.equal(env.room().ready,false)
  a.receive(0)
  assert.equal(a.subscribed,true)
  assert.equal(env.room().ready,false)
  a.receive(144,3,0,1,128)
  b.receive(32,2,0,5)
  assert.equal(env.room().ready,false)
  c.receive(32,2,0,0,144,3,0,1,0)
  assert.deepEqual([...env.room().available()],[2])
  expire(2400)
  assert.equal(sockets.length,5)
  expire(10000);expire(10000)
  assert.equal(env.room().ready,false)
  env.stopPresence()
  expire(2400)
  assert.equal(sockets.length,5)
})
test('二上与五上只有第三条线路重叠，双方仍能发现、接受并使用同一战场',()=>{
  const bus=[],a=phone(2,bus),b=phone(5,bus)
  a.sockets[0].join();b.sockets[1].join()
  assert.equal(a.env.onlinePeers().length,0)
  a.sockets[2].join();b.sockets[2].join()
  for(const p of [a,b])assert.equal(p.env.onlinePeers()[0].via,2)
  a.invite();b.get('#piYes').onclick()
  const [x,y]=[a,b].map(p=>p.matches[0])
  assert.equal(x.host,true);assert.equal(y.host,false)
  assert.equal(x.id,y.id)
  for(const m of [x,y]){assert.equal(m.room.brokerIdx,2);m.room.connect()}
  a.sockets.at(-1).join();b.sockets.at(-1).join()
  let frame
  y.room.onMsg=m=>frame=m
  x.room.send({type:'league1',host:true,s:{map:8}})
  assert.equal(frame.s.map,8)
})
test('多条线路只显示一名对手，故障切换，30 秒超时返回寻宝',()=>{
  const bus=[],a=phone(2,bus),b=phone(5,bus)
  for(const p of [a,b])for(const s of p.sockets)s.join()
  assert.equal(a.env.onlinePeers().length,1)
  a.sockets[0].close()
  assert.equal(a.env.onlinePeers()[0].via,1)
  a.invite();a.expire(30000)
  assert.equal(a.matches[0].training,true)
  b.get('#piYes').onclick()
  assert.equal(b.matches.length,0)
})
test('取消等待和拒绝挑战均清理邀请，仍可重新发起',()=>{
  const bus=[],a=phone(2,bus),b=phone(5,bus)
  a.sockets[1].join();b.sockets[1].join()
  a.invite();a.get('#wtBk').onclick()
  assert.ok(a.matches.at(-1).training)
  b.get('#piYes').onclick()
  assert.equal(b.matches.length,0)
  a.invite();b.get('#piNo').onclick()
  assert.equal(a.matches.length,2)
  assert.ok(a.matches.at(-1).training)
  a.invite();b.get('#piYes').onclick()
  assert.equal(a.matches.at(-1).id,b.matches.at(-1).id)
})
test('手动指定线路后只连这一条，退出后停止重试',()=>{
  const a=phone(5)
  a.env.switchLine(2)
  assert.equal(a.sockets.length,4)
  a.sockets.at(-1).join()
  assert.deepEqual([...a.env.room().available()],[2])
  a.env.stopPresence();a.expire(2400)
  assert.equal(a.sockets.length,4)
  assert.ok(a.sockets.every(s=>s.readyState===3))
})
