import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {createContentLoader} from '../public/content-loader.mjs';
import {runtimeDependencies,validateDependencies} from '../public/runtime-dependencies.mjs';
test('comma-separated plotting imports load the offline plotting runtime',()=>{assert(runtimeDependencies('import csv, math, statistics, matplotlib.pyplot as plt').packages.includes('matplotlib'));assert(runtimeDependencies('import json, sqlite3').packages.includes('sqlite3'));});
import {prepareEvidence,lessonEvidence} from '../public/evidence-index.mjs';
import {emptyState,addEvidence} from '../public/engine.mjs';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
test('catalogue startup fetches no experiences; concurrent lesson loads deduplicate and cache',async()=>{
 const catalogue=await read('content/catalogue.json'),e=await read('content/experiences/objects.json');let calls=0;
 const loader=createContentLoader(catalogue,async()=>{calls++;return {ok:true,json:async()=>e};});assert.equal(calls,0);
 const [a,b]=await Promise.all([loader.load('objects'),loader.load('objects')]);assert.equal(a,b);assert.equal(calls,1);assert(a.loaded);await loader.load('objects');assert.equal(calls,1);assert(!catalogue.find(x=>x.id==='arrays').loaded);
});
test('failed and stale lesson loads stay retryable without marking metadata loaded',async()=>{
 const catalogue=await read('content/catalogue.json'),e=await read('content/experiences/objects.json');let calls=0;
 const loader=createContentLoader(catalogue,async()=>{calls++;if(calls===1)return {ok:false};return {ok:true,json:async()=>({...e,contentVersion:calls===2?999:e.contentVersion})};});
 await assert.rejects(loader.load('objects'),/unavailable/);assert(!catalogue[0].loaded);await assert.rejects(loader.load('objects'),/out of date/);assert(!catalogue[0].loaded);assert((await loader.load('objects')).loaded);
});
test('runtime dependencies follow code and tests; unsupported packages cannot be requested',()=>{
 assert.deepEqual(runtimeDependencies('print(1)'),{packages:[],datasets:false});assert.deepEqual(runtimeDependencies('import numpy as np'),{packages:['numpy'],datasets:false});assert.deepEqual(runtimeDependencies('import pandas as pd\npd.read_csv("/datasets/sample.csv")'),{packages:['numpy','pandas'],datasets:true});assert.deepEqual(runtimeDependencies('answer=1','from numpy import array').packages,['numpy']);assert.throws(()=>validateDependencies({packages:['requests'],datasets:false}));
});
test('prepared history grouping follows appended evidence and replaced imports',()=>{
 const s=emptyState();addEvidence(s,'a','code',1);prepareEvidence(s);assert.equal(lessonEvidence(s,'a').length,1);addEvidence(s,'a','debug',1);assert.equal(lessonEvidence(s,'a').length,2);prepareEvidence(s);s.evidence=[];assert.equal(lessonEvidence(s,'a').length,0);
});
