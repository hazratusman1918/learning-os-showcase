import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {emptyState,validateState,addEvidence,mastery} from '../public/engine.mjs';
import {initializeActivity,recordActivity,finishActivity,activityIndex,dayKey,validateActivity,isCoding} from '../public/activity.mjs';
import {openStore,SCHEMA_VERSION} from '../storage.mjs';
const fixture=()=>{const s=emptyState();initializeActivity(s,Date.parse('2026-10-19T12:00:00Z'));return s;};
test('historical migration recovers only attested code checks and retrieval; no invented runs or completions',()=>{
 const s=emptyState();s.completed=['objects'];s.drafts.objects='unrecorded code';
 addEvidence(s,'objects','code',1,0,1000);addEvidence(s,'objects','review',.5,0,2000);addEvidence(s,'objects','hint',0,1,3000);addEvidence(s,'objects','practice',1,0,4000);
 const evidence=structuredClone(s.evidence),reviews=structuredClone(s.reviews);assert(initializeActivity(s,5000));assert.equal(s.activity.events.length,2);assert.equal(initializeActivity(s,6000),false);assert.equal(s.activity.startedAt,5000);assert.deepEqual(s.evidence,evidence);assert.deepEqual(s.reviews,reviews);assert(s.activity.events.every(e=>e.source==='evidence-history'));
 const before=mastery({...s,activity:undefined},'objects',7000);assert.deepEqual(mastery(s,'objects',7000),before);
});
test('attempt IDs are idempotent and terminal outcomes cannot be overwritten by late retries',()=>{
 const s=fixture(),event={id:'test-run',category:'coding',type:'code-run',ref:'objects',at:1000,outcome:'submitted'};
 recordActivity(s,event);recordActivity(s,event);assert.equal(s.activity.events.length,1);finishActivity(s,event.id,'failed');finishActivity(s,event.id,'passed');assert.equal(s.activity.events[0].outcome,'failed');assert.equal(s.activity.events[0].at,1000);assert.equal(s.activity.events[0].id,event.id);
 assert.deepEqual(s.evidence,[]);assert.deepEqual(s.reviews,{});assert.deepEqual(s.completed,[]);
 const bad=structuredClone(s.activity);bad.events.push(bad.events[0]);assert.throws(()=>validateActivity(bad),/Invalid activity/);
});
test('retrieval execution and its evidence share one activity; hints and interpretations are not counted',()=>{
 const s=fixture(),id=recordActivity(s,{category:'retrieval',type:'code-check',ref:'objects',outcome:'submitted'});finishActivity(s,id,'passed');
 addEvidence(s,'objects','review',1,0,Date.now(),{activityId:id});addEvidence(s,'objects','hint',0,1);addEvidence(s,'objects','practice',1,0,Date.now(),{taskId:'objects:experiment'});
 assert.equal(s.activity.events.length,1);assert(isCoding(s.activity.events[0]));addEvidence(s,'objects','quiz',.5);assert.equal(s.activity.events.length,2);
 const idx=activityIndex(s.activity);assert.equal(idx.totals.coding,1);assert.equal(idx.totals.retrieval,1);assert.equal(idx.totals.challenges,1);
});
test('local-day grouping handles midnight, DST repeated hours and streak grace without double counting',()=>{
 const s=fixture();for(const [i,at] of ['2026-10-18T18:59:59Z','2026-10-18T19:00:00Z','2026-10-19T19:00:00Z'].entries())recordActivity(s,{id:'boundary-'+i,category:'experiments',type:'model-reveal',ref:'sm-linear-investigation',at:Date.parse(at)});
 const idx=activityIndex(s.activity,'Asia/Karachi',Date.parse('2026-10-20T07:00:00Z'));assert.equal(idx.days.size,3);assert.equal(idx.streak,3);assert.equal(idx.activeDays,3);assert.equal([...idx.days.values()].flat().length,3);
 assert.equal(dayKey(Date.parse('2026-11-01T05:30:00Z'),'America/New_York'),'2026-11-01');assert.equal(dayKey(Date.parse('2026-11-01T06:30:00Z'),'America/New_York'),'2026-11-01');
 assert.equal(activityIndex(s.activity,'Asia/Karachi',Date.parse('2026-10-21T07:00:00Z')).streak,3);assert.equal(activityIndex(s.activity,'Asia/Karachi',Date.parse('2026-10-22T07:00:00Z')).streak,0);
});
test('empty history and filter counts are derived only from recorded events',()=>{
 const s=fixture();const empty=activityIndex(s.activity,'UTC');assert.equal(empty.activeDays,0);assert.equal(empty.streak,0);assert.equal(empty.days.size,0);
 for(const category of ['coding','retrieval','experiments','projects','challenges'])recordActivity(s,{category,type:'test-action',ref:'objects'});
 const idx=activityIndex(s.activity,'UTC');assert.deepEqual(Object.values(idx.totals),[1,1,1,1,1]);assert.equal([...idx.days.values()].flat().length,5);
});
test('existing SQLite aggregate, revision checks, backup validation and snapshots retain activity without a SQL migration',()=>{
 const dir=mkdtempSync(join(tmpdir(),'activity-storage-')),path=join(dir,'learning.sqlite');let store;
 try {store=openStore(path);const s=store.read();initializeActivity(s);recordActivity(s,{id:'saved-once',category:'projects',type:'project-milestone',ref:'sensor-lab'});store.write(s,false,0);const revision=store.revision();store.write(s,false,revision);assert.equal(store.read().activity.events.length,1);assert.throws(()=>store.write(s,false,revision),/Another session/);store.snapshot(store.revision());assert.equal(store.db.prepare('PRAGMA user_version').get().user_version,SCHEMA_VERSION);store.close();store=openStore(path);assert.deepEqual(store.read().activity,s.activity);assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))).activity,s.activity);
 }finally{store?.close();rmSync(dir,{recursive:true,force:true});}
});

test('dated capstone runs and commitments recover once; malformed or undated entries are skipped',()=>{
 const s=emptyState();s.drafts['sm-supervised-capstone-capstone']=JSON.stringify({cases:{equipment:{runs:[null,{id:'valid-run',ok:true,at:'2026-10-18T15:00:00Z',code:'private source'},{id:'undated',ok:true},{id:'invalid',ok:false,at:'2026-10-18T15:00:00Z'}],commit:{at:'2026-10-18T16:00:00Z'}},energy:{runs:[]}}});
 initializeActivity(s);assert.equal(s.activity.events.length,2);assert(s.activity.events.every(e=>e.source==='workspace-history'));assert(!JSON.stringify(s.activity).includes('private source'));initializeActivity(s);assert.equal(s.activity.events.length,2);validateState(s);
});
test('legacy empty state renders safely and cached daily indexes refresh on append and timezone changes',async()=>{
 const {activityHTML}=await import('../public/activity-ui.mjs');const s=emptyState();assert.match(activityHTML({state:s,lessons:[]}),/not started yet/);assert.equal(activityIndex(undefined,'UTC').activeDays,0);
 initializeActivity(s);const now=Date.parse('2026-10-19T19:30:00Z');const before=activityIndex(s.activity,'UTC',now);assert.strictEqual(activityIndex(s.activity,'UTC',now),before);
 recordActivity(s,{id:'cached-run',category:'coding',type:'code-run',ref:'objects',at:now,outcome:'submitted'});const after=activityIndex(s.activity,'UTC',now);assert.notStrictEqual(after,before);assert.equal(after.days.get('2026-10-19').length,1);finishActivity(s,'cached-run','completed');assert.equal(after.days.get('2026-10-19')[0].outcome,'completed');assert.equal(activityIndex(s.activity,'Asia/Karachi',now).days.get('2026-10-20').length,1);
});
test('full analytics history preserves records and does not prevent evidence or learning actions',()=>{
 const s=fixture();s.activity.events=Array.from({length:100000},(_,i)=>({id:'capacity-'+i,category:'coding',type:'code-run',ref:'objects',at:1000,outcome:'completed',source:'recorded'}));
 assert.equal(recordActivity(s,{category:'projects',type:'project-milestone',ref:'sensor-lab'}),null);addEvidence(s,'objects','quiz',1);assert.equal(s.evidence.length,1);assert.equal(s.activity.events.length,100000);assert(Number.isFinite(s.activity.capacityReachedAt));validateActivity(s.activity);
});

test('trailing-year calendar includes leap day without skipping the previous March first',()=>{
 const idx=activityIndex(undefined,'UTC',Date.parse('2024-02-29T12:00:00Z'));assert.equal(idx.start,'2023-03-01');assert.equal(idx.today,'2024-02-29');
});
test('snapshot restore retains saved event identity and retry remains idempotent',()=>{
 const dir=mkdtempSync(join(tmpdir(),'activity-restore-'));let store;
 try {store=openStore(join(dir,'learning.sqlite'));const s=store.read();initializeActivity(s);const event={id:'restore-once',category:'coding',type:'code-run',ref:'objects',outcome:'submitted'};recordActivity(s,event);store.write(s);const snapshot=store.snapshot(store.revision());finishActivity(s,event.id,'completed');store.write(s);const restored=store.restore(snapshot,store.revision());recordActivity(restored,event);assert.equal(restored.activity.events.length,1);assert.equal(restored.activity.events[0].outcome,'submitted');store.write(restored);assert.equal(store.read().activity.events.length,1);
 } finally {store?.close();rmSync(dir,{recursive:true,force:true});}
});
