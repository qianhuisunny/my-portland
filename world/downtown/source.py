"""Join four OSM extracts by typed ID. Use metres relative to Downtown Portland."""
from pathlib import Path
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
REF = HERE.parents[1] / 'references'
LAT, LON = 45.507, -122.677
LATITUDES = ('45.492', '45.500', '45.508', '45.515', '45.5225')


def tags(item):
    return {t.get('k'): t.get('v') for t in item.findall('tag')}


def read():
    elements = {}
    for south, north in zip(LATITUDES, LATITUDES[1:]):
        part = ET.parse(REF / f'{south}.osm').getroot()
        bounds = part.find('bounds')
        assert tuple(float(bounds.get(k)) for k in ('minlon', 'minlat', 'maxlon', 'maxlat')) == (
            -122.690, float(south), -122.661, float(north)), 'Unexpected Downtown extract'
        for item in part:
            if item.tag == 'bounds':
                continue
            key = (item.tag, item.get('id'))
            if key not in elements or int(item.get('version')) > int(elements[key].get('version')):
                elements[key] = item
    root = ET.Element('osm')
    root.extend(elements.values())
    nodes = {n.get('id'): (round((float(n.get('lon')) - LON)*78180, 2),
                           round((LAT - float(n.get('lat')))*111140, 2)) for n in root.findall('node')}

    def points(w):
        return [nodes[n.get('ref')] for n in w.findall('nd')]
    return root, nodes, points
