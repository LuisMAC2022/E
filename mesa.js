'use strict';
const types=[
 // título, copias, símbolo, efecto, dado, defensa
 ['Relámpago',20,'ϟ','Suma un d6 por nivel de poder.',6,'Azul'],
 ['Globo infernal',15,'☀','1d8 × poder. Aplica calavera.',8,'Amarilla'],
 ['Rayo láser',10,'✴','6 de daño fijo. Fisura el dado.',0,'Roja'],
 ['Bola de fuego',15,'♨','Suma dos d6 y tu poder.',6,'Azul'],
 ['Poción de energía',10,'♧','Cura 2d6 y otorga escarcha.'],
 ['Anillo de poder +1',10,'◎','Gana 1 de poder hasta un máximo de 3.'],
 ['Anulación',12,'⊘','Cancela un ataque cuando te defiendas.'],
 ['Flecha mágica',8,'➶','1d12 + poder. Aplica slime.',12,'Amarilla']
];
const app=document.querySelector('#app'),reset=document.querySelector('#reset'),key='mesa-local-v1';
const dice=n=>1+Math.floor(Math.random()*n);
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=dice(i+1)-1;[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
let game=null,visible=false,chosen=null;
try{game=JSON.parse(localStorage.getItem(key))}catch{}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const name=i=>esc(game.players[i].name);
function save(){
 try{if(game)localStorage.setItem(key,JSON.stringify(game));else localStorage.removeItem(key)}
 catch{document.querySelector('footer span').textContent='Sin guardado local'}
}
function fill(p){
 while(p.hand.length<5){
  if(!game.deck.length)game.deck=shuffle(game.used.splice(0));
  if(!game.deck.length)break;
  p.hand.push(game.deck.pop());
 }
}
function start(names,auto=false){
 automatic=auto;lastRoll=null;
 game={players:names.map(name=>({name,hp:50,power:1,hand:[]})),deck:shuffle(types.flatMap((t,i)=>Array(t[1]).fill(i))),used:[],turn:0,round:1,attack:null,log:[]};
 game.players.forEach(fill);handoff();
}
function handoff(){
 visible=false;chosen=null;save();render();
 if(automatic&&!win()){
  clearTimeout(timer);
  timer=setTimeout(autoStep,game.attack?1200:1900);
 }
}
function note(msg){game.log.unshift(msg);game.log.length=Math.min(12,game.log.length)}
function finish(fx){
 const g=game;g.attack=null;fill(g.players[g.turn]);
 do{g.turn=(g.turn+1)%g.players.length;if(!g.turn)g.round++}while(g.players[g.turn].hp<=0);
 if(fx&&typeof Director!=='undefined'){
  visible=false;chosen=null;busy=true;save();
  app.innerHTML=controls();
  document.querySelector('#observatorio').scrollIntoView({block:'start'});
  Director.show(fx,fx.label,()=>{if(game===g){busy=false;handoff()}});
  return;
 }
 handoff();
}
let automatic=false,timer,busy=false,lastRoll=null;
const win=()=>game.players.filter(p=>p.hp>0).length===1;
const state=p=>p.magic||((p.wear||0)>=5?'crack':'normal');
const effectName=p=>Dados.effects[state(p)][0];
function stage(title,caption){
 return '<div class="stage"><small>'+title+'</small><canvas width="1200" height="530" aria-label="Mesa de dados en 3D"></canvas><strong>'+caption+'</strong></div>';
}
function showLast(){
 const canvas=app.querySelector?.('canvas');
 if(canvas&&lastRoll)drawDice(canvas,lastRoll.frames.at(-1),lastRoll.width,true);
}
function cast(p,sides,count,title,callback){
 const effect=state(p), label=title+' · '+count+'d'+sides+' · '+Dados.effects[effect][0];
 const result=Dados.roll(sides,count,effect,Math.random,!!app.querySelector);
 busy=true;
 const resolve=()=>{
  busy=false;
  p.wear=effect==='crack'?0:(p.wear||0)+count;
  p.magic=null;
  lastRoll={frames:[result.frames.at(-1)],width:result.width};
  const sum=result.values.reduce((a,b)=>a+b);
  const expression=result.values.join(' + ');
  game.last={label,expression:count===1?expression:expression+' = '+sum};
  note(label+' · '+game.last.expression);
  callback(sum,count>1?'('+expression+')':expression);
 };
 if(!app.querySelector)return resolve();
 app.innerHTML=controls()+stage(label,'Tirando…')+'<p>'+game.log.slice(0,2).join('<br>')+'</p>';
 document.querySelector('#observatorio').scrollIntoView({block:'start'});
 animateDice(app.querySelector('canvas'),result,resolve);
}
function impact(n,healing=false){
 const tier=healing?['Curación','#78edbe']:n===0?['Esquiva','#9cdcff']:
  n<=5?['Daño leve','#f0da85']:n<=10?['Daño medio','#ffa45e']:['Daño alto','#ff778e'];
 return '<div style="color:'+tier[1]+'"><b>'+tier[0]+' · '+n+'</b><span class="meter"><i style="width:'+Math.min(100,n*100/15)+'%"></i></span></div>';
}
function shot(id,target,outcome='',amount=0){
 const i=game.turn,actor=game.players[i],victim=game.players[target];
 const other=i===target?game.players.findIndex((p,j)=>j!==i&&p.hp>0):target;
 const side=i<other?1:-1;
 const ko=victim.hp===0;
 const result=outcome==='block'?'Anulación':outcome==='miss'?'Esquiva':ko?'Fuera del duelo':amount+' de daño';
 const label=actor.name+' · '+types[id][0]+(i===target?(id===4?' · +'+amount+' de vida':''):' → '+victim.name+' · '+result);
 return {id,side,outcome,ko,label};
}
function play(target){
 const g=game,p=g.players[g.turn],id=p.hand.splice(chosen,1)[0],t=types[id];
 g.last=null;lastRoll=null;
 g.used.push(id);
 if(target==='discard'){note(name(g.turn)+' descartó una carta.');return finish()}
 if(t[5]){
  g.attack={target,id};note(name(g.turn)+' lanzó '+t[0]+' contra '+name(target)+'.');return handoff();
 }
 if(id===4)return cast(p,6,2,'Poción de '+name(g.turn),(heal)=>{
  p.hp+=heal;p.magic='frost';
  Object.assign(g.last,{n:heal,heal:true});
  note(name(g.turn)+' recuperó '+heal+' de vida y obtuvo escarcha.');finish(shot(id,g.turn,'',heal));
 });
 if(id===5){p.power++;note(name(g.turn)+' alcanzó poder '+p.power+'.');return finish(shot(id,g.turn))}
 finish();
}
function defend(cancel){
 const g=game,{target,id}=g.attack,p=g.players[target],actor=g.players[g.turn],k=actor.power,t=types[id];
 if(cancel){
  g.used.push(p.hand.splice(p.hand.indexOf(6),1)[0]);note(name(target)+' anuló el ataque.');return finish(shot(id,target,'block'));
 }
 function apply(damage,expression){
  p.hp=Math.max(0,p.hp-damage);
  const magic=({1:'skull',2:'crack',7:'slime'})[id];
  if(damage&&magic&&p.hp)p.magic=magic;
  Object.assign(g.last,{n:damage,expression});
  note(name(target)+' · '+expression+' · '+damage+' de daño.'+(!p.hp?' Fuera del duelo.':damage&&magic?' Próxima tirada: '+effectName(p)+'.':''));
  finish(shot(id,target,damage?'hit':'miss',damage));
 }
 if(id===2){
  lastRoll=null;g.last={label:t[0]};
  return apply(6,'Daño fijo = 6');
 }
 cast(p,20,1,'Defensa de '+name(target),(roll)=>{
  if(roll===1||roll<=10&&t[5]==='Azul')return apply(0,'d20 = '+roll+' · Esquiva');
  const count=id===0?k:id===3?2:1;
  function attackRoll(){
   cast(actor,t[4],count,t[0]+' de '+name(g.turn),(base,expr)=>{
    if(id===1){base*=k;expr+=' × '+k}
    if(id===3||id===7){base+=k;expr+=' + '+k}
    if(roll===20){base*=2;expr='('+expr+') × 2'}
    else if(roll<=10){base=Math.ceil(base/2);expr='⌈('+expr+') ÷ 2⌉'}
    apply(base,'d20 = '+roll+' · '+expr+' = '+base);
   });
  }
  if(!app.querySelector)return attackRoll();
  busy=true;
  app.querySelector('.stage strong').textContent='d20 = '+roll+' · '+(roll===20?'Doble daño':roll<=10?'Mitad del daño':'Daño completo');
  const current=game;
  setTimeout(()=>{if(game===current)attackRoll()},850);
 });
}
function controls(){
 return '<div class="row">'+button('auto',automatic?'Ⅱ Pausar automático':'▶ Modo automático','','auto')+
 (automatic?'<small>Espectador · Ronda '+game.round+'</small>':'')+'</div>';
}
function autoStep(){
 if(!automatic||busy||!game||win())return;
 const g=game,p=g.players[g.turn];
 if(g.attack)return defend(g.players[g.attack.target].hand.includes(6));
 if(!p.hand.length)return finish();
 const priority=[...(p.hp<30?[4]:[]),...(p.power<3?[5]:[]),1,3,7,2,0,4];
 const id=priority.find(x=>p.hand.includes(x));
 if(id===undefined){chosen=0;return play('discard')}
 chosen=p.hand.indexOf(id);
 const targets=g.players.map((x,i)=>i).filter(i=>i!==g.turn&&g.players[i].hp);
 play(targets[dice(targets.length)-1]);
}
function toggleAuto(){
 automatic=!automatic;
 clearTimeout(timer);
 if(busy){app.querySelector('.row').outerHTML=controls();return}
 handoff();
}
function button(action,title,value='',style='gold'){
 return '<button class="'+style+'" data-action="'+action+'" data-value="'+value+'">'+title+'</button>';
}
function setup(){
 app.innerHTML='<div class="veil hero"><div><small>Duelo local · 2 a 10 personas</small><h1>El círculo de magos</h1><p>Juega por turnos o mira un duelo entre magos.</p><button id="muestra" type="button">✧ Probar siguiente hechizo</button><p><a href="galeria.html">Ver modelos 3D</a> · <a href="prologo.html">▶ Ver prólogo · 36 s</a></p><form><label>Participantes<select >'+Array.from({length:9},(_,i)=>'<option>'+(i+2)+'</option>').join('')+'</select></label><div class="grid" id="names"></div><div class="actions"><button class="gold">Jugar por turnos</button><button class="auto" value="auto">▶ Ver partida automática</button></div></form></div>'+'</div>';
 const demo=document.querySelector('#muestra');
 let next=0;
 demo.onclick=()=>{
  const id=[3,0,4,7,5,2,1,0][next%8],outcome=next%8===1?'block':next%8===3?'miss':'';
  demo.disabled=true;
  document.querySelector('#observatorio').scrollIntoView({block:'start'});
  Director.show({id,outcome,side:next++%2?-1:1},types[id][0]+(outcome==='block'?' · Anulación':outcome?' · Esquiva':''),()=>{
   demo.disabled=false;Director.show({},'Observatorio del Eclipse');
  });
 };
 const select=app.querySelector('select'),box=app.querySelector('#names');
 select.onchange=()=>{
  while(box.children.length>+select.value)box.lastChild.remove();
  while(box.children.length<+select.value){
   let n=box.children.length+1;
   box.insertAdjacentHTML('beforeend','<label>Mago '+n+'<input maxlength="18" placeholder="Mago '+n+'"></label>');
  }
 };select.onchange();
 app.querySelector('form').onsubmit=e=>{
  e.preventDefault();let names=[...box.querySelectorAll('input')].map((x,i)=>x.value.trim()||'Mago '+(i+1));
  if(new Set(names.map(s=>s.toLowerCase())).size!==names.length)return alert('Elijan nombres distintos.');
  start(names,e.submitter?.value==='auto');
 };
}
function render(){
 const g=game;reset.hidden=!g;
 if(typeof Director!=='undefined'){
  let title='Observatorio del Eclipse';
  if(g){
   const a=g.turn,b=g.attack?.target??g.players.findIndex((p,i)=>i!==a&&p.hp>0);
   title=b<0?'Victoria · '+g.players[a].name:[a,b].sort((x,y)=>x-y).map(i=>g.players[i].name).join('   ✧   ');
   if(g.attack)title+=' · '+types[g.attack.id][0];
  }
  Director.show(g&&win()?{victory:true,side:g.turn<g.players.findIndex(p=>!p.hp)?1:-1}:{},title);
 }
 if(!g)return setup();
 const who=g.attack?.target??g.turn,p=g.players[who],won=g.players.filter(x=>x.hp>0).length===1;
 let html='<small>Ronda '+g.round+' &nbsp; / &nbsp; Mazo '+g.deck.length+' &nbsp; / &nbsp; Descartes '+g.used.length+'</small><div class="grid">'+g.players.map((x,i)=>'<div class="box '+(!x.hp?'dead':i===who?'active':'')+'"><strong>'+name(i)+'</strong><br>'+(x.hp?'♥ '+x.hp+' · ✦ '+x.power+'<span class="hp"><i style="width:'+Math.min(100,x.hp*2)+'%"></i></span><small>'+effectName(x)+' · Uso '+Math.min(5,x.wear||0)+'/5</small>':'Eliminado')+'</div>').join('')+'</div>';
 if(!won)html=controls()+html;
 if(g.last&&(!visible||won)){
  const l=g.last;
  html+='<div class="box result">'+(lastRoll?stage(l.label,l.expression):'<small>'+l.label+'</small><b>'+l.expression+'</b>')+impact(l.n,l.heal)+'</div>';
 }
 if(won)html+='<div class="veil"><small>Victoria</small><h1>'+name(who)+'</h1>'+button('new','Otra partida')+'</div>';
 else if(automatic)html+='<div class="box"><small>'+ (g.attack?'Defensa':'Turno')+'</small><h2>'+name(who)+'</h2>'+(g.attack?name(g.turn)+' lanza '+types[g.attack.id][0]:'Eligiendo hechizo…')+'</div>';
 else if(!visible)html+='<div class="veil"><small>'+(g.attack?'Defensa':'Turno')+'</small><h1>Pasa el dispositivo a '+name(who)+'</h1>'+button('show',g.attack?'Ver defensa':'Ver mi mano')+'</div>';
 else if(g.attack){
  const t=types[g.attack.id];
  html+='<div class="box"><small>Defensa '+t[5]+'</small><h2>'+t[0]+'</h2><p>'+t[3]+'</p><div class="row">'+button('roll',t[5]==='Roja'?'Recibir daño':'Tirar d20')+(p.hand.includes(6)?button('cancel','Usar Anulación'):'')+'</div></div>';
 }else if(!p.hand.length){html+=button('pass','Reponer mano y pasar')}else if(chosen!==null){
  const id=p.hand[chosen],t=types[id];
  html+='<div class="box"><h2>'+t[0]+'</h2><p>'+t[3]+'</p><div class="row">'+(t[5]?g.players.map((x,i)=>i!==who&&x.hp?button('hit','Atacar a '+name(i),i):'').join(''):id===6||id===5&&p.power>=3?'Solo puedes descartarla ahora.':button('use','Usar carta'))+button('discard','Descartar','','')+button('back','Volver','','')+'</div></div>';
 }else{
  html+='<h2>Mano de '+name(who)+'</h2><div class="grid">'+p.hand.map((id,i)=>{
   const t=types[id],color=({Roja:'#762e35',Azul:'#204675',Amarilla:'#795123'})[t[5]]||'#225851';
   return '<button class="card" data-action="pick" data-value="'+i+'" style="--ink:'+color+';--stone:'+(id===6?'#8351b7':id===5?'#b47739':id===4?'#13857e':'#d4551c')+'"><small>'+(t[5]||'Apoyo')+'</small><i>'+t[2]+'</i><b>'+t[0]+'</b><span>'+t[3]+'</span></button>';
  }).join('')+'</div>'+button('hide','Ocultar mano','','');
 }
 app.innerHTML=html+(g.log.length?'<h2>Crónica del duelo</h2><ol>'+g.log.map(s=>'<li>'+s+'</li>').join('')+'</ol>':'');
 showLast();
}
function clearGame(){clearTimeout(timer);automatic=busy=false;lastRoll=null;game=null;handoff()}
reset.onclick=()=>{if(confirm('¿Terminar la partida actual?'))clearGame()};
app.onclick=e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const v=+b.dataset.value;
 if(busy&&b.dataset.action!=='auto')return;
 ({auto:toggleAuto,pass:finish,show(){visible=true;render()},hide:handoff,pick(){chosen=v;render()},back(){chosen=null;render()},discard:()=>play('discard'),hit:()=>play(v),use:()=>play(),roll:()=>defend(false),cancel:()=>defend(true),new:clearGame})[b.dataset.action]();
};
render();

