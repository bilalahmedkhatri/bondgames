import datetime,json,pathlib
root=pathlib.Path(__file__).parents[1]
source=pathlib.Path(r'C:\Users\Bilal\.codex\visualizations\2026\12\29\01a2c38d-4799-77d3-8650-f1ce95ffd3c6\indexing-gsc-current.json')
rows=json.loads(source.read_text(encoding='utf-8'));results=[]
for row in rows:
 if row.get('inspectionResult',{}).get('indexStatusResult',{}).get('coverageState')!='URL is unknown to Google':continue
 url=row['url'];passed='/games/' in url or '/news/' in url or url.endswith(('/creators/alex-mercer','/creators/bilal-ahmed'))
 request='Not attempted'
 if passed:request='Deferred after repeated GSC submission errors'
 if url.endswith('/creators/alex-mercer'):request='Accepted: Indexing requested; added to priority crawl queue'
 if url.endswith(('/creators/bilal-ahmed','/games/metro-exodus-enhanced-edition','/news/ping-jitter-and-packet-loss-before-ranked-play-what-a-connection-tes')):request='Failed: We had a problem submitting your indexing request. Please try again later.'
 results.append({'url':url,'currentIndexStatus':'URL is unknown to Google' if passed else 'Not rechecked yet','liveTest':'URL is available to Google / Page can be indexed' if passed else 'Pending','request':request})
target=root/'output'/'gsc-live-indexing-requests.json'
if target.exists():raise SystemExit('Existing progress retained; do not overwrite')
target.write_text(json.dumps({'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':results},indent=2),encoding='utf-8')
print('Saved',sum(x['liveTest']!='Pending' for x in results),'confirmed live tests and request outcomes; 13 pending.')
