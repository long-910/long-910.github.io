---
layout: post
title: "Claude Code で 3D プリントするモノを設計する——OpenSCAD × Bambu Lab でどこまで自動化できたか"
image:
  path: /assets/img/logos/logo-only.svg
  width: 100%
  height: 100%
  alt: Zenn
category: [Tech]
tags: ["claudecode", "openscad", "3dprinter", "bambulab", "githubactions"]
date: "2026-12-08 09:00"
---


---

この記事は[Zenn](https://zenn.dev/long910/articles/2026-12-08-claude-code-3d-printing)でも公開しています。


![Claude Code で 3D プリントするモノを設計するシステム。会話で依頼→.scad を設計→画像で自己チェック→STL/3MF→.gcode.3mf→送信して印刷。ケース1の伸縮式 LED リングとケース2のねじ蓋ケースのレンダリング](/images/claude-3d-printing/cover.png)

## はじめに

3D プリンタ（Bambu Lab P1S）で印刷する小物（ダーツボード用の LED リングや、ねじ蓋ケースなど）を、**Claude Code に設計させる仕組み**を作りました。

ポイントは「AI に CAD ソフトを操作させる」のではなく、**形をコードで書く CAD（OpenSCAD）を使い、設計からスライスまでをコマンドとリポジトリのルールで固めた**ことです。こうすると Claude は普段のプログラミングと同じように「コードを書く → ビルドする → 結果を見る → 直す」を回せます。

本記事では、実際に作った 2 つのモデルをケースとして、次の 3 点がわかるように整理します。

1. **システム構成**：何がどうつながっているか
2. **どこまで自動化できたか**：工程ごとに「自動 / 半自動 / 手作業」
3. **よかったこと・残った課題**

:::message
本記事の 2 モデルは執筆時点で**試作前（印刷による実物検証の前）**です。「設計〜印刷ファイル生成」までの仕組みと、その過程で Claude がどう動いたかが中心で、印刷結果の評価は含みません。
:::

---

## システム構成

![システム構成図。ユーザーが依頼と実測寸法を渡し、Claude Code が CLAUDE.md のルールに沿って Git リポジトリの .scad を編集。ローカル（macOS）で OpenSCAD CLI が STL/3MF/PNG を、Bambu Studio CLI が .gcode.3mf を dist/ に出力し、Claude は PNG を Read で目視確認。push すると GitHub Actions がビルドし、v* タグで Releases に添付。MakerWorld への投稿とプリンタへの送信は手作業](/images/claude-3d-printing/architecture.png)

登場するのは次の 5 つです。

| 要素 | 役割 |
|------|------|
| **Claude Code** | `.scad`（OpenSCAD のコード）を書く。ビルドした PNG を自分で開いて形を確認する |
| **CLAUDE.md** | 設計ルール。「寸法は推測しない」「公差は変数」「オーバーハング 45° 以内」などを明文化 |
| **OpenSCAD CLI** | `.scad` から STL / 3MF / プレビュー PNG を生成 |
| **Bambu Studio CLI** | STL をスライスして、そのまま送信できる `.gcode.3mf` を作る |
| **GitHub Actions** | push ごとに全モデルをビルド、`v*` タグでリリースに添付 |

操作はすべて `make` に集約しています。

```bash
make new NAME=<名前>            # テンプレートから新規モデル
make fast MODEL=<名前>          # STL のみ（エラー確認用、速い）
make build MODEL=<名前>         # STL / 3MF / PNG / MakerWorld 用 scad
make slice MODEL=<名前> JOB=<ジョブ>   # Bambu Studio CLI で .gcode.3mf まで
make kit MODEL=<名前>           # MakerWorld 投稿キット（zip）
```

### リポジトリ構成

```
3d-models/
├── CLAUDE.md               # Claude 向け作業ルール
├── Makefile
├── lib/common.scad         # 公差・最小壁厚などの共通定数
├── profiles/               # Bambu Studio のプリセットを展開・固定した JSON
├── scripts/                # build.py / slice.py / makerworld_kit.py など
└── models/<名前>/
    ├── <名前>.scad         # 本体（先頭の変数がカスタマイザに出る）
    ├── presets.json        # 部品・寸法違いのセット
    ├── slice.json          # 印刷プレート（ジョブ）の定義
    ├── makerworld.json     # 公開用メタデータ（公開するモデルのみ）
    └── README.md           # 実測寸法・部品表・印刷設定
```

---

## どこまで自動化できたか

先に結論です。工程を 10 個に分けると、**6 工程が自動、2 工程が半自動、2 工程が手作業**になりました。

![どこまで自動化できたかの工程別マップ。1 要件・実測寸法は半自動、2 設計・3 形状チェック・4 寸法バリエーション・5 ビルド・6 スライスは自動、7 印刷開始と 8 実物評価・公差調整は手作業、9 リリースは自動、10 MakerWorld 公開は半自動](/images/claude-3d-printing/automation-map.png)

人の手が残ったのは「**測る**」「**刷る**」「**触って確かめる**」「**投稿する**」の 4 つ。つまり物理世界に触る部分と、公式 API がない外部サービスの部分です。逆に言えば、画面の中で完結する作業はほぼすべて自動化できました。

---

## Claude の設計ループ

自動化の中心は、Claude が毎回同じ手順で設計を進めることです。これは `CLAUDE.md` に作業フローとして書いて固定しています。

![Claude の設計ループ。1 依頼を受ける→2 寸法を表に（不明なら人に質問）→3 .scad を書く→4 make fast→5 make build→6 画像を見る→7 コミット・報告。6 で NG なら 3 に戻って直して再ビルド](/images/claude-3d-printing/claude-loop.png)

`CLAUDE.md` の該当部分を抜粋するとこうなります。

```markdown
## 作業フロー
1. 新規モデルは `make new NAME=<kebab-case>` で `models/<name>/` を作る
2. 取り付け先の**実測寸法**を `models/<name>/README.md` の表に先に書く。
   寸法が不明なら推測で進めずユーザーに聞く
3. `models/<name>/<name>.scad` を書く。調整しそうな値はすべて先頭のカスタマイザ変数にする
4. `make fast` でエラーがないか確認 → `make build` で PNG を出し、
   **Read で画像を見て形状を確認**してから報告する
5. 寸法違いのバリエーションは `presets.json` に追加する（.scad を複製しない）
6. 1モデル1コミット

## 設計ルール
- 公差は `FIT_PRESS / FIT_SLIDE / FIT_LOOSE`、最小壁厚は `WALL_MIN` を使う（数値直書き禁止）
- 原点 = 印刷時にベッドに接する面。そのまま印刷できる向きで出力する
- オーバーハングは 45° 以内。超える場合は面取り・ティアドロップ穴・分割で回避
- 1 層目のエレファントフット対策として、はめあい部の底エッジは 0.3〜0.5mm 面取り
```

特に効いたのは次の 2 つです。

- **「寸法が不明なら推測せず聞く」**：AI に設計させると、それらしい数値で埋めて進めがちです。これを禁止し、代わりに「どこを・どう測るか」を README の表にさせました
- **「画像を見てから報告」**：OpenSCAD はヘッドレスで PNG を出せるので、Claude は Read ツールでそれを開いて形を確認できます。文法エラーがなくても形がおかしい、というミスを報告前に拾えます

公差や壁厚は `lib/common.scad` に定数として置き、数値の直書きを禁止しています。clearance-test（公差テスト片）を刷った結果をここに反映すれば、全モデルのはめあいが一度に変わります。

```scad
// lib/common.scad（抜粋）
WALL_MIN  = 1.2;   // 最小壁厚（ノズル3周分）
FIT_PRESS = 0.10;  // 圧入（片側）
FIT_SLIDE = 0.20;  // スライド・はめ込み（片側）
FIT_LOOSE = 0.35;  // 遊びあり（片側）
EPS       = 0.01;  // 差分演算のはみ出し量
```

---

## ケース1：DARTSLIVE Home 用 伸縮式 LED リング

1 つめは、家庭用ダーツボード（DARTSLIVE Home）に付ける **LED リング**です。依頼は「リングを使うときだけ前に出したい、しまうときはボードに密着させたい」というもの。

設計したのは、**リングを約 16° ひねると最大 80mm 前に出る「ねじり式リンク機構」**です。

![ケース1 DARTSLIVE Home 用伸縮式 LED リング。extend=0 の収納、0.5 の途中、1 の最大展開の 3 状態のレンダリングと、1 アーム分の断面画像（収納・展開）。ボード・クリップ・リンク・リングを色分けし、断面画像で干渉をチェックする](/images/claude-3d-printing/led-ring-mechanism.png)

- ボード外周にクリップ × 4、両端ボールジョイントのリンク × 4 でリングとつなぐ
- 収納時はリンクが外周に沿って寝ており、リングを回すとリンクが起きてリングが前に出る
- 展開量は `extend`（0〜1）というパラメータ 1 つで表現。**途中の状態も同じコードで描ける**

機構ものは「動かしたときにどこかが当たる」のが一番怖いところです。そこで、**1 アーム分を切った断面**を `presets.json` のプレビュー用セットとして登録し、ビルドのたびに収納・展開の両方の断面 PNG が出るようにしました。Claude はこの画像を見て、リンクがクリップやボードに当たっていないかを確認してから報告します。

```json
// presets.json（抜粋）: "preview" で始まるセットは確認用（PNG のみ出力）
"preview-section-folded":   { "part": "section", "extend": "0" },
"preview-section-extended": { "part": "section", "extend": "1" },
"clip":                     { "part": "clip" },
"link":                     { "part": "link" }
```

### 経過：4 バージョンを約 1 時間半で

![ケース1 の経過。v0（23:17）ねじり式リンク機構、寸法は仮値。v0.1（23:35）リングを一回り大きく、MakerWorld 用単一 scad 出力。23:40 既存モデルの記載寸法を反映。v0.2（00:49）LED ケーブルガイドを追加。v0 から v0.2 まで約 1.5 時間](/images/claude-3d-printing/led-ring-timeline.png)

コミット履歴を並べると、こう進みました。

| 時刻 | バージョン | 内容 |
|------|-----------|------|
| 23:17 | v0 | ねじり式リンク機構。寸法は**仮値**と明記 |
| 23:35 | v0.1 | リングを一回り大きく（ボード外縁から 14mm 離して数字にかからないように）、LED 角度を自動計算、MakerWorld 用単一 scad 出力 |
| 23:40 | — | 既存モデルの記載値（直径 565mm・縁厚 27mm）を反映 |
| 00:49 | v0.2 | LED の USB ケーブルをリンク沿いに通すガイドを追加 |

印象的だったのは次の 3 点です。

**1. 仮値で機構を先に検証した**
寸法がそろっていない状態でも、v0 は「仮値」と明記して機構だけ先に作りました。README の実測寸法表には「未」「要確認」が並び、**何を測ればいいかが一目でわかる**状態になっています。

| 箇所 | 変数 | 仮値 [mm] | 実測 |
|---|---|---|---|
| ボード直径 | `board_d` | 565 | 既存モデル記載値 |
| 前ツメがかかってよい幅 | `front_lip` | 6 | **未** |
| 底面のボタン・端子範囲 | `arm_start` | 45° | **未** |
| LED の USB ケーブル外径 | `cable_d` | 3.5 | **3.5（実測）** |

**2. 既存モデルは「数値の事実」だけ参照した**
同じボード向けの既存モデルがリミックス不可のライセンスだったため、Claude は**形状は流用せず、記載されている寸法の数値だけを参照**し、その旨を README に書き残しました。

**3. 後から来た要件にも同じループで対応した**
v0.2 の「ケーブル（実測 3.5mm）を真下のアダプタまで通したい」という要件には、リンク側面の C 形ガイド、リング脚とクリップの結束穴で対応しました。ガイドを左右どちらの側面に付けても**展開 0〜1 の全域で干渉しないこと**を、断面画像で確認しています。

### 部品からスライスまで

部品は 4 種類 × 各 4 個。どの部品を・何個・どのフィラメントで 1 プレートに載せるかを `slice.json` に「ジョブ」として書いておきます。

![部品から印刷プレート（スライスジョブ）へ。clip×4、link×4、ring_segment×4、ring_segment_plain×4 の部品と、slice.json のジョブ proto-1（PLA、公差テスト＋クリップ1個）、proto-2（PETG、リンク＋リング片）、clips（PETG、clip×4＋link×4）、ring-a / ring-b（PETG、リング片を1プレート1枚）。make slice で .gcode.3mf と summary.json を出力](/images/claude-3d-printing/led-ring-plates.png)

```json
{
  "jobs": {
    "proto-1": {
      "_comment": "試作1回目: 公差テスト + クリップ1個（ボードへの嵌合確認）",
      "parts": ["clearance-test/clearance-test", "dartslive-led-ring/dartslive-led-ring-clip"],
      "filament": "pla",
      "overrides": {"wall_loops": "4"}
    },
    "clips": {
      "parts": ["dartslive-led-ring/dartslive-led-ring-clip*4", "dartslive-led-ring/dartslive-led-ring-link*4"],
      "filament": "petg",
      "overrides": {"wall_loops": "4", "sparse_infill_density": "30%"}
    }
  }
}
```

いきなり全部を刷らず、**試作 1（公差＋クリップ 1 個）→ 試作 2（リンク＋短いリング片）→ 本番**とジョブを分けているのもポイントです。直径 600mm 超のリングは 256mm のベッドに載らないので、8 分割してフィラメント片をピンにして接着する構成になっています。

---

## ケース2：パラメトリックねじ蓋ケース

2 つめは、取り付け先のない汎用品として作った**ねじ蓋ケース（screw-jar）**です。こちらは「サイズ違いを量産できる」「MakerWorld でカスタマイズ公開できる」ことを狙いました。

![ケース2 パラメトリックねじ蓋ケース。組立と断面のレンダリング、2条ねじで約半回転・サポート不要・面一デザイン・公差はパラメータ1つの特長、presets.json の default・mini・pill-4・tall の 4 セットのレンダリング、カスタマイザ変数と presets.json の抜粋](/images/claude-3d-printing/screw-jar.png)

ねじのような複雑形状は BOSL2（OpenSCAD のライブラリ）を使ってよい、と `CLAUDE.md` で許可しています。そのうえで、3D プリントの制約を設計に織り込みました。

- **ねじ山は 90° 台形（フランク 45°）**、胴から口への段差も 45° の円錐 → サポート不要
- **2 条ねじ**で約半回転で開閉（条数は `starts` で 1〜4）
- 蓋は天面を下にして印刷。天面に文字を刻印できる（`lid_text`）
- はめあいは `thread_clear` **1 か所だけ**で調整

サイズ違いは `.scad` を複製せず、`presets.json` に 1 セット足すだけです。

```json
"mini":   { "inner_d": "28", "body_h": "25", "pitch": "2.5", "thread_len": "7", "grip_count": "24" },
"pill-4": { "inner_d": "60", "body_h": "25", "compartments": "4" },
"tall":   { "inner_d": "70", "body_h": "110", "wall": "2.4", "thread_len": "11", "grip_count": "48" }
```

`make build` すると、セットごとに `screw-jar-mini.stl / .3mf / .png` のようなファイルが自動で出ます。ねじの形を直せば、全サイズに一度で反映されます。

:::message
OpenSCAD のカスタマイザにパラメータを出すには、`include <common.scad>` を**パラメータ定義の後**に書く必要があります。前に書くと、MakerWorld の Customize 画面にパラメータが出ません。見落としやすいので `CLAUDE.md` のルールに入れています。
:::

---

## スライスまで自動化：make slice

印刷ファイルづくりも自動化しました。Bambu Studio には CLI があり、プリセットを指定してスライスし、そのまま送信できる `.gcode.3mf` を出力できます。

![make slice の中身。slice.json のジョブと profiles/*.json（p1s-0.4、standard-0.20、pla/petg）を scripts/slice.py が読み、STL を先にビルド、overrides を process 設定のコピーに書き込み、CLI を実行、slice_info.config から予測時間・重量を抽出。出力は proto-1.gcode.3mf と summary.json。最後に Bambu Studio か Handy から手で送信](/images/claude-3d-printing/slice-flow.png)

ここでは CLI 特有の癖をいくつか吸収しています。

| 癖 | 対処 |
|----|------|
| CLI はプリセットの**継承を解決しない** | `make profiles` でインストール済み Bambu Studio から継承を展開した「完全な設定」を JSON に書き出し、リポジトリにコミット |
| `--key=value` での上書きが効かないことがある | `overrides` をプロセス設定 JSON の**コピー**に直接書き込んでから渡す |
| カレントディレクトリに `result.json` を書く | 出力先ディレクトリで CLI を実行する |
| 自動で向きを変える `--orient` | 付けない。向きは OpenSCAD 側（原点＝ベッド面）で決めている |

スライス後は `.gcode.3mf` 内の `Metadata/slice_info.config` から予測時間と重量を取り出し、`summary.json` に残します。これで「このジョブは何時間・何グラムか」を Claude が報告できます。

---

## 公開：MakerWorld 投稿キット

MakerWorld（Bambu Lab のモデル共有サイト）では、OpenSCAD ファイルをアップロードすると **Customize ボタン付き**で公開でき、利用者がブラウザ上で寸法を変えて出力できます。

ただし MakerWorld には公式のアップロード API がありません。非公開 API を叩いて自動投稿するのはやめ、**投稿フォームに貼るものを全部まとめた zip を CI で作る**ところまでを自動化しました。

![MakerWorld 投稿キット。makerworld.json（英語タイトル・カテゴリ・ライセンス・タグ・説明）から makerworld-kit-screw-jar.zip を生成。中身は include 展開済みの makerworld.scad、プリセットごとの 3mf、補助画像、英語＋日本語の description.md、tags.txt、CHECKLIST.md。人は実物写真の撮影、フォームへの貼り付け、Print Profile 作成、公開ボタンを担当](/images/claude-3d-printing/makerworld-kit.png)

工夫したのは次の 2 点です。

- **単一 scad への展開と単体検証**：MakerWorld では自前の `include` が使えないため、`lib/common.scad` を展開した 1 ファイルを生成します。そのうえで **lib/ を見せない環境で単体レンダリング**して、展開漏れがないことをビルド時に確認しています（BOSL2 は MakerWorld 側に同梱されているのでそのまま）
- **説明文は README から生成**：日本語説明は README の指定見出しから抜き出し、開発者向けの「改版履歴」「実測寸法」は自動で除外。英語の説明・タグは `makerworld.json` に書きます

---

## やってみてよかったこと

![やってみてよかったこと。1 形がテキストになる、2 Claude が自分で画像を見る、3 CLAUDE.md が設計規約になる、4 仮値で先に動かせる、5 1ファイルから多バリエーション、6 印刷・公開の手間が減る](/images/claude-3d-printing/good-points.png)

### 1. 形が「テキスト」になる

OpenSCAD はコードなので、Claude が直接読み書きできます。さらに **Git の差分・コミット・CI という、ソフトウェア開発の道具がそのまま使えます**。「クリップ幅を +0.4mm」が 1 行の diff で残り、コミットメッセージ（例：`led-mount: v2 クリップ幅を+0.4mm`）で設計変更の履歴を追えます。

### 2. Claude が自分で画像を見る

一番効いたのがこれです。OpenSCAD は「文法は正しいが形がおかしい」が普通に起こります。**PNG を出して Claude 自身に見させる**ことで、ひと目でわかるミスは人が見る前に直ります。特に機構ものでは、**断面のプレビューセットを用意しておく**と確認の精度が上がりました。

### 3. CLAUDE.md が「設計規約」になる

「オーバーハング 45° 以内」「はめあい部の底は面取り」「水平の穴はティアドロップ」「LED に触れる部品は PETG 推奨と書く」——3D プリントのノウハウを**一度書けば毎回守られる**のは、人に教えるより楽でした。

### 4. 仮値で先に動かせる

寸法がそろうのを待たずに機構を検証できます。仮値には「仮」「未」の印をつけ、**何をどう測るべきかの表**が README に残るので、測りに行くときにそのまま使えます。

### 5. 1 ファイル → 多バリエーション

`.scad` を複製しないルールにしたことで、ねじの形を直せば mini から tall まで全サイズに反映されます。バリエーション追加は JSON に 1 行です。

### 6. 印刷・公開の手間が減る

スライス設定はリポジトリに固定し、ジョブ名を指定するだけで印刷ファイルができます。公開もキットを貼るだけ。**人の作業は「送信」と「公開」のボタンを押すこと**に近づきました。

---

## 自動化できなかったこと・課題

![自動化できなかったこと・課題。実測寸法、印刷開始、実物での評価、MakerWorld への投稿、スライスは macOS 限定、複雑な機構の直感。それぞれの対処として、測り方の表を Claude が作る、ボタンを押すだけに縮小、clearance-test で FIT_* に反映、投稿キット＋CHECKLIST、プロファイル固定とログ、extend パラメータで段階的に試作](/images/claude-3d-printing/limits.png)

| 課題 | 現状 | 対処 |
|------|------|------|
| **実測寸法** | 測るのは人。LED リングはまだ一部「未」 | Claude が「何をどう測るか」の表を作る |
| **印刷開始** | 送信は Bambu Studio / Handy から手で。AMS のスロット割り当てもここ | ファイルを開いてボタンを押すだけに縮小 |
| **実物での評価** | はめあい・保持力・ボールジョイントの硬さは刷って触らないとわからない | clearance-test の結果を `FIT_*` に反映。試作ジョブを分ける |
| **MakerWorld 投稿** | 公式 API がなく、カバーには実物写真が必要 | 投稿キット zip ＋ CHECKLIST で「貼るだけ」に |
| **スライスは macOS 限定** | Bambu Studio CLI を使うため CI では回していない。CLI はバージョンで挙動が変わることも | プロファイルを展開して固定、ログを必ず残す |
| **機構の良し悪し** | レンダリングでは干渉までしかわからない | `extend` で途中状態も描き、段階的に試作 |

総じて、**「画面の中で完結すること」はほぼ自動化でき、「物理世界に触ること」は人に残る**、という分かれ方になりました。ただし人に残った作業も、Claude が「何を測るか」「何を刷って確かめるか」を整理してくれるので、迷う時間はかなり減っています。

---

## まとめ

- OpenSCAD を使うと、**3D モデルの設計がそのまま「コードを書く作業」になり、Claude Code の得意分野に入る**
- `CLAUDE.md` に「寸法は推測しない」「画像を見てから報告」「公差は変数」などのルールを書くと、**3D プリントのノウハウ込みで毎回同じ品質の手順**を回してくれる
- ビルド（OpenSCAD CLI）・スライス（Bambu Studio CLI）・リリース（GitHub Actions）・投稿キットまで自動化し、10 工程中 **6 工程が自動、2 工程が半自動**
- 残ったのは「測る」「刷る」「触って確かめる」「投稿する」。ここは人がやるが、やることの整理は Claude がしてくれる

次は実際に試作を刷り、clearance-test の結果を `FIT_*` に反映するところから、実物でのフィードバックループを回していく予定です。
