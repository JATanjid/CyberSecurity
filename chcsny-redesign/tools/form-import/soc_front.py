"""Patient name, date of birth and visit date open the Start of Care note (asked once, printed on every page)."""
import json
p = '/home/user/CyberSecurity/chcs-portal/app/forms/soc-note.json'
s = json.load(open(p))
want = [s['meta'].get('patient'), s['meta'].get('dob'), s['meta'].get('date')]
front = {}
for st in s['steps']:
    for g in st['items']:
        keep = []
        for it in g.get('items', []):
            if it.get('f') in want and it['f'] not in front:
                front[it['f']] = it
            else:
                keep.append(it)
        g['items'] = keep
    st['items'] = [g for g in st['items'] if g.get('items') or g.get('t') == 'pageview']
first = [front[f] for f in want if f in front]
for it in first:
    it['w'] = 'full' if it['f'] == s['meta'].get('patient') else 'half'
s['steps'][0]['items'].insert(0, dict(t='group', l='Patient', items=first))
s['steps'] = [st for st in s['steps'] if st['items']]
json.dump(s, open(p, 'w'), separators=(',', ':'))
print('front:', [it['l'] for it in first], 'steps', len(s['steps']))
