// =============================================================
// scripts/gerar-icone.js — desenha o ícone do Check Mate (um rei
// minimalista) e gera assets/icone.ico + assets/icone.png.
// Uso: npm run icone   (roda dentro do Electron, sem dependências)
// =============================================================
'use strict';

const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const TAMANHOS = [16, 24, 32, 48, 64, 128, 256];
const PASTA = path.join(__dirname, '..', 'assets');

// Rei estilizado: cruz, coroa larga que afunila, gola e base,
// em dourado sobre um quadrado escuro de cantos arredondados.
const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b303c"/>
      <stop offset="1" stop-color="#171a21"/>
    </linearGradient>
    <linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3d488"/>
      <stop offset="1" stop-color="#d9a945"/>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="240" height="240" rx="52" fill="url(#fundo)"/>
  <g fill="url(#ouro)">
    <rect x="119" y="30" width="18" height="50" rx="4"/>
    <rect x="103" y="44" width="50" height="17" rx="4"/>
    <path d="M66 98q62-34 124 0l-22 74H88z" stroke="url(#ouro)" stroke-width="8" stroke-linejoin="round"/>
    <rect x="82" y="180" width="92" height="16" rx="5"/>
    <rect x="66" y="204" width="124" height="22" rx="7"/>
  </g>
</svg>`;

// ICO com imagens PNG dentro (aceito pelo Windows Vista em diante)
function montarIco(pngs) {
  const cabecalho = Buffer.alloc(6);
  cabecalho.writeUInt16LE(0, 0);
  cabecalho.writeUInt16LE(1, 2);
  cabecalho.writeUInt16LE(pngs.length, 4);
  const entradas = [];
  let deslocamento = 6 + 16 * pngs.length;
  for (const { tamanho, dados } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 0);
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(dados.length, 8);
    e.writeUInt32LE(deslocamento, 12);
    deslocamento += dados.length;
    entradas.push(e);
  }
  return Buffer.concat([cabecalho, ...entradas, ...pngs.map((p) => p.dados)]);
}

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  // Uma página só: o SVG vira imagem e é desenhado num canvas em cada tamanho
  const janela = new BrowserWindow({ show: false });
  await janela.loadURL('about:blank');
  const urlSvg = `data:image/svg+xml;base64,${Buffer.from(SVG).toString('base64')}`;
  const resultado = await janela.webContents.executeJavaScript(`
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onerror = () => reject(new Error('SVG inválido'));
      img.onload = () => resolve(${JSON.stringify(TAMANHOS)}.map((t) => {
        const c = document.createElement('canvas');
        c.width = t; c.height = t;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, t, t);
        return c.toDataURL('image/png').split(',')[1];
      }));
      img.src = ${JSON.stringify(urlSvg)};
    })`);
  janela.destroy();
  const pngs = TAMANHOS.map((tamanho, i) => ({ tamanho, dados: Buffer.from(resultado[i], 'base64') }));
  fs.mkdirSync(PASTA, { recursive: true });
  fs.writeFileSync(path.join(PASTA, 'icone.ico'), montarIco(pngs));
  fs.writeFileSync(path.join(PASTA, 'icone.png'), pngs[pngs.length - 1].dados);
  fs.writeFileSync(path.join(PASTA, 'icone.svg'), SVG.trim() + '\n');
  console.log('Ícone gerado em', PASTA);
  app.quit();
});
