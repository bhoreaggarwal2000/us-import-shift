"""Where does your stuff come from now?  US imports by product and country, and a check for simple rerouting.

Run:  py trade.py            uses raw/ if it is there, otherwise downloads (about 5 minutes; the free API allows few calls)
Writes trade_data.json

Source: UN Comtrade, public preview API (US imports and China's exports, value in US dollars)
Codes: smartphones 851712 to 2021 and 851713 from 2022; the rest are the same throughout.
"""
import json, os, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw')
C = {156:'China',704:'Vietnam',699:'India',484:'Mexico',458:'Malaysia',764:'Thailand',360:'Indonesia',116:'Cambodia',50:'Bangladesh',490:'Taiwan',410:'South Korea',392:'Japan',124:'Canada',276:'Germany',380:'Italy',608:'Philippines',144:'Sri Lanka',586:'Pakistan',344:'Hong Kong',792:'Turkey',702:'Singapore'}
PROD = {'phones':('Smartphones','851713'),'laptops':('Laptops','847130'),'shoes':('Shoes','64'),'consoles':('Game consoles','950450'),'headphones':('Headphones and earbuds','851830'),
        'toys':('Toys','9503'),'tvs':('TVs','852872'),'batteries':('Lithium batteries','850760'),'xmas':('Christmas decorations','950510')}
PARTS = {'phones':('851770','851779'),'laptops':('847330','847330'),'shoes':('6406','6406')}
YEARS = range(2017, 2026)
CMD = ['851712'] + [c for _, c in PROD.values()]
EXTRA = ['851770', '851779', '6406', '847330']

def code(p, y): return '851712' if p == 'phones' and int(str(y)[:4]) < 2022 else PROD[p][1]

def download():
    os.makedirs(RAW, exist_ok=True); part = '0,'+','.join(map(str, C))
    jobs = [(f'us_{y}', 'A', 842, y, CMD, 'M') for y in YEARS] + [(f'cn_{y}', 'A', 156, y, CMD+EXTRA, 'X') for y in YEARS]
    jobs += [(f'us_{y}{m:02d}', 'M', 842, f'{y}{m:02d}', CMD, 'M') for y in (2025, 2026) for m in range(1, 11)]
    for n, fr, rep, per, cmd, fl in jobs:
        f = os.path.join(RAW, n+'.json')
        if os.path.exists(f): continue
        u = f'https://comtradeapi.un.org/public/v1/preview/C/{fr}/HS?reporterCode={rep}&period={per}&cmdCode={",".join(cmd)}&flowCode={fl}&partnerCode={part}&motCode=0&customsCode=C00&partner2Code=0'
        for t in range(4):
            try:
                with urllib.request.urlopen(u, timeout=60) as r: d = json.loads(r.read())
                json.dump(d, open(f, 'w')); break
            except Exception as e: print(n, e); time.sleep(10*(t+1))
        time.sleep(5)

def load():
    R = {}
    for f in os.listdir(RAW):
        d = json.load(open(os.path.join(RAW, f)))['data']
        assert len(d) < 500, f + ' hit the 500-row preview limit'
        for r in d: R[f[:2], f[3:-5], r['cmdCode'], r['partnerCode']] = r['primaryValue'] or 0
    return R

def main():
    download(); R = load(); out = {}
    ytd = [m for m in range(1, 11) if all(('us', f'{y}{m:02d}', '64', 0) in R for y in (2025, 2026))]
    print('months in both years:', ytd); assert ytd == list(range(1, len(ytd)+1))
    for p, (label, _) in PROD.items():
        def val(per, k): return R.get(('us', str(per), code(p, per), k), 0)
        yr = {}
        for y in YEARS:
            w = val(y, 0); assert w > 0, (p, y); yr[y] = dict(total=w, share={C[k]: 100*val(y, k)/w for k in C})
        for y in (2025, 2026):
            w = sum(val(f'{y}{m:02d}', 0) for m in ytd); yr[f'{y}ytd'] = dict(total=w, share={C[k]: 100*sum(val(f'{y}{m:02d}', k) for m in ytd)/w for k in C})
        for v in yr.values(): v['hhi'] = sum(s*s for s in v['share'].values()); assert 90 < sum(v['share'].values()) < 100.5, (p, 'tracked countries must cover over 90% of imports')
        # Rerouting check, 2024 to 2025: how much of a country's extra sales to the US could be Chinese goods passing straight through?
        rr = {}
        for k in C:
            if k == 156: continue
            up = val(2025, k)-val(2024, k)
            cn = [R.get(('cn', str(y), code(p, y), k), 0) for y in (2024, 2025)]
            pt = [R.get(('cn', str(y), PARTS[p][1], k), 0) for y in (2024, 2025)] if p in PARTS else None
            if up > 0: rr[C[k]] = dict(gain=up, cn24=cn[0], cn25=cn[1], ceiling=max(0, min(1, (cn[1]-cn[0])/up)), parts24=pt and pt[0], parts25=pt and pt[1])
        out[p] = dict(label=label, years={str(k): v for k, v in yr.items()}, reroute=dict(sorted(rr.items(), key=lambda x: -x[1]['gain'])[:4]))
        y0, y1, yy = yr[2017], yr[2025], yr['2026ytd']; top = lambda v: ', '.join(f'{a} {b:.0f}%' for a, b in sorted(v['share'].items(), key=lambda x: -x[1])[:3])
        print(f"\n{label}: 2017 {top(y0)} | 2024 China {yr[2024]['share']['China']:.0f}% | 2025 {top(y1)} | 2026 ytd {top(yy)} (total {100*(yy['total']/yr['2025ytd']['total']-1):+.0f}%)")
        print(f"   supplier HHI {y0['hhi']:.0f} -> {y1['hhi']:.0f} -> {yy['hhi']:.0f}")
        for k, v in out[p]['reroute'].items(): print(f"   {k}: +${v['gain']/1e9:.2f}bn to US; China sent it ${v['cn24']/1e9:.2f} -> {v['cn25']/1e9:.2f}bn finished; ceiling {100*v['ceiling']:.0f}%" + (f"; parts {v['parts24']/1e9:.2f} -> {v['parts25']/1e9:.2f}bn" if v['parts24'] is not None else ''))
    json.dump(dict(ytd=len(ytd), products=out), open(os.path.join(HERE, 'trade_data.json'), 'w'))

if __name__ == '__main__': main()
