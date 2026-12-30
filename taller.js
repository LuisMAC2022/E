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
 function mage(red){
  const cloth=red?0x71203d:0x164345,trim=red?0xce4352:0x38a896;
  const skin=red?0xe06b49:0xbd784f,hair=red?0x2d1427:0x20161d;
  const head=mesh(()=>{
   lathe(skin,[[-.54,0,0,.19],[-.5,.16,.21,.18],[-.33,.33,.34,.08],[-.04,.428,.419,.04],[.17,.43,.43],[.45,.38,.36],[.58,0,0]],20);
   oval(hair,0,.17,-.13,.51,.55,.54);
   oval(hair,0,.48,.14,.39,.216,.294);
   for(const s of [-1,1]){
    oval(skin,s*.425,-.06,0,.09,.17,.085,-s*.25);
    // Cuencas, párpados y cejas.
    group(pose(.192*s,.025,.412,.42*s,0,s*(red?.25:.13)),()=>{
     oval(red?0x57182a:0x49201e,0,0,0,.165,.094,.04);
     oval(0xffcf8a,0,0,.034,.109,.039,.014,0,.4);
     oval(ink,-s*.018,0,.048,.035,.037,.011);
     oval(red?jade:fire,-s*.018,.003,.058,.017,.024,.006,0,1);
     cord(hair,[[-s*.16,.063,.05],[s*.055,.116,.051],[s*.177,.092,0]],[.036,.048,.006]);
    });
    cord(skin,[[s*.38,-.071,.23],[s*.255,-.115,.335],[s*.14,-.235,.397]],[.02,.053,.008]);
    for(let j=0;j<5;j++){
     const x=s*(.435+j*.035),z=.21-j*.102;
     cord(j%2?hair:ink,[[s*.05,.62,z],[x*.82,.46,z+.04],[x,.095,z],[x*1.04,-.29,z],[x*1.27,-.68,z+.12],[x*(red?1.18:.72),red?-1.21:-.54,z+.24]],[.116,.155,.118,.122,.11,.004],0,9);
    }
    cord(hair,[[0,.356,.403],[s*.21,.414,.37],[s*.39,.316,.22],[s*.454,.03,.16]],[.045,.109,.117,.04]);
    if(red){
     ring(gold,s*.443,-.246,.22,.071,.013);
     oval(jade,s*.443,-.35,.22,.026,.056,.027,0,.6);
    }
   }
   lathe(skin,[[-.212,0,0,.46],[-.163,.089,.083,.48],[-.115,.068,.09,.5],[.137,.046,.03,.425]],8);
   cord(0x531b24,[[-.147,-.303,.385],[0,-.285,.431],[.147,-.303,.385]],[.006,.024,.006]);
   if(red){
    for(let i=0;i<3;i++)cord(gold,seq(17,j=>{
     const t=(j-8)*.15;return [.46*sin(t),.24+i*.041+.13*Math.abs(t),.451*cos(t)];
    }),.012);
    oval(jade,0,.272,.466,.045,.072,.025,0,.9);
   }else lathe(hair,[[-.72,0,0,.53],[-.48,.163,.121,.398],[-.346,.126,.069,.401]],10);
  });
  const torso=mesh(()=>{
   lathe(ink,[[-3.8,1,.7],[-1.7,.65,.41],[-1,.91,.45],[-.75,.81,.386],[-.56,.27,.25],[-.25,.21,.18]],48,.075);
   lathe(cloth,[[-1.42,1.12,.48],[-.95,1.06,.51],[-.75,.85,.48],[-.52,.43,.38],[-.45,.518,.42,-.14]],48,.05);
   for(const s of [-1,1]){
    for(let j=0;j<3;j++)cord(j===1?trim:gold,[[s*.48,-.32,-.12],[s*.46,-.54,.18],[s*(.29+j*.066),-.76,.455],[s*.035,-1.09-j*.09,.556],[s*.18,-1.59,.44],[s*.12,-3.3,.68]],j===1?.037:.014);
    for(let j=0;j<5;j++)oval(j%2?gold:trim,s*(.56+.09*j),-.86-.06*j,.406-.047*j,.055,.133,.037,-s*.55);
   }
   ring(gold,0,-1.12,.595,.148,.027);
   oval(trim,0,-1.12,.59,.125,.152,.073,0,.45);
  });
  function arm(s){return mesh(()=>{
   cord(cloth,[[s*.79,-.96,0],[s*1.07,-1.65,.19],[s*.88,-1.47,.67],[s*.748,-1.23,.974]],[.29,.39,.315,.222],0,16);
   cord(ink,[[s*.748,-1.23,.974],[s*.714,-1.168,1.04]],.228);
   cord(gold,[[s*.725,-1.19,1.01],[s*.712,-1.167,1.04]],.233);
   oval(skin,s*.64,-1.075,1.147,.126,.235,.187,-s*.52);
   for(let i=0;i<4;i++){
    const z=1.003+.094*i,h=[.32,.378,.34,.262][i];
    cord(skin,[[s*.653,-1.014,z],[s*.63,-.887,z],[s*.57,-.91+h*.67,z-.03],[s*(.475+i*.018),-.91+h,z-.066]],[.059,.049,.04,.023]);
   }
   cord(skin,[[s*.633,-1.123,1.244],[s*.47,-1.089,1.315],[s*.351,-.98,1.292]],[.088,.067,.032]);
   oval(gold,s*.635,-.886,1.193,.058,.032,.057);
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
   rune(light,.195);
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
 return {pose,mult,mage,leaf,card,orb,die,seam};
})();
if(typeof module!=='undefined')module.exports=Taller;
