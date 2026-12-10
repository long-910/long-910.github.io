---
title: VS Code Extensions
description: VS Code extensions by long-kudo — Claude Status and View Charset.
---

<div id="lang-switch" style="margin-bottom:1.5rem">
  <button id="btn-en" onclick="switchLang('en')" style="margin-right:.5rem;padding:.3rem .8rem;border-radius:4px;border:2px solid;cursor:pointer">🇺🇸 English</button>
  <button id="btn-ja" onclick="switchLang('ja')" style="margin-right:.5rem;padding:.3rem .8rem;border-radius:4px;border:1px solid;cursor:pointer">🇯🇵 日本語</button>
  <button id="btn-zh" onclick="switchLang('zh')" style="padding:.3rem .8rem;border-radius:4px;border:1px solid;cursor:pointer">🇨🇳 中文</button>
</div>

<div id="content-en" class="lang-content" markdown="1">

This is the official website of VS Code publisher **long-kudo**.

[View all extensions on Visual Studio Marketplace →](https://marketplace.visualstudio.com/publishers/long-kudo)

---

## VSCode Claude Status

**[Install on Marketplace](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status)**

**VSCode Claude Status** displays your Claude AI session status directly in the VS Code status bar, so you can monitor your connection state without leaving the editor.

<img src="/assets/img/extensions/claude-status-webview.png"
     alt="VSCode Claude Status — WebView panel showing Claude session details"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:1rem 0 .5rem"
     onerror="this.style.display='none'">

<img src="/assets/img/extensions/claude-status-statusbar.png"
     alt="VSCode Claude Status — Claude session status shown in the VS Code status bar"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:.5rem 0 1rem"
     onerror="this.style.display='none'">

### Features

- Displays Claude session status in the VS Code status bar
- Updates in real time as your session changes
- Lightweight — minimal resource usage
- No unnecessary permissions required

### How to Install and Use

1. Open VS Code and go to the Extensions panel (`Ctrl+Shift+X`)
2. Search for **"Claude Status"** or open the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status) directly
3. Click **Install**
4. The Claude status indicator will appear automatically in the status bar

---

## VSCode BinSleuth

**[Install on Marketplace](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth)**

**VSCode BinSleuth** brings binary analysis into VS Code: a section map, an entropy heatmap and security flags for binary files, without leaving the editor.

### Features

- **Section Map** — how each section contributes to the file size; click a section to jump to its offset
- **Section Heatmap** — size and Shannon entropy of every section (high entropy suggests packed or encrypted data)
- **Security flags** — NX, PIE, RELRO, stack canary, FORTIFY and strip status, with a 0–100 security score
- **Dangerous symbol detection** — lists imports in high-risk categories (shell execution, network I/O, memory manipulation)
- Export a report as Markdown, JSON or CSV
- Runs locally through a Rust bridge — **no network calls, no telemetry**

### How to Install and Use

1. Open VS Code and go to the Extensions panel (`Ctrl+Shift+X`)
2. Search for **"BinSleuth"** or open the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth) directly
3. Click **Install**
4. Open a binary file (or right-click it in the Explorer) to analyze it

---

## VSCode View Charset

**[Install on Marketplace](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset)**

**VSCode View Charset** shows the character encoding of the currently open file in the VS Code status bar. Essential for multilingual projects and legacy codebases where encoding issues are common.

### Features

- Detects and displays file encoding (charset) in the status bar
- Supports many encodings including UTF-8, Shift-JIS, EUC-JP, and others
- Zero configuration — works out of the box
- Lightweight and fast

### How to Install and Use

1. Open VS Code and go to the Extensions panel (`Ctrl+Shift+X`)
2. Search for **"View Charset"** or open the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset) directly
3. Click **Install**
4. Open any file — the character encoding will appear automatically in the status bar

---

## About the Publisher

| | |
|---|---|
| Publisher | **long-kudo** |
| Official site | [https://910.jp](https://910.jp) |
| Marketplace | [marketplace.visualstudio.com/publishers/long-kudo](https://marketplace.visualstudio.com/publishers/long-kudo) |
| Privacy Policy | [/privacy-policy/](/privacy-policy/) |

</div>

<div id="content-ja" class="lang-content" style="display:none" markdown="1">

本サイト（https://910.jp）は、VS Code publisher **long-kudo** の公式サイトです。

[Visual Studio Marketplace で全拡張機能を見る →](https://marketplace.visualstudio.com/publishers/long-kudo)

---

## VSCode Claude Status

**[Marketplace からインストール](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status)**

**VSCode Claude Status** は、Claude AI のセッション状態を VS Code のステータスバーに表示する軽量拡張機能です。エディタを離れることなく、Claude の接続状態をリアルタイムで確認できます。

<img src="/assets/img/extensions/claude-status-webview.png"
     alt="VSCode Claude Status — Claude セッション詳細を表示する WebView パネル"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:1rem 0 .5rem"
     onerror="this.style.display='none'">

<img src="/assets/img/extensions/claude-status-statusbar.png"
     alt="VSCode Claude Status — VS Code ステータスバーに Claude の状態を表示"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:.5rem 0 1rem"
     onerror="this.style.display='none'">

### 主な機能

- Claude のセッション状態をステータスバーに表示
- リアルタイムで状態を更新
- 軽量・低リソース使用
- 不要なパーミッション不要

### インストールと使い方

1. VS Code の拡張機能パネル（`Ctrl+Shift+X`）を開く
2. **「Claude Status」** で検索するか、[Marketplace ページ](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status) を直接開く
3. **インストール** をクリック
4. ステータスバーに Claude の状態が自動的に表示されます

---

## VSCode BinSleuth

**[Marketplace からインストール](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth)**

**VSCode BinSleuth** は、バイナリファイルのセクション構成・エントロピー・セキュリティフラグを VS Code 内で可視化する拡張機能です。

### 主な機能

- **セクションマップ** — 各セクションがファイルサイズに占める割合。クリックでそのオフセットへ移動
- **セクションヒートマップ** — 全セクションのサイズとエントロピー（高エントロピーはパック・暗号化の可能性）
- **セキュリティフラグ** — NX / PIE / RELRO / スタックカナリア / FORTIFY / ストリップの有無と 0〜100 のセキュリティスコア
- **危険なシンボルの検出** — シェル実行・ネットワーク I/O・メモリ操作など、リスクの高いカテゴリのインポートを一覧表示
- レポートを Markdown / JSON / CSV で書き出し
- 解析は Rust 製のブリッジでローカル実行 — **ネットワーク通信・テレメトリなし**

### インストールと使い方

1. VS Code の拡張機能パネル（`Ctrl+Shift+X`）を開く
2. **「BinSleuth」** で検索するか、[Marketplace ページ](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth) を直接開く
3. **インストール** をクリック
4. バイナリファイルを開く（またはエクスプローラーで右クリック）と解析結果が表示されます

---

## VSCode View Charset

**[Marketplace からインストール](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset)**

**VSCode View Charset** は、現在開いているファイルの文字コード（エンコーディング）を VS Code のステータスバーに表示する拡張機能です。多言語プロジェクトやレガシーシステムでの文字化け調査に役立ちます。

### 主な機能

- ファイルの文字コードをステータスバーに表示
- UTF-8、Shift-JIS、EUC-JP など多数のエンコーディングに対応
- 設定不要 — インストールするだけで動作
- 軽量・高速

### インストールと使い方

1. VS Code の拡張機能パネル（`Ctrl+Shift+X`）を開く
2. **「View Charset」** で検索するか、[Marketplace ページ](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset) を直接開く
3. **インストール** をクリック
4. ファイルを開くと、文字コードが自動的にステータスバーに表示されます

---

## Publisher 情報

| | |
|---|---|
| Publisher | **long-kudo** |
| 公式サイト | [https://910.jp](https://910.jp) |
| Marketplace | [marketplace.visualstudio.com/publishers/long-kudo](https://marketplace.visualstudio.com/publishers/long-kudo) |
| プライバシーポリシー | [/privacy-policy/](/privacy-policy/) |

</div>

<div id="content-zh" class="lang-content" style="display:none" markdown="1">

本网站（https://910.jp）是 VS Code 发布者 **long-kudo** 的官方网站。

[在 Visual Studio Marketplace 查看全部扩展 →](https://marketplace.visualstudio.com/publishers/long-kudo)

---

## VSCode Claude Status

**[在 Marketplace 安装](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status)**

**VSCode Claude Status** 可直接在 VS Code 状态栏中显示 Claude AI 的会话状态，让您无需离开编辑器即可实时监控连接状态。

<img src="/assets/img/extensions/claude-status-webview.png"
     alt="VSCode Claude Status — 显示 Claude 会话详情的 WebView 面板"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:1rem 0 .5rem"
     onerror="this.style.display='none'">

<img src="/assets/img/extensions/claude-status-statusbar.png"
     alt="VSCode Claude Status — VS Code 状态栏中显示的 Claude 状态"
     style="max-width:100%;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.2);margin:.5rem 0 1rem"
     onerror="this.style.display='none'">

### 主要功能

- 在状态栏中实时显示 Claude 会话状态
- 会话变化时自动更新
- 轻量级 — 资源占用极少
- 无需额外权限

### 安装与使用

1. 打开 VS Code，进入扩展面板（`Ctrl+Shift+X`）
2. 搜索 **"Claude Status"**，或直接打开 [Marketplace 页面](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status)
3. 点击 **安装**
4. Claude 状态指示器将自动出现在状态栏中

---

## VSCode BinSleuth

**[在 Marketplace 安装](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth)**

**VSCode BinSleuth** 在 VS Code 中可视化 二进制文件的节区结构、熵值和安全标志。

### 主要功能

- **节区图** — 各节区占文件大小的比例，点击即可跳转到对应偏移
- **节区热力图** — 所有节区的大小与香农熵（高熵可能表示加壳或加密）
- **安全标志** — NX / PIE / RELRO / 栈保护 / FORTIFY / 符号剥离状态及 0–100 安全评分
- **危险符号检测** — 列出 Shell 执行、网络 I/O、内存操作等高风险类别的导入
- 可将报告导出为 Markdown / JSON / CSV
- 通过 Rust 桥接程序在本地运行 — **无网络请求，无遥测**

### 安装与使用

1. 打开 VS Code 扩展面板（`Ctrl+Shift+X`）
2. 搜索 **"BinSleuth"**，或直接打开 [Marketplace 页面](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-binsleuth)
3. 点击 **安装**
4. 打开二进制文件（或在资源管理器中右键）即可查看分析结果

---

## VSCode View Charset

**[在 Marketplace 安装](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset)**

**VSCode View Charset** 在 VS Code 状态栏中显示当前文件的字符编码，对多语言项目和遗留代码库中的编码问题排查非常实用。

### 主要功能

- 在状态栏中检测并显示文件字符编码
- 支持 UTF-8、Shift-JIS、EUC-JP 等多种编码格式
- 零配置 — 安装即用
- 轻量快速

### 安装与使用

1. 打开 VS Code，进入扩展面板（`Ctrl+Shift+X`）
2. 搜索 **"View Charset"**，或直接打开 [Marketplace 页面](https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-view-charset)
3. 点击 **安装**
4. 打开任意文件 — 字符编码将自动显示在状态栏中

---

## 发布者信息

| | |
|---|---|
| 发布者 | **long-kudo** |
| 官方网站 | [https://910.jp](https://910.jp) |
| Marketplace | [marketplace.visualstudio.com/publishers/long-kudo](https://marketplace.visualstudio.com/publishers/long-kudo) |
| 隐私政策 | [/privacy-policy/](/privacy-policy/) |

</div>

<script>
var LANGS = ['en', 'ja', 'zh'];
function switchLang(lang) {
  LANGS.forEach(function(l) {
    document.getElementById('content-' + l).style.display = 'none';
    var btn = document.getElementById('btn-' + l);
    btn.style.borderWidth = '1px';
    btn.style.fontWeight  = 'normal';
  });
  document.getElementById('content-' + lang).style.display = 'block';
  var active = document.getElementById('btn-' + lang);
  active.style.borderWidth = '2px';
  active.style.fontWeight  = 'bold';
  try { localStorage.setItem('extLang', lang); } catch(e) {}
}
(function() {
  var saved = '';
  try { saved = localStorage.getItem('extLang'); } catch(e) {}
  var nav = (navigator.language || '').toLowerCase();
  var detected = nav.startsWith('zh') ? 'zh' : nav.startsWith('ja') ? 'ja' : 'en';
  switchLang(saved || detected);
})();
</script>
