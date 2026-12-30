'use strict';
const types=[
 // título, copias, símbolo, efecto, dado, defensa
 ['Relámpago',20,'ϟ','Suma un d6 por nivel de poder.',6,'Azul'],
 ['Globo infernal',15,'☀','Multiplica un d8 por tu poder.',8,'Amarilla'],
 ['Rayo láser',10,'✴','Inflige 6 de daño. Sin tirada.',0,'Roja'],
 ['Bola de fuego',15,'♨','Suma dos d6 y tu poder.',6,'Azul'],
 ['Poción de energía',10,'♧','Recupera 2d6 de vida.'],
 ['Anillo de poder +1',10,'◎','Gana 1 de poder hasta un máximo de 3.'],
 ['Anulación',12,'⊘','Cancela un ataque cuando te defiendas.'],
 ['Flecha mágica',8,'➶','Inflige 1d12 más tu poder.',12,'Amarilla']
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
function start(names){
 game={players:names.map(name=>({name,hp:50,power:1,hand:[]})),deck:shuffle(types.flatMap((t,i)=>Array(t[1]).fill(i))),used:[],turn:0,round:1,attack:null,log:[]};
 game.players.forEach(fill);handoff();
}
function handoff(){visible=false;chosen=null;save();render()}
function note(msg){game.log.unshift(msg);game.log.length=Math.min(12,game.log.length)}
function finish(){
 const g=game;g.attack=null;fill(g.players[g.turn]);
 do{g.turn=(g.turn+1)%g.players.length;if(!g.turn)g.round++}while(g.players[g.turn].hp<=0);
 handoff();
}
function play(target){
 const g=game,p=g.players[g.turn],id=p.hand.splice(chosen,1)[0],t=types[id];
 g.used.push(id);
 if(target==='discard'){note(name(g.turn)+' descartó una carta.');return finish()}
 if(t[5]){
  g.attack={target,id};note(name(g.turn)+' lanzó '+t[0]+' contra '+name(target)+'.');return handoff();
 }
 if(id===4){const heal=dice(6)+dice(6);p.hp+=heal;note(name(g.turn)+' recuperó '+heal+' de vida.')}
 if(id===5){p.power++;note(name(g.turn)+' alcanzó poder '+p.power+'.')}
 finish();
}
function defend(cancel){
 const g=game,{target,id}=g.attack,p=g.players[target],k=g.players[g.turn].power,t=types[id];
 if(cancel){
  g.used.push(p.hand.splice(p.hand.indexOf(6),1)[0]);note(name(target)+' anuló el ataque.');return finish();
 }
 const roll=t[5]==='Roja'?null:dice(20);
 let damage=0;
 if(!roll||roll>10||(roll>1&&t[5]==='Amarilla')){
  damage=({0:()=>Array.from({length:k},()=>dice(6)).reduce((a,b)=>a+b),1:()=>dice(8)*k,2:()=>6,3:()=>dice(6)+dice(6)+k,7:()=>dice(12)+k})[id]();
  if(roll===20)damage*=2;
  else if(roll&&roll<=10)damage=Math.ceil(damage/2);
 }
 p.hp=Math.max(0,p.hp-damage);
 note(name(target)+' · '+(roll?'d20 = '+roll:'sin tirada')+' · '+damage+' de daño.'+(p.hp?'':' Fuera del duelo.'));
 finish();
}
function button(action,title,value='',style='gold'){
 return '<button class="'+style+'" data-action="'+action+'" data-value="'+value+'">'+title+'</button>';
}
function setup(){
 app.innerHTML='<div class="veil"><small>Duelo local · 2 a 10 personas</small><span class="sigil">✧</span><h1>El círculo de magos</h1><p>Una pantalla compartida. Una mano secreta por turno.</p><form><label>Participantes<select style="margin:auto">'+Array.from({length:9},(_,i)=>'<option>'+(i+2)+'</option>').join('')+'</select></label><div class="grid" id="names"></div><button class="gold">Comenzar el duelo</button></form></div>';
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
  start(names);
 };
}
function render(){
 const g=game;reset.hidden=!g;
 if(!g)return setup();
 const who=g.attack?.target??g.turn,p=g.players[who],won=g.players.filter(x=>x.hp>0).length===1;
 let html='<small>Ronda '+g.round+' &nbsp; / &nbsp; Mazo '+g.deck.length+' &nbsp; / &nbsp; Descartes '+g.used.length+'</small><div class="grid">'+g.players.map((x,i)=>'<div class="box '+(!x.hp?'dead':i===who?'active':'')+'"><strong>'+name(i)+'</strong><br>'+(x.hp?'♥ '+x.hp+' · ✦ '+x.power:'Eliminado')+'</div>').join('')+'</div>';
 if(won)html+='<div class="veil"><small>Victoria</small><h1>'+name(who)+'</h1>'+button('new','Otra partida')+'</div>';
 else if(!visible)html+='<div class="veil"><small>'+(g.attack?'Defensa':'Turno')+'</small><h1>Pasa el dispositivo a '+name(who)+'</h1>'+button('show',g.attack?'Ver defensa':'Ver mi mano')+'</div>';
 else if(g.attack){
  const t=types[g.attack.id];
  html+='<div class="box"><small>Defensa '+t[5]+'</small><h2>'+t[0]+'</h2><p>'+t[3]+'</p><div class="row">'+button('roll',t[5]==='Roja'?'Recibir daño':'Tirar d20')+(p.hand.includes(6)?button('cancel','Usar Anulación'):'')+'</div></div>';
 }else if(chosen!==null){
  const id=p.hand[chosen],t=types[id];
  html+='<div class="box"><h2>'+t[0]+'</h2><p>'+t[3]+'</p><div class="row">'+(t[5]?g.players.map((x,i)=>i!==who&&x.hp?button('hit','Atacar a '+name(i),i):'').join(''):id===6||id===5&&p.power>=3?'Solo puedes descartarla ahora.':button('use','Usar carta'))+button('discard','Descartar','','')+button('back','Volver','','')+'</div></div>';
 }else{
  html+='<h2>Mano de '+name(who)+'</h2><div class="grid">'+p.hand.map((id,i)=>{
   const t=types[id],color=({Roja:'#762e35',Azul:'#204675',Amarilla:'#795123'})[t[5]]||'#225851';
   return '<button class="card" data-action="pick" data-value="'+i+'" style="--ink:'+color+'"><small>'+(t[5]||'Apoyo')+'</small><i>'+t[2]+'</i><b>'+t[0]+'</b><span>'+t[3]+'</span></button>';
  }).join('')+'</div>'+button('hide','Ocultar mano','','');
 }
 app.innerHTML=html+(g.log.length?'<h2>Crónica del duelo</h2><ol>'+g.log.map(s=>'<li>'+s+'</li>').join('')+'</ol>':'');
}
function clearGame(){game=null;handoff()}
reset.onclick=()=>{if(confirm('¿Terminar la partida actual?'))clearGame()};
app.onclick=e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const v=+b.dataset.value;
 ({show(){visible=true;render()},hide:handoff,pick(){chosen=v;render()},back(){chosen=null;render()},discard:()=>play('discard'),hit:()=>play(v),use:()=>play(),roll:()=>defend(false),cancel:()=>defend(true),new:clearGame})[b.dataset.action]();
};
render();
