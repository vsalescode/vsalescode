// Gera as imagens do README no visual do portfólio (vsalescode.pages.dev):
// - img/banner.svg: retrato, o logo "joão victor sales." e os números do GitHub
// - img/titulos/<nome>-dark.svg e -light.svg: títulos das seções na mesma letra do site
// Uso: node perfil/gerar.js
// Com a variável GITHUB_TOKEN, busca no GitHub os números atuais de repositórios e contribuições.
const fs = require("fs");
const path = require("path");

const USUARIO = "vsalescode";
const raiz = path.join(__dirname, "img");
const b64 = (arquivo) => fs.readFileSync(path.join(__dirname, arquivo)).toString("base64");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// A fonte vai dentro do SVG: o GitHub mostra o SVG como imagem e não carrega nada de fora.
// JetBrains Mono (licença OFL em fontes/OFL-jetbrains-mono.txt), a mesma letra do portfólio.
const fonte = `
@font-face { font-family: "JB"; font-weight: 100 800; src: url(data:font/woff2;base64,${b64("fontes/jetbrains-mono.woff2")}) format("woff2"); }
text { font-family: "JB", Consolas, "Courier New", monospace; }`;

// Mesmas cores do site
const cor = {
  papel: "#f6f4ef",
  estoque: "#ede9e0",
  linha: "#ddd7cb",
  ink: "#1b2333",
  ink2: "#2c3546",
  mute: "#545c6c",
  verde: "#0f766e",
  vivo: "#16a34a",
};

// Na letra mono cada caractere avança 0,6em; com o espaçamento de -0,05em do logo, 0,55em.
const larguraLogo = (texto, tamanho) => texto.length * 0.55 * tamanho;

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
  // Mesmo desenho da imagem de compartilhamento do site, com os números do GitHub no lugar da stack
  const W = 1200;
  const H = 500;
  const x = 460;
  const logo = 84;
  const fimSales = x + larguraLogo("sales", logo) + 0.04 * logo;
  const retrato = b64("retrato.jpg");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${fonte}</style>
<defs>
  <clipPath id="borda"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  <clipPath id="foto"><rect x="50" y="100" width="300" height="300" rx="20"/></clipPath>
</defs>
<g clip-path="url(#borda)">
  <rect width="${W}" height="${H}" fill="${cor.papel}"/>
  <rect width="400" height="${H}" fill="${cor.estoque}"/>
  <line x1="400" y1="0" x2="400" y2="${H}" stroke="${cor.linha}" stroke-width="2"/>
  <image href="data:image/jpeg;base64,${retrato}" x="50" y="100" width="300" height="300" clip-path="url(#foto)"/>

  <text x="${x}" y="76" font-size="16" letter-spacing="2.5" fill="${cor.mute}">GITHUB.COM/${USUARIO.toUpperCase()} · PACATUBA, CE</text>

  <text x="${x}" y="166" font-size="${logo}" font-weight="800" letter-spacing="${-0.05 * logo}" fill="${cor.ink}">joão victor</text>
  <text x="${x}" y="${166 + 0.92 * logo}" font-size="${logo}" font-weight="800" letter-spacing="${-0.05 * logo}" fill="${cor.ink}">sales</text>
  <rect x="${fimSales}" y="${166 + 0.92 * logo - 0.2 * logo}" width="${0.2 * logo}" height="${0.2 * logo}" rx="3" fill="${cor.verde}"/>

  <text x="${x}" y="300" font-size="28" fill="${cor.ink2}">Desenvolvedor Backend</text>
  <circle cx="${x + 7}" cy="336" r="7" fill="${cor.vivo}"/>
  <text x="${x + 24}" y="343" font-size="20" font-weight="800" fill="${cor.verde}">Disponível · estágio ou júnior</text>

  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="17" fill="none" stroke="${cor.linha}" stroke-width="2"/>
  <line x1="${x}" y1="384" x2="${W - 48}" y2="384" stroke="${cor.linha}" stroke-width="2"/>
  <text x="${x}" y="440" font-size="40" font-weight="800" fill="${cor.ink}">${esc(numeros.repos)}</text>
  <text x="${x}" y="468" font-size="16" fill="${cor.mute}">repositórios públicos</text>
  <text x="${x + 240}" y="440" font-size="40" font-weight="800" fill="${cor.ink}">${esc(numeros.contribuicoes)}</text>
  <text x="${x + 240}" y="468" font-size="16" fill="${cor.mute}">contribuições em 12 meses</text>
  <text x="${W - 84}" y="434" font-size="24" font-weight="800" fill="${cor.verde}" text-anchor="end">Ver o portfólio</text>
  <path d="M${W - 72} 434 L${W - 52} 414 M${W - 68} 414 L${W - 52} 414 L${W - 52} 430" fill="none" stroke="${cor.verde}" stroke-width="3.4" stroke-linecap="square"/>
  <text x="${W - 48}" y="468" font-size="16" fill="${cor.mute}" text-anchor="end">vsalescode.pages.dev</text>
</g>
</svg>
`;
}

// Título de seção: o quadradinho verde-azulado do site e o título na letra mono
const titulos = [
  { arquivo: "codigo", texto: "Onde está o código" },
  { arquivo: "stack", texto: "Minha stack" },
  { arquivo: "certificacoes", texto: "Certificações" },
];
const temas = {
  dark: { ink: "#e6edf3", quadrado: "#2dd4bf" },
  light: { ink: cor.ink, quadrado: cor.verde },
};
function titulo({ texto }, t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="64" viewBox="0 0 900 64">
<style>${fonte}</style>
<rect x="2" y="25" width="18" height="18" rx="3" fill="${t.quadrado}"/>
<text x="36" y="46" font-size="34" font-weight="800" letter-spacing="-1" fill="${t.ink}">${esc(texto)}</text>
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
