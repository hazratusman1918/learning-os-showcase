export function solution(id,family='linear',variation=1){const classification=id==='equipment';const model=family==='dummy'?(classification?'DummyClassifier(strategy="most_frequent",random_state=15)':'DummyRegressor(strategy="mean")'):family==='forest'?(classification?'RandomForestClassifier(n_estimators=35,max_depth=5,min_samples_leaf=5,random_state=15,n_jobs=1,class_weight="balanced")':'RandomForestRegressor(n_estimators=35,max_depth=6,min_samples_leaf=3,random_state=15,n_jobs=1)'):classification?`LogisticRegression(C=${variation},max_iter=1000,random_state=15,n_jobs=1,class_weight="balanced")`:`Ridge(alpha=${variation},random_state=15,max_iter=1000)`;return `from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.dummy import DummyClassifier, DummyRegressor
def build_model():
    return Pipeline([('impute',SimpleImputer(strategy='median')),('scale',StandardScaler()),${!classification&&family==='linear'?"('features',PolynomialFeatures(degree=2,include_bias=False)),":''}('model',${model})])
`;}
