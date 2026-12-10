# BOOTIN のニュース見出し（12/8 本人「ニュースは大切」）。GitHub Actions で数時間おきに RSS を取りに行き news.json を作る。
# 見出しと元の記事へのリンクだけを置く（本文は取らない）。押すと元のサイトが開く。
import json, re, time, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
FEEDS = [
  ('主要', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/top-picks.xml'),
  ('国内', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/domestic.xml'),
  ('国際', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/world.xml'),
  ('経済', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/business.xml'),
  ('地域', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/local.xml'),
  ('スポーツ', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/sports.xml'),
  ('エンタメ', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/entertainment.xml'),
  ('IT・科学', 'Yahoo!ニュース', 'https://news.yahoo.co.jp/rss/topics/it.xml'),
]
def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (BOOTIN news)'})
    with urllib.request.urlopen(r, timeout=20) as f: return f.read()
def parse(xml):
    out = []
    root = ET.fromstring(xml)
    for it in root.iter('item'):
        t = (it.findtext('title') or '').strip(); l = (it.findtext('link') or '').strip(); d = it.findtext('pubDate') or ''
        try: ts = int(parsedate_to_datetime(d).timestamp())
        except Exception: ts = 0
        if t and l.startswith('http'): out.append({'t': re.sub(r'\s+', ' ', t), 'u': l, 'at': ts})
    return out
def main():
    cats = {}; ok = 0
    for cat, src, u in FEEDS:
        try: items = parse(get(u)); ok += 1
        except Exception as e: print('NG', u, e); continue
        L = cats.setdefault(cat, [])
        for x in items[:12]:
            if x['at'] and x['at'] < time.time() - 3*86400: continue  # 古い見出しは出さない（12/8 NHKのRSSは8月で止まっていた）
            if any(y['t'] == x['t'] for y in L): continue
            x['s'] = src; L.append(x)
    if not ok: raise SystemExit('どのニュースも取れませんでした')
    # 12/10 本人「どんどん見えるように」：前回の見出しも残して足していく（3日以内、分野ごとに最大40本）
    try: old = json.load(open('news.json')).get('cats', {})
    except Exception: old = {}
    for cat, OL in old.items():
        L = cats.setdefault(cat, [])
        for x in OL:
            if x.get('at') and x['at'] < time.time() - 3*86400: continue
            if any(y['u'] == x['u'] or y['t'] == x['t'] for y in L): continue
            L.append(x)
    for k in cats: cats[k] = sorted(cats[k], key=lambda x: -x['at'])[:40]
    # 主要は Yahoo と NHK を交互に
    if '主要' in cats:
        a = [x for x in cats['主要'] if x['s'] != 'NHK']; b = [x for x in cats['主要'] if x['s'] == 'NHK']; m = []
        while a or b:
            if a: m.append(a.pop(0))
            if b: m.append(b.pop(0))
        cats['主要'] = m[:40]
    json.dump({'at': int(time.time()), 'cats': cats}, open('news.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('ok', {k: len(v) for k, v in cats.items()})
if __name__ == '__main__': main()
