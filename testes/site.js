// Confere a página inicial (sublu.com.br): arquivos que ela usa, textos da marca e regras do logo.
// Rode com: node testes/site.js
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
let falhas = 0;
const ok = (cond, msg) => { if (cond) console.log('ok   ' + msg); else { falhas++; console.log('ERRO ' + msg); } };

// 1. Todo arquivo local citado na página existe (src e href, sem links externos, e-mail ou âncoras).
const refs = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)].map(m => m[1])
  .filter(u => !/^(https?:|mailto:|#)/.test(u));
for (const u of refs) {
  let alvo = path.join(raiz, u.split('#')[0].split('?')[0]);
  if (u.endsWith('/') || u === './') alvo = path.join(alvo, 'index.html');
  ok(fs.existsSync(alvo), 'arquivo existe: ' + u);
}

// 2. A imagem de compartilhamento aponta para um arquivo do site.
const og = (html.match(/property="og:image" content="https:\/\/sublu\.com\.br\/([^"]+)"/) || [])[1];
ok(og && fs.existsSync(path.join(raiz, og)), 'og:image existe: ' + og);
ok(fs.existsSync(path.join(raiz, 'favicon.ico')), 'favicon.ico na raiz');

// 3. Textos que contam a história e o espírito da Sublu continuam na página.
for (const t of [
  'Feitos em casa, para resolver coisas reais do dia a dia.',
  'Sublu nasceu num corredor de escola.',
  'Um dia alguém falou, todo mundo riu, e a palavra ficou.',
  'O próximo app ainda está no quintal.',
  'Facilitar o dia a dia de alguém.',
  'O coelho é o S que gerou a marca.',
  'Simples', 'Útil', 'Bonito', 'Leve', 'Único',
]) ok(html.includes(t), 'texto presente: ' + t);

// 4. Regras da marca v3: fontes Outfit + Inter; Dourado nunca dentro dos arquivos do logo.
ok(/family=Outfit/.test(html) && /family=Inter|&family=Inter/.test(html), 'fontes Outfit e Inter');
for (const f of fs.readdirSync(path.join(raiz, 'marca')).filter(f => f.endsWith('.svg'))) {
  const s = fs.readFileSync(path.join(raiz, 'marca', f), 'utf8').toLowerCase();
  ok(!s.includes('#fbbf24'), 'sem Dourado no logo: marca/' + f);
}

// 4b. O monograma do site é o do guia, com o coelho (versão Orelhas separadas).
const mono = fs.readFileSync(path.join(raiz, 'marca', 'sublu-monograma.svg'), 'utf8');
const monoPath = (mono.match(/ d="([^"]+)"/) || [])[1];
ok(monoPath && html.includes(monoPath), 'o desenho do coelho na página usa o mesmo monograma de marca/');

// 5. Painel e calculadora ainda acham os arquivos que usam da raiz.
for (const p of ['painel/index.html', 'calculadora/index.html']) {
  const h = fs.readFileSync(path.join(raiz, p), 'utf8');
  for (const m of h.matchAll(/(?:src|href)="\.\.\/([^"]+)"/g))
    ok(fs.existsSync(path.join(raiz, m[1])), p + ' acha ../' + m[1]);
}

// 6. Topo da home (lote 1 do plano de correções). O que só aparece na tela fica em tests/e2e/topo.spec.js.
const h1 = (html.match(/<h1[\s\S]*?<\/h1>/) || [''])[0];
ok(h1 && !/<button/.test(h1), 'o título (h1) não tem botão dentro');
ok(/<\/h1><button class="faisca"[^>]*aria-label="Soltar uma faísca"/.test(html), 'a faísca é um botão logo depois do título, com nome');
ok(!/piscar[^;]*infinite/.test(html), 'nenhuma faísca pisca para sempre');
ok(/\.wrap \{[^}]*env\(safe-area-inset-left\)[^}]*\}/.test(html) && /\.wrap \{[^}]*env\(safe-area-inset-right\)[^}]*\}/.test(html), 'as margens respeitam o entalhe do iPhone deitado');
ok(!/if \(!f \|\| calmo\) return/.test(html), 'a faísca responde também com "reduzir movimento"');
// 7. Chamada de testadores do Pós-Crédito (temporária): os dois links, a frase oficial e a assinatura "por Sublu" em arquivo.
const faixa = (html.match(/<section class="testadores"[\s\S]*?<\/section>/) || [''])[0];
ok(faixa !== '', 'faixa de testadores presente no topo');
ok(html.indexOf('class="testadores"') < html.indexOf('class="abertura"'), 'faixa de testadores vem antes da abertura');
ok(faixa.includes('href="https://groups.google.com/g/testadores-poscredito"'), 'passo 1 leva ao grupo de testadores');
ok(faixa.includes('href="https://play.google.com/apps/testing/br.com.sublu.poscredito"'), 'passo 2 leva ao teste na Google Play');
ok(faixa.indexOf('testadores-poscredito') < faixa.indexOf('apps/testing'), 'o grupo vem antes do teste');
ok(faixa.includes('100% gratuito, estamos em fase de testes'), 'frase oficial de gratuidade');
ok(faixa.includes('14 dias'), 'avisa que é preciso ficar 14 dias');
ok(/<img src="marca\/por-sublu\.svg" alt="por Sublu"/.test(faixa), 'assinatura por Sublu é o arquivo oficial, não texto');
ok(!/teste grátis|assista grátis/i.test(html), 'nunca "teste grátis" nem "assista grátis"');
ok(!faixa.toLowerCase().includes('#fbbf24'), 'faixa sem Dourado (o da abertura fica sendo o único)');

// 6. Acervo de ícones (marca/icones): uma cor só (currentColor, sem cores fixas), um arquivo svg para cada ícone do icones.js e as duas folhas.
const pastaIc = path.join(raiz, 'marca', 'icones');
const icJs = fs.readFileSync(path.join(pastaIc, 'icones.js'), 'utf8');
const nomesIc = [...icJs.matchAll(/^  "([a-z0-9-]+)": /gm)].map(m => m[1]);
ok(nomesIc.length >= 100, `acervo de ícones com ${nomesIc.length} desenhos`);
ok(new Set(nomesIc).size === nomesIc.length, 'nomes dos ícones sem repetição');
ok(nomesIc.every(n => fs.existsSync(path.join(pastaIc, 'svg', n + '.svg'))), 'cada ícone tem o seu arquivo em marca/icones/svg');
ok(fs.readdirSync(path.join(pastaIc, 'svg')).length === nomesIc.length, 'nenhum svg solto sem estar no icones.js');
ok(!/#[0-9a-f]{3,6}\b/i.test(icJs.split('export function')[0]), 'ícones sem cor fixa (seguem a cor do texto)');
ok(['folha-escuro.png', 'folha-claro.png', 'README.md'].every(f => fs.existsSync(path.join(pastaIc, f))), 'folhas dos dois temas e README do acervo');

console.log(falhas ? `\n${falhas} problema(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
