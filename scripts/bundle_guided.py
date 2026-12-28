from pathlib import Path
root = Path(__file__).resolve().parents[1]
source = root / 'scripts'
html = (source / 'guided.html').read_text()
for name in ['burst', 'burstmap']:
    html = html.replace('/* ' + name.upper() + ' */', (source / (name + '.js')).read_text())
(root / 'data/guided.html').write_text(html)
