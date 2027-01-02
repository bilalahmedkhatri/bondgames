import concurrent.futures,hashlib,json,pathlib,re,sys,urllib.parse,xml.etree.ElementTree as ET
from html.parser import HTMLParser
import requests
ROOT='https://www.bondsgame.click'; OUT=pathlib.Path(__file__).parents[1]/'output'
class Links(HTMLParser):
 def __init__(self):super().__init__();self.anchors=[];self.meta={};self.canonical=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a' and a.get('href'):self.anchors.append(a)
  if tag=='meta' and a.get('name'):self.meta[a['name']]=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
def fetch(path,origin=ROOT):
 r=requests.get(origin+path,timeout=40);r.raise_for_status();p=Links();p.feed(r.text);return r,p
def invariants():
 r,_=fetch('/sitemap.xml');urls=[n.text for n in ET.fromstring(r.content).findall('.//{*}loc')]
 robots,_=fetch('/robots.txt')
 redirects=[]
 for url in ['http://bondsgame.click/','http://www.bondsgame.click/','https://bondsgame.click/']:
  r=requests.get(url,allow_redirects=False,timeout=25);redirects.append([url,r.status_code,r.headers.get('location')])
 exclusions=[]
 for path in ['/news?page=2','/games?page=2','/games?genre=RPG','/news?category=Hardware','/dashboard']:
  r=requests.get(ROOT+path,allow_redirects=False,timeout=40);p=Links();p.feed(r.text)
  exclusions.append([path,r.status_code,r.headers.get('location'),p.meta.get('robots'),p.canonical,r.headers.get('x-robots-tag')])
 return {'sitemapUrls':urls,'robotsSha256':hashlib.sha256(robots.content).hexdigest(),'redirects':redirects,'exclusions':exclusions}
mode=sys.argv[1]
if mode=='before':
 data=invariants();(OUT/'internal-linking-before.json').write_text(json.dumps(data,indent=2));print('Protected baseline saved',flush=True);sys.exit()
before=json.loads((OUT/'internal-linking-before.json').read_text())
origin=sys.argv[2] if len(sys.argv)>2 else ROOT
summary={};discovery=set()
for hub in ['/news','/games']:
 r,p=fetch(hub,origin)
 expected={u for u in before['sitemapUrls'] if u.startswith(ROOT+hub+'/')}
 direct={urllib.parse.urljoin(ROOT,a['href']) for a in p.anchors if 'nofollow' not in a.get('rel','').split()}
 discovery.update(direct)
 missing=sorted(expected-direct);assert not missing,(hub,'Missing detail links',missing)
 assert p.meta.get('robots')=='index, follow',(hub,p.meta)
 next_link=next(a for a in p.anchors if a.get('aria-label')=='Next page')
 assert next_link['href']==hub+'?page=2'
 assert 'nofollow' in next_link.get('rel','')
 assert any(a['href']=='/deals' for a in p.anchors) and any(a['href']=='/community' for a in p.anchors)
 _,second=fetch(hub+'?page=2',origin)
 assert 'noindex' in second.meta.get('robots','')
 previous=next(a for a in second.anchors if a.get('aria-label')=='Previous page')
 assert previous['href']==hub
 assert any(a.get('aria-current')=='page' and a.get('aria-label')=='Page 2' for a in second.anchors)
 summary[hub]={'status':r.status_code,'linkedDetailPages':len(expected),'missing':missing,'nextPageHref':next_link['href'],'page2Noindex':second.meta['robots']}
 print(json.dumps({hub:summary[hub]}),flush=True)
if mode=='live':
 after=invariants();assert before==after,'Sitemap, robots, redirects or intentional exclusion metadata changed'
 summary['protectedInvariantsUnchanged']=True
 # Confirm main HTML discovery links are also available to a bot-style request.
 r=requests.get(ROOT+'/games',headers={'User-Agent':'Googlebot'},timeout=40);p=Links();p.feed(r.text)
 expected={u for u in before['sitemapUrls'] if u.startswith(ROOT+'/games/')}
 actual={urllib.parse.urljoin(ROOT,a['href']) for a in p.anchors if 'nofollow' not in a.get('rel','').split()}
 assert r.status_code==200 and expected<=actual
 summary['botStyleGamesLinked']=len(expected)
 _,creators=fetch('/creators')
 discovery.update(urllib.parse.urljoin(ROOT,a['href']) for a in creators.anchors if 'nofollow' not in a.get('rel','').split())
 audit=pathlib.Path(r'C:\Users\Bilal\.codex\visualizations\2026\12\29\01a2c38d-4799-77d3-8650-f1ce95ffd3c6\indexing-gsc-current.json')
 if audit.exists():
  previous=json.loads(audit.read_text(encoding='utf-8'))
  targets={row['url'] for row in previous if row.get('inspectionResult',{}).get('indexStatusResult',{}).get('coverageState')=='URL is unknown to Google'}
  assert targets<=discovery,('Earlier unindexed target without internal link',sorted(targets-discovery))
  summary['previousAuditTargetsWithInternalLinks']=len(targets)
 (OUT/'internal-linking-live-verification.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
print('PASS: HTML detail discovery, real pagination links, page-2 noindex and footer links'+(' and protected invariants' if mode=='live' else ''),flush=True)
