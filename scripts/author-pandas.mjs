import {foundations} from './pandas-foundations.mjs';
import {experience} from './pandas-authoring.mjs';
import {writeFileSync,mkdirSync,existsSync} from 'node:fs';
let specs=[...foundations];
for(const name of ['selection','cleaning','analysis','workflow'])if(existsSync(new URL('./pandas-'+name+'.mjs',import.meta.url)))specs.push(...(await import('./pandas-'+name+'.mjs')).lessons);
mkdirSync(new URL('../work/',import.meta.url),{recursive:true});
writeFileSync(new URL('../work/pandas-payload.json',import.meta.url),JSON.stringify(specs.map(spec=>({spec,experience:experience(spec)}))));
console.log('Prepared authored Pandas batch:',specs.length);
