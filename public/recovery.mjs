const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function recoveryPanel(){return `<section class="panel" id="recovery-panel" aria-labelledby="recovery-title"><h2 id="recovery-title">Recovery points</h2><p>Recovery points are created before imports, resets, schema upgrades and restoration. The newest 20 are kept locally.</p><button id="recovery-refresh">Refresh recovery points</button> <button id="recovery-create">Create recovery point</button><p id="recovery-status" role="status"></p><div id="recovery-list"></div></section>`;}
export async function bindRecovery({root,api,beforeReplace=async()=>true,replace,onRecovery,exportCurrent}){
  const panel=root.querySelector('#recovery-panel');if(!panel)return;
  const status=panel.querySelector('#recovery-status');
  const fail=e=>{if(panel.isConnected)status.textContent=e.message;};
  const refresh=async()=>{
    const info=await api('recovery');if(!panel.isConnected)return;
    onRecovery?.(info);panel.querySelector('#recovery-create').disabled=!info.stateValid;
    panel.querySelector('#recovery-list').innerHTML=info.snapshots.map(s=>`<article class="recovery-point"><h3>${esc(new Date(s.created).toLocaleString())}</h3><p>${esc(s.reason)} · ${s.valid?`${s.completed} completed sessions · ${s.evidence} evidence events · ${s.notes} notes`:'This recovery point is invalid and cannot be restored.'}</p><button data-restore="${s.id}" ${s.valid?'':'disabled'}>Restore this recovery point</button></article>`).join('')||'<p>No recovery points yet. Import a valid backup if the current state cannot be loaded.</p>';
    status.textContent=info.stateValid?`${info.snapshots.length} of ${info.retention} recovery points used.`:'The active state is invalid. A valid recovery point or backup can restore it.';
  };
  panel.querySelector('#recovery-refresh').onclick=()=>refresh().catch(fail);
  panel.querySelector('#recovery-create').onclick=async()=>{try{if(!await beforeReplace())return;await api('snapshot','POST',{});await refresh();}catch(e){fail(e);}};
  panel.onclick=async event=>{
    const button=event.target.closest('[data-restore]');if(!button)return;
    if(!confirm('Replace current learning data with this recovery point? The current state will be kept as a recovery point.'))return;
    button.disabled=true;
    try{if(!await beforeReplace())return;replace(await api('restore','POST',{snapshotId:Number(button.dataset.restore),confirm:'RESTORE'}));}catch(e){fail(e);}finally{if(button.isConnected)button.disabled=false;}
  };
  if(exportCurrent)root.querySelector('[data-export-current]')?.addEventListener('click',exportCurrent);
  await refresh().catch(fail);
}
