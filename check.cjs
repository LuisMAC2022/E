const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{
 const browser=await chromium.launch({});
 try {
 const p=await browser.newPage({viewport:{width:375,height:800}});
 p.on('pageerror',console.error);
 await p.goto('file://'+process.cwd()+'/inventario.html');
 assert.equal(await p.locator('input').count(),100);
 assert.equal(await p.locator('span strong').count(),78);
 await p.goto('file://'+process.cwd()+'/index.html');
 for(let n of [2,10]){
 await p.selectOption('select',String(n));await p.click('form button');await p.click('[data-action=show]');
 assert.equal(await p.locator('.card').count(),5);
 await p.reload();assert.equal(await p.locator('.card').count(),0);
 console.log(await p.evaluate(()=>{
 function click(a){document.querySelector('[data-action='+a+']').click()}
 for(let i=0;i<2000;i++){
 if(document.querySelector('[data-action=new]')){click('new');return i}
 click('show');
 if(game.attack){click('roll')}else{
 let ix=game.players[game.turn].hand.findIndex(id=>types[id][5]);
 document.querySelectorAll('.card')[Math.max(ix,0)].click();click(ix<0?'discard':'hit');
 }
 if(game.deck.length+game.used.length+game.players.reduce((s,p)=>s+p.hand.length,0)!==100)throw Error('cartas');
 }
 throw Error('sin victoria')
 }));
 }
 }finally{await browser.close()}
})();
