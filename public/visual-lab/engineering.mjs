// These are short, deterministic teaching examples. The controller checks each
// prediction against the worker. Diagrams describe selected lines, not all events.
function lab(title, question, options, build) {
  const cases = options.map(([name, answer], i) => {
    const [source, ...steps] = build(Boolean(i), answer);
    return {name, answer, code:source.join('\n'), steps};
  });
  const choices = cases.map(c => c.answer).sort((x,y) => x < y ? -1 : 1);
  return {title, question, choices, cases};
}
const base = (k,v,h=.8) => [k,String(v),h,'base'];
const active = (k,v,h=1.25) => [k,String(v),h,'active'];
const result = (k,v,h=1.65) => [k,String(v),h,'result'];
const warn = (k,v,h=.6) => [k,String(v),h,'warn'];
const flow = (line,text,...nodes) => [line,text,nodes,nodes.slice(1).map((_,i)=>[i,i+1])];
const join = (line,text,a,b,c) => [line,text,[a,b,c],[[0,2],[1,2]]];
const step = (line,text,...nodes) => [line,text,nodes,[]];

export default {
  // Unit 05 · Files and errors
  'py-paths-pathlib': lab('Where does the join start?', 'How many directory ancestors does note.txt have, including the root?',
    [['Relative child','3'],['Rooted child','2']], (rooted,out) => {
      const child = rooted ? '/drafts' : 'drafts';
      return [
        ['from pathlib import PurePosixPath','base = PurePosixPath("/lab")', 'child = "'+child+'"','p = base / child / "note.txt"','print(len(p.parents))'],
        step(2,'A pure path describes a location without opening anything.',active('base','/lab')),
        step(3,rooted?'A leading slash anchors this child at the root.':'This child needs a starting directory.',base('base','/lab'),active('child',child)),
        flow(4,rooted?'The rooted child replaces the earlier path.':'The child extends the original directory.',...(rooted?[]:[base('base','/lab')]),active('directory',child),base('file','note.txt')),
        flow(5,'Count every directory above the file, including the root.',base('folder','drafts'),...(rooted?[]:[base('folder','lab')]),base('root','/'),result('ancestors',out,+out*.65))
      ];
    }),
  'py-text-files': lab('Follow a read cursor','How many characters will the second read return?',
    [['Continue reading','1'],['Rewind first','4']], (rewind,out) => [
      ['from io import StringIO','f = StringIO("abcd")','with f:', '    f.read(3)', rewind?'    f.seek(0)':'    f.tell()', '    rest = f.read()', 'print(len(rest))'],
      step(2,'An in-memory text stream starts just before a.',active('cursor',0,.3),base('unread','abcd',2)),
      step(4,'The first read takes three characters and advances the cursor.',base('consumed','abc',1.5),active('cursor',3,1.5),base('unread','d',.5)),
      step(5,rewind?'seek(0) moves back before a.':'tell() reports the position without moving it.',active('cursor',rewind?0:3,rewind ? .3 : 1.5),base('unread',rewind?'abcd':'d',rewind?2:.5)),
      flow(7,'Leaving the with block closes the stream. The string read inside remains available.',base('rest',rewind?'abcd':'d'),result('length',out,+out/2))
    ]),
  'py-csv-files': lab('Commas inside a field','How many fields will the reader find in this row?',
    [['Quoted address','2'],['Remove quotes','3']], (bare,out) => [
      ['import csv', bare?'line = "7,West,Park"':"line = '7,\"West,Park\"'",'row = next(csv.reader([line]))','print(len(row))'],
      step(2,'Both rows have two commas. Look for a pair of quotes in the data itself.',base('ID','7'),active('place',bare?'West,Park':'"West,Park"')),
      step(3,bare?'Both commas mark boundaries.':'The comma inside the quotes stays inside the place field.',base('field 0',7),active('field 1',bare?'West':'West,Park'),...(bare?[active('field 2','Park')]:[])),
      step(4,'Each parsed field occupies one list position.',result('fields',out,+out*.65))
    ]),
  'py-json-files': lab('A flag or a string?','What Python type is stored under live after decoding?',
    [['JSON literal','bool'],['Quoted literal','str']], (quoted,out) => {
      const token = quoted ? '"false"' : 'false';
      return [
        ['import json', "text = '{\"live\": "+token+"}'",'data = json.loads(text)','print(type(data["live"]).__name__)'],
        step(2,'The whole document begins as text. Inspect the value inside it.',base('key','live'),active('JSON token',token)),
        flow(3,quoted?'Quotes keep all five letters as text.':'The decoder recognizes a JSON Boolean literal.',base('token',token),active('Python',quoted?"'false'":'False')),
        flow(4,'The lookup retrieves the decoded value. type reports its class.',base('key','live'),result('class',out))
      ];
    }),
  'py-exceptions-tracebacks': lab('Locate the failing operation','Which exception reaches the handler first?',
    [['Empty samples','IndexError'],['Zero sample','ZeroDivisionError']], (zero,out) => [
      ['def scale(xs):','    return 12 / xs[0]','try:',zero?'    scale([0])':'    scale([])','except (IndexError, ZeroDivisionError) as err:', '    print(type(err).__name__)'],
      flow(4,'The caller passes one list to scale. Follow the call into its body.',base('caller','try'),active('xs',zero?'[0]':'[]')),
      flow(2,zero?'The lookup succeeds. The zero becomes the divisor.':'The lookup fails before Python has a divisor.',zero?base('xs[0]',0):warn('xs[0]','missing'),zero?warn('divide','12 / 0'):base('divide','skipped')),
      flow(6,'The function exits through the exception. The handler names the original cause.',warn('scale','raised'),result('error',zero?'zero divisor':'bad index'))
    ]),
  'py-exception-handling': lab('Which block follows try?','What state will be reported after the cleanup?',
    [['Usable divisor','saved'],['Zero divisor','retry']], (zero,out) => [
      ['n = '+(zero?0:3),'try:', '    share = 9 / n','except ZeroDivisionError:', '    state = "retry"','else:', '    state = "saved"','finally:', '    closed = True','print(state)'],
      flow(3,'The risky expression runs inside try.',base('total',9),active('divisor',zero?0:3),zero?warn('share','error'):result('share',3)),
      step(zero?5:7,zero?'The matching handler runs. Python skips else.':'The division succeeded, so Python enters else.',zero?active('except','run'):base('except','skipped'),zero?base('else','skipped'):active('else','run')),
      step(9,'Both paths reach finally. Cleanup leaves the state unchanged.',result('state',out),active('closed','True'))
    ]),
  'py-regular-expressions': lab('Where can a match begin?','What will the search report for this label?',
    [['Anywhere','found'],['Start only','absent']], (anchor,out) => [
      ['import re','label = "tag-AB"', 'hit = re.search(r"'+(anchor?'^':'')+'AB", label)', 'print("found" if hit else "absent")'],
      step(2,'A four-character prefix sits before the two uppercase letters.',base('0 to 3','tag-',2),active('4 to 5','AB',1)),
      step(3,anchor?'The caret requires offset zero. The first character there is t.':'The engine may try another starting position after offset zero.',anchor?warn('offset 0','t'):base('offset 0','t'),anchor?base('offset 4','blocked'):active('offset 4','AB')),
      flow(4,'A match object is truthy. A missing match leaves None.',base('hit',anchor?'None':'match'),result('report',out))
    ]),
  'py-files-capstone': lab('Check a row before export','How many JSON values will survive the field-count check?',
    [['Complete row','2'],['Missing field','1']], (short,out) => [
      ['import csv, json','lines = ["N,5", "'+(short?'S':'S,2')+'"]','rows = list(csv.reader(lines))','kept = [r[0] for r in rows if len(r) == 2]','payload = json.dumps(kept)','print(len(json.loads(payload)))'],
      step(3,'Each CSV line becomes a row. Count fields in each row separately.',base('north',2,1.6),active('south',short?1:2,short ? .8 : 1.6)),
      step(4,'Only a row with two fields contributes its first field.',result('north','N'),short?warn('south','excluded'):result('south','S')),
      flow(5,'Serialization produces text for transport.',base('kept',short?'N':'N, S'),active('JSON',short?'["N"]':'["N", "S"]')),
      step(6,'Decode the array before counting. Counting the raw text would measure characters.',result('values',out,+out*.9))
    ]),
  // Unit 06 · Imports, packages and environments
  'py-imports-basics': lab('Import names into a scope','Is the name coins bound by this import?',
    [['Import the module','yes'],['Import a member','no']], (member,out) => [
      [member?'from decimal import Decimal':'import decimal as coins','names = globals()', 'found = "coins" in names','print("yes" if found else "no")'],
      flow(1,'The import creates a binding in the caller. Capitalization matters.',base('module','decimal'),active('binding',member?'Decimal':'coins')),
      step(2,'globals() exposes the names of this program.',base('search for','coins'),active('imported',member?'Decimal':'coins')),
      flow(3,member?'The class name alone is available here.':'The module is available through its alias.',base('lookup','coins'),result('bound',out))
    ]),
  'py-standard-library': lab('A queue with a limit','Which letter is now at the front of the queue?',
    [['Capacity two','B'],['Capacity three','A']], (wide,out) => [
      ['from collections import deque','q = deque("AB", maxlen='+(wide?3:2)+')','q.append("C")','print(q[0])'],
      step(2,'The left end holds the oldest entry. Count the available slots.',active('front','A'),base('second','B'),...(wide?[base('space','free',.25)]:[])),
      step(3,wide?'C occupies the free slot on the right.':'Appending to a full bounded deque drops A from the opposite end.',...(wide?[base('slot 0','A')]:[warn('dropped','A')]),base(wide?'slot 1':'slot 0','B'),active('newest','C')),
      step(4,'Index zero reads the current left end without deleting it.',result('front',out),base('back','C'))
    ]),
  'py-own-modules': lab('A module owns its names','Which unit will the module report after the edit?',
    [['Edit local name','km'],['Edit module','mi']], (edit,out) => [
      ['from types import ModuleType','trip = ModuleType("trip")','trip.unit = "km"',edit?'trip.unit = "mi"':'unit = "mi"','print(trip.unit)'],
      step(2,'Build a small module object in memory so its namespace is visible.',active('module','trip')),
      flow(3,'The dot attaches unit to the module.',base('trip','module'),active('trip.unit','km')),
      step(4,edit?'The dot targets the original module attribute.':'The unqualified name lives in the caller’s own namespace.',edit?base('local unit','unset'):active('local unit','mi'),result('trip.unit',out))
    ]),
  'py-packages': lab('Navigate a package name','Which package does Python use to resolve this relative name?',
    [['One dot','maps.io'],['Two dots','maps']], (up,out) => [
      ['from importlib.util import resolve_name','parent = "maps.io"','path = "'+(up?'..':'.')+'reader"','full = resolve_name(path, parent)','print(full.rsplit(".", 1)[0])'],
      flow(2,'Treat the current package as a path of names. No files are loaded here.',base('outer','maps'),active('current','io')),
      step(3,up?'Two leading dots climb one package level.':'One leading dot starts in the current package.',base('current','maps.io'),active('request',up?'..reader':'.reader')),
      flow(4,'Resolve the name, then remove the final module segment to read its package.',result('package',out),base('module','reader'))
    ]),
  'py-main-guard': lab('The same code in two roles','Which branch executes in the simulated module?',
    [['Imported','library'],['Run directly','script']], (direct,out) => [
      ['scope = {"__name__": "'+(direct?'__main__':'tides')+'"}', "code = 'role = \"script\" if __name__ == \"__main__\" else \"library\"'", 'exec(code, scope)', 'print(scope["role"])'],
      step(1,'Set up a separate namespace with the name Python would supply.',active('__name__',direct?'__main__':'tides')),
      step(2,'The string holds the same conditional in both cases. It has yet to run.',base('tested name','__main__'),active('code','ready')),
      flow(3,'The string runs inside scope. Its assignment writes the selected role there.',base('__name__',direct?'__main__':'tides'),active('equal?',direct?'True':'False'),result('role',out))
    ]),
  'py-virtual-environments': lab('Check the active prefix','Does this simulated interpreter report an active virtual environment?',
    [['Base Python','base'],['Project Python','venv']], (venv,out) => [
      ['base_prefix = "/python"','prefix = "'+(venv?'/lab/.venv':'/python')+'"','isolated = prefix != base_prefix','print("venv" if isolated else "base")'],
      step(1,'Model sys.base_prefix with the location of the original interpreter.',active('base prefix','/python')),
      step(2,'Model sys.prefix with the path used by the running interpreter.',base('base prefix','/python'),active('prefix',venv?'/lab/.venv':'/python')),
      join(3,'For a standard venv, a distinct prefix identifies the project environment. This simulation changes no files.',base('base prefix','/python'),base('prefix',venv?'/lab/.venv':'/python'),result('context',out))
    ]),
  'py-pip-pypi': lab('Read an installation receipt','Which version would this interpreter find in its installed packages?',
    [['Inspect project','missing'],['Inspect base','2.1']], (inBase,out) => [
      ['installed = {"base": {"ink": "2.1"}, "lab": {}}', 'target = "'+(inBase?'base':'lab')+'"', 'packages = installed[target]', 'print(packages.get("ink", "missing"))'],
      step(1,'This model records one distribution installed in just one environment. No command runs.',base('base','ink 2.1'),base('lab','empty',.25)),
      step(2,'A pip report belongs to the interpreter used to request it.',active('target',inBase?'base':'lab'),base('package','ink')),
      flow(4,'The lookup uses only the selected inventory. It never combines the two.',base('inventory',inBase?'base':'lab'),inBase?result('version',out):warn('version',out))
    ]),
  'py-pyproject-toml': lab('Read a nested project table','What command name does the project declare?',
    [['Short command','sky'],['Rename entry','skytool']], (rename,out) => [
      ['import tomllib', "raw = '[project.scripts]\\n"+out+" = \"sky.cli:start\"'", 'data = tomllib.loads(raw)', 'scripts = data["project"]["scripts"]', 'print(next(iter(scripts)))'],
      step(2,'The table header has two parts. The assignment underneath defines one command.',base('table','project'),active('subtable','scripts')),
      flow(3,'The dotted header becomes nested dictionaries.',base('project','dict'),active('scripts','dict')),
      flow(4,'A script key gives the command name. Its value names the same callable in both cases.',result('command',out),base('target','sky.cli'),base('function','start'))
    ]),
  'py-tooling-choices': lab('Read a team’s lock policy','Does the selected lock agree with the interpreter version?',
    [['Use Python 3.11','review'],['Use Python 3.12','sync']], (ok,out) => [
      ['locked_for = (3, 12)','running = (3, '+(ok?12:11)+')','compatible = running == locked_for','print("sync" if compatible else "review")'],
      step(1,'This team requires an exact major and minor version match for its lock.',base('major',3),active('minor',12)),
      step(2,'Read the two version components in order.',base('locked','3.12'),active('running',ok?'3.12':'3.11')),
      join(3,ok?'Both components match the team rule.':'The minor version differs. Review the interpreter before syncing.',base('major','same'),active('minor',ok?'same':'differs'),result('decision',out))
    ]),
  'py-package-capstone': lab('A public name and its target','Which unit will the package formatter display?',
    [['Original formatter','7 m'],['Replace formatter','700 cm']], (cm,out) => [
      ['from types import ModuleType','units = ModuleType("units")','def metres(n): return f"{n} m"','def cm(n): return f"{n*100} cm"','units.show = '+(cm?'cm':'metres'), 'print(units.show(7))'],
      step(2,'A module object models the package’s public interface in memory.',active('package','units')),
      step(4,'Both helpers accept a length in metres. Each formats a different unit.',base('metres','× 1'),base('cm','× 100')),
      flow(5,'Only the selected helper is bound to the public name.',base('units.show','function'),active('target',cm?'cm':'metres')),
      flow(6,'The caller uses the same name and argument in both versions.',base('input','7 m'),active('call',cm?'cm':'metres'),result('text',out))
    ]),
  // Unit 10 · Test the assumptions
  'py-testing-unittest': lab('Inside a failing assertion','How will unittest classify this test?',
    [['Correct expectation','pass'],['Change expectation','failure']], (wrong,out) => [
      ['import unittest','class TestJoin(unittest.TestCase):','    def test_words(self):','        actual = "-".join(["a", "b"])','        self.assertEqual(actual, "'+(wrong?'a b':'a-b')+'")','case = TestJoin("test_words")','report = case.run()','print("failure" if report.failures else "pass")'],
      step(6,'Select the method on a TestCase instance. Its body has yet to execute.',active('test','test_words')),
      flow(4,'Running the test joins two words with the specified separator.',base('words','a, b'),active('actual','a-b')),
      step(5,'Compare the characters, including the separator in the middle.',base('actual','a-b'),wrong?warn('expected','a b'):active('expected','a-b')),
      flow(8,'The runner records an assertion mismatch in the failures list.',base('failures',wrong?1:0,wrong?1:.3),result('outcome',out))
    ]),
  'py-pytest-doctest': lab('Compare output as text','Will the default doctest output comparison match?',
    [['Keep the space','match'],['Remove one space','differ']], (tight,out) => [
      ['from doctest import OutputChecker','want = "a b\\n"', 'got = "'+(tight?'ab':'a b')+'\\n"','same = OutputChecker().check_output(want, got, 0)','print("match" if same else "differ")'],
      step(2,'The expected line contains a space and a trailing newline.',base('first','a'),active('middle','space'),base('last','b')),
      step(3,'The actual line also ends with a newline. Inspect its interior.',base('first','a'),tight?warn('middle','absent'):active('middle','space'),base('last','b')),
      join(4,'Zero flags selects the default comparison. A missing interior space matters here.',base('expected','a b'),active('actual',tight?'ab':'a b'),result('comparison',out))
    ]),
  'py-typing-validation': lab('Annotations and runtime types','What type will the caller receive?',
    [['Supply text','str'],['Supply an integer','int']], (numeric,out) => [
      ['def echo(x: int) -> int:', '    return x','answer = echo('+(numeric?'6':'"6"')+')','print(type(answer).__name__)'],
      step(1,'The signature describes the intended input and return types.',base('input hint','int'),base('return hint','int')),
      flow(3,'The argument is evaluated before control enters the function.',active('argument',numeric?6:'"6"'),base('parameter','x')),
      flow(2,'The body returns the original object without checking or converting it.',base('x',numeric?6:'"6"'),result('actual type',out))
    ]),
  'py-format-lint-docs': lab('Which text is documentation?','Does Python expose a docstring for this helper?',
    [['First statement','yes'],['After assignment','no']], (late,out) => [
      ['def cents():',...(late?['    n = 100','    "Cents per dollar."']:['    "Cents per dollar."','    n = 100']),'    return n','print("yes" if cents.__doc__ else "no")'],
      step(1,'When defining a function Python can preserve a leading string as documentation.',active('helper','cents')),
      step(2,'Inspect the first statement in the body. Neither version calls the function.',active('first',late?'assignment':'string'),base('second',late?'string':'assignment')),
      flow(5,late?'The later literal supplies no docstring.':'The leading literal is accessible to help tools.',base('attribute','__doc__'),active('contents',late?'None':'text'),result('exposed',out))
    ]),
  'py-quality-capstone': lab('Catch a boundary defect','Will this test expose the flawed opening rule?',
    [['Typical visit','passes'],['Opening hour','caught']], (edge,out) => [
      ['def is_open(hour):','    """Open from 9 inclusive."""','    return hour > 9','visit = '+(edge?9:10),'try:', '    assert is_open(visit)', 'except AssertionError:', '    outcome = "caught"', 'else:', '    outcome = "passes"', 'print(outcome)'],
      step(4,'Both visits fall in the documented opening period.',base('opens',9),active('visit',edge?9:10)),
      step(3,'A strict comparison excludes equality. Work out what the helper returns.',base('hour',edge?9:10),active('test','> 9'),base('returned',edge?'False':'True')),
      flow(6,'The assertion requires a truthy result for this visit.',base('required','True'),edge?warn('actual','False'):active('actual','True')),
      step(edge?8:10,edge?'At the boundary the test reveals the defect.':'A passing example can miss a defect right at the boundary.',result('test',out))
    ]),

  // Unit 11 · Performance and concurrency
  'py-profile-performance': lab('Count calls before timing','How many calls to draw does this profile capture?',
    [['Draw per point','4'],['Draw per pair','2']], (pair,out) => [
      ['import cProfile','def draw(): pass','trace = cProfile.Profile()','trace.enable()','for i in range(0, 4, '+(pair?2:1)+'):', '    draw()', 'trace.disable()', 'hits = [s.callcount for s in trace.getstats() if s.code == draw.__code__]', 'print(hits[0])'],
      step(4,'Start collecting call events just before the loop.',active('profile','on'),base('draw calls',0,.25)),
      step(5,'The range step controls how many times the loop body runs.',base('start',0,.25),base('stop',4,2),active('stride',pair?2:1,pair?1:.5)),
      step(7,'Only the calls made while profiling was enabled are counted here.',base('profile','off'),active('visited',pair?'0, 2':'0, 1, 2, 3')),
      flow(8,'Use the code object to isolate draw from the other recorded calls.',base('filter','draw'),result('calls',out,+out*.5))
    ]),
  'py-gil-concurrency': lab('One interpreter lock, two tasks','How many ticks does this simplified schedule require?',
    [['Both need the lock','7'],['One releases it','4']], (wait,out) => [
      ['first = 4','second = 3','both_need_lock = '+(wait?'False':'True'),'if both_need_lock:', '    ticks = first + second', 'else:', '    ticks = max(first, second)', 'print(ticks)'],
      step(2,'Model two independent tasks starting together. Heights represent durations in ticks.',base('A',4,1.2),base('B',3,.9)),
      step(3,wait?'B waits on I/O with the lock released. Assume full overlap.':'Both tasks execute Python bytecode in one GIL-enabled interpreter.',active('A','bytecode'),wait?active('B','I/O wait'):warn('B','bytecode')),
      join(wait?7:5,wait?'B finishes its wait while A runs. The longer duration sets the total.':'Only one task can execute bytecode at once. Ignoring overhead, add the durations.',base('A',4,1.2),base('B',3,.9),result('ticks',out,+out*.3))
    ]),
  'py-async-programming': lab('When does the body start?','Which two letters appear in the event log?',
    [['Await immediately','AB'],['Await later','BA']], (later,out) => [
      ['events = []','async def record():','    events.append("A")','job = record()',...(later?['events.append("B")','await job']:['await job','events.append("B")']), 'print("".join(events))'],
      step(4,'Calling record creates a coroutine. No letter has appeared yet.',active('job','created'),base('log','empty',.25)),
      step(5,later?'The caller logs B before it starts the coroutine.':'Awaiting job passes control to record.',active('job',later?'pending':'starting'),base('log',later?'B':'empty',later ? .8 : .25)),
      step(3,'Execution inside record appends A exactly once.',base('body','record'),active('log',later?'BA':'A',later?1.6:.8)),
      flow(7,'Joining the recorded letters preserves the order in which append ran.',base('first',out[0]),base('second',out[1]),result('log',out))
    ]),
  'py-concurrency-capstone': lab('The slowest worker sets the pace','How many ticks until both workers finish?',
    [['Uneven split','9'],['Balance the loads','6']], (even,out) => [
      ['jobs = [6, 3, 3]', 'left = jobs[:'+(even?1:2)+']', 'right = jobs['+(even?1:2)+':]', 'finish = max(sum(left), sum(right))','print(finish)'],
      step(1,'Model three jobs on two workers with no setup cost. Heights show durations.',active('job A',6,1.5),base('job B',3,.75),base('job C',3,.75)),
      step(3,'Jobs on the same worker run one after another.',active('left',even?'A':'A + B'),base('right',even?'B + C':'C')),
      join(4,'Workers start together. The overall time is the larger of the two workloads.',base('left',even?6:9,even?1.5:2.25),base('right',even?6:3,even?1.5:.75),result('finish',out,+out*.25))
    ]),
  // Unit 12 · Reproducible engineering
  'py-reproducible-pipelines': lab('A repeatable random stream','Will the two draws match?',
    [['Restart generator','same'],['Continue stream','different']], (advance,out) => [
      ['from random import Random', 'rng = Random(1)', 'first = rng.random()', advance?'other = rng':'other = Random(1)', 'second = other.random()', 'print("same" if first == second else "different")'],
      step(2,'Seeding initializes a generator at the start of a repeatable sequence.',base('seed',1),active('draws used',0,.25)),
      flow(3,'The first call consumes one value. The displayed decimals are rounded.',base('draw',1),active('first','0.134',.35)),
      step(4,advance?'Both names refer to the advanced generator.':'A fresh generator starts the same sequence from the beginning.',base('rng used',1),active('other used',advance?1:0,advance ? .8 : .25)),
      join(6,'Python compares the full values. Reusing a seed repeats the sequence only when the generator is restarted.',base('first','0.134',.35),active('second',advance?'0.847':'0.134',advance?2:.35),result('comparison',out))
    ]),
  'py-python-config': lab('Read a text switch','Which mode does the parsed configuration select?',
    [['Text false','quiet'],['Padded true','verbose']], (on,out) => [
      ['settings = {"DEBUG": "'+(on?' TRUE ':'false')+'"}','raw = settings["DEBUG"]', 'enabled = raw.strip().lower() == "true"', 'print("verbose" if enabled else "quiet")'],
      step(2,'Both inputs are nonempty strings. A bare truth check would accept either.',active('raw',on?'" TRUE "':'"false"')),
      flow(3,'Strip surrounding spaces and convert letters to lowercase before comparing.',base('stripped',on?'TRUE':'false'),active('lowercase',on?'true':'false')),
      flow(4,'Use the Boolean comparison result to select the mode.',base('enabled',on?'True':'False'),result('mode',out))
    ]),
  'py-numpy-handoff': lab('Broadcast a calibration offset','Which number lands in row 1, column 0 after calibration?',
    [['Offset by column','13'],['Offset by row','23']], (row,out) => [
      ['import numpy as np','x = np.array([[1, 2], [3, 4]])',row?'offset = np.array([[10], [20]])':'offset = np.array([10, 20])','adjusted = x + offset','print(adjusted[1, 0])'],
      step(2,'Find the first element of the second row using zero-based coordinates.',base('row 0','1, 2'),active('row 1','3, 4')),
      step(3,row?'A two-row column expands across both columns.':'The trailing dimension aligns the offsets with columns.',base('matrix','2 × 2'),active('offset',row?'2 × 1':'2 values')),
      step(4,'These are the offsets applied to the second row.',active('column 0',row?20:10,row?1.6:.8),base('column 1',20,1.6)),
      join(5,'Only the offset aligned with the selected cell contributes to its new value.',base('x[1, 0]',3,.24),active('offset',row?20:10,row?1.6:.8),result('adjusted',out,+out*.08))
    ]),
  'py-api-framework-choices': lab('At the service boundary','Which response does the adapter send?',
    [['Recognized unit','1000'],['Unknown unit','bad unit']], (bad,out) => [
      ['def grams(kg): return kg * 1000','request = {"unit": "'+(bad?'lb':'kg')+'", "amount": 1}', 'if request["unit"] == "kg":', '    response = grams(request["amount"])', 'else:', '    response = "bad unit"', 'print(response)'],
      step(2,'The request supplies a unit alongside the numeric amount.',active('unit',bad?'lb':'kg'),base('amount',1)),
      step(3,'The core function assumes kilograms. Check that assumption at the boundary.',base('required','kg'),bad?warn('received','lb'):active('received','kg')),
      flow(bad?6:4,bad?'The adapter rejects the unsupported unit before calling grams.':'The adapter passes a plain number to grams and receives the conversion.',base('adapter',bad?'reject':'accept'),active('grams',bad?'skipped':'called'),result('response',out))
    ]),
  'py-packaging-release': lab('Inspect a wheel inventory','Can the installed code find its template in this simulated wheel?',
    [['Code only','missing'],['Include template','present']], (include,out) => [
      ['source = ["art/__init__.py", "art/card.txt"]','wheel = '+(include?'source.copy()':'source[:1]'),'needed = "art/card.txt"', 'print("present" if needed in wheel else "missing")'],
      step(1,'The source tree contains both code and a template.',base('source','__init__.py'),active('source','card.txt')),
      step(2,include?'The model includes both files in the artifact.':'The slice keeps only the first file in the artifact.',base('wheel','__init__.py'),include?active('wheel','card.txt'):warn('excluded','card.txt')),
      flow(4,'This inventory check models what a clean install could access from the artifact alone.',base('required','card.txt'),result('wheel',out))
    ]),
  'py-python-engineering-capstone': lab('Trace the order of a pipeline','Which total accompanies the run record?',
    [['Filter raw readings','4'],['Calibrate first','6']], (first,out) => [
      ['rows = [1, 3]', 'run = {"offset": 1, "floor": 2}', ...(first?
        ['values = [x + run["offset"] for x in rows]', 'kept = [x for x in values if x >= run["floor"]]']:
        ['values = [x for x in rows if x >= run["floor"]]', 'kept = [x + run["offset"] for x in values]']),
        'record = {"settings": run, "total": sum(kept)}', 'print(record["total"])'],
      step(2,'Hold the readings and both settings fixed while changing operation order.',base('reading A',1,.35),base('reading B',3,1.05),active('offset',1,.35),active('floor',2,.7)),
      step(3,first?'Calibration raises the first reading exactly to the cutoff.':'Filtering first discards the reading below the cutoff.',first?active('A',2,.7):warn('A','dropped',.25),active('B',first?4:3,first?1.4:1.05)),
      step(4,first?'Both calibrated values now qualify.':'Calibration applies only to the survivor.',...(first?[base('A',2,.7)]:[]),active('B',4,1.4)),
      flow(5,'The settings alone cannot explain the difference. A reproducible record also needs the processing order or code version.',base('kept',first?'2, 4':'4'),result('total',out,+out*.35))
    ])
};
