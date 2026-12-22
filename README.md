<p align="center">
  <img src="assets/icone.png" alt="" width="96">
</p>

<h1 align="center">Check Mate</h1>

<p align="center">
  <b>English</b> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  Play on <b>Chess.com</b> in a small window that stays <b>on top</b> of everything else while you use your PC.
</p>

<!-- download -->
<p align="center">
  <a href="https://github.com/Orcelli/check-mate/releases/latest/download/Check-Mate-Windows-x64.exe"><img alt="Download for Windows" src="https://img.shields.io/badge/Download_for_Windows-x64_·_exe-2b6fd6?style=for-the-badge&logo=windows&logoColor=white"></a>
  <a href="https://github.com/Orcelli/check-mate/releases/latest"><img alt="Latest version" src="https://img.shields.io/github/v/release/Orcelli/check-mate?style=for-the-badge&label=version&color=1b2233"></a>
</p>

<p align="center">Free, open source, nothing to install: it's a single <code>.exe</code>.</p>
<!-- /download -->

<p align="center">
  <img src="docs/images/check-mate.jpg" alt="Check Mate: Chess.com in a small always-on-top window" width="360">
</p>

## What it does

- **Always on top**: the window stays in front of everything. Turn it off with the pin button or **Ctrl+Alt+P**.
- **Hide and show with a shortcut**: **Ctrl+Alt+C** hides and shows the window from anywhere.
- **Transparency**: 100%, 90%, 80% or 70%, from the title bar button or **Ctrl+Alt+O**.
- **Stays signed in**: log in once and you're still logged in next time.
- **Remembers its spot**: size and position are saved. The first time, it opens small (480×620) in the bottom-right corner.
- **Lives in the tray**: the X hides the window to the system tray instead of quitting. The tray menu has Show/Hide, Always on top, Opacity, Start with Windows and Quit.
- **External links** open in your browser, not inside the app.

## Fair play

Check Mate is **just a window for the website**. It has no engine, no analysis, no move suggestions and no board reading, and it injects no scripts into the page. It's like opening Chess.com in a small Chrome window. Inside, it runs on Chromium, the same engine as Chrome.

Check Mate is not an official app and is not affiliated with Chess.com.

## How to use

1. Download **[Check-Mate-Windows-x64.exe](https://github.com/Orcelli/check-mate/releases/latest/download/Check-Mate-Windows-x64.exe)**. Put it in a permanent folder, for example `C:\Apps`.
2. Double-click it. There's nothing to install.
3. If Windows shows **"Windows protected your PC"**, click **More info** › **Run anyway**. This appears because the app has no digital signature (those are paid). It only happens the first time.
4. Sign in to your Chess.com account and play.

Requires Windows 10 or 11 (64-bit).

### Shortcuts

Shortcuts work from anywhere, even with the app in the background.

| Shortcut | What it does |
| --- | --- |
| `Ctrl+Alt+C` | Show or hide the window |
| `Ctrl+Alt+P` | Turn "always on top" on or off |
| `Ctrl+Alt+O` | Change opacity (100% → 90% → 80% → 70%) |

Drag the window by its top bar. To quit the app completely, use **Quit** ("Sair") in the tray menu.

> The app's menus are in Portuguese.

## For developers

```powershell
npm install
npm start        # run in development mode
npm run build    # builds dist\Check Mate.exe (portable)
npm run icone    # redraws assets\icone.ico from the SVG in scripts\gerar-icone.js
```

Settings live in `%APPDATA%\Check Mate\configuracoes.json`. The login lives in the persistent session `persist:checkmate`.

## License

MIT
