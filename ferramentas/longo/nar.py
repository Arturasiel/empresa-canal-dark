import re, json
s = open('ROTEIRO.md', encoding='utf-8').read().split('## GANCHO')[1].split('Pergunta fixada')[0]
out = []
for l in s.splitlines():
    l = l.strip()
    if not l: continue
    m = re.match(r'## DIA (\d+)', l)
    if m: out.append('Dia %s.' % m.group(1)); continue
    if l.startswith('##'): continue
    out.append(l)
txt = '\n'.join(out)
cuts = ['Dia 8.', 'Dia 15.', 'Dia 24.']
parts, rest = [], txt
for c in cuts:
    a, b = rest.split('\n' + c + '\n', 1); parts.append(a); rest = c + '\n' + b
parts.append(rest)
json.dump(parts, open('partes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print([len(p) for p in parts], sum(map(len, parts)), len(txt.split()))
