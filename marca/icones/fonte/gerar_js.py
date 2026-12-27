# Gera os arquivos do acervo a partir de acervo.py.
#   python3 fonte/gerar_js.py                      -> icones.js (todos os grupos) e svg/<nome>.svg aqui em marca/icones
#   python3 fonte/gerar_js.py <destino> <grupos..> -> cópia para um app (ex.: src/icones.js do Pós-Crédito com "Comuns" "Filmes e séries")
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from acervo import I

ABRE = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="round">'
CAB = ('// Ícones da Sublu: grade 24x24, traço 2, pontas retas, junções arredondadas, diagonais de 30°/60°.\n'
       '// Cópia do acervo oficial (site Sublu, pasta marca/icones). Para mudar um ícone, mude lá e copie para cá.\n'
       '// Cada valor é o desenho de dentro do <svg> (usa currentColor: segue a cor do texto nos dois temas).')

def corpo(grupos):
    linhas = ['export const ICONES = {']
    for n, v in I.items():
        if grupos is None or v['grupo'] in grupos:
            linhas.append(f"  {json.dumps(n)}: {json.dumps(v['svg'], ensure_ascii=False)}, // {v['rotulo']} ({v['grupo']})")
    linhas.append('}')
    return '\n'.join(linhas) + '\n'

AJUDA = '''
/** O ícone completo como texto <svg>, para páginas sem React (ex.: Marcapágina): el.innerHTML = svg('livro', 20) */
export function svg(nome, tamanho = 24, rotulo = '') {
  const d = ICONES[nome]
  if (!d) return ''
  const a11y = rotulo ? ` role="img" aria-label="${rotulo.replace(/"/g, '&quot;')}"` : ' aria-hidden="true"'
  return `''' + ABRE.replace('width="24" height="24"', 'width="${tamanho}" height="${tamanho}"').replace('<svg ', '<svg class="icone" data-icone="${nome}"${a11y} ') + '''${d}</svg>`
}
'''

if __name__ == '__main__':
    if len(sys.argv) > 1:
        destino, *grupos = sys.argv[1:]
        open(destino, 'w').write(CAB + '\n' + corpo(set(grupos)))
    else:
        raiz = os.path.join(AQUI, '..')
        cab = CAB.replace('Cópia do acervo oficial (site Sublu, pasta marca/icones). Para mudar um ícone, mude lá e copie para cá.',
                          'Acervo oficial (gerado por fonte/gerar_js.py a partir de fonte/acervo.py). Os apps levam uma cópia só dos grupos que usam.')
        open(os.path.join(raiz, 'icones.js'), 'w').write(cab + '\n' + corpo(None) + AJUDA)
        os.makedirs(os.path.join(raiz, 'svg'), exist_ok=True)
        for n, v in I.items():
            open(os.path.join(raiz, 'svg', f'{n}.svg'), 'w').write(ABRE + v['svg'] + '</svg>\n')
        print(len(I), 'ícones')
