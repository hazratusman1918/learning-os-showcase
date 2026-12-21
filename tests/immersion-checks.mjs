import assert from 'node:assert/strict';
export async function verify({page,measure,report,origin,out}){
 page.setDefaultTimeout(30000);
 const $=s=>page.locator(s), click=s=>$(s).first().click();
 const snap=async(name)=>{
  await page.waitForTimeout(270);
  await page.screenshot({path:out+name+'.png'});
 };
 const state=()=>page.evaluate(async()=>{
  const res=await fetch('/api/state',{headers:{'x-learning-token':document.querySelector('meta[name=learning-token]').content}});
  return [res.headers.get('etag'),await res.json()];
 });
 const before=await state();
 for(let i=0;i<3;i++)await measure('/immersion#atlas','.node');
 await snap('atlas');
 const box=await $('.node').nth(1).boundingBox();
 const x=box.x+60,y=box.y+60;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+100,y+60,{steps:8});await page.waitForTimeout(150);await page.mouse.up();
 assert((await $('.node').nth(1).boundingBox()).x>box.x+40);
 await click('#fit');
 await click('.inspect .primary');await $('.node').nth(11).waitFor();await snap('subject');
 await click('[data-index="2"]');await click('.inspect .primary');
 await $('.inspect a[href^="#study"]').waitFor();await snap('unit');
 await click('#plus');assert.equal(await $('output').innerText(),'115%');
 await click('#list');await snap('list');await click('#space');
 await $('.search input').fill('copying and list');await click('.results a');
 await click('.inspect a[href^="#study"]');await $('.cm-editor').waitFor();
 await snap('workspace');
 await $('.rail').screenshot({path:out+'sidebar.png'});
 await $('#reason').fill('Predict first, then inspect the identity.');
 await $('.cm-content').fill('print("mint", 2 + 3)');
 assert.equal(await $('#scratch').inputValue(),'print("mint", 2 + 3)');
 await click('#run'); await page.waitForFunction(()=>document.querySelector('#output').innerText.includes('mint 5'));
 await snap('console');
 await click('.browse');await click('.inspect .primary');await $('.cm-editor').waitFor();
 assert.equal(await $('#scratch').inputValue(),'print("mint", 2 + 3)');
 assert.match(await $('#reason').inputValue(),/Predict first/);
 const times=report.pythonMs=[];
 for(const [id,name,answer,n] of [['py-copying-aliases','identity','mint',4],['py-function-scope','scope','10',4],['py-for-loops','loops','12',10]]){
  const start=Date.now();
  await page.goto(origin+'/immersion#lab/'+id);
  await $('#drawing svg, #retry').waitFor();
  times.push(Date.now()-start);
  if(await $('#retry').count())throw Error(await $('#explain').innerText());
  assert(await $('#next').isDisabled());
  await snap(name+'-predict');
  await click('[data-answer="'+answer+'"]');
  if(name==='identity'){
   await click('#play');await page.waitForFunction(()=>document.querySelector('#counter').textContent.includes('Step 02'));
   await click('#play');assert.equal(await $('#play').innerText(),'Replay');
  }
  await click('[data-step="'+n+'"]');await snap(name);
  await click(name==='loops'?'[data-pick="2-1"] text':'[data-pick]');await click('#textView');assert.equal(await $('#drawing li').count(),n+1);await click('#textView');
  if(name==='loops'){await click('#right');await snap('orbit');
   report.orbit=await page.evaluate(async()=>{
    const samples=[];
    for(let i=0;i<30;i++){
     await new Promise(requestAnimationFrame);
     const now=performance.now();
     document.querySelector(i%2?'#left':'#right').click();
     document.querySelector('#drawing svg').getBoundingClientRect();
     samples.push(performance.now()-now);
    }
    samples.sort((a,b)=>a-b);
    return {medianMs:samples[15],p95Ms:samples[28]};
   });
   await click('#topView');await snap('top');await click('#topView')}
  await $('.ticks button').last().click();
  assert.match(await $('#feedback').innerText(),/Matched/);
  await click('#reset');assert(await $('#next').isDisabled());
  const cases={identity:['tea','tea'],scope:['22','10'],loops:['12','9']};
  for(let k=1;k<3;k++){
   const change=Date.now();await $('#case').selectOption(String(k));
   await page.waitForFunction(()=>!document.querySelector('#case').disabled||!!document.querySelector('#retry'));
   (report.caseSwitchMs??=[]).push(Date.now()-change);assert.equal(await $('#retry').count(),0);
   await click('[data-answer="'+cases[name][k-1]+'"]');
   await $('.ticks button').last().click();assert.match(await $('#feedback').innerText(),/Matched/);
   if(k===2)await snap(name+'-changed');
   if(name==='identity'&&k===1)assert.equal(await $('[data-pick]').count(),3);
   if(name==='loops'&&k===2)assert.equal(await $('[aria-label*="skipped the increment"]').count(),3);
   if(name==='scope'&&k===1)assert.match(await $('#drawing').innerText(),/22/);
  }
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await $('main').evaluate(el=>getComputedStyle(el).animationName),'none');
 await click('#textView');await snap('history');await click('#textView');
 await page.setViewportSize({width:1280,height:720});
 await click('#theme');await snap('laptop');
 await click('.modes a[href^="#atlas"]');await $('.node').first().waitFor();await snap('laptop-unit');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 await page.goto(origin+'/immersion#atlas/supervised');
 await $('.node').nth(14).waitFor();await snap('dense');
 await page.goto(origin+'/immersion#study/py-first-program');
 await $('.cm-editor').waitFor();await snap('first-program');
 await page.goto(origin+'/immersion#atlas/python-foundations/python-foundations-unit-03/py-copying-aliases');
 await $('.node[aria-pressed=true]').press('Enter');
 await click('.inspect .primary');await $('.cm-editor').waitFor();
 assert.equal(await $('#scratch').inputValue(),'print("mint", 2 + 3)');
 assert.deepEqual(await state(),before);
 report.unchangedRevision=before[0];
}
