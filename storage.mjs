import {measure} from './public/performance.mjs';
import {DatabaseSync} from 'node:sqlite';
import {emptyState,validateState} from './public/engine.mjs';

export const SCHEMA_VERSION=2;
export const SNAPSHOT_LIMIT=20;
export class ConflictError extends Error {
  constructor(revision){super('Another session changed your learning data. Export your unsaved work before reloading.');this.code='REVISION_CONFLICT';this.status=409;this.revision=revision;}
}
export class StateValidationError extends Error {
  constructor(cause){super('The active learning state could not be validated. Open recovery to restore a recovery point or import a valid backup.',{cause});this.code='STATE_INVALID';this.status=503;}
}
const parse=json=>measure('state-validation',()=>validateState(JSON.parse(json)));
const summary=state=>({notes:Object.keys(state.notes).length,evidence:state.evidence.length,completed:state.completed.length});

export function openStore(path){
  const db=new DatabaseSync(path);
  try {
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;');
    const version=db.prepare('PRAGMA user_version').get().user_version;
    if(version>SCHEMA_VERSION)throw Error('Database is newer than this application; use a compatible version.');
    if(version===0){
      db.exec(`BEGIN IMMEDIATE;
        CREATE TABLE state (id INTEGER PRIMARY KEY CHECK(id=1), json TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE snapshots (id INTEGER PRIMARY KEY, created TEXT NOT NULL, json TEXT NOT NULL, reason TEXT NOT NULL DEFAULT 'legacy', schema_version INTEGER NOT NULL DEFAULT 1);
        PRAGMA user_version=2;`);
      db.prepare('INSERT INTO state(id,json,revision) VALUES(1,?,0)').run(JSON.stringify(emptyState()));
      db.exec('COMMIT;');
    }else if(version===1){
      // Preserve the raw aggregate, including invalid JSON, before altering schema.
      db.exec('BEGIN IMMEDIATE;');
      db.exec("ALTER TABLE state ADD COLUMN revision INTEGER NOT NULL DEFAULT 0; ALTER TABLE snapshots ADD COLUMN reason TEXT NOT NULL DEFAULT 'legacy'; ALTER TABLE snapshots ADD COLUMN schema_version INTEGER NOT NULL DEFAULT 1;");
      db.prepare("INSERT INTO snapshots(created,json,reason,schema_version) SELECT ?,json,'before-migration-1-to-2',1 FROM state WHERE id=1").run(new Date().toISOString());
      db.exec(`DELETE FROM snapshots WHERE id NOT IN (SELECT id FROM snapshots ORDER BY id DESC LIMIT ${SNAPSHOT_LIMIT}); PRAGMA user_version=2; COMMIT;`);
    }
  }catch(error){try{db.exec('ROLLBACK');}catch{}db.close();throw error;}

  const row=()=>db.prepare('SELECT json,revision FROM state WHERE id=1').get();
  const revision=()=>{const r=row();if(!r)throw Error('Learning state row is missing. Recover from an external backup.');return r.revision;};
  const read=()=>{try{return parse(row()?.json);}catch(error){throw new StateValidationError(error);}};
  const check=expected=>{const current=revision();if(!Number.isSafeInteger(expected)||expected<0||expected!==current)throw new ConflictError(current);};
  const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}};
  const capture=reason=>{
    const result=db.prepare('INSERT INTO snapshots(created,json,reason,schema_version) SELECT ?,json,?,? FROM state WHERE id=1').run(new Date().toISOString(),reason,SCHEMA_VERSION);
    db.exec(`DELETE FROM snapshots WHERE id NOT IN (SELECT id FROM snapshots ORDER BY id DESC LIMIT ${SNAPSHOT_LIMIT})`);
    return Number(result.lastInsertRowid);
  };
  const replace=valid=>{db.prepare('UPDATE state SET json=?, revision=revision+1 WHERE id=1').run(JSON.stringify(valid));return valid;};
  return {
    db,read,revision,
    readVersioned(){const current=row();try{return {state:parse(current?.json),revision:current.revision};}catch(error){throw new StateValidationError(error);}},
    // Trusted in-process legacy callers remain supported. HTTP always requires If-Match.
    write(state,snapshot=false,expectedRevision=revision()){
      const valid=measure('state-validation',()=>validateState(state));
      return measure('state-save',()=>transaction(()=>{check(expectedRevision);if(snapshot)capture(typeof snapshot==='string'?snapshot:'before-replacement');else read();return replace(valid);}));
    },
    snapshot(expectedRevision){return transaction(()=>{check(expectedRevision);read();return capture('manual');});},
    restore(id,expectedRevision){
      if(!Number.isSafeInteger(id)||id<1)throw Error('Invalid recovery point');
      return transaction(()=>{
        check(expectedRevision);
        const selected=db.prepare('SELECT json FROM snapshots WHERE id=?').get(id);
        if(!selected)throw Error('Recovery point no longer exists. Refresh the recovery list.');
        const valid=parse(selected.json); // Validate before changing or pruning anything.
        capture('before-restore');
        return replace(valid);
      });
    },
    recovery(){
      let stateValid=true,counts=null;
      try{counts=summary(read());}catch{stateValid=false;}
      const snapshots=db.prepare('SELECT id,created,json,reason,schema_version FROM snapshots ORDER BY id DESC').all().map(({json,...metadata})=>{
        try{return {...metadata,valid:true,...summary(parse(json))};}catch{return {...metadata,valid:false};}
      });
      return {revision:revision(),stateValid,counts,retention:SNAPSHOT_LIMIT,snapshots};
    },
    close:()=>db.close()
  };
}
