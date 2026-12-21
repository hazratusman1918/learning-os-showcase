/** Additive metadata: legacy events remain unchanged and explicitly unversioned. */
export const ASSISTANCE=['none','guided','hint','solution','self-review','ai-hint','ai-debug','ai-solution'];
export const ASSESSMENT=['deterministic','self-review','human','ai','legacy'];
export const competencyForKind=kind=>({quiz:'reasoning',prediction:'reasoning',code:'implementation',debug:'debugging',explanation:'explanation',review:'retention',project:'integration'})[kind]||'practice';
export function evidenceMetadata(lesson,kind,hints,metadata={}){
  return {eventId:crypto.randomUUID(),taskId:metadata.taskId||`${lesson}:${kind}`,
    competencyId:metadata.competencyId||competencyForKind(kind),contentVersion:metadata.contentVersion??null,
    assistance:metadata.assistance||(hints>=5||kind==='solution'?'solution':hints>0?'hint':kind==='explanation'?'self-review':'none'),
    assessment:metadata.assessment||(kind==='explanation'?'self-review':'deterministic')};
}
export function validateEvidenceMetadata(e){
  const id=value=>typeof value==='string'&&value.length>0&&value.length<=180&&/^[a-zA-Z0-9:._-]+$/.test(value);
  for(const key of ['eventId','taskId','competencyId'])if(e[key]!==undefined&&!id(e[key]))throw Error(`Invalid evidence ${key}`);
  if(e.contentVersion!==undefined&&e.contentVersion!==null&&(!Number.isSafeInteger(e.contentVersion)||e.contentVersion<1))throw Error('Invalid evidence content version');
  if(e.assistance!==undefined&&!ASSISTANCE.includes(e.assistance))throw Error('Invalid assistance category');
  if(e.assessment!==undefined&&!ASSESSMENT.includes(e.assessment))throw Error('Invalid assessment provenance');
}
export function isIndependent(e){return e.hints===0&&(!e.assistance||e.assistance==='none')&&(!e.assessment||e.assessment==='deterministic');}
