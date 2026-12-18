# Check Mate

Uma janela leve para Windows que abre o [Chess.com](https://www.chess.com) e fica **sempre no topo**, pra jogar xadrez enquanto usa o PC.

> O app é só uma janela para o site. Não tem engine, análise, sugestão de lances nem leitura do tabuleiro, e não injeta scripts na página, respeitando a política de fair play do Chess.com.

## Atalhos (globais, funcionam com o app em segundo plano)

| Atalho | Ação |
| --- | --- |
| `Ctrl+Alt+C` | Mostrar / esconder a janela |
| `Ctrl+Alt+P` | Ligar / desligar "sempre no topo" (pin) |
| `Ctrl+Alt+O` | Trocar a opacidade (100% → 90% → 80% → 70%) |

## Barra de título e bandeja

- **Barra de título**: arraste para mover. Botões: pin, transparência, minimizar e fechar.
- **Fechar (X)** esconde na bandeja. Para encerrar, use **Sair** no menu da bandeja.
- **Menu da bandeja**: Mostrar/Esconder, Sempre no topo, Opacidade, Iniciar com o Windows, Recarregar o site, Sair. Um clique no ícone mostra ou esconde a janela.

## O que fica salvo

- **Login**: sessão persistente (`persist:checkmate`). Basta entrar uma vez.
- **Tamanho, posição, pin e opacidade**: em `%APPDATA%\Check Mate\configuracoes.json`.
- Na primeira abertura a janela tem 480×620, no canto inferior direito da tela principal. O tamanho mínimo é 360×420.

Links que não são do chess.com abrem no navegador padrão. As telas de login do Google, Apple e Facebook abrem dentro do app para o login funcionar.

## Rodar e gerar o build

```powershell
npm install
npm start        # rodar em modo de desenvolvimento
npm run build    # gera dist\Check Mate.exe (portátil, não precisa instalar)
npm run icone    # redesenha assets\icone.ico a partir do SVG em scripts\gerar-icone.js
```

> **Electron no Node 26:** se `npm start` disser "Electron failed to install correctly", extraia o zip do cache manualmente:
>
> ```powershell
> $zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v*-win32-x64.zip" | Select-Object -First 1
> Remove-Item node_modules\electron\dist -Recurse -Force; Expand-Archive $zip.FullName node_modules\electron\dist
> Set-Content -NoNewline -Encoding ascii node_modules\electron\path.txt 'electron.exe'
> ```

## Estrutura

```
main.js            janela, sessão, bandeja, atalhos, configurações
preload.js         ponte segura só para a barra de título
renderer/          barra de título (HTML, CSS, JS)
assets/            ícone (.ico, .png, .svg)
scripts/           gerador do ícone
```
