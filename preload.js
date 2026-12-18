// =============================================================
// preload.js — a "ponte segura" entre a barra de título e o
// processo principal. Só é usado pela barra de título do app;
// a página do Chess.com NÃO recebe preload nem scripts.
// Disponível na tela como "window.checkmate".
// =============================================================
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('checkmate', {
  obterEstado: () => ipcRenderer.invoke('estado:obter'),
  aoMudarEstado: (funcao) => {
    ipcRenderer.on('estado', (_evento, estado) => funcao(estado));
  },
  fixar: () => ipcRenderer.send('janela:fixar'),
  opacidade: () => ipcRenderer.send('janela:opacidade'),
  minimizar: () => ipcRenderer.send('janela:minimizar'),
  fechar: () => ipcRenderer.send('janela:fechar'),
});
