import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {foundationPrimer} from './python-foundations-understand.mjs';
import {pythonFoundationFlowVisual} from './python-foundations-visuals.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const outputTests=lines=>'assert __learning_stdout__.strip().splitlines() == '+JSON.stringify(lines)+', "Check the output and its order."';
const source=text=>text.trim().split('\n');
const frame=(input,operation,result)=>({input:Array.isArray(input)?input:[input],function:Array.isArray(operation)?operation:[operation],result:Array.isArray(result)?result:[result],focus:['function']});
function explainLine(d,index,bindings,printed){
 const line=d.code[index],trimmed=line.trim(),title=d.steps[index]||'Read this line';
 let syntax,state,returned;
 const imported=trimmed.match(/^import\s+([\w.]+)(?:\s+as\s+(\w+))?/);
 const selected=trimmed.match(/^from\s+([\w.]+)\s+import\s+([\w.* ,]+)$/);
 const definition=trimmed.match(/^def\s+(\w+)\s*\(([^)]*)\)/);
 const assignment=trimmed.match(/^([A-Za-z_]\w*(?:\[[^\]]+\])?)\s*([+\-*/]?=)\s*(.*)$/);
 const mappingEntry=trimmed.match(/^['"]?([A-Za-z_]\w*)['"]?\s*:\s*(.+?),?$/);
 const returnedValue=trimmed.match(/^return\s+(.+)$/);
 const guarded=trimmed.match(/^(try|except(?:\s+[\w.]+)?|else|finally)\s*:?/);
 const branch=trimmed.match(/^(if|elif|for|while)\s+(.+):$/);
 const context=trimmed.match(/^with\s+(.+?)\s+as\s+(\w+)\s*:/);
 const printLine=/^print\s*\(/.test(trimmed);
 if(imported){const module=imported[1],name=imported[2]||module.split('.').at(-1);syntax=`Load the ${module} module and bind it as ${name}${imported[2]?' (an alias)':''}.`;state=`${name} is available in the current module namespace.`;returned=`The module name ${name} can now qualify its public tools.`;bindings.push(`${name} → module ${module}`);}
 else if(selected){const names=selected[2].split(',').map(x=>x.trim()).filter(Boolean);syntax=`Select ${names.join(', ')} from ${selected[1]}; selected names enter this module directly.`;state=`${names.join(', ')} is available without a module prefix.`;returned=`The import binds ${names.join(', ')} from ${selected[1]}.`;for(const name of names)bindings.push(`${name} → ${selected[1]}.${name}`);}
 else if(definition){syntax=`Define ${definition[1]} with parameters ${definition[2]||'none'}; the indented body waits for a call.`;state=`Function ${definition[1]} is saved; its body has not run.`;returned=`A reusable function name is available to later lines.`;bindings.push(`${definition[1]}() → function`);}
 else if(context){syntax=`Enter ${context[1]} as ${context[2]}; its cleanup runs when the indented block exits.`;state=`${context[2]} is bound for the managed block.`;returned=`The resource stays open only inside its with block.`;bindings.push(`${context[2]} → managed resource`);}
 else if(returnedValue){syntax=`return sends ${returnedValue[1]} back to the caller and ends this function call.`;state=`The current function call is leaving its body.`;returned=`Caller receives ${returnedValue[1]}; return does not print it.`;}
 else if(guarded){syntax=`${trimmed} controls which expected path runs when the guarded operation succeeds or fails.`;state=`Python is entering the ${guarded[1]} part of the control flow.`;returned=`Execution follows the matching success or error path.`;}
 else if(branch){syntax=`${branch[1]} checks ${branch[2]} before choosing or repeating an indented block.`;state=`The next block depends on the condition or current item.`;returned=`Only the selected branch or current loop pass runs now.`;}
 else if(printLine){syntax=`print(...) evaluates its argument and writes one line to the program output.`;state=`The program's stored names remain available after display.`;if(line===trimmed){const value=d.output[printed.count++];returned=value===undefined?'A line is displayed; see the completed output after the call.':`Displays: ${value}`;}else returned='This display happens when the containing function or loop runs.';}
 else if(assignment&&/[{[(]\s*$/.test(assignment[3])){syntax=`Begin building the ${assignment[3].trim()==='{'?'dictionary':assignment[3].trim()==='['?'list':'grouped value'} assigned to ${assignment[1]}; following lines add entries.`;state=`${assignment[1]} is being assembled; it is not complete yet.`;returned='The following indented entries complete this collection.';}
 else if(mappingEntry){syntax=`Add the ${mappingEntry[1]} entry with value ${mappingEntry[2].replace(/,$/,'')}.`;state=`The dictionary now includes ${mappingEntry[1]} as one key.`;returned='This key and description become part of the completed mapping.';bindings.push(`${mappingEntry[1]} → ${mappingEntry[2].replace(/,$/,'')}`);}
 else if(trimmed==='}'){syntax='Close the dictionary literal after its final entry.';state='The dictionary value is now complete.';returned='The completed mapping can be used by later code.';}
 else if(assignment){const name=assignment[1],op=assignment[2],value=assignment[3];syntax=`Evaluate ${value} first, then ${op==='='?'bind':'update'} ${name}.`;state=`${name} now records ${op==='='?value:`its previous value ${op} ${value}`}.`;returned=`Assignment updates the program state; it does not display the value.`;bindings.push(`${name} ← ${value}`);}
 else if(trimmed.startsWith('#')){syntax='A comment explains intent to a reader; Python skips it.';state='Program values do not change on this line.';returned='No output is produced.';}
 else {syntax=`${title}: ${trimmed||'blank line'}`;state='Follow this statement in the current scope.';returned='The next line continues the same program path.';}
 const caution=d.mistakes.length?d.mistakes[0][1]:'Read the exact names and current scope before predicting the next step.';
 return {title,syntax,state,returned,misunderstanding:caution,context:[d.visualInput,`Scope: ${line===trimmed?'module':'indented block'}`,...bindings.slice(-3)],effect:returned};
}
const docs={
 modules:[{title:'Python Tutorial: Modules',url:'https://docs.python.org/3/tutorial/modules.html'},{title:'Python: The import system',url:'https://docs.python.org/3/reference/import.html'},{title:'Python: The __main__ top-level environment',url:'https://docs.python.org/3/library/__main__.html'}],
 setup:[{title:'Python: venv — Creation of virtual environments',url:'https://docs.python.org/3/library/venv.html'},{title:'pip User Guide',url:'https://pip.pypa.io/en/stable/user_guide/'},{title:'PyPI: Finding and installing packages',url:'https://docs.pypi.org/using-pypi/finding-and-installing/'}],
 packaging:[{title:'Python Packaging User Guide: Writing pyproject.toml',url:'https://packaging.python.org/en/latest/guides/writing-pyproject-toml/'},{title:'uv: Working on projects',url:'https://docs.astral.sh/uv/guides/projects/'},{title:'Poetry: Basic usage',url:'https://python-poetry.org/docs/basic-usage/'},{title:'Conda: Managing environments',url:'https://docs.conda.io/projects/conda/en/stable/user-guide/tasks/manage-environments.html'}]
};
const words=(text)=>text.trim().split('\n');
const exp=(title,question,code,output)=>({title,question,code:words(code).join('\n'),output:output.join('\n'),tests:outputTests(output)});
const stages=(labels,code,input)=>labels.map((label,index)=>[label,code[index],label,input,label]);
function entry(d){
 d.code=words(d.code);
 d.trace=stages(d.steps,d.code,d.visualInput);
 if(d.code.length!==d.steps.length)throw new Error(d.id+': every worked line needs one visual step');
 d.prediction.code=words(d.prediction.code).join('\n');
 d.experiments=d.experiments.map(([title,question,code,output])=>exp(title,question,code,output));
 return d;
}

export const lessons=[
 entry({id:'py-imports-basics',title:'Import Modules and Names',minutes:35,prerequisites:['py-functions-capstone'],concepts:['modules','import','from ... import','qualified names','aliases'],tag:'imports',topic:'Imports make names from another module available to your code.',why:'Imports let a program reuse tested code instead of rewriting common operations. A module name also shows where a function or value comes from.',model:'A module is a labeled toolbox. import math keeps the toolbox name visible; from statistics import mean brings one selected tool into the current namespace.',vocab:[['Module','A Python file or built-in library grouping related names.'],['import','Loads a module and binds its module name in the current namespace.'],['Qualified name','A name written through its module, such as math.pi.'],['Alias','A shorter local name created with import module as short_name.']],mistakes:[['import math puts pi directly in the current namespace.','Use math.pi after import math; the module name qualifies the value.'],['from math import pi binds the module name math.','It imports only the selected name pi.'],['Every import statement reruns a module.','A module is normally initialized once per process, then reused.']],code:String.raw`import math
from statistics import mean
radius = 3
circumference = 2 * math.pi * radius
average = mean([4, 7, 10])
print(round(circumference, 2))
print(average)
print(math.__name__)`,output:['18.85','7','math'],steps:['Load a module','Select one name','Set an input','Use a qualified value','Call an imported function','Round for display','Display the average','Inspect the module name'],visualInput:'Module names and values',visualTitle:'Imports make module names available',visualCaption:'Follow source modules into local names, then trace a qualified call to its displayed value.',prediction:{code:String.raw`import math as m
print(round(m.sqrt(81), 1))`,output:['9.0'],prompt:'Which name refers to the imported module after the alias is assigned?',options:['math','m','sqrt'],correct:1,feedback:['The alias changes the local module name.','m refers to the imported math module.','sqrt is a name inside the module, not the module alias.']},impl:{goal:'Import math and mean, then display a circumference and average.',starter:String.raw`# TODO: import math and mean
values = [3, 6, 9]
# TODO: print the circumference for radius 2, rounded to 2 places
# TODO: print the average`,solution:String.raw`import math
from statistics import mean
values = [3, 6, 9]
print(round(2 * math.pi * 2, 2))
print(mean(values))`,expected:['12.57','6']},advanced:{goal:'Use an alias and a selected statistics function with changed values.',starter:String.raw`# TODO: import math as m and median
values = [2, 4, 8, 10]
# TODO: print the square root of 81 and the median`,solution:String.raw`import math as m
from statistics import median
values = [2, 4, 8, 10]
print(round(m.sqrt(81), 1))
print(median(values))`,expected:['9.0','6.0']},debug:{code:String.raw`import math
print(math.squareroot(9))`,observed:'AttributeError: math has no function named squareroot.',expectedError:'AttributeError',prompt:'Check the math module documentation for the name of its square-root function.',explanation:'The import succeeds, but math has no squareroot name. Its square-root function is sqrt, so call math.sqrt(9).'},experiments:[['Compare import styles','Call the same function through a module and through a selected import.',String.raw`import math
from math import sqrt
print(math.sqrt(16))
print(sqrt(16))`,['4.0','4.0']],['Try a different alias','Use a module alias and inspect pi.',String.raw`import math as geometry
print(round(geometry.pi, 2))`,['3.14']]],reflection:'Explain which names are bound by import math and from statistics import mean, and why math.pi shows its source.',review:'If the code says from statistics import mean, how do you call the imported function?',sources:docs.modules}),
 entry({id:'py-standard-library',title:'Choose a Standard Library Tool',minutes:35,prerequisites:['py-imports-basics'],concepts:['standard library','collections.Counter','statistics.median','datetime.date','reuse'],tag:'standard-library',topic:'Python ships with standard modules for many everyday tasks.',why:'The standard library is available with Python and covers many common needs. Choosing a tool that already fits keeps code shorter and easier to maintain.',model:'A library module is a tested tool shelf. Identify the job, import the focused tool, and pass it the data it expects.',vocab:[['Standard library','Modules distributed with Python itself.'],['Counter','A collections tool that counts hashable values.'],['median','A statistics function that finds the middle of numeric data.'],['API','The names and behaviors a module makes available.']],mistakes:[['A standard-library name must be installed with pip.','The standard library ships with Python; third-party packages are installed separately.'],['Counter stores only the total number of items.','Counter maps each distinct value to its count.'],['Every useful task needs a new dependency.','Check the standard library first, then add a package when a real need remains.']],code:String.raw`from collections import Counter
from statistics import median
minutes = [18, 22, 18, 31, 25]
counts = Counter(minutes)
middle = median(minutes)
print(counts[18])
print(middle)
print(counts.most_common(1)[0][0])`,output:['2','22','18'],steps:['Import counting tool','Import summary function','Prepare observations','Count categories','Find the middle value','Read one count','Display the median','Select the most common value'],visualInput:'Study-time observations',visualTitle:'A standard module supplies a focused tool',visualCaption:'Follow observations into library operations and inspect the small results they return.',prediction:{code:String.raw`from collections import Counter
labels = Counter(["blue", "gold", "blue"])
print(labels["blue"])
print(labels["gold"])`,output:['2','1'],prompt:'How many times does Counter record blue and gold?',options:['blue 2; gold 1','blue 1; gold 2','both 2'],correct:0,feedback:['blue occurs twice and gold once.','These counts are reversed.','Counter keeps a separate count for each key.']},impl:{goal:'Use Counter to count ratings and median to find the middle rating.',starter:String.raw`# TODO: import Counter and median
ratings = [4, 5, 4, 3, 5, 4]
# TODO: print the count of 4
# TODO: print the median`,solution:String.raw`from collections import Counter
from statistics import median
ratings = [4, 5, 4, 3, 5, 4]
print(Counter(ratings)[4])
print(median(ratings))`,expected:['3','4.0']},advanced:{goal:'Use a standard-library date to compare two explicit dates.',starter:String.raw`# TODO: import date
today = date(2026, 10, 24)
deadline = date(2026, 11, 1)
print((deadline - today).days)
print(deadline.isoformat())`,solution:String.raw`from datetime import date
today = date(2026, 10, 24)
deadline = date(2026, 11, 1)
print((deadline - today).days)
print(deadline.isoformat())`,expected:['8','2026-11-01']},debug:{code:String.raw`from collections import Counter
items = Counter(["a", "b", "a"])
print(items.total_count)`,observed:'AttributeError: Counter has no total_count attribute.',expectedError:'AttributeError',prompt:'Check the Counter documentation for lookup and ranking methods.',explanation:'Counter provides counts by key and methods such as most_common. Read the count with items["a"]; total_count is not a Counter method.'},experiments:[['Count categories','Compare two distinct counts.',String.raw`from collections import Counter
counts = Counter(["red", "red", "green"])
print(counts["red"])
print(counts["green"])`,['2','1']],['Choose another summary','Find the median of an even-length list.',String.raw`from statistics import median
print(median([2, 5, 9, 12]))`,['7.0']]],reflection:'Explain how the standard library avoids reimplementing counting or a median, and when a third-party package could be justified.',review:'Which module provides Counter, and what does Counter map each category to?',visualInput:'A small list of study observations',visualTitle:'A standard module supplies a focused tool',visualCaption:'Follow observations into a library operation and inspect its result.',sources:[{title:'Python Standard Library: collections.Counter',url:'https://docs.python.org/3/library/collections.html#collections.Counter'},{title:'Python Standard Library: statistics',url:'https://docs.python.org/3/library/statistics.html'},{title:'Python Standard Library: datetime',url:'https://docs.python.org/3/library/datetime.html'}]}),
 entry({id:'py-own-modules',title:'Create and Import Your Own Module',minutes:40,prerequisites:['py-standard-library'],concepts:['module files','import path','module namespace','reusable functions'],tag:'modules',topic:'A Python module can be your own .py file containing reusable names.',why:'Moving a focused function into its own file gives it a clear home and lets other files reuse it rather than copying its code.',model:'A .py file becomes a module name. Python searches its import path, loads the file, then makes its defined names available through that module.',vocab:[['Module file','A Python source file, usually ending in .py.'],['Import path','Places Python searches when resolving an import.'],['Namespace','Names available through a module or scope.'],['Top-level code','Statements Python executes when it first imports a module.']],mistakes:[['A module file must be copied into every program that uses it.','Place it where the project can import it and reuse its module name.'],['The filename and import spelling can differ freely.','Use the exact valid module name created from the filename.'],['Top-level statements are harmless during import.','Python runs module-level statements at first import; keep reusable modules focused.']],code:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
module_source = "def word_count(text):\n    return len(text.split())\n"
with TemporaryDirectory() as folder:
    path = Path(folder) / "reading_tools.py"
    path.write_text(module_source, encoding="utf-8")
    sys.path.insert(0, folder)
    import reading_tools
    count = reading_tools.word_count("Python modules share useful work")
    print(count)
    sys.path.remove(folder)
    sys.modules.pop("reading_tools", None)`,output:['5'],steps:['Load import support','Import path tools','Create isolated folder','Define reusable source','Open a temporary workspace','Choose the module path','Write UTF-8 source','Add its folder to search','Import the module','Call its function','Display the result','Restore the search path','Clear the import cache'],visualInput:'A small project module file',visualTitle:'A project file becomes a module',visualCaption:'Follow source code into Python’s import path, then call a function through its module namespace.',prediction:{code:String.raw`import math as m
print(m.__name__)
print(round(m.sqrt(25)))`,output:['math','5'],prompt:'Which module name is printed, and what whole-number result does sqrt return for 25?',options:['math and 5','m and 25','sqrt and 5.0'],correct:0,feedback:['The alias m refers to the module named math, and its square root is 5.','m is the local alias, not the module’s own name.','sqrt is a function name and the result is the integer 5.']},impl:{goal:'Write a tiny Python module in an isolated folder and import its function.',starter:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
module_source = "def double(value):\n    return value * 2\n"
with TemporaryDirectory() as folder:
    path = Path(folder) / "number_tools.py"
    # TODO: write source, add folder to sys.path and import number_tools
    # TODO: print double(7), then restore path and module cache`,solution:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
module_source = "def double(value):\n    return value * 2\n"
with TemporaryDirectory() as folder:
    path = Path(folder) / "number_tools.py"
    path.write_text(module_source, encoding="utf-8")
    sys.path.insert(0, folder)
    import number_tools
    print(number_tools.double(7))
    sys.path.remove(folder)
    sys.modules.pop("number_tools", None)`,expected:['14']},advanced:{goal:'Create a module with a public helper and call it through its module name.',starter:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
code = "def initials(name):\n    return ''.join(part[0].upper() for part in name.split())\n"
with TemporaryDirectory() as folder:
    (Path(folder) / "name_tools.py").write_text(code, encoding="utf-8")
    # TODO: import name_tools and print initials for Ada Lovelace`,solution:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
code = "def initials(name):\n    return ''.join(part[0].upper() for part in name.split())\n"
with TemporaryDirectory() as folder:
    (Path(folder) / "name_tools.py").write_text(code, encoding="utf-8")
    sys.path.insert(0, folder)
    import name_tools
    print(name_tools.initials("Ada Lovelace"))
    sys.path.remove(folder)
    sys.modules.pop("name_tools", None)`,expected:['AL']},debug:{code:String.raw`print(reading_tool.word_count("one two"))`,observed:'NameError: reading_tool is not defined; the module filename is reading_tools.py.',expectedError:'NameError',prompt:'Compare the exact module filename with the imported name.',explanation:'The file is reading_tools.py, so its module name is reading_tools. Python names must match at the import and use sites.'},experiments:[['Change the helper','Create and import a function that triples an input.',String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    (Path(folder) / "tiny_math.py").write_text("def triple(n):\n    return n * 3\n", encoding="utf-8")
    sys.path.insert(0, folder)
    import tiny_math
    print(tiny_math.triple(4))
    sys.path.remove(folder)
    sys.modules.pop("tiny_math", None)`,['12']],['Inspect module names','Separate a module name from one function name.',String.raw`import statistics
print(statistics.__name__)
print(statistics.mean.__name__)`,['statistics','mean']]],reflection:'Explain how the filename, import name, search path and reusable function relate. Why does a normal project not need to edit sys.path?',review:'If a project contains reading_tools.py, which import statement binds reading_tools?',sources:docs.modules}),
 entry({id:'py-packages',title:'Organize Related Modules into a Package',minutes:40,prerequisites:['py-own-modules'],concepts:['package directories','__init__.py','submodules','relative imports','public API'],tag:'packages',topic:'A package groups related modules under one importable project name.',why:'As a project grows, one file can become crowded. A package gives related modules a folder and lets its initializer expose a small, deliberate public interface.',model:'A package is a directory of modules. __init__.py can expose selected names; a submodule stores a focused responsibility, and imports connect them.',vocab:[['Package','A folder grouping importable modules under a package name.'],['Submodule','A module stored within a package, such as study_tools.labels.'],['__init__.py','A package initialization file that may expose selected names.'],['Relative import','An import such as from .labels import label, resolved from the current package.']],mistakes:[['Every function belongs in __init__.py.','Keep implementations in focused submodules; expose a small API when useful.'],['A package and a module are the same file shape.','A module is one file; a package groups modules under a directory name.'],['Relative imports work from every context.','Relative imports are for code running as part of a package; use a clear entry point for an application.']],code:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "study_tools"
    package.mkdir()
    (package / "__init__.py").write_text("from .labels import label\n", encoding="utf-8")
    (package / "labels.py").write_text("def label(topic):\n    return 'Study: ' + topic\n", encoding="utf-8")
    sys.path.insert(0, folder)
    from study_tools import label
    print(label("Python"))
    sys.path.remove(folder)
    sys.modules.pop("study_tools", None)
    sys.modules.pop("study_tools.labels", None)`,output:['Study: Python'],steps:['Load import support','Import path tools','Create an isolated workspace','Open a temporary project','Choose the package directory','Create its folder','Expose a public name','Define the submodule','Add the project root to search','Import the public function','Call the function','Restore the search path','Clear package cache','Clear submodule cache'],visualInput:'Package folder, initializer and module',visualTitle:'A package connects focused modules',visualCaption:'Follow the package folder into a submodule, then trace an exported function to its caller.',prediction:{code:String.raw`from pathlib import Path
print((Path("study_tools") / "labels.py").as_posix())`,output:['study_tools/labels.py'],prompt:'What path does joining the package folder and submodule filename describe?',options:['A module inside the package','A new Python interpreter','Only the package name'],correct:0,feedback:['The joined path points to labels.py inside study_tools.','A path join does not start an interpreter.','The result contains both the directory and filename.']},impl:{goal:'Create a package with one submodule and import a selected public function.',starter:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "greeting_tools"
    package.mkdir()
    # TODO: write __init__.py and greetings.py
    # TODO: add folder to sys.path and import greeting
    # TODO: print greeting("Mina") and clean up`,solution:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "greeting_tools"
    package.mkdir()
    (package / "__init__.py").write_text("from .greetings import greeting\n", encoding="utf-8")
    (package / "greetings.py").write_text("def greeting(name):\n    return 'Hello, ' + name\n", encoding="utf-8")
    sys.path.insert(0, folder)
    from greeting_tools import greeting
    print(greeting("Mina"))
    sys.path.remove(folder)
    sys.modules.pop("greeting_tools", None)
    sys.modules.pop("greeting_tools.greetings", None)`,expected:['Hello, Mina']},advanced:{goal:'Import a function from a package submodule and keep the initializer small.',starter:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "text_tools"
    package.mkdir()
    # TODO: create __init__.py and words.py with count_words
    # TODO: import count_words and print its result`,solution:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "text_tools"
    package.mkdir()
    (package / "__init__.py").write_text("", encoding="utf-8")
    (package / "words.py").write_text("def count_words(text):\n    return len(text.split())\n", encoding="utf-8")
    sys.path.insert(0, folder)
    from text_tools.words import count_words
    print(count_words("small packages stay clear"))
    sys.path.remove(folder)
    sys.modules.pop("text_tools", None)
    sys.modules.pop("text_tools.words", None)`,expected:['4']},debug:{code:String.raw`import types; study_tools = types.ModuleType('study_tools'); study_tools.label = lambda topic: topic; print(study_tools.make_label('Python'))`,observed:'AttributeError: the package exports label, not make_label.',expectedError:'AttributeError',prompt:'Inspect the package initializer and the selected public names.',explanation:'The initializer imports label from .labels. Call study_tools.label(...) or import label directly; make_label is not defined.'},experiments:[['Import a submodule helper','Select a function directly from a package submodule.',String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    package = Path(folder) / "count_tools"
    package.mkdir()
    (package / "__init__.py").write_text("", encoding="utf-8")
    (package / "numbers.py").write_text("def total(values):\n    return sum(values)\n", encoding="utf-8")
    sys.path.insert(0, folder)
    from count_tools.numbers import total
    print(total([2, 3, 5]))
    sys.path.remove(folder)
    sys.modules.pop("count_tools", None)
    sys.modules.pop("count_tools.numbers", None)`,['10']],['Expose a small API','Read the names that an initializer makes public.',String.raw`public_names = ["clean", "total"]
for name in public_names:
    print(name)`,['clean','total']]],reflection:'Describe the roles of the package folder, __init__.py, submodule and selected public name.',review:'What does from .labels import label mean inside a package initializer?',sources:docs.modules}),
 entry({id:'py-main-guard',title:'Separate Importing from Running a Script',minutes:35,prerequisites:['py-packages'],concepts:['__name__','__main__','main function','import side effects','entry point'],tag:'main-guard',topic:'The __main__ guard runs an entry point only when a file is started as a script.',why:'A file can be both reusable and directly runnable. Guarding its entry point prevents startup behavior from happening just because another module imports it.',model:'Python assigns __name__ according to how a file is used. Direct execution uses __main__; importing uses the module path. An if guard chooses the direct-run behavior.',vocab:[['__name__','A special name identifying how the current module is running.'],['__main__','The name assigned to the top-level script being executed.'],['Entry point','The function or command that starts an application workflow.'],['Import side effect','A visible action performed merely because a module was imported.']],mistakes:[['The guarded main function runs during an ordinary import.','The guard is false during import, so the entry point is skipped.'],['Every statement belongs inside main().','Reusable definitions can stay at module level; startup actions belong in main().'],['__main__.py and the name guard are the same thing.','The expression is a guard; __main__.py is a package execution file.']],code:String.raw`import math
def circumference(radius):
    return round(2 * math.pi * radius, 2)
def main():
    print("Study circle")
    print(circumference(3))
if __name__ == "__main__":
    main()`,output:['Study circle','18.85'],steps:['Import a library','Define reusable behavior','Return a calculation','Define the entry point','Display a heading','Call the reusable function','Check the execution mode','Start the entry point'],visualInput:'Module definitions and startup work',visualTitle:'The main guard controls startup',visualCaption:'Follow reusable definitions into an entry point, then see the execution-mode check decide whether it runs.',prediction:{code:String.raw`def main():
    print("started")
if __name__ == "another_module":
    main()
print("module ready")`,output:['module ready'],prompt:'If Python imports this code under another module name, which lines run?',options:['Only module ready','started, then module ready','Nothing'],correct:0,feedback:['The guard is false, but the unguarded print still runs.','main is skipped; only the final line runs.','The final top-level print runs during import.']},impl:{goal:'Put startup behavior in main and guard its call so importing the module does not start the app.',starter:String.raw`def make_message(topic):
    return "Ready: " + topic
def main():
    # TODO: print a message for Python
    pass
# TODO: call main only when __name__ is "__main__"`,solution:String.raw`def make_message(topic):
    return "Ready: " + topic
def main():
    print(make_message("Python"))
if __name__ == "__main__":
    main()`,expected:['Ready: Python']},advanced:{goal:'Call a reusable calculation from a guarded main function.',starter:String.raw`def total(values):
    return sum(values)
def main():
    # TODO: display the total of [12, 8, 5]
    pass
# TODO: guard the call to main`,solution:String.raw`def total(values):
    return sum(values)
def main():
    print(total([12, 8, 5]))
if __name__ == "__main__":
    main()`,expected:['25']},debug:{code:String.raw`def main():
    print("I run during import")
main()`,observed:'I run during import',prompt:'Put the startup call behind the module execution check.',explanation:'A module-level main() call runs whenever the file is imported. Use if __name__ == "__main__": main() so ordinary imports can reuse definitions without starting the application.',tests:outputTests([])},experiments:[['Check an imported name','Compare a package module name with the direct-run name.',String.raw`module_name = "study_tools.report"
print(module_name == "__main__")
print("definitions can still be imported")`,['False','definitions can still be imported']],['Add a second helper','Call reusable behavior from guarded startup.',String.raw`def square(value):
    return value * value
def main():
    print(square(6))
if __name__ == "__main__":
    main()`,['36']]],reflection:'Explain the different __name__ values during direct execution and import. Which statements should be in main()?',review:'Why place main() behind if __name__ == "__main__"?',sources:docs.modules}),
 entry({id:'py-virtual-environments',title:'Isolate a Project with a Virtual Environment',minutes:40,prerequisites:['py-main-guard'],concepts:['venv','interpreter selection','activation','environment isolation','reproducibility'],tag:'virtual-environments',topic:'A virtual environment gives one project its own Python context and installed packages.',why:'Projects can need different package versions. An isolated environment keeps those installations from colliding with system Python or another project.',model:'Create .venv with the chosen Python, activate it so the shell selects that interpreter, install declared dependencies there, and recreate the environment when needed.',vocab:[['Virtual environment','A project-specific environment with its own installed packages.'],['Interpreter','The Python program executing source code.'],['Activation','A shell convenience that puts an environment executable first on PATH.'],['sys.prefix','The active environment prefix; compare with sys.base_prefix in native Python to detect a venv.']],mistakes:[['Activation is required for the environment Python to run.','Activation changes shell command selection; a full path to its Python also works.'],['The .venv directory should be committed and copied.','Environments are machine-specific; share dependency declarations and recreate them.'],['VIRTUAL_ENV reliably detects every active venv.','It is set on activation, but an environment can be used without activation.']],code:String.raw`project = "study-notes"
environment = ".venv"
print("Create:", "python -m venv " + environment)
print(r"PowerShell activation: .venv\Scripts\Activate.ps1")
print("Install:", "python -m pip install -r requirements.txt")
print("Keep out of version control:", environment + "/")
print("Native check: compare sys.prefix with sys.base_prefix")`,output:['Create: python -m venv .venv','PowerShell activation: .venv\\Scripts\\Activate.ps1','Install: python -m pip install -r requirements.txt','Keep out of version control: .venv/','Native check: compare sys.prefix with sys.base_prefix'],steps:['Name the project','Choose the environment folder','Create its interpreter context','Activate in PowerShell','Install declared requirements','Exclude generated environment','Check native interpreter identity'],visualInput:'Project environment setup',visualTitle:'One project selects one environment',visualCaption:'Follow project setup from environment creation to activation and package installation; generated files stay local.',prediction:{code:String.raw`project = "garden-log"
print("python -m venv " + project + "/.venv")
print("share the .venv folder")`,output:['python -m venv garden-log/.venv','share the .venv folder'],prompt:'What should a teammate normally recreate instead of copying?',options:['The .venv folder','The dependency declaration','Both are always copied'],correct:1,feedback:['The environment contains machine-specific interpreter files and installed packages.','Share declared dependencies and recreate the environment.','Copying both is not the usual portable setup.']},impl:{goal:'Print a safe setup sequence for a project using a local virtual environment.',starter:String.raw`project = "reading-log"
environment = ".venv"
# TODO: display the venv creation command
# TODO: display PowerShell activation
# TODO: display requirement install and environment ignore`,solution:String.raw`project = "reading-log"
environment = ".venv"
print("Create:", "python -m venv " + environment)
print(r"Activate: .venv\Scripts\Activate.ps1")
print("Install:", "python -m pip install -r requirements.txt")
print("Ignore:", environment + "/")`,expected:['Create: python -m venv .venv','Activate: .venv\\Scripts\\Activate.ps1','Install: python -m pip install -r requirements.txt','Ignore: .venv/']},advanced:{goal:'Describe create, activate, verify and deactivate steps.',starter:String.raw`steps = ["python -m venv .venv", "# TODO: activate", "python -m pip --version", "# TODO: deactivate"]
for step in steps:
    print(step)`,solution:String.raw`steps = ["python -m venv .venv", r".venv\Scripts\Activate.ps1", "python -m pip --version", "deactivate"]
for step in steps:
    print(step)`,expected:['python -m venv .venv','.venv\\Scripts\\Activate.ps1','python -m pip --version','deactivate']},debug:{code:String.raw`environment = ".venv"
print("python -m pip install .venv")`,observed:'python -m pip install .venv',prompt:'Separate the command that creates an environment from the command that installs packages into it.',explanation:'python -m venv .venv creates the environment. Once its interpreter is selected, python -m pip install ... installs a dependency; .venv is not itself a package.',tests:outputTests(['Create with: python -m venv .venv','Install into the selected environment with its Python -m pip'])},experiments:[['Separate setup actions','Show environment creation and package installation separately.',String.raw`commands = ["python -m venv .venv", "python -m pip install rich"]
for command in commands:
    print(command)`,['python -m venv .venv','python -m pip install rich']],['Select an interpreter directly','Show the environment Python path without activation.',String.raw`print(r".venv\Scripts\python.exe -m pip --version")
print("Activation changes PATH for convenience")`,['.venv\\Scripts\\python.exe -m pip --version','Activation changes PATH for convenience']]],reflection:'Explain why environments are recreated rather than committed, what activation changes, and how native Python can identify a venv.',review:'What does python -m venv .venv create, and why should .venv usually stay out of version control?',sources:[...docs.setup,{title:'Python: sys.prefix and sys.base_prefix',url:'https://docs.python.org/3/library/sys.html#sys.prefix'}]}),
 entry({id:'py-pip-pypi',title:'Install Third-Party Packages with pip',minutes:40,prerequisites:['py-virtual-environments'],concepts:['pip','PyPI','package requirements','import names','requirements.txt','dependency review'],tag:'pip-pypi',topic:'pip installs third-party packages into the Python environment selected by its interpreter.',why:'External packages add capabilities beyond the standard library. Running pip through the chosen Python helps ensure the package lands in the environment that will run the code.',model:'Choose a trusted package and version requirement, select the project interpreter, install from an index such as PyPI, then import the name documented by its author.',vocab:[['pip','A commonly used installer for Python packages.'],['PyPI','A public index where Python packages can be published and found.'],['Requirement','A package name with optional version constraints.'],['requirements.txt','A text file commonly used to list install requirements.']],mistakes:[['pip always installs into the Python I intended.','Use python -m pip so the chosen interpreter runs pip.'],['A package name and its import name must match.','Some distributions expose a different import name; read the project documentation.'],['Installing any package is risk-free.','Review the project and source; install within a project environment.']],code:String.raw`package = "rich"
requirement = "rich>=14"
print("Package index:", "PyPI")
print("Install:", "python -m pip install " + package)
print("Import in Python:", "import " + package)
print("Version requirement:", requirement)
print("Install a project list:", "python -m pip install -r requirements.txt")`,output:['Package index: PyPI','Install: python -m pip install rich','Import in Python: import rich','Version requirement: rich>=14','Install a project list: python -m pip install -r requirements.txt'],steps:['Choose a dependency','Describe acceptable versions','Identify an index','Select interpreter-aware installer','Use the documented import','Record a version constraint','Install declared project requirements'],visualInput:'Third-party package and project requirement',visualTitle:'pip installs into the selected Python',visualCaption:'Follow a dependency from its index to an interpreter-aware install and a documented import.',prediction:{code:String.raw`package = "beautifulsoup4"
import_name = "bs4"
print(package)
print(import_name)`,output:['beautifulsoup4','bs4'],prompt:'Do a distribution name and Python import name have to be identical?',options:['Yes, always','No; use the package documentation','pip chooses the import spelling'],correct:1,feedback:['Some projects use matching names, but this is not guaranteed.','A distribution can provide a different import name, so follow its documentation.','pip installs distributions; it does not choose source-level import spelling.']},impl:{goal:'Prepare a dependency note with the index, interpreter-aware install and import step.',starter:String.raw`package = "rich"
requirement = "rich>=14"
# TODO: show the PyPI index
# TODO: show python -m pip install package
# TODO: show its import and requirements-file command`,solution:String.raw`package = "rich"
requirement = "rich>=14"
print("Index: PyPI")
print("Install:", "python -m pip install " + package)
print("Import:", "import " + package)
print("Requirement:", requirement)
print("Project install: python -m pip install -r requirements.txt")`,expected:['Index: PyPI','Install: python -m pip install rich','Import: import rich','Requirement: rich>=14','Project install: python -m pip install -r requirements.txt']},advanced:{goal:'Show how to inspect, check and remove a dependency.',starter:String.raw`package = "rich"
commands = [
    # TODO: show package information
    # TODO: check dependency consistency
    # TODO: uninstall the package
]
for command in commands:
    print(command)`,solution:String.raw`package = "rich"
commands = ["python -m pip show " + package, "python -m pip check", "python -m pip uninstall " + package]
for command in commands:
    print(command)`,expected:['python -m pip show rich','python -m pip check','python -m pip uninstall rich']},debug:{code:String.raw`pip install rich`,observed:'SyntaxError: pip is a terminal command, not a Python statement.',expectedError:'SyntaxError',prompt:'Decide whether this line belongs in Python code or in a project terminal.',explanation:'pip install rich is a shell command. In a terminal, python -m pip install rich runs the installer with the selected interpreter; the Learning OS runner stays offline.'},experiments:[['Add a dependency','Show two requirements and the command to install them.',String.raw`requirements = ["rich>=14", "httpx>=0.27"]
for item in requirements:
    print(item)
print("python -m pip install -r requirements.txt")`,['rich>=14','httpx>=0.27','python -m pip install -r requirements.txt']],['Inspect before removing','Display inspection and removal commands.',String.raw`package = "rich"
print("python -m pip show " + package)
print("python -m pip uninstall " + package)`,['python -m pip show rich','python -m pip uninstall rich']]],reflection:'Explain how python -m pip selects an installer, how PyPI relates to pip, and why package names and sources matter.',review:'Why use python -m pip instead of a bare pip command?',sources:docs.setup}),
 entry({id:'py-pyproject-toml',title:'Describe a Project with pyproject.toml',minutes:40,prerequisites:['py-pip-pypi'],concepts:['TOML','pyproject.toml','project metadata','dependencies','build-system','lockfiles'],tag:'pyproject',topic:'pyproject.toml gives packaging and development tools a shared place to read project configuration.',why:'A project description helps tools agree on its name, supported Python versions and dependencies. A separate lockfile can record a resolved environment for repeatable installs.',model:'The [project] table describes project metadata and runtime requirements. [build-system] names the build backend; [tool] holds tool-specific settings. A tool-managed lockfile records a resolution separately.',vocab:[['TOML','A readable configuration format used by pyproject.toml.'],['[project]','A table for standard project metadata and declared dependencies.'],['[build-system]','A table naming the build backend and its build requirements.'],['Lockfile','A tool-generated record of resolved package versions.']],mistakes:[['pyproject.toml belongs to only one tool.','It supports standard project/build tables and tool-specific [tool.*] settings.'],['A dependency list and lockfile mean the same thing.','The project declares acceptable requirements; a lockfile records one resolution.'],['Runtime requirements belong in build-system.requires.','Runtime dependencies belong in project.dependencies; build requirements support building.']],code:String.raw`import tomllib
from io import BytesIO
text = '[project]\nname = "study-notes"\nversion = "0.1.0"\nrequires-python = ">=3.11"\ndependencies = ["rich>=14"]\n'
data = tomllib.load(BytesIO(text.encode("utf-8")))
project = data["project"]
print(project["name"])
print(project["requires-python"])
print(project["dependencies"][0])`,output:['study-notes','>=3.11','rich>=14'],steps:['Import TOML parser','Import byte stream support','Describe project metadata','Parse the configuration','Select the project table','Read the project name','Read Python compatibility','Read a dependency'],visualInput:'TOML project configuration',visualTitle:'Project metadata separates requirements and tools',visualCaption:'Follow TOML text into standard project fields, apart from build and tool settings.',prediction:{code:String.raw`project = {"dependencies": ["rich>=14"], "requires-python": ">=3.11"}
print(project["dependencies"][0])
print(project["requires-python"])`,output:['rich>=14','>=3.11'],prompt:'Which field declares package requirements, and which declares supported Python versions?',options:['dependencies; requires-python','build-system; name','requires-python; dependencies'],correct:0,feedback:['The dependency list and Python constraint are separate standard project fields.','build-system describes build tooling; name identifies the project.','These fields are reversed.']},impl:{goal:'Parse TOML project data and display the name, Python constraint and dependency.',starter:String.raw`import tomllib
from io import BytesIO
text = '[project]\nname = "garden-log"\nrequires-python = ">=3.11"\ndependencies = ["rich>=14"]\n'
# TODO: parse the TOML bytes and select project
# TODO: print its three fields`,solution:String.raw`import tomllib
from io import BytesIO
text = '[project]\nname = "garden-log"\nrequires-python = ">=3.11"\ndependencies = ["rich>=14"]\n'
data = tomllib.load(BytesIO(text.encode("utf-8")))
project = data["project"]
print(project["name"])
print(project["requires-python"])
print(project["dependencies"][0])`,expected:['garden-log','>=3.11','rich>=14']},advanced:{goal:'Keep runtime dependencies separate from the build backend requirements.',starter:String.raw`runtime = ["rich>=14"]
build = ["hatchling>=1.26"]
# TODO: label both lists and explain lockfile role`,solution:String.raw`runtime = ["rich>=14"]
build = ["hatchling>=1.26"]
print("Runtime:", runtime[0])
print("Build:", build[0])
print("Lockfile records resolved versions separately")`,expected:['Runtime: rich>=14','Build: hatchling>=1.26','Lockfile records resolved versions separately']},debug:{code:String.raw`import tomllib
from io import BytesIO
text = '[project]\nname = "garden-log"\nrequires-python = ">=3.11"\n'
data = tomllib.load(BytesIO(text.encode("utf-8")))
print(data["project"]["require-python"])`,observed:'KeyError: the key is requires-python, not require-python.',expectedError:'KeyError',prompt:'Compare the documented metadata spelling with the dictionary key used by the code.',explanation:'The standard field is requires-python, with the final s. Dictionary key spelling must match exactly.'},experiments:[['Add a tool setting','Parse a tool-owned table separately from project data.',String.raw`import tomllib
from io import BytesIO
text = '[project]\nname = "study-notes"\n[tool.checker]\nstrict = true\n'
data = tomllib.load(BytesIO(text.encode()))
print(data["project"]["name"])
print(data["tool"]["checker"]["strict"])`,['study-notes','True']],['Separate runtime and build lists','Read two dependency lists with different purposes.',String.raw`runtime = ["rich>=14"]
build = ["hatchling>=1.26"]
print(runtime[0])
print(build[0])`,['rich>=14','hatchling>=1.26']]],reflection:'Explain what belongs in [project], [build-system] and [tool.*], and how declared requirements differ from resolved lock state.',review:'What does [project].dependencies describe, and what does a lockfile record?',sources:docs.packaging}),
 entry({id:'py-tooling-choices',title:'Choose a Project and Environment Tool',minutes:40,prerequisites:['py-pyproject-toml'],concepts:['uv','Poetry','Conda','overlapping workflows','lockfiles','team consistency'],tag:'python-tooling',topic:'uv, Poetry and Conda overlap but emphasize different project and environment workflows.',why:'Python has several tools for installing packages, managing environments and packaging projects. Understanding the overlap helps you follow the tool already used by a project rather than mixing incompatible state.',model:'Start from the project’s existing metadata, lockfile and team instructions. uv provides integrated Python project workflows; Poetry manages project dependencies, environments and packaging; Conda manages environments and Python plus non-Python packages.',vocab:[['uv','A Python project and package tool with environment, dependency and run workflows.'],['Poetry','A dependency manager and packaging tool with environment support.'],['Conda','An environment and package manager that can handle Python and non-Python packages.'],['Lockfile','A tool-specific file recording resolved package versions.']],mistakes:[['All tools use the same commands and lockfiles.','Commands, lock formats and conventions differ; follow the repository’s chosen workflow.'],['One tool is best for every Python project.','Choose for project constraints, platform support, package needs and team practice.'],['A lockfile means no review is needed.','Review changes and sources; a lockfile records resolution but is not a security guarantee.']],code:String.raw`roles = {
    "uv": "project workflows, environments, locks, and running",
    "Poetry": "dependency management, environments, and packaging",
    "Conda": "environments with Python and non-Python packages",
}
for name, role in roles.items():
    print(name + ": " + role)
print("Follow the project's documented tool and lockfile.")`,output:['uv: project workflows, environments, locks, and running','Poetry: dependency management, environments, and packaging','Conda: environments with Python and non-Python packages',"Follow the project's documented tool and lockfile."],steps:['Open the tool comparison','List an integrated project tool','Describe one workflow','Describe another workflow','Show environment breadth','Iterate through tool roles','Display a concise comparison','Follow repository setup instructions'],visualInput:'Project requirements and existing metadata',visualTitle:'Project tools overlap, but state must stay clear',visualCaption:'Compare tool roles, then follow the repository configuration and lockfile to keep setup consistent.',prediction:{code:String.raw`tool = "uv"
project_has_uv_lock = True
print("follow the existing lockfile:", project_has_uv_lock)
print("mix another manager without checking: safe")`,output:['follow the existing lockfile: True','mix another manager without checking: safe'],prompt:'Should you mix or replace the dependency manager without checking the project instructions?',options:['Yes, all lockfiles match','No, follow the project workflow','Only if Python is installed globally'],correct:1,feedback:['Different tools can create different lockfiles and environments.','Follow the repository manager and understand its state before changing it.','A global installation does not make project metadata compatible.']},impl:{goal:'Print a neutral comparison and a safe rule for choosing a project manager.',starter:String.raw`roles = {"uv": "project and environment workflow", "Poetry": "dependencies and packaging", "Conda": "Python and native package environments"}
# TODO: print each tool and role
# TODO: print a rule to follow project documentation`,solution:String.raw`roles = {"uv": "project and environment workflow", "Poetry": "dependencies and packaging", "Conda": "Python and native package environments"}
for name, role in roles.items():
    print(name + ": " + role)
print("Follow the project's documented tool.")`,expected:['uv: project and environment workflow','Poetry: dependencies and packaging','Conda: Python and native package environments',"Follow the project's documented tool."]},advanced:{goal:'Choose based on a project’s needs without claiming a universal winner.',starter:String.raw`needs = ["shared pyproject", "locked setup", "native scientific library"]
# TODO: display each need
# TODO: state which existing project evidence to inspect`,solution:String.raw`needs = ["shared pyproject", "locked setup", "native scientific library"]
for need in needs:
    print("Need:", need)
print("Check native package support and existing project instructions.")
print("No tool is best for every project.")`,expected:['Need: shared pyproject','Need: locked setup','Need: native scientific library','Check native package support and existing project instructions.','No tool is best for every project.']},debug:{code:String.raw`print("uv sync")
print("poetry install")
print("conda env create")`,observed:'uv sync\npoetry install\nconda env create',prompt:'Replace the mixed setup with a rule that follows the manager declared by the repository.',explanation:'uv, Poetry and Conda overlap but use distinct commands and project state. Inspect project configuration, lockfiles and contributor instructions; use the documented workflow.',tests:outputTests(['Use the manager and lockfile documented by this project.'])},experiments:[['Compare roles neutrally','Print concise descriptions without treating the tools as identical.',String.raw`roles = ["uv: integrated project workflow", "Poetry: dependency and packaging workflow", "Conda: Python and native package environments"]
for role in roles:
    print(role)`,['uv: integrated project workflow','Poetry: dependency and packaging workflow','Conda: Python and native package environments']],['Check existing evidence','List files that can identify a project workflow.',String.raw`evidence = ["pyproject.toml", "uv.lock", "README setup instructions"]
for item in evidence:
    print(item)`,['pyproject.toml','uv.lock','README setup instructions']]],reflection:'Compare a strength of uv, Poetry and Conda. What files and project constraints should you inspect before choosing or changing a manager?',review:'Why should a project normally use its documented environment and lockfile workflow?',sources:docs.packaging}),
 entry({id:'py-package-capstone',title:'Capstone: Build a Small Study Report Package',minutes:50,prerequisites:['py-tooling-choices'],concepts:['package layout','public API','submodules','validation','reusable functions','project workflow'],tag:'package-capstone',topic:'A small package separates score cleaning from reporting and exposes a clear public interface.',why:'The capstone combines imports, modules, packages, reusable functions and dependency thinking. The same responsibilities can later become real files in a project environment.',model:'Keep input cleanup in one module and summary calculations in another. Expose only the functions callers need, import through the package, and check an end-to-end result.',vocab:[['Separation of concerns','Keeping different responsibilities in focused modules.'],['Public API','The small set of names a package intends callers to use.'],['Capstone','A combined task bringing earlier ideas into one workflow.'],['Reproducible setup','A project description and process that teammates can repeat.']],mistakes:[['Every function in a capstone belongs in one file.','Separate responsibilities when it makes the project easier to understand and reuse.'],['An initializer should contain all business logic.','Keep implementation in modules and let __init__.py expose selected names.'],['A working import proves input data are valid.','Validate inputs before calculating and check the requested behavior.']],code:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
scores_source = "def clean(values):\n    return [value for value in values if isinstance(value, int) and value >= 0]\n"
summary_source = "def total(values):\n    return sum(values)\n"
with TemporaryDirectory() as folder:
    package = Path(folder) / "study_report"
    package.mkdir()
    (package / "__init__.py").write_text("from .scores import clean\nfrom .summary import total\n", encoding="utf-8")
    (package / "scores.py").write_text(scores_source, encoding="utf-8")
    (package / "summary.py").write_text(summary_source, encoding="utf-8")
    sys.path.insert(0, folder)
    from study_report import clean, total
    valid = clean([25, -1, 30])
    print(len(valid))
    print(total(valid))
    sys.path.remove(folder)
    sys.modules.pop("study_report", None)
    sys.modules.pop("study_report.scores", None)
    sys.modules.pop("study_report.summary", None)`,output:['2','55'],steps:['Import runtime support','Import path tools','Create an isolated workspace','Open isolated project','Define validation behavior','Define summary behavior','Create the package folder','Create package directory','Expose selected functions','Write the validation module','Write the summary module','Add the project search path','Import the public API','Validate sample data','Count accepted scores','Summarize accepted scores','Restore the search path','Clear the package cache','Clear validation module cache','Clear summary module cache'],visualInput:'Sample study scores and package modules',visualTitle:'A package turns inputs into a report',visualCaption:'Follow sample scores through focused modules, the package API and the final summary.',prediction:{code:String.raw`scores = [25, -1, 30]
valid = [value for value in scores if value >= 0]
print(len(valid))
print(sum(valid))`,output:['2','55'],prompt:'After removing the negative score, how many scores remain and what is their total?',options:['2 and 55','3 and 54','2 and 54'],correct:0,feedback:['25 and 30 remain, so two values total 55.','The negative score is removed before counting.','The two accepted scores add to 55.']},impl:{goal:'Build a package with a validator and reporting function, then import its public API.',starter:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
clean_source = "def clean(values):\n    return [value for value in values if value >= 0]\n"
report_source = "def average(values):\n    return sum(values) / len(values)\n"
with TemporaryDirectory() as folder:
    package = Path(folder) / "score_report"
    package.mkdir()
    # TODO: write __init__.py, clean.py and report.py
    # TODO: import both functions and process [10, -2, 20]
    # TODO: print valid count and mean, then clean up`,solution:String.raw`import sys
from pathlib import Path
from tempfile import TemporaryDirectory
clean_source = "def clean(values):\n    return [value for value in values if value >= 0]\n"
report_source = "def average(values):\n    return sum(values) / len(values)\n"
with TemporaryDirectory() as folder:
    package = Path(folder) / "score_report"
    package.mkdir()
    (package / "__init__.py").write_text("from .clean import clean\nfrom .report import average\n", encoding="utf-8")
    (package / "clean.py").write_text(clean_source, encoding="utf-8")
    (package / "report.py").write_text(report_source, encoding="utf-8")
    sys.path.insert(0, folder)
    from score_report import clean, average
    valid = clean([10, -2, 20])
    print(len(valid))
    print(average(valid))
    sys.path.remove(folder)
    sys.modules.pop("score_report", None)
    sys.modules.pop("score_report.clean", None)
    sys.modules.pop("score_report.report", None)`,expected:['2','15.0']},advanced:{goal:'Validate data types and ranges, then summarize the valid count and total.',starter:String.raw`values = [8, -3, "bad", 12]
# TODO: keep only nonnegative integers
# TODO: print the valid count and total`,solution:String.raw`values = [8, -3, "bad", 12]
valid = [value for value in values if isinstance(value, int) and value >= 0]
print((len(valid), sum(valid)))`,expected:['(2, 20)']},debug:{code:String.raw`import study_reporrt`,observed:'ModuleNotFoundError: Python cannot find the misspelled package name study_reporrt.',expectedError:'ModuleNotFoundError',prompt:'Compare the import name with the package directory and its public API.',explanation:'Python resolves package imports by name. The directory is study_report, so study_reporrt fails before a public function can be used.'},experiments:[['Change accepted scores','Keep zero as a valid nonnegative value.',String.raw`values = [0, 4, -1]
valid = [value for value in values if value >= 0]
print(valid)
print(sum(valid))`,['[0, 4]','4']],['Expose a focused API','List functions an initializer may intentionally expose.',String.raw`public_names = ["clean", "total"]
for name in public_names:
    print(name)`,['clean','total']]],reflection:'Trace one score through validation, package imports and summary. Explain how a real project records Python support and dependencies.',review:'What responsibilities belong in validation and summary modules, and what should __init__.py expose?',sources:[...docs.modules,...docs.packaging]})
];

function buildTask(d,definition,advanced=false){
 const tests=outputTests(definition.expected);
 return {goal:definition.goal,filename:d.id+(advanced?'-advanced':'')+'.py',known:['Earlier lessons introduced variables, functions, collections and step-by-step reasoning.',d.topic],before:['Identify what should be imported, created or declared.','Predict the result before running the example.','Keep project setup separate from code the lesson runner executes.'],plan:['Give each module or environment one clear purpose.','Use the documented names and commands for this project.','Check the result and make setup easy to recreate.'],starter:definition.starter,solution:definition.solution,tests,checks:[{code:tests,meaning:'The checks verify the requested behavior and exact output.'}],hints:[{title:'Purpose',text:'Name the responsibility this code or setup step has.'},{title:'Names',text:'Use the exact module, package, environment or metadata name.'},{title:'Order',text:'Make the needed tool available before using its result.'},{title:'Small example',code:definition.solution.split('\n').slice(0,4).join('\n')},{title:'Worked solution',text:'Compare after a genuine attempt, then retrieve the idea later without opening the lesson.'}]};
}
function make(d){
 const bindings=[],printed={count:0};
 const details=d.trace.map(([title],index)=>({title,...explainLine(d,index,bindings,printed)}));
 const steps=details.map(detail=>[detail.title,detail.syntax,detail.state,detail.returned,detail.misunderstanding]);
 const visualStates=details.map(detail=>frame(detail.context,detail.syntax,detail.effect));
 const debug=d.debug.expectedError?{code:d.debug.code,starter:d.debug.code,observedOutput:d.debug.observed,expectedError:d.debug.expectedError,prompt:d.debug.prompt,explanation:d.debug.explanation}:{code:d.debug.code,starter:d.debug.code,observedOutput:d.debug.observed,prompt:d.debug.prompt,explanation:d.debug.explanation,tests:d.debug.tests||outputTests(d.debug.expected)};
 return {schemaVersion:2,lessonId:d.id,contentVersion:1,progression:'discover-build',foundation:foundationPrimer(d.id),simple:[d.topic,'No previous programming is required for the new idea. Read the names below, then trace the worked lines before running the example in the local Python runtime.'],why:d.why,takeaway:d.topic,objectives:[...d.concepts,'Predict and explain a changed case','Build a small reusable or repeatable workflow independently'],mentalModel:d.model,vocabulary:d.vocab,mistakes:d.mistakes.map(([belief,correction])=>({belief,correction})),depth:{detailed:d.topic+' '+d.why,technical:'Examples use the bundled Python runtime and small isolated inputs. Terminal commands are project setup guidance; the browser lesson runner does not install packages or change the learner’s machine. Imports, metadata and environment behavior are explained separately so setup assumptions stay visible.'},worked:{filename:d.id+'.py',code:d.code.join('\n'),output:d.output.join('\n'),tests:outputTests(d.output),steps:steps.map(([title,syntax,state,returned,misunderstanding])=>({title,syntax,state,returned,misunderstanding})),notice:['Follow each imported name or project file into the result it enables.','Distinguish lesson Python code from commands that belong in a project terminal.'],visual:pythonFoundationFlowVisual(d.id,d.visualTitle,d.visualCaption,steps,visualStates,d.code,steps)},prediction:{code:d.prediction.code,output:d.prediction.output.join('\n'),tests:outputTests(d.prediction.output),prompt:d.prediction.prompt,options:d.prediction.options,correct:d.prediction.correct,feedback:d.prediction.feedback,format:'text'},implementation:buildTask(d,d.impl),advanced:buildTask(d,d.advanced,true),experiments:d.experiments.map(e=>({title:e.title,question:e.question,code:e.code,output:e.output,tests:e.tests})),debug,reflection:d.reflection,reflectionChecks:['Can I explain where each imported name or dependency comes from?','Did I distinguish a module from a package or environment tool?','Could another developer follow the declared setup?','Did I keep generated local files out of the source package?','Return later and rebuild the idea without opening the lesson.'],checkpoint:{prompt:d.prediction.prompt,options:d.prediction.options,correct:d.prediction.correct,explanation:d.prediction.feedback[d.prediction.correct]},connections:['Unit 06 builds on reusable functions, files, collections and error handling from Units 01–05.','Unit 07 will use modules and packages to organize classes and Python protocols.'],sources:d.sources,review:{kind:'explain',prompt:d.review,reference:d.model+' '+d.topic}};
}
async function author(){
 const manifestPath=resolve(root,'content/lesson-manifest.json'),curriculumPath=resolve(root,'content/curriculum.json');
 const manifest=JSON.parse(await readFile(manifestPath,'utf8')),curriculum=JSON.parse(await readFile(curriculumPath,'utf8'));
 for(const d of lessons){
  const metadata={id:d.id,title:d.title,module:'python-foundations-06',prerequisites:d.prerequisites,difficulty:1,minutes:d.minutes,concepts:d.concepts,reviewTags:['python',d.tag],attribution:'Original lesson authored for Usman AI/ML Learning OS.',recommendedPrevious:d.prerequisites.at(-1),competenciesRequired:[]};
  const old=manifest.lessons.findIndex(x=>x.id===d.id);if(old<0)manifest.lessons.push(metadata);else manifest.lessons[old]=metadata;
  await writeFile(resolve(root,'content/experiences',d.id+'.json'),JSON.stringify(make(d),null,2)+'\n','utf8');
 }
 const subject=curriculum.modules.find(x=>x.id==='python-foundations');
 subject.outcome='A progressive twelve-unit path from first programs to practical AI/ML engineering. Units 01–06 are playable; Units 07–12 remain planned.';
 const unit=curriculum.modules.find(x=>x.id==='python-foundations-06');
 unit.status='available';
 unit.outcome='Ten playable lessons teach imports and standard-library reuse, user modules and packages, main guards, virtual environments, pip and PyPI, pyproject.toml, uv, Poetry, Conda and an integrated study-report package.';
 unit.topics=['Import statements, module names and aliases','Standard-library tools: collections, statistics and datetime','Create and import reusable project modules','Packages, submodules, __init__.py and public APIs','__name__, __main__ and guarded entry points','venv creation, activation and interpreter selection','pip, PyPI, requirements and dependency review','pyproject.toml project, build and tool configuration','uv, Poetry and Conda workflows and lockfiles','Package capstone with validation and reporting'];
 const chapter=curriculum.chapters.find(x=>x.id==='python-foundations-unit-06');delete chapter.lessons;chapter.modules=['python-foundations-06'];
 await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n','utf8');
 await writeFile(curriculumPath,JSON.stringify(curriculum,null,2)+'\n','utf8');
 console.log('Authored '+lessons.length+' Unit 06 experiences and updated canonical metadata.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await author();
