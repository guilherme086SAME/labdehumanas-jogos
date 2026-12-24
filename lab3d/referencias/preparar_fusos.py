"""Dados de Que horas são lá?: estados do Brasil, China, Índia, Portugal, Samoa, Samoa Americana e a linha da data.

Uso: python preparar_fusos.py <uf.json do IBGE> <ne_10m_geographic_lines.geojson> <saida.json>
Fontes: IBGE, malha municipal por UF, API de malhas v3, qualidade mínima; Natural Earth 1:50m e 1:10m (domínio público).
Pares lon,lat em centésimos de grau.
"""
import json, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__))
UF = {11:'RO',12:'AC',13:'AM',14:'RR',15:'PA',16:'AP',17:'TO',21:'MA',22:'PI',23:'CE',24:'RN',25:'PB',26:'PE',27:'AL',28:'SE',29:'BA',31:'MG',32:'ES',33:'RJ',35:'SP',41:'PR',42:'SC',43:'RS',50:'MS',51:'MT',52:'GO',53:'DF'}
ler = lambda p: json.load(open(p, encoding='utf8'))
def aneis(g):
    polis = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    return [p[0] for p in polis]
def achatar(a, passo=0.0):
    sai, ult = [], None
    for x, y in a:
        if ult and abs(x - ult[0]) + abs(y - ult[1]) < passo: continue
        ult = (x, y); sai += [round(x * 100), round(y * 100)]
    return sai
def main(uf, linhas, saida):
    d = {'fonte': 'IBGE (malha das UFs) e Natural Earth (domínio público), por lab3d/referencias/preparar_fusos.py', 'unidade': 'centésimos de grau, pares lon,lat', 'uf': {}, 'pais': {}}
    for f in ler(uf)['features']:
        d['uf'][UF[int(f['properties']['codarea'])]] = [achatar(a) for a in aneis(f['geometry']) if len(a) > 3]
    paises = {'China': ('China', 40, .25), 'India': ('India', 60, .2), 'Portugal': ('Portugal', 20, .05), 'Samoa': ('Samoa', 3, 0), 'American Samoa': ('Tutuila', 3, 0)}
    for f in ler(os.path.join(AQUI, 'natural-earth', 'ne_50m_admin_0_countries.geojson'))['features']:
        n = f['properties'].get('ADMIN') or f['properties'].get('admin')
        if n in paises:
            k, minimo, passo = paises[n]
            d['pais'][k] = [achatar(a, passo) for a in aneis(f['geometry']) if len(a) > minimo]
    for f in ler(linhas)['features']:
        if f['properties']['name'] == 'International Date Line':
            g = f['geometry']['coordinates']
            d['data'] = [achatar(a) for a in g]
    with open(saida, 'w', encoding='utf8') as h: json.dump(d, h, ensure_ascii=False, separators=(',', ':'))
    print({k: [len(a) // 2 for a in v] for k, v in d['pais'].items()}, sum(len(a) for v in d['uf'].values() for a in v) // 2, os.path.getsize(saida))
    for a in d['data']: print([(a[i] / 100, a[i + 1] / 100) for i in range(0, len(a), 2)])
main(*sys.argv[1:])
