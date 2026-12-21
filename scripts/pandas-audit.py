import pandas as pd
import json, io, contextlib

def plain(value):
    if isinstance(value, (list, tuple)):
        return [plain(x) for x in value]
    if isinstance(value, dict):
        return {str(k): plain(v) for k, v in value.items()}
    if value is None or pd.isna(value):
        return None
    if hasattr(value, 'item'):
        value = value.item()
    return value if isinstance(value, (str, int, float, bool)) else str(value)

def table(value, label):
    if isinstance(value, pd.DataFrame):
        return dict(label=label, type='DataFrame', shape=list(value.shape), columns=[str(c) for c in value.columns], index=[str(x) for x in value.head(8).index], rows=plain(value.head(8).astype(object).values.tolist()))
    if isinstance(value, pd.Series):
        return dict(label=label, type='Series', shape=list(value.shape), columns=[str(value.name or 'value')], index=[str(x) for x in value.head(8).index], rows=[[plain(x)] for x in value.head(8).tolist()])
    if isinstance(value, dict):
        return table(pd.Series(value), label)
    if isinstance(value, (list, tuple)):
        return table(pd.Series(value), label)
    return dict(label=label, type='scalar', shape=[], columns=['value'], index=['—'], rows=[[plain(value)]])

def audit(payload):
    spec, e = payload['spec'], payload['experience']
    ns, frames, source = {}, [], None
    output = io.StringIO()
    for step in spec['steps']:
        with contextlib.redirect_stdout(output):
            exec(step['code'], ns)
        tables = []
        for view in step['views']:
            expr, label = (view, view) if isinstance(view, str) else (view['expr'], view['label'])
            if expr == '$before':
                if source is not None:
                    t = dict(source); t['label'] = label; tables.append(t)
            else:
                t = table(eval(expr, ns), label)
                tables.append(t)
                if source is None and t['type'] == 'DataFrame':
                    source = t
        frames.append(dict(operation=step['syntax'].split('. ')[0], returned=step['returned'], modified=step['modified'] if tables else None, tables=tables, focus=step.get('focus', []), keys=step.get('keys', []), layout=step.get('layout', 'groups' if 'GroupBy' in step['returned'] else 'transform'), change=step.get('change', step['syntax'])))
    actual = output.getvalue().strip()
    assert actual == e['worked']['output'].strip(), ('worked', actual, e['worked']['output'])
    cases = [dict(name='worked checks', code=e['worked']['code'], tests=e['worked']['tests']), dict(name='prediction', code=e['prediction']['code'], tests=e['prediction']['tests'], expected=e['prediction']['output']), dict(name='beginner', code=e['implementation']['solution'], tests=e['implementation']['tests']), dict(name='independent', code=e['advanced']['solution'], tests=e['advanced']['tests']), dict(name='bug', code=e['debug']['code'], tests=''), dict(name='broken contract', code=e['debug']['starter'], tests=e['implementation']['tests'], must_fail=True)]
    cases += [dict(name=x['title'], code=x['code'], tests=x['tests']) for x in e['experiments']]
    cases += [dict(name=x['title'], code=x['code'], tests=x['tests'], expected=x['output']) for x in e.get('microExamples', [])]
    observed = ''
    for case in cases:
        local, out, failed = {}, io.StringIO(), False
        try:
            with contextlib.redirect_stdout(out):
                exec(case['code'], local)
                if case.get('expected') is not None:
                    assert out.getvalue().strip() == case['expected'].strip(), (out.getvalue(), case['expected'])
                exec(case['tests'], local)
        except Exception as error:
            if not case.get('must_fail'):
                raise AssertionError(e['lessonId'] + ' / ' + case['name'] + ': ' + str(error)) from error
            failed = True
        if case.get('must_fail'):
            assert failed, 'Broken implementation passed: ' + e['lessonId']
        if case['name'] == 'bug':
            observed = out.getvalue().strip()
    return dict(frames=frames, observed=observed, cases=len(cases)+1)
