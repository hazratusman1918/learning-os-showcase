/** Keep the legacy raw output and add separately labelled channels without interpreting learner HTML. */
export function showConsole(target,result){
 if(!target?.isConnected)return;document.getElementById(target.id+'-console')?.remove();
 const panel=document.createElement('section');panel.className='workspace-console';panel.id=target.id+'-console';panel.setAttribute('aria-label','Execution feedback');
 for(const f of (result.figures||[]).slice(0,6)){if(typeof f.image!=='string'||f.image.length>3000000||!/^[A-Za-z0-9+/=]+$/.test(f.image))continue;const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');img.src='data:image/png;base64,'+f.image;img.alt=f.description||'Python-generated figure';img.className='python-figure';caption.textContent=f.description||'Python-generated figure';figure.append(img,caption);panel.append(figure);}
 for(const [title,value] of [['Standard output',result.stdout],['Standard error',result.stderr],['Python exception',result.error]])if(value){const h=document.createElement('h3');h.textContent=title;const pre=document.createElement('pre');pre.textContent=value;panel.append(h,pre);}
 if(result.checks?.length){const h=document.createElement('h3');h.textContent='Validation requirements';const list=document.createElement('ul');for(const check of result.checks){const row=document.createElement('li');row.className=check.ok?'check-pass':'check-fail';row.textContent=(check.ok?'✓ ':'○ ')+check.label+(check.ok?'':' — '+check.feedback);list.append(row);}panel.append(h,list);}
 if(!panel.children.length){const p=document.createElement('p');p.textContent=result.ok?'Execution finished. No standard output.':'Execution did not finish successfully.';panel.append(p);}target.after(panel);
}
