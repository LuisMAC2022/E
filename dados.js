// Coordenadas de mundo con Z vertical. Radio de cada poliedro = 1.
const Dados = (() => {
 const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,s)=>a.map(x=>x*s);
 const sub=(a,b)=>add(a,mul(b,-1)), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const len=a=>Math.sqrt(dot(a,a)), unit=a=>mul(a,1/(len(a)||1));
 const up=[0,0,1];
 function rotate(v,axis,t){
  return add(add(mul(v,Math.cos(t)),mul(cross(axis,v),Math.sin(t))),mul(axis,dot(axis,v)*(1-Math.cos(t))));
 }
 // Agrupar vértices coplanares en planos de soporte y ordenar cada cara.
 function hull(vertices){
  const V=vertices.map(unit), faces=new Map();
  for(let i=0;i<V.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
   let n=unit(cross(sub(V[j],V[i]),sub(V[k],V[i])));
   if(dot(n,V[i])<0)n=mul(n,-1);
   const d=V.map(v=>dot(n,sub(v,V[i])));
   if(Math.max(...d)>1e-6)continue;
   const ids=V.map((_,a)=>a).filter(a=>Math.abs(d[a])<1e-6);
   const key=ids.join();
   if(faces.has(key))continue;
   const center=mul(n,dot(V[i],n)), x=unit(sub(V[i],center)), y=cross(n,x);
   const angle=a=>Math.atan2(dot(V[a],y),dot(V[a],x));
   faces.set(key,{ids:ids.sort((a,b)=>angle(a)-angle(b)),n});
  }
  const F=[...faces.values()];
  let value=1;
  for(const f of F)if(!f.value){
   f.value=value++;
   F.find(g=>dot(f.n,g.n)<-.999).value=F.length+1-f.value;
  }
  return {V,F};
 }
 const cube=[],ico=[],phi=(1+Math.sqrt(5))/2;
 for(const x of [-1,1])for(const y of [-1,1]){
  cube.push([x,y,1],[x,y,-1]);
  ico.push([0,x,y*phi],[x,y*phi,0],[y*phi,0,x]);
 }
 const six=hull(cube), twenty=hull(ico);
 const dual=s=>hull(s.F.map(f=>f.n));
 const shapes={6:six,8:dual(six),12:dual(twenty),20:twenty};
 const effects={
  normal:['Cristal',0,.38,.42,192],
  skull:['☠ Calavera',.21,.3,.48,285],
  slime:['Slime',.18,.06,.94,99],
  crack:['Fisura',.12,.22,.6,16],
  frost:['Escarcha',-.14,.56,.16,218]
 };
 const top=d=>d.F.reduce((a,b)=>a.n[2]>b.n[2]?a:b);
 function spin(d,axis,t){
  d.V=d.V.map(v=>rotate(v,axis,t));
  d.F.forEach(f=>f.n=rotate(f.n,axis,t));
 }
 function body(sides,effect,i,count,random){
  const shape=shapes[sides], [,bias,bounce,friction]=effects[effect];
  const d={sides,effect,bounce,friction,V:shape.V,F:shape.F.map(f=>({...f})),
   p:[(i-(count-1)/2)*2.35,-1.3,2.6+random()],
   v:[random()*4-2,3+random()*3,random()*3],w:Array.from({length:3},()=>random()*24-12)};
  spin(d,up,random()*6.283185);
  spin(d,[1,0,0],Math.acos(2*random()-1));
  spin(d,up,random()*6.283185);
  // Origen en el centro de masa. El lastre positivo tira de la cara máxima hacia abajo.
  const offset=mul(d.F.find(f=>f.value===sides).n,bias);
  d.V=d.V.map(v=>sub(v,offset));
  return d;
 }
 const dt=1/120, invI=3.4;
 function step(d,width){
  d.v[2]-=24*dt;
  d.p=add(d.p,mul(d.v,dt));
  spin(d,unit(d.w),len(d.w)*dt);
  for(let i=0;i<2;i++){
   const limit=i===0?width-.99:1.65;
   if(Math.abs(d.p[i])>limit){
    d.p[i]=Math.sign(d.p[i])*limit;
    d.v[i]*=-.55;
   }
  }
  const r=d.V.reduce((a,b)=>a[2]<b[2]?a:b);
  if(d.p[2]+r[2]>0)return;
  d.p[2]=-r[2];
  // Impulso normal y fricción de Coulomb en el vértice de contacto.
  const velocity=()=>add(d.v,cross(d.w,r));
  function impulse(axis,size){
   const J=mul(axis,size);
   d.v=add(d.v,J);
   d.w=add(d.w,mul(cross(r,J),invI));
  }
  const mass=a=>1/(1+invI*len(cross(r,a))**2);
  const vz=velocity()[2];
  if(vz<0){
   const j=-vz*mass(up)*(vz< -1?1+d.bounce:1);
   impulse(up,j);
   const tangent=velocity();tangent[2]=0;
   const axis=unit(tangent);
   impulse(axis,-Math.min(j*d.friction,len(tangent)*mass(axis)));
  }
  d.w=mul(d.w,.976-.035*d.friction);
  d.v=mul(d.v,.987);
 }
 function collide(a,b){
  const delta=sub(b.p,a.p), distance=len(delta);
  if(distance>=2)return;
  const axis=unit(delta), speed=Math.min(0,dot(sub(b.v,a.v),axis));
  for(const [d,sign] of [[a,-1],[b,1]]){
   d.p=add(d.p,mul(axis,sign*(2-distance)/2));
   d.v=add(d.v,mul(axis,-sign*.66*speed));
  }
 }
 const snapshot=d=>({...d,p:d.p.slice(),F:d.F.map(f=>({...f}))});
 function roll(sides,count,effect='normal',random=Math.random,record=true){
  const dice=Array.from({length:count},(_,i)=>body(sides,effect,i,count,random));
  const frames=[],width=Math.max(3,count*1.4);
  let quiet=0;
  for(let t=0;t<600&&quiet<14;t++){
   for(const d of dice)step(d,width);
   dice.forEach((d,i)=>{for(let j=0;j<i;j++)collide(d,dice[j])});
   if(record&&t%2===0)frames.push(dice.map(snapshot));
   quiet=dice.every(d=>len(d.v)<.55&&len(d.w)<.62&&top(d).n[2]>.995)?quiet+1:0;
  }
  // Eliminar el pequeño temblor residual del contacto discreto.
  for(const d of dice){
   const n=top(d).n;
   spin(d,unit(cross(n,up)),Math.acos(Math.min(1,n[2])));
   d.p[2]=-Math.min(...d.V.map(v=>v[2]));
  }
  frames.push(dice);
  return {frames,values:dice.map(d=>top(d).value),width};
 }
 return {roll,effects,add,top};
})();
if(typeof module!=='undefined')module.exports=Dados;
