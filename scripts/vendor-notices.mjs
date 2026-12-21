// Run only while assembling/updating a distribution, never on application startup.
import {writeFile,mkdir,readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const dest=new URL('../public/vendor/pyodide/licenses/',import.meta.url);await mkdir(dest,{recursive:true});
for(const [name,url] of [
 ['PYODIDE-LICENSE.txt','https://cdn.jsdelivr.net/gh/pyodide/pyodide@0.27.7/LICENSE'],
 ['PYTHON-LICENSE.txt','https://cdn.jsdelivr.net/gh/python/cpython@v3.12.7/LICENSE'],
 ['NUMPY-LICENSE.txt','https://cdn.jsdelivr.net/gh/numpy/numpy@v2.0.2/LICENSE.txt']
]){const r=await fetch(url);if(!r.ok){console.error('License download failed',url,r.status);process.exitCode=1;continue;}await writeFile(new URL(name,dest),await r.text());console.log('Saved',name);}
