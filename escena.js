// Proyección en perspectiva sobre Canvas, sin dependencias de red ni WebGL.
function drawDice(canvas,dice,width,settled){
 const c=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
 const scale=Math.min(W/(2*width+1),H/7.3);
 function project([x,y,z]){
  const k=scale*16/(16+.42*y-.907*z);
  return [W/2+x*k,H*.57-(.907*y+.42*(z-.8))*k];
 }
 c.clearRect(0,0,W,H);
 const path=points=>{
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
 };
 for(const d of dice){
  const [x,y]=project([d.p[0],d.p[1],0]);
  const g=c.createRadialGradient(x,y,0,x,y,scale*1.3);
  g.addColorStop(0,'rgba(0,0,0,'+(.88/d.p[2])+')');g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(0,0,W,H);
 }
 for(const d of dice.slice().sort((a,b)=>b.p[1]-a.p[1])){
  const hue=Dados.effects[d.effect][4], upper=Dados.top(d);
  const pts=d.V.map(v=>project(Dados.add(d.p,v)));
  for(const f of d.F){
   const [nx,ny,nz]=f.n;
   if(-nx*d.p[0]-ny*(6.72+d.p[1])+nz*(15.3-d.p[2])<.8)continue;
   const face=f.ids.map(i=>pts[i]);
   const center=[0,1].map(i=>face.reduce((s,p)=>s+p[i],0)/face.length);
   const [x,y]=center,light=28+20*nz-14*nx+8*ny;
   const grad=c.createLinearGradient(x-scale*.4,y-scale*.55,x+scale*.32,y+scale*.45);
   grad.addColorStop(0,'hsl('+hue+' 90% '+(light+25)+'%)');
   grad.addColorStop(.45,'hsl('+hue+' 76% '+light+'%)');
   grad.addColorStop(1,'hsl('+(hue+24)+' 86% '+Math.max(8,light-22)+'%)');
   path(face);c.fillStyle=grad;c.fill();
   c.lineJoin='round';c.strokeStyle='#08142c';c.lineWidth=4;c.stroke();
   c.strokeStyle=f===upper&&settled?'#ffefa6':'#dbffffaf';c.lineWidth=2;c.stroke();
   c.save();c.clip();
   if(d.effect==='crack'){
    path([face[0],[x-10,y+12],[x-23,y+13],face[1],[x-20,y+19],[x-5,y+10]]);
    c.fillStyle='#351023';c.fill();
   }
   if(d.effect==='slime'){
    for(let j=0;j<5;j++){
     c.beginPath();c.arc(x+scale*.43*Math.sin(j*2),y+scale*.42*Math.cos(j*2),3+j,0,7);
     c.fillStyle='#daff7d88';c.fill();c.stroke();
    }
   }
   const a=face[0],b=face[1],dx=b[0]-a[0],dy=b[1]-a[1];
   const edge=scale*({6:1.155,8:1.414,12:.714,20:1.051})[d.sides];
   const size=scale*({6:.72,8:.48,12:.53,20:.35})[d.sides];
   c.translate(x,y);
   if(!settled||f!==upper){
    c.transform(dx/edge,dy/edge,(x-(a[0]+b[0])/2)/size,(y-(a[1]+b[1])/2)/size,0,0);
   }
   c.font='bold '+size+'px Georgia';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#fffbed';c.strokeStyle='#06112a';c.lineWidth=5;
   const label=String(f.value);
   if(settled&&f!==upper)c.globalAlpha=.4;
   c.strokeText(label,0,1,size*1.18);c.fillText(label,0,1,size*1.18);
   if(d.effect==='skull'&&f===upper){
    c.font=size*.52+'px sans-serif';c.fillText('☠',0,-size*.67);
   }
   c.restore();
  }
 }
}
function animateDice(canvas,result,done){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const frames=result.frames, last=frames.length-1;
 let start;
 function frame(now){
  if(!canvas.isConnected)return;
  start??=now;
  const i=reduced?last:Math.min(last,Math.floor((now-start)*last/Math.min(2600,last*16.67)));
  drawDice(canvas,frames[i],result.width,i===last);
  if(i===last)done();else requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
