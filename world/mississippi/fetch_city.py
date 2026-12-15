"""Fetch a small window of public City GIS attributes. No addresses or notes."""
import json
import hashlib
import subprocess
from pathlib import Path

CACHE=Path(__file__).resolve().parents[2]/'references'
BASE='https://www.portlandmaps.com/od/rest/services/COP_OpenData_'
WINDOW='geometry=-122.67737,45.5467,-122.66396,45.55617&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects'
SERVICES={
  'trees':('Environment/MapServer/1415',200,'Date_Inventoried,SPECIES,MATURE_SIZE,FUNCTIONAL_TYPE,DIAMETER,Condition,Site_Type,Site_Size,Site_Width'),
  'buildings':('Property/MapServer/48',500,'AVG_HEIGHT,MAX_HEIGHT,MIN_HEIGHT,HEIGHT_SRC,ROOF_TYPE'),
}

def download(url):
    return json.loads(subprocess.check_output([
        'curl','-L','--fail','--silent','--show-error','--retry','2','--max-time','50',url
    ]))

def fetch(key):
    endpoint,limit,fields=SERVICES[key]
    url=BASE+endpoint+'/query?'+WINDOW
    count=download(url+'&returnCountOnly=true&f=json')['count']
    print(key,count,'in window',flush=True)
    rows={}
    for step in range(0,count,limit):
        page=download(url+'&outFields=OBJECTID,'+fields+'&outSR=4326&returnGeometry=true&orderByFields=OBJECTID&f=geojson&resultOffset='+str(step)+'&resultRecordCount='+str(limit))
        for item in page['features']:
            rows[item['properties']['OBJECTID']]=item
    if len(rows)!=count:
        raise ValueError((key,len(rows),count))
    result=json.dumps({'type':'FeatureCollection','features':list(rows.values())},separators=(',',':')).encode()
    CACHE.mkdir(exist_ok=True)
    (CACHE/('city-'+key+'.geojson')).write_bytes(result)
    print(key,hashlib.sha256(result).hexdigest(),flush=True)

if __name__=='__main__':
    for name in SERVICES:
        fetch(name)
