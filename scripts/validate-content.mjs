import {subjectGroups} from '../public/sidebar-path.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const lessons=JSON.parse(readFileSync(new URL('../content/lessons.json',import.meta.url))),curriculum=JSON.parse(readFileSync(new URL('../content/curriculum.json',import.meta.url)));
export function validateContent(ls,cs){
 subjectGroups(cs,ls);
 for(const m of cs.modules)if(m.subjectTitle!==undefined)assert(typeof m.subjectTitle==='string'&&m.subjectTitle.trim(),'Invalid subject title');
 const ids=new Set(ls.map(l=>l.id));assert.equal(ids.size,ls.length,'Duplicate lesson IDs');
 const mods=new Set(cs.modules.map(m=>m.id));assert.equal(mods.size,cs.modules.length,'Duplicate module IDs');
 function graph(items){const byId=new Map(items.map(x=>[x.id,x])),done=new Set(),visiting=new Set();function visit(id){assert(byId.has(id),`Missing prerequisite ${id}`);if(done.has(id))return;assert(!visiting.has(id),`Cycle at ${id}`);visiting.add(id);byId.get(id).prerequisites.forEach(visit);visiting.delete(id);done.add(id);}items.forEach(x=>visit(x.id));}
 graph(ls);graph(cs.modules);
 for(const l of ls){assert(mods.has(l.module));for(const key of ['title','difficulty','concepts','reviewTags'])assert(l[key],`${l.id}: missing ${key}`);assert(Number.isFinite(l.minutes)&&l.minutes>0);}
 for(const p of cs.projects){for(const k of ['objectives','prerequisites','requirements','dataset','milestones','rubric','mistakes','extensions','reflection'])assert(p[k],`${p.id}: missing ${k}`);for(const id of p.prerequisites)assert(ids.has(id)||mods.has(id));}
 return {lessons:ls.length,modules:cs.modules.length,projects:cs.projects.length};
}
console.log('Content validation passed:',validateContent(lessons,curriculum));
