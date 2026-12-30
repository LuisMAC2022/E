const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={document:{querySelector(){return {}}},assert,console};
const html=fs.readFileSync('inventario.html','utf8');
assert.equal(html.match(/type=checkbox/g).length,100);
assert.equal(html.match(/<span><strong>/g).length,78);
vm.runInNewContext(fs.readFileSync('mesa.js','utf8').replace(/render\(\);\s*$/,'')+`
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
`,context);
