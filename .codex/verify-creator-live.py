import concurrent.futures,hashlib,json,pathlib,re,sys,time,xml.etree.ElementTree as ET
import requests
ROOT='https://www.bondsgame.click'; OUT=pathlib.Path(__file__).parents[1]/'output'
def invariants():
 s=requests.get(ROOT+'/sitemap.xml',timeout=25);s.raise_for_status()
 robots=requests.get(ROOT+'/robots.txt',timeout=25);robots.raise_for_status()
 redirects=[]
 for url in ['http://bondsgame.click/','http://www.bondsgame.click/','https://bondsgame.click/']:
  r=requests.get(url,allow_redirects=False,timeout=20);redirects.append([url,r.status_code,r.headers.get('location')])
 exclusions=[]
 for path in ['/games?genre=RPG','/news?category=Hardware','/dashboard']:
  r=requests.get(ROOT+path,allow_redirects=False,timeout=25)
  exclusions.append([path,r.status_code,r.headers.get('location'),re.findall(r'<meta[^>]+name="robots"[^>]*>',r.text),r.headers.get('x-robots-tag')])
 return {'sitemapUrls':[n.text for n in ET.fromstring(s.content).findall('.//{*}loc')],'robotsSha256':hashlib.sha256(robots.content).hexdigest(),'redirects':redirects,'exclusions':exclusions}
if len(sys.argv)>1 and sys.argv[1]=='before':
 data=invariants();(OUT/'creator-invariants-before.json').write_text(json.dumps(data,indent=2));print('Baseline saved:',len(data['sitemapUrls']),'sitemap URLs');sys.exit()
before=json.loads((OUT/'creator-invariants-before.json').read_text())
urls=[u for u in before['sitemapUrls'] if '/creators/' in u]
def check(url):
 t=time.monotonic()
 try:
  r=requests.get(url,timeout=40);h1=re.findall(r'<h1\b[^>]*>(.*?)</h1>',r.text,re.S)
  row={'url':url,'status':r.status_code,'seconds':round(time.monotonic()-t,2),'h1':h1,'canonical':re.findall(r'<link[^>]+rel="canonical"[^>]*>',r.text),'robots':re.findall(r'<meta[^>]+name="robots"[^>]*>',r.text),'bytes':len(r.content),'runtimeError':'Application error: a server-side exception' in r.text}
  print(json.dumps(row),flush=True);return row
 except Exception as e:
  row={'url':url,'seconds':round(time.monotonic()-t,2),'error':type(e).__name__};print(json.dumps(row),flush=True);return row
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(check,urls))
warm=[check(urls[0]),check(ROOT+'/creators/bilal-ahmed')]
missing=requests.get(ROOT+'/creators/missing-creator-profile-verification',timeout=35)
after=invariants()
data={'profiles':results,'warm':warm,'invalidSlugStatus':missing.status_code,'invariantsUnchanged':before==after,'before':before,'after':after}
(OUT/'creator-live-verification.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
assert all(x.get('status')==200 and x.get('h1') and not x.get('runtimeError') for x in results+warm),'Profile verification failed'
assert missing.status_code==404,'Invalid profile must return 404'
assert before==after,'Protected invariants changed'
print('PASS: 12 profiles, warm reads, invalid slug and protected invariants',flush=True)
