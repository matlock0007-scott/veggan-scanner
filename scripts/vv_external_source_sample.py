import csv,json,os,re,sys,urllib.request
from pathlib import Path
sources=[('open_beauty_facts','https://world.openbeautyfacts.org'),('open_pet_food_facts','https://world.openpetfoodfacts.org')]
out=Path(sys.argv[1]); page=int(sys.argv[2]); count=0
with out.open('w',newline='',encoding='utf-8') as f:
 writer=csv.writer(f);writer.writerow(['source','barcode','product_name','brand','ingredients','source_url'])
 for label,base in sources:
  url=f'{base}/api/v2/search?fields=code,product_name,brands,ingredients_text&page_size=100&page={page}'
  req=urllib.request.Request(url,headers={'User-Agent':'VerifiedVegan/1.0 (catalog sampling; verifiedvegan.app)','Accept':'application/json'})
  with urllib.request.urlopen(req,timeout=90) as response:
   data=json.load(response)
  found=0
  for p in data.get('products',[]):
   code=str(p.get('code') or '')
   if not re.fullmatch(r'[0-9]{8,14}',code):continue
   name=str(p.get('product_name') or '').strip()[:500]
   ingredients=str(p.get('ingredients_text') or '').strip()[:15000]
   if not name or not ingredients:continue
   writer.writerow([label,code,name,str(p.get('brands') or '')[:500],ingredients,f'{base}/product/{code}'])
   found+=1
  print(f'{label}: {found} sample products with ingredient text')
  count+=found
if count==0:raise SystemExit('No usable sample products returned from either source')
print('TOTAL_CANDIDATES',count)
