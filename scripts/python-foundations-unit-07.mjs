import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {foundationPrimer} from './python-foundations-understand.mjs';
import {pythonFoundationFlowVisual} from './python-foundations-visuals.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const id='py-classes-objects';
const code=[
 'class Book:',
 '    def __init__(self, title, pages):',
 '        self.title = title',
 '        self.pages = pages',
 '    def summary(self):',
 '        return f"{self.title}: {self.pages} pages"',
 'first = Book("River", 120)',
 'second = Book("Cloud", 80)',
 'print(first.summary())',
 'print(second.title)'
];
const steps=[
 ['Declare a class','class starts a reusable definition; its indented body describes Book objects.','Python now has a class named Book; no Book instance exists yet.','The definition itself prints nothing.','Defining a class describes a kind of object; it does not create an instance.'],
 ['Define initialization','__init__ is called when Book(...) creates an instance; its parameters receive the supplied title and pages.','The initializer describes how each new Book receives its starting data.','The method is defined now, not run now.','self is the instance being initialized; it is supplied automatically when the method is called through an instance.'],
 ['Store the title on this instance','self.title = title stores the argument as an attribute on this particular Book.','Each Book instance can keep its own title.','A later expression such as first.title can read this attribute.','title alone is a parameter; self.title is data attached to the instance.'],
 ['Store the page count','self.pages = pages stores the second argument on this instance.','Each Book instance can keep its own page count.','A later method can use this stored number.','The assignment belongs to the current self instance, not to every Book.'],
 ['Define a method','summary is a function defined inside Book and receives its instance as self.','Book instances will have a summary method.','Calling it later runs its body for one particular instance.','The method body does not run when Python reads the def line.'],
 ['Return a description','The f-string reads this instance’s title and page count, then return sends the new string to the caller.','summary returns readable text without printing it itself.','A caller can print or store the returned string.','return sends a value back; print is a separate action.'],
 ['Create the first instance','Book(...) creates one instance and Python calls __init__ with title River and pages 120.','first refers to a Book whose attributes are River and 120.','The constructor call returns the new instance.','The class is the shared definition; first is one individual object.'],
 ['Create a second instance','A second Book(...) call creates another instance and initializes its own attributes.','second refers to a different Book with Cloud and 80.','first keeps River and 120; second keeps Cloud and 80.','Instances made from one class do not automatically share their instance attributes.'],
 ['Call the first object’s method','first.summary() binds first to self, builds a description and returns it to print.','The first object supplies its own title and pages.','Displays River: 120 pages.','The call does not change either Book’s stored attributes.'],
 ['Read the second object’s attribute','second.title reads the title attribute from the second instance.','The expression reads Cloud from second.','Displays Cloud.','Dot notation names an attribute or method belonging to the object before the dot.']
];
const output=['River: 120 pages','Cloud'];
const outputTests=lines=>`assert __learning_stdout__.strip().splitlines() == ${JSON.stringify(lines)}, 'Check the values and their order.'`;
const visualStates=[
 {input:['Source statement: class Book'],function:['Names a reusable class blueprint'],result:['No instance has been made yet']},
 {input:['Class Book'],function:['Defines __init__(self, title, pages)'],result:['Future instances will receive their own title and pages']},
 {input:['Initializer argument: title'],function:['Assigns this value to self.title'],result:['The current instance stores its title']},
 {input:['Initializer argument: pages'],function:['Assigns this value to self.pages'],result:['The current instance stores its page count']},
 {input:['Function body inside class Book'],function:['Defines summary(self) as instance behavior'],result:['A Book can later answer a summary call']},
 {input:['self.title and self.pages'],function:['Builds and returns an f-string'],result:['Caller receives a description; nothing is printed yet']},
 {input:['Arguments: River, 120'],function:['Book(...) creates one object; __init__ stores values'],result:['first → Book(title="River", pages=120)']},
 {input:['Arguments: Cloud, 80'],function:['A second constructor call creates another object'],result:['second → Book(title="Cloud", pages=80); first is unchanged']},
 {input:['first → River, 120'],function:['Calls summary with first as self'],result:['print receives and displays River: 120 pages']},
 {input:['second → Cloud, 80'],function:['Reads second.title through dot notation'],result:['print displays Cloud']}
];

function makeExperience(){
 const workedSteps=steps.map(([title,syntax,state,returned,misunderstanding])=>({title,syntax,state,returned,misunderstanding}));
 const predictionCode='class Lamp:\n    def __init__(self, color):\n        self.color = color\n    def describe(self):\n        return self.color\n\nlamp = Lamp("amber")\nprint(lamp.describe())';
 const predictionOptions=['Lamp','amber','color'];
 const predictionFeedback=[
  'Lamp is the class name; the method returns the instance’s stored color.',
  'Correct. The constructor stores amber on lamp, then describe returns lamp.color.',
  'color is a parameter name used while initializing; the instance attribute stores the supplied value amber.'
 ];
 const starter='# Define Plant with name and height attributes.\n# Add grow(amount) to increase this plant’s height.\n# Create Fern at 12 cm, grow it by 3 cm, then print: Fern: 15 cm';
 const solution='class Plant:\n    def __init__(self, name, height):\n        self.name = name\n        self.height = height\n    def grow(self, amount):\n        self.height += amount\nplant = Plant("Fern", 12)\nplant.grow(3)\nprint(f"{plant.name}: {plant.height} cm")';
 const implTests=outputTests(['Fern: 15 cm']);
 const advancedStarter='# Define Product with name and price.\n# Add line_total(quantity) that returns price multiplied by quantity.\n# Make two products, calculate 3 pens and 2 books, and print the combined total: 16';
 const advancedSolution='class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n    def line_total(self, quantity):\n        return self.price * quantity\nproducts = [Product("Pen", 2), Product("Book", 5)]\ntotal = products[0].line_total(3) + products[1].line_total(2)\nprint(total)';
 const advancedTests=outputTests(['16']);
 const debugCode='class Badge:\n    def __init__(self, name):\n        name = name\n    def show(self):\n        return "Hello, " + self.name\nbadge = Badge("Mina")\nprint(badge.show())';
 const debugTests=outputTests(['Hello, Mina']);
 const visual=pythonFoundationFlowVisual(id,'A class defines objects; each instance keeps its own state','Follow the class blueprint into two separate Book instances, then trace each attribute and method result.',workedSteps,visualStates,code,workedSteps);
 return {
  schemaVersion:2,lessonId:id,contentVersion:1,progression:'discover-build',foundation:foundationPrimer(id),
  simple:[
   'A class describes a kind of value that can combine related data and behavior. Creating an object from the class gives you one particular instance; another call can make a separate instance with different data.',
   'In this lesson, a Book class stores a title and page count on each object. Its summary method uses that object’s attributes and returns a string. The examples use familiar class syntax only; inheritance, dataclasses and special methods come later in this unit.'
  ],
  why:'Classes are useful when a program repeatedly handles values that belong together and need related behavior. A Book object can keep its title and page count together, while a method can describe that one book. Small objects can make a larger program easier to name, pass around and maintain.',
  takeaway:'A class defines a kind of object. Each constructor call creates an instance, __init__ initializes that instance, self refers to it inside methods, and dot notation reads its attributes or calls its methods.',
  objectives:['Distinguish a class from an instance.','Explain what __init__ and self do in an instance method.','Store instance attributes and read them with dot notation.','Call a method on two separate objects and explain why their state stays separate.'],
  mentalModel:'Think of a class as a shared recipe, not a finished object. Every time Book(...) is called, Python makes a new instance and passes it to __init__ as self. Assignments such as self.title attach data to that one instance. When first.summary() is called, first becomes self for that call; the returned string uses first’s own attributes.',
  vocabulary:[['Class','A definition describing the attributes and methods instances can have.'],['Object / instance','One particular value created from a class. In ordinary Python use, object and instance often describe the same value.'],['Constructor call','Calling a class, such as Book("River", 120), to create an instance.'],['__init__','An initializer Python calls after creating a new instance. It sets up its starting state.'],['self','The conventional first parameter of an instance method; it refers to the instance receiving the call.'],['Instance attribute','Data attached to one particular instance, commonly assigned as self.name.'],['Method','A function defined in a class and called through an instance or class.'],['Dot notation','The period in first.title or first.summary that accesses a value or behavior on an object.']],
  mistakes:[
   {belief:'Writing class Book: immediately creates a Book instance.',correction:'It defines the class. A constructor call such as first = Book("River", 120) creates an instance.'},
   {belief:'self is a keyword or must be typed in the call.',correction:'self is a conventional parameter name. Python supplies the instance when you call first.summary().'},
   {belief:'title and self.title are interchangeable.',correction:'title is an initializer parameter. self.title is an attribute stored on the current instance.'},
   {belief:'All instances of a class share one set of instance attributes.',correction:'Each object gets its own instance attributes when __init__ assigns through self.'},
   {belief:'return automatically displays a value.',correction:'return gives a value to the caller; print is needed to display it.'}
  ],
  depth:{detailed:'A class statement creates a class object and executes its body to define names such as methods. Calling that class creates an instance and invokes __init__(self, ...), if defined. An instance method is a function stored on the class; attribute lookup through an instance binds the instance as the first argument. Assigning self.title creates or updates an attribute on that instance. This lesson uses ordinary, mutable instance attributes and methods; class attributes, properties and inheritance are not needed yet.',technical:'In Python, classes are objects created by a metaclass, and instances are values whose type is that class. The familiar expression first.summary() performs attribute lookup and descriptor binding so the instance is supplied as the method receiver. __init__ initializes an already-created instance and must return None; __new__ is responsible for instance creation and is outside this beginner lesson. Attribute storage can be customized; these examples use the common instance __dict__ model. Identity is separate from equality: two instances can have equal attribute values and still be distinct objects.'},
  worked:{filename:id+'.py',code:code.join('\n'),output:output.join('\n'),tests:outputTests(output),steps:workedSteps,notice:['Watch the transition: the class definition creates a reusable type, while each Book(...) call creates one individual instance.','Follow self: it means first during first.summary() and second during a call on the second object.','The method returns text; print displays it. The objects keep their separate title and pages.'],visual},
  prediction:{code:predictionCode,output:'amber',tests:outputTests(['amber']),prompt:'What line does the program display? Trace the value stored by Lamp(...) into the instance method.',options:predictionOptions,correct:1,feedback:predictionFeedback,format:'text'},
  implementation:{goal:'Create a Plant class whose grow method updates one plant instance and displays its new height.',filename:'plant.py',known:['Names store values.','Functions can receive parameters and return values.','Lists and formatted strings were introduced earlier.','A class groups data and behavior for instances.'],before:['Mark the class name and constructor arguments.','Trace each argument into an attribute on self.','Identify which object receives the method call.','Predict the final output before running.'],plan:['Define Plant and initialize name and height.','Define grow(amount) to update this instance’s height.','Create one plant, call its method, then format the current attributes.'],starter,solution,tests:implTests,checks:[{code:implTests,meaning:'The exact output verifies that the new instance received its starting values and that grow changed the plant’s height.'}],hints:[{title:'Purpose',text:'The class needs to describe one plant with a name, a height and behavior for growth.'},{title:'Instance data',text:'Use __init__(self, name, height), then store each argument on self.'},{title:'Method state',text:'grow needs self and amount. Add amount to self.height.'},{title:'Small example',code:'class Plant:\n    def __init__(self, name, height):\n        self.name = name\n        self.height = height\n    def grow(self, amount):\n        self.height += amount'},{title:'Worked solution',text:'Create Plant("Fern", 12), call grow(3), then print its attributes. Open the full solution only after trying.'}]},
  advanced:{goal:'Represent products as instances, calculate line totals through methods and combine results from a collection.',filename:'product_totals.py',known:['Classes create instances that can keep separate attributes.','Methods use self to read an instance’s data.','Lists can store multiple related objects.'],before:['Choose which data belongs to each Product.','Keep quantity as an argument because it can change per calculation.','Trace each method result into the combined total.'],plan:['Store each product name and price during initialization.','Return price multiplied by the supplied quantity.','Create two products in a list and add two returned line totals.'],starter:advancedStarter,solution:advancedSolution,tests:advancedTests,checks:[{code:advancedTests,meaning:'The exact combined total checks that each instance keeps its own price and that each method call returns the requested line total.'}],hints:[{title:'Purpose',text:'Each Product should own its name and unit price.'},{title:'Method input',text:'line_total needs self plus a quantity supplied for that calculation.'},{title:'Return',text:'Return self.price * quantity so the caller can add the result.'},{title:'Small example',code:'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n    def line_total(self, quantity):\n        return self.price * quantity'},{title:'Worked solution',text:'Create the two Product instances, store them in a list, call each line_total method and add the results.'}]},
  experiments:[
   {title:'Change only the second book',question:'Change the second title to "Stone". Does the first title change too? Explain why.',code:'class Book:\n    def __init__(self, title):\n        self.title = title\nfirst = Book("River")\nsecond = Book("Stone")\nprint(first.title)\nprint(second.title)',output:'River\nStone',tests:outputTests(['River','Stone'])},
   {title:'Make the method return a different view',question:'Add a short label in summary while keeping the stored title and page count unchanged.',code:'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n    def summary(self):\n        return f"{self.title} ({self.pages})"\nbook = Book("Delta", 44)\nprint(book.summary())\nprint(book.title)',output:'Delta (44)\nDelta',tests:outputTests(['Delta (44)','Delta'])}
  ],
  debug:{code:debugCode,starter:debugCode,observedOutput:"AttributeError: 'Badge' object has no attribute 'name'",prompt:'Repair the initializer so the Badge instance stores the value needed by show(). Keep the method call and output contract.',explanation:'name = name only reassigns the local parameter to itself. It never creates the instance attribute. Assign self.name = name inside __init__; then badge.show() can read the attribute through self.',tests:debugTests},
  reflection:'In your own words, distinguish the class, an instance, an instance attribute and a method. Trace how self changes when two different objects call the same method.',
  reflectionChecks:['Did I distinguish the class definition from each created instance?','Can I explain what self refers to during a particular method call?','Did I say which data belongs to each individual object?','Did I distinguish returning a value from displaying it?','Return later and rebuild one class without opening the lesson.'],
  checkpoint:{prompt:'A call to a class such as Book("River", 120) creates which thing?',options:['A new instance initialized with those arguments.','A method that prints the arguments.','A shared global title and page count for every Book.'],correct:0,explanation:'Calling a class creates an instance; if __init__ is defined, Python calls it to initialize that new instance.'},
  connections:['Unit 06 introduced modules and packages; classes can later be organized inside those project files.','This first Unit 07 lesson adds class instances to the functions, collections and files learned earlier. Next, the route can deepen object composition, inheritance, dataclasses and Python protocols.'],
  sources:[{title:'Python Tutorial: Classes',url:'https://docs.python.org/3/tutorial/classes.html'},{title:'Python Data Model',url:'https://docs.python.org/3/reference/datamodel.html'}],
  attribution:'Original lesson authored for Usman AI/ML Learning OS.',
  review:{kind:'explain',prompt:'Explain why first.title and second.title can hold different values even though both objects were created from Book.',reference:'Each constructor call creates a distinct instance. __init__ stores arguments on that instance through self, and a method call receives its instance as self.'}
 };
}

const compositionId='py-object-composition';
const compositionCode=[
 'class Engine:',
 '    def __init__(self, kind):',
 '        self.kind = kind',
 '    def start(self):',
 '        return f"{self.kind} engine started"',
 'class Car:',
 '    def __init__(self, model, engine):',
 '        self.model = model',
 '        self.engine = engine',
 '    def start(self):',
 '        return f"{self.model}: {self.engine.start()}"',
 'engine = Engine("electric")',
 'car = Car("Nova", engine)',
 'print(car.start())',
 'print(car.engine.kind)'
];
const compositionSteps=[
 ['Define the component class','Engine is a focused class for engine-specific data and behavior.','Python can now construct Engine instances.','Defining the class does not start or create an engine.','Engine is a component type; Car will use an instance of it.'],
 ['Describe engine initialization','__init__ receives the new Engine instance as self and a kind argument.','Each Engine can store its own kind.','The initializer runs when Engine(...) is called later.','The class definition prepares the initializer; it does not execute it yet.'],
 ['Store the engine kind','self.kind attaches the supplied value to this Engine instance.','The component can answer which kind it is.','A caller can later read engine.kind.','This value belongs to the component object.'],
 ['Define engine behavior','start is an instance method available on Engine objects.','An Engine instance can be asked to start.','The method body runs when start() is called on an instance.','A method definition is reusable behavior, not an immediate action.'],
 ['Return the component result','The method reads self.kind and returns a descriptive string.','start() returns text for its caller to use.','No output is displayed until a caller prints the result.','The component returns a value; it does not print it.'],
 ['Define the whole class','Car describes a larger object that will store its model and an Engine component.','A Car has a place to keep a reference to an Engine.','The relationship is created when a Car instance is initialized.','A Car has an Engine; it is not a kind of Engine.'],
 ['Accept a component','The engine parameter is expected to be an Engine object supplied by the caller.','Car initialization receives both its model and a component object.','Python passes the supplied object reference into this call.','Passing an object does not copy it or enforce exclusive ownership.'],
 ['Store the car model','self.model stores the model name on this Car instance.','The Car instance remembers its own model.','Methods can later use self.model.','This attribute belongs to the whole object.'],
 ['Connect the component','self.engine stores the supplied Engine object reference on this Car.','The Car can reach its Engine through car.engine.','Later behavior can be delegated through that reference.','This assignment stores the object reference; it does not copy the Engine.'],
 ['Define car behavior','Car.start is a method that can coordinate its own data with its Engine component.','A Car can provide a higher-level start operation.','Its body runs when a Car instance receives start().','A larger object can delegate part of a job to a component.'],
 ['Delegate and combine results','self.engine.start() calls the component method; the outer f-string combines its result with the model.','Car.start returns one message built from both objects.','The Engine handles its focused job; Car adds car-specific context.','The nested call follows the stored reference and returns a value.'],
 ['Create the component','Engine("electric") creates an Engine and initializes its kind.','engine refers to one electric Engine instance.','The constructor returns that component object.','This component exists before it is passed into Car.'],
 ['Create the whole with its component','Car receives the model and the existing Engine object, then stores its reference.','car.model is Nova and car.engine refers to engine.','The car and engine names can both reach the same Engine object.','Passing engine stores a reference; it does not create another Engine.'],
 ['Ask the whole object to start','car.start() enters Car.start, which delegates to car.engine.start().','The returned message includes the Car model and component result.','Displays Nova: electric engine started.','Each class keeps its own responsibility; the call flows through composition.'],
 ['Follow the relationship','car.engine.kind follows two attribute lookups: from Car to Engine, then to kind.','The component value is electric.','Displays electric.','Dot chains make the object relationship visible; they do not flatten the objects into one.']
];
const compositionStates=[
 {input:['Upcoming component: Engine'],function:['Defines a reusable component type'],result:['No Engine object exists yet']},
 {input:['New Engine will receive kind'],function:['Prepares __init__(self, kind)'],result:['Initialization runs for each Engine(...) call']},
 {input:['Initializer argument: kind'],function:['Stores the value as self.kind'],result:['An Engine instance keeps its own kind']},
 {input:['Engine class'],function:['Defines start(self)'],result:['Engine instances can perform a focused start action']},
 {input:['self.kind'],function:['Returns a description string'],result:['The caller receives text; no print occurs here']},
 {input:['Component type: Engine'],function:['Defines Car as a whole that uses an Engine'],result:['Car will hold a reference to a component']},
 {input:['Constructor arguments: model and Engine object'],function:['Receives component through parameter engine'],result:['The supplied Engine reference is available to this Car initializer']},
 {input:['Car initializer argument: model'],function:['Stores model on self.model'],result:['The Car instance remembers Nova']},
 {input:['Car initializer argument: engine object'],function:['Stores its reference on self.engine'],result:['Car → Engine link is now present; no object copy is made']},
 {input:['Car instance and its component'],function:['Defines a higher-level start method'],result:['Car can coordinate model text with component behavior']},
 {input:['self.model and self.engine'],function:['Delegates to self.engine.start() and formats result'],result:['Car.start returns one combined description']},
 {input:['Argument: electric'],function:['Engine(...) constructs the component'],result:['engine → Engine(kind="electric")']},
 {input:['Arguments: Nova and engine'],function:['Car(...) stores the supplied component reference'],result:['car → Car(model="Nova", engine → same Engine object)']},
 {input:['car → Engine component'],function:['Calls Car.start, then Engine.start'],result:['print displays Nova: electric engine started']},
 {input:['car.engine reference'],function:['Reads kind from the referenced Engine'],result:['print displays electric']}
];

function makeCompositionExperience(){
 const steps=compositionSteps.map(([title,syntax,state,returned,misunderstanding])=>({title,syntax,state,returned,misunderstanding}));
 const predictionCode='class Battery:\n    def label(self):\n        return "charged"\nclass Lamp:\n    def __init__(self, battery):\n        self.battery = battery\n    def status(self):\n        return self.battery.label()\nbattery = Battery()\nlamp = Lamp(battery)\nprint(lamp.status())';
 const predictionOptions=['battery','charged','status'];
 const predictionFeedback=[
  'battery is the local name for the component object; status calls its label method, which returns charged.',
  'Correct. Lamp stores the Battery reference and delegates label() to that component.',
  'status is the method name. The method returns the value produced by battery.label().'
 ];
 const starter='# Define Battery with a percent attribute and a label method.\n# Define Lamp so its initializer stores a Battery object.\n# Make status return "Battery: 75%" by delegating to battery.label().\n# Create the objects and print the lamp status.';
 const solution='class Battery:\n    def __init__(self, percent):\n        self.percent = percent\n    def label(self):\n        return f"{self.percent}%"\nclass Lamp:\n    def __init__(self, battery):\n        self.battery = battery\n    def status(self):\n        return f"Battery: {self.battery.label()}"\nbattery = Battery(75)\nlamp = Lamp(battery)\nprint(lamp.status())';
 const tests=lines=>`assert __learning_stdout__.strip().splitlines() == ${JSON.stringify(lines)}, 'Check the values and their order.'`;
 const solutionTests=tests(['Battery: 75%']);
 const advancedStarter='# Define Sensor with a name and numeric value.\n# Define Station so it stores a list of Sensor objects.\n# Add total() to sum the readings through each sensor object.\n# Print the number of sensors and their total: 2 then 11';
 const advancedSolution='class Sensor:\n    def __init__(self, name, value):\n        self.name = name\n        self.value = value\nclass Station:\n    def __init__(self, sensors):\n        self.sensors = sensors\n    def total(self):\n        return sum(sensor.value for sensor in self.sensors)\nsensors = [Sensor("north", 4), Sensor("south", 7)]\nstation = Station(sensors)\nprint(len(station.sensors))\nprint(station.total())';
 const advancedTests=tests(['2','11']);
 const debugCode='class Engine:\n    def start(self):\n        return "started"\nclass Car:\n    def __init__(self, engine):\n        self.engine = "electric"\n    def start(self):\n        return self.engine.start()\ncar = Car(Engine())\nprint(car.start())';
 const debugTests=tests(['started']);
 const visual=pythonFoundationFlowVisual(compositionId,'Objects can be composed through references','Follow an Engine component into a Car attribute, then trace a delegated call back to its caller.',steps,compositionStates,compositionCode,steps);
 return {
  schemaVersion:2,lessonId:compositionId,contentVersion:1,progression:'discover-build',foundation:foundationPrimer(compositionId),
  simple:[
   'A class does not need to do every job itself. One object can store another object and ask it to handle a focused part of the work. This is object composition: a has-a relationship such as a Car has an Engine.',
   'The example creates an Engine first, passes that object into Car, and stores the reference as self.engine. When car.start() runs, the Car delegates engine-specific behavior to its component. Python stores object references; it does not automatically copy a component or enforce who owns it.'
  ],
  why:'Composition helps model real systems as collaborating parts. A larger object can expose a simple operation while its components handle smaller responsibilities. It also makes behavior easier to replace or reuse, as long as the objects agree on the methods they need.',
  takeaway:'Composition builds a larger object from collaborating objects. Pass a component instance in, store its reference on self, then delegate focused work through that attribute. A has-a relationship is not inheritance, and Python does not enforce exclusive ownership.',
  objectives:['Explain a has-a relationship in an object model.','Pass an existing component instance into another class.','Store and follow an object reference through an attribute.','Trace a method call that delegates to a component and returns its value.','Distinguish composition from inheritance and avoid assuming that assignment copies an object.'],
  mentalModel:'Picture an object graph. The name car points to a Car instance; its engine attribute points to an Engine instance. Calling car.start() enters the Car method, which follows that reference to call Engine.start(). The component returns a value, and Car adds its own context before returning to the caller.',
  vocabulary:[['Composition','Building a larger object from smaller collaborating objects.'],['Has-a','A relationship such as a Car has an Engine.'],['Component','An object used by another object to perform a focused responsibility.'],['Reference','A way to reach an object. Assigning a reference does not make a copy.'],['Delegation','Asking another object to handle part of a job.'],['Object graph','Objects and the references connecting them.'],['Inheritance','A relationship used when a specialized class is a kind of a base class; composition models has-a relationships.']],
  mistakes:[
   {belief:'A Car should inherit from Engine because a car uses an engine.',correction:'A Car has an Engine, so store an Engine instance as an attribute. Inheritance is for an is-a relationship.'},
   {belief:'self.engine = engine copies the Engine object.',correction:'It stores a reference to the same object. Python assignment does not copy the instance.'},
   {belief:'Composition automatically means the component can belong to only one object.',correction:'Python does not enforce exclusive ownership or lifetime. The same component reference can be shared.'},
   {belief:'Calling a component method automatically displays its return value.',correction:'The method returns a value. The outer method can return it or combine it; print displays it.'},
   {belief:'A composed object must expose every detail of its component.',correction:'A useful interface can expose only the operations the larger object needs.'}
  ],
  depth:{detailed:'Composition is a design relationship in which one object collaborates with other objects held in its state. The example injects an Engine instance through Car.__init__, stores the same reference, and delegates a method call. This reduces coupling: Car depends on an engine interface (the start method) rather than constructing a particular Engine internally. Python does not enforce ownership, encapsulation or interface conformance, so composition here is a structural convention. Shared references and mutations can be intentional and should be considered when designing state.',technical:'The object graph has a Car instance whose engine attribute refers to an Engine instance. Assignment binds another reference; it does not copy or transfer ownership. This is often called composition in Python design, though strict UML composition implies stronger lifecycle ownership than Python enforces. Constructor injection makes the dependency explicit and allows substituting compatible components. The example uses structural behavior without a formal Protocol; formal static protocols are outside this lesson.'},
  worked:{filename:compositionId+'.py',code:compositionCode.join('\n'),output:'Nova: electric engine started\nelectric',tests:tests(['Nova: electric engine started','electric']),steps,notice:['Follow the reference: car.engine points to the Engine object passed into the constructor.','Follow the call: Car.start delegates to Engine.start, then returns the combined string.','Python references do not imply copying or exclusive ownership. The design relationship is has-a, not is-a.'],visual},
  prediction:{code:predictionCode,output:'charged',tests:tests(['charged']),prompt:'What does the program display? Trace the Battery object through Lamp.status() to the component method.',options:predictionOptions,correct:1,feedback:predictionFeedback,format:'text'},
  implementation:{goal:'Compose a Lamp from a Battery component and delegate a status label to it.',filename:'lamp.py',known:['A class creates instances with separate state.','An instance method can call another method through self.','A reference lets one object reach another object.'],before:['Identify which class represents the whole and which is the component.','Trace the Battery instance into Lamp.__init__.','Follow self.battery.label() and its returned value.'],plan:['Define Battery with a percent and a label method.','Define Lamp to accept and store a Battery object.','Delegate status text to the component, construct both objects and print the result.'],starter,solution,tests:solutionTests,checks:[{code:solutionTests,meaning:'The exact status confirms Lamp stores a Battery object and uses its label method.'}],hints:[{title:'Relationship',text:'A Lamp has a Battery, so Lamp should receive a Battery instance.'},{title:'Reference',text:'Store the supplied object with self.battery = battery.'},{title:'Delegation',text:'Call self.battery.label() from the Lamp status method.'},{title:'Small example',code:'class Battery:\n    def __init__(self, percent):\n        self.percent = percent\n    def label(self):\n        return f"{self.percent}%"\nclass Lamp:\n    def __init__(self, battery):\n        self.battery = battery'},{title:'Worked solution',text:'Build the Battery label first, then have Lamp.status use its stored component and add the requested wording.'}]},
  advanced:{goal:'Compose a Station from a list of Sensor objects and delegate summary work across its components.',filename:'sensor_station.py',known:['A composed object can store a component reference.','Lists can hold several instances.','A loop or generator expression can read each component’s attributes.'],before:['Keep each sensor’s name and value on its own object.','Store the collection of sensors on Station.','Trace how Station.total reads the value from each component.'],plan:['Define Sensor with name and numeric value.','Define Station to receive a list of Sensor instances.','Sum each sensor value and display the count and total.'],starter:advancedStarter,solution:advancedSolution,tests:advancedTests,checks:[{code:advancedTests,meaning:'The output checks the component count and that Station reads each Sensor value to calculate the total.'}],hints:[{title:'Components',text:'Create one Sensor object for each reading.'},{title:'Collection reference',text:'Station can store the list supplied to its initializer.'},{title:'Follow attributes',text:'Inside total, each sensor variable is an object; read sensor.value.'},{title:'Small example',code:'class Sensor:\n    def __init__(self, name, value):\n        self.name = name\n        self.value = value\nclass Station:\n    def __init__(self, sensors):\n        self.sensors = sensors'},{title:'Worked solution',text:'Build two Sensor instances in a list, pass the list to Station, then count and total their values.'}]},
  experiments:[
   {title:'Replace the component',question:'Give the car a second Engine object and assign it to car.engine. Which result changes, and which object remains unchanged?',code:'class Engine:\n    def __init__(self, kind):\n        self.kind = kind\n    def start(self):\n        return self.kind\nclass Car:\n    def __init__(self, engine):\n        self.engine = engine\ncar = Car(Engine("electric"))\ncar.engine = Engine("hybrid")\nprint(car.engine.start())',output:'hybrid',tests:tests(['hybrid'])},
   {title:'Share one component',question:'Pass the same Engine to two Cars. Confirm they both reach the same component, then explain why this could matter if that component held mutable state.',code:'class Engine:\n    def __init__(self, kind):\n        self.kind = kind\nclass Car:\n    def __init__(self, model, engine):\n        self.model = model\n        self.engine = engine\nengine = Engine("electric")\nfirst = Car("Nova", engine)\nsecond = Car("Comet", engine)\nprint(first.engine is second.engine)',output:'True',tests:tests(['True'])}
  ],
  debug:{code:debugCode,starter:debugCode,observedOutput:"AttributeError: 'str' object has no attribute 'start'",prompt:'Repair Car.__init__ so the instance stores the Engine object it receives, then keep the delegated call intact.',explanation:'The initializer replaces its engine argument with the string "electric". Car.start then tries to call start() on that string. Store the supplied component reference with self.engine = engine.',tests:debugTests},
  reflection:'Describe the relationship between Car and Engine in the example. Trace the reference from car.engine and explain how the component’s return value travels back through Car.start.',
  reflectionChecks:['Did I describe a has-a relationship rather than an is-a relationship?','Can I trace the component reference through self.engine?','Did I distinguish storing a reference from copying an object?','Did I explain which object handles each part of the method call?','Could I identify a risk when two larger objects share one mutable component?','Return later and sketch the object graph from memory.'],
  checkpoint:{prompt:'Why does Car store an Engine instance in self.engine?',options:['So Car can reach the component and delegate engine-specific behavior.','So Python copies every Engine attribute into Car automatically.','So Car becomes a subclass of Engine.'],correct:0,explanation:'Composition stores a reference to a collaborating component. It does not copy the object or create inheritance.'},
  connections:['The previous lesson introduced classes, instances, attributes and methods; this lesson connects instances into a small object graph.','Composition prepares for later object modeling. The next roadmap ideas can compare it with inheritance and then introduce dataclasses and Python protocols.'],
  sources:[{title:'Python Tutorial: Classes',url:'https://docs.python.org/3/tutorial/classes.html'},{title:'Python Data Model',url:'https://docs.python.org/3/reference/datamodel.html'}],
  attribution:'Original lesson authored for Usman AI/ML Learning OS.',
  review:{kind:'explain',prompt:'Explain why Car stores an Engine object in self.engine and how car.start() delegates work to it.',reference:'Car has an Engine. Assignment stores a reference on the Car instance. Car.start calls the component method and returns a result that combines the car model and engine response.'}
 };
}

async function author(){
 const manifestPath=resolve(root,'content/lesson-manifest.json');
 const curriculumPath=resolve(root,'content/curriculum.json');
 const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
 const curriculum=JSON.parse(await readFile(curriculumPath,'utf8'));
 const experience=makeExperience();
 const metadata={id,title:'Create Objects from a Class',module:'python-foundations-07',prerequisites:['py-package-capstone'],difficulty:1,minutes:45,concepts:['classes','instances','__init__','self','instance attributes','methods','dot notation'],reviewTags:['python','classes','objects'],attribution:experience.attribution,recommendedPrevious:'py-package-capstone',competenciesRequired:[]};
 const index=manifest.lessons.findIndex(lesson=>lesson.id===id);
 if(index<0)manifest.lessons.push(metadata);else manifest.lessons[index]=metadata;
 await writeFile(resolve(root,'content/experiences',id+'.json'),JSON.stringify(experience,null,2)+'\n','utf8');
 const composition=makeCompositionExperience();
 const compositionMetadata={id:compositionId,title:'Compose Objects to Model Relationships',module:'python-foundations-07',prerequisites:[id],difficulty:1,minutes:45,concepts:['object composition','has-a relationships','component objects','object references','delegation'],reviewTags:['python','composition','objects'],attribution:composition.attribution,recommendedPrevious:id,competenciesRequired:[]};
 const compositionIndex=manifest.lessons.findIndex(lesson=>lesson.id===compositionId);
 if(compositionIndex<0)manifest.lessons.push(compositionMetadata);else manifest.lessons[compositionIndex]=compositionMetadata;
 await writeFile(resolve(root,'content/experiences',compositionId+'.json'),JSON.stringify(composition,null,2)+'\n','utf8');
 const unit=curriculum.modules.find(module=>module.id==='python-foundations-07');
 unit.status='available';
 unit.outcome='Two playable lessons introduce classes, instances, initialization, self, instance attributes and methods, then composition, has-a relationships, object references and delegation. Remaining planned scope includes inheritance, dataclasses and Python protocols.';
 const subject=curriculum.modules.find(module=>module.id==='python-foundations');
 subject.outcome='A progressive twelve-unit path from first programs to practical AI/ML engineering. Units 01–06 are playable; Unit 07 has two playable lessons; Units 08–12 remain planned.';
 await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n','utf8');
 await writeFile(curriculumPath,JSON.stringify(curriculum,null,2)+'\n','utf8');
 console.log('Authored Unit 07 lesson: '+metadata.title);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await author();
