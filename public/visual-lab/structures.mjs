// A step names the relevant source line. Several lines can run between steps.
// Heights encode a count, a magnitude or an emphasized stage of the operation.
const base = (key,value,h=.72) => [key,String(value),h,'base'];
const focus = (key,value,h=1.35) => [key,String(value),h,'active'];
const result = (key,value,h=1.75) => [key,String(value),h,'result'];
const warn = (key,value,h=.45) => [key,String(value),h,'warn'];
const step = (line,text,nodes,edges=[]) => [line,text,nodes,edges];
function compare(title,question,names,describe){
 const cases = names.map((name,k)=>({name,...describe(Boolean(k))}));
 const choices = cases.map(c=>c.answer).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 return {title,question,choices,cases};
}

export default {
 // Unit 07 · objects and protocols
 'py-classes-objects':compare('Two independent tanks','How much water is in east after the refill?',['Fill west','Fill east'],east=>{
  const receiver=east?'east':'west', water=(a,b)=>[focus('east',a,a/4),base('west',b,b/4)];
  return {
   code:`class Tank:
    def __init__(self):
        self.litres = 3
    def refill(self):
        self.litres += 5
east, west = Tank(), Tank()
${receiver}.refill()
print(east.litres)`,answer:east?'8':'3',
   steps:[
    step(6,'Each construction creates a separate tank holding three litres. Height represents stored water.',water(3,3)),
    step(7,`The receiver is ${receiver}. Inside refill, self refers to just that tank.`,[...water(3,3),focus('self',receiver)],[[2,east?0:1]]),
    step(5,`Only ${receiver} gains five litres. The two instances share a method, but each owns its own litres field.`,water(east?8:3,east?3:8)),
    step(8,'Read the east tank regardless of which one was refilled.',[result('east',east?8:3,east?2:.75),base('west',east?3:8,east ? .75 : 2)])
   ]};
 }),
 'py-object-composition':compare('A camera and its lens','Which focal length does the camera report?',['Adjust attached lens','Adjust spare'],spare=>{
  const target=spare?'spare':'zoom',end=spare?24:50;
  return {
   code:`class Lens:
    mm = 24
class Camera:
    def __init__(self, lens):
        self.lens = lens
zoom, spare = Lens(), Lens()
cam = Camera(zoom)
${target}.mm = 50
print(cam.lens.mm)`,answer:String(end),
   steps:[
    step(6,'Two lenses initially read the same class default in millimetres.',[base('zoom',24,1),base('spare',24,1)]),
    step(5,'The camera keeps a reference to zoom. Following this link is how it finds the lens.',[focus('cam.lens','zoom'),base('zoom',24,1),base('spare',24,1)],[[0,1]]),
    step(8,`The assignment gives ${target} an individual setting. The other lens still reads the class default.`,[base('cam.lens','zoom'),focus('zoom',end,end/25),base('spare',spare?50:24,spare?2:1)],[[0,1]]),
    step(9,'Read mm along the stored link. Changing a different lens cannot alter this path.',[focus('cam.lens','zoom'),result('zoom.mm',end,end/25)],[[0,1]])
   ]};
 }),
 'py-inheritance-basics':compare('Where lookup starts','Which label is found on visitor?',['Inherit the name','Shadow the name'],shadow=>({
  code:`class Bird:
    label = "Bird"
class Swift(Bird):
    ${shadow?'label = "Swift"':'pass'}
visitor = Swift()
print(visitor.label)`,answer:shadow?'Swift':'Bird',
  steps:[
   step(1,'Bird supplies a class attribute. Subclasses can find this attribute through their lookup order.',[base('Bird.label','Bird')]),
   step(4,shadow?'Swift defines its own label. Both classes now have a label.':'The subclass body adds no attributes of its own.',[focus('Swift.label',shadow?'Swift':'absent'),base('Bird.label','Bird')],[[0,1]]),
   step(5,'The new instance has no instance-level label, so this lookup begins with its class.',[focus('visitor','Swift'),base('Swift',shadow?'Swift':'no label'),base('Bird','Bird')],[[0,1]]),
   step(6,shadow?'Lookup stops at Swift. The parent keeps its original label.':'Swift has no label, so Python continues to Bird.',[base('visitor','Swift'),shadow?result('Swift','Swift'):warn('Swift','missing'),shadow?base('Bird','Bird'):result('Bird','Bird')],shadow?[[0,1]]:[[0,1],[1,2]])
  ]})),
 'py-method-overriding':compare('A louder signal','What does signal.sound() return?',['Use the parent','Extend the sound'],extend=>({
  code:`class Bell:
    def sound(self):
        return "ding"
class Chime(Bell):
    def sound(self):
        return super().sound() + "!"
signal = ${extend?'Chime':'Bell'}()
print(signal.sound())`,answer:extend?'ding!':'ding',
  steps:[
   step(7,'The same call site can receive different kinds of signal.',[focus('signal',extend?'Chime':'Bell')]),
   step(8,extend?'Chime provides the first matching method. It asks the next class in the lookup order for its sound.':'The receiver is a Bell. Python enters its sound method directly.',[focus('call','sound'),extend?focus('Chime','super()'):base('Chime','unused'),base('Bell','sound')],extend?[[0,1],[1,2]]:[[0,2]]),
   step(3,extend?'The parent returns a plain sound to the waiting method.':'The parent returns its plain sound to the print call.',[focus('Bell','ding'),base('caller',extend?'Chime':'print')],[[0,1]]),
   step(extend?6:8,extend?'Chime appends punctuation to the value it received.':'No override runs, so the original value goes straight to output.',[result('output',extend?'ding!':'ding')])
  ]})),
 'py-dataclasses':compare('Which fields count?','Will two badges compare equal after changing only the color?',['Compare all fields','Ignore color'],ignore=>({
  code:`from dataclasses import dataclass, field
@dataclass
class Badge:
    number: int
    color: str = field(compare=${ignore?'False':'True'})
a = Badge(7, "red")
b = Badge(7, "blue")
print(a == b)`,answer:ignore?'True':'False',
  steps:[
   step(5,ignore?'The generated equality check excludes color, although each badge still stores it.':'The generated equality check includes both fields.',[focus('number','compare'),ignore?warn('color','skip'):focus('color','compare')]),
   step(7,'Two distinct records have the same number but different colors.',[base('a.number',7),base('a.color','red'),base('b.number',7),base('b.color','blue')]),
   step(8,ignore?'Only the two numbers participate. Equal records can still be separate objects.':'The numbers match but the colors disagree. A single differing comparison field breaks equality.',[focus('number','7 = 7'),warn('color',ignore?'excluded':'red ≠ blue'),result('a == b',ignore?'True':'False')],ignore?[[0,2]]:[[0,2],[1,2]])
  ]})),
 'py-special-methods-protocols':compare('Which truth test wins?','What does bool(cart) return for a cart with two items?',['Length only','Explicit truth test'],custom=>({
  code:`class Cart:
    def __len__(self):
        return 2
${custom?'    def __bool__(self):\n        return False\n':''}cart = Cart()
print(bool(cart))`,answer:custom?'False':'True',
  steps:[
   step(2,'The cart reports two items through the length protocol.',[base('Cart','2 items'),focus('__len__',2)],[[0,1]]),
   step(custom?7:5,custom?'Python finds an explicit __bool__ method and uses it first.':'With no __bool__ method Python looks for a length.',[focus('bool','cart'),custom?focus('__bool__','found'):warn('__bool__','missing'),base('__len__',2)],custom?[[0,1]]:[[0,1],[1,2]]),
   step(custom?5:3,custom?'An explicit false result takes precedence, even with a positive length.':'The nonzero length makes this cart truthy.',[custom?base('__bool__','False'):base('__len__',2),result('bool(cart)',custom?'False':'True')],[[0,1]])
  ]})),
 // Unit 08 · iteration and advanced functions
 'py-iterators-next':compare('Two readers, one stream?','Which letter will the second reader consume?',['Reuse the cursor','Open a fresh cursor'],fresh=>({
  code:`letters = "AB"
first = iter(letters)
second = iter(${fresh?'letters':'first'})
next(first)
print(next(second))`,answer:fresh?'A':'B',
  steps:[
   step(2,'The first cursor is positioned before A.',[focus('first','before A'),base('index 0','A'),base('index 1','B')],[[0,1]]),
   step(3,fresh?'The string creates another iterator with a separate position.':'Calling iter on this iterator returns the same iterator.',[focus('first','cursor 1'),focus('second',fresh?'cursor 2':'cursor 1')]),
   step(4,fresh?'Only the first cursor advances to B.':'Consuming A updates the one cursor both names refer to.',[base('first','B next'),focus('second',fresh?'A next':'B next')]),
   step(5,'The next call reads the current item and moves the second reader forward.',[base('second',fresh?'cursor 2':'cursor 1'),result('letter',fresh?'A':'B')],[[0,1]])
  ]})),
 'py-custom-iterators':compare('The stop signal','What is the second call to next going to produce?',['One token','Two tokens'],two=>({
  code:`class Tokens:
    def __init__(self):
        self.left = ${two?2:1}
    def __iter__(self):
        return self
    def __next__(self):
        if self.left == 0:
            raise StopIteration
        self.left -= 1
        return "go"
it = iter(Tokens())
next(it)
print(next(it, "stop"))`,answer:two?'go':'stop',
  steps:[
   step(5,'The object is its own iterator. Its remaining tokens determine how many requests can succeed.',[focus('it.left',two?2:1,two?2:1)]),
   step(9,'The first request spends one token. The caller discards the returned word.',[base('spent',1,1),focus('left',two?1:0,two?1:.2)]),
   step(7,two?'The second check finds one remaining token.':'The second check finds an empty dispenser.',[focus('left == 0',two?'False':'True'),base('request',2)]),
   step(two?10:8,two?'The last token supplies another word. A later request would reach the default.':'StopIteration tells next to use its supplied default.',[base('left',0,.2),result('next',two?'go':'stop')],[[0,1]])
  ]})),
 'py-generators-yield':compare('Resume a suspended call','What value comes from the final next call?',['First request','Resume once'],resume=>({
  code:`def stages():
    level = 3
    yield level
    level += 4
    yield level
source = stages()
${resume?'next(source)\n':''}print(next(source))`,answer:resume?'7':'3',
  steps:[
   step(6,'Creating a generator prepares a suspended call. Its local level has no value yet.',[base('source','ready'),base('level','unset',.25)]),
   step(2,'The first request enters the body and creates the local level.',[focus('level',3,.8)]),
   step(3,'The first yield sends 3 to the caller and pauses with level preserved.',[base('level',3,.8),focus('yield',3,.8)],[[0,1]]),
   ...(resume?[step(4,'The next request resumes after yield, so the increment now runs.',[base('old level',3,.8),focus('level',7,1.9)],[[0,1]])]:[]),
   step(resume?8:7,resume?'The second yield supplies the value printed by the caller.':'The caller prints the first value. No request has reached the increment.',[result('printed',resume?7:3,resume?1.9:.8)])
  ]})),
 'py-generator-expressions':compare('When is a value read?','Which scaled number appears after factor changes?',['Lazy expression','Eager list'],eager=>({
  code:`factor = 2
scaled = ${eager?'[':'('}factor * x for x in [4]${eager?']':')'}
factor = 3
print(next(iter(scaled)))`,answer:eager?'8':'12',
  steps:[
   step(1,'The multiplication refers to a name outside the comprehension.',[focus('factor',2)]),
   step(2,eager?'The list computes its element while factor is still 2.':'The generator has an input iterator. Multiplication waits for a request.',[base('input',4),base('factor',2),focus('scaled',eager?'[8]':'pending',eager?1.5:.35)],eager?[[0,2],[1,2]]:[]),
   step(3,eager?'The stored number survives rebinding factor.':'The name factor now points to 3 before the expression reads it.',[focus('factor',3),base('scaled',eager?'[8]':'pending')]),
   step(4,eager?'Iteration reads the already computed number.':'The first request computes 3 times 4 using the current factor.',[base('factor used',eager?2:3),result('printed',eager?8:12,eager?1.4:2.1)],[[0,1]])
  ]})),
 'py-closures-nonlocal':compare('Which cell is shared?','What color does the reader see after the edit?',['Local assignment','Update enclosing name'],outer=>({
  code:`def palette():
    shade = "blue"
    def paint():
        ${outer?'nonlocal shade':'# local binding'}
        shade = "gold"
    def read():
        return shade
    return paint, read
paint, read = palette()
paint()
print(read())`,answer:outer?'gold':'blue',
  steps:[
   step(8,'The returned reader remembers the enclosing shade even after palette returns.',[focus('read','closure'),base('palette','blue')],[[0,1]]),
   step(5,outer?'The nonlocal declaration makes paint write to the enclosing cell.':'Without a nonlocal declaration, the assignment creates a local shade in paint.',[focus('paint',outer?'nonlocal':'gold'),base('palette',outer?'gold':'blue')],outer?[[0,1]]:[]),
   step(7,'The reader fetches the surviving cell after paint has returned.',[base('palette',outer?'gold':'blue'),result('read',outer?'gold':'blue')],[[0,1]])
  ]})),
 'py-decorators':compare('Order of wrappers','What does the fully decorated tag print?',['Brackets outside','Stars outside'],stars=>({
  code:`def surround(mark):
    def wrap(fn):
        return lambda: mark + fn() + mark
    return wrap
@surround("${stars?'*':'|'}")
@surround("${stars?'|':'*'}")
def tag():
    return "x"
print(tag())`,answer:stars?'*|x|*':'|*x*|',
  steps:[
   step(7,'At the center of the eventual call is the original function, which returns x.',[base('core','x')]),
   step(6,'When the function is defined, the decorator closest to it wraps the core first.',[base('core','tag'),focus('inner',stars?'bars':'stars')],[[0,1]]),
   step(5,'The upper decorator wraps the already decorated function. Its marks will be outermost.',[base('core','tag'),base('inner',stars?'bars':'stars',1.1),focus('outer',stars?'stars':'bars',1.8)],[[0,1],[1,2]]),
   step(9,'At call time, the inner function finishes first. Each returning wrapper adds its pair of marks.',[base('core','x'),base('inner',stars?'|x|':'*x*',1.1),result('returned',stars?'*|x|*':'|*x*|',1.8)],[[0,1],[1,2]])
  ]})),
 'py-lazy-pipeline-capstone':compare('How much input is consumed?','Which raw number remains next in the source?',['Request one result','Request two'],two=>({
  code:`source = iter([1, 4, 5, 8])
kept = (x for x in source if x > 2)
costs = (x + 1 for x in kept)
next(costs)
${two?'next(costs)\n':''}print(next(source))`,answer:two?'8':'5',
  steps:[
   step(3,'Building both stages leaves the cursor at the first raw value.',[base('source','1 4 5 8'),base('keep > 2','waiting'),base('add 1','waiting')],[[0,1],[1,2]]),
   step(4,'The first demand rejects 1. The filter keeps pulling until something qualifies.',[base('raw',1),warn('filter','reject'),base('cost','waiting')],[[0,1]]),
   step(4,'The filter passes 4. The last stage produces 5 and pauses the pipeline.',[base('raw',4),focus('kept',4),result('cost',5)],[[0,1],[1,2]]),
   ...(two?[step(5,'Demand for another cost consumes the raw 5 and produces 6.',[base('raw',5),focus('kept',5),result('cost',6)],[[0,1],[1,2]])]:[]),
   step(two?6:5,'The final request bypasses both stages and reads directly from the source.',[focus('source',two?'8':'5 8'),result('printed',two?8:5)],[[0,1]])
  ]})),
 // Unit 09 · algorithms and data structures
 'py-complexity-intuition':compare('Counting possible pairs','How many times does the inner loop body run?',['Three students','Four students'],four=>{
  const n=four?4:3, count=n*(n-1)/2;
  const bars=k=>Array.from({length:n},(_,i)=>i<k?base(`i = ${i}`,n-1-i,.25+.6*(n-1-i)):focus(`i = ${i}`,'waiting',.25));
  return {
   code:`n = ${n}
pairs = 0
for i in range(n):
    for j in range(i + 1, n):
        pairs += 1
print(pairs)`,answer:String(count),
   steps:[
    step(2,'Each student gets one column. Its height will show how many later partners remain for that student.',bars(0)),
    ...Array.from({length:n},(_,i)=>step(i===n-1?4:5,i===n-1?'The final student has no later partner. The empty range adds nothing.':`At i = ${i}, the inner range contributes ${n-i-1} new pair${n-i===2?'':'s'}. Earlier partners have already been counted.`,bars(i+1))),
    step(6,'Sum the column counts. Adding a fourth person creates three new pairs, one with each earlier person.',[base('students',n),result('pairs',count,count/3)],[[0,1]])
   ]};
 }),
 'py-arrays-dynamic-lists':compare('Cost of removing a slot','How many existing entries move to new indexes?',['Remove from front','Remove from end'],end=>({
  code:`seats = ["K", "L", "M", "N"]
before = seats.copy()
seats.pop(${end?'-1':'0'})
shifted = [s for i, s in enumerate(seats) if before[i] != s]
print(len(shifted))`,answer:end?'0':'3',
  steps:[
   step(2,'Each unique letter occupies one slot. The copy keeps a snapshot of the old order.',[base('slot 0','K'),base('slot 1','L'),base('slot 2','M'),base('slot 3','N')]),
   step(3,end?'Removing N leaves no elements to its right.':'Removing K makes every following letter slide one slot left.',(end?'KLM':'LMN').split('').map((s,i)=>focus(`slot ${i}`,s))),
   step(4,'Compare each remaining letter with its old slot. Unique labels make every index change visible.',[base('before','K L M N'),focus('after',end?'K L M':'L M N'),focus('shifted',end?'none':'L M N')],[[0,2],[1,2]]),
   step(5,'This count describes the shifts caused by removal. The demonstration also scans the list to measure them.',[result('moves',end?0:3,end ? .2 : 1.8)])
  ]})),
 'py-linked-lists':compare('Splice a route','Which stop is two links beyond the head?',['Keep the middle stop','Bypass the middle'],bypass=>({
  code:`class Stop:
    def __init__(self, name, link=None):
        self.name, self.link = name, link
tail = Stop("D")
middle = Stop("B", Stop("C", tail))
head = Stop("A", middle)
${bypass?'head.link = middle.link':'# Keep the original route'}
print(head.link.link.name)`,answer:bypass?'D':'C',
  steps:[
   step(5,'The middle stop points through C to the tail. Arrows represent link fields.',[base('middle','B'),base('next','C'),base('tail','D')],[[0,1],[1,2]]),
   step(6,'The head now reaches the whole chain.',[focus('head','A'),base('middle','B'),base('next','C'),base('tail','D')],[[0,1],[1,2],[2,3]]),
   step(bypass?7:8,bypass?'The new head link skips B. The name middle still keeps B reachable.':'Following the first link takes you from A to B.',[base('head','A'),bypass?warn('middle','B'):focus('middle','B'),bypass?focus('next','C'):base('next','C'),base('tail','D')],[[0,bypass?2:1],[1,2],[2,3]]),
   step(8,'Count links from the head. The starting stop itself costs zero links.',[base('0 links','A'),base('1 link',bypass?'C':'B',1.1),result('2 links',bypass?'D':'C')],[[0,1],[1,2]])
  ]})),
 'py-hash-tables':compare('Equal keys in a dictionary','How many entries remain after the second assignment?',['Integer and text','Integer and boolean'],bool=>({
  code:`rates = {1: "low"}
key = ${bool?'True':'"1"'}
rates[key] = "high"
print(len(rates))`,answer:bool?'1':'2',
  steps:[
   step(1,'The dictionary has one integer key.',[focus('int','1'),base('value','low')],[[0,1]]),
   step(2,bool?'True and 1 compare equal and have equal hashes. They designate the same dictionary entry.':'A string containing 1 and the integer 1 compare unequal. They can coexist as keys.',[base('int','1'),focus(bool?'bool':'str',bool?'True':'"1"'),focus('equal?',bool?'yes':'no')],[[0,2],[1,2]]),
   step(3,bool?'The second assignment replaces the old value.':'The second assignment creates a distinct entry.',bool?[base('int','1'),focus('value','high')]:[base('int','1'),base('value','low'),focus('str','"1"'),focus('value','high')],bool?[[0,1]]:[[0,1],[2,3]]),
   step(4,'Length counts distinct keys. Assigning a value twice need not increase the count.',[result('entries',bool?1:2,bool?1:2)])
  ]})),
 'py-stacks':compare('Matching brackets','Does the next closer match the most recent opener?',['Close square','Close round'],round=>({
  code:`stack = []
stack.append("(")
stack.append("[")
closer = "${round?')':']'}"
expect = {"]": "[", ")": "("}
print(stack.pop() == expect[closer])`,answer:round?'False':'True',
  steps:[
   step(2,'The first opener waits at the bottom of the stack.',[focus('depth 1','(',1)]),
   step(3,'The second opener sits on top. Heights give the push order.',[base('depth 1','(',1),focus('depth 2','[',2)]),
   step(5,'The closer determines which opening character must come off the top.',[base('closer',round?')':']'),focus('required',round?'(':'[')],[[0,1]]),
   step(6,round?'A round opener exists lower down, but nesting requires closing the square bracket first.':'The last opener matches this closer. The earlier round bracket still awaits a match.',[base('popped','['),base('required',round?'(':'['),result('match',round?'False':'True')],[[0,2],[1,2]])
  ]})),
 'py-queues-deques':compare('Rotating the service line','Who is served after the rotation?',['Move front to back','Move back to front'],right=>({
  code:`from collections import deque
line = deque(["Ada", "Lin", "Jo"])
line.rotate(${right?1:-1})
served = line.popleft()
print(served)`,answer:right?'Jo':'Lin',
  steps:[
   step(2,'The next customer starts at the left edge.',[focus('front','Ada'),base('middle','Lin'),base('back','Jo')]),
   step(3,right?'A positive rotation carries the rightmost item around to the front.':'A negative rotation moves the front customer to the back.',[focus('front',right?'Jo':'Lin'),base('middle',right?'Ada':'Jo'),base('back',right?'Lin':'Ada')]),
   step(4,'The service rule stays fixed. Always remove from the left.',[result('served',right?'Jo':'Lin'),base('front',right?'Ada':'Jo'),base('back',right?'Lin':'Ada')])
  ]})),
 'py-heaps-priority-queues':compare('A changing minimum','Which number reaches the heap root after the push?',['Push 1','Push 6'],large=>{
  const v=large?6:1;
  const heap=(a,b,c,d)=>[result('root',a,a/4),base('left',b,b/4),base('right',c,c/4),...(d?[focus('left.left',d,d/4)]:[])];
  return {
   code:`from heapq import heappush
heap = [2, 5, 4]
heappush(heap, ${v})
print(heap[0])`,answer:large?'2':'1',
   steps:[
    step(2,'Height represents key size. Arrows lead from a parent to its children. Each parent is at most as large as either child.',heap(2,5,4),[[0,1],[0,2]]),
    step(3,`Inside the push, the new key ${v} first occupies the next slot under 5. Compare it with that parent.`,heap(2,5,4,v),[[0,1],[0,2],[1,3]]),
    ...(!large?[step(3,'The new key rises past 5. It is also smaller than 2, so one more exchange is needed.',heap(2,1,4,5),[[0,1],[0,2],[1,3]])]:[]),
    step(4,large?'The new child already respects the heap order. The existing root remains the minimum.':'The smallest key has reached the root, even though the other slots need not be sorted.',heap(...(large?[2,5,4,6]:[1,2,4,5])),[[0,1],[0,2],[1,3]])
   ]};
 }),
 'py-trees-traversal':compare('Which branch comes first?','What is the third label visited?',['Push left first','Push right first'],reverse=>({
  code:`tree = {"A": ["B", "C"], "B": ["D"]}
todo = ["A"]
visited = []
while todo:
    node = todo.pop()
    visited.append(node)
    children = tree.get(node, [])
    todo.extend(${reverse?'reversed(children)':'children'})
print(visited[2])`,answer:reverse?'D':'B',
  steps:[
   step(1,'A has two children, but only B has its own child. Height indicates depth in this tree.',[base('root','A',.4),base('left','B',1),base('right','C',1),base('leaf','D',1.6)],[[0,1],[0,2],[1,3]]),
   step(8,'After visiting A, push its children. The rightmost entry in todo will be popped first.',[base('visited','A'),focus('bottom',reverse?'C':'B',1),focus('top',reverse?'B':'C',2)]),
   step(8,reverse?'B adds D to the top before C gets a turn.':'C adds no children, leaving B as the next visit.',[base('visited',reverse?'A B':'A C'),focus('todo',reverse?'C D':'B')]),
   step(9,'After traversal finishes, index 2 selects the third visit.',[base('order',reverse?'A B D C':'A C B D'),result('third',reverse?'D':'B')],[[0,1]])
  ]})),
 'py-recursion':compare('Return through waiting calls','Which number returns to the outermost caller?',['Add on return','Multiply on return'],times=>({
  code:`def fold(n):
    if n == 1:
        return 1
    return n ${times?'*':'+'} fold(n - 1)
print(fold(4))`,answer:times?'24':'10',
  steps:[
   step(5,'The first call receives 4. Column height will indicate call depth.',[focus('fold(4)','start',.5)]),
   step(4,'Each caller waits for the next smaller problem. No pending arithmetic has completed yet.',[base('fold(4)','waiting',.5),base('fold(3)','waiting',1),base('fold(2)','waiting',1.5),focus('fold(1)','active',2)],[[0,1],[1,2],[2,3]]),
   step(3,'The base case returns 1 without making another call.',[base('fold(2)','waiting',1.5),result('fold(1)',1,2)],[[1,0]]),
   step(4,times?'The first two returns produce 2 × 1, then 3 × 2.':'The first two returns produce 2 + 1, then 3 + 3.',[base('fold(4)','waiting',.5),focus('fold(3)',6,1),base('fold(2)',times?2:3,1.5)],[[2,1],[1,0]]),
   step(5,times?'The outer frame multiplies 4 by the returned 6.':'The outer frame adds 4 to the returned 6.',[result('fold(4)',times?24:10,.5),base('fold(3)',6,1)],[[1,0]])
  ]})),
 'py-search-sort-capstone':compare('A tie at the insertion point','At which zero-based index would the new 5 be placed?',['Before equal keys','After equal keys'],right=>({
  code:`from bisect import bisect_${right?'right':'left'}
scores = [8, 5, 2, 5]
ordered = sorted(scores)
index = bisect_${right?'right':'left'}(ordered, 5)
print(index)`,answer:right?'3':'1',
  steps:[
   step(2,'Height shows the score. A binary search needs an ordered sequence before it can discard a region.',[base('0',8,2),base('1',5,1.25),base('2',2,.5),base('3',5,1.25)]),
   step(3,'Sorting groups the two equal keys at positions 1 and 2.',[base('0',2,.5),focus('1',5,1.25),focus('2',5,1.25),base('3',8,2)]),
   step(4,right?'Count all elements less than or equal to the target to find the far edge of the tie.':'Count only elements strictly below the target to find the near edge of the tie.',[focus('0',2,.5),(right?focus:base)('1',5,1.25),(right?focus:base)('2',5,1.25),base('3',8,2)]),
   step(5,'The resulting index marks a gap. Finding that gap leaves the sorted list unchanged.',[base('left keys',right?'2 5 5':'2'),result('insert at',right?3:1),base('right keys',right?'8':'5 5 8')])
  ]})),
 'py-structures-capstone':compare('Where should a retry go?','Which ticket is next after one service turn?',['Retry at the tail','Urgent retry'],urgent=>({
  code:`from collections import deque
waiting = deque(["A", "B"])
attempts = {"A": 1, "B": 0}
ticket = waiting.popleft()
attempts[ticket] += 1
waiting.${urgent?'appendleft':'append'}(ticket)
print(waiting[0])`,answer:urgent?'A':'B',
  steps:[
   step(3,'Queue position decides service order. The dictionary separately records how often each ticket has been tried.',[focus('front','A'),base('back','B'),base('A attempts',1,1),base('B attempts',0,.2)]),
   step(4,'The first ticket leaves the queue for processing.',[focus('serving','A'),base('waiting','B')]),
   step(5,'The second attempt on A updates its count without moving B.',[focus('A attempts',2,2),base('B attempts',0,.2),base('waiting','B')]),
   step(6,urgent?'Placing the failed ticket at the front can make others wait repeatedly.':'Joining the tail gives B a turn before the next retry.',[focus('front',urgent?'A':'B'),base('back',urgent?'B':'A')]),
   step(7,'Index zero reads the next ticket without consuming it. Changing the policy affects order, even with identical counts.',[result('next',urgent?'A':'B'),base('A attempts',2,2),base('B attempts',0,.2)])
  ]})),
 // Bridges · object identity and function contracts
 objects:compare('Copying a nested record','How many tags does the original record contain?',['Extend a shared list','Replace the list'],replace=>({
  code:`record = {"tags": ["new"]}
draft = record.copy()
draft["tags"] ${replace?'=':'+='} ["hot"]
print(len(record["tags"]))`,answer:replace?'1':'2',
  steps:[
   step(1,'The record stores a reference to a list containing one tag.',[base('record','tags'),focus('list A','new')],[[0,1]]),
   step(2,'The two outer dictionaries are distinct. Their tag fields still point to one shared list.',[base('record','tags'),focus('list A','new'),base('draft','tags')],[[0,1],[2,1]]),
   step(3,replace?'Assignment replaces only the reference in the draft. The original dictionary still leads to list A.':'For a list, += extends the existing object in place and writes it back. Both paths still reach that object.',replace?[base('record','tags'),base('list A','new'),base('draft','tags'),focus('list B','hot')]:[base('record','tags'),focus('list A','new, hot',2),base('draft','tags')],replace?[[0,1],[2,3]]:[[0,1],[2,1]]),
   step(4,'Follow the reference from the original dictionary and count only that list’s elements.',[base('record','list A'),result('length',replace?1:2,replace?1:2)],[[0,1]])
  ]})),
 functions:compare('A boundary with two paths','What message appears after this request?',['Exact capacity','One over capacity'],over=>({
  code:`def remaining(capacity, used):
    if used > capacity:
        raise ValueError("over")
    return capacity - used
try:
    message = remaining(4, ${over?5:4})
except ValueError as error:
    message = str(error)
print(message)`,answer:over?'over':'0',
  steps:[
   step(6,'The call binds two inputs. Column heights represent the capacity and the amount requested.',[base('capacity',4,1.6),focus('used',over?5:4,over?2:1.6)]),
   step(2,over?'The requested amount exceeds capacity. The guard is true.':'An exact fit is allowed because the comparison is strict.',[focus('used > cap',over?'True':'False'),base('route',over?'raise':'return')],[[0,1]]),
   step(over?3:4,over?'Raising an exception exits the function before the subtraction can run.':'Subtracting equal values returns a valid numeric zero.',over?[warn('ValueError','over'),base('return','skipped')]:[base('4 − 4','valid'),result('return',0,.25)]),
   step(over?8:9,over?'The handler converts the exception to text for display.':'The caller receives the numeric result and skips the handler.',[base('type',over?'str':'int'),result('message',over?'over':0)],[[0,1]])
  ]}))
};
