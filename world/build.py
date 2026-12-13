import xml.etree.ElementTree as ET,json,re
root=ET.parse('map.osm').getroot()
def tags(w):return {t.get('k'):t.get('v') for t in w.findall('tag')}
nodes={n.get('id'):[round((float(n.get('lon'))+122.807)*78180,2),round((45.486-float(n.get('lat')))*111140,2)] for n in root.findall('node')}
def points(w):return [nodes[n.get('ref')] for n in w.findall('nd')]
data=[]
for n in root.findall('node'):
 if tags(n).get('natural')=='tree':data.append(['tree',0,[nodes[n.get('id')]]])
for w in root.findall('way'):
 t=tags(w); p=points(w); g=t.get
 if len(p)<2:continue
 if p[0]==p[-1] and len(p)>3:
  if g('building') and g('building') not in ('no','roof','carport'):
   h=g('height','').split(' ')[0]; levels=g('building:levels','')
   area=abs(sum(x*b-z*a for (x,z),(a,b) in zip(p,p[1:])))/2
   v=float(h) if re.fullmatch(r'[0-9]+(?:\.[0-9]+)?',h) else 3.4*int(levels) if levels.isdigit() else 5 if area<220 else 7 if area<1800 else 10
   data.append(['block',max(3,min(v,70)),p])
  elif g('amenity')=='parking' and g('parking') not in ('underground','multi-storey'):data.append(['lot',0,p])
  elif g('leisure') in ('park','pitch','garden') or g('landuse') in ('grass','forest','meadow') or g('natural') in ('wood','grassland','scrub'):data.append(['green',0,p])
  elif g('natural')=='water':data.append(['water',0,p])
 if g('railway') in ('rail','light_rail'):data.append(['rail',3,p])
 r=g('highway')
 if r and not g('area') and r not in ('construction','proposed','platform'):
  v={'motorway':12,'trunk':12,'primary':15,'secondary':12,'tertiary':10,'residential':8,'unclassified':7,'service':5,'living_street':6}.get(r,6 if r.endswith('_link') else 2)
  if v>6 and g('oneway')=='yes':v*=.65
  if g('lanes','').isdigit() and v>4:v=max(4,int(g('lanes'))*3.25+1)
  data.append(['road' if v>3 else 'path',v,p])
json.dump(data,open('world/map.json','w'),separators=(',',':'))
roads={}
for w in root.findall('way'):
 t=tags(w)
 if t.get('highway') and t.get('name','').startswith('Southwest '):
  name=t['name'][10:].replace('Street','St').replace('Boulevard','Blvd').replace('Avenue','Ave').replace('Road','Rd')
  if name in ['Canyon Rd','Watson Ave','Hall Blvd','Farmington Rd','Broadway St','1st St','2nd St','5th St','117th Ave','Cedar Hills Blvd','Rose Biggi Ave','Lombard Ave','Millikan Way','Angel Ave','3rd St']:
   p=points(w)
   roads.setdefault(name,[]).extend(zip(p,p[1:]))
json.dump(roads,open('world/roads.json','w'))
