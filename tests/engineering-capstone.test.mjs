import test from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../storage.mjs';
import {mkdtemp,readFile} from 'node:fs/promises';
import {codingReviewTask, validateExperience} from '../public/lesson-content.mjs';
import {createContentLoader} from '../public/content-loader.mjs';
import {competencyStatus, contractForExperience, defaultCompetencies} from '../public/competencies.mjs';
import {DAY, addEvidence, emptyState, validateState} from '../public/engine.mjs';
import {helpLevel} from '../public/lesson-learning.mjs';

const id='py-python-engineering-capstone';
const read=async name=>JSON.parse(await readFile(new URL('../content/'+name+'.json',import.meta.url),'utf8'));
const e=await read('experiences/'+id), catalogue=await read('catalogue');
const compact=catalogue.find(l=>l.id===id);
const contract=contractForExperience(e);
const task=l=>codingReviewTask(l.id,l.version,l.review,l.experience.advanced,l.experience.input);

test('pilot v2 uses distinct reasoning and transfer in both compact and loaded views',async()=>{
  assert.equal(e.contentVersion,2);
  assert.equal(e.schemaVersion,2);
  assert.equal(e.progression,'discover-build');
  assert.deepEqual(contract.competencies,defaultCompetencies(id));
  assert.deepEqual(compact.contract,contract);
  assert.equal(compact.version,2);
  assert.notEqual(e.checkpoint.prompt,e.prediction.prompt);
  assert.equal(e.review.kind,'explain');
  assert.match(e.review.transfer.goal,/count_at_least/);
  assert.notEqual(e.review.transfer.tests,e.advanced.tests);
  const lesson=structuredClone(compact);
  const loader=createContentLoader([lesson],async()=>({ok:true,json:async()=>e}));
  assert.deepEqual(task(lesson),e.review.transfer);
  await loader.load(id);
  assert.deepEqual(task(lesson),e.review.transfer);
  for(const l of catalogue.filter(l=>l.id!==id&&!l.experience.studio&&!l.experience.investigation)){
    const expected=(l.module==='python'||l.module.startsWith('python-foundations-'))?l.review.transfer:
      l.review.kind==='code'?l.review:l.experience.advanced;
    assert.ok(expected,l.id);
    assert.equal(task(l),expected,l.id);
  }
});

test('damaged transfer cannot silently fall back to advanced or prose review',()=>{
  for(const value of [undefined,null,{}, {goal:'goal'}, {tests:'assert True'},
    {goal:' ',tests:'assert True'}, {goal:'goal',tests:' '}, {goal:'goal',tests:5}]){
    const review={...e.review,transfer:value};
    if(value===undefined) delete review.transfer;
    assert.throws(()=>validateExperience({...e,review}),/transfer/i);
    assert.throws(()=>task({...compact,review}),/transfer/i);
  }
  assert.throws(()=>task({...compact,review:{...e.review,kind:'code'}}),/transfer/i);
});

const T=10*DAY;
const evaluate=(s,time=T+2*DAY)=>competencyStatus(s,id,time,contract);
function base(version=2,lesson=id){
  const s=emptyState();
  for(const [kind,suffix] of [['prediction','prediction'],['quiz','quiz'],['code','advanced'],['explanation','explanation'],['debug','debug']]){
    addEvidence(s,lesson,kind,kind==='explanation' ? 0.5 : 1,0,kind==='debug'?T:T-100,
      {taskId:lesson+':'+suffix,contentVersion:version});
  }
  return s;
}
function review(s,at,metadata={}){
  addEvidence(s,id,'review',1,0,at,{taskId:id+':retrieval',contentVersion:2,...metadata});
  return s;
}

test('v1 remains historical with both drafts, schedule, notes, recent help and unrelated evidence intact',()=>{
  const s=review(base(1),T+DAY,{contentVersion:1});
  const other=catalogue.find(l=>l.id==='py-convert-input');
  s.evidence.push(...base(other.version,other.id).evidence);
  s.completed.push(id);
  s.notes[id]='Synthetic note';
  s.drafts[id+'-review']='My old explanation';
  s.drafts[id+'-retrieval']='def validate(rows): pass';
  s.drafts[id+'-prediction-result']='old prediction';
  s.explanations[id]='Synthetic reflection';
  s.lessonUI[id]={mode:'advanced',step:0,activities:[],revealed:['checkpoint']};
  addEvidence(s,id,'hint',0,1,T+DAY,{contentVersion:1});
  const saved=JSON.stringify(s), restored=validateState(JSON.parse(saved));
  assert.equal(competencyStatus(restored,id,T+DAY,{...contract,contentVersion:1}).status,'retained');
  assert.equal(evaluate(restored).status,'learning');
  assert.equal(evaluate(restored).historicalCount,7);
  assert.equal(competencyStatus(restored,other.id,T+DAY,other.contract).status,'demonstrated');
  assert.equal(helpLevel(restored,id,T+2*DAY-1),1);
  assert.equal(helpLevel(restored,id,T+2*DAY),0);
  assert.deepEqual(restored,JSON.parse(saved));
  restored.evidence.push(...base().evidence);
  assert.equal(evaluate(restored).status,'demonstrated');
  assert.equal(evaluate(review(restored,T+2*DAY)).status,'retained');
  assert.deepEqual(restored.evidence.slice(0,s.evidence.length),s.evidence);
});

test('each current prerequisite matters and guided or assisted code cannot demonstrate',()=>{
  for(const event of base().evidence){
    const s=base();
    s.evidence=s.evidence.filter(x=>x.kind!==event.kind);
    assert.equal(evaluate(s).demonstrated,false,event.kind);
  }
  for(const changes of [{taskId:id+':implementation',assistance:'guided'}, {assistance:'hint'},
    {assistance:'solution'},{assistance:'ai-solution'},{hints:1},{score:0},{contentVersion:1},
    {assessment:'self-review'},{taskId:id+':retrieval'},{at:T+2*DAY+1}]){
    const s=base();
    Object.assign(s.evidence.find(x=>x.kind==='code'),changes);
    assert.equal(evaluate(s).demonstrated,false);
  }
});

test('retention requires a fresh independent transfer 24 hours after the latest first qualifying base event',()=>{
  assert.equal(evaluate(base()).demonstratedAt,T);
  for(const at of [T-1,T,T+DAY-1,T+2*DAY+1]){
    assert.equal(evaluate(review(base(),at)).status,'demonstrated');
  }
  for(const metadata of [{assistance:'hint'},{assistance:'solution'},{assessment:'self-review'},
    {taskId:id+':advanced'},{contentVersion:1}]){
    assert.equal(evaluate(review(base(),T+DAY,metadata)).retained,false);
  }
  for(const at of [T+DAY,T+DAY+1]){
    const s=review(base(),at);
    addEvidence(s,id,'review',0,0,at+1,{taskId:id+':retrieval',contentVersion:2});
    assert.equal(evaluate(validateState(s)).status,'retained');
  }
});

test('a disposable SQLite restart preserves legacy and revised events without migration',async()=>{
  const path=join(await mkdtemp(join(tmpdir(),'capstone-')),'synthetic.sqlite');
  const old=review(base(1),T+DAY,{contentVersion:1});
  old.drafts[id+'-retrieval']='def validate(rows): pass';
  old.drafts[id+'-review']='Legacy prose';
  let store=openStore(path);
  try {store.write(old);} finally {store.close();}
  store=openStore(path);
  try {
    const {state,revision}=store.readVersioned();
    assert.deepEqual(state,old);
    assert.equal(evaluate(state).status,'learning');
    const fresh=base();
    for(const ev of fresh.evidence)ev.at+=DAY;
    state.evidence.push(...fresh.evidence);
    assert.equal(evaluate(state).status,'demonstrated');
    store.write(review(state,T+2*DAY),false,revision);
  } finally {store.close();}
  store=openStore(path);
  try {
    const result=store.read();
    assert.equal(evaluate(result).status,'retained');
    assert.deepEqual(result.evidence.slice(0,old.evidence.length),old.evidence);
    assert.deepEqual(result.drafts,old.drafts);
    assert.deepEqual(result.reviews,old.reviews);
  } finally {store.close();}
});
