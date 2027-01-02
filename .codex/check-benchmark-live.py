import concurrent.futures,json,re,time
import requests
def check(slug):
    start=time.monotonic()
    response=requests.get('https://www.bondsgame.click/creators/'+slug,timeout=35)
    headings=re.findall(r'<h1[^>]*>(.*?)</h1>',response.text)
    assert response.status_code==200 and headings
    return {'slug':slug,'status':response.status_code,'h1':headings,'seconds':round(time.monotonic()-start,2)}
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    print(json.dumps(list(pool.map(check,['bilal-ahmed','alex-mercer']))))
