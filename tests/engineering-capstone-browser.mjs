// Guest-only scenario. Import from the reviewed VM driver after server identity,
// disposable data, security flags and two-origin interception are verified.
// No browser/server launch, real data, clock changes or standalone fallback.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const id='py-python-engineering-capstone';
const fix = `def summarize(rows, limit):
    if type(limit) is not int or limit <= 0 or any(type(x) is not int for x in rows):
        raise ValueError()
    kept = [x for x in rows if x >= 0][:limit]
    return dict(total=sum(kept), count=len(kept))`;
const transfer = `def count_at_least(rows, threshold):
    if type(threshold) is not int or any(type(x) is not int for x in rows):
        raise ValueError()
    return sum(x >= threshold for x in rows)`;

export async function verifyEngineeringCapstone({page,origin,verifiedServer}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  assert.equal(origin,new URL(origin).origin);
  assert.equal(new URL(page.url()).origin,origin);
  assert(page.viewportSize().width>=1200);
  const health=await page.evaluate(async()=>await(await fetch('/health')).json());
  assert.equal(health.pid,verifiedServer.pid);
  assert.equal(health.root,verifiedServer.root);
  const e=JSON.parse(await readFile(new URL('../content/experiences/'+id+'.json',import.meta.url),'utf8'));
  const events=()=>page.evaluate(async id=>{
    const response=await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}});
    if(!response.ok)throw Error('Cannot inspect synthetic evidence');
    const state=await response.json();
    return state.evidence.filter(x=>x.lesson===id).map(({taskId,score,assistance,contentVersion})=>({taskId,score,assistance,contentVersion}));
  },id);
  assert.equal((await events()).length,0,'Expected fresh disposable capstone');
  async function submit(editor,button,output,source,suffix,score,assistance,feedback){
    const before=(await events()).length;
    const cm=page.locator('[data-editor-for="'+editor+'"] .cm-content');
    await cm.click();
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText(source);
    assert.equal(await page.locator('#'+editor).inputValue(),source);
    await page.locator(button).click();
    await page.waitForFunction(async ({id,before})=>{
      const r=await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}});
      return (await r.json()).evidence.filter(x=>x.lesson===id).length>before;
    },{id,before},{polling:250,timeout:65000});
    const after=await events();
    assert.equal(after.length,before+1);
    assert.deepEqual(after.at(-1),{taskId:id+':'+suffix,score,assistance,contentVersion:2});
    assert.match(await page.locator(output).innerText(),feedback??(score?/All exercise checks passed/:/AssertionError/));
  }

  await page.goto(origin+'/#lesson/'+id);
  await submit('code','#run-code','#output',e.implementation.solution,'implementation',1,'guided');
  await page.locator('.mode-toggle [data-mode=advanced]').click();
  await page.locator('.mode-toggle [data-mode=advanced][aria-pressed=true]').waitFor();
  const advanced=(source,score=0,feedback)=>submit('code','#run-code','#output',source,'advanced',score,'none',feedback);
  await advanced(e.advanced.starter);
  await advanced('def validate(rows):\n    pass\nvalidate([1, 2])\nprint("valid")');
  await advanced('print("valid")');
  await advanced('def validate(:',0,/SyntaxError/);
  await advanced('raise ValueError("invalid example")',0,/ValueError: invalid example/);
  await advanced('while True:\n    pass',0,/stopped after 20 seconds/i);
  await advanced(e.advanced.solution,1);
  await page.locator('#debug-note').fill('The last reading must be checked before applying the limit.');
  await submit('debug-code','#run-debug','#debug-output',e.debug.code+'\n# isinstance(value, bool)','debug',0,'none');
  await submit('debug-code','#run-debug','#debug-output',fix,'debug',1,'none');

  await page.goto(origin+'/#review');
  const open=async()=>{
    const card=page.locator('.review-card').filter({has:page.locator('#review-'+id)});
    await card.locator('.retrieval-practice summary').click();
    assert((await card.innerText()).includes(e.review.transfer.goal));
  };
  const check=(source,score,help='none')=>submit('retrieval-'+id,'[data-review-run="'+id+'"]','#review-output-'+id,source,'retrieval',score,help);
  await open();
  await page.locator('#review-'+id).fill('This explanation must remain separate from my source.');
  await check(e.advanced.solution,0);
  await check(transfer.replace('x >= threshold','x > threshold'),0);
  await check(transfer,1);
  const count=(await events()).length;
  await page.reload();
  await open();
  assert.equal((await events()).length,count);
  assert.equal(await page.locator('#retrieval-'+id).inputValue(),transfer);
  assert.equal(await page.locator('#review-'+id).inputValue(),'This explanation must remain separate from my source.');
  await check(fix,0);
  await page.locator('.review-reference[data-lesson="'+id+'"] summary').click();
  await page.waitForFunction(async id=>{
    const r=await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}});
    return (await r.json()).evidence.some(x=>x.lesson===id&&x.kind==='hint');
  },id);
  await page.reload();
  await open();
  await check(transfer,1,'hint');
  return {lesson:id,checkedEvents:(await events()).length};
}
