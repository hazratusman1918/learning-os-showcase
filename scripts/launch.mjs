import {spawn} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),port=Number(process.env.PORT||4310);
if(!Number.isInteger(port)||port<1024||port>65534)throw Error('PORT must be between 1024 and 65534.');
const origin=`http://127.0.0.1:${port}`;
async function health(){try{const r=await fetch(origin+'/health',{signal:AbortSignal.timeout(1000)});if(r.status!==200)return {unrecognized:true};return await r.json();}catch{return null;}}
function openBrowser(){if(process.argv.includes('--no-browser'))return;const child=spawn('cmd.exe',['/d','/c','start','',origin],{windowsHide:true,stdio:'ignore'});child.unref();}
function matches(info){return info?.application==='usman-learning-os'&&info.root?.toLowerCase()===root.toLowerCase();}
const current=await health();
if(current){
 if(!matches(current)){console.error(`Another or older server is already using ${origin}. Close its server window (Ctrl+C), then open this launcher again. No files or learning data were changed.`);process.exitCode=1;}
 else {console.log(`Learning OS is already running at ${origin}`);openBrowser();}
}else{
 const child=spawn(process.execPath,[resolve(root,'server.mjs')],{cwd:root,stdio:'inherit',env:process.env});
 let exited=false;child.once('exit',()=>{exited=true;});child.once('error',error=>{exited=true;console.error(error.message);});
 let ready=false;
 for(let i=0;i<50&&!exited;i++){const info=await health();if(matches(info)){ready=true;break;}await new Promise(r=>setTimeout(r,100));}
 if(ready){console.log('Server is ready. Opening the application.');openBrowser();}
 else {console.error('The server did not become ready. Check the error above; no browser was opened.');child.kill();process.exitCode=1;}
}
