export function fieldLabels(t){return t.kind==='dial'?t.labels:t.kind==='pair'?t.pairs.map(p=>p[0]):t.items}
export function fieldChange(t,x,i,d=1){
 if(!Number.isInteger(i)||i<0||i>=fieldLabels(t).length)return x
 if(t.kind==='dial'){
  const n=Math.min(t.max[i],Math.max(t.min?.[i]||0,x[i]+d))
  if(n===x[i])return x
  if(t.stock!==undefined&&x.reduce((a,b)=>a+b,0)-x[i]+n>t.stock)return x
  return x.map((v,j)=>i===j?n:v)
 }
 if(t.kind==='pair')return x
 return x.includes(i)?x.filter(j=>j!==i):[...x,i]
}
export function fieldPair(t,x,i,j){
 if(t.kind!=='pair'||i<0||i>=x.length||j<0||j>=x.length)return x
 return x.map((n,k)=>k===i?j:n===j?-1:n)
}
