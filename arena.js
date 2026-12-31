// Observatorio del Eclipse. Y vertical. Coordenadas en unidades de Taller.
const Arena=(()=>{
 const {mesh,group,lathe,box,cord,ring,rune,point,pose:P,mult,mage,card,orb}=Taller;
 const {sin,cos,PI,max,min,floor,ceil}=Math,T=PI*2;
 const clamp=x=>min(1,max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
 const rnd=i=>sin(i*243.791)*7423.54-floor(sin(i*243.791)*7423.54);
 const gold=0xc18a4b,ink=0x181c34,blue=0x343951,light=0xffbc65;
 const around=(n,f)=>{for(let i=0;i<n;i++)f(i*T/n,i)};
 const actors=[mage(true),mage(false)];
 const court=mesh(()=>{
  lathe(ink,[[-1,6],[0,6],[0,0]],64);
  for(const r of [1,1.12,4.42,4.5,5.32,5.39,5.96])
   group(P(0,.014,0,0,PI/2),()=>ring(gold,0,0,0,r,.016,.42));
  around(48,(a,i)=>group(P(0,0,0,a),()=>{
   cord(blue,[[0,.008,1.15],[0,.008,4.4]],.009);
   group(P(0,.02,4.9,0,0,0,i%4?.12:.27),()=>box(gold,.16,.07,1));
   if(i%6===0)cord(gold,[[-.75,.02,1.9],[0,.02,4.2],[.75,.02,1.9]],.016,.3);
  }));
  group(P(0,.035,0,0,PI/2),()=>rune(light,.79));
  for(const s of [-1,1]){
   group(P(s*3,0,0),()=>{
    lathe(blue,[[0,1.33],[.19,1.33],[.27,1.2],[.27,0]],24);
    lathe(gold,[[.095,1.34],[.145,1.34]],24);
    group(P(0,.28,0,0,PI/2),()=>ring(s<0?0xff6641:0x35dbcf,0,0,0,1.11,.031,.9));
   });
   for(let j=0;j<5;j++){
    const x=s*(2.65+2.75*j),z=-9+j*1.25,h=[6.2,4.9,7.6,5,8][j];
    group(P(x,-2,z),()=>{
     lathe(blue,[[0,.92],[1.8,.92],[2.2,.59],[h,.46],[h+.34,.66],[h+.48,.66],[h+.48,0]],8);
     for(const y of [2.22,h-.18,h+.32])lathe(gold,[[y,.64],[y+.072,.64]],8);
     group(P(0,h-1,.58),()=>rune(light,.29));
     group(P(0,h+.48,0),()=>lathe(ink,[[0,.48],[1.64,0]],6));
    });
   }
  }
 });
 // Rasterizado con profundidad para que las manos y las cartas se oculten correctamente.
 function renderer(canvas,layer){
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d');
  layer.width=w;layer.height=h;
  const ctx=layer.getContext('2d'),img=ctx.createImageData(w,h),pixels=img.data,depth=new Float32Array(w*h);
  const xy=new Float64Array(9);
  let cam,f,source,rgb,intensity;
  function project(x,y,z){
   const [a,b,d]=point(cam,[x,y,z]),k=f/(12-d);
   return [w/2+a*k,h*.5-b*k,k];
  }
  function draw(data,model){
   const m=mult(cam,model);
   for(let i=0;i<data.length;i+=30){
    for(let j=0;j<3;j++){
     const k=i+j*10,x=data[k],y=data[k+1],z=data[k+2];
     const q=f/(12-m[2]*x-m[6]*y-m[10]*z-m[14]);
     xy[j*3]=w*.5+q*(m[0]*x+m[4]*y+m[8]*z+m[12]);
     xy[j*3+1]=h*.5-q*(m[1]*x+m[5]*y+m[9]*z+m[13]);xy[j*3+2]=q;
    }
    const ax=xy[0],ay=xy[1],bx=xy[3],by=xy[4],cx=xy[6],cy=xy[7];
    const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx))),
     y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)));
    if(x1<x0||y1<y0)continue;
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(Math.abs(det)<.001)continue;
    const u=(by-cy)/det,v=(cx-bx)/det,l=(cy-ay)/det,o=(ax-cx)/det;
    const a=data[i+3],b=data[i+4],d=data[i+5],sg=det<0?1:-1;
    const nx=(m[0]*a+m[4]*b+m[8]*d)*sg,ny=(m[1]*a+m[5]*b+m[9]*d)*sg,nz=(m[2]*a+m[6]*b+m[10]*d)*sg;
    const scale=1/(Math.hypot(nx,ny,nz)||1),side=model[12]<0?1:-1;
    const key=max(0,(side*.55*nx+.72*ny+.42*nz)*scale);
    const rim=max(0,(side*.65*nx+.35*ny-.8*nz)*scale);
    const glow=data[i+9],lit=.36+key*.95+glow;
    const dist=((ax-source[0])**2+(ay-source[1])**2)/(f*f*.013);
    const hot=intensity/(1+dist),fog=clamp((f/xy[2]-14)/13);
    const channel=(j,k,rimColor,haze)=>min(255,(data[i+6+j]*255*(lit+k)+rim*rimColor+hot*rgb[j]*(.22+key*.38))*(1-fog)+fog*haze);
    const R=channel(0,0,155,48),G=channel(1,.045,111,60),B=channel(2,.21,102,95);
    for(let y=y0;y<=y1;y++){
     let A=u*(x0-cx)+v*(y-cy),B1=l*(x0-cx)+o*(y-cy);
     for(let x=x0;x<=x1;x++,A+=u,B1+=l){
      if(A<-.00001||B1<-.00001||A+B1>1.00001)continue;
      const q=A*xy[2]+B1*xy[5]+(1-A-B1)*xy[8],index=y*w+x;
      if(q<=depth[index])continue;
      depth[index]=q;
      const p=index*4;pixels[p]=R;pixels[p+1]=G;pixels[p+2]=B;pixels[p+3]=255;
     }
    }
   }
  }
  function halo(x,y,r,color,alpha=1){
   if(r<=0||alpha<=0)return;
   const g=c.createRadialGradient(x,y,0,x,y,r);
   for(const [s,k] of [[0,1],[.14,.6],[.48,.16],[1,0]])g.addColorStop(s,'rgba('+color+','+alpha*k+')');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function dot(pos,r,col,alpha){
   const [x,y,k]=project(...pos);halo(x,y,k*r,col,alpha);
  }
  function path(pts,col,width,alpha=1){
   c.beginPath();for(const p of pts){let [x,y]=project(...p);c.lineTo(x,y)}
   c.strokeStyle='rgba('+col+','+alpha+')';c.lineWidth=width*w/960;c.stroke();
  }
  function loop(pos,r,col,angle,vertical=false,strength=1,n=64){
   path(Array.from({length:n+1},(_,i)=>{
    const a=i*T/n+angle,b=r*sin(a);
    return [pos[0]+(vertical?.36:1)*r*cos(a),pos[1]+(vertical?b:0),pos[2]+(vertical?r*cos(a):b)];
   }),col,2,strength);
  }
  const palette=[[108,190,255],[255,64,35],[255,49,93],[255,136,33],[50,255,174],[255,199,71],[91,247,255],[198,116,255]];
  const white=[255,246,210],amber=[255,157,59],ice=[77,228,255];
  return function frame(t,{id=-1,u=0,side=1,outcome='',ko=false,victory=false,portrait=null}={}){
   const live=id>=0,support=id===4||id===5,block=outcome==='block',miss=outcome==='miss';
   const charge=ease(u/.32),release=ease((u-.32)/.13),flight=clamp((u-.38)/.25);
   const after=clamp((u-.63)/.37),shock=live&&!support&&!miss?sin(PI*after**.46):0;
   const energy=live?ease(u/.21)*(1-ease((u-.78)/.22)):0;
   const sway=.095*sin(t*.65)+side*.15*sin(u*T),pitch=.21+.04*cos(t*.54);
   f=w*(.99+.062*sin(u*PI));
   cam=mult(P(.036*shock*sin(67*u),.034*shock*cos(93*u),0,0,pitch),mult(P(0,0,0,sway),P(0,-2.26,0)));
   const end=block?1.63:miss?4.85:2.82;
   function route(k){return [side*(-1.94+(end+1.94)*k),2.48+.35*charge+.61*sin(PI*k)*(id===3||id===7?1:0),.52+.42*sin(k*PI)]}
   const pos=support?[-side*3,2.18,.65]:route(flight);
   source=project(...pos);rgb=palette[id]||amber;intensity=energy*.98;
   const sky=c.createLinearGradient(0,0,0,h);
   ['#090f27','#323564','#bd6863','#19172e','#080c1b'].forEach((v,i)=>sky.addColorStop(i/4,v));
   c.fillStyle=sky;c.fillRect(0,0,w,h);
   const [sun,top,k]=project(0,3.41,-14),r=1.52*k;
   c.globalCompositeOperation='lighter';
   halo(sun,top,r*3.95,amber,.68);
   for(let i=0;i<230;i++){
    c.fillStyle='rgba(255,238,184,'+(.4+.24*sin(t+i))+')';
    c.fillRect(w*rnd(i)+sway*35,h*rnd(i+450)*.52,1.6,1.6);
   }
   c.globalCompositeOperation='source-over';
   c.beginPath();c.arc(sun,top,r,0,T);c.fillStyle='#1b1834';c.fill();
   c.strokeStyle='#ffdf98';c.lineWidth=w/450;c.stroke();
   for(let j=1;j<=3;j++){
    c.beginPath();c.arc(sun,top,r*(1.12+.14*j),0,T);c.lineWidth=.8;c.strokeStyle='#ffdb8e99';c.stroke();
   }
   around(48,(a,i)=>{
    c.save();c.translate(sun,top);c.rotate(a+t*.05);c.fillStyle='#ffdf98';c.fillRect(-.65,r*1.4,1.3,r*(i%6?.1:.34));c.restore();
   });
   for(let j=0;j<3;j++){
    c.fillStyle=['#614160','#362c50','#1d203c'][j];c.beginPath();c.moveTo(0,h);
    for(let i=-2;i<65;i++)c.lineTo(w*(i/60+sway*.09),h*(.39+j*.059-.14*rnd(i+67*j)+.06*sin(i*.37)));
    c.lineTo(w,h);c.fill();
   }
   pixels.fill(0);depth.fill(0);
   if(portrait){
    f=h*3.14;
    cam=P(0,0,0);
    const actor=actors[portrait.index],base=P(0,.58,0,portrait.angle);
    draw(actor.torso,base);draw(actor.head,base);
    for(const arm of actor.arms)draw(arm,base);
    ctx.putImageData(img,0,0);c.drawImage(layer,0,0);
    return;
   }
   draw(court,P());
   for(const s of [-1,1]){
    if(victory&&s===side)continue;
    const actor=actors[s<0?0:1],caster=s===-side;
    const dodge=!caster&&miss?sin(PI*ease((u-.32)/.62)):0;
    const recoil=caster||block?0:shock,fall=!caster&&ko?ease((u-.67)/.32):0;
    const reach=caster?(charge*.22+.21*release)*(1-ease((u-.54)/.46)):block?energy*.51:0;
    const base=P(s*(3+recoil*.26-reach*.14),3.29+.038*sin(t*2+s)-.46*dodge-1.65*fall,-1.28*dodge,
     -s*(.68+.16*reach),.05-.19*recoil+.28*dodge,-s*(.17*recoil+.44*fall),.795-.31*fall);
    draw(actor.torso,base);draw(actor.head,mult(base,P(0,0,0,-s*.22,.085+.043*sin(t*2)+fall*.6-.28*recoil)));
    actor.arms.forEach((arm,j)=>{
     const a=(2*j-1)*.8;
     draw(arm,mult(base,mult(P(a,-.96,0,0,-reach-.045*sin(2*t+j),a*(.09+reach*.21)),P(-a,.96))));
    });
   }
   if(live&&u<.46)draw(card,P(-side*1.88,1.75+charge,1.04,t*.6+release*PI,.04,side*.14,.88*ease(u/.13)*(1-release)));
   if(id===1&&energy&&u<.68)draw(orb,P(...pos,t*4,0,t*2,energy));
   ctx.putImageData(img,0,0);c.drawImage(layer,0,0);
   c.globalCompositeOperation='lighter';
   for(const s of [-1,1]){
    const col=s<0?amber:ice;
    dot([3*s,.41,.45],1.65,col,.28);
    for(let j=0;j<3;j++)dot([s*(2.65+2.75*j),[3.2,1.9,4.6][j],-8.4+j*1.25],.65,amber,.6);
    for(let j=0;j<42;j++){
     const a=t*.37+j*2.4,b=(t*.16+rnd(j))%1;
     dot([s*3+1.27*cos(a),.3+b*3,1.27*sin(a)],.046,col,.75*sin(b*PI));
    }
   }
   if(live&&energy){
    const col=block&&u>.59?ice:rgb;
    if(support){
     for(let j=0;j<3;j++){
      const y=.42+((u*4+j*1.18)%3.54);
      loop([-side*3,y,0],1.23,col,t,false,energy,id===5?6:48);
     }
     around(32,(a,i)=>{
      const y=.41+((u*5+i*.27)%3.62),x=-side*3+1.16*cos(a+t*2),z=1.18*sin(a+t*2);
      dot([x,y,z],.18,col,energy);
      if(id===4)path([[x,y-.21,z],[x,y,z]],col,2,energy);
     });
    }else{
     if(block){
      for(let j=0;j<3;j++)loop([side*1.88,2.48,0],(1.52-j*.16)*charge,ice,t*(j===1?-1:1),true,energy,j===0?64:6);
     }
     if(u>.38&&u<.81){
      if(id===0||id===2){
       for(let j=0;j<(id===0?3:1);j++){
        const pts=Array.from({length:30},(_,i)=>{
         const p=route(flight*i/29);if(id===0)p[1]+=sin(i*PI/29)*(.42*rnd(i+j*45+floor(t*8))-.21+(j-1)*.17);
         return p;
        });
        path(pts,col,12,.24*energy);path(pts,col,5,energy);path(pts,white,1.9,energy);
       }
      }else{
       for(let i=0;i<28;i++)dot(route(max(0,flight-i*.017)),(.43-i*.012),col,.54*energy);
       if(id===7){
        const [x,y,z]=pos;path([[x-.39*side,y+.19,z],[x,y,z],[x-.39*side,y-.19,z]],white,4,energy);
       }
      }
     }
     dot(pos,(id===1?1.8:1.22)*energy,col,.96);
     dot(pos,(id===7?.19:.42)*energy,white,.98);
     around(24,(a,i)=>{
      const b=a+t*4,r=(.38+rnd(i)*.45)*energy;
      dot([pos[0]+r*cos(b),pos[1]+r*sin(b),pos[2]+.3*cos(3*b)],.081,col,energy);
     });
     if(shock){
      loop(pos,after**.6*2.1,col,0,true,1-after);
      around(54,(a,i)=>{
       const r=(.7+2.3*rnd(i))*after**.69;
       const spark=k=>[pos[0]+k*r*cos(a),pos[1]+k*r*sin(a)-after**2,1+r*sin(4*a)];
       path([spark(.79),spark(1)],col,2,1-after);dot(spark(1),.12,white,1-after);
      });
     }
    }
   }
   c.globalCompositeOperation='source-over';
   const vignette=c.createRadialGradient(w/2,h/2,h*.33,w/2,h/2,w*.6);
   vignette.addColorStop(0,'#05081c00');vignette.addColorStop(1,'#020516bb');c.fillStyle=vignette;c.fillRect(0,0,w,h);
  };
 }
 return {renderer};
})();
