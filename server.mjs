import {performanceSnapshot,measure} from './public/performance.mjs';
import http from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {resolve,extname,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {openStore} from './storage.mjs';
import {emptyState,validateState} from './public/engine.mjs';
const root=dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||4310), runnerPort=port+1;
const origin=`http://127.0.0.1:${port}`,runnerOrigin=`http://127.0.0.1:${runnerPort}`;
const token=randomBytes(32).toString('hex');
const data=resolve(process.env.LEARNING_DATA_DIR||resolve(root,'data'));await mkdir(data,{recursive:true});
const store=openStore(resolve(data,'learning.sqlite'));
const mime={'.png':'image/png','.woff':'font/woff','.ttf':'font/ttf','.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.zip':'application/zip','.whl':'application/zip','.csv':'text/csv','.svg':'image/svg+xml'};
function headers(res,runner){res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');res.setHeader('Content-Security-Policy',runner?`default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; style-src 'self'; frame-ancestors ${origin}`:`default-src 'self'; script-src 'self'; style-src 'self' 'nonce-${token}'; img-src 'self' data:; connect-src 'self'; frame-src ${runnerOrigin}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`);}
function send(res,status,value){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));}
async function body(req){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>32*1024*1024)throw Error('Request exceeds 32 MB');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
async function serve(req,res,runner=false){
 headers(res,runner);
 try{
 const expected=runner?runnerOrigin:origin;
 if(req.headers.host!==new URL(expected).host)return send(res,403,{error:'Invalid host'});
 const path=new URL(req.url,expected).pathname;
 if(!runner&&path==='/health'&&req.method==='GET')return send(res,200,{application:'usman-learning-os',root,pid:process.pid});
 if(!runner&&path.startsWith('/api/')){
  if(req.headers.origin&&req.headers.origin!==origin)return send(res,403,{error:'Origin denied'});
  if(req.headers['x-learning-token']!==token)return send(res,403,{error:'Session token required; reload the app'});
  const expectedRevision=()=>{const match=/^"(\d+)"$/.exec(req.headers['if-match']||'');if(!match||!Number.isSafeInteger(Number(match[1])))throw Object.assign(Error('Reload the application before saving. A state revision is required.'),{status:428,code:'REVISION_REQUIRED'});return Number(match[1]);};
  const respondState=value=>{res.setHeader('ETag','"'+store.revision()+'"');return send(res,200,value);};
  const validateBackup=b=>{if(b.format!=='usman-learning-os'||b.version!==1)throw Error('Not a supported learning backup');return validateState(b.state);};
  if(path==='/api/performance'&&req.method==='GET')return send(res,200,performanceSnapshot());
  if(path==='/api/state'&&req.method==='GET'){const current=store.readVersioned();res.setHeader('ETag','"'+current.revision+'"');return send(res,200,current.state);}
  if(path==='/api/state'&&req.method==='PUT'){const valid=validateState(await body(req));return respondState(store.write(valid,false,expectedRevision()));}
  if(path==='/api/import/validate'&&req.method==='POST'){const s=validateBackup(await body(req));return send(res,200,{valid:true,notes:Object.keys(s.notes).length,evidence:s.evidence.length,completed:s.completed.length});}
  if(path==='/api/import'&&req.method==='POST'){const valid=validateBackup(await body(req));return respondState(store.write(valid,'before-import',expectedRevision()));}
  if(path==='/api/reset'&&req.method==='POST'){const b=await body(req);if(b.confirm!=='RESET')throw Error('Confirmation missing');return respondState(store.write(emptyState(),'before-reset',expectedRevision()));}
  if(path==='/api/recovery'&&req.method==='GET')return send(res,200,store.recovery());
  if(path==='/api/snapshot'&&req.method==='POST'){await body(req);return respondState({snapshotId:store.snapshot(expectedRevision())});}
  if(path==='/api/restore'&&req.method==='POST'){const b=await body(req);if(b.confirm!=='RESTORE')throw Error('Confirmation missing');return respondState(store.restore(b.snapshotId,expectedRevision()));}
  return send(res,404,{error:'Unknown API route'});
 }
 if(!['GET','HEAD'].includes(req.method))return send(res,405,{error:'Method not allowed'});
 if(!runner&&path==='/'){let html=await readFile(resolve(root,'public/index.html'),'utf8');html=html.replace('__TOKEN__',token).replaceAll('__RUNNER__',runnerOrigin);res.setHeader('Content-Type',mime['.html']);return res.end(req.method==='HEAD'?'':html);}
 if(!runner&&path==='/immersion'){
  const html=await readFile(resolve(root,'public/immersion/index.html'),'utf8');
  res.setHeader('Content-Type',mime['.html']);
  return res.end(req.method==='HEAD'?'':html.replace('__TOKEN__',token).replaceAll('__RUNNER__',runnerOrigin));
 }
 let file;
 if(runner){if(path==='/datasets/regression-energy.csv')file=resolve(root,'content/datasets/regression-energy.csv');else if(path==='/datasets/visual-investigation.csv')file=resolve(root,'content/datasets/visual-investigation.csv');else if(path==='/datasets/sensors.csv')file=resolve(root,'content/datasets/sensors.csv');else if(path==='/datasets/bundle.json')file=resolve(root,'content/datasets/pandas/bundle.json');else if(path==='/')file=resolve(root,'public/runner.html');else if(path==='/runner.mjs'||path==='/worker.mjs'||path==='/runtime-dependencies.mjs'||path.startsWith('/vendor/pyodide/'))file=resolve(root,'public','.'+path);else return send(res,404,{error:'Runner assets only'});}
 else if(/^\/quest\/(?:valley\.png|study\.png|(?:dm4|dm7|mono)\.ttf|[a-z]+\.svg)$/.test(path)||/^\/quest(?:-trail)?\.(?:mjs|css)$/.test(path))file=resolve(root,'public','.'+path);
 else if(/^\/immersion\/(?:main|atlas|scene|practice|models|lab)\.mjs$/.test(path)||path==='/immersion/studio.css')file=resolve(root,'public','.'+path);
 else if(/^\/visual-lab\/(?:(?:workspace|projection|foundations|structures|engineering|cases|atlas-view|execution|instrument|git|reliability|data|numpy|pandas|pandas-cases)\.mjs|(?:space|execution)\.css|three\/three\.core\.min\.js)$/.test(path))file=resolve(root,'public','.'+path);
 else if(path.startsWith('/content/'))file=resolve(root,'.'+path);
 else if(['/project-studio.mjs','/project-studio.css','/activity.mjs','/activity-ui.mjs','/activity.css','/capstone-model.mjs','/capstone-runtime.mjs','/capstone-ui.mjs','/expedition-state.mjs','/expedition-model.mjs','/expedition-ui.mjs','/foundation-primer.mjs','/visual-reading.mjs','/dashboard.mjs','/living.mjs','/living.css','/design-system.css','/failure-model.mjs','/failure-classifier.mjs','/failure-lesson.mjs','/svr-model.mjs','/svr-grid.mjs','/svr-lesson.mjs','/polynomial-model.mjs','/polynomial-lesson.mjs','/elastic-model.mjs','/elastic-lesson.mjs','/lasso-model.mjs','/lasso-lesson.mjs','/ridge-model.mjs','/ridge-lesson.mjs','/bayes-model.mjs','/bayes-lesson.mjs','/svm-kernel-demo.mjs','/svm-model.mjs','/svm-lesson.mjs','/boost-model.mjs','/boost-lesson.mjs','/forest-model.mjs','/forest-lesson.mjs','/knn-model.mjs','/knn-lesson.mjs','/logistic-model.mjs','/logistic-lesson.mjs','/tree-lesson.mjs','/linear-lesson.mjs','/investigation-model.mjs','/investigation-ui.mjs','/investigation.css','/project-labs.mjs','/studio-model.mjs','/studio-labs.mjs','/studio-ui.mjs','/studio.css','/data-charts.mjs','/data-charts.css','/chart-labs.mjs','/sidebar-path.mjs','/sidebar-path.css','/workshop-model.mjs','/workshop.mjs','/coding-workspace.css','/console.mjs','/vendor/editor/editor.mjs','/vendor/editor/manifest.json','/vendor/editor/LICENSES.txt','/mechanism-diagrams.mjs','/concept-scenes.mjs','/editor.mjs','/python-errors.mjs','/performance.mjs','/evidence-index.mjs','/runtime-dependencies.mjs','/content-loader.mjs','/competencies.mjs','/evidence.mjs','/persistence.mjs','/recovery.mjs','/recovery.css','/curriculum-model.mjs','/curriculum-view.mjs','/lesson-position.mjs','/curriculum.css','/app.mjs','/bootstrap.mjs','/engine.mjs','/style.css','/tutor.mjs','/lesson-content.mjs','/lesson-learning.mjs','/value-trace.mjs','/execution-view.mjs','/lesson-components.mjs','/lesson-controller.mjs','/lesson.css','/visual-maps.mjs','/visual-maps.css','/dataframe-maps.mjs','/track-checkpoint.mjs'].includes(path))file=resolve(root,'public','.'+path);
 else return send(res,404,{error:'Not found'});
 if(!file.startsWith(root+sep))return send(res,403,{error:'Invalid path'});
 const info=await stat(file);if(!info.isFile())return send(res,404,{error:'Not found'});
 if(runner&&path.startsWith('/vendor/pyodide/')){const etag='W/\"'+info.size+'-'+info.mtimeMs+'\"';res.setHeader('Cache-Control','private, max-age=0, must-revalidate');res.setHeader('ETag',etag);if(req.headers['if-none-match']===etag){res.writeHead(304);return res.end();}}
 res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(req.method==='HEAD'?'':await readFile(file));
 }catch(e){send(res,e.status||(e.code==='ENOENT'?404:400),{error:e.code==='ENOENT'?'Not found':e.message,code:e.code});}
}
const main=http.createServer((q,s)=>serve(q,s));const runner=http.createServer((q,s)=>serve(q,s,true));
for(const server of [main,runner])server.on('error',e=>{console.error(e.message);process.exit(1)});
runner.listen(runnerPort,'127.0.0.1',()=>main.listen(port,'127.0.0.1',()=>console.log(`Usman Learning OS: ${origin}\nPython runner: ${runnerOrigin}\nData: ${data}`)));
function close(){main.close();runner.close();store.close();process.exit(0);}process.on('SIGINT',close);process.on('SIGTERM',close);
