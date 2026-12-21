"""Check the distinctions taught before practical work in the expanded primers."""
import copy
import numpy as np
import pandas as pd

row = [1]
original = [row, row]
shallow = original.copy()
deep = copy.deepcopy(original)
assert shallow is not original and shallow[0] is original[0]
assert deep[0] is deep[1] and deep[0] is not original[0]
assert row.append(2) is None
assert deep == [[1], [1]]

a = np.array([10, 20, 30, 40])
view = a[1:3]
gathered = a[[1, 2]]
assert np.shares_memory(a, view) and not np.shares_memory(a, gathered)
view[0] = 99
assert a[1] == 99 and gathered[0] == 20
a[[1, 2]] = 7
assert a.tolist() == [10, 7, 7, 40]
assert a[99:].size == 0

matrix = np.array([[1., 2., 3.], [4., 5., 6.]])
assert matrix.shape == (2, 3) and matrix.ndim == 2 and matrix.size == 6
assert np.asarray(matrix, dtype=float) is matrix
assert not np.shares_memory(matrix, np.array(matrix, dtype=float, copy=True))
factors = np.array([10, 20])
assert factors[:, None].shape == (2, 1)
np.testing.assert_array_equal(matrix * factors[:, None], [[10, 20, 30], [80, 100, 120]])
try:
    matrix * factors
except ValueError:
    pass
else:
    raise AssertionError('A length-two vector must not broadcast against (2,3)')

values = np.array([np.inf, np.nan, -1, 0, 2])
assert values[values > 0].size == 2
assert values[np.isfinite(values) & (values > 0)].tolist() == [2]
table = np.array([[1, 2], [3, -1], [np.inf, 2]])
cell_mask = np.isfinite(table) & (table > 0)
row_mask = cell_mask.all(axis=1)
assert table[cell_mask].ndim == 1
assert table[row_mask].tolist() == [[1, 2]]

assert matrix.mean(axis=0).shape == (3,)
assert matrix.mean(axis=1, keepdims=True).shape == (2, 1)
train = np.array([[4.], [4.]])
new = np.array([[7.]])
scale = np.where(train.std(axis=0) == 0, 1, train.std(axis=0))
assert ((train - train.mean(axis=0)) / scale).tolist() == [[0.], [0.]]
assert ((new - train.mean(axis=0)) / scale).tolist() == [[3.]]

flat = np.arange(6)
assert flat.reshape(2, 3).T.tolist() == [[0, 3], [1, 4], [2, 5]]
assert flat.reshape(3, 2).tolist() == [[0, 1], [2, 3], [4, 5]]
assert flat.T.shape == (6,)
assert np.concatenate([flat, flat]).shape == (12,)
assert np.stack([flat, flat]).shape == (2, 6)
assert np.array([]).reshape(-1, 3).shape == (0, 3)

x, w = np.array([2, 3]), np.array([4, -1])
assert (x * w).tolist() == [8, -3] and x @ w == 5
assert (np.ones((5, 3)) @ np.ones((3, 2))).shape == (5, 2)
keys = np.array([2, 1, 2, 1])
assert np.argsort(keys, kind='stable').tolist() == [1, 3, 0, 2]
order = np.random.default_rng(7).permutation(6)
assert sorted(order.tolist()) == list(range(6))
np.testing.assert_array_equal(order, np.random.default_rng(7).permutation(6))

df = pd.DataFrame({'score': [82, 61, 91, 74, 88]}, index=[10, 20, 30, 40, 50])
assert df.loc[20, 'score'] == df.iloc[1, 0] == df.at[20, 'score'] == df.iat[1, 0] == 61
assert df.loc[20:40, ['score']].index.tolist() == [20, 30, 40]
assert df.iloc[1:3].index.tolist() == [20, 30]
assert df.iloc[1:4].index.tolist() == [20, 30, 40]
assert isinstance(df.loc[20], pd.Series)
assert isinstance(df.loc[[20], ['score']], pd.DataFrame)
assert df.loc[[20], ['score']].shape == (1, 1)
assert df.iloc[:2].index.tolist() == [10, 20]
assert df.iloc[:99].shape == df.shape
reordered = df.iloc[::-1]
assert reordered.loc[20, 'score'] == 61 and reordered.iloc[1, 0] == 74
for action, expected in [(lambda: df.loc[1], KeyError), (lambda: df.iloc[20], IndexError)]:
    try:
        action()
    except expected:
        pass
    else:
        raise AssertionError('Label and position errors must remain distinct')
selection = df.iloc[:2].copy()
selection.iloc[0, 0] = 0
assert df.loc[10, 'score'] == 82
print('All Python, NumPy and Pandas primer distinctions verified.')
