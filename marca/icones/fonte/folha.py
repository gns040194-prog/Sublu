import sys, cairosvg
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from acervo import I
TEMAS = {
 'escuro': dict(bg='#0b0c10', card='#15171d', box='#1e2128', line='#2a2e37', text='#f2f3f5', muted='#9aa1ad', accent='#e5484d'),
 'claro': dict(bg='#f6f4f2', card='#ffffff', box='#efecea', line='#dfdad5', text='#16171c', muted='#5b626e', accent='#c42f3a'),
}
COLS, CW, CH, PAD = 8, 150, 128, 40
def esc(s): return s.replace('&','&amp;').replace('<','&lt;')
def folha(tema):
    t = TEMAS[tema]
    grupos = {}
    for n, v in I.items(): grupos.setdefault(v['grupo'], []).append((n, v))
    out = []; y = 120
    for gnome, itens in grupos.items():
        out.append(f'<text x="{PAD}" y="{y}" font-family="Inter" font-weight="600" font-size="26" fill="{t["text"]}">{esc(gnome)} <tspan fill="{t["muted"]}" font-weight="400" font-size="20">({len(itens)})</tspan></text>')
        y += 24
        for i, (n, v) in enumerate(itens):
            cx = PAD + (i % COLS) * CW; cy = y + (i // COLS) * CH
            out.append(f'<rect x="{cx}" y="{cy}" width="{CW-12}" height="{CH-12}" rx="14" fill="{t["card"]}" stroke="{t["line"]}"/>')
            ix = cx + (CW-12)/2 - 24; iy = cy + 16
            out.append(f'<svg x="{ix}" y="{iy}" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="{t["text"]}" color="{t["text"]}" stroke-width="2" stroke-linecap="butt" stroke-linejoin="round">{v["svg"]}</svg>')
            out.append(f'<text x="{cx+(CW-12)/2}" y="{cy+88}" text-anchor="middle" font-family="Inter" font-size="14" fill="{t["text"]}">{esc(v["rotulo"])}</text>')
            out.append(f'<text x="{cx+(CW-12)/2}" y="{cy+106}" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="11" fill="{t["muted"]}">{esc(n)}</text>')
        y += ((len(itens)-1)//COLS + 1) * CH + 40
    W = PAD*2 + COLS*CW - 12; H = y
    head = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<rect width="{W}" height="{H}" fill="{t["bg"]}"/>'
            f'<text x="{PAD}" y="62" font-family="Inter" font-weight="600" font-size="34" fill="{t["text"]}">Ícones Sublu</text>'
            f'<text x="{W-PAD}" y="62" text-anchor="end" font-family="Inter" font-size="18" fill="{t["muted"]}">tema {tema} · {len(I)} ícones</text>')
    return head + ''.join(out) + '</svg>'
if __name__ == '__main__':
    import os; pasta = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    for tema in TEMAS:
        s = folha(tema)
        cairosvg.svg2png(bytestring=s.encode(), write_to=os.path.join(pasta, f'folha-{tema}.png'))
    print('ok')
