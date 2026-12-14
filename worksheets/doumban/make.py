"""도움반 수학 학습지: 구구단 2단 / 분모가 같은 분수의 덧셈 (학습지+정답지 HTML)"""
import sys
KEY = False
def A(v, w=70):  # 빈칸 (정답지면 빨간 답)
    return f'<span class="bx" style="min-width:{w}px">{v if KEY else "&nbsp;"}</span>'
def fr(n, d, blank_n=False, blank_d=False):
    nn = A(n, 44) if blank_n else n
    dd = A(d, 44) if blank_d else d
    return f'<span class="fr"><span>{nn}</span><span>{dd}</span></span>'

CSS = """
@page { size: A4; margin: 12mm 14mm 14mm; }
* { box-sizing: border-box; }
body { margin:0; font-family:'Noto Sans KR','Malgun Gothic',sans-serif; color:#222; -webkit-print-color-adjust:exact; print-color-adjust:exact; word-break:keep-all; font-size:26px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.hd { display:flex; align-items:center; gap:12px; border-bottom:3px solid #2a9d8f; padding-bottom:6px; margin-bottom:12px; }
.ttl { flex:1; font-size:32px; font-weight:900; }
.ttl small { display:block; font-size:18px; font-weight:400; color:#2a9d8f; }
.nm { font-size:20px; }
.q { font-size:24px; font-weight:700; margin:14px 0 10px; }
.q b { display:inline-block; background:#2a9d8f; color:#fff; border-radius:50%; width:38px; height:38px; text-align:center; line-height:38px; margin-right:8px; }
.bx { display:inline-block; border:2px solid #444; border-radius:8px; height:52px; line-height:48px; text-align:center; vertical-align:middle; color:#d62828; font-weight:900; margin:0 4px; }
.fr { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 6px; font-size:30px; font-weight:700; line-height:1.15; }
.fr>span:first-child { border-bottom:3px solid #222; padding:0 6px 2px; }
.fr>span:last-child { padding-top:2px; }
.grid { display:grid; grid-template-columns:1fr 1fr; gap:22px 30px; font-size:32px; font-weight:700; }
.grid div { display:flex; align-items:center; }
.n { color:#2a9d8f; font-size:22px; width:42px; }
.tip { background:#fff6e0; border:2px solid #f4a261; border-radius:12px; padding:10px 16px; font-size:22px; line-height:1.6; margin:8px 0; }
.dots { display:inline-flex; gap:14px; margin-right:16px; vertical-align:middle; }
.dots i { display:inline-flex; gap:4px; border:2px dashed #2a9d8f; border-radius:14px; padding:4px 6px; }
.dots i:before, .dots i:after { content:''; width:20px; height:20px; border-radius:50%; background:#e76f51; display:block; }
.row { display:flex; align-items:center; margin:16px 0; font-size:30px; font-weight:700; }
table.t { border-collapse:collapse; font-size:30px; font-weight:700; margin:6px auto; }
table.t td { border:2px solid #444; padding:6px 14px; text-align:center; }
.bar { display:inline-flex; border:2px solid #333; vertical-align:middle; margin:0 4px; }
.bar s { display:block; width:34px; height:34px; border-right:1px solid #333; }
.bar s:last-child { border-right:none; }
.bar s.c1 { background:#9fd8cf; } .bar s.c2 { background:#f4a261; }
.big .grid { font-size:40px; gap:36px 30px; }
.big .row { font-size:38px; margin:26px 0; }
.big .bx { height:64px; line-height:60px; }
.big .dots i:before, .big .dots i:after { width:28px; height:28px; }
.big table.t { font-size:36px; } .big table.t td { padding:12px 18px; }
.big .q { margin-top:26px; }
.fb .row { margin:30px 0; } .fb .bar s { width:52px; height:48px; }
.fb .grid { gap:34px 30px; }
.star { text-align:center; font-size:22px; color:#2a9d8f; margin-top:14px; }
"""
HEAD = lambda t, cls='': f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap"><style>{CSS}</style><title>{t}</title></head><body class="{cls}">'
def hd(t, sub):
    k = ' <span style="color:#d62828">[정답]</span>' if KEY else ''
    return f'<div class="hd"><div class="ttl">{t}{k}<small>{sub}</small></div><div class="nm">이름: ____________</div></div>'

# ---------- 구구단 2단 ----------
def gugu():
    h = HEAD('구구단 2단', 'big')
    # 1쪽: 묶음 세기 + 따라 쓰기
    p = '<div class="page">' + hd('구구단 2단 ①', '2개씩 묶어 세어 보아요')
    p += '<div class="q"><b>1</b>2개씩 몇 묶음인지 보고 빈칸을 채워요.</div>'
    for k in [1, 3, 5, 4]:
        p += f'<div class="row"><span class="dots">{"<i></i>"*k}</span> 2 × {A(k,60)} = {A(2*k)}</div>'
    p += '<div class="q"><b>2</b>2단을 소리 내어 읽고 따라 써요.</div><table class="t">'
    for r in range(1, 10, 3):
        p += '<tr>' + ''.join(f'<td>2 × {k} = {2*k}</td>' for k in range(r, r+3)) + '</tr>'
    p += '</table><div class="tip" style="font-size:28px">2단은 <b>2씩 커져요</b>. 2, 4, 6, 8, 10, 12, 14, 16, 18</div></div>'
    # 2쪽: 뛰어 세기, 순서대로 빈칸
    p += '<div class="page">' + hd('구구단 2단 ②', '2씩 뛰어 세어 보아요')
    p += '<div class="q"><b>3</b>2씩 뛰어 세어 빈칸을 채워요.</div>'
    seq = [2,4,6,8,10,12,14,16,18]
    for blanks in [{2,4,6}, {1,3,5,7,8}]:
        p += '<div class="row" style="font-size:30px;margin:30px 0">' + ' → '.join(A(v,56) if i in blanks else f'<span style="display:inline-block;min-width:40px;text-align:center">{v}</span>' for i, v in enumerate(seq)) + '</div>'
    p += '<div class="q"><b>4</b>2단을 순서대로 완성해요.</div><div class="grid">'
    for k in range(1, 10):
        p += f'<div><span class="n">{k})</span>2 × {k} = {A(2*k)}</div>'
    p += '</div></div>'
    # 3쪽: 섞어서 계산
    p += '<div class="page">' + hd('구구단 2단 ③', '섞여 있어도 할 수 있어요')
    p += '<div class="q"><b>5</b>계산해요.</div><div class="grid">'
    for i, k in enumerate([3,7,1,5,9,2,6,4,8,5], 1):
        p += f'<div><span class="n">{i})</span>2 × {k} = {A(2*k)}</div>'
    p += '</div><div class="q"><b>6</b>빈칸에 알맞은 수를 써요.</div><div class="grid">'
    for i, k in enumerate([4,2,8,6], 11):
        p += f'<div><span class="n">{i})</span>2 × {A(k,60)} = {2*k}</div>'
    p += '</div><div class="star">★ 다 했어요! 선생님께 보여 주세요 ★</div></div>'
    return h + p + '</body></html>'

# ---------- 분수의 덧셈 ----------
def bar(d, a, b):
    return '<span class="bar">' + ''.join(f'<s class="{"c1" if i<a else "c2" if i<a+b else ""}"></s>' for i in range(d)) + '</span>'
def frac():
    h = HEAD('분모가 같은 분수의 덧셈', 'fb')
    p = '<div class="page">' + hd('분수의 덧셈 ①', '분모가 같은 분수를 그림으로 더해요')
    p += '<div class="tip">분모(아래 수)는 그대로! <b>분자(위 수)끼리만 더해요.</b><br>예) ' + fr(1,5)+' + '+fr(2,5)+' = '+fr(3,5)+'</div>'
    p += '<div class="q"><b>1</b>색칠한 칸을 세어 빈칸을 채워요.</div>'
    for a, b, d in [(1,2,4),(2,3,6),(1,1,3),(3,2,7)]:
        p += f'<div class="row">{bar(d,a,b)}&nbsp;&nbsp; {fr(a,d)} + {fr(b,d)} = {fr(a+b,d,blank_n=True)}</div>'
    p += '</div>'
    p += '<div class="page">' + hd('분수의 덧셈 ②', '분자끼리 더해요')
    p += '<div class="q"><b>2</b>빈칸을 채워요.</div>'
    for a, b, d in [(1,3,5),(2,4,7),(3,2,8),(1,5,9)]:
        p += f'<div class="row">{fr(a,d)} + {fr(b,d)} = <span class="fr"><span>{a} + {b}</span><span>{d}</span></span> = {fr(a+b,d,blank_n=True)}</div>'
    p += '<div class="q"><b>3</b>계산해요.</div><div class="grid">'
    for i, (a, b, d) in enumerate([(1,1,4),(2,2,5),(1,4,6),(3,3,8)], 5):
        p += f'<div><span class="n">{i})</span>{fr(a,d)} + {fr(b,d)} = {fr(a+b,d,blank_n=True)}</div>'
    p += '</div></div>'
    p += '<div class="page">' + hd('분수의 덧셈 ③', '혼자서 계산해요')
    p += '<div class="q"><b>4</b>계산해요.</div><div class="grid" style="gap:26px 30px">'
    items = [(2,1,5),(1,2,4),(3,4,9),(2,5,10),(1,3,7),(4,1,6),(2,3,8),(5,2,9),(3,3,10),(1,1,3)]
    for i, (a, b, d) in enumerate(items, 9):
        p += f'<div><span class="n">{i})</span>{fr(a,d)} + {fr(b,d)} = {fr(a+b,d,blank_n=True,blank_d=True)}</div>'
    p += '</div><div class="q"><b>5</b>더하면 1이 돼요! 빈칸을 채워요.</div><div class="grid">'
    for i, (a, b, d) in enumerate([(1,2,3),(2,3,5)], 19):
        p += f'<div><span class="n">{i})</span>{fr(a,d)} + {fr(b,d)} = {fr(a+b,d,blank_n=True)} = 1</div>'
    p += '</div><div class="star">★ 다 했어요! 선생님께 보여 주세요 ★</div></div>'
    return h + p + '</body></html>'

for key in (False, True):
    KEY = key; s = '_정답' if key else ''
    open(f'gugu2{s}.html','w',encoding='utf-8').write(gugu())
    open(f'frac{s}.html','w',encoding='utf-8').write(frac())
