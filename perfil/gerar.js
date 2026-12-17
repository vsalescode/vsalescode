// Gera as imagens do README no visual do portfólio (vsalescode.pages.dev):
// - img/banner.svg: nome gigante em turquesa, retrato em pontos e números do GitHub
// - img/titulos/<nome>-dark.svg e -light.svg: títulos das seções na mesma letra condensada
// Uso: node perfil/gerar.js
// Com a variável GITHUB_TOKEN, busca no GitHub os números atuais de repositórios e contribuições.
const fs = require("fs");
const path = require("path");

const USUARIO = "vsalescode";
const raiz = path.join(__dirname, "img");
const b64 = (arquivo) => fs.readFileSync(path.join(__dirname, arquivo)).toString("base64");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// As fontes vão dentro do SVG: o GitHub mostra o SVG como imagem e não carrega nada de fora.
const fontesTitulo = `
@font-face { font-family: "Sofia"; font-weight: 800; src: url(data:font/woff2;base64,${b64("fontes/sofia-sans-extra-condensed.woff2")}) format("woff2"); }
.d { font-family: "Sofia", "Arial Narrow", Impact, sans-serif; font-weight: 800; text-transform: uppercase; }
.m { font-family: Consolas, "Courier New", monospace; }`;
const fontes = `
@font-face { font-family: "Sofia"; font-weight: 800; src: url(data:font/woff2;base64,${b64("fontes/sofia-sans-extra-condensed.woff2")}) format("woff2"); }
@font-face { font-family: "Plex"; font-weight: 100 700; src: url(data:font/woff2;base64,${b64("fontes/ibm-plex-sans.woff2")}) format("woff2"); }
@font-face { font-family: "PlexMono"; font-weight: 400; src: url(data:font/woff2;base64,${b64("fontes/ibm-plex-mono.woff2")}) format("woff2"); }
.d { font-family: "Sofia", "Arial Narrow", Impact, sans-serif; font-weight: 800; text-transform: uppercase; }
.s { font-family: "Plex", "Segoe UI", Arial, sans-serif; }
.m { font-family: "PlexMono", Consolas, monospace; }`;

const cor = {
  fundo: "#03051a",
  linha: "#1b2448",
  ink: "#eef3fb",
  mute: "#a3aecb",
  turquesa: "#2fc4c0",
  verde: "#6ee7b7",
};

// Soma os dias do calendário público, o mesmo que aparece no perfil ("N contributions in the last year").
// A API não chega nesse número: sem as privadas fica abaixo e com restrictedContributionsCount fica acima.
async function contribuicoesDoCalendario() {
  try {
    const html = await (await fetch(`https://github.com/users/${USUARIO}/contributions`)).text();
    let soma = 0;
    for (const m of html.matchAll(/>(\d+) contributions? on /g)) soma += Number(m[1]);
    return soma > 0 ? soma : null;
  } catch {
    return null;
  }
}

async function buscarNumeros() {
  const token = process.env.GITHUB_TOKEN;
  const calendario = await contribuicoesDoCalendario();
  if (!token) return { repos: "16", contribuicoes: String(calendario ?? 991) };
  const query = `query($login: String!) {
    user(login: $login) {
      repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
      contributionsCollection { contributionCalendar { totalContributions } }
    }
  }`;
  const resposta = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USUARIO } }),
  });
  const { data, errors } = await resposta.json();
  if (errors) throw new Error(JSON.stringify(errors));
  return {
    repos: String(data.user.repositories.totalCount),
    contribuicoes: String(calendario ?? data.user.contributionsCollection.contributionCalendar.totalContributions),
  };
}

function banner(numeros) {
  // Faixa mais baixa que o topo do site: identidade visual igual, conteúdo só do GitHub
  const W = 1200;
  const H = 560;
  const retrato = b64("retrato-pontos.jpg");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${fontes}</style>
<defs>
  <radialGradient id="brilho" cx="50%" cy="45%" r="60%">
    <stop offset="0" stop-color="#0d2a4a" stop-opacity="0.9"/>
    <stop offset="1" stop-color="${cor.fundo}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="some" cx="50%" cy="44%" r="50%">
    <stop offset="0.6" stop-color="#fff"/>
    <stop offset="1" stop-color="#000"/>
  </radialGradient>
  <mask id="mascara"><rect x="340" y="40" width="520" height="520" fill="url(#some)"/></mask>
  <clipPath id="borda"><rect width="${W}" height="${H}" rx="18"/></clipPath>
</defs>
<g clip-path="url(#borda)">
  <rect width="${W}" height="${H}" fill="${cor.fundo}"/>
  <rect width="${W}" height="${H}" fill="url(#brilho)"/>
  <image href="data:image/jpeg;base64,${retrato}" x="340" y="40" width="520" height="520" mask="url(#mascara)"/>

  <text x="48" y="44" class="m" font-size="15" fill="${cor.mute}">github.com/${USUARIO}</text>
  <text x="${W - 48}" y="44" class="m" font-size="15" fill="${cor.mute}" text-anchor="end">vsalescode.pages.dev</text>

  <text x="${W / 2}" y="196" class="d" font-size="168" fill="${cor.turquesa}" text-anchor="middle" textLength="1060" lengthAdjust="spacingAndGlyphs">João Victor Sales</text>

  <rect x="48" y="262" width="132" height="32" rx="16" fill="${cor.verde}" fill-opacity="0.1" stroke="${cor.verde}" stroke-opacity="0.35"/>
  <circle cx="68" cy="278" r="4.5" fill="${cor.verde}"/>
  <text x="82" y="283.5" class="s" font-size="15" font-weight="600" fill="${cor.verde}">Disponível</text>
  <text x="48" y="336" class="s" font-size="18" fill="${cor.ink}" fill-opacity="0.85">Aqui fica o código.</text>
  <text x="48" y="363" class="s" font-size="18" fill="${cor.ink}" fill-opacity="0.85">A história de cada projeto está</text>
  <text x="48" y="390" class="s" font-size="18" fill="${cor.ink}" fill-opacity="0.85">no portfólio.</text>

  <text x="880" y="300" class="d" font-size="30" fill="${cor.ink}">Desenvolvedor</text>
  <text x="880" y="352" class="d" font-size="58" fill="${cor.ink}">Backend</text>
  <text x="880" y="398" class="d" font-size="38" fill="${cor.turquesa}">Java · Spring · Node</text>

  <line x1="48" y1="${H - 104}" x2="${W - 48}" y2="${H - 104}" stroke="${cor.linha}"/>
  <text x="48" y="${H - 46}" class="d" font-size="52" fill="${cor.turquesa}">${esc(numeros.repos)}</text>
  <text x="48" y="${H - 20}" class="s" font-size="15" fill="${cor.mute}">repositórios públicos</text>
  <text x="290" y="${H - 46}" class="d" font-size="52" fill="${cor.turquesa}">${esc(numeros.contribuicoes)}</text>
  <text x="290" y="${H - 20}" class="s" font-size="15" fill="${cor.mute}">contribuições no último ano</text>
  <text x="${W - 94}" y="${H - 46}" class="d" font-size="40" fill="${cor.ink}" text-anchor="end">Ver o portfólio</text>
  <path d="M${W - 82} ${H - 48} L${W - 54} ${H - 76} M${W - 78} ${H - 76} L${W - 54} ${H - 76} L${W - 54} ${H - 52}" fill="none" stroke="${cor.turquesa}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="${W - 48}" y="${H - 20}" class="s" font-size="15" fill="${cor.mute}" text-anchor="end">experiência, projetos e prints</text>
</g>
</svg>
`;
}

// Título de seção como no portfólio: só o título gigante na letra condensada
const titulos = [
  { arquivo: "codigo", texto: "Onde está o código" },
  { arquivo: "stack", texto: "Minha stack" },
];
const temas = {
  dark: { ink: cor.ink },
  light: { ink: "#03051a" },
};
function titulo({ texto }, t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="100" viewBox="0 0 900 100">
<style>${fontesTitulo}</style>
<text x="0" y="88" class="d" font-size="92" fill="${t.ink}">${esc(texto)}</text>
</svg>
`;
}

async function main() {
  const numeros = await buscarNumeros();
  fs.writeFileSync(path.join(raiz, "banner.svg"), banner(numeros));
  fs.mkdirSync(path.join(raiz, "titulos"), { recursive: true });
  for (const item of titulos) {
    for (const [nome, t] of Object.entries(temas)) {
      fs.writeFileSync(path.join(raiz, "titulos", `${item.arquivo}-${nome}.svg`), titulo(item, t));
    }
  }
  console.log("imagens geradas:", numeros);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
