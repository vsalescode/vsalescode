// Gera perfil/retrato-pontos.jpg: a foto virada em pontos turquesa, igual ao topo do portfólio.
// Roda uma vez na máquina (precisa do Playwright): node perfil/retrato.js <caminho-do-playwright> <foto.jpg>
const fs = require("fs");
const path = require("path");
const [pwPath, foto] = process.argv.slice(2);
const { chromium } = require(pwPath);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 } });
  const data = `data:image/jpeg;base64,${fs.readFileSync(foto).toString("base64")}`;
  await p.setContent(`<canvas id="c" width="900" height="900"></canvas>`);
  const png = await p.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const size = 380;
    const read = document.createElement("canvas");
    read.width = read.height = size;
    const rctx = read.getContext("2d");
    rctx.drawImage(img, 0, 0, size, size);
    const px = rctx.getImageData(0, 0, size, size).data;
    const smooth = (a, b, x) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const c = document.getElementById("c");
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#03051a";
    ctx.fillRect(0, 0, 900, 900);
    ctx.globalCompositeOperation = "lighter";
    const scale = 900 / size;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const raw = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
        const l = smooth(0.04, 0.5, raw);
        const edge = smooth(0, 0.12, x / size) * smooth(0, 0.12, 1 - x / size) * smooth(0, 0.25, 1 - y / size);
        const keep = Math.pow(smooth(0.05, 0.6, l), 0.7) * edge;
        const copies = 1;
        for (let k = 0; k < copies; k++) {
          if (Math.random() > keep * 0.62 + 0.01 * edge) continue;
          const X = (x + Math.random() - 0.5) * scale;
          const Y = (y + Math.random() - 0.5) * scale;
          const lum = l * edge;
          const r = 0.55 + lum * 0.65;
          // turquesa nos meios-tons, quase branco nas partes claras
          const w = smooth(0.65, 1, lum) * 0.45;
          const cr = Math.round(47 * (1 - w) + 225 * w);
          const cg = Math.round(196 * (1 - w) + 255 * w);
          const cb = Math.round(192 * (1 - w) + 255 * w);
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${0.3 + lum * 0.5})`;
          ctx.beginPath();
          ctx.arc(X, Y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return c.toDataURL("image/jpeg", 0.86);
  }, data);
  fs.writeFileSync(path.join(__dirname, "retrato-pontos.jpg"), Buffer.from(png.split(",")[1], "base64"));
  console.log("retrato gerado");
  await b.close();
})();
