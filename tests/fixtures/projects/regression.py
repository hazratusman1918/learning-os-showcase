import numpy as np
raw = np.genfromtxt('/datasets/regression-energy.csv', delimiter=',', names=True, dtype=None, encoding='utf-8')
raw_copy = raw.copy()
train = raw[raw['split'] == 'train'].copy()
validation = raw[raw['split'] == 'validation'].copy()
test = raw[raw['split'] == 'test'].copy()
feature_names = ('temp_c', 'occupancy')
def features(rows):
    return np.column_stack([rows[name] for name in feature_names])
baseline = float(np.mean(train['energy_kwh']))
baseline_predictions = np.full(len(validation), baseline)
baseline_mae = float(np.mean(np.abs(validation['energy_kwh'] - baseline_predictions)))
design = np.column_stack([np.ones(len(train)), features(train)])
coefficients = np.linalg.lstsq(design, train['energy_kwh'], rcond=None)[0]
validation_predictions = np.column_stack([np.ones(len(validation)), features(validation)]) @ coefficients
model_mae = float(np.mean(np.abs(validation['energy_kwh'] - validation_predictions)))
selected = 'linear' if model_mae < baseline_mae else 'baseline'
test_predictions = (np.column_stack([np.ones(len(test)), features(test)]) @ coefficients) if selected == 'linear' else np.full(len(test), baseline)
test_mae = float(np.mean(np.abs(test['energy_kwh'] - test_predictions)))
residuals = validation['energy_kwh'] - validation_predictions
low = validation['occupancy'] < 50
slice_mae = {'low': float(np.mean(np.abs(residuals[low]))), 'high': float(np.mean(np.abs(residuals[~low])))}
worst_id = int(validation['id'][np.argmax(np.abs(residuals))])
print('Validation baseline MAE:', baseline_mae, 'linear MAE:', model_mae)
print('Selected:', selected, 'final test MAE:', test_mae, 'kWh')
print('Validation occupancy slices:', slice_mae, 'largest-error row:', worst_id)
