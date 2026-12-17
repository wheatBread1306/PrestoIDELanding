export type Lang = 'en' | 'ja';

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
	title: 'PrestoIDE — a small, fast C/C++ IDE for Windows',
	description:
		'A small, fast Windows IDE built directly on Win32. C/C++ works out of the box, and plugins add other languages.',
	nav: { features: 'Features', install: 'Install', download: 'Download' },
	hero: {
		title: 'A C/C++ IDE that starts before you wait for it.',
		body: 'PrestoIDE is built directly on Win32. No JVM and no browser engine in the core editor. C/C++ works out of the box, and plugins add other languages.',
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
			title: 'C++ that understands your code',
			body: 'clangd and Scintilla, ready without setup.',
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
			title: 'See what the compiler did',
			body: 'Release assembly sits next to your source, with matching lines in matching colors.',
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
			title: 'Run agent tasks side by side',
			body: 'Each task gets its own git worktree and terminal, so parallel work does not collide.',
			points: [
				'Badges show which task is waiting for input',
				'Review the diff, then merge with --no-ff',
				'Built-in MCP server shares selection and diagnostics'
			],
			shots: [
				{ file: 'agents-diff', label: 'Diff review', alt: 'Diff of one agent task' },
				{ file: 'agents', label: 'Tasks', alt: 'Two tasks, each with its own terminal' }
			]
		},
		{
			id: 'workspace',
			title: 'One window for the whole project',
			body: 'CMake targets and plugin targets appear in the same list.',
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
		title: 'Also from the command line',
		body: 'probe is a small companion for quick checks and AI agents.',
		lines: [
			['probe errors <folder>', 'errors and warnings, concisely'],
			['probe build  <folder> [target]', 'build the project or a target'],
			['probe run    <folder> <target>', 'run a target'],
			['probe asm    <folder> <source>', 'correlated Release assembly']
		]
	},
	keys: {
		title: 'Keyboard first',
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
			'Run it. No administrator rights needed, and PATH is left untouched.'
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
	title: 'PrestoIDE — 軽くて速い Windows 用の C/C++ IDE',
	description:
		'Win32 を直接叩いて作った、軽くて速い Windows 用の IDE。C/C++ は設定なしで動き、ほかの言語はプラグインで足せます。',
	nav: { features: '機能', install: 'インストール', download: 'ダウンロード' },
	hero: {
		title: '待つ前に起動する、C/C++ の IDE。',
		body: 'PrestoIDE は Win32 を直接叩いて作った IDE です。本体は JVM もブラウザエンジンも使いません。C/C++ は設定なしで動き、ほかの言語はプラグインで足せます。',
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
			title: 'コードを理解する C++ 編集',
			body: 'clangd と Scintilla が、設定なしで使えます。',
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
			title: 'コンパイラの出力が見える',
			body: 'Release のアセンブリをソースの横に並べ、対応する行を同じ色で示します。',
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
			title: 'エージェントの作業を並べて進める',
			body: 'タスクごとに git worktree とターミナルを持つので、並行作業がぶつかりません。',
			points: [
				'入力待ちのタスクはバッジで分かる',
				'差分を確認してから --no-ff で取り込む',
				'内蔵の MCP サーバーが選択範囲や診断を渡す'
			],
			shots: [
				{ file: 'agents-diff', label: '差分の確認', alt: 'エージェントのタスクの差分' },
				{ file: 'agents', label: 'タスク一覧', alt: '2 つのタスクとそれぞれのターミナル' }
			]
		},
		{
			id: 'workspace',
			title: 'プロジェクト全体を 1 つの窓で',
			body: 'CMake のターゲットと、プラグインのターゲットが同じ一覧に並びます。',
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
		title: 'コマンドラインからも',
		body: 'probe は、手早い確認や AI エージェント向けの小さなコマンドです。',
		lines: [
			['probe errors <folder>', 'エラーと警告だけを簡潔に表示'],
			['probe build  <folder> [target]', 'プロジェクトやターゲットをビルド'],
			['probe run    <folder> <target>', 'ターゲットを実行'],
			['probe asm    <folder> <source>', 'ソースと対応した Release アセンブリ']
		]
	},
	keys: {
		title: 'キーボードで操作できる',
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
