/** Local package allowlist. Dependencies are inferred from actual run/test imports. */
export function runtimeDependencies(code,tests=''){
 const source=code+'\n'+tests,packages=[];
 if(/\b(?:import\s+|from\s+)sklearn\b/.test(source))packages.push('scikit-learn');
 if(/\b(?:import\s+|from\s+)(?:pandas)\b/.test(source))packages.push('numpy','pandas');
 else if(/\b(?:import\s+|from\s+)(?:numpy)\b/.test(source))packages.push('numpy');
 if(/\b(?:import\s+|from\s+)matplotlib\b/.test(source))packages.push('matplotlib');
 if(/\b(?:import\s+|from\s+)sqlite3\b/.test(source))packages.push('sqlite3');
 // Python also permits comma-separated imports, including in capstone code.
 for(const match of source.matchAll(/\bimport\s+([^\n;]+)/g))for(const name of match[1].split(',').map(s=>s.trim().split(/[.\s]/)[0]))if(name==='sklearn')packages.push('scikit-learn');else if(['numpy','pandas','matplotlib','sqlite3'].includes(name))packages.push(name);
 return {packages:[...new Set(packages)],datasets:source.includes('/datasets/')};
}
export function validateDependencies(value){
 if(!value||!Array.isArray(value.packages)||value.packages.some(x=>!['numpy','pandas','matplotlib','sqlite3','scikit-learn'].includes(x))||typeof value.datasets!=='boolean')throw Error('Unsupported Python runtime dependency');
 return {packages:[...new Set(value.packages.includes('pandas')?['numpy',...value.packages]:value.packages)],datasets:value.datasets};
}
