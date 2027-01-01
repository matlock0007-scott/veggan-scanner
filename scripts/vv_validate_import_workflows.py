#!/usr/bin/env python3
"""Read-only checks for recurring Verified Vegan imports. Never starts an import."""
from pathlib import Path
import os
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

def test_strict_zero_cache(root, steps):
    """Run actual cache shell gates with mocked OFF headers, no network or DB."""
    steps = {s.get('id'):s for s in steps if s.get('id')}
    assert 'zero_reuse.outputs.reuse !=' in steps['screen']['if']
    assert "steps.screen.outputs.selected == '0'" in steps['zero_save']['if']
    assert steps['zero_restore']['with']['key'] == next(
        s['with']['key'] for s in strict_steps_for_cache(root) if s.get('name') == 'Cache verified complete zero-result scan')
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp); folder=tmp/'vv-more-food'; folder.mkdir()
        archive=tmp/'vv-off-archive';archive.mkdir()
        mock=tmp/'mock';mock.mkdir();curl=mock/'curl'
        curl.write_text('#!/bin/bash\ncat "$FAKE_HEADERS"\n');curl.chmod(0o755)
        headers=tmp/'headers';out=tmp/'out';summary=tmp/'summary'
        env=dict(os.environ,PATH=str(mock)+os.pathsep+os.environ['PATH'],RUNNER_TEMP=str(tmp),FAKE_HEADERS=str(headers),GITHUB_OUTPUT=str(out),GITHUB_STEP_SUMMARY=str(summary),ZERO_HIT='false')
        def call(step):
            out.write_text('')
            subprocess.run(['bash','-euo','pipefail','-c',steps[step]['run']],cwd=root,env=env,check=True)
            return dict(line.split('=',1) for line in out.read_text().splitlines())
        def tag(name):
            headers.write_text('HTTP/1.1 200 OK\nETag: "'+name+'"\nContent-Length: 123\n')
        tag('a')
        (folder/'existing.txt').write_text('04006381333931\n')
        key=call('zero_key');assert key['eligible']=='yes'
        assert call('zero_reuse')=={'reuse':'no'}
        (archive/'archive-revision.txt').write_text('revision='+key['revision']+'\n')
        assert call('zero_save')=={'cacheable':'yes'}
        env['ZERO_HIT']='true'
        assert call('zero_reuse')=={'reuse':'yes'}
        # Same source but changed full-record keys is not a cache hit.
        (folder/'existing.txt').write_text('04006381333931\n04006381333948\n')
        changed=call('zero_key');assert changed['targets']!=key['targets']
        assert call('zero_reuse')=={'reuse':'no'}
        tag('b');assert call('zero_save')=={'cacheable':'no'}
        (archive/'archive-revision.txt').unlink();tag('a')
        assert call('zero_save')=={'cacheable':'no'}
        headers.write_text('HTTP/1.1 503 Unavailable\n')
        assert call('zero_key')=={'eligible':'no'}
    print('PASS: additional-food zero-result proof, unchanged key snapshot, changed keys/source, missing GET proof and failed HEAD')

def strict_steps_for_cache(root):
    path = root / '.github' / 'workflows' / 'verified-vegan-nonvegan-food-import.yml'
    return [s for job in yaml.safe_load(path.read_text())['jobs'].values() for s in job['steps']]

def test_usda_cache_recovery(root, steps):
    """Verify immutable cache recovery keys and actual restored-file validation."""
    ids = {s.get('id'): s for s in steps if s.get('id')}
    restore = ids['cache']
    assert restore['uses'] == 'actions/cache/restore@v5'
    assert restore['continue-on-error'] is True
    recovery, legacy = restore['with']['restore-keys'].splitlines()
    assert recovery == legacy + '-recovery-'
    assert restore['with']['key'] == recovery + '${{ github.run_id }}-${{ github.run_attempt }}'
    assert "steps.release.outputs.date" in legacy and 'hashFiles(' in legacy
    assert "steps.cache.outputs.cache-matched-key != ''" in ids['cache_validation']['if']
    assert "steps.cache.outcome == 'success'" in ids['cache_validation']['if']
    save = next(s for s in steps if s.get('uses') == 'actions/cache/save@v5')
    build = next(s for s in steps if s.get('name') == 'Screen official USDA release once per revision')
    assert save['if'] == build['if'] and 'reuse !=' in save['if']
    assert save['with']['key'] == '${{ steps.cache.outputs.cache-primary-key }}'
    assert save['with']['path'] == restore['with']['path']
    assert 'rm -f "$RUNNER_TEMP/vv-usda/candidates.csv"' in build['run']
    assert 'vv_prepare_usda.py validate' in build['run']
    assert steps.index(build) < steps.index(save) < steps.index(ids['select'])
    with tempfile.TemporaryDirectory() as tmp:
        temp = Path(tmp)
        directory = temp / 'vv-usda'; directory.mkdir()
        candidates = directory / 'candidates.csv'
        output = temp / 'out'
        env = dict(os.environ, RUNNER_TEMP=str(temp), GITHUB_OUTPUT=str(output))
        def validate(expect_warning=False):
            output.write_text('')
            # Keep the intentionally malformed fixture from annotating a healthy run.
            run = subprocess.run(['bash','-euo','pipefail','-c',ids['cache_validation']['run']],
                                 cwd=root, env=env, text=True, capture_output=True)
            assert run.returncode == 0, (run.stdout, run.stderr)
            warnings = [line for line in (run.stdout+'\n'+run.stderr).splitlines() if line.startswith('::warning::')]
            expected = ['::warning::Invalid USDA candidate cache; rebuilding from official source.'] if expect_warning else []
            assert warnings == expected, (run.stdout, run.stderr)
            return output.read_text()
        candidates.write_text('code,name,brand,category,ingredients,country,url,image,source_date\n04006381333931,Example food,Fixture,other,"water, salt",en:united-states,https://fdc.nal.usda.gov/food-details/1/nutrients,,2026-10-29\n')
        assert validate() == 'reuse=yes\n' and candidates.exists()
        candidates.write_text('invalid cache\n')
        assert validate(expect_warning=True) == 'reuse=no\n' and not candidates.exists()
    print('PASS: USDA cache recovery uses a new immutable key, prefers exact-revision recovered candidates, and rebuilds invalid files')

def legacy_main(root=ROOT):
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
        if filename == 'verified-vegan-auto-usda.yml':
            test_usda_cache_recovery(root, steps)
            download = next(s['run'] for s in steps if s.get('name') == 'Screen official USDA release once per revision')
            assert "--proto '=https' --proto-redir '=https'" in download
            assert '--connect-timeout 30' in download and '--speed-limit 32768 --speed-time 120' in download
            assert '--retry 3 --max-time 1800' in download
        writers = [s for s in steps if 'BEGIN;' in s.get('run', '') and 'LOCK TABLE' in s['run']]
        assert len(writers) == 1, f'{filename}: expected one guarded writer'
        writer = writers[0]
        source = writer['run']
        assert 'ON_ERROR_STOP=1' in source and 'set -euo pipefail' in source
        assert source.count('BEGIN;') == 1 and source.count('COMMIT;') == 1
        for sql in re.findall(r'(?mi)^DO\s+[^\n]+', source):
            m = re.fullmatch(r'DO\s+(\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$)\s+.+\s+\1;', sql)
            assert m, f'{filename}: invalid PL/pgSQL dollar delimiter: {sql}'
        assert '5368709120' in source and 'RAISE EXCEPTION' in source
        # Product-count targets are independent of the 5 GiB storage ceiling.
        # Every recurring catalogue writer must clamp writes at the authorized
        # 5M goal, including the combined OFF + identity-only batch.
        if filename != 'verified-vegan-auto-photos.yml':
            gate = next(s['run'] for s in steps if s.get('id') == 'gate')
            assert re.search(r'<\s*5000000\b', gate), f'{filename}: catalogue preflight cap missing'
            assert '3000000' not in gate and '3000000' not in source
            cap = 100000 if filename == 'verified-vegan-auto-bulk.yml' else 20000
            assert f'greatest(0,least({cap},5000000-count(*)))' in source
            if filename == 'verified-vegan-auto-bulk.yml':
                assert 'greatest(0,least(100000-(SELECT count(*) FROM inserted),5000000-(SELECT count(*) FROM known_codes)-(SELECT count(*) FROM inserted)))' in source
            # Boundary cases: full batch, partial batch at target, and no
            # write at or beyond target, including combined identity rows.
            for known, first, expected in [(0,0,cap),(4999999,0,1),(5000000,0,0),(5000001,0,0),(4999999,1,0)]:
                assert max(0,min(cap-first,5000000-known-first)) == expected, filename

        # Check persistent database capacity only after all private staging tables
        # have been dropped, but still inside the same guarded transaction.
        temp_tables = set(re.findall(r'CREATE TEMP TABLE ([a-z_]+)', source))
        drop = re.search(r'DROP TABLE ([a-z_,. ]+);', source)
        assert drop and set(t.strip().removeprefix('pg_temp.') for t in drop.group(1).split(',')) == temp_tables, f'{filename}: incomplete staging cleanup'
        assert source.index('BEGIN;') < drop.start() < source.rindex('pg_database_size(current_database())') < source.index('COMMIT;'), f'{filename}: capacity guard/cleanup order changed'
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
    photo_ids = {s.get('id'):s for s in photo_steps if s.get('id')}
    checkpoint = photo_ids['photo_checkpoint']
    assert checkpoint['with']['key'] == checkpoint['with']['restore-keys'] + '${{ github.run_id }}-${{ github.run_attempt }}'
    assert 'steps.photo_reuse.outputs.reuse !=' in next(s['if'] for s in photo_steps if s.get('uses') == './.github/actions/vv-off-export')
    assert 'steps.photo_reuse.outputs.reuse !=' in photo_ids['photo_save']['if']
    assert 'archive-revision.txt' in photo_ids['photo_save']['run']
    assert 'scripts/vv_photo_checkpoint.py' in checkpoint['with']['key']
    subprocess.run([sys.executable, str(root/'scripts'/'vv_test_photo_checkpoint.py')],cwd=root,check=True)
    # Verify identity photo imports remain isolated from vegan status and legacy attribution.
    photo_writer = next(s['run'] for s in photo_steps if 'BEGIN;' in s.get('run','') and 'LOCK TABLE' in s['run'])
    assert "INSERT INTO public.vv_catalog_identity_photo" in photo_writer
    assert "FROM updated_photos WHERE source IN ('OFF','USDA')" in photo_writer
    assert 'ON CONFLICT(code) DO NOTHING' in photo_writer and "t.product_type='food'" in photo_writer
    assert 't.name=s.name' in photo_writer and 't.brand=s.brand' in photo_writer and 't.source_url=s.url' in photo_writer
    assert 'FORCE_NOT_NULL(country)' in photo_writer
    assert 'new_identity_photos' in photo_writer
    assert 'count(*) FROM stage_photos)>100000' in photo_writer
    assert '$vv_photo_evidence$' in photo_writer and photo_writer.index('$vv_photo_evidence$')<photo_writer.index('WITH changed AS')
    subprocess.run(['node', str(root/'scripts'/'vv_test_identity_photos.cjs')],cwd=root,check=True)
    # Non-food preview tests run against its actual embedded parser without downloading.
    universal_path = root / '.github' / 'workflows' / 'verified-vegan-universal-catalog-preview.yml'
    universal = yaml.safe_load(universal_path.read_text())
    assert set(universal['on']) == {'workflow_dispatch','schedule','push'}
    assert universal['on']['push'] == {'branches':['main'],'paths':['.github/workflows/verified-vegan-universal-catalog-preview.yml']}
    assert universal['concurrency']['group'] == 'verified-vegan-bulk-catalog'
    assert universal['permissions'] == {'contents':'read'}
    universal_steps = [s for job in universal['jobs'].values() for s in job['steps']]
    count += syntax(universal_steps, universal_path.name)
    preview_source = next(s['run'] for s in universal_steps if 'prepare identity-only candidates' in s.get('name',''))
    preview_match = re.search(r"(?ms)^cat > .*? <<'PY'\n(.*?)^PY$",preview_source)
    assert preview_match, 'Non-food preview parser not found'
    source = preview_match.group(1)
    assert source.count('summary={}; conflicts=set(); all_rows={}') == 1
    fixtures = source.split('summary={}; conflicts=set(); all_rows={}')[0]
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp); keys=tmp/'existing.txt'; keys.write_text('')
        test=tmp/'test.py'; test.write_text(fixtures)
        subprocess.run([sys.executable,str(test),str(tmp),str(keys)],check=True)
    print('PASS: non-food source-specific front photo, direct/selected metadata, exact barcode and revision fixtures; no download or database writes')
    # The strict additional-food classifier uses the actual checked-out app's
    # original classifier; run all its --test fixtures, no source or DB access.
    strict_path = root / '.github' / 'workflows' / 'verified-vegan-nonvegan-food-import.yml'
    strict = yaml.safe_load(strict_path.read_text())
    strict_steps = [s for job in strict['jobs'].values() for s in job['steps']]
    # An existing identity may be upgraded only if it is explicitly food and matches name/brand.
    # In particular, a matching beauty, general-product or petfood identity must not become food.
    strict_writer = next(s['run'] for s in strict_steps if s.get('name','').startswith('Import up to 20000 foods'))
    strict_gate = next(s['run'] for s in strict_steps if s.get('id') == 'gate')
    assert "UNION ALL SELECT code FROM public.vv_catalog_identity WHERE product_type IS DISTINCT FROM 'food'" in strict_gate
    assert "i.product_type IS DISTINCT FROM 'food'" in strict_writer
    assert "lower(btrim(i.name)) IS DISTINCT FROM lower(btrim(s.name))" in strict_writer
    assert "lower(btrim(i.brand)) IS DISTINCT FROM lower(btrim(s.brand))" in strict_writer
    assert "NOT EXISTS (SELECT 1 FROM public.vv_catalog_identity i WHERE i.code=s.code" in strict_writer
    source = next(s['run'] for s in strict_steps if s.get('id') == 'screen')
    match = re.search(r"(?ms)^cat > .*? <<'NODE'\n(.*?)^NODE$", source)
    assert match, 'Missing strict screening fixture code'
    with tempfile.TemporaryDirectory() as tmp:
        script = Path(tmp) / 'screen.cjs'
        script.write_text(match.group(1))
        subprocess.run(['node', str(script), '--test'], cwd=root, check=True)
    test_strict_zero_cache(root, strict_steps)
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
for country in ('en:united-states','en:canada','en:australia','en:new-zealand'):
    assert valid_row(b|{'country':country})
for patch in ({'name':'Unknown'},{'brand':'Unbranded'},{'name':'Bad'+chr(127)+'name'},{'brand':'Bad'+chr(133)+'brand'},{'ingredients':'a'*3501},{'country':'en:france'},{'country':'en:world'},{'category':''},{'category':'   '},{'category':'x'*81}):
    assert not valid_row(b|patch)
print('PASS: USDA cached identity and bounded ingredient fixtures')
"""
        subprocess.run([sys.executable,'-c',cache_fixture],cwd=sandbox,check=True)
    print('PASS: recovered original importer, actual app classifier and source archive fixtures')
    # Exercise the universal non-food screen's own assertions without running
    # the source download loop or requiring database credentials.
    universal_path = root / '.github' / 'workflows' / 'verified-vegan-universal-catalog-preview.yml'
    universal = yaml.safe_load(universal_path.read_text())
    assert universal['on'] == {'workflow_dispatch': None, 'push': {'branches':['main'],'paths':['.github/workflows/verified-vegan-universal-catalog-preview.yml']}, 'schedule': [{'cron': '43 16 * * 0'}]}
    assert universal['permissions']['contents'] == 'read'
    assert universal['concurrency'] == {'group': 'verified-vegan-bulk-catalog', 'queue': 'max'}
    universal_steps = [s for job in universal['jobs'].values() for s in job['steps']]
    count += syntax(universal_steps, universal_path.name)
    universal_run = next(s['run'] for s in universal_steps if s.get('name') == 'Download official non-food exports and prepare identity-only candidates')
    match = re.search(r"(?ms)^cat > \"\$RUNNER_TEMP/vv-universal-preview\.py\" <<'PY'\n(.*?)^PY$", universal_run)
    assert match, 'Missing universal non-food screening code'
    code = match.group(1)
    compile(code, universal_path.name, 'exec')
    fixture, boundary, body = code.partition('summary={}; conflicts=set(); all_rows={}')
    assert boundary and 'def merge_screened(' in fixture and 'for pair in ' in fixture
    with tempfile.TemporaryDirectory() as tmp:
        existing = Path(tmp) / 'existing.txt'
        existing.write_text('')
        subprocess.run([sys.executable, '-c', fixture, tmp, str(existing)], cwd=root, check=True)
    print('PASS: universal non-food actual barcode, photo, duplicate and cross-source screening fixtures; no downloads')
    action = yaml.safe_load((root / '.github' / 'actions' / 'vv-off-export' / 'action.yml').read_text())
    assert action['runs']['using'] == 'composite'
    count += syntax(action['runs']['steps'], 'vv-off-export')
    print(f'PASS: {count} shell/embedded-code syntax checks; no source downloads, credentials or production writes')

def main(root=ROOT):
    """Validate the active measured pipeline; retired importers stay retired."""
    wfdir = root / '.github' / 'workflows'
    retired = set(SCHEDULES) | {'verified-vegan-import-watchdog.yml', 'verified-vegan-ingredient-classification.yml'}
    active_retired = [name for name in sorted(retired) if (wfdir / name).exists()]
    assert not active_retired, f'Retired unmeasured importer(s) unexpectedly restored: {active_retired}'

    def load(name):
        wf = yaml.safe_load((wfdir / name).read_text())
        return wf, wf.get('on', wf.get(True)), [s for job in wf['jobs'].values() for s in job['steps']]

    count = 0
    name = 'verified-vegan-hourly-measured-improvements.yml'
    wf, events, steps = load(name)
    assert events == {'workflow_dispatch': None, 'schedule': [{'cron': '17 * * * *'}],
                      'push': {'branches': ['main'], 'paths': [
                          '.github/workflows/verified-vegan-hourly-measured-improvements.yml',
                          'scripts/vv-catalog-screen-run.mjs',
                          'supabase/functions/vv-live-product-lookup-v1/catalog-screen.mjs',
                          'supabase/functions/vv-live-product-lookup-v1/screen-core.mjs']}}
    assert wf['permissions'] == {'contents': 'read'}
    assert wf['concurrency']['group'] == 'verified-vegan-bulk-catalog' and wf['concurrency']['cancel-in-progress'] is False
    count += syntax(steps, name)
    gate = next(i for i, step in enumerate(steps) if step.get('run') == 'node scripts/vv-catalog-screen-run.mjs --test')
    writer = next(i for i, step in enumerate(steps) if 'node scripts/vv-catalog-screen-run.mjs 2>&1' in step.get('run', ''))
    assert gate < writer
    assert 'VV_DATABASE_URL' not in steps[gate].get('env', {})
    report = steps[writer]['run']
    for marker in ('set -euo pipefail', 'No final database-write summary', 'MEASURED_RESULT', 'NO_NEW_CHANGES', 'primary_generic_resolved', 'totalIntakePromoted'):
        assert marker in report, marker
    runner = (root / 'scripts' / 'vv-catalog-screen-run.mjs').read_text()
    for marker in ("screen_status IN ('Vegan','Not Vegan')", "manual-audit-%", "screen_evidence_hash", "h.evidence_hash=r.hash", "pg_database_size(current_database())", "RETURNING 1", "SET LOCAL ROLE anon", "Total newly saved public source rows:"):
        assert marker in runner, marker
    subprocess.run(['node', str(root/'scripts'/'vv-catalog-screen-run.mjs'), '--test'], cwd=root, check=True)
    subprocess.run(['node', '--test', str(root/'scripts'/'vv-production-regressions.test.mjs')], cwd=root, check=True)
    print('PASS: active hourly measured classification, regression gate, evidence and persistence safeguards')

    name = 'verified-vegan-beauty-pet-sample.yml'
    wf, events, steps = load(name)
    assert events == {'workflow_dispatch': None}, 'Private sampling must not auto-launch'
    assert wf['permissions'] == {'contents': 'read'}
    count += syntax(steps, name)
    writer = next(step['run'] for step in steps if 'INSERT INTO' in step.get('run', ''))
    assert 'INSERT INTO vv_screen_private.external_source_samples' in writer
    assert 'INSERT INTO public.' not in writer and 'UPDATE public.' not in writer
    assert 'ON CONFLICT DO NOTHING' in writer and 'VERIFIED_NEW_PRIVATE_SAMPLES=' in writer
    print('PASS: private external-source sampling; no public publication')

    for name in ('verified-vegan-bulk.yml', 'verified-vegan-full-international-preview.yml', 'verified-vegan-universal-catalog-preview.yml'):
        wf, events, steps = load(name)
        assert wf['permissions'] == {'contents': 'read'}
        if name == 'verified-vegan-universal-catalog-preview.yml':
            assert events == {'workflow_dispatch': None, 'push': {'branches': ['main'], 'paths': ['.github/workflows/verified-vegan-universal-catalog-preview.yml']}, 'schedule': [{'cron': '43 16 * * 0'}]}
        else:
            assert events == {'workflow_dispatch': None}
        for step in steps:
            run = step.get('run', '')
            if 'psql ' in run:
                assert 'default_transaction_read_only=on' in step.get('env', {}).get('PGOPTIONS', ''), name
                assert not re.search(r'(?im)^\s*(?:INSERT INTO|UPDATE|DELETE FROM|TRUNCATE)\s+public\.', run), name
        count += syntax(steps, name)
    print(f'PASS: {count} shell/embedded-code syntax checks; retired schedules absent; previews remain read-only')
    print('No source downloads, credentials or database writes performed by this audit.')


if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT)


