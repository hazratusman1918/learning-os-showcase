/** Revision belongs to storage, not the portable learner-state format. */
export function createPersistence({token,onConflict=()=>{}}){
  let revision=null,conflicted=false;
  async function api(path,method='GET',body){
    const writes=method!=='GET'&&['state','import','reset','restore','snapshot'].includes(path);
    if(writes&&conflicted)throw Object.assign(Error('Saving is paused after a conflict. Export unsaved work before reloading.'),{code:'REVISION_CONFLICT',status:409});
    const headers={'Content-Type':'application/json','X-Learning-Token':token};
    if(writes&&revision!==null)headers['If-Match']=`"${revision}"`;
    const response=await fetch('/api/'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    const json=await response.json();
    if(!response.ok){
      const error=Object.assign(Error(json.error||'Request failed'),{status:response.status,code:json.code});
      if(response.status===409){conflicted=true;onConflict(error);}
      throw error;
    }
    // Only explicit state reads and successful mutations advance this session's base.
    // A recovery-list read must never make stale in-memory state eligible to overwrite.
    if(path==='state'&&method==='GET'||writes){const tag=response.headers.get('ETag');if(/^"\d+"$/.test(tag||''))revision=Number(tag.slice(1,-1));}
    return json;
  }
  return {api,get revision(){return revision;},get conflicted(){return conflicted;},
    initializeRecovery(rev){if(revision===null&&Number.isSafeInteger(rev))revision=rev;}};
}
export function downloadBackup(state,name='usman-learning-backup'){
  const blob=new Blob([JSON.stringify({format:'usman-learning-os',version:1,exportedAt:new Date().toISOString(),state},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${name}-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
