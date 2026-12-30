(()=>{
 const $=s=>document.querySelector(s);
 const film=$('#film'),sky=$('#sky'),btn=$('button'),seek=$('input');
 const lines=[
  ['I · Los libros rúnicos','Al principio, cada mago guardaba en un libro rúnico los hechizos que inventaba.'],
  ['II · El pacto','Con el tiempo, los magos acordaron una sola forma de escribir cada hechizo. Cada conjuro pasó a una carta.'],
  ['III · Emmerlaüs','Así nació Emmerlaüs. Con los mismos hechizos a su alcance, los magos se batían para decidir quién era el mejor.'],
  ['IV · La forja','Ya no bastaba con saber jugar las cartas. Cada mago aprendió a forjar dados con propiedades únicas.'],
  ['V · El precio','Cada reparación hacía más poderoso al dado, pero también más frágil. Cada vez resistía menos tiradas.'],
  ['VI · La ruptura','Al romperse, el dado liberaba su magia. Los materiales de su forja decidían cómo cambiaba la arena.']
 ];
 const {sin,cos,PI}=Math;
 const {pose:P,mult,mage,leaf,card,orb,die,seam}=Taller;
 const gl=film.getContext('webgl',{antialias:true});
 function renderer(){
  const program=gl.createProgram();
  function shader(type,src){
   const o=gl.createShader(type);
   gl.shaderSource(o,src);gl.compileShader(o);
   if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));
   gl.attachShader(program,o);
  }
  shader(gl.VERTEX_SHADER,`
   attribute vec3 position,normal,tint;
   attribute float emission;
   uniform mat4 model;
   uniform vec3 lens;
   varying vec3 color;
   void main(){
    vec3 p=(model*vec4(position,1.)).xyz;
    vec3 n=normalize(mat3(model)*normal);
    vec3 view=normalize(vec3(0.,0.,8.)-p);
    if(dot(n,view)<0.)n=-n;
    vec3 ray=vec3(0.,-.45,1.95)-p;
    float bounce=max(0.,dot(n,normalize(ray)))/(1.+dot(ray,ray));
    float key=max(0.,dot(n,normalize(vec3(-.6,.85,.54))));
    float edge=pow(1.-abs(dot(n,view)),3.);
    color=tint*(vec3(.37,.32,.52)+vec3(.89,.77,.58)*key+vec3(2.1,.72,.25)*bounce+emission)
          +vec3(.39,.24,.44)*edge;
    float d=8.-p.z;
    gl_Position=vec4(p.xy*lens.xy+vec2(0.,lens.z*d),d-1.,d);
   }`);
  shader(gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying vec3 color;
   void main(){gl_FragColor=vec4(color,1.);}
  `);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const model=gl.getUniformLocation(program,'model'),lens=gl.getUniformLocation(program,'lens');
  const parts=new Map();
  const attributes=['position','normal','tint','emission'].map(name=>gl.getAttribLocation(program,name));
  function draw(data,m){
   if(!parts.has(data)){
    const buffer=gl.createBuffer();parts.set(data,buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,parts.get(data));
   attributes.forEach((a,i)=>{
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,i*12);
   });
   gl.uniformMatrix4fv(model,false,m);gl.drawArrays(gl.TRIANGLES,0,data.length/10);
  }
  const red=mage(true),green=mage(false),pages=[leaf(-1),leaf(1)];
  return (i,u,t)=>{
   const aspect=film.width/film.height;
   gl.viewport(0,0,film.width,film.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const zoom=Math.min(3.92,aspect*(i===2?2.87:4.6))*(1+.09*u);
   gl.uniform3f(lens,zoom/aspect,zoom,.19);
   function actor(who,x,y,z,yaw,nod,reach){
    const base=P(x,y+.018*sin(t*2),z,yaw);
    draw(who.torso,base);
    draw(who.head,mult(base,P(0,0,0,.085*sin(t*1.43),nod+.033*sin(t*2))));
    who.arms.forEach((arm,k)=>{
     const side=k*2-1,a=side*.8;
     const pivot=P(a,-.96,0,0,-reach+.075*sin(2*t+k),side*.08*sin(t+k));
     draw(arm,mult(base,mult(pivot,P(-a,.96))));
    });
   }
   const arc=sin(PI*u),swing=.21*cos(PI*u);
   if(i<2){
    actor(red,-swing,.65,-.42,swing,.32-.19*u,.04+.12*arc);
    const book=P(0,-.41-(i===1?.93*u:0),1.34,swing,-.83+.14*arc,0,.79);
    pages.forEach((p,k)=>draw(p,mult(book,P(0,0,0,(1-2*k)*(.11+(i===0?1.25*(1-u)**5:0))))));
    if(i===1)for(let j=-2;j<=2;j++){
     const f=Math.min(1,u*2.7);
     draw(card,P(j*.52*f,-.65+f*(.32-.053*j*j)+.05*sin(t+j),1.95-Math.abs(j)*.14,swing,-.85*(1-f),-j*.17,.14+.71*f));
    }
   }else if(i===2){
    for(const s of [-1,1]){
     actor(s<0?red:green,s*1.64,.42,-.5,-s*1.02,.11,.024+.11*sin(5*u*s));
     draw(card,P(s*(.94-.63*arc),-.36+.16*sin(t*2+s),1.1,-s*(.4+PI*2*u),0,-s*.24));
    }
   }else{
    actor(green,swing,.66,-.4,-swing,.23,.13+.09*arc);
    const f=i===3?Math.min(1,u*1.55):1;
    if(f<1)draw(orb,P(0,-.19,1.14,t,-.55,.56,1-f*f));
    if(f>0){
     const scale=i===4?1+.24*u:1;
     const split=i===5?Math.max(0,(u-.28)*2):0;
     if(!split){
      const m=P(0,-.375+.06*sin(t*3),1.36,t,.48+.2*sin(t),.25,scale*f);
      draw(die,m);
      if(i===5||(i===4&&u>.27))draw(seam,m);
     }
     else for(let j=0;j<8;j++){
      const a=j*PI/4;
      draw(die,P(cos(a)*split*1.9,-.2+sin(a)*split-1.54*split*split,1.36+split*cos(3*a),t*j,.48,t,.43/(1+split*3)));
     }
    }
   }
  };
 }
 // Astrolabio del fondo, con dos ruedas que giran en sentidos opuestos.
 function skyFrame(t){
  const c=sky.getContext('2d'),w=sky.width,h=sky.height,r=Math.min(w*.44,h*.56);
  c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.41);c.scale(r,r);
  c.strokeStyle='#eda15488';c.lineWidth=.003;
  for(const radius of [.77,.79,.934,.956,1.1,1.115]){
   c.beginPath();c.arc(0,0,radius,0,2*PI);c.stroke();
  }
  for(const s of [-1,1]){
   c.save();c.rotate(s*t*.046);
   for(let i=0;i<48;i++){
    c.rotate(PI/24);c.beginPath();
    c.moveTo(0,.8);c.lineTo(.029,.865);c.lineTo(0,.926);c.lineTo(-.029,.865);c.closePath();c.stroke();
    if(i%4===0){
     c.moveTo(0,.96);c.lineTo(.16,1.23);c.lineTo(0,1.62);c.lineTo(-.16,1.23);c.closePath();c.stroke();
    }
   }
   c.restore();
  }
  for(let j=0;j<185;j++){
   c.fillStyle='rgba(255,191,99,'+(.46+.44*sin(t+j))+')';
   c.fillRect(2*sin(75*j)+.04*cos(t+j),1.3-(j*.373+t*.065)%2.6,.005,.005);
  }
  c.restore();
 }
 let render;
 try{if(gl)render=renderer()}catch(error){console.error(error)}
 let time=0,last=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=Number(seek.max);
 function paint(){
  const i=Math.min(lines.length-1,Math.floor(time/6)),u=time/6-i;
  const ratio=Math.min(devicePixelRatio,1.6);
  for(const el of [sky,film]){
   const w=Math.round(el.clientWidth*ratio),h=Math.round(el.clientHeight*ratio);
   if(el.width!==w||el.height!==h){el.width=w;el.height=h}
  }
  skyFrame(time);render?.(i,u,time);
  film.style.opacity=paused?1:Math.min(1,i===0?1:u*18+.07,i===5?1:(1-u)*18+.07);
  $('h1').textContent=lines[i][0];$('p').textContent=lines[i][1];
  $('output').textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:36';
  seek.value=time;btn.textContent=time===duration?'Repetir':paused?'Ver':'Pausar';
 }
 if(!render)$('header').firstChild.textContent='Relato · Sin WebGL ';
 function tick(now){
  if(paused)return;
  if(last)time=Math.min(duration,time+(now-last)/1000);
  last=now;paused=time>=duration;paint();
  if(!paused)raf=requestAnimationFrame(tick);
 }
 let raf;
 function play(stop){
  paused=stop;last=0;cancelAnimationFrame(raf);
  if(!paused)raf=requestAnimationFrame(tick);
  paint();
 }
 btn.onclick=()=>{if(time===duration)time=0;play(!paused)};
 seek.oninput=()=>{time=Number(seek.value);play(true)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)play(true)});
 window.addEventListener('resize',paint);
 play(paused);
})();
