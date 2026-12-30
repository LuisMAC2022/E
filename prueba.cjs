const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={setTimeout(){},clearTimeout(){},document:{querySelector(){return {}}},assert,console};
const html=fs.readFileSync('inventario.html','utf8');
assert.equal(html.match(/type=checkbox/g).length,100);
assert.equal(html.match(/<span><strong>/g).length,78);
vm.runInNewContext(fs.readFileSync('dados.js','utf8')+'\n'+fs.readFileSync('mesa.js','utf8').replace(/render\(\);\s*$/,'')+`
for(const n of [2,10]){
 start(Array.from({length:n},(_,i)=>'Mago '+i));
 assert.equal(game.deck.length,100-5*n);
 assert(!visible);
 for(let step=0;step<3000;step++){
  let g=game;
  assert.equal(g.deck.length+g.used.length+g.players.reduce((s,x)=>s+x.hand.length,0),100);
  if(g.players.filter(x=>x.hp>0).length===1)break;
  assert(step<2999);
  visible=true;render();
  if(g.attack){defend(g.players[g.attack.target].hand.includes(6));continue}
  if(!game.players[game.turn].hand.length){finish();continue}
  assert(app.innerHTML.includes('class="card"'));
  let p=g.players[g.turn];
  chosen=p.hand.findIndex(id=>types[id][5]);
  if(chosen<0){chosen=0;play('discard')}
  else play(g.players.findIndex((x,i)=>x.hp&&i!==g.turn));
  assert(!visible);
 }
 assert(app.innerHTML.includes('Victoria'));
 console.log(n,'jugadores OK');
}
for(const n of [2,10]){
 start(Array.from({length:n},(_,i)=>'Bot '+i),true);
 toggleAuto();autoStep();assert.equal(game.log.length,0);
 toggleAuto();
 for(let i=0;i<3000&&!win();i++){
  autoStep();
  assert(!visible);
  assert.equal(game.deck.length+game.used.length+game.players.reduce((s,x)=>s+x.hand.length,0),100);
 }
 assert(win());
 console.log('Automático',n,'OK');
}
const original=Dados.roll;
for(const [id,roll,expected] of [[0,10,0],[0,11,8],[1,1,0],[1,10,4],[1,20,16],[3,19,10],[7,20,12],[2,0,6]]){
 start(['A','B']);
 game.players[0].power=2;
 game.attack={target:1,id};
 Dados.roll=(s,n)=>({frames:[[]],values:Array(n).fill(s===20?roll:4)});
 defend(false);
 assert.equal(game.last.n,expected);
 assert.equal(game.players[1].hp,50-expected);
}
Dados.roll=original;
assert.equal(state({wear:5}),'crack');
console.log('Defensa, poder, daño y desgaste OK');
`,context);
const D=require('./dados.js');
const canvas={getContext:()=>new Proxy({}, {get:()=>()=>({addColorStop(){}})}),width:1200,height:530};
const draw=vm.runInNewContext(fs.readFileSync('escena.js','utf8')+'\ndrawDice',{Dados:D});
for(const sides of [6,8,12,20])for(const effect of Object.keys(D.effects)){
 const r=D.roll(sides,3,effect);
 for(const [i,d] of r.frames.at(-1).entries()){
  assert.equal(d.F.length,sides);
  assert.equal(D.top(d).value,r.values[i]);
  assert(D.top(d).n[2]>.9999);
  assert(Math.abs(Math.min(...d.V.map(v=>v[2]+d.p[2])))<1e-6);
 }
 draw(canvas,r.frames[0],r.width,false);
 draw(canvas,r.frames.at(-1),r.width,true);
}
console.log('Geometría y dibujo con contexto simulado OK');
// Repetir las mismas condiciones iniciales para cada material.
function mean(effect){
 let seed=25;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let total=0;
 for(let i=0;i<250;i++)total+=D.roll(6,1,effect,rng,false).values[0];
 return total/250;
}
const normal=mean('normal');
for(const effect of ['skull','slime','crack'])assert(mean(effect)<normal);
assert(mean('frost')>normal);
console.log('Sesgo físico de los cuatro efectos OK');
