import {renderChart,validateChart} from './data-charts.mjs';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateVisualReading(r){
 for(const k of ['question','data','bridge','meaning','terminology','observe','limit','predict'])if(typeof r[k]!=='string'||!r[k].trim())throw Error('Missing chart reading: '+k);
 if(r.visual)validateChart(r.visual);
}
// A reading guide reuses the chart renderer and records no learner evidence.
export function VisualReading(e){
 const r=e.visualReading;if(!r)return '';
 return `<section class="teaching-card visual-reading"><h2>${esc(r.question)}</h2><p>${esc(r.data)}</p><p class="prerequisite-bridge">${esc(r.bridge)}</p><p><strong>Predict before reading:</strong> ${esc(r.predict)}</p>${renderChart(r.visual||e.worked.visual)}<p><strong>How to read it:</strong> ${esc(r.meaning)}</p><p>${esc(r.terminology)}</p><details class="reading-answer"><summary>Compare your interpretation</summary><p>${esc(r.observe)}</p><p><strong>What this cannot tell us:</strong> ${esc(r.limit)}</p></details></section>`;
}
