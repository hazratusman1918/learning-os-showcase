import {renderMechanism,validateMechanism} from './mechanism-diagrams.mjs';
import {DataFramePreview,validateDataFrameMap} from './dataframe-maps.mjs';
// Authored teaching content only: viewing a primer never records assessment evidence.
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateFoundationPrimer(p){
 const text=v=>typeof v==='string'&&v.trim().length>0;
 if(!p)throw Error('Foundation primer is required');
 if(!p.focus || p.sections){
 if(!text(p.orientation)||!Array.isArray(p.prerequisites)||!p.prerequisites.length||!p.prerequisites.every(text))throw Error('Foundation primer needs orientation and prerequisites');
 if(!Array.isArray(p.sections)||p.sections.length<3||!p.sections.every(s=>text(s.title)&&Array.isArray(s.paragraphs)&&s.paragraphs.length>=2&&s.paragraphs.every(text)))throw Error('Foundation primer needs sequenced explanations');
 if(!Array.isArray(p.syntax)||!p.syntax.length||!p.syntax.every(s=>Array.isArray(s)&&s.length===2&&s.every(text)))throw Error('Foundation primer needs syntax explanations');
 if(!Array.isArray(p.readiness)||p.readiness.length<2||!p.readiness.every(q=>text(q.question)&&text(q.answer)))throw Error('Foundation primer needs understanding checks');
 }
 if(p.focus){
  const f=p.focus;
  for(const k of ['problem','bridge','worked','practice'])if(!text(f[k]))throw Error('Missing focused teaching: '+k);
  if(!Array.isArray(f.explanation)||!f.explanation.length||f.explanation.length>3||!f.explanation.every(text))throw Error('Focused explanation needs 1–3 short paragraphs');
  if(!Array.isArray(f.terms)||f.terms.length<2||f.terms.length>5||!f.terms.every(t=>Array.isArray(t)&&t.length===2&&t.every(text)))throw Error('Choose 2–5 essential terms');
  if(f.visual)validateMechanism(f.visual,1);
  if(f.pipeline&&(!Array.isArray(f.pipeline)||f.pipeline.length>7||!f.pipeline.every(x=>Array.isArray(x)&&x.length===2&&x.every(text))))throw Error('Invalid teaching pipeline');
  if(f.tables){
   if(!Array.isArray(f.tables)||!f.tables.length||f.tables.length>3)throw Error('Choose 1–3 table scenes');
   for(const s of f.tables){
    if(!text(s.title)||!text(s.explanation)||!text(s.operation)||!text(s.result)||!s.tables?.length)throw Error('Table scene needs context and result');
    validateDataFrameMap({frames:[{operation:s.operation,returned:s.result,modified:false,tables:s.tables}]},1);
   }
  }
 }
}
export function VocabularyReference(e){
 const essential=new Set((e.foundation?.focus?.terms||[]).map(([t])=>t.toLowerCase()));
 const terms=e.vocabulary.filter(([t])=>!essential.has(t.toLowerCase()));
 if(!terms.length)return '';
 const groups=[];for(let i=0;i<terms.length;i+=5)groups.push(terms.slice(i,i+5));
 return `<details class="additional-vocabulary"><summary>Additional vocabulary</summary><p>Look up a term when you need it. Open a group, then one definition.</p>${groups.map((group,i)=>`<details class="glossary-group" name="glossary-groups-${escape(e.lessonId)}"><summary>${escape(group[0][0])} – ${escape(group.at(-1)[0])}</summary>${group.map(([term,definition])=>`<details class="glossary-entry" name="glossary-entries-${escape(e.lessonId)}"><summary>${escape(term)}</summary><p>${escape(definition)}</p></details>`).join('')}</details>`).join('')}</details>`;
}
export function FoundationDepth(e){
 const p=e.foundation;if(!p?.focus)return '';
 if(!p.sections)return `<section class="teaching-card optional-reference" aria-label="Optional lesson reference">${VocabularyReference(e)}${p.focus.pipeline?`<details class="pipeline-reference"><summary>Follow the cleaning workflow</summary><ol class="teaching-pipeline">${p.focus.pipeline.map(([label,result])=>`<li><strong>${escape(label)}</strong><span>${escape(result)}</span></li>`).join('')}</ol></details>`:''}<details class="foundation-depth"><summary>Go deeper</summary><details class="depth-topic"><summary>More about these operations</summary><p>${escape(e.depth.detailed)}</p></details></details></section>`;
 return `<section class="teaching-card optional-reference" aria-label="Optional lesson reference">${VocabularyReference(e)}<details class="foundation-depth"><summary>Go deeper</summary><p>Return to these explanations when the example or challenge raises a question.</p>${p.sections.map(s=>`<details class="depth-topic" name="depth-${escape(e.lessonId)}"><summary>${escape(s.title)}</summary>${s.paragraphs.map(t=>`<p>${escape(t)}</p>`).join('')}</details>`).join('')}<details class="depth-topic" name="depth-${escape(e.lessonId)}"><summary>Syntax reference</summary>${p.syntax.map(([t,d])=>`<details class="glossary-entry" name="syntax-${escape(e.lessonId)}"><summary><code>${escape(t)}</code></summary><p>${escape(d)}</p></details>`).join('')}</details>${p.readiness.map(q=>`<details class="depth-topic" name="depth-${escape(e.lessonId)}"><summary>${escape(q.question)}</summary><p>${escape(q.answer)}</p></details>`).join('')}</details></section>`;
}
export function FoundationPrimer(e){
 const p=e.foundation;if(!p)return '';
 if(p.focus){const f=p.focus;return `<section class="teaching-card foundation-primer focused-primer" aria-labelledby="foundation-heading"><h2 id="foundation-heading"${e.progression?' class="anchor-stage"':''}>${e.progression?'Understand · before the example':'Before the example'}</h2><p class="prerequisite-bridge">${escape(f.bridge)}</p>${f.visual?renderMechanism(f.visual):''}${(f.tables||[]).map((s,i)=>i?`<details class="table-comparison"><summary>${escape(s.title)}</summary>${TableScene(s)}</details>`:TableScene(s)).join('')}<h3>Before we begin</h3><dl class="essential-terms">${f.terms.map(([t,d])=>`<div><dt>${escape(t)}</dt><dd>${escape(d)}</dd></div>`).join('')}</dl></section>`;}
 return `<section class="teaching-card foundation-primer" aria-labelledby="foundation-heading"><h2 id="foundation-heading">Understand the foundations first</h2><p>${escape(p.orientation)}</p><h3>Starting knowledge — a quick refresher</h3><ul>${p.prerequisites.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><h3>Words you need before the example</h3><dl class="foundation-glossary">${e.vocabulary.map(([t,d])=>`<div><dt>${escape(t)}</dt><dd>${escape(d)}</dd></div>`).join('')}</dl>${p.sections.map((s,i)=>`<section class="foundation-section"><h3>${i+1}. ${escape(s.title)}</h3>${s.paragraphs.map(t=>`<p>${escape(t)}</p>`).join('')}</section>`).join('')}<h3>How to read the notation and code</h3><dl class="foundation-glossary">${p.syntax.map(([t,d])=>`<div><dt><code>${escape(t)}</code></dt><dd>${escape(d)}</dd></div>`).join('')}</dl><h3>Pause and explain before running code</h3><p>Answer in your own words, then open the explanation. These are self-checks; they do not award mastery.</p>${p.readiness.map(q=>`<details><summary>${escape(q.question)}</summary><p>${escape(q.answer)}</p></details>`).join('')}<p class="small-callout">Next: read the worked example one line at a time. Use the definitions above whenever a word or symbol is unfamiliar.</p></section>`;
}
function TableScene(s){return `<figure class="primer-table-scene"><figcaption><strong>${escape(s.title)}</strong><p>${escape(s.explanation)}</p></figcaption>${s.tables.map((t,i)=>`${i?'<p class="table-operation">'+(s.inputs===2&&i===1?'+ second input':'↓ '+escape(s.operation))+'</p>':''}${DataFramePreview(t,t.focus||[],t.keys||[])}`).join('')}<p class="table-result">${escape(s.result)}</p></figure>`;}
