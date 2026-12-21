#!/usr/bin/env python3
"""Bounded read-only OFF photo checkpoint; the production SQL writer still revalidates targets."""
import csv
import hashlib
import json
import re
import sys
import textwrap
from pathlib import Path
from vv_off_checkpoint import revision

ROOT = Path(__file__).resolve().parents[1]
TARGET = ('source','code','country','name','brand','url')
FIELDS = TARGET + ('photo_url','photo_source','photo_license')
MAX_BYTES = 200 * 1024 * 1024
RESERVE = 200_000
BATCH = 100_000
LICENSE = 'CC BY-SA (Open Food Facts contributors)'
csv.field_size_limit(10_000_000)


def matcher():
    # Use the exact checked-out screening predicates rather than maintaining
    # a separate URL/barcode validator that could drift from the live rules.
    source = (ROOT / '.github/workflows/verified-vegan-auto-photos.yml').read_text()
    match = re.search(r"(?ms)^          cat > match\.py <<'PYTHON'\n(.*?)^          PYTHON$", source)
    if not match:
        raise ValueError('Photo matcher unavailable')
    ns = {'__name__': 'vv_photo_checkpoint_matcher'}
    exec(compile(textwrap.dedent(match.group(1)), 'match.py', 'exec'), ns)
    return ns


def digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def rows(path, fields):
    with Path(path).open(newline='',encoding='utf-8') as f:
        rd = csv.DictReader(f, strict=True)
        if tuple(rd.fieldnames or ()) != fields:
            raise ValueError('Unexpected photo checkpoint columns')
        for row in rd:
            if None in row or any(v is None for v in row.values()):
                raise ValueError('Malformed photo checkpoint row')
            yield row


def key(row):
    return tuple(row[k] for k in TARGET)


def validate(row, ns):
    source, code, country, name, brand, url = key(row)
    canonical = ns['canonical'](code)
    attribution = row['photo_source']
    if (source not in ('OFF','USDA','IDENTITY') or not canonical
        or not name.strip() or not brand.strip()
        or (not country and source != 'IDENTITY')
        or row['photo_license'] != LICENSE
        or not ns['photo_url'](code, row['photo_url'])
        or not re.fullmatch(r'https://world\.openfoodfacts\.org/product/[0-9]+', attribution)
        or not ns['source_matches'](attribution, code)):
        raise ValueError('Invalid checkpoint photo identity or provenance')
    if source in ('OFF','IDENTITY') and not ns['source_matches'](url, code):
        raise ValueError('Invalid target source')
    if source == 'IDENTITY' and (code != canonical or not re.fullmatch(
        r'https://world\.openfoodfacts\.org/product/[0-9]+', url)):
        raise ValueError('Invalid identity target key')


def valid_rows(path, ns):
    seen = set()
    for row in rows(path, FIELDS):
        validate(row, ns)
        identity = tuple(row[k] for k in TARGET[:3])
        if identity in seen:
            raise ValueError('Duplicate checkpoint target')
        seen.add(identity)
        yield row


def build(folder, before, after, proof, rules, ns=None):
    folder=Path(folder)
    before_revision=revision(before)
    if (not before_revision or before_revision != revision(after)
        or Path(proof).read_text().strip() != 'revision='+before_revision
        or not re.fullmatch(r'[a-f0-9]{64}', rules)):
        return False
    report=json.loads((folder/'output/summary.json').read_text())
    if report['source_rows'] < 100_000:
        return False
    ns=ns or matcher()
    dest=folder/'photo-checkpoint'
    dest.mkdir(exist_ok=True)
    candidate=dest/'candidates.csv'
    count=0
    with candidate.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=FIELDS); w.writeheader()
        for row in valid_rows(folder/'output/image-candidates.csv',ns):
            count+=1
            if count<=RESERVE:
                w.writerow(row)
    retained=min(count,RESERVE)
    if (count != sum(report['candidate_rows'].values()) or retained<BATCH
        or candidate.stat().st_size>MAX_BYTES):
        return False
    manifest={'revision':before_revision,'rules':rules,
              'sha256':digest(candidate),'rows':retained,'screened_candidates':count,
              'source_rows':report['source_rows'],'targets_sha256':digest(folder/'missing.csv')}
    (dest/'manifest.json').write_text(json.dumps(manifest,sort_keys=True)+'\n')
    return True


def select(folder, expected_revision, rules, ns=None, batch=BATCH):
    folder=Path(folder); dest=folder/'photo-checkpoint'
    candidate=dest/'candidates.csv'; bounded=folder/'bounded.csv'
    bounded.unlink(missing_ok=True)
    if not re.fullmatch(r'[a-f0-9]{32}', expected_revision) or not re.fullmatch(r'[a-f0-9]{64}', rules):
        return False
    manifest_path=dest/'manifest.json'
    if manifest_path.stat().st_size>4096 or candidate.stat().st_size>MAX_BYTES:
        return False
    manifest=json.loads(manifest_path.read_text())
    if (manifest['revision']!=expected_revision or manifest['rules']!=rules
        or manifest['sha256']!=digest(candidate) or not batch<=manifest['rows']<=RESERVE
        or manifest['source_rows']<100_000 or manifest['screened_candidates']<manifest['rows']):
        return False
    ns=ns or matcher()
    targets={key(row) for row in rows(folder/'missing.csv',TARGET)}
    chosen=[];count=0
    # Validate every cached row, not just the first batch, then intersect
    # with today's exact missing-target snapshot. No old rows can be written blindly.
    for row in valid_rows(candidate,ns):
        count+=1
        if len(chosen)<batch and key(row) in targets:
            chosen.append(row)
    if count!=manifest['rows'] or len(chosen)!=batch:
        return False
    with bounded.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=FIELDS);w.writeheader();w.writerows(chosen)
    return True


if __name__=='__main__':
    try:
        mode,*args=sys.argv[1:]
        if mode=='build':
            result=build(*args); print('cacheable='+('yes' if result else 'no'))
        elif mode=='select':
            result=select(*args);print('reuse='+('yes' if result else 'no'))
        else:
            raise SystemExit('Unknown photo checkpoint mode')
    except (OSError,ValueError,KeyError,TypeError,csv.Error) as e:
        print('Photo checkpoint not reusable: '+type(e).__name__,file=sys.stderr)
        print(('cacheable=' if mode=='build' else 'reuse=')+'no')
