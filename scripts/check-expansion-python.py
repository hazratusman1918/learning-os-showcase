"""Author verification only; the bundled browser runtime is checked separately."""
import json, pathlib, contextlib, io, tempfile, importlib.util
root = pathlib.Path(__file__).resolve().parents[1]
results=[]
scratch=pathlib.Path(tempfile.mkdtemp(prefix='learning-author-'))
def local(code):
    return code.replace('/tmp/values.txt',(scratch/'values.txt').as_posix()).replace('/datasets/visual-investigation.csv',(root/'content/datasets/visual-investigation.csv').as_posix())
for path in sorted((root/'content/experiences').glob('*.json')):
    if not path.stem.startswith(('dev-', 'vr-')): continue
    if path.stem.startswith('vr-') and importlib.util.find_spec('matplotlib') is None:
        continue  # Plotting is author-verified in the bundled browser runtime.
    lesson=json.loads(path.read_text(encoding='utf-8'))
    for slot in ['worked','prediction','implementation','advanced']:
        activity=lesson[slot]; code=activity.get('solution',activity.get('code')); ns={}
        with contextlib.redirect_stdout(io.StringIO()) as output:
            exec(local(code),ns); exec(local(activity['tests']),ns)
        if slot in ('worked','prediction'):
            assert output.getvalue().strip()==activity['output'].strip(), (path.stem,slot,output.getvalue(),activity['output'])
        if slot in ('implementation','advanced'):
            try: exec(local(activity['starter']+'\n'+activity['tests']),{})
            except Exception: pass
            else: raise AssertionError((path.stem,slot,'starter passed'))
        results.append({'lesson':path.stem,'activity':slot,'passed':True})
    try: exec(local(lesson['debug']['code']+'\n'+lesson['debug'].get('tests',lesson['implementation']['tests'])),{})
    except Exception: pass
    else: raise AssertionError((path.stem,'debug','bug passed'))
    for experiment in lesson['experiments']: exec(local(experiment['code']+'\n'+experiment['tests']),{})
    if lesson['implementation'].get('workshop'):
        ns={}; exec(local(lesson['implementation']['solution']),ns)
        for step in lesson['implementation']['workshop']['steps']:
            for check in step['checks']: exec(check['code'],ns)
    try:
        import matplotlib.pyplot as plt
        plt.close('all')
    except ImportError: pass
    print('PASS',path.stem)
(root/'outputs/expansion/python-results.json').write_text(json.dumps(results,indent=2))
