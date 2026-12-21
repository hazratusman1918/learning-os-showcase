import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {openStore,SNAPSHOT_LIMIT} from '../storage.mjs';
import {emptyState,addEvidence,validateState} from '../public/engine.mjs';
import {createPersistence} from '../public/persistence.mjs';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'learning-persistence-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));return join(dir,'state.sqlite');}
test('old schema migrates atomically without rewriting historical learner state',t=>{
 const path=fixture(t),db=new DatabaseSync(path),state=emptyState();state.notes.objects='Preserve this';state.evidence.push({lesson:'objects',kind:'code',score:1,hints:0,at:123});
 const json=JSON.stringify(state);db.exec('CREATE TABLE state(id INTEGER PRIMARY KEY,json TEXT NOT NULL); CREATE TABLE snapshots(id INTEGER PRIMARY KEY,created TEXT NOT NULL,json TEXT NOT NULL); PRAGMA user_version=1;');db.prepare('INSERT INTO state VALUES(1,?)').run(json);db.close();
 const store=openStore(path);try{assert.deepEqual(store.read(),state);assert.equal(store.revision(),0);assert.equal(store.db.prepare('SELECT json FROM state').get().json,json);assert.equal(store.recovery().snapshots[0].reason,'before-migration-1-to-2');assert.equal(store.db.prepare('PRAGMA user_version').get().user_version,2);}finally{store.close();}
});
test('two stores reject stale saves and destructive operations without losing newer data',t=>{
 const path=fixture(t),a=openStore(path),b=openStore(path);try{const first=a.read(),stale=b.read();first.notes.objects='new';a.write(first,false,0);
 for(const action of [()=>b.write(stale,false,0),()=>b.write(stale,'before-reset',0),()=>b.snapshot(0)])assert.throws(action,{code:'REVISION_CONFLICT'});
 assert.equal(b.read().notes.objects,'new');assert.equal(b.revision(),1);assert.equal(b.recovery().snapshots.length,0);}finally{a.close();b.close();}
});
test('corrupt active JSON can be diagnosed and restored; raw failure is preserved',t=>{
 const store=openStore(fixture(t));try{const state=store.read();state.notes.objects='recovered note';store.write(state);const id=store.snapshot(store.revision());store.db.prepare('UPDATE state SET json=?').run('{broken');
 assert.throws(()=>store.read(),{code:'STATE_INVALID'});assert.equal(store.recovery().stateValid,false);assert.throws(()=>store.write(emptyState(),false,store.revision()),{code:'STATE_INVALID'});
 store.restore(id,store.revision());assert.equal(store.read().notes.objects,'recovered note');assert.equal(store.recovery().snapshots[0].valid,false);assert.equal(store.db.prepare('SELECT json FROM snapshots ORDER BY id DESC LIMIT 1').get().json,'{broken');
 }finally{store.close();}
});
test('snapshot retention is bounded; invalid restore does not mutate history or revision',t=>{
 const store=openStore(fixture(t));try{for(let i=0;i<30;i++)store.snapshot(store.revision());assert.equal(store.recovery().snapshots.length,SNAPSHOT_LIMIT);
 const id=store.recovery().snapshots[0].id;store.db.prepare('UPDATE snapshots SET json=? WHERE id=?').run('{}',id);const before=store.recovery();assert.throws(()=>store.restore(id,store.revision()));assert.deepEqual(store.recovery(),before);
 const oldest=before.snapshots.at(-1).id;store.restore(oldest,store.revision());assert.equal(store.recovery().snapshots.length,SNAPSHOT_LIMIT);assert.equal(store.revision(),1);
 }finally{store.close();}
});
test('migration failure rolls back schema and state',t=>{
 const path=fixture(t),db=new DatabaseSync(path),json=JSON.stringify(emptyState());db.exec("CREATE TABLE state(id INTEGER PRIMARY KEY,json TEXT); CREATE TABLE snapshots(id INTEGER PRIMARY KEY,created TEXT,json TEXT); PRAGMA user_version=1; CREATE TRIGGER deny_snapshot BEFORE INSERT ON snapshots BEGIN SELECT RAISE(ABORT, 'test failure'); END;");db.prepare('INSERT INTO state VALUES(1,?)').run(json);db.close();assert.throws(()=>openStore(path),/test failure/);
 const check=new DatabaseSync(path);try{assert.equal(check.prepare('PRAGMA user_version').get().user_version,1);assert.equal(check.prepare('SELECT json FROM state').get().json,json);assert(!check.prepare('PRAGMA table_info(state)').all().some(c=>c.name==='revision'));}finally{check.close();}
});
test('evidence metadata is additive and explicitly distinguishes self review and assistance',()=>{
 const s=emptyState();addEvidence(s,'objects','code',1,0,100,{contentVersion:3,taskId:'objects:implementation',assistance:'ai-solution'});addEvidence(s,'objects','explanation',.5,0,101,{contentVersion:3});
 assert.equal(s.evidence[0].assistance,'ai-solution');assert.equal(s.evidence[0].contentVersion,3);assert.equal(s.evidence[1].assessment,'self-review');assert.notEqual(s.evidence[0].eventId,s.evidence[1].eventId);assert.deepEqual(validateState(s),s);s.evidence.push({...s.evidence[0]});assert.throws(()=>validateState(s),/Duplicate/);
});
test('reading recovery cannot arm stale tab; conflict pauses all later writes',async t=>{
 const oldFetch=globalThis.fetch;t.after(()=>{globalThis.fetch=oldFetch;});const calls=[];let conflicts=0;
 globalThis.fetch=async (url,options)=>{calls.push(options);if(url.endsWith('/recovery'))return new Response(JSON.stringify({revision:7}),{headers:{ETag:'"7"'}});if(options.method==='GET')return new Response('{}',{headers:{ETag:'"2"'}});return new Response(JSON.stringify({code:'REVISION_CONFLICT',error:'newer state'}),{status:409});};
 const p=createPersistence({token:'test',onConflict:()=>conflicts++});await p.api('state');await p.api('recovery');assert.equal(p.revision,2);await assert.rejects(p.api('state','PUT',{}),{status:409});assert.equal(calls.at(-1).headers['If-Match'],'"2"');const count=calls.length;await assert.rejects(p.api('reset','POST',{}),{status:409});assert.equal(calls.length,count);assert.equal(conflicts,1);
});
