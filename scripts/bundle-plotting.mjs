import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const base=new URL('../public/vendor/pyodide/',import.meta.url),lock=JSON.parse(readFileSync(new URL('pyodide-lock.json',base))),names=new Set();
function visit(n){if(names.has(n))return;names.add(n);for(const d of lock.packages[n].depends)visit(d);}visit('matplotlib');visit('sqlite3');
let added=0;const records=[];
for(const n of names){const p=lock.packages[n],file=new URL(p.file_name,base);if(!existsSync(file)){const response=await fetch('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+p.file_name);if(!response.ok)throw Error(n+': '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(createHash('sha256').update(bytes).digest('hex')!==p.sha256)throw Error('Integrity mismatch '+n);writeFileSync(file,bytes);added+=bytes.length;}records.push({name:n,version:p.version,file:p.file_name,bytes:readFileSync(file).length,sha256:p.sha256});}
writeFileSync(new URL('../docs/PLOTTING-BUNDLE.json',import.meta.url),JSON.stringify({source:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/',records,addedBytes:added},null,2));console.log('Verified plotting/SQLite dependencies; added bytes:',added);
