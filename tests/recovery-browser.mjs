import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.TEST_PROJECT_ROOT||fileURLToPath(new URL('../',import.meta.url));
const origin='http://127.0.0.1:4510',data=await mkdtemp(join(tmpdir(),'learning-recovery-browser-'));
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4510',LEARNING_DATA_DIR:data},stdio:'pipe'});
let browser;const errors=[];server.stderr.on('data',d=>process.stderr.write(d));
try{
 for(let i=0;i<80;i++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const a=await context.newPage(),b=await context.newPage();for(const p of [a,b])p.on('pageerror',e=>errors.push(e.message));
 await a.goto(origin+'/#settings');await a.locator('#recovery-create').waitFor();await b.goto(origin+'/#settings');await b.locator('#recovery-create').waitFor();
 const token=await a.locator('meta[name=learning-token]').getAttribute('content');const headers={'X-Learning-Token':token,'Content-Type':'application/json'};
 const get=()=>fetch(origin+'/api/state',{headers});
 const initial=await get(),state=await initial.json(),etag=initial.headers.get('etag');state.notes.objects='Newer saved note';
 assert.equal((await fetch(origin+'/api/state',{method:'PUT',headers,body:JSON.stringify(state)})).status,428);
 assert.equal((await fetch(origin+'/api/state',{method:'PUT',headers:{...headers,'If-Match':etag},body:JSON.stringify(state)})).status,200);
 for(const [path,body] of [['state',state],['reset',{confirm:'RESET'}],['import',{format:'usman-learning-os',version:1,state}],['restore',{confirm:'RESTORE',snapshotId:1}]])assert.equal((await fetch(origin+'/api/'+path,{method:path==='state'?'PUT':'POST',headers:{...headers,'If-Match':etag},body:JSON.stringify(body)})).status,409);
 // Refreshing recovery metadata must not bypass the stale tab's base revision.
 await b.locator('#recovery-refresh').click();await b.locator('#recovery-create').click();await b.locator('#save-conflict').waitFor();
 const download=b.waitForEvent('download');await b.locator('#export-unsaved').click();const file=join(data,'unsaved.json');await(await download).saveAs(file);assert.equal(JSON.parse(await readFile(file,'utf8')).state.notes.objects,undefined);assert.equal((await(await get()).json()).notes.objects,'Newer saved note');
 console.log('PASS stale HTTP writes, stale browser pause, independent unsaved export');
 await a.reload();await a.locator('#recovery-create').click();await a.locator('[data-restore]').first().waitFor();
 const beforeInvalid=await get();assert.equal((await fetch(origin+'/api/import/validate',{method:'POST',headers,body:'{}'})).status,400);assert.equal((await get()).headers.get('etag'),beforeInvalid.headers.get('etag'));
 const db=new DatabaseSync(join(data,'learning.sqlite'));db.prepare('UPDATE state SET json=?').run('{corrupted active state');db.close();
 assert.equal((await get()).status,503);await a.reload();await a.getByRole('heading',{name:'Learning data needs recovery'}).waitFor();await a.locator('[data-restore]').first().waitFor();assert(await a.locator('#recovery-create').isDisabled());
 await a.locator('.brand').click();assert(await a.getByRole('heading',{name:'Learning data needs recovery'}).isVisible());
 a.once('dialog',d=>d.accept());await a.locator('[data-restore]').first().click();await a.locator('#recovery-create:not([disabled])').waitFor();assert.equal((await(await get()).json()).notes.objects,'Newer saved note');
 console.log('PASS corruption recovery screen, valid snapshot restoration, invalid import is non-mutating');
 if(process.env.TEST_SCREENSHOT_DIR){await mkdir(process.env.TEST_SCREENSHOT_DIR,{recursive:true});await a.screenshot({path:resolve(process.env.TEST_SCREENSHOT_DIR,'recovery-desktop.png'),fullPage:true});await a.setViewportSize({width:390,height:844});await a.screenshot({path:resolve(process.env.TEST_SCREENSHOT_DIR,'recovery-mobile.png'),fullPage:true});}
 assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log('PASS responsive recovery layout and no browser exceptions');
}finally{await browser?.close();server.kill();await new Promise(r=>server.exitCode!==null?r():server.once('exit',r));await rm(data,{recursive:true,force:true});}
