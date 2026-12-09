// Gera dark_mode.svg e light_mode.svg, o cartão no topo do README.
// Uso: node cartao/gerar.js
// Com a variável GITHUB_TOKEN, busca no GitHub os números atuais de repositórios e contribuições.
const fs = require("fs");
const path = require("path");

const USUARIO = "vsalescode";
const ascii = fs
  .readFileSync(path.join(__dirname, "foto-ascii.txt"), "utf8")
  .replace(/^﻿/, "")
  .split(/\r?\n/)
  .filter((l, i, a) => i < a.length - 1 || l);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function buscarNumeros() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { repos: "15", contribuicoes: "839" };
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
    contribuicoes: String(data.user.contributionsCollection.contributionCalendar.totalContributions),
  };
}

// Cada linha: título, seção, par chave/valor ou vazia
const linhas = (numeros) => [
  { title: "joao-victor@vsalescode" },
  {},
  { k: "OS", v: "Windows 11 · Docker" },
  { k: "Uptime", v: "programando desde 2020" },
  { k: "Host", v: "Pacatuba, CE · remoto ou híbrido" },
  { k: "Kernel", v: "Java 21 · Spring Boot" },
  { k: "IDE", v: "VS Code" },
  { k: "Formação", v: "Eng. de Software · UNINTER" },
  {},
  { k: "Languages.Programming", v: "Java, TypeScript, Python, SQL" },
  { k: "Languages.Real", v: "Português, Inglês, Espanhol" },
  {},
  { k: "Stack.Backend", v: "Spring Boot, Node.js, PostgreSQL" },
  { k: "Stack.Testes", v: "JUnit, Testcontainers, CI" },
  { k: "Status", v: "disponível p/ estágio ou júnior" },
  {},
  { section: "Projetos" },
  { k: "Mini ERP", v: "Java 21, Spring Boot, PostgreSQL" },
  { k: "Nilo", v: "Electron, WebRTC, Socket.IO" },
  { k: "AppyFlow", v: "Next.js, Prisma, PostgreSQL" },
  { k: "API Vendas BI", v: "Spring Boot, views no PostgreSQL" },
  {},
  { section: "Experiência" },
  { k: "Hiwis", v: "estágio em dev e IA · 2026" },
  { k: "Freelancer", v: "sites, bots e APIs · 2020–2025" },
  {},
  { section: "Contato" },
  { k: "Email", v: "vsalescode@gmail.com" },
  { k: "LinkedIn", v: "vsalescode" },
  { k: "Portfólio", v: "portfolio-vsalescode.vercel.app" },
  {},
  { section: "GitHub Stats" },
  { k: "Repos", v: numeros.repos, k2: "Contribuições", v2: numeros.contribuicoes },
];

const temas = {
  dark: { bg: "#161b22", text: "#c9d1d9", key: "#ffa657", value: "#a5d6ff", cc: "#616e7f", art: "#b893ff" },
  light: { bg: "#f6f8fa", text: "#24292f", key: "#953800", value: "#0a3069", cc: "#c2cfde", art: "#7c3aed" },
};
const W = 62; // largura da coluna de informações, em caracteres
const LH = 20, FS = 15, CW = 8.25; // altura de linha, fonte e largura de um caractere das informações
const AFS = 12, ALH = 13.5, ACW = 6.6; // o mesmo para a arte da foto
const artX = 22, infoX = artX + 72 * ACW + 30, top = 34;

function linhaInfo(l) {
  if (l.title) return `<tspan class="key">${esc(l.title)}</tspan> <tspan class="cc">${"—".repeat(W - l.title.length - 1)}</tspan>`;
  if (l.section) return `<tspan class="cc">— </tspan><tspan class="text">${esc(l.section)}</tspan> <tspan class="cc">${"—".repeat(W - l.section.length - 3)}</tspan>`;
  if (l.k2) {
    const metade = (k, v, w) => `<tspan class="key">${esc(k)}</tspan>:<tspan class="cc"> ${".".repeat(Math.max(1, w - k.length - v.length - 3))} </tspan><tspan class="value">${esc(v)}</tspan>`;
    return `<tspan class="cc">. </tspan>${metade(l.k, l.v, 27)}<tspan class="cc"> | </tspan>${metade(l.k2, l.v2, 28)}`;
  }
  if (l.k) {
    const pontos = Math.max(1, W - 2 - l.k.length - 1 - l.v.length - 2);
    return `<tspan class="cc">. </tspan><tspan class="key">${esc(l.k)}</tspan>:<tspan class="cc"> ${".".repeat(pontos)} </tspan><tspan class="value">${esc(l.v)}</tspan>`;
  }
  return "";
}

async function main() {
  const numeros = await buscarNumeros();
  const info = linhas(numeros);
  const artTop = top + Math.max(0, Math.round(((info.length - 1) * LH - (ascii.length - 1) * ALH) / 2));
  const height = Math.max(artTop + ascii.length * ALH, top + info.length * LH) + 24;
  const width = Math.ceil(infoX + W * CW + 24);
  for (const [nome, t] of Object.entries(temas)) {
    const arte = ascii.map((l, i) => `<tspan x="${artX}" y="${artTop + i * ALH}">${esc(l)}</tspan>`).join("\n");
    const inf = info.map((l, i) => `<tspan x="${infoX}" y="${top + i * LH}">${linhaInfo(l)}</tspan>`).join("\n");
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" font-family="ConsolasFallback,Consolas,'Courier New',monospace" width="${width}px" height="${height}px" font-size="${FS}px">
<style>
.key {fill: ${t.key};}
.value {fill: ${t.value};}
.cc {fill: ${t.cc};}
.text {fill: ${t.text};}
text, tspan {white-space: pre;}
</style>
<rect width="${width}px" height="${height}px" fill="${t.bg}" rx="15"/>
<text x="${artX}" y="${top}" fill="${t.art}" font-size="${AFS}px" class="ascii" xml:space="preserve">
${arte}
</text>
<text x="${infoX}" y="${top}" fill="${t.text}" xml:space="preserve">
${inf}
</text>
</svg>
`;
    fs.writeFileSync(path.join(__dirname, "..", `${nome}_mode.svg`), svg);
  }
  console.log("cartão gerado:", numeros);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
