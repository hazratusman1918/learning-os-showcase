import pandas as pd
import numpy as np
def clean_orders(frame, negatives='quarantine'):
    work=frame.copy(deep=True)
    work['source_row']=range(len(work))
    work['city']=work['city'].fillna('Unknown').str.strip().str.title().replace('', 'Unknown')
    work['amount']=pd.to_numeric(work['amount'],errors='coerce')
    work['date']=pd.to_datetime(work['date'],errors='coerce')
    bad=frame.duplicated() | ~np.isfinite(work['amount']) | work['date'].isna()
    if negatives=='quarantine': bad=bad | (work['amount']<0)
    clean=work.loc[~bad].copy(); rejected=work.loc[bad].copy()
    return {'clean':clean,'rejected':rejected,'summary':clean.groupby('city')['amount'].sum()}
def repair_total(frame):
    return pd.to_numeric(frame['amount'],errors='coerce').sum()

raw=pd.read_csv('/datasets/messy-orders.csv')
comparisons={policy:clean_orders(raw,policy) for policy in ['quarantine','keep']}
