"""Pack the full tree library and the eight offline editor presets.
Run with Python from the repository root to refresh just the offline copy.
"""
import json
import re
from pathlib import Path


def bundle(root, build=None):
    names = ('Spiral', 'Rainbow', 'Spectrum', 'Twinkle', 'Wave', 'Plane', 'Solid', 'Random Color')
    projects = {}
    for name in names:
        source = root / 'animations' / (name + '.json')
        project = json.loads(source.read_text(encoding='utf8'))
        if project['name'] != name or not project['tracks'] or 'background' in project:
            raise ValueError(f'Invalid stock animation: {source}')
        projects[name] = project

    def compact(value):
        return json.dumps(value, separators=(',', ':'), allow_nan=False)

    script = root / 'data/app.js'
    text = script.read_text(encoding='utf8')
    start = text.index('const stockProjects=')
    end = text.index('\n', start)
    updated = text[:start] + 'const stockProjects=' + compact(projects) + ';' + text[end:]
    if updated != text:
        script.write_text(updated, encoding='utf8')
    if build:
        header = build / 'stock_projects.h'
        build.mkdir(exist_ok=True, parents=True)
        rows = [f'    {{"{name}",{json.dumps(compact(movie))}}},' for name, movie in projects.items()]
        # Only the original presets are valid legacy backgrounds. Seed every
        # project separately, without duplicating the preset JSON in flash.
        defaults = [f'    projects[{i}],' for i in range(len(projects))]
        used = set(projects)
        for path in sorted((root / 'animations').glob('*.json')):
            if path.stem in projects:
                continue
            movie = json.loads(path.read_text(encoding='utf8'))
            title = movie.get('name') or path.stem
            name = re.sub('[^a-zA-Z0-9 _-]', '_', title.replace('&', ' and ')).strip()[:32].rstrip()
            if not name or name in used:
                raise ValueError(f'Empty or duplicate tree name {name!r}: {path}')
            used.add(name)
            movie['name'] = name
            if not 0 < movie.get('duration', 0) or not isinstance(movie.get('tracks'), list) or not 1 <= len(movie['tracks']) <= 32:
                raise ValueError(f'Invalid animation: {path}')
            payload = compact(movie)
            if len(payload) > 128 * 1024:
                raise ValueError(f'Animation exceeds tree file limit: {path}')
            defaults.append(f'    {{{json.dumps(name)},{json.dumps(payload)}}},')
        output = ('#pragma once\nnamespace stock {\nstruct Project {const char *name, *json;};\n'
                  'constexpr Project projects[]={\n' + '\n'.join(rows) + '\n};\n'
                  'constexpr Project defaults[]={\n' + '\n'.join(defaults) + '\n};\n}\n')
        if not header.exists() or output != header.read_text():
            header.write_text(output)


if 'Import' in globals():  # PlatformIO / SCons
    Import('env')
    generated = Path(env.subst('$BUILD_DIR')) / 'generated'
    bundle(Path(env.subst('$PROJECT_DIR')), generated)
    env.Append(CPPPATH=[str(generated)])
elif __name__ == '__main__':
    bundle(Path(__file__).resolve().parents[1])
