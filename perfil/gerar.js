// Gera as imagens do README do perfil (banner e stack), em versão clara e escura.
// Uso: node perfil/gerar.js
// Com a variável GITHUB_TOKEN, busca no GitHub os números atuais de repositórios e contribuições.
const fs = require("fs");
const path = require("path");

const USUARIO = "vsalescode";
const SAIDA = path.join(__dirname, "img");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const SANS = "'Segoe UI',Inter,Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono',Consolas,'Courier New',monospace";

async function buscarNumeros() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { repos: 15, contribuicoes: 847 };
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
    repos: data.user.repositories.totalCount,
    contribuicoes: data.user.contributionsCollection.contributionCalendar.totalContributions,
  };
}

const temas = {
  dark: {
    bg: "#0d1117", painel: "#161b22", borda: "#30363d", texto: "#e6edf3", suave: "#8b949e",
    roxo: "#a78bfa", roxoForte: "#7c3aed", verde: "#3fb950", ciano: "#22d3ee", chip: "#21262d", grade: "#1f2630",
  },
  light: {
    bg: "#ffffff", painel: "#f6f8fa", borda: "#d0d7de", texto: "#1f2328", suave: "#59636e",
    roxo: "#6d28d9", roxoForte: "#7c3aed", verde: "#1a7f37", ciano: "#0e7490", chip: "#eaeef2", grade: "#eef1f4",
  },
};

const svg = (w, h, corpo, t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${SANS}">
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="16" fill="${t.painel}" stroke="${t.borda}"/>
${corpo}
</svg>
`;

// Banner: quem eu sou, o que estou fazendo agora e alguns números
function banner(t, n) {
  const W = 1200, H = 360;
  let pontos = "";
  for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++)
    pontos += `<circle cx="${680 + i * 34}" cy="${40 + j * 46}" r="1.4" fill="${t.grade}"/>`;
  // frases que se revezam, uma de cada vez
  const frases = [
    "Procuro vaga de estágio ou júnior em backend.",
    "Estudo Engenharia de Software na UNINTER.",
    "Programo desde 2020.",
    "Agora estou aprendendo nuvem e mensageria.",
  ];
  const ciclo = frases.length * 3;
  const revezando = frases.map((f, i) => {
    const ini = (i * 3) / ciclo, fim = ((i + 1) * 3) / ciclo, e = 0.3 / ciclo;
    const kt = [0, Math.max(0, ini), Math.min(1, ini + e), Math.max(0, fim - e), Math.min(1, fim), 1]
      .map((v) => v.toFixed(4)).join(";");
    return `<text x="60" y="226" font-size="20" font-family="${MONO}" fill="${t.texto}" opacity="0">${esc(f)}<animate attributeName="opacity" dur="${ciclo}s" repeatCount="indefinite" keyTimes="${kt}" values="0;0;1;1;0;0"/></text>`;
  }).join("\n  ");
  const numeros = [
    { v: "2020", r: "ano em que comecei" },
    { v: String(n.repos), r: "repositórios públicos" },
    { v: String(n.contribuicoes), r: "contribuições no último ano" },
    { v: "1", r: "estágio concluído (Hiwis)" },
  ];
  const cards = numeros.map((c, i) => {
    const x = 720 + (i % 2) * 220, y = 70 + Math.floor(i / 2) * 120;
    return `<g><rect x="${x}" y="${y}" width="200" height="100" rx="14" fill="${t.bg}" stroke="${t.borda}"/>
    <text x="${x + 22}" y="${y + 54}" font-size="34" font-weight="700" fill="${t.roxo}">${esc(c.v)}</text>
    <text x="${x + 22}" y="${y + 80}" font-size="13" fill="${t.suave}">${esc(c.r)}</text></g>`;
  }).join("\n  ");
  const corpo = `
  ${pontos}
  <text x="60" y="84" font-size="16" fill="${t.suave}">Oi, eu sou o</text>
  <text x="60" y="140" font-size="52" font-weight="700" fill="${t.texto}">João Victor Sales</text>
  <text x="60" y="180" font-size="22" fill="${t.roxo}" font-weight="600">Desenvolvedor backend · Java e Node.js</text>
  <text x="60" y="226" font-size="20" font-family="${MONO}" fill="${t.roxo}">&gt;</text>
  <g transform="translate(22,0)">
  ${revezando}
  </g>
  <g transform="translate(60,262)">
    <rect width="300" height="36" rx="18" fill="${t.bg}" stroke="${t.borda}"/>
    <circle cx="22" cy="18" r="6" fill="${t.verde}"><animate attributeName="opacity" values="1;0.25;1" dur="1.8s" repeatCount="indefinite"/></circle>
    <text x="38" y="23" font-size="14" fill="${t.texto}">Disponível para estágio ou júnior</text>
  </g>
  <text x="60" y="326" font-size="14" fill="${t.suave}">Pacatuba (CE) · vagas remotas ou em Fortaleza</text>
  ${cards}`;
  return svg(W, H, corpo, t);
}

// Stack em três colunas
function stack(t) {
  const W = 1200, H = 172;
  const grupos = [
    { titulo: "backend", itens: ["Java 21", "Spring Boot", "Node.js", "TypeScript", "Fastify", "REST"] },
    { titulo: "dados e mensageria", itens: ["PostgreSQL", "Flyway", "MongoDB", "RabbitMQ", "SQL (CTE, views)"] },
    { titulo: "qualidade e operação", itens: ["JUnit", "Jest", "Testcontainers", "Docker", "GitHub Actions", "Prometheus", "Grafana"] },
  ];
  const colW = (W - 64) / 3;
  const corpo = grupos.map((g, gi) => {
    const x0 = 32 + gi * colW;
    let x = x0, y = 86;
    const chips = g.itens.map((s) => {
      const w = Math.round(s.length * 7.6 + 24);
      if (x + w > x0 + colW - 16) { x = x0; y += 40; }
      const c = `<rect x="${x}" y="${y}" width="${w}" height="30" rx="15" fill="${t.chip}"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-size="13" font-family="${MONO}" fill="${t.texto}">${esc(s)}</text>`;
      x += w + 8;
      return c;
    }).join("");
    return `<text x="${x0}" y="56" font-size="13" font-family="${MONO}" fill="${t.roxo}">// ${esc(g.titulo)}</text>${chips}`;
  }).join("\n");
  return svg(W, H, corpo, t);
}

async function main() {
  const n = await buscarNumeros();
  fs.mkdirSync(SAIDA, { recursive: true });
  for (const [modo, t] of Object.entries(temas)) {
    fs.writeFileSync(path.join(SAIDA, `banner-${modo}.svg`), banner(t, n));
    fs.writeFileSync(path.join(SAIDA, `stack-${modo}.svg`), stack(t));
  }
  console.log("imagens geradas:", n);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
