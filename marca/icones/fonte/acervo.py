# Acervo de ícones Sublu: grade 24x24, traço 2, pontas retas, cantos levemente arredondados, diagonais em 30°/60°.
import math
S3 = math.sqrt(3)
def P(d, **a):
    extra = ''.join(f' {k.replace("_","-")}="{v}"' for k, v in a.items())
    return f'<path d="{d}"{extra}/>'
def F(d):  # parte cheia
    return f'<path d="{d}" fill="currentColor" stroke="none"/>'
def C(cx, cy, r, fill=False):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}"' + (' fill="currentColor" stroke="none"' if fill else '') + '/>'
def G(t, *els):
    return f'<g transform="{t}">' + ''.join(els) + '</g>'
def poly(pts, close=True):
    s = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    return s + ('Z' if close else '')
def star(cx, cy, ro, ri, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = ro if i % 2 == 0 else ri
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return poly(pts)
def tri_head(x, y, ang, size=5.2):
    """ponta cheia de 60° (a ponta do play) em (x,y) apontando para ang graus"""
    a = math.radians(ang)
    bx, by = x - size * math.cos(a), y - size * math.sin(a)
    h = size * math.tan(math.radians(30))
    px, py = -math.sin(a) * h, math.cos(a) * h
    return F(poly([(x, y), (bx + px, by + py), (bx - px, by - py)]))
def spiral():
    pts = []
    for i in range(0, 64):
        t = i / 63 * 2.6 * 2 * math.pi
        r = 0.6 + t * 1.05 / (2 * math.pi) * 2.9
        pts.append((12 + r * math.cos(t), 12 + r * math.sin(t)))
    return poly(pts, close=False)
def explosion():
    pts = []
    for i in range(16):
        r = 9.5 if i % 2 == 0 else 5
        if i % 4 == 2: r = 7.5
        a = math.radians(-90 + i * 22.5)
        pts.append((12 + r * math.cos(a), 12.5 + r * math.sin(a)))
    return poly(pts)

PESSOA = C(12, 7.5, 3.6) + P('M4.5 20.5 L7.1 16 H16.9 L19.5 20.5')
DUAS = (C(9, 8, 3.3) + P('M2.5 20.5 L4.9 16.3 H13.1 L15.5 20.5') +
        P('M14.6 4.9 A3.3 3.3 0 0 1 14.6 11.1') + P('M16.2 16.3 H17.6 L20.4 20.5'))
LIVRO = P('M6 20.5 V5 A1.5 1.5 0 0 1 7.5 3.5 H18.5 V17 H7.75 A1.75 1.75 0 0 0 6 18.75 A1.75 1.75 0 0 0 7.75 20.5 H18.5 V17')
LIVRO_ABERTO = P('M12 6.6 L3 4.1 V17.9 L12 20.4 L21 17.9 V4.1 Z') + P('M12 6.6 V20.4')

I = {}
def add(nome, grupo, rotulo, *els):
    I[nome] = dict(grupo=grupo, rotulo=rotulo, svg=''.join(els))

# ---------- Comuns (os dois apps) ----------
g = 'Comuns'
add('inicio', g, 'Início', P('M4 20.5 V10.3 L12 5.7 L20 10.3 V20.5 H14.2 V15 H9.8 V20.5 Z'))
add('buscar', g, 'Buscar', C(10.3, 9.8, 6.3), P('M13.4 15.3 L16.9 21.3'))
add('juntos', g, 'Juntos', DUAS)
add('perfil', g, 'Perfil', PESSOA)
add('convidar', g, 'Convidar', C(9.5, 7.5, 3.6), P('M2.5 20.5 L5.1 16 H13.9 L16.5 20.5'), P('M19 7.5 V14.5 M15.5 11 H22.5'))
add('numeros', g, 'Números', P('M5 20.5 V13 M10 20.5 V4.5 M15 20.5 V9.5 M20 20.5 V15.5'))
add('voltar', g, 'Voltar', P('M15.5 4.6 L7.5 12 L15.5 19.4'))
add('avancar', g, 'Abrir', P('M8.5 4.6 L16.5 12 L8.5 19.4'))
add('fechar', g, 'Fechar', P('M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5'))
add('mais', g, 'Adicionar', P('M12 4.5 V19.5 M4.5 12 H19.5'))
add('opcoes', g, 'Mais opções', F(poly([(12 + 1.9 * math.cos(math.radians(a)), 5 + 1.9 * math.sin(math.radians(a))) for a in range(-90, 270, 60)])),
    F(poly([(12 + 1.9 * math.cos(math.radians(a)), 12 + 1.9 * math.sin(math.radians(a))) for a in range(-90, 270, 60)])),
    F(poly([(12 + 1.9 * math.cos(math.radians(a)), 19 + 1.9 * math.sin(math.radians(a))) for a in range(-90, 270, 60)])))
add('confirmar', g, 'Confirmar', P('M4.4 13.6 L10 16.9 L16.8 5.1'))
add('seta', g, 'Seta', P('M3.5 12 H16'), tri_head(21, 12, 0, 6.2))
add('seta-cima', g, 'Para cima', P('M12 20.5 V8'), tri_head(12, 3, -90, 6.2))
add('seta-baixo', g, 'Para baixo', P('M12 3.5 V16'), tri_head(12, 21, 90, 6.2))
add('coracao', g, 'Favorito', P('M12 20 L4.3 12.3 A4.4 4.4 0 0 1 12 7 A4.4 4.4 0 0 1 19.7 12.3 Z'))
add('coracao-cheio', g, 'Favorito marcado', F('M12 20 L4.3 12.3 A4.4 4.4 0 0 1 12 7 A4.4 4.4 0 0 1 19.7 12.3 Z'), P('M12 20 L4.3 12.3 A4.4 4.4 0 0 1 12 7 A4.4 4.4 0 0 1 19.7 12.3 Z'))
add('estrela', g, 'Nota', P(star(12, 12.6, 9.4, 3.9)))
add('estrela-cheia', g, 'Nota marcada', F(star(12, 12.6, 9.4, 3.9)), P(star(12, 12.6, 9.4, 3.9)))
add('faisca', g, 'Faísca', F('M12 2.5 C12.6 8.6 15.4 11.4 21.5 12 C15.4 12.6 12.6 15.4 12 21.5 C11.4 15.4 8.6 12.6 2.5 12 C8.6 11.4 11.4 8.6 12 2.5 Z'))
add('sino', g, 'Avisos', P('M5.5 17 V11 A6.5 6.5 0 0 1 18.5 11 V17 L20 18.5 H4 Z'), P('M9.5 21 H14.5'))
add('sino-desligado', g, 'Sem avisos', P('M5.5 17 V11 A6.5 6.5 0 0 1 18.5 11 V17 L20 18.5 H4 Z'), P('M9.5 21 H14.5'), P('M5.1 3.3 L18.9 20.7'))
add('compartilhar', g, 'Compartilhar', P('M20 9.5 H11 A6 6 0 0 0 5 15.5 V20'), tri_head(21.5, 9.5, 0, 6.5))
add('editar', g, 'Editar', G('rotate(30 12 12)', P('M10 3 H14 V16.5 L12 20.5 L10 16.5 Z'), P('M10 6.5 H14')))
add('apagar', g, 'Apagar', P('M3.5 6.5 H20.5 M9.5 6.5 V3.5 H14.5 V6.5'), P('M5.8 6.5 L7 20.5 H17 L18.2 6.5'), P('M10.3 10.5 V16.5 M13.7 10.5 V16.5'))
add('sair', g, 'Sair', P('M12 3.5 H5 V20.5 H12'), P('M9.5 12 H17'), tri_head(22, 12, 0, 6))
add('sincronizar', g, 'Sincronizar', P('M19 12 A7 7 0 0 1 7.2 17.1'), P('M5 12 A7 7 0 0 1 16.8 6.9'), tri_head(19.8, 4.2, -20, 5.6), tri_head(4.2, 19.8, 160, 5.6))
add('baixar', g, 'Baixar', P('M12 3 V12'), tri_head(12, 16.8, 90, 6), P('M4 15 V20.5 H20 V15'))
add('importar', g, 'Importar', P('M14 3.5 H19.5 V20.5 H4.5 V3.5 H10'), P('M12 2.5 V10'), tri_head(12, 15.5, 90, 6))
add('instalar', g, 'Instalar', P('M7 2.5 H17 V21.5 H7 Z'), P('M10.5 18.5 H13.5'), P('M12 5.5 V9.5'), tri_head(12, 14.5, 90, 5.2))
add('personalizar', g, 'Personalizar', P('M3.5 6 H20.5 M3.5 12 H20.5 M3.5 18 H20.5'),
    F('M14 3.5 H17 V8.5 H14 Z'), F('M6.5 9.5 H9.5 V14.5 H6.5 Z'), F('M12 15.5 H15 V20.5 H12 Z'))
add('ordenar', g, 'Ordenar', P('M3.5 6 H14.5 M3.5 12 H11.5 M3.5 18 H8.5'), P('M18.5 4 V15'), tri_head(18.5, 20.5, 90, 5.6))
add('filtrar', g, 'Filtrar', P(poly([(3, 4.5), (21, 4.5), (14, 12.3), (14, 20.5), (10, 18), (10, 12.3)])))
add('sobre', g, 'Sobre', C(12, 12, 9), P('M12 10.5 V17'), F('M10.8 6.4 H13.2 V8.8 H10.8 Z'))
add('cadeado', g, 'Privacidade', P('M4.5 10.5 H19.5 V20.5 H4.5 Z'), P('M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5'), P('M12 13.5 V17.5'))
add('documento', g, 'Documento', P('M5.5 3.5 H14 L18.5 8 V20.5 H5.5 Z'), P('M14 3.5 V8 H18.5'), P('M8.5 12.5 H15.5 M8.5 16.5 H13'))
add('chave', g, 'Senha', C(7.5, 16.5, 4), G('rotate(-30 7.5 16.5)', P('M11.5 16.5 H21 M17.5 16.5 V20 M20.5 16.5 V19')))
add('email', g, 'E-mail', P('M3 5.5 H21 V18.5 H3 Z'), P('M3 5.5 L12 10.7 L21 5.5'))
add('conversa', g, 'Fale conosco', P('M3.5 4.5 H20.5 V15.5 H11 L6.5 19.6 V15.5 H3.5 Z'), P('M7.5 8.5 H16.5 M7.5 11.5 H13.5'))
add('ideia', g, 'Ideias', P('M9 15.7 A6.3 6.3 0 1 1 15 15.7 V17.5 H9 Z'), P('M10 20.8 H14'))
add('problema', g, 'Problema', P('M8 9.5 H16 V15 A4 4 0 0 1 8 15 Z'), P('M9.5 9.5 A2.5 2.5 0 0 1 14.5 9.5'), P('M12 11 V18.5'),
    P('M8 11.5 L4.5 9.5 M8 14.5 H4 M8.6 17.5 L5 19.6 M16 11.5 L19.5 9.5 M16 14.5 H20 M15.4 17.5 L19 19.6'))
add('tutorial', g, 'Tutorial', P('M12 3.7 L22 9.5 L12 15.3 L2 9.5 Z'), P('M6.5 12.1 V17.3 L12 20.3 L17.5 17.3 V12.1'), P('M21 10 V16'))
add('olho', g, 'Ver', P('M2.5 12 Q12 2.6 21.5 12 Q12 21.4 2.5 12 Z'), C(12, 12, 2.7, True))
add('olho-fechado', g, 'Sem spoiler', P('M2.5 10 Q12 19.4 21.5 10'), P('M12 14.7 V18.5 M7.2 13.6 L5.3 16.9 M16.8 13.6 L18.7 16.9'))
add('nao-curto', g, 'Não curto', C(12, 12, 8.8), P('M7.6 4.4 L16.4 19.6'))
add('apoiar', g, 'Apoiar', P('M12 11.5 L8.6 8.1 A2.1 2.1 0 0 1 12 5.4 A2.1 2.1 0 0 1 15.4 8.1 Z'),
    P('M2.5 14.5 H6.5 L9 16.2 H13.5 A1.5 1.5 0 0 1 13.5 19.2 H9.5'), P('M13.5 18.5 L18.4 15.7 A1.6 1.6 0 0 1 20 18.5 L14.5 21.5 H7 L2.5 19'))
add('relogio', g, 'Horário', C(12, 12, 9), P('M12 7 V12 L15.9 14.25'))
add('calendario', g, 'Calendário', P('M3.5 5.5 H20.5 V20.5 H3.5 Z M3.5 10 H20.5'), P('M8 3 V7.5 M16 3 V7.5'), F('M14.5 13.5 H17.5 V16.5 H14.5 Z'))
add('calendario-mais', g, 'Pôr na agenda', P('M3.5 5.5 H20.5 V20.5 H3.5 Z M3.5 10 H20.5'), P('M8 3 V7.5 M16 3 V7.5'), P('M12 12.5 V18.5 M9 15.5 H15'))
add('limpar', g, 'Zerar', G('rotate(30 12 12)', P('M12 2 V10.5'), P('M8.3 10.5 H15.7 L17.2 20.5 H6.8 Z'), P('M10.4 14 V20.5 M13.6 14 V20.5')))
add('alerta', g, 'Atenção', P('M12 3.5 L21.8 20.5 H2.2 Z'), P('M12 9.5 V14.5'), F('M10.9 16.3 H13.1 V18.5 H10.9 Z'))
add('ampulheta', g, 'Em breve', P('M6.5 3.5 H17.5 M6.5 20.5 H17.5'), P('M7.5 3.5 L12 12 L16.5 3.5 M7.5 20.5 L12 12 L16.5 20.5'), F('M9.7 20.5 L12 16.4 L14.3 20.5 Z'))
add('local', g, 'Cidade', P('M12 21.5 L6.4 13.6 A6.6 6.6 0 1 1 17.6 13.6 Z'), C(12, 9.6, 2.4))
add('microfone', g, 'Dublagem', P('M9 6.5 A3 3 0 0 1 15 6.5 V11.5 A3 3 0 0 1 9 11.5 Z'), P('M5.5 11 A6.5 6.5 0 0 0 18.5 11'), P('M12 17.5 V21 M8.5 21 H15.5'))
add('presente', g, 'Presente', P('M4.5 11 V20.5 H19.5 V11'), P('M3 7.5 H21 V11 H3 Z'), P('M12 7.5 V20.5'), P('M12 7.5 L7.4 4.85 V7.5 M12 7.5 L16.6 4.85 V7.5'))
add('megafone', g, 'Divulgar', P('M3.5 9.5 V14.5 H7 L14 19 V5 L7 9.5 Z'), P('M17.5 9.5 V14.5 M20.5 7.5 V16.5'))
add('bolha', g, 'Bolha', C(9.5, 14, 6), C(17.5, 6.5, 3.3), C(19.5, 15.5, 1.8))
add('match', g, 'Escolher juntos', G('rotate(-12 9 13)', P('M4 6.5 H13.5 V20.5 H4 Z')), G('rotate(12 15 13)', P('M10.5 4 H20 V18 H10.5 Z')),
    G('rotate(12 15 11)', F('M15.25 14.3 L12.6 11.6 A1.7 1.7 0 0 1 15.25 9.5 A1.7 1.7 0 0 1 17.9 11.6 Z')))
add('listas', g, 'Listas', F('M3.5 5.5 H6.5 V8.5 H3.5 Z M3.5 10.5 H6.5 V13.5 H3.5 Z M3.5 15.5 H6.5 V18.5 H3.5 Z'), P('M9.5 7 H20.5 M9.5 12 H18 M9.5 17 H20.5'))
add('copiar', g, 'Copiar', P('M8.5 8.5 H20.5 V20.5 H8.5 Z'), P('M15.5 5.5 V3.5 H3.5 V15.5 H5.5'))
add('link', g, 'Link', G('rotate(-30 12 12)', P('M10.5 8.5 H7 A3.5 3.5 0 0 0 7 15.5 H10.5 M13.5 8.5 H17 A3.5 3.5 0 0 1 17 15.5 H13.5 M8.5 12 H15.5')))
add('sem-internet', g, 'Sem internet', P('M7 18.5 A4.5 4.5 0 0 1 6.6 9.5 A5.8 5.8 0 0 1 17.4 9.5 A4.5 4.5 0 0 1 17 18.5 Z'), P('M5.1 3.3 L18.9 20.7'))
add('rosto-feliz', g, 'Gostei', C(12, 12, 9), F('M8.3 8.5 H10.3 V11 H8.3 Z M13.7 8.5 H15.7 V11 H13.7 Z'), P('M7.8 14.2 A4.6 4.6 0 0 0 16.2 14.2'))
add('rosto-neutro', g, 'Mais ou menos', C(12, 12, 9), F('M8.3 8.5 H10.3 V11 H8.3 Z M13.7 8.5 H15.7 V11 H13.7 Z'), P('M8.5 15.5 H15.5'))
add('rosto-triste', g, 'Não gostei', C(12, 12, 9), F('M8.3 8.5 H10.3 V11 H8.3 Z M13.7 8.5 H15.7 V11 H13.7 Z'), P('M7.8 17.3 A4.6 4.6 0 0 1 16.2 17.3'))
add('sol-nascendo', g, 'Manhã', P('M2.5 18.5 H21.5'), P('M7 18.5 A5 5 0 0 1 17 18.5'), P('M12 4.5 V9 M4.3 9.6 L6.9 11.1 M19.7 9.6 L17.1 11.1'))
add('sol', g, 'Dia', C(12, 12, 4.3), P('M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M18.7 5.3 L17 7 M7 17 L5.3 18.7'))
add('lua', g, 'Noite', P('M19.8 14.6 A8.3 8.3 0 1 1 9.4 4.2 A6.6 6.6 0 0 0 19.8 14.6 Z'))
add('tema', g, 'Tema', C(12, 12, 9), F('M12 3 A9 9 0 0 1 12 21 Z'))
add('celular', g, 'Igual ao celular', P('M7 2.5 H17 V21.5 H7 Z'), P('M10.5 18.5 H13.5'))

# ---------- Filmes e séries (Pós-Crédito) ----------
g = 'Filmes e séries'
add('minha-lista', g, 'Minha lista', P('M8 5 H16 M4 9.5 H20 M7 14 H17 M5 18.5 H15'))
add('filme', g, 'Filme / cinema', P('M3.5 10 H20.5 V20.5 H3.5 Z'), P('M3.5 5.5 H20.5 V10 H3.5 Z'), P('M9 5.5 L6.4 10 M14.5 5.5 L11.9 10 M20 5.5 L17.4 10'))
add('serie', g, 'Episódio novo', P('M3 7 H21 V19 H3 Z'), P('M9.7 2.6 L12 6.6 L14.3 2.6'), P('M8 21.5 H16'))
add('temporada', g, 'Temporada nova', P('M3 21 L7.6 8.4 L15.6 16.4 Z'), P('M13 3 V6 M17.6 4.6 L15.4 6.8 M21 11 H18 M19.4 15.6 L17.2 13.4'), F('M18.6 7.9 H21 V10.3 H18.6 Z M9.8 3.4 H12.2 V5.8 H9.8 Z'))
add('fim', g, 'Série terminou', P('M5 21.5 V3.5'), P('M5 4.5 H18.5 L15.9 9 L18.5 13.5 H5'))
add('cancelada', g, 'Série cancelada', P('M3 7 H21 V19 H3 Z'), P('M9.7 2.6 L12 6.6 L14.3 2.6'), P('M9.7 9.6 L14.3 16.4 M14.3 9.6 L9.7 16.4'))
add('pipoca', g, 'Estreia', P('M5.5 10.5 H18.5 L16.8 20.5 H7.2 Z'), P('M10.2 10.5 L10.7 20.5 M13.8 10.5 L13.3 20.5'), P('M5.5 10.5 A2.6 2.6 0 0 1 8.6 6.8 A3.4 3.4 0 0 1 15.4 6.8 A2.6 2.6 0 0 1 18.5 10.5'))
add('ingresso', g, 'Ingresso / evento', P('M3 6.5 H21 V10 A2 2 0 0 0 21 14 V17.5 H3 V14 A2 2 0 0 0 3 10 Z'), P('M15 8 V9.6 M15 11.2 V12.8 M15 14.4 V16'))
add('play', g, 'Trailer', F('M7 4.2 L20.5 12 L7 19.8 Z'), P('M7 4.2 L20.5 12 L7 19.8 Z'))
add('cena', g, 'Cena pós-créditos', P('M4 5 H14 M6 9 H12'), F('M17 9.5 C17.35 12.8 18.7 14.15 22 14.5 C18.7 14.85 17.35 16.2 17 19.5 C16.65 16.2 15.3 14.85 12 14.5 C15.3 14.15 16.65 12.8 17 9.5 Z'), P('M4 13 H9 M5.5 17 H8'))
add('camera', g, 'Documentário', P('M3 7.5 H15 V16.5 H3 Z'), P('M15 10.5 L21 7 V17 L15 13.5'))
add('tv-ao-vivo', g, 'Reality', P('M3 7 H21 V19 H3 Z'), P('M9.7 2.6 L12 6.6 L14.3 2.6'), C(12, 13, 2.6, True))
# gêneros
add('acao', g, 'Ação', P(explosion()))
add('comedia', g, 'Comédia', C(12, 12, 9), P('M7.5 10 L9.2 7.6 L10.9 10 M13.1 10 L14.8 7.6 L16.5 10'), F('M7.2 13 H16.8 A4.8 4.8 0 0 1 7.2 13 Z'))
add('terror', g, 'Terror', P('M5 21 V11 A7 7 0 0 1 19 11 V21 L16.7 19 L14.3 21 L12 19 L9.7 21 L7.3 19 Z'), F('M8.6 9.8 H10.8 V13.2 H8.6 Z M13.2 9.8 H15.4 V13.2 H13.2 Z'))
add('suspense', g, 'Suspense', G('rotate(30 12 12)', P('M10 13 H14 V21 H10 Z'), P('M9 13 H15'), P('M10.5 13 V5.5 L12 2.5 L13.5 5.5 V13')))
add('drama', g, 'Drama', P('M5 3.5 H19 V11.5 A7 7 0 0 1 5 11.5 Z'), P('M7.5 8.3 L10.3 9.3 M16.5 8.3 L13.7 9.3'), P('M8.8 16.2 A4 4 0 0 1 15.2 16.2'))
add('ficcao', g, 'Ficção científica', G('rotate(30 12 12)', P('M12 2 C15 4.5 16 8 16 12 V16.5 H8 V12 C8 8 9 4.5 12 2 Z'), C(12, 9, 1.7), P('M8 13 L5 16 V19 H8 M16 13 L19 16 V19 H16'), P('M10.5 19 V22 M13.5 19 V22')))
add('fantasia', g, 'Fantasia', P('M4 20.5 V9 H7 V11 H9.5 V9 H14.5 V11 H17 V9 H20 V20.5 Z'), P('M10 20.5 V16.5 A2 2 0 0 1 14 16.5 V20.5'), P('M12 9 V3 L15.5 4.5 L12 6'))
add('romance', g, 'Romance', P('M10.5 18.5 L4.2 12.2 A3.6 3.6 0 0 1 10.5 7.9 A3.6 3.6 0 0 1 16.8 12.2 Z'), P('M2.5 21.5 L18.2 6.8'), tri_head(21.6, 3.6, -43, 5.2))
add('crime', g, 'Crime', P('M2.5 16 H21.5'), P('M6.5 16 L7.6 7.8 Q12 6.2 16.4 7.8 L17.5 16'), F('M7.1 11.5 H16.9 L17.2 13.8 H6.8 Z'))
add('misterio', g, 'Mistério', P('M8 8.5 A4 4 0 1 1 13.9 12 C12.6 12.7 12 13.6 12 15 V16'), F('M10.8 18.6 H13.2 V21 H10.8 Z'))
add('anime', g, 'Anime', P(spiral()))
add('animacao', g, 'Animação', P('M12 3.2 A8.8 8.8 0 1 0 12 20.8 C13.5 20.8 14.1 19.7 13.5 18.5 C12.8 17 13.9 15.5 15.5 15.5 H17.8 A3 3 0 0 0 20.8 12.5 C20.8 7.3 16.9 3.2 12 3.2 Z'),
    C(7.6, 12, 1.4, True), C(9.5, 7.6, 1.4, True), C(14.3, 7.4, 1.4, True))
add('familia', g, 'Família', C(7.5, 6.5, 2.8), P('M2 19.5 L4.1 15.5 H10.9 L13 19.5'), C(16.5, 6.5, 2.8), P('M11.6 12 H18.6 L20.9 16'), C(16.5, 15.2, 1.9), P('M13 21.5 L14.3 19.2 H18.7 L20 21.5'))
add('guerra', g, 'Guerra', P('M4.5 15 A7.5 7.5 0 0 1 19.5 15'), P('M2.5 15 H21.5 V17.5 H2.5 Z'), P('M8 11 H16'))
add('historia', g, 'História', P('M3 9 L12 3.8 L21 9 Z'), P('M6 11.5 V18 M10 11.5 V18 M14 11.5 V18 M18 11.5 V18'), P('M2.5 20.5 H21.5'))
add('faroeste', g, 'Faroeste', P('M2.5 13.5 C5 17.5 19 17.5 21.5 13.5'), P('M6.5 14.8 V9.5 C6.5 7.3 8.2 6 10 6 L12 7.6 L14 6 C15.8 6 17.5 7.3 17.5 9.5 V14.8'))
add('musica', g, 'Música', P('M9 18 V5.5 L20 3.5 V15.5'), C(6.5, 18, 2.5), C(17.5, 15.5, 2.5), P('M9 9.5 L20 7.5'))
add('infantil', g, 'Infantil', C(12, 13.5, 6.5), C(6.5, 7.2, 2.4), C(17.5, 7.2, 2.4), F('M9.2 11.2 H10.8 V12.8 H9.2 Z M13.2 11.2 H14.8 V12.8 H13.2 Z'), P('M10.3 16.2 H13.7'))

# ---------- Livros (Marcapágina) ----------
g = 'Livros'
add('livro', g, 'Livro', LIVRO)
add('livro-aberto', g, 'Lendo', LIVRO_ABERTO)
add('estante', g, 'Estante', P('M2.5 20.5 H21.5'), P('M4 6 H7.5 V20.5 H4 Z M7.5 3.5 H11 V20.5 H7.5 Z M11 8.5 H14.5 V20.5 H11 Z M14.5 5 H18.5 V20.5 H14.5 Z'), P('M15.8 8 H17.2'))
add('quero-ler', g, 'Quero ler', P('M6.5 3.5 H17.5 V20.5 L12 16.9 L6.5 20.5 Z'))
add('lendo', g, 'Lendo agora', LIVRO_ABERTO, F('M14.5 6.4 H17.5 V12.5 L16 11.3 L14.5 12.5 Z'))
add('lido', g, 'Li', LIVRO, P('M9.2 10.3 L11.6 11.7 L14.9 6'))
add('abandonei', g, 'Abandonei', LIVRO, P('M10.5 6.5 V12.5 M14 6.5 V12.5'))
add('pagina', g, 'Página', P('M5.5 3.5 H18.5 V16 L14 20.5 H5.5 Z'), P('M18.5 16 H14 V20.5'), P('M8.5 7.5 H15.5 M8.5 11 H13 M8.5 14.5 H11'))
add('adicionar-livro', g, 'Adicionar livro', LIVRO, P('M12.25 6.5 V13.5 M8.75 10 H15.75'))
add('codigo-barras', g, 'Código de barras', P('M3 8 V3.5 H7.5 M16.5 3.5 H21 V8 M21 16 V20.5 H16.5 M7.5 20.5 H3 V16'),
    F('M6.5 7.5 H8 V16.5 H6.5 Z M9.5 7.5 H12 V16.5 H9.5 Z M13.2 7.5 H14.4 V16.5 H13.2 Z M15.8 7.5 H17.5 V16.5 H15.8 Z'))
add('foto', g, 'Foto', P('M3 7 H7.5 L9 4.5 H15 L16.5 7 H21 V19.5 H3 Z'), C(12, 13, 3.7))
add('autor', g, 'Autor', P('M12 21.5 L6.8 12.5 L9 3.5 H15 L17.2 12.5 Z'), P('M12 21.5 V14'), C(12, 11.5, 1.6, True))
add('editora', g, 'Editora', P('M5.5 20.5 V3.5 H18.5 V20.5 M3 20.5 H21'), P('M9 7.5 H11 M13 7.5 H15 M9 11.5 H11 M13 11.5 H15'), P('M10.5 20.5 V15.5 H13.5 V20.5'))
add('tradutor', g, 'Tradutor', P('M2.5 3.5 H13.5 V11.5 H7.5 L4.5 14 V11.5 H2.5 Z'), P('M10.5 9.5 H21.5 V17.5 H19.5 V20 L16.5 17.5 H10.5 Z'), P('M5.5 7.5 H10.5 M13.5 13.5 H18.5'))
add('edicao', g, 'Edição brasileira', LIVRO, F(star(12.25, 10, 4, 1.7)))
add('saga', g, 'Saga', P('M3.5 16.5 H20.5 V20.5 H3.5 Z'), P('M5.5 12.5 H19 V16.5 H5.5 Z'), P('M4.5 8.5 H16.5 V12.5 H4.5 Z'), P('M7.5 4.5 H14.5 V8.5 H7.5 Z'))
add('virou-filme', g, 'Virou filme', LIVRO, F('M10 6.6 L15.4 10 L10 13.4 Z'))
add('citacao', g, 'Citação', F('M3.5 6 H10 V12.5 L7.4 18 H4.6 L7 12.5 H3.5 Z M13.5 6 H20 V12.5 L17.4 18 H14.6 L17 12.5 H13.5 Z'))
add('meta', g, 'Meta', C(12, 12, 9), C(12, 12, 5), C(12, 12, 1.6, True))
add('cronometro', g, 'Tempo de leitura', C(12, 13.5, 7.8), P('M9.5 2.5 H14.5 M12 2.5 V5.7'), P('M12 9.5 V13.5'), P('M18 5.8 L19.6 7.4'))
add('marca-texto', g, 'Marcar trecho', G('rotate(30 12 11)', P('M9.5 2.5 H14.5 V12.5 H9.5 Z'), P('M9.5 12.5 L10.5 15.5 H13.5 L14.5 12.5'), P('M11 15.5 V18 H13 V15.5')), P('M3 21 H21'))

if __name__ == '__main__':
    import collections
    c = collections.Counter(v['grupo'] for v in I.values())
    print(len(I), dict(c))
