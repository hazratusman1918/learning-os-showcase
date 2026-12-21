import test from 'node:test';
import assert from 'node:assert/strict';
import {focusPosition} from '../public/curriculum-model.mjs';
import {dashboardHTML} from '../public/dashboard.mjs';
import {emptyState} from '../public/engine.mjs';
test('Current Focus reads existing investigation and capstone positions without mutating learner state',()=>{
 const resume={lesson:{id:'example'},started:true,detail:'Resume this lesson.'};
 const state={drafts:{'example-investigation':JSON.stringify({stage:'experiment',mode:'guided'})}};
 const before=JSON.stringify(state);
 assert.equal(focusPosition(resume,state).action,'Resume Experiment');
 assert.equal(JSON.stringify(state),before);
 state.drafts={'example-capstone':JSON.stringify({stage:3})};
 assert.equal(focusPosition(resume,state).action,'Resume stage 4');
});
test('Today shows due retrieval separately from demonstrated competency',()=>{
 const state=emptyState();
 state.reviews.example={due:Date.now()-1000};
 const lessons=[{id:'example',module:'python',title:'Example',minutes:10,objectives:['Practice a concept.']}];
 const before=JSON.stringify(state);
 const html=dashboardHTML({state,lessons,curriculum:{modules:[{id:'python',title:'Python'}]}});
 assert.match(html,/review-count">1<small>ready for retrieval/);
 assert.equal(JSON.stringify(state),before);
});
test('Missing and malformed saved workspace positions use the existing reading position',()=>{
 const resume={lesson:{id:'example'},started:true,section:'worked',detail:'Resume at Worked example.'};
 for(const draft of [undefined,'{',JSON.stringify({stage:'unknown'}),JSON.stringify({stage:99})])
  assert.deepEqual(focusPosition(resume,{drafts:{'example-investigation':draft,'example-capstone':draft}}),{action:'Resume Worked example',detail:resume.detail});
});
