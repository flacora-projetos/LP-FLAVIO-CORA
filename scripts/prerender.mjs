// Grava o texto das páginas no HTML entregue, para busca e IAs lerem sem executar o site.
// No navegador, main.tsx monta a página de novo por cima (createRoot), sem hidratação.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { home, privacidade } from '../build-ssr/entry-server.js';

const modelo = readFileSync('dist/index.html', 'utf8');
const raiz = '<div id="root"></div>';
const trocar = (html, de, para) => {
  if (html.split(de).length !== 2) throw new Error('Trecho ausente ou repetido: ' + de);
  return html.replace(de, () => para);
};
const montar = (html, corpo) => {
  if (!/<h1[\s>]/.test(corpo)) throw new Error('Página sem título principal');
  return trocar(html, raiz, '<div id="root">' + corpo + '</div>');
};
const tag = (html, regex, nova) => {
  if (!regex.test(html)) throw new Error('Marcação ausente: ' + regex);
  return html.replace(regex, () => nova);
};

const site = 'https://www.querominhapagina.com.br';
const titulo = 'Política de Privacidade e LGPD | Quero Minha Página';
const descricao = 'Quais dados o site Quero Minha Página coleta de quem preenche o filtro, para que são usados e quais são os seus direitos pela LGPD.';

let priv = modelo;
priv = tag(priv, /<title>[^<]*<\/title>/, '<title>' + titulo + '</title>');
priv = tag(priv, /<meta name="description"[^>]*>/, '<meta name="description" content="' + descricao + '" />');
priv = tag(priv, /<meta name="keywords"[^>]*>\s*/, '');
priv = tag(priv, /<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + site + '/privacidade" />');
priv = tag(priv, /<meta property="og:url"[^>]*>/, '<meta property="og:url" content="' + site + '/privacidade" />');
for (const nome of ['property="og:title"', 'name="twitter:title"'])
  priv = tag(priv, new RegExp('<meta ' + nome + '[^>]*>'), '<meta ' + nome + ' content="' + titulo + '" />');
for (const nome of ['property="og:description"', 'name="twitter:description"'])
  priv = tag(priv, new RegExp('<meta ' + nome + '[^>]*>'), '<meta ' + nome + ' content="' + descricao + '" />');
// Os dados estruturados descrevem os serviços da página inicial.
priv = priv.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

let erro = tag(priv, /<title>[^<]*<\/title>/, '<title>Página não encontrada | Quero Minha Página</title>');
erro = tag(erro, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />');
erro = tag(erro, /<link rel="canonical"[^>]*>\s*/, '');
erro = tag(erro, /<script type="module"[^>]*><\/script>/, '');
erro = trocar(erro, raiz, '<main style="min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;text-align:center;font-family:sans-serif"><h1 style="font-size:32px;font-weight:700">Página não encontrada</h1><p><a href="/" style="text-decoration:underline">Ir para a página inicial</a></p></main>');

writeFileSync('dist/index.html', montar(modelo, home()));
writeFileSync('dist/privacidade.html', montar(priv, privacidade()));
writeFileSync('dist/404.html', erro);
rmSync('build-ssr', { recursive: true, force: true });
