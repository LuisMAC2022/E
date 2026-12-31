// Mallas del prólogo. Eje Y vertical, +Z hacia cámara. Una malla por pieza móvil.
const Taller = (() => {
 const {sin,cos,PI}=Math, tau=2*PI;
 const mult=(a,b)=>a.map((_,i)=>[0,1,2,3].reduce((s,k)=>s+a[4*k+i%4]*b[4*(i>>2)+k],0));
 function pose(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){
  const a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz);
  return [(a*e+b*d*f)*s,c*f*s,(a*d*f-b*e)*s,0,(b*d*e-a*f)*s,c*e*s,(b*f+a*d*e)*s,0,b*c*s,-d*s,a*c*s,0,x,y,z,1];
 }
 const point=(m,[x,y,z])=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]);
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const unit=a=>a.map(x=>x/(Math.hypot(...a)||1));
 const gold=0xd29549,light=0xffda85,ink=0x140e20,fire=0xff8528,jade=0x55ffcf;
 let vertices,frame;
 function mesh(build){
  vertices=[];frame=pose();build();return new Float32Array(vertices);
 }
 function group(m,build){
  const saved=frame;frame=mult(frame,m);build();frame=saved;
 }
 function tri(color,a,b,c,glow=0){
  const n=unit(cross(sub(b,a),sub(c,a)));
  for(const p of [a,b,c])vertices.push(...p,...n,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,glow);
 }
 function strip(color,rows,glow=0){
  let prev;
  for(const row of rows){
   const pts=row.map(p=>point(frame,p));
   if(prev)for(let i=1;i<pts.length;i++){
    tri(color,prev[i-1],prev[i],pts[i],glow);
    tri(color,prev[i-1],pts[i],pts[i-1],glow);
   }
   prev=pts;
  }
 }
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 // Perfil: altura, semiancho, profundidad, desplazamiento Z, desplazamiento X.
 function lathe(color,profile,n=16,pleat=0,glow=0){
  strip(color,profile.map(([y,w,h=w,z=0,x=0])=>seq(n+1,i=>{
   const t=i*tau/n,k=1+pleat*cos(8*t);
   return [x+w*k*sin(t),y,z+h*k*cos(t)];
  })),glow);
 }
 function oval(col,x,y,z,w,h,d,roll=0,g=0,n=12){
  group(pose(x,y,z,0,0,roll),()=>lathe(col,seq(9,i=>{
   const t=PI*(i/8-.5);return [h*sin(t),w*cos(t),d*cos(t)];
  }),n,0,g));
 }
 function cord(col,pts,r,g=0,n=6){
  strip(col,pts.map((p,i)=>{
   const axis=unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));
   const u=unit(cross(axis,Math.abs(axis[2])>.97?[0,1,0]:[0,0,1])),v=cross(axis,u);
   return seq(n+1,j=>p.map((x,k)=>x+(Array.isArray(r)?r[i]:r)*(u[k]*cos(j*tau/n)+v[k]*sin(j*tau/n))));
  }),g);
 }
 function ring(col,x,y,z,r,w,g=0){
  cord(col,seq(49,i=>[x+r*sin(i*tau/48),y+r*cos(i*tau/48),z]),w,g);
 }
 function box(col,w,h,d){
  const face=(z)=>[[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z],[-w,-h,z]];
  strip(col,[face(-d),face(d)]);
  for(const z of [-d,d])strip(col,[face(z).slice(0,2),face(z).slice(2,4).reverse()]);
 }
 function rune(col,r){
  group(pose(0,0,0,0,0,0,r),()=>{
   ring(col,0,0,0,.88,.024,.5);
   for(const s of [-1,1])cord(col,[[0,1.15,0],[s*.55,.08,0],[0,-.7,0],[s*.18,0,0],[0,.5,0]],.04,.75);
   cord(col,[[0,-1.2,0],[0,-.38,0]],.04,.8);
  });
 }
 // Las hojas tienen dos caras y una arista central alta que recoge la luz.
 function blade(col,rows){
  const face=d=>rows.map(([x,y,z,w])=>[[x-w,y,z],[x,y,z+d*w],[x+w,y,z]]);
  strip(col,face(.48));strip(col,face(-.35).reverse());
 }
 function mage(red){
  const cloth=red?0x891933:0x183b63,fold=red?0x400f26:0x111d39;
  const trim=red?0xe25426:0x128b88,gem=red?0xff8430:0x4ff5dd;
  const metal=red?0xd68b4b:0x95bbb9,glove=red?0x4d2332:0x21314c;
  const head=mesh(()=>{
   // Yelmo interior y cofia. El segundo perfil cae detrás de los hombros.
   lathe(ink,[[-.56,.03,.03,.18],[-.36,.33,.34,.11],[.11,.44,.45],[.46,.36,.35],[.57,0]],20);
   if(!red){
    lathe(fold,[[-1.06,.85,.54,-.35],[-.37,.61,.49,-.19],[.21,.58,.53,-.13],[.52,.46,.45,-.12],[.71,.23,.26,-.19],[.76,0,0,-.28]],16);
    for(const s of [-1,1]){
     const edge=[[0,.53,.49],[s*.29,.41,.426],[s*.47,.15,.274],[s*.52,-.38,.29],[s*.69,-.85,.23]];
     cord(cloth,edge,[.13,.17,.16,.15,.22],0,10);
     for(const d of [0,.075])cord(d?trim:metal,edge.map(([x,y,z])=>[x-s*d,y-d,z+.146]),d?.046:.015);
    }
   }else{
    lathe(fold,[[-.35,.44,.34,-.16],[.23,.51,.48,-.08],[.52,.41,.39,-.07],[.64,0]],16);
    for(const s of [-1,1])for(let j=0;j<5;j++){
     const x=s*(.41+.056*j),z=.21-.14*j;
     blade(j%2?cloth:fold,[[x*.5,.51,z,.06],[x,.17,z,.115],[x,-.26,z,.115],
      [x*1.37,-.72,z+.11,.14],[x*1.18,-1.14,z+.2,.087],[x*1.5,-1.63+.11*j,z+.29,0]]);
     cord(j%2?trim:gold,[[x,.28,z+.05],[x,-.26,z+.06],[x*1.37,-.72,z+.18],[x*1.18,-1.14,z+.25]],[.005,.018,.011,0]);
    }
   }
   for(const s of [-1,1]){
    // Ojos bajo un arco rígido. Las placas dejan una ranura oscura.
    group(pose(.2*s,.012,.418,.44*s,0,s*.22),()=>{
     oval(gem,0,0,.017,.138,.037,.028,0,.84);
     oval(0xffffcf,0,0,.041,.058,.018,.009,0,1);
     blade(metal,[[0,-.047,.035,.145],[s*.008,-.14,.035,.177],[-s*.07,-.34,0,.09],[-s*.122,-.49,-.024,0]]);
     blade(red?gold:trim,[[0,.049,.043,.191],[s*.035,.155,.035,.215],[s*.18,.32,-.025,0]]);
     cord(light,[[-s*.18,.053,.048],[0,.055,.129],[s*.19,.052,.052]],[.009,.014,.004]);
    });
    if(red){
     for(let j=0;j<3;j++){
      const x=s*(.14+.134*j),h=.99-.137*j;
      blade(j===1?trim:gold,[[x*.5,.12,.46-.05*j,0],[x,.36,.41-.058*j,.13],
       [x*1.42,h-.245,.28-.06*j,.086],[x*1.56+.057*s,h-.09,.11,.035],[x*1.48,h,.03,0]]);
     }
     ring(gold,s*.454,-.272,.296,.079,.014);
     blade(gem,[[s*.454,-.33,.3,0],[s*.454,-.41,.3,.045],[s*.454,-.55,.31,0]]);
    }
   }
   blade(metal,[[0,.39,.383,0],[0,.119,.477,.115],[0,-.16,.556,.086],[0,-.43,.46,.123],[0,-.59,.42,0]]);
   blade(fold,[[0,-.19,.615,0],[0,-.36,.56,.053],[0,-.53,.474,0]]);
   if(red){
    blade(cloth,[[0,.07,.509,0],[0,.39,.47,.139],[0,.75,.26,.067],[0,1.08,.135,0]]);
    oval(gem,0,.34,.543,.053,.107,.034,0,.73);
   }else{
    for(const r of [.115,.155])ring(r>.14?gold:metal,0,.272,.552,r,.019);
    oval(trim,0,.272,.554,.108,.108,.062);
    oval(gem,0,.272,.616,.038,.081,.017,0,.9);
    for(let j=0;j<3;j++)blade(j===1?trim:cloth,[[0,-.4,.39,.17],[0,-.59-j*.083,.38-j*.04,.18-j*.039],[0,-.79-j*.09,.36,0]]);
   }
  });
  const torso=mesh(()=>{
   lathe(fold,[[-3.8,1.15,.72],[-2.4,.76,.49],[-1.72,.69,.45],[-1,.98,.47],[-.78,.87,.42],[-.52,.31,.25],[-.23,.22,.19]],32,.082);
   for(const s of [-1,1]){
    // Cuello levantado, paños superpuestos y grecas del ribete.
    blade(cloth,[[s*.94,red?-.18:-.45,-.31,0],[s*.57,-.66,.19,.33],[s*.38,-.91,.415,.336],[s*.13,-1.31,.507,.11],[0,-1.61,.45,0]]);
    for(let j=0;j<3;j++){
     const d=.058*j;
     cord(j===1?trim:metal,[[s*.94,red?-.18:-.45,-.31],[s*(.47+d),-.65,.35],[s*(.33+d),-.884,.582],[s*.047,-1.26-d,.616],[s*(.26+d),-1.95,.506],[s*(.41+d),-3.8,.71]],j===1?.041:.013);
    }
    for(let j=0;j<4;j++){
     const x=.69+j*.113,y=-.69-j*.097;
     blade(j%2?fold:cloth,[[s*x,y+.172,.012,0],[s*x,y,.23,.24],[s*(x+.06),y-.13,.35,.21],[s*(x+.24),y-.42,.31,0]]);
     cord(j%2?metal:trim,[[s*(x-.15),y-.13,.36],[s*(x+.06),y-.13,.46],[s*(x+.27),y-.13,.36]],[.009,.028,.009]);
    }
    for(let j=0;j<7;j++){
     const y=-2.03-.225*j;
     blade(metal,[[s*.11,y,.55+.025*j,0],[s*.165,y-.08,.56+.025*j,.049],[s*.11,y-.16,.55+.025*j,0]]);
    }
   }
   ring(gold,0,-1.28,.65,.203,.027);
   oval(ink,0,-1.28,.654,.184,.184,.106);
   cord(gem,seq(41,i=>[.0039*i*sin(i*.33),-1.28+.0039*i*cos(i*.33),.77-.000027*i*i]),.012,.84);
  });
  function arm(s){return mesh(()=>{
   cord(cloth,[[s*.79,-.96,0],[s*1.07,-1.65,.19],[s*.88,-1.47,.67],[s*.748,-1.23,.974]],[.29,.39,.315,.222],0,16);
   cord(ink,[[s*.748,-1.23,.974],[s*.714,-1.168,1.04]],.228);
   cord(gold,[[s*.725,-1.19,1.01],[s*.712,-1.167,1.04]],.233);
   oval(glove,s*.64,-1.075,1.147,.126,.235,.187,-s*.52);
   for(let i=0;i<4;i++){
    const z=1.003+.094*i,h=[.32,.378,.34,.262][i];
    cord(glove,[[s*.653,-1.014,z],[s*.63,-.887,z],[s*(.544+i*.019),-.91+h*.67,z-.03+(i-1.5)*.029],[s*(.453+i*.039),-.91+h,z-.066+(i-1.5)*.054]],[.059,.049,.04,.023]);
   }
   cord(glove,[[s*.633,-1.123,1.244],[s*.47,-1.089,1.315],[s*.351,-.98,1.292]],[.088,.067,.032]);
   for(let i=0;i<4;i++){
    oval(i===2?gold:metal,s*.633,-.892,1.003+.094*i,.052,.038,.051,0,0,8);
   }
   oval(gem,s*.635,-.886,1.193,.058,.032,.057);
  })}
  return {head,torso,arms:[arm(-1),arm(1)]};
 }
 function leaf(s){return mesh(()=>{
  group(pose(s*.51,0,0),()=>{
   box(0x632031,.54,.732,.088);
   group(pose(0,0,.098),()=>box(0xe8bd80,.502,.69,.073));
   group(pose(0,0,.175),()=>{
    for(const a of [-1,1])for(const b of [-1,1])
     cord(0x92421d,[[a*.439,0,0],[a*.439,b*.613,0],[0,b*.613,0]],.009);
    rune(0x953223,.242);
    for(let i=0;i<15;i++)for(const a of [-1,1]){
     const y=a*(.377+.075*(i%3)),x=(Math.floor(i/3)-2)*.15;
     cord(0x61283b,[[x-.041,y+.024,0],[x,y-.021,0],[x+.029,y+.017*sin(i*5),0],[x+.045,y-.02,0]],.008);
    }
   });
  });
 })}
 const card=mesh(()=>{
  box(ink,.296,.45,.018);
  for(const s of [-1,1])group(pose(0,0,s*.02,s<0?PI:0),()=>{
   for(const a of [-1,1])for(const b of [-1,1]){
    cord(gold,[[a*.271,0,0],[a*.271,b*.423,0],[0,b*.423,0]],.011,.4);
    oval(light,a*.218,b*.36,0,.019,.032,.009,0,.7);
   }
   oval(0x20235b,0,.137,0,.184,.184,.057);
   ring(gold,0,.137,.022,.194,.009);
   cord(light,seq(49,i=>[.003*i*sin(i*.29),.137+.003*i*cos(i*.29),.064-.000013*i*i]),.009,.67);
   group(pose(0,-.215,.006),()=>box(0xcc995c,.216,.127,.005));
   for(let i=-1;i<=1;i++)cord(ink,[[-.157,-.21+.058*i,.015],[.157-.04*i*i,-.21+.058*i,.015]],.006);
  });
 });
 const orb=mesh(()=>{
  oval(0x9c200e,0,0,0,.434,.434,.434,0,.55,32);
  for(let i=-2;i<=2;i++)cord(i%2?fire:light,seq(49,j=>{
   const t=j*tau/48,y=i*.136+.052*sin(3*t+i),r=Math.sqrt(.438**2-y*y);
   return [r*cos(t),y,r*sin(t)];
  }),.027,1);
 });
 const seam=mesh(()=>{
  for(let i=0;i<6;i++)group(pose(0,0,0,i<4?i*PI/2:0,i<4?0:(i===4?1:-1)*PI/2),()=>{
   cord(light,[[-.33,.21,.35],[-.2,.1,.35],[-.25,-.09,.35],[-.13,-.2,.35],[-.16,-.33,.35]],.012,1);
  });
 });
 const die=mesh(()=>{
  box(0x164551,.33,.33,.33);
  for(let i=0;i<6;i++)group(pose(0,0,0,i<4?i*PI/2:0,i<4?0:(i===4?1:-1)*PI/2),()=>{
   group(pose(0,0,.335),()=>{
    rune(jade,.179);
    for(const s of [-1,1])cord(gold,[[s*.33,-s*.33,0],[s*.33,s*.33,0],[-s*.33,s*.33,0]],.019,.45);
   });
  });
 });
 return {mesh,group,lathe,box,cord,ring,rune,point,pose,mult,mage,leaf,card,orb,die,seam};
})();
if(typeof module!=='undefined')module.exports=Taller;

