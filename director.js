// Una sola superficie entre turnos. La mesa decide el resultado antes de mostrarlo.
const Director=(()=>{
 const canvas=document.querySelector('#duelo'),caption=document.querySelector('#rotulo');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(innerWidth<720){canvas.width=640;canvas.height=360}
 const paint=Arena.renderer(canvas,document.createElement('canvas'));
 let raf,sequence=0;
 function stop(){sequence++;cancelAnimationFrame(raf)}
 function show(options={},label='',done){
  stop();
  const token=sequence;
  caption.textContent=label;
  const duration=reduced.matches?360:options.ko?2340:1750;
  let start,last=-100;
  function step(now){
   if(sequence!==token)return;
   start??=now;
   const elapsed=now-start,u=done?Math.min(1,elapsed/duration*(options.ko?1.16:1)):0;
   if(elapsed-last>=32||u===1){
    paint(reduced.matches?0:now/1000,{...options,u:(reduced.matches && done) ? .64 : u});
    last=elapsed;
   }
   if(done&&elapsed>=duration)return done();
   if(!reduced.matches||done)raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
 }
 return {stop,show};
})();
