"""Cache only public reference data. Run explicitly, not during the site build."""
from pathlib import Path
import json
import subprocess

CACHE = Path(__file__).resolve().parent / 'references'
CACHE.mkdir(exist_ok=True)


def fetch(url, name):
    dest = CACHE / name
    if not dest.exists():
        tmp = dest.with_suffix('.partial')
        subprocess.run(['curl', '-LfSs', '--retry', '2', '--max-time', '100',
                        '-o', str(tmp), url], check=True)
        tmp.replace(dest)
    return dest


def city(service, layer, fields, name):
    endpoint = 'https://www.portlandmaps.com/od/rest/services/COP_OpenData_'
    for i in range(50):
        path = fetch(f'{endpoint}{service}/MapServer/{layer}/query?where=1%3D1'
                     '&geometry=-122.6571,45.4608,-122.6489,45.4702&geometryType=esriGeometryEnvelope'
                     f'&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields={fields}&outSR=4326'
                     f'&orderByFields=OBJECTID&resultOffset={200*i}&resultRecordCount=200&f=geojson',
                     f'{name}{i}.json')
        data = json.loads(path.read_text())
        print(name, i, len(data['features']))
        if not data.get('exceededTransferLimit'):
            return
    raise ValueError('Incomplete GIS response')


fetch('https://api.openstreetmap.org/api/0.6/map?bbox=-122.661,45.457,-122.646,45.473', 'map.osm')
for x in (2609, 2610):
    for y in (5863, 5864):
        fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{x}/{y}.png', f'{x}-{y}.png')
city('Environment', 1415, 'OBJECTID,FUNCTIONAL_TYPE,DIAMETER', 'trees')
city('Transportation', 74, 'OBJECTID', 'curbs')
