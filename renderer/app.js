// Barra de título: só controla a janela. Não toca no site.
'use strict';

const botaoPin = document.getElementById('pin');
const botaoOpacidade = document.getElementById('opacidade');

function desenhar({ fixado, opacidade }) {
  botaoPin.classList.toggle('ativo', fixado);
  botaoPin.title = fixado ? 'Fixado no topo — clique para soltar (Ctrl+Alt+P)' : 'Fixar no topo (Ctrl+Alt+P)';
  botaoOpacidade.textContent = `${opacidade}%`;
}

botaoPin.addEventListener('click', () => window.checkmate.fixar());
botaoOpacidade.addEventListener('click', () => window.checkmate.opacidade());
document.getElementById('minimizar').addEventListener('click', () => window.checkmate.minimizar());
document.getElementById('fechar').addEventListener('click', () => window.checkmate.fechar());

window.checkmate.aoMudarEstado(desenhar);
window.checkmate.obterEstado().then(desenhar);
