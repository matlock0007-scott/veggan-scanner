#!/usr/bin/env python3
"""Test OFF archive provenance and derived checkpoint gates without network or database."""
import csv
from pathlib import Path
from tempfile import TemporaryDirectory
import vv_off_checkpoint as ck

def header(path, tag, status=200, length=98765):
    path.write_text(f'HTTP/2 {status}\nContent-Length: {length}\nETag: "{tag}"\n\n')
    return path

def main():
    with TemporaryDirectory() as tmp:
        p=Path(tmp)
        before=header(p/'before','a')
        fetched=header(p/'download','a')
        after=header(p/'after','a')
        proof=p/'archive-revision.txt'
        rev=ck.revision(before)
        assert rev and ck.archive_proof(before,fetched,after)==rev
        for file,tag,status,length in [(fetched,'b',200,98765),(after,'b',200,98765),(fetched,'a',206,98765),(fetched,'a',200,123)]:
            header(file,tag,status,length)
            assert not ck.archive_proof(before,fetched,after)
            header(file,'a')
        assert not ck.archive_proof(before,p/'missing',after)
        # Multiple HTTP blocks use the final successful response, not a redirect.
        fetched.write_text('HTTP/2 302\nETag: "b"\n\n'+before.read_text())
        assert ck.archive_proof(before,fetched,after)==rev
        out=p/'out';out.mkdir()
        for filename,fields in zip(ck.FILES,ck.HEADERS):
            with (out/filename).open('w',newline='',encoding='utf-8') as f:
                csv.writer(f).writerow(fields)
        assert not ck.cacheable(before,after,out,proof)
        for value in ('revision=', 'revision='+('0'*32), ''):
            proof.write_text(value)
            assert not ck.cacheable(before,after,out,proof)
        proof.write_text('revision='+rev+'\n')
        assert ck.cacheable(before,after,out,proof)
        fields=ck.HEADERS[1]
        record=dict(code='04006381333931',name='Example',brand='Fixture',product_type='food',label_language='en',source_url='https://world.openfoodfacts.org/product/4006381333931',source_date='',country='en:france')
        for patch in ({'name':'Item'},{'brand':'Unbranded'},{'name':'Bad\x00name'},{'brand':'Bad\x7fbrand'}):
            with (out/ck.FILES[1]).open('w',newline='',encoding='utf-8') as f:
                w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerow({**record,**patch})
            assert not ck.cacheable(before,after,out,proof)
        with (out/ck.FILES[1]).open('w',newline='',encoding='utf-8') as f:
            w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerow(record)
        assert ck.cacheable(before,after,out,proof)
        header(after,'changed')
        assert not ck.cacheable(before,after,out,proof)
    # Test the exact new full-batch boundary without any download or database.
    from unittest.mock import patch
    assert ck.BATCH==100_000
    with TemporaryDirectory() as tmp:
        known=Path(tmp)/'existing.csv'
        known.write_text('code\n')
        def codes(n):
            for i in range(1,n+1):
                body=str(i).zfill(13)
                yield body+str((-sum(int(v)*(3 if j%2==0 else 1) for j,v in enumerate(reversed(body))))%10)
        for count,expected in ((ck.BATCH-1,False),(ck.BATCH,True)):
            with patch.object(ck,'candidate_codes',return_value=codes(count)):
                assert ck.remaining(known,tmp)==expected
        known.write_text('code\n'+next(codes(1))+'\n')
        with patch.object(ck,'candidate_codes',return_value=codes(ck.BATCH)):
            assert not ck.remaining(known,tmp)
        with patch.object(ck,'candidate_codes',return_value=codes(ck.BATCH+1)):
            assert ck.remaining(known,tmp)
    print('PASS: actual GET/HEAD revision proof, redirects, missing or mismatched response, and safe derived checkpoint caching')

if __name__=='__main__':
    main()
