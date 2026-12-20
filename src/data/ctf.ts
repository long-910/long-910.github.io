// CTF study section (/ctf/): roadmap by genre and practice platforms.
// Everything here is general CTF knowledge and public information about the platforms.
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

/** One box of a genre's "how it works" diagram */
export interface FlowNode {
  label: string;
  sub?: string;
  /** Where the weakness usually is */
  hot?: boolean;
  chips?: string[];
}

export interface Genre {
  id: GenreId;
  name: string;
  en: string;
  /** Accent colour (decoration only, never used for text) */
  color: string;
  /** Path data of a 24×24 line icon (stroke only) */
  icon: string[];
  summary: string;
  fit: string;
  stages: [Stage, Stage, Stage];
  /** Diagram of how a typical problem is solved */
  flow: { title: string; kind: "flow" | "layers" | "stack"; nodes: FlowNode[] };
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
    name: "Misc",
    en: "Miscellaneous / General Skills",
    color: "#94a3b8",
    icon: [
      "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
      "M7 10l3 2.5L7 15",
      "M12.5 15H17",
    ],
    summary: "シェル、スクリプト、エンコードの見分け。全ジャンルの土台です。",
    fit: "全員が最初に通る道",
    stages: [
      {
        title: "シェルと nc",
        skills: ["Linux のパイプ・grep・find", "nc で問題サーバーに接続", "Base64 / hex の変換"],
        goal: "配布ファイルもサーバー型の問題も、迷わず調べ始められる",
      },
      {
        title: "自動化と PPC",
        skills: ["pwntools で対話を自動化", "制限時間つきの計算問題", "git 履歴からの復元"],
        goal: "100 回答える問題を Python で解ききれる",
      },
      {
        title: "Jail と変わり種",
        skills: ["Python / bash の制限環境", "難解プログラミング言語", "ブロックチェーン・AI 系"],
        goal: "制限された入力から、やりたい処理までの道筋を組める",
      },
    ],
    flow: {
      title: "サーバー接続型の問題を自動で解く",
      kind: "flow",
      nodes: [
        { label: "問題サーバー", sub: "nc host port" },
        { label: "自分のスクリプト", sub: "pwntools / Python", hot: true, chips: ["受信", "計算", "送信"] },
        { label: "繰り返し", sub: "数百回の往復" },
        { label: "フラグ", sub: "flag{...}" },
      ],
    },
    tools: ["bash", "Python 3", "pwntools", "CyberChef", "nc"],
    practice: ["overthewire", "picogym", "alpacahack"],
    terms: ["ctf", "sandbox-escape", "code-injection"],
  },
  {
    id: "web",
    name: "Web",
    en: "Web Exploitation",
    color: "#38bdf8",
    icon: [
      "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
      "M3 9h18",
      "M6 6.5h.01",
      "M8.5 6.5h.01",
      "M7 13h6",
      "M7 16h10",
    ],
    summary: "入力がどこに届くかを追い、検証の抜けを突いて権限や秘密を取ります。",
    fit: "Web 開発の経験がある人",
    stages: [
      {
        title: "HTTP と DevTools",
        skills: [
          "リクエスト・Cookie・ヘッダー",
          "DevTools と curl",
          ".git や robots.txt の露出",
          "クライアント側だけの検証",
        ],
        goal: "通信とソースを読んで、隠れたページやパラメーターを見つけられる",
      },
      {
        title: "代表的な脆弱性",
        skills: ["SQL インジェクション", "XSS と CSP", "SSTI", "パストラバーサル", "JWT・SSRF"],
        goal: "入力の行き先から脆弱性の種類を当てられる",
      },
      {
        title: "連鎖と言語の罠",
        skills: ["プロトタイプ汚染", "逆シリアル化", "レースコンディション", "リクエストスマグリング"],
        goal: "小さな不備をつないでフラグまで届く",
      },
    ],
    flow: {
      title: "入力がどこに届くかを追う",
      kind: "flow",
      nodes: [
        { label: "ブラウザ", sub: "フォーム・URL・Cookie" },
        { label: "リクエスト", sub: "DevTools / Burp で改変" },
        { label: "アプリ", sub: "検証・認証・認可" },
        {
          label: "入力の行き先",
          hot: true,
          chips: ["SQL", "テンプレート", "シェル", "ファイルパス", "外部 URL", "HTML"],
        },
      ],
    },
    tools: ["DevTools", "Burp Suite", "curl", "ffuf", "sqlmap", "jwt_tool"],
    practice: ["portswigger", "picogym", "overthewire", "htb"],
    terms: [
      "sql-injection",
      "xss",
      "csp",
      "ssti",
      "path-traversal",
      "jwt",
      "prototype-pollution",
      "insecure-deserialization",
      "request-smuggling",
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
    icon: ["M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M10.8 12.2L20 3", "M16.5 6.5l2 2", "M14 9l2 2"],
    summary: "暗号そのものより「使い方の誤り」を数学で突きます。RSA とブロック暗号が二大定番。",
    fit: "数学やパズルが好きな人",
    stages: [
      {
        title: "古典暗号",
        skills: ["エンコードと暗号の違い", "シーザー / ヴィジュネル", "XOR と既知平文", "ハッシュの性質"],
        goal: "見た目から方式を推測して戻せる",
      },
      {
        title: "RSA とブロック暗号",
        skills: ["剰余演算・中国剰余定理", "RSA の弱いパラメーター", "ECB / CBC / CTR の性質", "パディングオラクル"],
        goal: "パラメーターの癖から攻め方を選べる",
      },
      {
        title: "格子と楕円曲線",
        skills: ["格子（LLL）", "楕円曲線の不正なパラメーター", "ノンスの再利用", "疑似乱数の予測"],
        goal: "SageMath で論文の攻撃を再現できる",
      },
    ],
    flow: {
      title: "弱点は「アルゴリズム」より「使い方」",
      kind: "flow",
      nodes: [
        { label: "平文", sub: "flag を含む" },
        {
          label: "暗号化",
          sub: "鍵・ノンス・パラメーター",
          hot: true,
          chips: ["鍵の使い回し", "ノンスの再利用", "小さすぎる値", "予測できる乱数"],
        },
        { label: "暗号文", sub: "配布される" },
        { label: "数学で戻す", sub: "Python / SageMath" },
      ],
    },
    tools: ["PyCryptodome", "gmpy2", "SageMath", "CyberChef", "factordb"],
    practice: ["cryptohack", "picogym", "overthewire"],
    terms: ["rsa", "padding-oracle", "private-key", "elliptic-curve", "nonce", "csprng", "password-hash", "pqc"],
  },
  {
    id: "forensics",
    name: "Forensics",
    en: "Digital Forensics",
    color: "#f59e0b",
    icon: [
      "M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4",
      "M13 3l5 5v2",
      "M16 19a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
      "M18.5 18l2.5 2.5",
    ],
    summary: "ファイル・通信・ディスク・メモリから、隠された情報や消された情報を掘り起こします。",
    fit: "根気強く調べるのが得意な人",
    stages: [
      {
        title: "ファイルの正体",
        skills: ["マジックバイト", "file / strings / exiftool", "埋め込みファイル", "画像のステガノグラフィー"],
        goal: "開けないファイルの正体を突き止められる",
      },
      {
        title: "通信とディスク",
        skills: ["Wireshark / tshark", "HTTP オブジェクトの抽出", "削除ファイルの復元", "壊れた PNG / ZIP の修復"],
        goal: "通信記録から出来事の流れを再構成できる",
      },
      {
        title: "メモリと Windows",
        skills: ["Volatility 3", "レジストリ・イベントログ", "ファイルの入手元の記録", "C2 通信の特定"],
        goal: "端末のイメージから侵入と持ち出しを説明できる",
      },
    ],
    flow: {
      title: "層が深いほど上級",
      kind: "layers",
      nodes: [
        { label: "ファイル", sub: "画像・文書・アーカイブ" },
        { label: "通信", sub: "pcap" },
        { label: "ディスク", sub: "イメージ・削除領域" },
        { label: "メモリ", sub: "プロセス・接続・痕跡", hot: true },
      ],
    },
    tools: ["binwalk", "exiftool", "zsteg", "Wireshark", "The Sleuth Kit", "Volatility 3"],
    practice: ["picogym", "htb", "tryhackme"],
    terms: ["digital-forensics", "steganography", "magic-bytes", "ioc", "c2", "mark-of-the-web", "data-breach"],
  },
  {
    id: "rev",
    name: "Reversing",
    en: "Reverse Engineering",
    color: "#f472b6",
    icon: [
      "M8 7h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z",
      "M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
    ],
    summary: "ソースのないプログラムを読み解き、正しい入力を逆算します。Pwn の前提にもなります。",
    fit: "C や組込みの経験がある人",
    stages: [
      {
        title: "静的解析",
        skills: ["x86-64 と呼び出し規約", "strings / ltrace", "Ghidra でデコンパイル", "比較処理の特定"],
        goal: "入力チェックの条件を逆に解ける",
      },
      {
        title: "動的解析と多言語",
        skills: ["GDB（pwndbg / GEF）", "UPX などのパッカー", ".NET / Java / Python", "自作 VM・難読化"],
        goal: "実行しながら隠れた鍵を取り出せる",
      },
      {
        title: "自動化と難敵",
        skills: ["angr と z3", "アンチデバッグ", "Rust / Go 製バイナリ", "Android・WebAssembly"],
        goal: "追いきれない条件をソルバーに解かせられる",
      },
    ],
    flow: {
      title: "機械語から「条件」を取り出す",
      kind: "flow",
      nodes: [
        { label: "バイナリ", sub: "ELF / PE / APK" },
        { label: "逆アセンブル", sub: "命令列" },
        { label: "デコンパイル", sub: "C 風のコード" },
        { label: "入力チェック", sub: "比較・分岐", hot: true },
        { label: "逆算", sub: "手計算 / z3 / angr" },
      ],
    },
    tools: ["Ghidra", "IDA Free", "GDB + pwndbg", "ltrace", "angr", "z3", "jadx"],
    practice: ["picogym", "overthewire", "htb", "pwncollege"],
    terms: [
      "reverse-engineering",
      "decompiler",
      "obfuscation",
      "anti-debugging",
      "backdoor",
      "infostealer",
      "code-signing",
    ],
  },
  {
    id: "pwn",
    name: "Pwn",
    en: "Binary Exploitation",
    color: "#f87171",
    icon: ["M3 4h11v4H3z", "M3 10h11v4H3z", "M3 16h11v4H3z", "M19.5 3L17 11h3.5l-2.5 10"],
    summary: "メモリ破壊の不具合を突いてプログラムの制御を奪います。CTF で最も奥が深い分野です。",
    fit: "Reversing に慣れた人",
    stages: [
      {
        title: "スタックの破壊",
        skills: ["スタックフレーム", "リターンアドレス", "checksec", "pwntools"],
        goal: "オフセットを測り、任意の関数へ飛ばせる",
      },
      {
        title: "保護の回避",
        skills: ["ROP", "フォーマット文字列", "アドレスのリーク", "GOT"],
        goal: "NX と ASLR が有効でも制御を奪える",
      },
      {
        title: "ヒープとその先",
        skills: ["tcache / fastbin", "Use-After-Free", "glibc の版ごとの違い", "カーネル入門"],
        goal: "glibc の違いを踏まえてヒープ問題を解ける",
      },
    ],
    flow: {
      title: "スタックの中身と保護機構",
      kind: "stack",
      nodes: [
        { label: "ローカル変数（バッファ）", sub: "入力が書き込まれる" },
        { label: "Canary", sub: "壊れたら検知される" },
        { label: "保存されたフレームポインター", sub: "呼び出し元の情報" },
        { label: "リターンアドレス", sub: "書き換わると戻り先が変わる", hot: true },
      ],
    },
    tools: ["pwntools", "GDB + pwndbg", "checksec", "ROPgadget", "patchelf", "Docker"],
    practice: ["pwncollege", "ropemporium", "picogym", "overthewire"],
    terms: [
      "rop",
      "format-string",
      "got",
      "stack-canary",
      "nx",
      "aslr",
      "pie",
      "relro",
      "heap-exploitation",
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
    icon: [
      "M12 21s-6.5-5.6-6.5-11.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z",
      "M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    ],
    summary: "公開情報だけで、写真の撮影場所などを特定します。出題範囲の外にいる実在の人は調べません。",
    fit: "地図や写真を眺めるのが好きな人",
    stages: [
      {
        title: "検索の基本",
        skills: ["画像の逆引き検索", "EXIF の位置情報", "WHOIS・DNS", "Wayback Machine"],
        goal: "画像やドメインから最初の手がかりを拾える",
      },
      {
        title: "場所の特定",
        skills: ["看板・標識・影", "ユーザー名の紐付け", "証明書透明性ログ"],
        goal: "1 枚の写真から撮影地点を特定できる",
      },
      {
        title: "データの照合",
        skills: ["日時・天候の照合", "航空機・船舶の公開データ", "根拠の記録"],
        goal: "複数の公開データで結論の根拠を示せる",
      },
    ],
    flow: {
      title: "1 枚の写真から場所へ",
      kind: "flow",
      nodes: [
        { label: "写真", sub: "出題された 1 枚" },
        { label: "手がかり", hot: true, chips: ["看板の文字", "影の向き", "EXIF", "建物"] },
        { label: "照合", sub: "地図・公開データ" },
        { label: "撮影地点", sub: "緯度・経度" },
      ],
    },
    tools: ["Google Lens", "exiftool", "Wayback Machine", "crt.sh"],
    practice: ["tryhackme", "htb"],
    terms: ["osint", "certificate-transparency", "certificate-authority", "phishing"],
  },
];

export interface Platform {
  id: string;
  name: string;
  url: string;
  lang: "日本語" | "英語";
  /** Difficulty range: 0 = 入門, 1 = 中級, 2 = 上級 */
  from: 0 | 1 | 2;
  to: 0 | 1 | 2;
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
    from: 0,
    to: 1,
    note: "picoCTF の過去問。全ジャンルを一周するのに最適。",
    covers: { misc: 2, web: 2, crypto: 2, forensics: 2, rev: 2, pwn: 2 },
  },
  {
    id: "cpawctf",
    name: "CpawCTF",
    url: "https://ctf.cpaw.site/",
    lang: "日本語",
    from: 0,
    to: 0,
    note: "日本語で解ける定番の入門 CTF。",
    covers: { misc: 1, web: 1, crypto: 1, forensics: 1, rev: 1 },
  },
  {
    id: "alpacahack",
    name: "AlpacaHack",
    url: "https://alpacahack.com/",
    lang: "英語",
    from: 0,
    to: 2,
    note: "日本の CTF プレイヤーが運営。毎日易しめの問題が出る。",
    covers: { misc: 1, web: 1, crypto: 1, rev: 1, pwn: 1 },
  },
  {
    id: "overthewire",
    name: "OverTheWire",
    url: "https://overthewire.org/wargames/",
    lang: "英語",
    from: 0,
    to: 1,
    note: "Bandit（Linux）から Natas・Krypton・Leviathan・Narnia へ。",
    covers: { misc: 2, web: 1, crypto: 1, rev: 1, pwn: 1 },
  },
  {
    id: "portswigger",
    name: "Web Security Academy",
    url: "https://portswigger.net/web-security",
    lang: "英語",
    from: 0,
    to: 2,
    note: "PortSwigger の無料教材。脆弱性ごとに解説と演習。",
    covers: { web: 2 },
  },
  {
    id: "cryptohack",
    name: "CryptoHack",
    url: "https://cryptohack.org/",
    lang: "英語",
    from: 0,
    to: 2,
    note: "無料。剰余演算から RSA・楕円曲線・格子まで。",
    covers: { crypto: 2 },
  },
  {
    id: "pwncollege",
    name: "pwn.college",
    url: "https://pwn.college/",
    lang: "英語",
    from: 0,
    to: 2,
    note: "アリゾナ州立大学の無料講座。Linux の基礎からカーネルまで。",
    covers: { misc: 1, rev: 2, pwn: 2 },
  },
  {
    id: "ropemporium",
    name: "ROP Emporium",
    url: "https://ropemporium.com/",
    lang: "英語",
    from: 1,
    to: 1,
    note: "ROP だけに絞った演習集。",
    covers: { pwn: 2 },
  },
  {
    id: "tryhackme",
    name: "TryHackMe",
    url: "https://tryhackme.com/",
    lang: "英語",
    from: 0,
    to: 1,
    note: "解説つきの「ルーム」形式。無料のルームもある。",
    covers: { misc: 1, web: 1, crypto: 1, forensics: 1, rev: 1, pwn: 1, osint: 1 },
  },
  {
    id: "htb",
    name: "Hack The Box",
    url: "https://www.hackthebox.com/",
    lang: "英語",
    from: 1,
    to: 2,
    note: "Challenges に CTF 形式の問題。解説の公開は引退した問題だけ。",
    covers: { misc: 1, web: 2, crypto: 2, forensics: 2, rev: 2, pwn: 2, osint: 1 },
  },
];

export const platformById = (id: string) => PLATFORMS.find((p) => p.id === id);

/** The learning phases shown at the top of /ctf/ */
export const PHASES = [
  { title: "基礎体力", body: "シェル・Python・HTTP", where: "OverTheWire Bandit" },
  { title: "全ジャンルを一周", body: "入門問題を数問ずつ", where: "picoGym / CpawCTF" },
  { title: "得意を 2 つ深掘り", body: "専門サイトで中級へ", where: "CryptoHack / pwn.college" },
  { title: "大会に出て書く", body: "参加して writeup を書く", where: "CTFtime" },
] as const;

/** Where people with a given background tend to start */
export const STARTERS: { from: string; to: GenreId[] }[] = [
  { from: "Web 開発", to: ["web"] },
  { from: "C・組込み開発", to: ["rev", "pwn"] },
  { from: "数学・競技プログラミング", to: ["crypto", "misc"] },
  { from: "インフラ・SOC", to: ["forensics", "osint"] },
];

/** Protections shown beside the Pwn stack diagram */
export const PROTECTIONS = [
  { name: "NX", desc: "スタック上のデータを命令として実行させない" },
  { name: "Canary", desc: "戻る前に番兵の値を確かめ、破壊を検知" },
  { name: "PIE", desc: "プログラム自体の配置をランダムに" },
  { name: "ASLR", desc: "ライブラリやスタックの配置をランダムに" },
  { name: "RELRO", desc: "関数の参照表（GOT）を読み取り専用に" },
] as const;
