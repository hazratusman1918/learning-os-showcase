import numpy as np
def investigate(values, ids, duplicates='keep'):
    values = np.asarray(values, dtype=float)
    ids = np.asarray(ids)
    mask = np.isfinite(values).all(axis=1)
    if duplicates == 'first':
        seen=set()
        for i, ident in enumerate(ids):
            if mask[i]:
                if ident in seen: mask[i]=False
                else: seen.add(ident)
    rows=np.flatnonzero(mask)
    clean=values[mask].copy()
    if len(clean):
        means=clean.mean(axis=0); scales=clean.std(axis=0)
        normalized=(clean-means)/np.where(scales==0,1,scales)
    else: normalized=clean.copy()
    return {'rows':rows, 'ids':ids[mask].copy(), 'normalized':normalized, 'rejected':np.flatnonzero(~mask)}
def repair_scale(values):
    values=np.asarray(values,dtype=float)
    spread=values.std(axis=0)
    return (values-values.mean(axis=0))/np.where(spread==0,1,spread)

raw=np.genfromtxt('/datasets/sensors.csv',names=True,delimiter=',')
values=np.column_stack((raw['temperature'],raw['vibration']))
comparisons={policy:investigate(values,raw['id'],policy) for policy in ['keep','first']}
