// A model uses a few meaningful checkpoints. Only Python supplies the outcome.
const value=(key,v,h=.92)=>[key,String(v),h,'base'];
const active=(key,v,h=1.32)=>[key,String(v),h,'active'];
const result=(key,v,h=1.62)=>[key,String(v),h,'result'];
const idle=(key,v='·')=>[key,String(v),.32,'quiet'];
const stage=(line,text,...nodes)=>[line,text,nodes];
const flow=(line,text,...nodes)=>[line,text,nodes,nodes.slice(1).map((_,i)=>[i,i+1])];
function pair(title,question,names,model){
 const cases=names.map((name,i)=>{
  const [answer,lines,...steps]=model(!!i);
  return {name,answer:String(answer),code:lines.join('\n'),steps};
 });
 return {title,question,cases,choices:cases.map(c=>c.answer).sort()};
}
function formula(title,question,names,model){
 return pair(title,question,names,b=>{
  const [expr,answer,inputs,reason,parts,final]=model(b);
  return [answer,['# '+title,'print('+expr+')'],
   stage(2,title==='A sign at the gate'?'Read the expression inside print. Are quotation marks present?':'Read the operands. Which operation happens first?',...inputs),
   stage(2,reason,...parts),
   flow(2,final,...parts,result('print',answer))];
 });
}
const bool=v=>v?'True':'False';
const list=(xs,j=-1)=>xs.map((v,i)=>(j===i?active:value)('index '+i,v,typeof v==='number'?.4+v*.18:1));
export default {
 'py-first-program':formula('A sign at the gate','What appears on the sign?',['Print the text','Print the sum'],b=>[
  b?'4 + 2':'"4 + 2"',b?'6':'4 + 2',b?[value('left',4),active('operator','+'),value('right',2)]:[active('one string','"4 + 2"')],
  b?'Without quotes, Python adds two numbers.':'Quotes enclose the entire message, including the plus sign.',
  [active(b?'number':'text',b?6:'4 + 2')],'Print writes the evaluated value. The quotation marks belong to the source.']),
 'py-numbers-calculations':formula('Packing fruit','How many pieces are counted?',['One extra overall','One extra per box'],b=>[
  b?'3 * (4 + 1)':'3 * 4 + 1',b?15:13,[value('boxes',3),value('in each',4),active('extra',1)],
  b?'Parentheses put one extra in each box.':'Multiplication counts the boxed fruit first.',
  b?[value('boxes',3),active('per box',5)]:[active('boxed',12),value('loose',1)],
  b?'Three groups of five make fifteen.':'A single loose piece joins twelve boxed pieces.']),
 'py-number-operators':formula('Seats in rows','Which count reaches the console?',['Complete rows','Spare seats'],b=>[
  b?'14 % 4':'14 // 4',b?2:3,[value('seats',14),active('row size',4)],
  'Fill rows of four. Two seats cannot complete a fourth row.',
  [value('row 1',4),value('row 2',4),value('row 3',4),active('spare',2,.46)],
  b?'Remainder counts the ungrouped seats.':'Floor division counts the full rows here.']),
 'py-text-strings':formula('Joining route labels','Is there a gap in the route name?',['No separator','Include a space'],b=>[
  b?'"Bay " + "7"':'"Bay" + "7"',b?'Bay 7':'Bay7',[value('left',b?'Bay␣':'Bay'),value('right','7')],
  'Joining preserves the characters inside the quotes. ␣ marks a space.',
  [active('prefix',b?'Bay␣':'Bay'),active('suffix','7')],'Python inserts no additional characters.']),
 'py-variables':pair('Two labels on a counter','Which value does the display read?',['Read the old label','Read the new label'],b=>[
  b?7:5,['stock = 5','saved = stock','stock += 2','print('+(b?'stock':'saved')+')'],
  flow(1,'Stock refers to the initial number.',active('stock','→ A'),value('A',5)),
  [2,'Both names refer to the same number.',[value('stock','A'),value('A',5),active('saved','A')],[[0,1],[2,1]]],
  [3,'Integers cannot change in place. Only stock is rebound.',[value('saved','A'),value('A',5),active('stock','B'),result('B',7)],[[0,1],[2,3]]],
  flow(4,'Follow the name used by print.',active('read',b?'stock':'saved'),result('display',b?7:5))]),
 'py-ask-user':pair('A response with spaces','How many characters survive?',['Keep the reply','Trim the ends'],b=>[
  b?3:5,['# Simulated keyboard reply','reply = " Ada "','print(len(reply'+(b?'.strip()':'')+'))'],
  stage(2,'Here a literal stands in for a line of input. Each ␣ marks one space.',...list(['␣','A','d','a','␣'])),
  stage(3,b?'Strip returns new text with the outer spaces removed.':'The response includes both spaces.',...list(b?['A','d','a']:['␣','A','d','a','␣'],0)),
  flow(3,'Length counts every remaining character.',active('text',b?'Ada':'␣Ada␣'),result('length',b?3:5))]),
 'py-convert-input':pair('Digits or a quantity?','What does doubling produce?',['Keep text','Convert first'],b=>[
  b?'8':'0404',['raw = "04"','item = '+(b?'int(raw)':'raw'),'print(item * 2)'],
  stage(1,'The first zero is a character in this response.',...list(['0','4'])),
  flow(2,b?'Conversion interprets the digits as one integer.':'Assignment keeps the string unchanged.',value('raw','04'),active('type',b?'int':'str')),
  flow(3,b?'Numeric multiplication doubles four.':'String multiplication repeats both characters.',value('item',b?'4':'04'),active('×',2),result('output',b?'8':'0404'))]),
 'py-first-mini-program':pair('Painting a fence','How many panels need paint?',['No gate','One gate'],b=>[
  b?11:12,['sections = int("3")','panels = sections * 4','gates = '+Number(b),'print(panels - gates)'],
  stage(1,'The input is converted before the calculation.',active('sections',3)),
  stage(2,'Each section has four panels.',value('A',4),value('B',4),value('C',4)),
  flow(4,'Subtract only the panels replaced by gates.',value('panels',12),active('gates',Number(b)),result('paint',b?11:12))]),
 'py-comparisons':pair('Exactly at the limit','Can the bag pass the weight check?',['Strictly less','Allow equality'],b=>[
  bool(b),['mass = 8','limit = 8','print(mass '+(b?'<=':'<')+' limit)'],
  stage(1,'A bag weighs eight kilos.',value('mass',8,1.6),idle('limit')),
  stage(2,'The two equal heights show a boundary case.',value('mass',8,1.6),active('limit',8,1.6)),
  flow(3,b?'The second symbol includes equal weights.':'A tie fails a strict comparison.',active('test',b?'8 ≤ 8':'8 < 8'),result('passes',bool(b)))]),
 'py-boolean-logic':pair('Does the second test run?','Does this expression print True?',['Stop at False','Try the backup'],b=>[
  bool(b),['key = False','backup = True','print(key '+(b?'or':'and')+' backup)'],
  stage(1,'The first permission is absent.',active('key','False'),idle('backup')),
  stage(2,'A backup is available. The operator decides whether to consult it.',value('key','False'),value('backup','True')),
  stage(3,b?'Or needs the second operand when the first is false.':'And stops at the false first operand.',value('key','False'),b?active('backup','True'):idle('skipped'),result('answer',bool(b)))]),
 'py-if-else':pair('A split in the route','Which platform is selected?',['Before noon','At noon'],b=>[
  b?'B':'A',['hour = '+(b?12:11),'if hour < 12:','    track = "A"','else:','    track = "B"','print(track)'],
  stage(1,'The clock supplies a single hour.',value('hour',b?12:11),idle('A'),idle('B')),
  [2,'Noon is the boundary. A strict comparison excludes it.',[active('before 12',bool(!b)),b?idle('A'):active('A','go'),b?active('B','go'):idle('B')],[[0,b?2:1]]],
  flow(6,'Only the selected assignment reaches print.',value('track',b?'B':'A'),result('platform',b?'B':'A'))]),
 'py-elif-decisions':pair('The first matching range','Which rate applies to a 16-year-old?',['Narrow test first','Broad test first'],b=>[
  b?'junior':'teen',['age = 16','if age < '+(b?20:18)+':','    rate = "'+(b?'junior':'teen')+'"','elif age < '+(b?18:20)+':','    rate = "'+(b?'teen':'junior')+'"','else:','    rate = "adult"','print(rate)'],
  stage(1,'Both limits exceed this age. Does Python use both?',value('age',16),value('limit 1',b?20:18),value('limit 2',b?18:20)),
  stage(2,'The first comparison already succeeds.',active('test 1','True'),idle('test 2'),idle('else')),
  flow(8,'Later branches are skipped once a match wins.',value('chosen','first'),result('rate',b?'junior':'teen'))]),
 'py-while-loops':pair('The last jump','Where does the counter stop?',['Jump by two','Jump by four'],b=>{
  const d=b?4:2,steps=[stage(1,'The condition is checked before every jump.',active('position',0,.3),value('target',5,1.6))];
  let x=0;
  while(x<5){x+=d;steps.push(stage(3,'The previous value was below five. Advance by '+d+' and check again.',active('position',x,.35+x*.25),value('target',5,1.6)))}
  return [x,['x = 0','while x < 5:','    x += '+d,'print(x)'],...steps,flow(4,'The first value at or above the limit ends the repetition.',value('x',x),result('stop',x))];
 }),
 'py-decisions-and-loops':pair('Filter during a count','How many numbers enter the total?',['Include the middle','Skip the middle'],b=>[
  b?2:3,['count = 0','for n in [1, 2, 3]:','    if n '+(b?'!=':'<=')+' '+(b?2:3)+':','        count += 1','print(count)'],
  stage(1,'The list has three candidates. The count starts at zero.',...list([1,2,3]),idle('count',0)),
  ...[1,2,3].map(n=>stage(b&&n===2?3:4,b&&n===2?'The condition fails. The count stays fixed.':'This candidate contributes one.',...list([1,2,3],n-1),active('count',n-(b&&n>1?1:0)))),
  stage(5,'The loop has ended. Only successful tests contributed.',result('total',b?2:3))]),
 'py-lists-indexing':pair('Count from either edge','Which station is selected?',['From the left','From the right'],b=>[
  b?'Port':'Bay',['stops = ["Bay", "Hill", "Port"]','i = '+(b?-1:0),'print(stops[i])'],
  stage(1,'A list preserves insertion order.',...list(['Bay','Hill','Port'])),
  stage(2,b?'The rightmost item has index −1.':'The first position starts at zero.',...['Bay','Hill','Port'].map((n,i)=>(i===(b?2:0)?active:value)(String(b?i-3:i),n))),
  flow(3,'One lookup retrieves one element.',value('index',b?-1:0),result('stop',b?'Port':'Bay'))]),
 'py-list-traversal':pair('One visit per reading','What is the final reading?',['Add a unit','Double each'],b=>[
  b?10:6,['data = [2, 5]','out = []','for x in data:','    out.append(x '+(b?'* 2':'+ 1')+')','print(out[-1])'],
  stage(2,'The output starts empty.',...list([2,5]),idle('out','[]')),
  flow(4,'The first visit appends a transformed value.',value('x',2),active('out[0]',b?4:3)),
  stage(4,'Append adds one value at the end.',value('out[0]',b?4:3),active('out[1]',b?10:6)),
  flow(5,'Negative one reads from the right edge.',value('index',-1),result('last',b?10:6))]),
 'py-list-slices-methods':pair('A movable slice','What does the slice sum to?',['Stop at 3','Stop at 4'],b=>[
  b?12:6,['xs = [1, 2, 4, 6]','part = xs[1:'+(b?4:3)+']','print(sum(part))'],
  stage(1,'Positions start at zero. Heights follow the numeric values.',...list([1,2,4,6])),
  stage(2,'The first position is included. The stop position is excluded.',...[1,2,4,6].map((v,i)=>(i>0&&i<(b?4:3)?active:idle)('index '+i,v,.4+v*.18))),
  stage(3,'Only the selected entries contribute to the sum.',value('first',2),value('second',4),...(b?[value('third',6)]:[]),result('sum',b?12:6))]),
 'py-tuples-unpacking':pair('Match positions to names','What does height receive?',['Width first','Height first'],b=>[
  b?8:3,['size = (8, 3)',(b?'height, width':'width, height')+' = size','print(height)'],
  stage(1,'The pair holds two dimensions.',value('slot 0',8,2),value('slot 1',3,.75)),
  [2,'Unpacking follows positions. Variable spelling does not choose the order.',[value('slot 0',8),active(b?'height':'width',8),value('slot 1',3),active(b?'width':'height',3)],[[0,1],[2,3]]],
  stage(3,'The second line determines which dimension is printed.',result('height',b?8:3,b?2:.75))]),
 'py-dictionaries-keys':pair('Replace or extend?','How many keys remain?',['Reuse a key','Add a key'],b=>[
  b?3:2,['cost = {"tea": 3, "jam": 5}','cost["'+(b?'fig':'jam')+'"] = 4','print(len(cost))'],
  stage(1,'The initial keys identify two entries.',value('tea',3),value('jam',5)),
  stage(2,b?'Fig has no entry, so the dictionary grows.':'The existing jam entry receives a new value.',value('tea',3),...(b?[value('jam',5)]:[]),active(b?'fig':'jam',4)),
  stage(3,'Length counts keys, independent of prices.',result('keys',b?3:2))]),
 'py-dictionary-iteration':pair('Choose a view','What does the loop add?',['Visit keys','Visit values'],b=>[
  b?16:3,['bins = {1: 7, 2: 9}','total = 0','for x in bins.'+(b?'values':'keys')+'():','    total += x','print(total)'],
  stage(1,'Both key and quantity are numbers. Which view supplies x?',value('key 1',7),value('key 2',9)),
  flow(4,'The first visit contributes '+(b?'the quantity.':'the key.'),active('x',b?7:1),value('total',b?7:1)),
  flow(4,'The second visit adds another number from that same view.',value('prior',b?7:1),active('x',b?9:2),result('total',b?16:3))]),
 'py-sets-membership':pair('One membership per tag','How many tags remain?',['Repeat blue','Add gold'],b=>[
  b?3:2,['tags = {"red", "blue"}','tags.add("'+(b?'gold':'blue')+'")','print(len(tags))'],
  stage(1,'Positions in this diagram carry no order.',value('member','red'),value('member','blue')),
  stage(2,b?'Gold is new, so it adds a member.':'Blue is already present. The size stays the same.',value('member','red'),...(b?[value('member','blue')]:[]),active('added?',b?'gold':'blue')),
  stage(3,'Count distinct values.',result('size',b?3:2))]),
 'py-set-operations':pair('Two audiences','How many names survive?',['Shared members','Either group'],b=>[
  b?3:1,['a = {"Jo", "Sam"}','b = {"Sam", "Mei"}','print(len(a '+(b?'|':'&')+' b))'],
  stage(1,'Place the first two names in group A.',value('A','Jo'),value('A','Sam')),
  stage(2,'Sam occurs in both groups.',value('only A','Jo'),active('both','Sam'),value('only B','Mei')),
  stage(3,b?'Union keeps each distinct name once.':'Intersection keeps only names shared by both.',...(b?[result('only A','Jo')]:[]),result('both','Sam'),...(b?[result('only B','Mei')]:[]))]),
 'py-comprehensions':pair('Filter then transform','Which list is built?',['Keep small values','Keep large values'],b=>[
  b?'[9, 16]':'[1, 4]',['xs = [1, 2, 3, 4]','out = [x*x for x in xs if x '+(b?'> 2':'<= 2')+']','print(out)'],
  stage(1,'Each source item is considered once.',...list([1,2,3,4])),
  stage(2,'Only the highlighted values reach the multiplication.',...[1,2,3,4].map(x=>((x>2)===b?active:idle)('x',x))),
  stage(3,'Each retained value becomes its square, in source order.',result('out[0]',b?9:1),result('out[1]',b?16:4))]),
 'py-collections-capstone':pair('Count observations or categories','What goes into the report?',['Keep duplicates','Deduplicate'],b=>[
  b?2:3,['data = [3, 3, 8, 1]','valid = [n for n in data if n >= 3]','rows = '+(b?'set(valid)':'valid'),'print(len(rows))'],
  stage(1,'One measurement occurs twice.',...list([3,3,8,1])),
  stage(2,'The threshold retains both copies of three.',...list([3,3,8])),
  stage(3,b?'Equal members merge in a set.':'The list preserves every qualifying reading.',...list(b?[3,8]:[3,3,8])),
  stage(4,'Length now answers a different question for each collection.',result('report',b?2:3))]),
 'py-function-definition-call':pair('Calling the same body again','How many dots are returned in total?',['One call','Two calls'],b=>[
  b?2:1,['def dot():','    return "."','marks = dot()'+(b?' + dot()':''),'print(len(marks))'],
  stage(1,'Defining dot prepares a body. It has not returned a character yet.',value('dot','ready'),idle('calls',0)),
  flow(2,'Each invocation returns one new character.',active('call 1','dot()'),result('return','.')),
  stage(3,b?'A second invocation supplies another character.':'One call supplies the whole string.',active('marks',b?'..':'.')),
  stage(4,'Count the characters in marks.',result('length',b?2:1))]),
 'py-function-parameters':pair('Route arguments by name','Which direction is printed?',['Positional','Reverse by name'],b=>[
  b?'W-E':'E-W',['def route(start, end):','    return start + "-" + end','print(route('+(b?'end="E", start="W"':'"E", "W"')+'))'],
  stage(1,'Two parameters describe the direction.',idle('start'),idle('end')),
  stage(3,b?'The keywords decide where each argument lands.':'The first argument binds to the first parameter.',active('start',b?'W':'E'),active('end',b?'E':'W')),
  flow(2,'The return expression reads start before end.',value('start',b?'W':'E'),result('route',b?'W-E':'E-W'))]),
 'py-default-arguments':pair('An omitted argument','What is the final charge?',['Default fee','Free delivery'],b=>[
  b?6:8,['def charge(cost, fee=2):','    return cost + fee','print(charge(6'+(b?', 0':'')+'))'],
  stage(1,'The default is defined once for fee.',idle('cost'),value('default',2)),
  stage(3,b?'Zero is explicitly supplied.':'No second argument was provided.',value('cost',6),active('fee',b?0:2)),
  flow(2,'The body adds the bound values.',value('cost',6),active('fee',b?0:2),result('charge',b?6:8))]),
 'py-return-values':pair('Falling off the end','What value reaches the caller?',['Return the product','Omit return'],b=>[
  b?'None':'12',['def area():','    size = 3 * 4',...(b?[]:['    return size']),'answer = area()','print(answer)'],
  stage(1,'A call will create a local name.',value('area','ready'),idle('answer')),
  stage(2,'Size exists inside the call.',active('size',12),idle('answer')),
  flow(b?3:4,b?'Reaching the end implicitly returns None.':'Return transfers the numeric value back.',value('local',12),result('answer',b?'None':12))]),
 'py-function-builtins':pair('Choose the reduction','Which value represents the readings?',['Largest','Total'],b=>[
  b?13:7,['values = [2, 7, 4]','combine = '+(b?'sum':'max'),'print(combine(values))'],
  stage(1,'Heights show the three readings.',...list([2,7,4])),
  stage(2,b?'Sum will use every entry.':'Max will keep the largest entry.',active('combine',b?'sum':'max'),...list([2,7,4])),
  stage(3,b?'Add all three readings.':'The middle reading is the largest.',result('result',b?13:7))]),
 'py-function-decomposition':pair('The order of two helpers','What does the outside call return?',['Add then double','Double then add'],b=>[
  b?9:10,['def double(x): return x * 2','def add(x): return x + 1','print('+(b?'add(double(4))':'double(add(4))')+')'],
  stage(3,'The innermost call receives four.',value('input',4),idle('inner'),idle('outer')),
  flow(b?1:2,'The inner result becomes the argument of the second call.',value('input',4),active(b?'double':'add',b?8:5)),
  flow(b?2:1,'The outer call completes the calculation.',value('inner',b?8:5),result(b?'add':'double',b?9:10))]),
 'py-lambdas-key':pair('Sort by a computed key','Which word comes first?',['First letter','Last letter'],b=>[
  b?'tea':'fig',['words = ["tea", "fig", "nut"]','key = lambda s: s['+(b?-1:0)+']','print(sorted(words, key=key)[0])'],
  stage(1,'The source order is fixed.',...list(['tea','fig','nut'])),
  stage(3,'Sort compares these key values and carries the words with them.',...['tea','fig','nut'].map(w=>active(w,w.at(b?-1:0)))),
  stage(3,'The smallest key supplies the first word.',result('first',b?'tea':'fig'))]),
 'py-functions-capstone':pair('Charge per trip or per order','How much is due?',['Fee per trip','Fee once'],b=>[
  b?10:12,['def fare(n): return n + 2','trips = [3, 5]','bill = '+(b?'fare(sum(trips))':'sum(fare(t) for t in trips)'),'print(bill)'],
  stage(2,'The same two trips are used in both policies.',value('trip 1',3),value('trip 2',5)),
  stage(3,b?'Combine trips before calling fare.':'Each trip passes through fare separately.',...(b?[active('combined',8)]:[active('fare 1',5),active('fare 2',7)])),
  flow(4,'Each invocation adds two to the bill.',value('base',8),active('fees',b?2:4),result('bill',b?10:12))])
};
