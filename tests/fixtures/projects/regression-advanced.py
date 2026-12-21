import numpy as np
raw = np.genfromtxt('/datasets/regression-energy.csv', delimiter=',', names=True, dtype=None, encoding='utf-8')
raw_copy = raw.copy()
train = raw[raw['split'] == 'train'].copy()
validation = raw[raw['split'] == 'validation'].copy()
test = raw[raw['split'] == 'test'].copy()
feature_names = ('temp_c', 'occupancy')
def features(rows):
    return np.column_stack([rows[name] for name in feature_names])

def fit_model(X, y, alpha=0.0):
    X, y = np.asarray(X, dtype=float), np.asarray(y, dtype=float)
    if X.ndim != 2 or y.ndim != 1 or len(X) != len(y) or not len(X) or X.shape[1] == 0 or not np.isfinite(X).all() or not np.isfinite(y).all() or not np.isfinite(alpha) or alpha < 0:
        raise ValueError('invalid training inputs')
    mean = X.mean(axis=0)
    scale = X.std(axis=0)
    scale = np.where(scale == 0, 1.0, scale)
    z = (X - mean) / scale
    offset = float(y.mean())
    augmented = np.vstack([z, np.sqrt(alpha) * np.eye(X.shape[1])])
    target = np.concatenate([y - offset, np.zeros(X.shape[1])])
    coef = np.linalg.lstsq(augmented, target, rcond=None)[0]
    return {'mean': mean, 'scale': scale, 'coef': coef, 'offset': offset}

def predict_model(model, X):
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or X.shape[1] != len(model['mean']) or not np.isfinite(X).all():
        raise ValueError('invalid prediction inputs')
    return ((X - model['mean']) / model['scale']) @ model['coef'] + model['offset']

models = {alpha: fit_model(features(train), train['energy_kwh'], alpha) for alpha in (0.0, 10.0)}
scores = {alpha: float(np.mean(np.abs(validation['energy_kwh'] - predict_model(model, features(validation))))) for alpha, model in models.items()}
selected_alpha = min(scores, key=lambda a: (scores[a], a))
final_predictions = predict_model(models[selected_alpha], features(test))
final_mae = float(np.mean(np.abs(test['energy_kwh'] - final_predictions)))
baseline_mae = float(np.mean(np.abs(validation['energy_kwh'] - train['energy_kwh'].mean())))

def repair_rmse(actual, predicted):
    a, p = np.asarray(actual, dtype=float), np.asarray(predicted, dtype=float)
    if a.ndim != 1 or p.ndim != 1 or a.shape != p.shape or not a.size or not np.isfinite(a).all() or not np.isfinite(p).all():
        raise ValueError('invalid metric inputs')
    return float(np.sqrt(np.mean((a-p)**2)))

print('Validation MAE by alpha:', scores, 'baseline:', baseline_mae)
print('Selected alpha:', selected_alpha, 'final test MAE:', final_mae)
