import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),out=resolve(root,'public/vendor/editor');await mkdir(out,{recursive:true});
await build({entryPoints:[resolve(root,'public/editor-engine.mjs')],outfile:resolve(out,'editor.mjs'),bundle:true,format:'esm',target:['chrome110','edge110'],minify:true,legalComments:'eof'});
const lock=JSON.parse(await readFile(resolve(root,'package-lock.json'),'utf8')),licenses=[];
for(const [path,pkg] of Object.entries(lock.packages)){if(!path||/esbuild/.test(path))continue;const text=await readFile(resolve(root,path,'LICENSE'),'utf8').catch(()=>readFile(resolve(root,path,'LICENSE.txt'),'utf8'));licenses.push(`${path.replace('node_modules/','')} ${pkg.version}\n${text}`);}
await writeFile(resolve(out,'LICENSES.txt'),licenses.join('\n\n'));
const manifest={};for(const name of ['editor.mjs','LICENSES.txt']){const data=await readFile(resolve(out,name));manifest[name]={bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};}await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(manifest);
