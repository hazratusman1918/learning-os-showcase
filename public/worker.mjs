import {loadPyodide} from '/vendor/pyodide/pyodide.mjs';
self.onmessage=async({data,ports})=>{
 const port=ports[0];if(!port)return;self.onmessage=null;const deliver=port.postMessage.bind(port);
 let output='',stdout='',stderr='',error='',checks=[],figures=[],trace;const append=s=>{if(output.length<16000)output+=s+'\n';};
 try{
 const py=await loadPyodide({indexURL:'/vendor/pyodide/',stdout:s=>{if(stdout.length<16000)stdout+=s+'\n';append(s);},stderr:s=>{if(stderr.length<16000)stderr+=s+'\n';append(s);}});
 if(data.dependencies.packages.length){await py.loadPackage(data.dependencies.packages);stdout=stderr=output='';}
 if(data.dependencies.packages.includes('matplotlib'))await py.runPythonAsync(`import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
plt.style.use('${data.theme==='dark'?'dark_background':'default'}')
plt.rcParams.update({'figure.figsize': (7.5, 4.5), 'figure.dpi': 110, 'font.size': 11, 'axes.spines.top': False, 'axes.spines.right': False, 'axes.prop_cycle': matplotlib.cycler(color=['#0072B2','#D55E00','#009E73','#CC79A7'])})
`);
 if(data.dependencies.datasets){
 if((data.code+data.tests+JSON.stringify(data.checks||[])).includes('/datasets/regression-energy.csv')){py.FS.mkdirTree('/datasets');const response=await fetch('/datasets/regression-energy.csv');if(!response.ok)throw Error('Regression dataset unavailable');py.FS.writeFile('/datasets/regression-energy.csv',await response.text());}
 if((data.code+data.tests+JSON.stringify(data.checks||[])).includes('/datasets/visual-investigation.csv')){py.FS.mkdirTree('/datasets');const response=await fetch('/datasets/visual-investigation.csv');if(!response.ok)throw Error('Visual investigation dataset unavailable');py.FS.writeFile('/datasets/visual-investigation.csv',await response.text());}
 const bundle=await fetch('/datasets/bundle.json').then(r=>{if(!r.ok)throw Error('Bundled datasets unavailable');return r.json();});
 py.FS.mkdirTree('/datasets');if((data.code+JSON.stringify(data.checks||[])).includes('/datasets/sensors.csv')){const response=await fetch('/datasets/sensors.csv');if(!response.ok)throw Error('Sensor data unavailable');py.FS.writeFile('/datasets/sensors.csv',await response.text());}for(const [name,text] of Object.entries(bundle)){if(!/^[a-z0-9-]+\.(csv|json)$/.test(name))throw Error('Invalid dataset name');py.FS.writeFile('/datasets/'+name,text);}
 }
 if(data.inputs!==undefined){if(!Array.isArray(data.inputs)||data.inputs.length>8||data.inputs.some(x=>typeof x!=='string'||x.length>200))throw Error('Invalid sample input.');if(data.inputs.length){await py.runPythonAsync(`import builtins as _learning_builtins
__learning_inputs__ = ${JSON.stringify(data.inputs)}\n_learning_input_values = iter(__learning_inputs__)
def _learning_input(prompt=""):
    try:
        return next(_learning_input_values)
    except StopIteration:
        raise EOFError("No sample response remains for input().")
_learning_builtins.input = _learning_input
`);}}
 if(data.trace===true&&!data.tests&&!data.checks?.length){
  deliver({phase:'trace-ready'});
  py.globals.set('_lesson_source',data.code);
  try{await py.runPythonAsync(String.raw`
_user_space={k:v for k,v in globals().items() if not k.startswith('_') or k in ('__builtins__','__name__','__package__')}
# Record actual interpreter boundaries. Do not execute user methods to format a value.
import dis as _dis, ast as _ast, sys as _sys, json as _json, types as _types, io as _io, itertools as _it
import weakref as _weakref
class _Recorder:
    def __init__(self):
        self.frames, self.out, self.more = [], _io.StringIO(), False
        self.ids = []
    def name(self, kind):
        return type.__dict__['__name__'].__get__(kind)[:64]
    def path(self,x):
        paths=_sys.modules.get('pathlib')
        return paths is not None and any(type(x) is getattr(paths,n,None) for n in (
            'PurePosixPath','PureWindowsPath','PosixPath','WindowsPath'))
    def local_module(self,x):
        # Limit inspection to synthetic user modules. Never enumerate imported packages.
        if type(x) is not _types.ModuleType:return False
        d=vars(x)
        name=d.get('__name__')
        return (type(name) is str and d.get('__spec__') is None and '__file__' not in d
                and _sys.modules.get(name) is not x)
    def exports(self,x):
        return _it.islice(((k,v) for k,v in vars(x).items()
                           if type(k) is str and not k.startswith('_')),9)

    def fields(self,x):
        # Only read a real instance dictionary. Skip properties and slots.
        kind=type(x)
        if type(kind) is not type or kind.__module__!='__main__': return None
        for base in kind.__mro__:
            d=vars(base).get('__dict__')
            if d is not None:
                if type(d) is _types.GetSetDescriptorType:
                    result=d.__get__(x,kind)
                    if type(result) is dict: return result
                break
        return None
    def table_kind(self,kind):
        pd=_sys.modules.get('pandas')
        if type(pd) is _types.ModuleType:
            if kind is vars(pd).get('DataFrame'):name,module='DataFrame','pandas.core.frame'
            elif kind is vars(pd).get('Series'):name,module='Series','pandas.core.series'
            else:return None
            source=_sys.modules.get(module)
            if type(source) is _types.ModuleType and kind is vars(source).get(name):return name
    def ref(self,x):
        kind=type(x)
        table=self.table_kind(kind)
        if not (table or kind is list or kind is dict or kind is set or kind is tuple or
                (type(kind) is type and kind.__module__ in ('__main__','numpy') and kind is not type)): return None
        n=next((i for i,obj in enumerate(self.ids) if obj is x or
                (table and type(obj) is _weakref.ReferenceType and obj() is x)),None)
        if n is None and len(self.ids)<64:
            n=len(self.ids)
            # Track aliases without retaining entire tables after a rebind.
            self.ids.append(_weakref.ref(x) if table else x)
        return n
    def value(self,x,depth=0):
        try:
            kind=type(x)
            if self.path(x):return str(x)[:160]
            if self.local_module(x):
                names=[k for k,v in self.exports(x)]
                return vars(x)['__name__'][:64]+' · '+(', '.join(names[:8])[:120] or 'no public names')+('…' if len(names)>8 else '')
            if kind is str or kind is bytes:
                return repr(x[:90])[:108]+('…' if len(x)>90 else '')
            if kind is int and x.bit_length()>1024:return '<large int>'
            if kind is int or kind is float or kind is bool or kind is type(None) or kind is complex or kind is range:
                return repr(x)[:110]
            if kind is _types.FunctionType: return x.__name__[:60]+'(…)'
            if depth>=2:return '…'
            if kind is list or kind is tuple or kind is set or kind is dict:
                if kind is set and not x:return 'set()'
                left,right={list:'[]',tuple:'()',set:'{}',dict:'{}'}[kind]
                parts=[self.value(k,depth+1)+': '+self.value(v,depth+1) for k,v in _it.islice(x.items(),8)] if kind is dict else [self.value(v,depth+1) for v in _it.islice(x,8)]
                if len(x)>8:parts.append('…')
                return (left+', '.join(parts)+(',' if kind is tuple and len(x)==1 else '')+right)[:160]
            if kind is getattr(_sys.modules.get('numpy'),'ndarray',None):
                return str(x.shape)+' '+str(x.dtype)+' '+self.value(list(x.flat[:8].tolist()),depth+1)
            np=_sys.modules.get('numpy')
            if np is not None and type(kind) is type and kind.__module__=='numpy' and kind is vars(np).get(self.name(kind)) and issubclass(kind,np.generic) and x.dtype.kind in 'biufc':
                return self.value(x.item(),depth+1)
            data=self.fields(x)
            if data is not None:return self.name(kind)+' '+self.value(data,depth+1)
            return '<'+self.name(kind)+'>'
        except Exception:return '…'
    def cells(self,x):
        kind=type(x)
        if self.path(x):
            return len(x.parts),[['anchor' if i==0 and x.anchor else str(i),v[:100],None] for i,v in enumerate(x.parts[:8])]
        if self.local_module(x):
            pairs=list(self.exports(x))
            return len(pairs) if len(pairs)<9 else None,[[k[:80],self.value(v),self.ref(v)] for k,v in pairs[:8]]
        data=self.fields(x)
        if data is not None:x,kind=data,dict
        if kind is dict:
            return len(x),[[self.value(k),self.value(v),self.ref(v)] for k,v in _it.islice(x.items(),8)]
        if kind is list or kind is tuple or kind is set or kind is str or kind is bytes:
            return len(x),[['∈' if kind is set else str(i),self.value(v),self.ref(v)] for i,v in enumerate(_it.islice(x,8))]
        if kind is getattr(_sys.modules.get('numpy'),'ndarray',None):
            return int(x.size),[[str(i),self.value(v),None] for i,v in enumerate(x.flat[:8].tolist())]
        return None,[]
    def locals(self,f):
        result=[]
        for k,v in f.f_locals.items():
            if type(k) is not str or k.startswith(('__','.')) or (type(v) is _types.ModuleType and not self.local_module(v)) or k in ('_learning_builtins','_learning_input_values','_learning_input'):continue
            try:
                result.append([k[:96],self.name(type(v)),self.value(v),self.ref(v)])
            except Exception:pass
        return result[-14:],len(result)>14
    def arrays(self,scope,rows):
        # Preserve coordinates and small immutable previews, without exposing
        # addresses or materializing layouts such as a large broadcast view.
        np=_sys.modules.get('numpy')
        if getattr(np,'ndarray',None) is None:return []
        arrays=[]
        for name,*_ in rows:
            x=scope.get(name)
            if type(x) is not np.ndarray or x.dtype.kind not in 'biufc':continue
            arrays.append((name,x))
        result=[]
        for name,x in arrays:
            shape=x.shape
            planes=[]
            if x.size:
                # At most two leading slices, four rows, five columns.
                for i in range(min(2,shape[-3]) if x.ndim>=3 else 1):
                    prefix=(0,)*(x.ndim-3)+(i,) if x.ndim>=3 else ()
                    table=x[prefix] if prefix else x
                    if x.ndim==0:table=x[None,None]
                    if x.ndim==1:table=x[None,:]
                    rows2=table[:4, :6 if x.ndim==1 else 5].tolist()
                    planes.append(dict(prefix=prefix,grid=[[self.value(v) for v in row] for row in rows2]))
            result.append(dict(name=name,shape=shape,dtype=str(x.dtype),size=int(x.size),
                               planes=planes,shared=[],unknown=[]))
        for i,(name,x) in enumerate(arrays):
            for j in range(i):
                other,y=arrays[j]
                try:
                    if not np.shares_memory(x,y,max_work=64):continue
                    link='shared'
                except Exception:
                    link='unknown'
                result[i][link].append(other)
                result[j][link].append(name)
        return result

    def table(self,x,name,kind,ref):
        pd,np=_sys.modules['pandas'],_sys.modules['numpy']
        import datetime as dt
        series=kind=='Series'
        clipped=False
        def shortened(text):
            nonlocal clipped
            if len(text)<=64:return text
            clipped=True
            return text[:63]+'…'
        def unknown(v):
            nonlocal clipped
            clipped=True
            return '<'+self.name(type(v))[:62]+'>'
        def safe_zone(zone):
            return zone is None or type(zone) is dt.timezone
        def scalar(v,depth=0):
            nonlocal clipped
            # Only format exact built-in or library scalars. No object repr,
            # truth tests on pd.NA, iterator consumption or column coercion.
            t=type(v)
            if v is None:return 'None',True
            if v is pd.NA:return '<NA>',True
            if v is pd.NaT:return 'NaT',True
            if t is str or t is bytes or t is np.str_ or t is np.bytes_:
                return shortened(repr(v[:65])),False
            if t is tuple and depth<2:
                parts=[scalar(a,depth+1)[0] for a in v[:5]]
                if len(v)>5:
                    clipped=True
                    parts.append('…')
                return shortened('('+', '.join(parts)+(',' if len(v)==1 else '')+')'),False
            if t is int and v.bit_length()>256:return unknown(v),False
            if t is bool or t is int:return shortened(str(v)),False
            if t is float or t is complex:return shortened(str(v)),v!=v
            if t is dt.date or t is dt.timedelta or t is pd.Timedelta:return shortened(str(v)),False
            if (t is dt.datetime or t is pd.Timestamp) and safe_zone(v.tzinfo):
                return shortened(v.isoformat(' ')),False
            if t is np.datetime64 or t is np.timedelta64:return shortened(str(v)),bool(np.isnat(v))
            if type(t) is type and t is vars(np).get(self.name(t)) and issubclass(t,np.generic) and v.dtype.kind in 'biufc':
                return shortened(str(v)),bool(np.isnan(v)) if v.dtype.kind in 'fc' else False
            return unknown(v),False

        a=pd.arrays
        arrays=(np.ndarray,a.NumpyExtensionArray,a.BooleanArray,a.IntegerArray,a.FloatingArray,
                a.StringArray,a.TimedeltaArray)
        axes=(pd.RangeIndex,pd.Index,pd.CategoricalIndex,pd.DatetimeIndex,pd.TimedeltaIndex)
        def supported(values,category=True):
            # Boxing a timestamp or category can delegate to a user tzinfo or index.
            if type(values) is a.DatetimeArray:return safe_zone(values.tz)
            if category and type(values) is a.Categorical:
                labels=values.categories
                return type(labels) is pd.RangeIndex or (
                    any(type(labels) is cls for cls in axes) and supported(labels.array,False))
            return any(type(values) is cls for cls in arrays)
        def axis(labels,limit):
            nonlocal clipped
            if type(labels) is pd.MultiIndex:
                if labels.nlevels>5:return len(labels),[unknown(labels)]*min(len(labels),limit),[]
                levels=labels.levels
            else:levels=(labels,)
            # RangeIndex.array would materialize the entire range.
            for level in levels:
                if not any(type(level) is cls for cls in axes):raise ValueError
                if type(level) is not pd.RangeIndex and not supported(level.array):raise ValueError
            size=len(labels)
            count=min(size,limit)
            if size>limit:clipped=True
            names=[None if n is None else scalar(n)[0] for n in labels.names]
            return size,[scalar(labels[i])[0] for i in range(count)],names

        n,index,indexNames=axis(x.index,6)
        if series:
            columns=['value' if x.name is None else scalar(x.name)[0]]
            shape,columnNames=(n,),[]
        else:
            width,columns,columnNames=axis(x.columns,5)
            shape=(n,width)
        grid,missing,dtypes=[[] for _ in index],[[] for _ in index],[]
        for j in range(len(columns)):
            # Pinned pandas 2.2.3 read-only column view. iat on a DataFrame
            # constructs a temporary Series and can deep-copy learner attrs.
            values=x.array if series else pd.DataFrame._get_column_array(x,j)
            ok=supported(values)
            dtypes.append(shortened(values.dtype.name) if ok else unknown(values))
            for i in range(len(index)):
                text,absent=scalar(values[i]) if ok else ('…',False)
                grid[i].append(text)
                missing[i].append(absent)
        return dict(name=name,kind=kind,ref=ref,shape=shape,index=index,columns=columns,
                    indexNames=indexNames,columnNames=columnNames,dtypes=dtypes,
                    grid=grid,missing=missing,clipped=clipped)

    def repository(self,scope,rows):
        # Snapshot only small, complete maps. Never invoke learner-defined formatting.
        def short(x):
            return type(x) is str and 0<len(x)<=64
        def scalar(x):
            return (x is None or type(x) is bool or (type(x) is str and len(x)<=64)
                    or (type(x) is int and x.bit_length()<=53))
        data={}
        for name,*_ in rows:
            if name not in ('working','index','commit','base','ours','theirs','parents','branches','head','files'):continue
            value=scope.get(name)
            if name=='head':
                if short(value):data[name]=value
                continue
            if type(value) is not dict or len(value)>8:continue
            pairs=[]
            for key,v in value.items():
                if not short(key):break
                if name=='parents':
                    if v is not None and not short(v) and not (
                            (type(v) is list or type(v) is tuple) and len(v)==2 and all(short(p) for p in v)):break
                    if type(v) is list or type(v) is tuple:v=list(v)
                elif name=='branches':
                    if not short(v):break
                elif not scalar(v):break
                pairs.append((key,v))
            else:data[name]=pairs
        return data

    def watch(self,f,event,arg):
        if f.f_code.co_filename!='<lesson>': return None
        if len(self.frames)>=100:
            self.more=True
            return None
        if event not in ('line','return','exception') or not f.f_lineno:return self.watch
        if event=='exception' and arg[0] in (StopIteration,StopAsyncIteration):return self.watch
        try:self.capture(f,event,arg)
        except Exception:self.more=True
        return self.watch
    def capture(self,f,event,arg):
        stack=[]
        caller=f
        while caller and len(stack)<7:
            if caller.f_code.co_filename=='<lesson>':stack.append(caller)
            caller=caller.f_back
        rows,clipped=self.locals(f)
        slots=[]
        for k,*_ in rows:
            try:
                v=f.f_locals[k]
                slot=self.cells(v)
                if k in ('required','installed') and type(v) is dict and len(v)<=4 and all(
                        type(a) is str and type(b) is str and len(a)<=40 and len(b)<=40 for a,b in v.items()):
                    slot=(*slot,list(v.items()))
                slots.append(slot)
            except Exception:slots.append((None,[]))
        detail=''
        if event=='exception':
            detail=self.name(arg[0])

        else:
            if event=='return':
                detail=self.value(arg)
                op=_dis.opname[f.f_code.co_code[f.f_lasti]]
                if op=='YIELD_VALUE':event='pause'
                elif op not in ('RETURN_VALUE','RETURN_CONST'):event='unwind'
                elif f.f_code.co_name=='<module>':event='end'
        names=[a.f_code.co_name[:80] for a in reversed(stack)]
        meta=dict(cells=slots,lines=[a.f_lineno for a in reversed(stack)],clipped=clipped,
                  partial=names[0]!='<module>',outputCut=self.out.tell()>1200)
        repository=self.repository(f.f_locals,rows)
        if repository:meta['repository']=repository
        arrays=self.arrays(f.f_locals,rows)
        if arrays:meta['arrays']=arrays
        if 'pandas' in _sys.modules:
            tables=[]
            for name,_,_,ref in rows:
                x=f.f_locals.get(name)
                kind=self.table_kind(type(x))
                if kind:
                    try:tables.append(self.table(x,name,kind,ref))
                    except Exception:meta['tablesPartial']=True
            if tables:meta['tables']=tables
        self.frames.append([f.f_lineno,event,names,rows,self.out.getvalue()[:1200],detail,meta])

_rec=_Recorder()
_orig_stdout=_sys.stdout
_orig_trace=_sys.gettrace()
try:
    _sys.stdout=_rec.out
    _compiled=compile(_lesson_source,'<lesson>','exec',flags=_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    _sys.settrace(_rec.watch)
    _pending=eval(_compiled,_user_space)
    if _pending is not None: await _pending
finally:
    _sys.settrace(_orig_trace)
    _sys.stdout=_orig_stdout
    _orig_stdout.write(_rec.out.getvalue())
    _lesson_steps=_json.dumps(dict(frames=_rec.frames,more=_rec.more))
`);}finally{
   const encoded=py.globals.get('_lesson_steps');
   if(typeof encoded==='string')trace=JSON.parse(encoded);
  }
 }else await py.runPythonAsync(data.code);
 // Read-only assessment snapshots by convention; educational checks are not a secure exam.
 // Capture before tests so their own output cannot satisfy a learner-output assertion.
 py.globals.set('__learning_source__',data.code);
 py.globals.set('__learning_stdout__',stdout);
 for(const check of data.checks||[]){try{await py.runPythonAsync(check.code);checks.push({id:check.id,label:check.label,ok:true});}catch(e){checks.push({id:check.id,label:check.label,ok:false,feedback:check.feedback,traceback:String(e).slice(-4000)});}}
 if(data.tests)await py.runPythonAsync(data.tests);
 if(data.dependencies.packages.includes('matplotlib')){
 const value=await py.runPythonAsync(`import io, base64, json
_learning_figures = []
for _number in plt.get_fignums()[:6]:
    _figure = plt.figure(_number)
    _figure.set_size_inches(max(7.5, min(12, 4*len(_figure.axes))), 4.5)
    _buffer = io.BytesIO()
    _figure.savefig(_buffer, format='png', dpi=110, bbox_inches='tight')
    _learning_figures.append({'image': base64.b64encode(_buffer.getvalue()).decode('ascii'), 'description': ' | '.join((a.get_title() + '; x: ' + a.get_xlabel() + '; y: ' + a.get_ylabel()) for a in _figure.axes)})
json.dumps(_learning_figures)
`);figures=JSON.parse(value).filter(f=>f.image.length<3000000);
 }
 }catch(e){error=String(e).slice(-10000);}
 const ok=!error&&checks.every(c=>c.ok);output+=(error?'\n'+error:'')+checks.filter(c=>!c.ok).map(c=>'\n'+c.label+': '+c.feedback+'\n'+c.traceback).join('')+(ok?(data.tests||checks.length?'\nAll exercise checks passed.':'\nExample finished.'):'');
 deliver({ok,output,stdout,stderr,error,checks,figures,trace});port.close();
};
