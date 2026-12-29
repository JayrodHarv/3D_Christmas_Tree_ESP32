from pathlib import Path
root = Path(__file__).resolve().parents[1]
source = root / 'scripts'
html = (source / 'guided.html').read_text()
for name in ['burst', 'burstmap']:
    html = html.replace('/* ' + name.upper() + ' */', (source / (name + '.js')).read_text())
app = (root / 'data/app.js').read_text()
level = app[app.index('function levelScan('):app.index('// END scan leveling')]
(root / 'data/guided.html').write_text(html.replace('/* LEVEL */', level))
