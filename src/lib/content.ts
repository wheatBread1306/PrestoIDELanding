export type Lang = 'en' | 'ja';

// 日本語の見出しとリード文 (class="phrase" の要素) は、文節の切れ目に <wbr> を入れ、
// 英数字と助詞の間を &nbsp; にする。これらは HTML として挿入するので、固定の文言だけを入れる

export type ShotFile =
	| 'hero'
	| 'completion'
	| 'quickfix'
	| 'assembly'
	| 'debugger'
	| 'agents-diff'
	| 'agents'
	| 'multi-language'
	| 'history'
	| 'templates';

export interface Shot {
	file: ShotFile;
	label: string;
	alt: string;
}

export interface Feature {
	id: string;
	title: string;
	body: string;
	points: string[];
	shots: Shot[];
}

const en = {
	title: 'PrestoIDE: a small, fast C/C++ IDE for Windows',
	description:
		'A small, fast Windows IDE built directly on Win32. C/C++ works out of the box, and plugins add other languages.',
	nav: { features: 'Features', install: 'Install', docs: 'Docs', download: 'Download' },
	hero: {
		title: 'A small, fast IDE for C/C++',
		body: 'A Windows IDE built directly on Win32. The core editor uses no JVM or browser engine. C/C++ builds without any setup, and other languages come as plugins.',
		download: 'Download for Windows',
		source: 'View source',
		note: 'Windows 10 / 11 · MIT License · MSVC required',
		alt: 'PrestoIDE editing a C++ file, with inferred types shown next to auto variables'
	},
	stats: [
		{ value: '~100 ms', label: 'startup, measured median' },
		{ value: '14–24 MB', label: 'core memory, measured' },
		{ value: 'C++20', label: 'native Win32, no UI framework' }
	],
	features: [
		{
			id: 'editing',
			title: 'C++ editing',
			body: 'The editor is Scintilla and the analysis is clangd. Both are included.',
			points: [
				'Completion, go to definition, references and rename',
				'clang-tidy diagnostics and quick fixes with Alt+Enter',
				'Inline type hints for auto variables and lambdas'
			],
			shots: [
				{ file: 'completion', label: 'Completion', alt: 'Member completion list in a C++ file' },
				{ file: 'quickfix', label: 'Quick fix', alt: 'Quick fix that changes NULL to nullptr' }
			]
		},
		{
			id: 'debug',
			title: 'Assembly and debugger',
			body: 'Open the Release assembly next to your source. Matching lines share a color.',
			points: [
				'Alt+2 opens Release assembly side by side',
				'Breakpoints, stepping, variables and registers with CodeLLDB',
				'Instruction-level stepping in the disassembly view'
			],
			shots: [
				{ file: 'assembly', label: 'Assembly', alt: 'C++ source next to its Release assembly' },
				{ file: 'debugger', label: 'Debugger', alt: 'Debugger paused at a breakpoint' }
			]
		},
		{
			id: 'agents',
			title: 'Agent workspace',
			body: 'Each task has its own git worktree and terminal, so you can run several at once.',
			points: [
				'A badge marks tasks waiting for input',
				'Review the diff, then merge with --no-ff',
				'Built-in MCP server for selection and diagnostics'
			],
			shots: [
				{ file: 'agents-diff', label: 'Diff review', alt: 'Diff of one agent task' },
				{ file: 'agents', label: 'Tasks', alt: 'Two tasks, each with its own terminal' }
			]
		},
		{
			id: 'workspace',
			title: 'Other languages',
			body: 'Run CMake targets and plugin targets from the same list.',
			points: [
				'JavaScript / TypeScript and Python plugins included',
				'Split editors, built-in terminal and Git history',
				'Templates for console, Win32 GUI and WebAssembly apps'
			],
			shots: [
				{ file: 'multi-language', label: 'C++ and JS', alt: 'C++ and JavaScript side by side' },
				{ file: 'history', label: 'Git', alt: 'Git history graph' },
				{ file: 'templates', label: 'Templates', alt: 'New project type list' }
			]
		}
	] satisfies Feature[],
	cli: {
		title: 'probe, the command line tool',
		body: 'Use it for quick checks, or let an AI agent call it.',
		lines: [
			['probe errors <folder>', 'print only errors and warnings'],
			['probe build  <folder> [target]', 'build the project or a target'],
			['probe run    <folder> <target>', 'run a target'],
			['probe asm    <folder> <source>', 'correlated Release assembly']
		]
	},
	keys: {
		title: 'Shortcuts',
		items: [
			['Ctrl+F9', 'Build'],
			['Shift+F10', 'Run'],
			['Shift+F9', 'Debug'],
			['Alt+2', 'Assembly'],
			['Alt+F12', 'Terminal'],
			['Ctrl+B', 'Go to definition'],
			['Ctrl+Shift+F', 'Find in files'],
			['Alt+Enter', 'Quick fix']
		]
	},
	install: {
		title: 'Install',
		steps: [
			'Install Visual Studio Build Tools (MSVC).',
			'Download PrestoIDE-Setup-<version>.exe from GitHub Releases.',
			"Run it. It needs no administrator rights and doesn't change PATH."
		],
		bundled: 'CMake, Ninja, clangd and CodeLLDB are included.',
		warning: 'The installer is not code signed, so Windows SmartScreen may show a warning.'
	},
	zoom: 'open full size',
	skip: 'Skip to content',
	navLabel: 'Main',
	specs: 'Performance'
};

export type Content = typeof en;

const ja: Content = {
	title: 'PrestoIDE｜軽くて速い Windows 用の C/C++ IDE',
	description:
		'Win32 を直接叩いて作った、軽くて速い Windows 用の IDE。C/C++ は設定なしで動き、ほかの言語はプラグインで追加できます。',
	nav: {
		features: '機能',
		install: 'インストール',
		docs: 'ドキュメント',
		download: 'ダウンロード'
	},
	hero: {
		title: '軽くて<wbr>速い C/C++&nbsp;の IDE',
		body: 'Win32&nbsp;を<wbr>直接叩いて<wbr>作った Windows&nbsp;用の IDE&nbsp;です。<wbr>本体は JVM&nbsp;も<wbr>ブラウザエンジンも<wbr>使っていません。<wbr>C/C++&nbsp;は<wbr>設定なしで<wbr>ビルドでき、<wbr>ほかの<wbr>言語は<wbr>プラグインで<wbr>追加できます。',
		download: 'Windows 版をダウンロード',
		source: 'ソースを見る',
		note: 'Windows 10 / 11 · MIT License · MSVC が必要',
		alt: 'PrestoIDE で C++ を編集している。auto 変数の横に型が表示されている'
	},
	stats: [
		{ value: '約 100 ms', label: '起動時間（実測の中央値）' },
		{ value: '14〜24 MB', label: '本体のメモリ（実測）' },
		{ value: 'C++20', label: 'Win32 ネイティブ。UI フレームワークなし' }
	],
	features: [
		{
			id: 'editing',
			title: 'C++&nbsp;の<wbr>編集',
			body: 'エディタは<wbr> Scintilla、<wbr>解析は<wbr> clangd&nbsp;です。<wbr>どちらも<wbr>最初から<wbr>入っています。',
			points: [
				'補完、定義へ移動、参照の検索、名前の変更',
				'clang-tidy の診断と、Alt+Enter の修正候補',
				'auto 変数とラムダの型ヒント'
			],
			shots: [
				{ file: 'completion', label: '補完', alt: 'C++ のメンバー補完の一覧' },
				{ file: 'quickfix', label: '修正候補', alt: 'NULL を nullptr に直す修正候補' }
			]
		},
		{
			id: 'debug',
			title: 'アセンブリと<wbr>デバッガ',
			body: 'Release ビルドの<wbr>アセンブリを<wbr>ソースの<wbr>横に<wbr>出せます。<wbr>対応する<wbr>行は<wbr>同じ<wbr>色に<wbr>なります。',
			points: [
				'Alt+2 で Release のアセンブリを横に表示',
				'CodeLLDB でブレークポイント、ステップ実行、変数、レジスタ',
				'逆アセンブル表示では命令単位でステップ'
			],
			shots: [
				{ file: 'assembly', label: 'アセンブリ', alt: 'C++ のソースと Release のアセンブリ' },
				{ file: 'debugger', label: 'デバッガー', alt: 'ブレークポイントで停止したデバッガー' }
			]
		},
		{
			id: 'agents',
			title: 'エージェント<wbr>ワークスペース',
			body: 'タスクごとに<wbr> git worktree&nbsp;と<wbr>ターミナルを<wbr>分けて、<wbr>並行して<wbr>動かせます。',
			points: [
				'入力待ちのタスクにはバッジが付く',
				'差分を確認してから --no-ff で取り込む',
				'内蔵の MCP サーバーから、選択範囲や診断を渡せる'
			],
			shots: [
				{ file: 'agents-diff', label: '差分の確認', alt: 'エージェントのタスクの差分' },
				{ file: 'agents', label: 'タスク一覧', alt: '2 つのタスクとそれぞれのターミナル' }
			]
		},
		{
			id: 'workspace',
			title: 'ほかの<wbr>言語',
			body: 'CMake&nbsp;の<wbr>ターゲットも、<wbr>プラグインが<wbr>見つけた<wbr>ターゲットも、<wbr>同じ<wbr>一覧から<wbr>実行します。',
			points: [
				'JavaScript / TypeScript と Python のプラグインを同梱',
				'画面分割、内蔵ターミナル、Git の履歴',
				'コンソール、Win32 GUI、WebAssembly のテンプレート'
			],
			shots: [
				{ file: 'multi-language', label: 'C++ と JS', alt: 'C++ と JavaScript を並べて表示' },
				{ file: 'history', label: 'Git', alt: 'Git の履歴グラフ' },
				{ file: 'templates', label: 'テンプレート', alt: '新規プロジェクトの種類の一覧' }
			]
		}
	],
	cli: {
		title: 'コマンドライン版<wbr> probe',
		body: 'ちょっと<wbr>確認したい<wbr>ときや、<wbr>AI エージェントに<wbr>使わせる<wbr>ときの<wbr>コマンドです。',
		lines: [
			['probe errors <folder>', 'エラーと警告だけを簡潔に表示'],
			['probe build  <folder> [target]', 'プロジェクトやターゲットをビルド'],
			['probe run    <folder> <target>', 'ターゲットを実行'],
			['probe asm    <folder> <source>', 'ソースと対応した Release アセンブリ']
		]
	},
	keys: {
		title: 'ショートカット',
		items: [
			['Ctrl+F9', 'ビルド'],
			['Shift+F10', '実行'],
			['Shift+F9', 'デバッグ'],
			['Alt+2', 'アセンブリ'],
			['Alt+F12', 'ターミナル'],
			['Ctrl+B', '定義へ移動'],
			['Ctrl+Shift+F', 'ファイル内検索'],
			['Alt+Enter', '修正候補']
		]
	},
	install: {
		title: 'インストール',
		steps: [
			'Visual Studio Build Tools（MSVC）をインストールする。',
			'GitHub Releases から PrestoIDE-Setup-<バージョン>.exe をダウンロードする。',
			'実行する。管理者権限は不要で、PATH は変更しません。'
		],
		bundled: 'CMake、Ninja、clangd、CodeLLDB は同梱されています。',
		warning:
			'インストーラーはコード署名していないため、Windows SmartScreen の警告が出ることがあります。'
	},
	zoom: '原寸で開く',
	skip: '本文へ移動',
	navLabel: 'メイン',
	specs: '性能'
};

export const content: Record<Lang, Content> = { en, ja };

// Firefox は "C/" の後ろで改行するので、まとめて改行しない指定にする (固定の文言にだけ使う)
export const unbroken = (text: string) =>
	text.replaceAll('C/C++', '<span class="nowrap">C/C++</span>');
