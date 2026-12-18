// =============================================================
// main.js — o "cérebro" do Check Mate (processo principal do Electron)
// -------------------------------------------------------------
// Cuida de: janela sem moldura sempre no topo, barra de título,
// o site do Chess.com numa sessão persistente, posição e tamanho
// salvos, opacidade, atalhos globais, ícone na bandeja e iniciar
// com o Windows.
//
// IMPORTANTE (fair play): o app é só uma janela para o site.
// Nenhum script é injetado na página e nada do tabuleiro é lido.
// =============================================================
'use strict';

const {
  app, BrowserWindow, WebContentsView, Tray, Menu, ipcMain, screen, globalShortcut, shell,
} = require('electron');
const path = require('path');
const fs = require('fs');

// ---------------- Ajustes fáceis de mudar ----------------
const SITE = 'https://www.chess.com';
const LARGURA_INICIAL = 480;
const ALTURA_INICIAL = 620;
const LARGURA_MINIMA = 360;
const ALTURA_MINIMA = 420;
const MARGEM_DA_TELA = 16; // distância do canto inferior direito
const ALTURA_BARRA = 32; // altura da barra de título (igual ao styles.css)
const OPACIDADES = [100, 90, 80, 70]; // em %
const PARTICAO = 'persist:checkmate'; // guarda o login entre aberturas
const ATALHO_PIN = 'CommandOrControl+Alt+P';
const ATALHO_MOSTRAR = 'CommandOrControl+Alt+C';
const ATALHO_OPACIDADE = 'CommandOrControl+Alt+O';
// ----------------------------------------------------------

const ID_DO_APP = 'com.checkmate.janela';
const ICONE = path.join(__dirname, 'assets', 'icone.ico');

// Domínios que abrem dentro do app (o resto vai para o navegador padrão)
function ehDoChess(host) {
  return host === 'chess.com' || host.endsWith('.chess.com');
}

// Telas de login com Google/Apple/Facebook que o Chess.com abre em popup.
// Ficam dentro do app (na mesma sessão) para o login funcionar.
const HOSTS_DE_LOGIN = [
  'accounts.google.com', 'appleid.apple.com', 'www.facebook.com', 'm.facebook.com', 'facebook.com',
];

function hostDe(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function podeAbrirDentro(url) {
  const host = hostDe(url);
  return ehDoChess(host) || HOSTS_DE_LOGIN.includes(host);
}

function abrirNoNavegador(url) {
  if (/^https?:\/\//i.test(url) || /^mailto:/i.test(url)) shell.openExternal(url);
}

let janela = null;
let site = null; // WebContentsView com o Chess.com
let bandeja = null;
let configuracoes = {};
let saindo = false;
let relogioSalvar = null;

// ---------------- Configurações salvas ----------------
function arquivoDeConfiguracoes() {
  return path.join(app.getPath('userData'), 'configuracoes.json');
}

function lerConfiguracoes() {
  try {
    return JSON.parse(fs.readFileSync(arquivoDeConfiguracoes(), 'utf8')) || {};
  } catch {
    return {};
  }
}

function salvarConfiguracoes() {
  try {
    fs.mkdirSync(path.dirname(arquivoDeConfiguracoes()), { recursive: true });
    fs.writeFileSync(arquivoDeConfiguracoes(), JSON.stringify(configuracoes, null, 2));
  } catch (erro) {
    console.error('Não foi possível salvar as configurações:', erro);
  }
}

function opacidadeAtual() {
  return OPACIDADES.includes(configuracoes.opacidade) ? configuracoes.opacidade : 100;
}

function fixadoAtual() {
  return configuracoes.fixado !== false; // ligado por padrão
}

// ---------------- Posição e tamanho ----------------
function limitesPadrao() {
  const area = screen.getPrimaryDisplay().workArea;
  const width = Math.min(LARGURA_INICIAL, area.width);
  const height = Math.min(ALTURA_INICIAL, area.height);
  return {
    x: Math.round(area.x + area.width - width - MARGEM_DA_TELA),
    y: Math.round(area.y + area.height - height - MARGEM_DA_TELA),
    width,
    height,
  };
}

// Válido se a barra de título estiver em alguma tela (monitor pode ter sido removido)
function limitesValidos(l) {
  if (!l || ![l.x, l.y, l.width, l.height].every(Number.isFinite)) return false;
  if (l.width < LARGURA_MINIMA || l.height < ALTURA_MINIMA) return false;
  const px = l.x + Math.min(60, l.width / 2);
  const py = l.y + ALTURA_BARRA / 2;
  return screen.getAllDisplays().some(({ workArea: a }) => (
    px >= a.x && px < a.x + a.width && py >= a.y && py < a.y + a.height
  ));
}

function limitesIniciais() {
  return limitesValidos(configuracoes.limites) ? configuracoes.limites : limitesPadrao();
}

function salvarLimites() {
  if (!janela || janela.isDestroyed() || janela.isMinimized() || janela.isMaximized()) return;
  configuracoes.limites = janela.getBounds();
  salvarConfiguracoes();
}

function salvarLimitesDepois() {
  clearTimeout(relogioSalvar);
  relogioSalvar = setTimeout(salvarLimites, 400);
}

// ---------------- Janela ----------------
function ajustarSite() {
  if (!janela || !site) return;
  const [largura, altura] = janela.getContentSize();
  site.setBounds({ x: 0, y: ALTURA_BARRA, width: largura, height: Math.max(0, altura - ALTURA_BARRA) });
}

function criarJanela() {
  janela = new BrowserWindow({
    ...limitesIniciais(),
    minWidth: LARGURA_MINIMA,
    minHeight: ALTURA_MINIMA,
    frame: false,
    show: false,
    title: 'Check Mate',
    icon: ICONE,
    backgroundColor: '#1b1e26',
    alwaysOnTop: fixadoAtual(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  if (fixadoAtual()) janela.setAlwaysOnTop(true, 'floating');
  janela.setOpacity(opacidadeAtual() / 100);
  janela.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // O site fica numa "view" separada, abaixo da barra de título.
  // Sem preload e sem scripts nossos: a página é exatamente o site.
  site = new WebContentsView({
    webPreferences: {
      partition: PARTICAO,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  janela.contentView.addChildView(site);
  ajustarSite();
  protegerNavegacao(site.webContents);
  site.webContents.loadURL(SITE);

  janela.once('ready-to-show', () => janela.show());
  janela.on('resize', () => { ajustarSite(); salvarLimitesDepois(); });
  janela.on('move', salvarLimitesDepois);
  janela.on('maximize', ajustarSite);
  janela.on('unmaximize', ajustarSite);

  // Fechar no X esconde na bandeja; só "Sair" encerra o app
  janela.on('close', (evento) => {
    salvarLimites();
    if (!saindo) {
      evento.preventDefault();
      janela.hide();
      atualizarMenuDaBandeja();
    }
  });
  janela.on('show', atualizarMenuDaBandeja);
  janela.on('hide', atualizarMenuDaBandeja);
}

// Links fora do chess.com abrem no navegador padrão
function protegerNavegacao(conteudo) {
  conteudo.setWindowOpenHandler(({ url }) => {
    if (hostDe(url) && HOSTS_DE_LOGIN.includes(hostDe(url))) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 500,
          height: 640,
          parent: janela,
          icon: ICONE,
          autoHideMenuBar: true,
          alwaysOnTop: fixadoAtual(),
          webPreferences: { partition: PARTICAO, contextIsolation: true, nodeIntegration: false, sandbox: true },
        },
      };
    }
    if (ehDoChess(hostDe(url))) {
      // Link do chess.com que pediria nova aba: abre na própria janela
      site.webContents.loadURL(url);
    } else {
      abrirNoNavegador(url);
    }
    return { action: 'deny' };
  });

  conteudo.on('will-navigate', (evento, url) => {
    if (!podeAbrirDentro(url)) {
      evento.preventDefault();
      abrirNoNavegador(url);
    }
  });

  // Popups de login também seguem a mesma regra
  conteudo.on('did-create-window', (filha) => protegerNavegacao(filha.webContents));
}

function enviarEstado() {
  if (!janela || janela.isDestroyed()) return;
  janela.webContents.send('estado', { fixado: fixadoAtual(), opacidade: opacidadeAtual() });
}

function mostrar() {
  if (!janela) return;
  if (janela.isMinimized()) janela.restore();
  janela.show();
  janela.focus();
}

function alternarVisibilidade() {
  if (!janela) return;
  if (janela.isVisible() && !janela.isMinimized()) janela.hide();
  else mostrar();
}

function definirFixado(valor) {
  configuracoes.fixado = Boolean(valor);
  salvarConfiguracoes();
  if (janela) {
    if (configuracoes.fixado) janela.setAlwaysOnTop(true, 'floating');
    else janela.setAlwaysOnTop(false);
  }
  enviarEstado();
  atualizarMenuDaBandeja();
}

function definirOpacidade(valor) {
  configuracoes.opacidade = OPACIDADES.includes(valor) ? valor : 100;
  salvarConfiguracoes();
  if (janela) janela.setOpacity(configuracoes.opacidade / 100);
  enviarEstado();
  atualizarMenuDaBandeja();
}

function proximaOpacidade() {
  const i = OPACIDADES.indexOf(opacidadeAtual());
  definirOpacidade(OPACIDADES[(i + 1) % OPACIDADES.length]);
}

// ---------------- Iniciar com o Windows ----------------
function opcoesDeInicializacao() {
  // No .exe portátil, process.execPath aponta para uma pasta temporária;
  // o caminho real do .exe vem em PORTABLE_EXECUTABLE_FILE.
  if (app.isPackaged) {
    return { path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: [] };
  }
  return { path: process.execPath, args: [path.resolve(app.getAppPath())] };
}

function iniciaComWindows() {
  try {
    return app.getLoginItemSettings(opcoesDeInicializacao()).openAtLogin;
  } catch {
    return false;
  }
}

function definirInicioAutomatico(ligar) {
  try {
    app.setLoginItemSettings({ openAtLogin: Boolean(ligar), ...opcoesDeInicializacao() });
  } catch (erro) {
    console.error('Não foi possível ajustar a inicialização com o Windows:', erro);
  }
  atualizarMenuDaBandeja();
}

// ---------------- Bandeja ----------------
function criarBandeja() {
  bandeja = new Tray(ICONE);
  bandeja.setToolTip('Check Mate');
  bandeja.on('click', alternarVisibilidade);
  atualizarMenuDaBandeja();
}

function atualizarMenuDaBandeja() {
  if (!bandeja) return;
  const visivel = janela && janela.isVisible() && !janela.isMinimized();
  bandeja.setContextMenu(Menu.buildFromTemplate([
    { label: visivel ? 'Esconder' : 'Mostrar', accelerator: ATALHO_MOSTRAR, click: alternarVisibilidade },
    { type: 'separator' },
    {
      label: 'Sempre no topo', type: 'checkbox', accelerator: ATALHO_PIN,
      checked: fixadoAtual(), click: (item) => definirFixado(item.checked),
    },
    {
      label: 'Opacidade',
      submenu: OPACIDADES.map((valor) => ({
        label: `${valor}%`, type: 'radio', checked: opacidadeAtual() === valor, click: () => definirOpacidade(valor),
      })),
    },
    {
      label: 'Iniciar com o Windows', type: 'checkbox',
      checked: iniciaComWindows(), click: (item) => definirInicioAutomatico(item.checked),
    },
    { type: 'separator' },
    { label: 'Recarregar o site', click: () => site && site.webContents.reload() },
    { type: 'separator' },
    { label: 'Sair', click: sair },
  ]));
}

function sair() {
  saindo = true;
  app.quit();
}

// ---------------- Atalhos globais ----------------
function registrarAtalhos() {
  const atalhos = [
    [ATALHO_PIN, () => definirFixado(!fixadoAtual())],
    [ATALHO_MOSTRAR, alternarVisibilidade],
    [ATALHO_OPACIDADE, proximaOpacidade],
  ];
  for (const [atalho, acao] of atalhos) {
    try {
      if (!globalShortcut.register(atalho, acao)) {
        console.warn(`Atalho ${atalho} já está em uso por outro programa.`);
      }
    } catch (erro) {
      console.warn(`Não foi possível registrar ${atalho}:`, erro);
    }
  }
}

// ---------------- Comunicação com a barra de título ----------------
ipcMain.handle('estado:obter', () => ({ fixado: fixadoAtual(), opacidade: opacidadeAtual() }));
ipcMain.on('janela:fixar', () => definirFixado(!fixadoAtual()));
ipcMain.on('janela:opacidade', proximaOpacidade);
ipcMain.on('janela:minimizar', () => janela && janela.minimize());
ipcMain.on('janela:fechar', () => janela && janela.close());

// ---------------- Início ----------------
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', mostrar);
  app.setAppUserModelId(ID_DO_APP);

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    configuracoes = lerConfiguracoes();
    criarJanela();
    criarBandeja();
    registrarAtalhos();
  });

  app.on('before-quit', () => {
    saindo = true;
    salvarLimites();
  });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  // Continua rodando na bandeja mesmo sem janelas visíveis
  app.on('window-all-closed', () => {});
}
