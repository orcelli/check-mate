<p align="center">
  <img src="assets/icone.png" alt="" width="96">
</p>

<h1 align="center">Check Mate</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Português</b>
</p>

<p align="center">
  Jogue no <b>Chess.com</b> numa janelinha que fica <b>sempre por cima</b> das outras, enquanto você usa o PC.
</p>

<!-- download -->
<p align="center">
  <a href="https://github.com/Orcelli/check-mate/releases/latest/download/Check-Mate-Windows-x64.exe"><img alt="Baixar para Windows" src="https://img.shields.io/badge/Baixar_para_Windows-x64_·_exe-2b6fd6?style=for-the-badge&logo=windows&logoColor=white"></a>
  <a href="https://github.com/Orcelli/check-mate/releases/latest"><img alt="Versão mais recente" src="https://img.shields.io/github/v/release/Orcelli/check-mate?style=for-the-badge&label=vers%C3%A3o&color=1b2233"></a>
</p>

<p align="center">Gratuito, de código aberto, sem instalação: é um único <code>.exe</code>.</p>
<!-- /download -->

<p align="center">
  <img src="docs/images/check-mate.jpg" alt="Check Mate: o Chess.com numa janela pequena e sempre no topo" width="360">
</p>

## O que ele faz

- **Sempre no topo**: a janela fica na frente de tudo. Desligue no botão de pin ou com **Ctrl+Alt+P**.
- **Some e volta num atalho**: **Ctrl+Alt+C** esconde e mostra a janela de qualquer lugar.
- **Transparência**: 100%, 90%, 80% ou 70%, pelo botão da barra ou com **Ctrl+Alt+O**.
- **Login salvo**: entre uma vez e continue logado nas próximas vezes.
- **Lembra o lugar**: tamanho e posição ficam salvos. Na primeira vez abre pequena (480×620) no canto inferior direito.
- **Fica na bandeja**: o X esconde a janela na bandeja do sistema, em vez de fechar. O menu da bandeja tem Mostrar/Esconder, Sempre no topo, Opacidade, Iniciar com o Windows e Sair.
- **Links externos** abrem no seu navegador, não dentro do app.

## Fair play

O Check Mate é **só uma janela para o site**. Ele não tem engine, análise, sugestão de lances nem leitura do tabuleiro, e não injeta nenhum script na página. É como abrir o Chess.com numa janela pequena do Chrome. Por dentro ele usa o Chromium, o mesmo motor do Chrome.

O Check Mate não é um app oficial e não tem ligação com o Chess.com.

## Como usar

1. Baixe o **[Check-Mate-Windows-x64.exe](https://github.com/Orcelli/check-mate/releases/latest/download/Check-Mate-Windows-x64.exe)**. Coloque ele numa pasta fixa, por exemplo `C:\Apps`.
2. Dê dois cliques para abrir. Não precisa instalar.
3. Se o Windows mostrar **"O Windows protegeu o computador"**, clique em **Mais informações** › **Executar assim mesmo**. Isso aparece porque o app não tem assinatura digital, que é paga. Só acontece na primeira vez.
4. Entre na sua conta do Chess.com e jogue.

Precisa do Windows 10 ou 11 (64 bits).

### Atalhos

Os atalhos funcionam de qualquer lugar, mesmo com o app em segundo plano.

| Atalho | O que faz |
| --- | --- |
| `Ctrl+Alt+C` | Mostra ou esconde a janela |
| `Ctrl+Alt+P` | Liga ou desliga "sempre no topo" |
| `Ctrl+Alt+O` | Troca a opacidade (100% → 90% → 80% → 70%) |

Arraste a janela pela barra de cima. Para fechar o app de vez, use **Sair** no menu da bandeja.

## Para desenvolvedores

```powershell
npm install
npm start        # roda em modo de desenvolvimento
npm run build    # gera dist\Check Mate.exe (portátil)
npm run icone    # redesenha assets\icone.ico a partir do SVG em scripts\gerar-icone.js
```

As configurações ficam em `%APPDATA%\Check Mate\configuracoes.json`. O login fica na sessão persistente `persist:checkmate`.

> **Electron no Node 26:** se `npm start` disser "Electron failed to install correctly", extraia o zip do cache manualmente:
>
> ```powershell
> $zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v*-win32-x64.zip" | Select-Object -First 1
> Remove-Item node_modules\electron\dist -Recurse -Force; Expand-Archive $zip.FullName node_modules\electron\dist
> Set-Content -NoNewline -Encoding ascii node_modules\electron\path.txt 'electron.exe'
> ```

```
main.js            janela, sessão, bandeja, atalhos, configurações
preload.js         ponte segura só para a barra de título
renderer/          barra de título (HTML, CSS, JS)
assets/            ícone (.ico, .png, .svg)
scripts/           gerador do ícone
```

## Licença

MIT
