#!/usr/bin/env python3
"""Read-only checks for recurring Verified Vegan imports. Never starts an import."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import yaml

ROOT = Path(__file__).resolve().parents[1]
SCHEDULES = {
    'verified-vegan-auto-bulk.yml': '37 * * * *',
    'verified-vegan-auto-photos.yml': '53 * * * *',
    'verified-vegan-auto-usda.yml': '17 * * * *',
    'verified-vegan-nonvegan-food-import.yml': '23 * * * *',
}

def run_check(args, source, label):
    result = subprocess.run(args, input=source, text=True, capture_output=True)
    if result.returncode:
        raise AssertionError(f'{label}: {result.stderr.strip()}')

def syntax(steps, label):
    count = 0
    for step in steps:
        if 'run' not in step:
            continue
        source = step['run']
        name = f"{label}: {step.get('name', '<unnamed>')}"
        run_check(['bash', '-n'], source, name)
        count += 1
        # Compile embedded Python and JavaScript, without executing their code.
        for m in re.finditer(r"(?m)^(?:.*?)(?:<<['\"](PYTHON|PY|NODE)['\"])[^\n]*\n(.*?)^\1\s*$", source, re.S | re.M):
            tag, body = m.groups()
            if tag in ('PYTHON', 'PY'):
                compile(body, name, 'exec')
            else:
                run_check(['node', '--check'], body, name)
            count += 1
    return count

def main(root=ROOT):
    count = 0
    for filename, cron in SCHEDULES.items():
        path = root / '.github' / 'workflows' / filename
        wf = yaml.safe_load(path.read_text())
        events = wf['on']
        assert events['schedule'] == [{'cron': cron}], f'{filename}: hourly cadence changed'
        assert 'workflow_dispatch' in events and 'push' not in events, f'{filename}: unexpected production trigger'
        assert wf['permissions']['contents'] == 'read', f'{filename}: unexpected repository write access'
        lock = wf['concurrency']
        assert lock['group'] == 'verified-vegan-bulk-catalog'
        assert lock['queue'] == 'max' and not lock.get('cancel-in-progress', False)
        steps = [s for job in wf['jobs'].values() for s in job['steps']]
        count += syntax(steps, filename)
        writers = [s for s in steps if 'BEGIN;' in s.get('run', '') and 'LOCK TABLE' in s['run']]
        assert len(writers) == 1, f'{filename}: expected one guarded writer'
        writer = writers[0]
        source = writer['run']
        assert 'ON_ERROR_STOP=1' in source and 'set -euo pipefail' in source
        assert source.count('BEGIN;') == 1 and source.count('COMMIT;') == 1
        assert '5368709120' in source and 'RAISE EXCEPTION' in source
        assert 'steps.gate.outputs.eligible' in writer['if']
        assert ('selected' in writer['if'] or 'rows' in writer['if']), f'{filename}: empty-batch gate missing'
        print(f'PASS: {filename}: schedule, writer exclusion, capacity and empty-batch protections')
    # Execute isolated photo matcher regression fixtures without production access.
    photo_path = root / '.github' / 'workflows' / 'verified-vegan-auto-photos.yml'
    photo = yaml.safe_load(photo_path.read_text())
    photo_steps = [s for job in photo['jobs'].values() for s in job['steps']]
    source = next(s['run'] for s in photo_steps if s.get('id') == 'screen')
    match = re.search(r"(?ms)^cat > match\.py <<'PYTHON'\n(.*?)^PYTHON$", source)
    assert match, 'Missing photo regression fixture code'
    ns = {'__name__': 'vv_photo_fixture'}
    exec(compile(match.group(1), photo_path.name, 'exec'), ns)
    ns['local_tests']()
    # The strict additional-food classifier uses the actual checked-out app's
    # original classifier; run all its --test fixtures, no source or DB access.
    strict_path = root / '.github' / 'workflows' / 'verified-vegan-nonvegan-food-import.yml'
    strict = yaml.safe_load(strict_path.read_text())
    strict_steps = [s for job in strict['jobs'].values() for s in job['steps']]
    source = next(s['run'] for s in strict_steps if s.get('id') == 'screen')
    match = re.search(r"(?ms)^cat > .*? <<'NODE'\n(.*?)^NODE$", source)
    assert match, 'Missing strict screening fixture code'
    with tempfile.TemporaryDirectory() as tmp:
        script = Path(tmp) / 'screen.cjs'
        script.write_text(match.group(1))
        subprocess.run(['node', str(script), '--test'], cwd=root, check=True)
    # The hourly OFF importer extracts shell/embedded code directly from the preview,
    # so audit its dependencies and run the preview's isolated, no-database fixtures.
    preview_path = root / '.github' / 'workflows' / 'verified-vegan-full-international-preview.yml'
    # PyYAML 1.1 interprets an unquoted YAML "on" as a boolean.
    preview = yaml.safe_load(preview_path.read_text())
    preview_events = preview.get('on', preview.get(True))
    assert preview_events == {'workflow_dispatch': None}, 'Preview unexpectedly gained a live trigger'
    preview_steps = [s for job in preview['jobs'].values() for s in job['steps']]
    count += syntax(preview_steps, preview_path.name)
    source = next(s['run'] for s in preview_steps if s.get('name') == 'Screen full official JSONL export (read-only preview)')
    match = re.search(r"(?ms)^cat > vv-bulk-setup/full-international\.py <<'PYTHON'\n(.*?)^PYTHON$", source)
    assert match, 'Missing preview fixture code'
    ns = {'__name__': 'vv_preview_fixture'}
    exec(compile(match.group(1), preview_path.name, 'exec'), ns)
    ns['tests']()
    print('PASS: hourly OFF preview dependency and isolated source-screen fixtures')
    subprocess.run([sys.executable, str(root/'scripts'/'vv_test_off_checkpoint.py')], check=True)
    # Both the USDA and OFF writers recover this original importer. Test the
    # actual shared classifier and source ZIP/TSV fixtures in a temporary copy.
    with tempfile.TemporaryDirectory() as tmp:
        sandbox = Path(tmp)
        for name in ('index.html','.github/workflows/verified-vegan-bulk.yml',
                     'scripts/vv_prepare_usda.py','scripts/vv_build_shared_screen.py'):
            target = sandbox / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root / name, target)
        subprocess.run([sys.executable, '-c',
            "import sys; sys.path.insert(0,'scripts'); from vv_prepare_usda import recover; recover()"],
            cwd=sandbox, check=True)
        cache_fixture = """import sys
sys.path.insert(0,'scripts')
from vv_prepare_usda import valid_row
b=dict(code='04006381333931',name='Example food',brand='Fixture',category='other',ingredients='water, salt',country='en:united-states',url='https://fdc.nal.usda.gov/food-details/1/nutrients',image='',source_date='2026-10-29')
assert valid_row(b)
for patch in ({'name':'Unknown'},{'brand':'Unbranded'},{'name':'Bad'+chr(127)+'name'},{'brand':'Bad'+chr(133)+'brand'},{'ingredients':'a'*3501}):
    assert not valid_row(b|patch)
print('PASS: USDA cached identity and bounded ingredient fixtures')
"""
        subprocess.run([sys.executable,'-c',cache_fixture],cwd=sandbox,check=True)
    print('PASS: recovered original importer, actual app classifier and source archive fixtures')
    action = yaml.safe_load((root / '.github' / 'actions' / 'vv-off-export' / 'action.yml').read_text())
    assert action['runs']['using'] == 'composite'
    count += syntax(action['runs']['steps'], 'vv-off-export')
    print(f'PASS: {count} shell/embedded-code syntax checks; no source downloads, credentials or production writes')

if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT)
