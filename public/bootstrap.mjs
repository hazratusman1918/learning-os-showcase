// Catch module-download and syntax failures before the main application's own error handler exists.
const main=document.querySelector('#main');
function showFailure(error){
 const section=document.createElement('section');section.className='panel';
 const title=document.createElement('h1');title.textContent='The learning system could not start';
 const description=document.createElement('p');description.textContent='An application file could not be loaded. Close the old server window, reopen Start-Learning.cmd from your current project folder, then reload this page. Your learning data has not been reset.';
 const detail=document.createElement('pre');detail.textContent=String(error?.message||error);
 const reload=document.createElement('button');reload.className='primary';reload.textContent='Reload application';reload.addEventListener('click',()=>location.reload());
 section.append(title,description,detail,reload);main.replaceChildren(section);
}
const timer=setTimeout(()=>{if(!document.querySelector('#sidebar').children.length)showFailure('Startup is taking longer than expected. Check the local server window for errors.');},10000);
try{await import('./app.mjs');}catch(error){showFailure(error);}finally{clearTimeout(timer);}
