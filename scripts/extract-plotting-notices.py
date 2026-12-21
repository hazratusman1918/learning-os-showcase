import json, pathlib, zipfile, re
root=pathlib.Path(__file__).resolve().parents[1]
bundle=json.loads((root/'docs/PLOTTING-BUNDLE.json').read_text())
destination=root/'public/vendor/pyodide/licenses/plotting'
destination.mkdir(parents=True,exist_ok=True)
count=0
for record in bundle['records']:
    with zipfile.ZipFile(root/'public/vendor/pyodide'/record['file']) as archive:
        for name in archive.namelist():
            if not name.endswith('/') and re.search(r'(license|copying|notice|copyright)',name,re.I):
                target=destination/(re.sub(r'[^a-zA-Z0-9._-]','_',record['name']+'-'+name))
                target.write_bytes(archive.read(name));count+=1
print('Preserved',count,'upstream legal notices')
