// CTF study section (/ctf/): roadmap by genre and practice platforms.
// Everything here is general CTF knowledge and public tool documentation.
// Glossary ids in `terms` must exist in src/data/security-news/glossary.json (checked by tests/unit/ctf.test.ts).

export type GenreId = "misc" | "web" | "crypto" | "forensics" | "rev" | "pwn" | "osint";

export interface Stage {
  /** Short name shown in the skill tree */
  title: string;
  /** What to learn at this stage */
  skills: string[];
  /** A concrete "you can do this" goal */
  goal: string;
}

export interface Genre {
  id: GenreId;
  name: string;
  en: string;
  /** Accent colour (decoration only, never used for text) */
  color: string;
  summary: string;
  /** Who tends to enjoy this genre */
  fit: string;
  stages: [Stage, Stage, Stage];
  tools: string[];
  /** Ids of PLATFORMS that are good for this genre, best first */
  practice: string[];
  /** Glossary term ids */
  terms: string[];
}

export const CTF_URL = "/ctf/";

export const STAGE_LABELS = ["入門", "中級", "上級"] as const;

export const GENRES: Genre[] = [
  {
    id: "misc",
    name: "Misc / General",
    en: "Miscellaneous",
    color: "#94a3b8",
    summary: "シェル操作、スクリプトでの自動化、エンコードの見分けなど、全ジャンルの土台になる力を付けます。",
    fit: "まず CTF の空気に慣れたい人。全員が最初に通る道です。",
    stages: [
      {
        title: "シェルと nc",
        skills: ["Linux のファイル・パイプ・grep / find", "nc で問題サーバーに接続", "Base64 や hex の変換"],
        goal: "配布ファイルとサーバー接続型の問題を、迷わず開いて調べ始められる",
      },
      {
        title: "自動化と PPC",
        skills: [
          "pwntools の remote() で対話を自動化",
          "制限時間つきの計算問題（PPC）",
          "git 履歴や削除ファイルからの復元",
        ],
        goal: "100 回答える問題を Python で解ききれる",
      },
      {
        title: "Jail と変わり種",
        skills: [
          "Python jail / bash jail からの脱出",
          "難解プログラミング言語（esolang）",
          "ブロックチェーン・AI（プロンプトインジェクション）系",
        ],
        goal: "制限された入力から任意コード実行までの道筋を組める",
      },
    ],
    tools: ["bash", "Python 3", "pwntools", "CyberChef", "nc", "zbarimg"],
    practice: ["overthewire", "picogym", "alpacahack"],
    terms: ["code-injection"],
  },
  {
    id: "web",
    name: "Web",
    en: "Web Exploitation",
    color: "#38bdf8",
    summary: "Web アプリの入力がどこに届くかを追い、検証の抜けを突いて管理者権限やサーバー上の秘密を取ります。",
    fit: "Web 開発の経験がある人。HTTP の知識がそのまま武器になります。",
    stages: [
      {
        title: "HTTP と DevTools",
        skills: [
          "リクエスト・ヘッダー・Cookie の仕組み",
          "DevTools と curl で通信を見る・書き換える",
          "robots.txt や .git の露出",
          "クライアント側だけの検証を回避",
        ],
        goal: "ソースと通信を読んで、隠されたページやパラメーターを見つけられる",
      },
      {
        title: "代表的な脆弱性",
        skills: [
          "SQL インジェクション（UNION / Blind）",
          "XSS と CSP の読み方",
          "SSTI・コマンドインジェクション",
          "パストラバーサル / LFI",
          "JWT の検証不備・SSRF",
        ],
        goal: "入力の行き先から脆弱性の種類を当て、手で攻撃を組み立てられる",
      },
      {
        title: "連鎖と言語特有の罠",
        skills: [
          "プロトタイプ汚染",
          "逆シリアル化（PHP / pickle / Java）",
          "レースコンディション",
          "HTTP リクエストスマグリング・XS-Leaks",
          "複数の弱点を連鎖させる",
        ],
        goal: "ソースコード配布の問題で、小さな不備をつないでフラグまで届く",
      },
    ],
    tools: ["ブラウザの DevTools", "Burp Suite Community", "curl", "ffuf", "sqlmap", "jwt_tool"],
    practice: ["portswigger", "picogym", "overthewire", "htb"],
    terms: [
      "client-side-validation",
      "code-injection",
      "ssrf",
      "rce",
      "authentication-bypass",
      "session-hijacking",
      "race-condition",
      "web-shell",
    ],
  },
  {
    id: "crypto",
    name: "Crypto",
    en: "Cryptography",
    color: "#a78bfa",
    summary: "暗号そのものではなく「使い方の誤り」を数学で突きます。RSA とブロック暗号のモードが二大定番です。",
    fit: "数学やパズルが好きな人。整数論の知識が直接効きます。",
    stages: [
      {
        title: "エンコードと古典暗号",
        skills: ["エンコードと暗号の違い", "シーザー / ヴィジュネル暗号", "XOR の性質と既知平文", "ハッシュ関数の性質"],
        goal: "暗号文の見た目から方式を推測し、CyberChef と Python で戻せる",
      },
      {
        title: "RSA とブロック暗号",
        skills: [
          "剰余演算・拡張ユークリッド・中国剰余定理",
          "RSA の典型攻撃（小さい e、共通の法、近い素数）",
          "ECB / CBC / CTR の弱点",
          "パディングオラクル・ハッシュ長拡張",
        ],
        goal: "パラメーターの癖から攻撃手法を選び、スクリプトで復号できる",
      },
      {
        title: "格子と楕円曲線",
        skills: [
          "格子（LLL）と Coppersmith 法",
          "楕円曲線の不正なパラメーター",
          "ECDSA / GCM のノンス再利用",
          "疑似乱数（MT19937）の予測",
        ],
        goal: "SageMath で数式を組み立て、論文レベルの攻撃を再現できる",
      },
    ],
    tools: ["Python + PyCryptodome", "gmpy2", "SageMath", "CyberChef", "factordb", "RsaCtfTool"],
    practice: ["cryptohack", "picogym", "overthewire"],
    terms: ["private-key", "elliptic-curve", "nonce", "csprng", "password-hash", "pqc"],
  },
  {
    id: "forensics",
    name: "Forensics",
    en: "Digital Forensics",
    color: "#f59e0b",
    summary: "ファイル・通信記録・メモリやディスクのイメージから、隠された・消された情報を掘り起こします。",
    fit: "調べ物や根気のいる作業が得意な人。防御側（DFIR）の仕事にも直結します。",
    stages: [
      {
        title: "ファイルの正体",
        skills: [
          "マジックバイトとファイル形式",
          "file / strings / exiftool / binwalk",
          "拡張子の偽装・埋め込みファイル",
          "画像の簡単なステガノグラフィー",
        ],
        goal: "「開けないファイル」の正体を突き止め、中身を取り出せる",
      },
      {
        title: "通信とディスク",
        skills: [
          "pcap 解析（Wireshark / tshark）",
          "HTTP オブジェクトや DNS での持ち出しの抽出",
          "ディスクイメージと削除ファイルの復元",
          "壊れた PNG / ZIP の修復",
        ],
        goal: "通信記録から攻撃の流れを再構成できる",
      },
      {
        title: "メモリと Windows",
        skills: [
          "Volatility 3 でのメモリ解析",
          "レジストリ・イベントログ・プリフェッチ",
          "Zone.Identifier などの痕跡",
          "マルウェア通信（C2）の特定",
        ],
        goal: "侵害された端末のイメージから、侵入経路と持ち出しを説明できる",
      },
    ],
    tools: [
      "file / xxd",
      "binwalk",
      "exiftool",
      "zsteg",
      "Wireshark / tshark",
      "The Sleuth Kit / Autopsy",
      "Volatility 3",
    ],
    practice: ["picogym", "htb", "tryhackme"],
    terms: ["ioc", "c2", "mark-of-the-web", "data-breach"],
  },
  {
    id: "rev",
    name: "Reversing",
    en: "Reverse Engineering",
    color: "#f472b6",
    summary: "ソースのないプログラムを読み解き、正しい入力（フラグ）を逆算します。Pwn の前提にもなります。",
    fit: "C や組込みの経験がある人。アセンブリへの抵抗が少ないほど有利です。",
    stages: [
      {
        title: "静的解析の基礎",
        skills: [
          "x86-64 のレジスタと呼び出し規約",
          "strings / ltrace で手がかりを得る",
          "Ghidra でデコンパイル",
          "比較処理と分岐の特定",
        ],
        goal: "入力チェックの関数を見つけ、条件を逆に解ける",
      },
      {
        title: "動的解析と多言語",
        skills: [
          "GDB（pwndbg / GEF）でのステップ実行",
          "UPX などのパッカー",
          ".NET / Java / Python バイトコード",
          "自作 VM・難読化の読み解き",
        ],
        goal: "実行しながらメモリとレジスタを追い、隠れた鍵を取り出せる",
      },
      {
        title: "自動化と難敵",
        skills: [
          "angr（シンボリック実行）と z3",
          "アンチデバッグの回避",
          "Rust / Go 製バイナリ",
          "Android（APK）・WebAssembly",
        ],
        goal: "人手では追えない条件を、ソルバーに解かせられる",
      },
    ],
    tools: ["Ghidra", "IDA Free", "GDB + pwndbg / GEF", "ltrace / strace", "angr", "z3", "jadx", "ILSpy"],
    practice: ["picogym", "overthewire", "htb", "pwncollege"],
    terms: ["backdoor", "infostealer", "code-signing"],
  },
  {
    id: "pwn",
    name: "Pwn",
    en: "Binary Exploitation",
    color: "#f87171",
    summary:
      "メモリ破壊の脆弱性を突いてプログラムの制御を奪い、サーバー上でシェルを取ります。CTF で最も奥が深い分野です。",
    fit: "Reversing に慣れた人。保護機構と glibc の仕組みを深く理解する根気が要ります。",
    stages: [
      {
        title: "スタックの破壊",
        skills: [
          "スタックフレームとリターンアドレス",
          "バッファオーバーフローで ret2win",
          "checksec で保護機構を読む",
          "pwntools でエクスプロイトを書く",
        ],
        goal: "オフセットを測り、任意の関数へ飛ばせる",
      },
      {
        title: "保護の回避",
        skills: [
          "ROP と ret2libc",
          "フォーマット文字列攻撃（リークと書き込み）",
          "Canary / PIE / ASLR をリークで回避",
          "GOT Overwrite",
        ],
        goal: "NX と ASLR が有効なバイナリでシェルを取れる",
      },
      {
        title: "ヒープとその先",
        skills: [
          "tcache / fastbin、Use-After-Free、double free",
          "safe-linking（glibc 2.32 以降）",
          "FSOP・seccomp 下の ORW",
          "カーネル pwn 入門",
        ],
        goal: "glibc のバージョン差を踏まえてヒープ問題を解ける",
      },
    ],
    tools: ["pwntools", "GDB + pwndbg / GEF", "checksec", "ROPgadget", "one_gadget", "patchelf", "Docker"],
    practice: ["pwncollege", "ropemporium", "picogym", "overthewire"],
    terms: [
      "buffer-overflow",
      "use-after-free",
      "out-of-bounds-write",
      "type-confusion",
      "memory-leak",
      "privilege-escalation",
    ],
  },
  {
    id: "osint",
    name: "OSINT",
    en: "Open Source Intelligence",
    color: "#34d399",
    summary: "公開情報だけを手がかりに、写真の撮影場所やアカウントの持ち主などを特定します。",
    fit: "地図や写真を眺めるのが好きな人。出題範囲の外にいる実在の人を調べないのが鉄則です。",
    stages: [
      {
        title: "検索の基本",
        skills: [
          "画像の逆引き検索",
          "EXIF の位置情報",
          "WHOIS・DNS・Wayback Machine",
          "検索演算子（site: / filetype: など）",
        ],
        goal: "画像やドメインから、最初の手がかりを確実に拾える",
      },
      {
        title: "場所と人の特定",
        skills: [
          "看板・道路標識・影から場所を絞る",
          "ユーザー名から複数サービスを紐付け",
          "証明書透明性ログ（crt.sh）",
        ],
        goal: "1 枚の写真から撮影地点を特定できる",
      },
      {
        title: "データの突き合わせ",
        skills: [
          "日時・天候・航空機や船舶の公開データとの照合",
          "削除済みページやキャッシュの追跡",
          "調べた根拠を記録する",
        ],
        goal: "複数の公開データを突き合わせて、結論の根拠を説明できる",
      },
    ],
    tools: ["Google Lens", "exiftool", "Wayback Machine", "crt.sh", "地図サービス"],
    practice: ["tryhackme", "htb"],
    terms: ["certificate-authority", "phishing"],
  },
];

export interface Platform {
  id: string;
  name: string;
  url: string;
  lang: "日本語" | "英語";
  level: string;
  note: string;
  /** Coverage per genre: 2 = main focus, 1 = some problems */
  covers: Partial<Record<GenreId, 1 | 2>>;
}

export const PLATFORMS: Platform[] = [
  {
    id: "picogym",
    name: "picoGym",
    url: "https://picoctf.org/",
    lang: "英語",
    level: "入門〜中級",
    note: "カーネギーメロン大学の picoCTF の過去問。全ジャンルを一周するのに最適。",
    covers: { misc: 2, web: 2, crypto: 2, forensics: 2, rev: 2, pwn: 2 },
  },
  {
    id: "cpawctf",
    name: "CpawCTF",
    url: "https://ctf.cpaw.site/",
    lang: "日本語",
    level: "入門",
    note: "日本語で解ける定番の入門 CTF。続編の CpawCTF 2 もある。",
    covers: { misc: 1, web: 1, crypto: 1, forensics: 1, rev: 1 },
  },
  {
    id: "alpacahack",
    name: "AlpacaHack",
    url: "https://alpacahack.com/",
    lang: "英語",
    level: "入門〜上級",
    note: "日本の CTF プレイヤーが運営。毎日 0 時に易しめの問題が出る Daily AlpacaHack がある。",
    covers: { misc: 1, web: 1, crypto: 1, rev: 1, pwn: 1 },
  },
  {
    id: "overthewire",
    name: "OverTheWire",
    url: "https://overthewire.org/wargames/",
    lang: "英語",
    level: "入門〜中級",
    note: "Bandit（Linux）→ Natas（Web）/ Krypton（暗号）/ Leviathan（解析）→ Narnia（pwn）の順が公式のおすすめ。",
    covers: { misc: 2, web: 1, crypto: 1, rev: 1, pwn: 1 },
  },
  {
    id: "portswigger",
    name: "Web Security Academy",
    url: "https://portswigger.net/web-security",
    lang: "英語",
    level: "入門〜上級",
    note: "Burp Suite の開発元 PortSwigger の無料教材。脆弱性ごとの解説と演習が揃う。",
    covers: { web: 2 },
  },
  {
    id: "cryptohack",
    name: "CryptoHack",
    url: "https://cryptohack.org/",
    lang: "英語",
    level: "入門〜上級",
    note: "無料の暗号学習サイト。剰余演算から RSA・楕円曲線・格子まで段階的に学べる。",
    covers: { crypto: 2 },
  },
  {
    id: "pwncollege",
    name: "pwn.college",
    url: "https://pwn.college/",
    lang: "英語",
    level: "入門〜上級",
    note: "アリゾナ州立大学の無料講座。Linux の基礎からメモリ破壊・カーネルまで演習で進む。",
    covers: { misc: 1, rev: 2, pwn: 2 },
  },
  {
    id: "ropemporium",
    name: "ROP Emporium",
    url: "https://ropemporium.com/",
    lang: "英語",
    level: "中級",
    note: "ROP だけに絞った演習集。ret2libc の次に取り組むと効果的。",
    covers: { pwn: 2 },
  },
  {
    id: "tryhackme",
    name: "TryHackMe",
    url: "https://tryhackme.com/",
    lang: "英語",
    level: "入門〜中級",
    note: "解説つきの「ルーム」形式。OSINT の OhSINT など無料で入れるルームもある。",
    covers: { misc: 1, web: 1, crypto: 1, forensics: 1, rev: 1, pwn: 1, osint: 1 },
  },
  {
    id: "htb",
    name: "Hack The Box",
    url: "https://www.hackthebox.com/",
    lang: "英語",
    level: "中級〜上級",
    note: "Challenges に CTF 形式の問題が多数。解説（writeup）の公開は引退（Retired）した問題だけに。",
    covers: { misc: 1, web: 2, crypto: 2, forensics: 2, rev: 2, pwn: 2, osint: 1 },
  },
];

export const platformById = (id: string) => PLATFORMS.find((p) => p.id === id);

/** The learning phases shown at the top of /ctf/ */
export const PHASES = [
  {
    title: "基礎体力",
    body: "Linux のシェル、Python、HTTP と TCP の基本。OverTheWire の Bandit が最短ルートです。",
  },
  {
    title: "全ジャンルを一周",
    body: "picoGym や CpawCTF で各ジャンルの入門問題を数問ずつ。向き不向きはここで分かります。",
  },
  {
    title: "得意を 2 つ深掘り",
    body: "専門サイト（CryptoHack・pwn.college など）で中級へ。1 つに絞るより 2 つの方がチームで重宝されます。",
  },
  {
    title: "大会に出て書く",
    body: "CTFtime で大会を探して参加し、終わったら writeup を書く。解けなかった問題の復習が一番伸びます。",
  },
] as const;

/** Where people with a given background tend to start */
export const STARTERS: { from: string; to: GenreId[]; why: string }[] = [
  { from: "Web 開発", to: ["web"], why: "フレームワークの癖や HTTP の知識がそのまま使えます。" },
  { from: "C・組込み開発", to: ["rev", "pwn"], why: "メモリ配置やアセンブリの感覚が大きな武器になります。" },
  { from: "数学・競技プログラミング", to: ["crypto", "misc"], why: "整数論とアルゴリズムの力が直接点数になります。" },
  { from: "インフラ・SOC", to: ["forensics", "osint"], why: "ログやパケットを読む普段の作業に近い分野です。" },
];
