import {mkdirSync,writeFileSync} from 'node:fs';
const root=new URL('../content/datasets/pandas/',import.meta.url);mkdirSync(root,{recursive:true});
const files={
 'students.csv':'name,score,city\nAli,82,Lahore\nAhmed,61,Karachi\nSara,91,Lahore\nUsman,74,Islamabad\nNoor,88,Karachi\n',
 'customers.csv':'customer_id,name,city\n1,Customer A,Lahore\n2,Customer B,Karachi\n3,Customer C,Islamabad\n4,Customer D,Lahore\n5,Customer E,Multan\n',
 'products.csv':'product_id,product,category\nP1,Notebook,Stationery\nP2,Pen,Stationery\nP3,Mug,Home\nP4,Lamp,Home\nP5,Bag,Travel\n',
 'weather.csv':'date,city,temp_c\n2025-01-01,Lahore,12\n2025-01-02,Lahore,\n2025-01-03,Lahore,15\n2025-01-04,Lahore,14\n2025-01-05,Lahore,13\n',
 'ledger.json':JSON.stringify([{month:'Jan',income:100,expense:70},{month:'Feb',income:120,expense:90},{month:'Mar',income:110,expense:80}])
};
files['employees.csv']='department,employee,salary\n'+Array.from({length:24},(_,i)=>`${['Engineering','Sales','Support'][i%3]},E${i+1},${40000+(i%7)*5000}`).join('\n')+'\n';
files['sales.csv']='order_id,customer_id,product_id,amount,date\n'+Array.from({length:60},(_,i)=>`${i+1},${i%5+1},P${i%5+1},${(i%9+1)*100},2025-01-${String(i%28+1).padStart(2,'0')}`).join('\n')+'\n';
// Controlled original research fixture. Deliberately do not enumerate faults in the learner brief.
const rows=Array.from({length:120},(_,i)=>[String(i+1),String(i%5+1),[' Lahore ','lahore','LAHORE','Karachi'][i%4],String((i%9+1)*100),`2025-02-${String(i%28+1).padStart(2,'0')}`,'legacy']);
rows[4][3]='unknown';rows[8][3]='';rows[12][4]='not-a-date';rows[16][3]='-200';rows[20][1]='99';rows[24][3]='999999';rows.push([...rows[0]],[...rows[1]]);
files['messy-orders.csv']='order_id,customer_id,city,amount,date,unused\n'+rows.map(r=>r.join(',')).join('\n')+'\n';
for(const [file,text] of Object.entries(files))writeFileSync(new URL(file,root),text);
writeFileSync(new URL('bundle.json',root),JSON.stringify(files));
writeFileSync(new URL('README.md',root),'# Original synthetic practice data\n\nCreated for Usman Learning OS. CC0-1.0: you may use, adapt and redistribute these fictional datasets. No real personal records. Currency amounts are arbitrary units, not investment information.\n\nFiles are mounted at /datasets in each isolated Python run. Exports in that virtual filesystem disappear when the worker ends. Download source CSV/JSON files from the project brief for work in an external environment.\n');
