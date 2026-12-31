const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const elements={'#duelo':createCanvas(640,360),'#observatorio':{scrollIntoView(){}}};
const document={createElement:()=>createCanvas(1,1),querySelector:s=>elements[s]??={}};
let callback;
const context={document,innerWidth:640,assert,console,matchMedia:()=>({matches:false}),
 requestAnimationFrame:f=>(callback=f,1),cancelAnimationFrame:()=>{callback=null},
 setTimeout(){},clearTimeout(){},tick:t=>callback(t)};
const sources=['dados','escena','taller','arena','director','mesa'].map(x=>fs.readFileSync(x+'.js','utf8'));
vm.runInNewContext(sources.join('\n').replace(/render\(\);\s*$/,'')+`
for(const [id,cancel,roll,label] of [[2,false,2,'6 de daño'],[0,true,12,'Anulación'],[3,false,1,'Esquiva'],[4,false,3,'vida'],[5,false,3,'Anillo'],[1,false,18,'daño'],[7,false,18,'daño']]){
 start(['Uno','Dos']);chosen=0;
 game.players[0].hand[0]=id;game.players[1].hand[0]=6;
 Dados.roll=(_,n)=>({values:Array(n).fill(roll),frames:[[]]});
 play(1);if(game.attack)defend(cancel);
 assert(busy);assert(document.querySelector('#rotulo').textContent.includes(label));
 tick(0);tick(1100);tick(1900);
 assert(!busy);assert(!visible);assert.equal(game.turn,1);
}
start(['Uno','Dos']);game.players[0].hand[0]=2;chosen=0;play(1);defend(false);
assert(busy);Director.stop();clearTimeout(timer);game=null;
console.log('Secuencias de mesa y render 3D OK');
`,context);
