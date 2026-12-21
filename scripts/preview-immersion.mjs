// Keep learner review separate even when following links back to full lessons.
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const folder=mkdtempSync(join(tmpdir(),'learning-immersion-review-'));
process.env.LEARNING_DATA_DIR=folder;
process.env.PORT='4938';
process.on('exit',()=>{try{rmSync(folder,{recursive:true,force:true})}catch{console.warn('Temporary review folder still open:',folder)}});
console.log('Disposable review session. Changes in full lessons are temporary.');
console.log('After startup open http://127.0.0.1:4938/immersion#atlas');
await import('../server.mjs');
