const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const width of [375,1280]){
   const p=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e));
   await p.goto('file://'+process.cwd()+'/inventario.html');
   assert.equal(await p.locator('input').count(),100);
   assert.equal(await p.locator('span strong').count(),78);
   await p.goto('file://'+process.cwd()+'/index.html');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.selectOption('select',width===375?'10':'2');
   await p.click('form .gold');
   await p.click('[data-action=show]');
   assert.equal(await p.locator('.card').count(),5);
   await p.reload();
   assert.equal(await p.locator('.card').count(),0);
   await p.click('[data-action=auto]');
   await p.waitForSelector('.result .meter',{timeout:60000});
   await p.click('[data-action=auto]');
   await p.waitForSelector('[data-action=show]');
   assert.equal(await p.locator('.card').count(),0);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await browser.close()}
})();
