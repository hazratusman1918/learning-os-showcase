// All values come from the same pre-line snapshots used by Memory and Call stack.
const scenarios={
 'dev-debugging':{
  kind:'debug',tab:'Error path',action:'Follow an exception',
  prompt:'Which function first sees the bad reading? Where can the program recover and keep going?',
  code:`def parse(raw):
    return int(raw)

def double(raw):
    return 2 * parse(raw)

for raw in ["4", "?", "6"]:
    try:
        print(double(raw))
    except ValueError:
        print("Skipped", raw)`
 },
 'dev-testing':{
  kind:'test',tab:'Test cases',action:'Find the missed bug',
  prompt:'A mean of 3 for [2, 4] looks right. Which other input would expose a rounding bug?',
  code:`def mean(xs):
    return sum(xs) // len(xs)

def check(xs, expected):
    actual = mean(xs)
    try:
        assert actual == expected
    except AssertionError:
        return "FAIL"
    return "PASS"

for xs, expected in [([2, 4], 3), ([1, 2], 1.5), ([7], 7)]:
    print(xs, check(xs, expected))`
 },
 'dev-structure':{
  kind:'flow',tab:'Call flow',action:'Trace the pipeline',
  prompt:'Which function would you change to display a different label while keeping the calculation intact?',
  code:`def amounts(rows):
    return [row["amount"] for row in rows]

def format_total(value):
    return f"Total: {value}"

def report(rows):
    values = amounts(rows)
    total = sum(values)
    return format_total(total)

orders = [{"amount": 2}, {"amount": 3}]
print(report(orders))`
 }
};
export const reliableCase=l=>l.module==='developer'&&Object.hasOwn(scenarios,l.id)?scenarios[l.id]:null;
const scope=s=>s==='<module>'?'Program':s;
const local=(rows,key)=>rows.find(r=>r[0]===key)?.[2];
const tile=(caption,value,tone='value')=>({caption,value,tone});
const where=frame=>scope(frame[2].at(-1))+' · L'+frame[0];
const result=(heading,tiles,note)=>({tiles,heading,note,description:tiles.map(t=>t.caption+' = '+t.value).join('   ·   ')});

// Jump to actual recorded events, including repeated calls at the same source line.
export function landmarks(frames){
 const stops=[];
 frames.forEach((frame,i)=>{
  const [,event,stack,,,detail]=frame;
  const entered=i>0&&stack.length>frames[i-1][2].length;
  const action=event==='line'?(entered?'Call':''):event==='exception'?detail:event==='return'?'return '+detail.slice(0,30):event;
  if(action)stops.push({index:i,label:(i+1)+' · '+where(frame)+' · '+action});
 });
 return stops;
}

export function reliableScene(kind,frames,index){
 const frame=frames[index];
 const [line,event,stack,rows,out,detail,meta]=frame;
 const active=scope(stack.at(-1));
 const caller=stack.length>1?scope(stack.at(-2))+' · L'+meta.lines.at(-2):meta.partial?'Outside preview':'—';
 const error=event==='exception'||event==='unwind';
 const prior=frames[index-1];
 const recent=rows.filter(r=>r[1]!=='function').at(-1);
 const binding=recent?recent[0]+' = '+recent[2]:'—';
 const lastOutput=out.trimEnd().split('\n').at(-1);
 const output=meta.outputCut?'Output truncated':lastOutput||'—';
 if(kind==='debug'){
  let raised;
  for(let i=index;i>=0;i--)if(frames[i][1]==='exception'){raised=frames[i];break}
  const state=event==='exception'?'Exception observed':event==='unwind'?'Leaving frame':event==='end'?'Finished':event==='return'?'Returning':'Inspect values';
  const observation=raised?raised[5]+' in '+where(raised):'None recorded';
  const pair=['wrong','right'].map(name=>local(rows,name));
  if(!raised&&pair.every(v=>v!==undefined))return result('Compare the two calculations',[
   tile('Input',local(rows,'values')??'—'),tile('wrong',pair[0],'change'),tile('right',pair[1],'active')
  ],'Try [2, 4] next. Does an even sum expose the difference between // and / for two integers?');
  return result(state+' · '+where(frame),[
   tile('Active',active,'active'),tile('Local preview',binding),tile('Last exception',observation,error?'error':raised?'change':'value')
  ],event==='exception'?detail+' reached '+active+'. Step to see whether the frame handles it or exits.':
   event==='unwind'?active+' exits without returning a value normally. '+(stack.length>1?'Follow the exception into '+caller+'.':'Check Run details.'):
   raised?'The last exception stays visible as history. Follow the next input or edit the failing input and rerun.':
   'Watch the input at each call. Use the event list to revisit the first exception.');
 }
 if(kind==='test'){
  // Never infer Python equality or a verdict from shortened string previews.
  // A result label is the recorded return value of the practice function.
  let current=frame;
  if(event==='end'&&prior)current=frames.slice(0,index).findLast(f=>f[1]==='return'&&f[2].at(-1)==='check')||frame;
  const data=current[3],expected=local(data,'expected'),actual=local(data,'actual');
  if(expected!==undefined||actual!==undefined){
   const returned=current[1]==='return';
   const assertion=current[1]==='exception'&&current[5]==='AssertionError';
   const title=returned?scope(current[2].at(-1))+' returned '+current[5]:assertion?'AssertionError raised':'Inspect the comparison';
   return result((current!==frame?'Last check · ':'')+title,[
    tile('Input',local(data,'xs')??'—'),tile('Expected',expected??'—'),tile('Actual',actual??'—',assertion?'error':actual!==undefined?'change':'value')
   ],assertion?'Python raised AssertionError. Step forward to see whether the program catches it or exits.':
    'Compare expected and actual values. Use the return events to see which cases catch a bug.');
  }
 }
 const returning=event==='return'||event==='pause';
 const back=prior?.[1]==='return'&&prior[2].length>stack.length;
 const value=returning?detail:event==='exception'?detail:event==='unwind'?'Unwinding':event==='end'?output:back?prior[5]:binding;
 const label=returning?event==='pause'?'Suspended':'Return value':error?'Exception':event==='end'?'Last output':back?'Received from '+scope(prior[2].at(-1)):'Local preview';
 return result((kind==='test'?'Inside the run':'Call flow')+' · '+where(frame),[
  tile('Caller',caller),tile('Active',active+' · L'+line,'active'),tile(label,value,error?'error':'change')
 ],error?'Follow the exception through the recorded frames.':returning?'Inspect the value leaving '+active+' and follow it back to the caller.':
  event==='end'?'Revisit a return event to see which helper produced each value.':
  'Follow each call and its return. The caller waits while the active function runs.');
}

