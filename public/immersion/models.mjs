// Only these closed, parameterized programs are instrumented. Each probe runs
// immediately after the statement or just before leaving the indicated frame.
export const labs={
 'py-copying-aliases':{
  title:'Object identity',cases:['Shared list','Shallow copy','Rebind'],
  question:'What will items[0] contain at the end?',choices:['tea','mint'],
  goal:'Keep the original shopping list intact. Which edit changes the list itself, and which only changes a name?',
  build(k){
   const assign=k===1?'items.copy()':'items';
   return [
    ['items = ["tea", "rice"]','snap(1, items=items)'],
    ['alias = '+assign,'snap(2, items=items, alias=alias)'],
    [k===2?'alias = ["mint", "rice"]':'alias[0] = "mint"','snap(3, items=items, alias=alias)'],
    ['separate = items.copy()','snap(4, items=items, alias=alias, separate=separate)'],
    ['separate[1] = "bread"','snap(5, items=items, alias=alias, separate=separate)'],
    ['print(items[0])','snap(6, items=items, alias=alias, separate=separate)']
   ];
  },
  probe:`objects = []
def identify(value):
    for i, saved in enumerate(objects):
        if value is saved:
            return i
    objects.append(value)
    return len(objects)-1
def snap(line, **names):
    ids = {name: identify(value) for name, value in names.items()}
    frames.append(dict(line=line, names=ids, lists=[list(v) for v in objects]))`,
  kind:'lists'
 },
 'py-function-scope':{
  title:'Stack & scope',cases:['Local price','Global price','New argument'],
  question:'What will print(price) display outside the functions?',choices:['10','22','32'],
  goal:'A tax adjustment unexpectedly changes a shared price. Find which binding the assignment targets, then remove the side effect.',
  build(k){
   const global=k===1;
   const lines=[
    ['price = 10','snap(1)'],
    ['def add_tax(value):','    snap(2)'],
    ...(global?[['    global price']]:[]),
    ['    price = value + 2','    snap(LINE)'],
    ['    return price','    snap(LINE, price)'],
    ['def quote(price):','    snap(LINE)'],
    ['    result = add_tax(price)','    snap(LINE)'],
    ['    return result','    snap(LINE, result)'],
    ['total = quote('+(k===2?30:20)+')','snap(LINE)'],
    ['print(price)','snap(LINE)']
   ];
   return lines.map(([s,p],i)=>[s,p?.replace('LINE',i+1)]);
  },
  probe:`import sys
def snap(line, returning=None):
    f = sys._getframe(1)
    stack = []
    while f:
        values = {k:v for k,v in f.f_locals.items() if k in ('price','value','result','total')}
        stack.append(dict(name=f.f_code.co_name, values=values))
        if f.f_code.co_name == '<module>':
            break
        f = f.f_back
    frames.append(dict(line=line, stack=stack, returning=returning))`,
  kind:'stack'
 },
 'py-for-loops':{
  title:'Nested iteration',cases:['Row first','Column first','Skip diagonal'],
  question:'How many times will visits increase?',choices:['6','9','12'],
  goal:'Find the first cell where swapping the loops changes visit order. Explain why skipping a cell changes the count.',
  build(k){
   const outer='for row in range(3):',inner='for col in range(4):';
   const skip=k===2;
   return [
    ['visits = 0','snap(1, visits)'],
    [k===1?inner:outer],['    '+(k===1?outer:inner)],
    ...(skip?[['        if row == col:'],['            continue','            snap(5, visits, row, col, True)']]:[]),
    ['        visits += 1','        snap('+(skip?6:4)+', visits, row, col)'],
    ['print(visits)','snap('+(skip?7:5)+', visits)']
   ];
  },
  probe:`def snap(line, count, row=None, col=None, skipped=False):
    frames.append(dict(line=line, count=count, row=row, col=col, skipped=skipped))`,
  kind:'grid'
 }
};
export function program(id,k){
 const lab=labs[id];
 if(!Object.hasOwn(labs,id)||!Number.isInteger(k)||!lab.cases[k])throw Error('Unknown experiment');
 const rows=lab.build(k);
 const instrumented=rows.flatMap(([line,probe])=>{
  if(!probe)return [line];
  return /^(return |continue)/.test(line.trim())?[probe,line]:[line,probe];
 });
 return {source:rows.map(r=>r[0]).join('\n'),
  code:['import json','frames = []',lab.probe,...instrumented,'print(json.dumps(frames))'].join('\n')};
}
// Execute each fixed case with fresh globals. Each program emits its own
// output line and JSON line. The worker remains isolated from scratchpad code.
export function batch(id){
 return labs[id].cases.map((_,k)=>'exec('+JSON.stringify(program(id,k).code)+', {})').join('\n');
}
export function unpack(id,stdout){
 const lines=stdout.trim().split('\n');
 if(lines.length!==2*labs[id].cases.length)throw Error('Incomplete Python experiment');
 return labs[id].cases.map((_,k)=>readTrace(id,k,lines.slice(2*k,2*k+2).join('\n')));
}
export function readTrace(id,k,stdout){
 const [answer,json,...extra]=stdout.trim().split('\n'),frames=JSON.parse(json),lab=labs[id];
 const size=program(id,k).source.split('\n').length;
 if(extra.length||!lab.choices.includes(answer)||!Array.isArray(frames)||!frames.length||frames.length>20||
    frames.some(f=>!Number.isInteger(f.line)||f.line<1||f.line>size||
     (lab.kind==='grid'?!Number.isInteger(f.count):!Array.isArray(f[lab.kind]))))throw Error('Unexpected Python trace');
 return {answer,frames};
}
