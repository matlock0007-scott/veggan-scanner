#!/usr/bin/env python3
"""Generate the Node importer label screen from the actual app's pure classifier."""
from pathlib import Path
import subprocess,sys
def unique_span(s,start,end):
    if s.count(start)!=1 or s.count(end)!=1:raise SystemExit('Classifier layout changed; update reviewed extractor')
    a=s.index(start);b=s.index(end,a)
    return s[a:b]
def build(app,output):
    s=Path(app).read_text(encoding='utf-8')
    core=[
        "const clean=s=>String(s??'').replace(/\\s+/g,' ').trim();\n",
        unique_span(s,'const animalRules=','function vvPublicAdvisory('),
        unique_span(s,'function vvDrugIngredientSections(','// Exact-package ingredient correction:'),
        unique_span(s,'const vvLabelMissing=','function vvAltAnimalIdentity('),
        "function vvAltAnalysisBlocked(tags){return (Array.isArray(tags)?tags:[]).some(t=>/^(?:en:)?(?:non-vegan|maybe-vegan|vegan-status-unknown)$/.test(String(t)));}\n",
        "module.exports={vvLabelScreen,vvAltAnalysisBlocked,classify,parseIngredients,quality,vvOriginWarning};\n"
    ]
    out=Path(output);out.write_text('\n'.join(core),encoding='utf-8')
    subprocess.run(['node','--check',str(out)],check=True)
    subprocess.run(['node','-e',"""const assert=require('node:assert/strict'), {classify,vvLabelScreen}=require(process.argv[1]);
assert.equal(classify('water, sugar, carmine').status,'Not Vegan');
assert.equal(classify('water, salt. May contain milk').status,'Vegan');
assert.equal(vvLabelScreen('water, salt, carmine','en'),'');
assert.equal(vvLabelScreen('water, glycerin','en'),'');
assert.equal(vvLabelScreen('water, salt','en'),'water, salt');
assert.equal(vvLabelScreen('water, salt. Contains: milk','en'),'');
console.log('PASS: importer uses app classifier and label-screen rules');""",str(out.resolve())],check=True)
if __name__=='__main__':build(*sys.argv[1:])
