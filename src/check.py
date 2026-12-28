#!/usr/bin/env python3
"""BOOTIN 点検役（直すたびの自動点検）

build.py の最後で自動で動きます（止めたいときは BOOTIN_NOCHECK=1）。単独でも動かせます:
  python3 check.py            … 点検して一覧を出す（pwa/index.html があれば画面も動かして調べる）
  python3 check.py --ok       … 今の状態を「基準」として覚える（項目を意図して消したとき・呼び名を決めたとき）
  python3 check.py --all      … 6つのデザイン×4つのモードの全部の画面を調べる（週1回用、写真なし）
  python3 check.py --shots フォルダ … 週1回の見た目点検：主な画面を写し、組み合わせごとに一覧画像を作る

調べること（本人の統一ルール。メモ bootin-ui-unify と MEMORY.md に合わせる）
  A 行き先   : ボタンの行き先（data-go / go()）・機能の木のつなぎ先（IMPL）が本当にあるか
  B 動き     : ボタン（data-act）・入力欄（data-form）に動きがついているか
  C 消えた物 : 前回あった機能・設定の項目・ボタンの動き・使い方の説明が消えていないか
  D 呼び方   : 古い呼び方（トップ、入口、MENU、子育て など）が画面に残っていないか
  E 共通部品 : 削除は askDel、検索は searchBox（虫眼鏡は欄の外）、時刻は timeSel、confirm/alert を使わない
  F 色       : シアター以外の5つのデザインで、帯やお知らせに原色が出ていないか（モードの色になじむか）
  G 表示     : 画面の横はみ出し・undefined などの変な文字・動かしたときのエラー
見つかった物は「点検の結果.md」にも書きます。本人と相談して「これでよい」と決めた物は check_base.json の ignore に足すと、次からは出ません。
"""
import json, os, re, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.getcwd() if os.path.exists('core.js') else HERE
BASE = os.path.join(SRC, 'check_base.json')

# ---- D 古い呼び方（本人が決めた呼び方）。新しく決まったらここに足す ----
OLD_WORDS = [
    # (見つける言葉, 正しい呼び方, 例外にする前後の文字)
    (r'追加登録を若干名|1月15日以降に紹介|旦那様・奥様を最優先', 'ご家族・お友達の紹介登録は4月1日から（12/23 本人）', []),
    (r'第2次試験公開|試験公開希望|1月15日から', '1月15日の節目はやめ、「体験希望」の返信で若干名を順に（12/23 本人）', []),
    (r'暫定公開|3月下旬一般公開', '体験版は3月15日まで、公開は4月1日（12/19 本人）', []),
    (r'(?<!デスク)(?<!ス)トップ(?!ス)', '「ホーム」（12/6 本人。設定の「ホーム（トップ）に出すもの」だけ例外）', ['ホーム（トップ）', 'ホーム(トップ)']),
    (r'入口', '9つは「カテゴリー」（12/6 本人）', []),
    (r'いつもの画面', '「ホーム」', []),
    (r'MENU', '「メニュー」', []),
    (r'子育て', '「子ども」（12/4 本人、子育てと学生の子は1つに）', []),
    (r'[9９]マス', '「ホームのボタン」など（9マスはやめた）', []),
    (r'通常モード', 'ユーザーモードの「ノーマル」（12/6 本人）', []),
    (r'学生モード', 'ユーザーモードの「ジュニア」（12/6 本人）', []),
    (r'高齢者モード', 'ユーザーモードの「シルバー」（12/6 本人）', []),
    (r'使う人のモード', '「ユーザーモード」（12/23 本人）', []),
    (r'配置モード', '「ユーザーモード」（12/23 本人）', []),
    (r'デザインのモード', '「デザインモード」（12/23 本人）', []),
    (r'モードスタイル', '「デザインモード」（12/23 本人）', []),
    (r'スタイルモード', '「デザインモード」（12/23 本人）', []),
]
# 検索の形にしなくてよい入力欄（質問・行き先・場所など、アプリ内の検索ではないもの）
SEARCH_OK_IDS = {'kq', 'fda', 'pl-newg', 'mxq', 'sta'}
SEARCH_OK_CLASS = {'navi-f'}

def strip_comments(s):
    s = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), s, flags=re.S)
    s = re.sub(r'(?<![:\'"\w\\])//[^\n]*', '', s)
    return s

def jsfiles():
    return sorted(f for f in glob.glob(os.path.join(SRC, '*.js')) if not os.path.basename(f).startswith('check'))

def load_base():
    try:
        return json.load(open(BASE, encoding='utf8'))
    except Exception:
        return {'ignore': []}

def main():
    args = sys.argv[1:]
    accept = '--ok' in args
    base = load_base()
    ignore = base.get('ignore', [])
    found = {k: [] for k in 'ABCDEFG'}
    def add(k, msg):
        if any(x in msg for x in ignore): return
        if msg not in found[k]: found[k].append(msg)

    code = {os.path.basename(f): strip_comments(open(f, encoding='utf8').read()) for f in jsfiles()}
    bp = open(os.path.join(SRC, 'build.py'), encoding='utf8').read()
    order = re.findall(r"open\('([\w.]+\.js)'\)", bp)
    allc = '\n'.join(code[f] for f in order if f in code)  # 組み立てと同じ順（後に書いた物が効く）
    def where(pat):
        for fn, c in code.items():
            for i, line in enumerate(c.split('\n'), 1):
                for m in re.finditer(pat, line):
                    yield fn, i, line, m

    # ---- 組み立ての抜け（build.py に入っていない .js） ----
    used = set(order)
    for fn in code:
        if fn not in used: add('A', f'{fn} が build.py で組み立てに入っていません（画面に出ません）')
    for fn in used:
        if not os.path.exists(os.path.join(SRC, fn)): add('A', f'build.py が {fn} を読もうとしていますが、ファイルがありません')

    # ---- A 行き先 ----
    cases = set(re.findall(r"case '([a-z0-9]+)':", code.get('app.js', '')))
    for fn, i, line, m in where(r'data-go(?:-r)?="([a-z0-9]+)[/"$]'):
        if m.group(1) not in cases: add('A', f'{fn}:{i} ボタンの行き先「{m.group(1)}」という画面がありません（押すとホームに戻ってしまいます）')
    for fn, i, line, m in where(r"\bgo\('([a-z0-9]+)[/']"):
        if m.group(1) not in cases: add('A', f'{fn}:{i} go(\'{m.group(1)}\') の行き先の画面がありません')
    implm = re.search(r'const IMPL=\{(.*?)\n\};', code.get('core.js', ''), re.S)
    if implm:
        for k, v in re.findall(r"'([^']+)':'([^']+)'", implm.group(1)):
            r = v.split('/')[0]
            R = {'cal', 'people', 'places', 'shops', 'memo', 'tools', 'search', 'settings', 'data', 'weather', 'otayori', 'meds'}
            if r not in cases and r not in R: add('A', f'機能「{k}」のつなぎ先「{v}」の画面がありません')

    # ---- E 共通部品 ----
    for fn, i, line, m in where(r'(?<![\w.])(confirm|alert|prompt)\('):
        add('E', f'{fn}:{i} スマホの小さい確認窓（{m.group(1)}）を使っています → 削除は askDel、お知らせは toast にそろえる')
    for fn, i, line, m in where(r'type="?time"?'):
        add('E', f'{fn}:{i} 時刻の入力が timeSel（時・分を別々に選ぶ形）になっていません')
    for fn, i, line, m in where(r'<input[^>]*type="search"[^>]*>'):
        tag = m.group(0)
        if fn == 'core.js' and 'function searchBox' in line: continue
        idm = re.search(r'id="([\w-]+)"', tag)
        if idm and idm.group(1) in SEARCH_OK_IDS: continue
        if any(c in line[:m.start()][-80:] for c in SEARCH_OK_CLASS): continue
        ph = re.search(r'placeholder="([^"]*)"', tag)
        extra = '（虫眼鏡が欄の中に入っています）' if ph and '🔍' in ph.group(1) else ''
        add('E', f'{fn}:{i} 検索欄が共通の searchBox になっていません{extra}「{ph.group(1) if ph else ""}」')
    # 削除ボタンの動きに askDel / sure が入っているか
    for fn, i, line, m in where(r'data-act="(\w+)"[^>]*>[^<]{0,12}削除'):
        a = m.group(1)
        if a in ('delyes', 'kevback'): continue  # kevback は消した行事を元に戻すボタン（消さない）
        dms = list(re.finditer(r'(?:^|[\s,{])' + a + r'\s*:\s*(?:async\s*)?\(?[^)]*\)?\s*=>(.{0,900})', allc, re.S))
        dm = dms[-1] if dms else None
        body = re.split(r'\n  [\w$]+\s*:', dm.group(1))[0] if dm else ''
        if dm and not re.search(r'askDel|sure\(|delyes', body):
            add('E', f'{fn}:{i} 削除ボタン（{a}）が確認画面（askDel）を出さずに消している可能性があります')

    # 同じ名前の動きが2か所にある（後に書いた方だけが効き、片方を直しても効かない事故のもと）
    defs = {}
    for fn in order:
        mode = ''  # ACTS の中だけを数える（FORMS に同じ名前があるのは正しい作り）
        for i, line in enumerate(code.get(fn, '').split('\n'), 1):
            if re.search(r'(const\s+|Object\.assign\()ACTS\b', line): mode = 'A'
            elif re.search(r'(const\s+|Object\.assign\()FORMS\b|const\s+[A-Z_]+\s*=\s*\{', line): mode = 'F'
            if mode != 'A': continue
            for m in re.finditer(r'^\s{1,4}([a-zA-Z_]\w*)\s*:\s*(?:async\s*)?(?:\([^)]*\)|[a-z]\w*)\s*=>', line):
                defs.setdefault(m.group(1), []).append(f'{fn}:{i}')
    for k, v in defs.items():
        if len(v) > 1: add('B', f'ボタンの動き「{k}」が {len(v)} か所に書かれています（{"・".join(v)}）。最後の {v[-1]} だけが効きます')

    # ---- D 古い呼び方（画面の文字の中だけ。説明書きのコメントは見ない） ----
    seen_ctx = set()
    def chk_words(text, label):
        for pat, right, oks in OLD_WORDS:
            for m in re.finditer(pat, text):
                ctx = re.sub(r'\s+', ' ', text[max(0, m.start() - 12): m.end() + 12])
                if any(o in ctx for o in oks): continue
                if ctx.strip() in seen_ctx: continue
                seen_ctx.add(ctx.strip())
                if pat == 'MENU' and re.search(r"en:\s*$", text[max(0, m.start() - 6):m.start()]): continue  # 英語表示の MENU は意図どおり（12/6 試作版スレッド）
                add('D', f'{label}「…{ctx.strip()}…」 → {right}')
    for fn, c in code.items():
        for i, line in enumerate(c.split('\n'), 1):
            if 'function idMigrate' in line or 'function offMigrate' in line: continue  # 古い名前を新しい名前に移す所
            # 文字列の中（'...' "..." `...`）の日本語だけを見る
            for s in re.findall(r"'([^'\n]*)'|\"([^\"\n]*)\"|`([^`]*)`", line):
                t = ''.join(s)
                if t == 'MENU' and "en:'MENU'" in line: continue  # 英語表示の MENU は意図どおり（12/6）
                if re.search(r'[぀-ヿ一-鿿]|MENU', t): chk_words(t, f'{fn}:{i}')
    for fn in ['tree.json']:
        p = os.path.join(SRC, fn)
        if os.path.exists(p):
            t = open(p, encoding='utf8').read()
            for pat, right, oks in OLD_WORDS:
                for m in re.finditer(pat, t):
                    ctx = t[max(0, m.start() - 12): m.end() + 12].replace('"', '')
                    if any(o in ctx for o in oks): continue
                    add('D', f'機能の木（柱の整理パワポ→tree.json）「…{ctx}…」 → {right}')

    # ---- 動かして調べる（G・B・F・C） ----
    html = None
    for cand in ['pwa/index.html', os.path.join(SRC, 'pwa/index.html'), os.path.join(SRC, '..', 'index.html')]:
        if os.path.exists(cand): html = cand; break
    inv = None; runinfo = ''
    if html:
        cmd = ['node', os.path.join(HERE, 'check_run.js'), html]
        if '--all' in args: cmd.append('--all')
        if '--shots' in args: cmd += ['--shots', args[args.index('--shots') + 1]]
        try:
            pr = subprocess.run(cmd, capture_output=True, text=True, timeout=1500)
            run = json.loads(pr.stdout) if pr.returncode == 0 else None
        except Exception as e:
            run = None; pr = None
        if run is None:
            runinfo = '画面を動かす点検はできませんでした（node と playwright が必要）: ' + ((pr.stderr[-300:] if pr else '') or '')
        else:
            inv = run.get('inventory')
            nscr = sum(len(c['screens']) for c in run['combos'])
            runinfo = f'画面を {nscr} 回開いて調べました（{len(run["combos"])} 通りのデザイン×モード）'
            known_acts = set(inv['acts']) if inv else set()
            # 同じ問題が多くの画面・組み合わせで出るので、1行にまとめる（どの画面か・どの組み合わせかは例として添える）
            agg = {}
            def put(k, msg, tag, r):
                key = (k, msg); d = agg.setdefault(key, {'tags': [], 'routes': []})
                if tag not in d['tags']: d['tags'].append(tag)
                if r not in d['routes']: d['routes'].append(r)
            ncombo = len(run['combos'])
            for c in run['combos']:
                tag = f'{c["style"]}×{c["mode"]}'
                for e in c['errors']: put('G', f'エラー: {e["msg"]}', tag, e['route'])
                for s in c['screens']:
                    r = s['route']
                    for x in s['text']: put('G', f'変な文字 {x}', tag, r)
                    for x in s['overflow']:
                        m = re.match(r'見出し「([^」]*)」が細く折れて', x)
                        if m: put('G', '見出し（画面の名前）が細く折れて、1〜3文字ずつ何行にも分かれています（左右の「もどる」「ホーム」に挟まれて）', tag, m.group(1)); continue
                        put('G', re.sub(r'\d+px', '数px', re.sub(r'(はみ出し|画面の外へ) \d+px', r'\1', x)), tag, r)
                    for x in s['deadAct']: put('B', f'ボタン {x} は押しても何も起きません', tag, r)
                    for x in s.get('click', []): put('B', f'「{x}', tag, r)
                    for x in s['deadForm']: put('B', f'入力欄（{x}）に登録の動きがありません', tag, r)
                    for x in s['deadGo']: put('A', f'ボタンの行き先「{x}」がありません', tag, r)
                    for x in s['loud']: put('F', f'原色の帯: {x}', tag, r)
                    chk_words(s.get('visible', ''), f'画面「{r}」')
            for (k, msg), d in agg.items():
                tags = d['tags']; rs = d['routes']
                tg = 'すべての組み合わせ' if len(tags) == ncombo and ncombo > 1 else '・'.join(tags[:4]) + (f' ほか{len(tags)-4}' if len(tags) > 4 else '')
                rr = '・'.join(rs[:5]) + (f' ほか{len(rs)-5}画面' if len(rs) > 5 else '')
                add(k, f'{msg}　〔{tg}／{rr}〕')
            if run.get('shots'): runinfo += '\n見た目点検の一覧画像: ' + ', '.join(run['shots'])
            # 静的に見つけた data-act（シートの中など、開いていない画面のボタン）
            change = set(re.findall(r"el\.dataset\.act===['\"](\w+)['\"]", allc))
            for fn, i, line, m in where(r'data-act="(\w+)"'):
                a = m.group(1)
                if a not in known_acts and a not in change and a != 'none':
                    add('B', f'{fn}:{i} ボタンの動き「{a}」が見つかりません（押しても何も起きません）')
    else:
        runinfo = 'pwa/index.html がないので、画面を動かす点検はしていません（build.py の後に動かしてください）'

    # ---- C 消えた物（前回の基準と比べる） ----
    settings_lines = None
    if html and run:
        c0 = next((c for c in run['combos'] if c['full']), None)
        if c0:
            keep = ('settings', 'features', 'topset', 'data', 'otasukeset', 'node/設定・機能', 'fxset', 'menu', 'tsall')
            settings_lines = sorted({ln.strip() for s in c0['screens'] if s['route'].rstrip('/') in keep
                                     for ln in s.get('visible', '').split('\n') if 2 <= len(ln.strip()) <= 40 and not re.search(r'\d', ln) and not ln.strip().startswith('いまいる場所')})
    now = {'routes': sorted(cases)}
    if inv: now.update({'acts': inv['acts'], 'forms': inv['forms'], 'nodes': inv['nodes'], 'guide': inv['guide']})
    if settings_lines is not None: now['settings_lines'] = settings_lines
    if html and run:
        now['home_parts'] = sorted({f'{c["style"] or "シアター"}×{c["mode"]}の「{p}」' for c in run['combos'] for s in c['screens'] if s.get('parts') for p in s['parts']})
    names = {'routes': '画面', 'acts': 'ボタンの動き', 'forms': '登録の動き', 'nodes': '機能（カテゴリーの中の項目）', 'guide': '使い方の説明', 'settings_lines': '設定・メニュー画面の項目', 'home_parts': 'ホームの部品'}
    prev = base.get('inventory', {})
    for k, v in now.items():
        if k in prev:
            gone = sorted(set(prev[k]) - set(v))
            for g in gone[:40]: add('C', f'前回あった{names[k]}「{g}」が消えています')
            if len(gone) > 40: add('C', f'ほか {len(gone) - 40} 件の{names[k]}が消えています')

    # ---- 結果 ----
    total = sum(len(v) for v in found.values())
    TITLES = {'A': '行き先', 'B': '押しても動かないボタン', 'C': '前回から消えた物', 'D': '古い呼び方', 'E': '共通部品になっていない所', 'F': '色のルール', 'G': '表示の崩れ・エラー'}
    out = [f'# BOOTIN 点検の結果（{total} 件）', '', runinfo, '']
    for k in 'GABCEFD':
        if found[k]:
            out.append(f'## {k} {TITLES[k]}（{len(found[k])} 件）')
            out += [f'- {x}' for x in found[k]] + ['']
    if total == 0: out.append('問題は見つかりませんでした。')
    rep = '\n'.join(out)
    open('点検の結果.md', 'w', encoding='utf8').write(rep)
    print('\n==== 点検役 ====')
    print(rep if total <= 60 else '\n'.join(out[:70]) + f'\n…（全部は 点検の結果.md）')
    # 基準: ふだんは「前回の基準＋今回ふえた物」を覚える（消えた物は --ok するまで出し続ける）。--ok で今の状態にそろえる
    if accept: base['inventory'] = {**prev, **now}
    else: base['inventory'] = {**prev, **{k: sorted(x for x in set(prev.get(k, [])) | set(v) if x is not None) for k, v in now.items()}}
    base.setdefault('ignore', [])
    json.dump(base, open(BASE, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    if accept: print('（今の状態を基準として check_base.json に覚えました）')
    return total

if __name__ == '__main__':
    main()
