export const LANGS = ['id', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export type QType = 'pg' | 'out' | 'dbg' | 'kode';
export type CourseSlug = 'beginner' | 'advanced' | 'ai-agent';
export type PageSlug = CourseSlug | 'exercises';
export const PAGE_SLUGS = ['beginner', 'exercises', 'advanced', 'ai-agent'] as const satisfies readonly PageSlug[];

const id = {
	site: 'Belajar Rust',
	langName: 'Bahasa Indonesia',
	language: 'Bahasa',
	toggleTheme: 'Ganti tema terang atau gelap',
	landing: {
		title: 'Belajar Rust dari nol sampai siap produksi',
		lead: 'Materi bertahap dengan analogi sehari-hari dan kode yang sudah diuji. Pilih level untuk mulai.',
		path: 'Pilih level',
		saved: 'Progres tersimpan di browser ini.',
		chaptersDone: (d: number, n: number) => `${d} dari ${n} bab selesai`,
		questionsRight: (d: number, n: number) => `${d} dari ${n} soal benar`,
	},
	levels: {
		beginner: { name: 'Pemula', desc: 'Dari sejarah Rust sampai REST API dengan Axum dan SQLite' },
		exercises: { name: 'Bank soal pemula', desc: 'Pilihan ganda, tebak output, perbaiki error, dan tulis kode' },
		advanced: { name: 'Tingkat lanjut', desc: 'Lifetime, concurrency, macro, testing, dan arsitektur produksi' },
		'ai-agent': { name: 'Spesialisasi: AI Agent', desc: 'Agent chat dengan Gemini, OpenAI, atau Ollama: streaming, tools, RAG, workflow' },
	} satisfies Record<PageSlug, { name: string; desc: string }>,
	units: {
		chapters: (n: number) => `${n} bab`,
		questions: (n: number) => `${n} soal`,
	},
	course: {
		progress: 'Progres belajar',
		progressCount: (d: number, n: number) => `${d} / ${n} bab`,
		chapter: 'Bab',
		chapterList: 'Daftar bab',
		markDone: 'Tandai bab ini selesai',
		done: 'Selesai',
		next: 'Berikutnya',
		home: 'Beranda',
		allLevels: 'Semua level',
		legend: [
			{ tone: 'oxide', name: 'Analogi', text: 'penjelasan dengan perumpamaan' },
			{ tone: 'primary', name: 'Tips/Info', text: 'catatan tambahan' },
			{ tone: 'warn', name: 'Hati-hati', text: 'jebakan umum' },
		],
		related: 'Lanjutkan ke',
		footer: 'Tandai bab yang sudah selesai; progresmu disimpan di browser ini.',
		copy: 'Salin',
		copied: 'Tersalin',
	},
	bank: {
		score: 'Skor kamu',
		scoreCount: (d: number, n: number) => `/ ${n} benar`,
		topics: 'Daftar topik',
		topic: 'Topik',
		filter: 'Saring soal',
		all: 'Semua',
		types: { pg: 'Pilihan ganda', out: 'Tebak output', dbg: 'Perbaiki error', kode: 'Tulis kode' } satisfies Record<QType, string>,
		openAll: 'Buka semua jawaban',
		closeAll: 'Tutup semua jawaban',
		gotIt: 'Saya benar',
		readLesson: 'Baca materinya',
		backToLessons: 'Kembali ke materi pemula',
		empty: 'Tidak ada soal untuk filter ini.',
		footer: 'Centang "Saya benar" pada soal yang berhasil kamu jawab; skornya disimpan di browser ini.',
	},
	install: {
		button: 'Pasang',
		app: 'aplikasi',
		text: 'Materi bisa dibaca tanpa internet',
		ios: 'Di Safari, ketuk Bagikan, lalu Tambah ke Layar Utama.',
	},
	offline: {
		title: 'Kamu sedang offline',
		text: 'Halaman ini belum tersimpan di perangkatmu. Sambungkan internet, lalu coba lagi.',
		retry: 'Coba lagi',
		saved: 'Bisa dibaca sekarang',
	},
	credit: {
		title: 'Web ini dibuat oleh',
		madeBy: 'Dibuat oleh',
		text: 'Semua materinya gratis dan bisa dibaca tanpa akun. Punya pertanyaan atau masukan? Sapa saja lewat media sosial di bawah.',
		follow: 'Media sosial',
		never: 'Jangan tampilkan lagi',
		close: 'Mengerti',
	},
	notFound: {
		title: 'Halaman tidak ditemukan',
		text: 'Alamat ini tidak ada. Pilih level dari beranda.',
		back: 'Kembali ke beranda',
	},
	close: 'Tutup',
	rail: {
		close: 'Tutup panel',
		open: 'Buka panel',
		resize: 'Ubah lebar panel',
		resizeHint: 'Geser untuk mengubah lebar, klik dua kali untuk ukuran awal',
	},
	toggleDone: (title: string, done: boolean) => (done ? `Batalkan tanda selesai: ${title}` : `Tandai selesai: ${title}`),
	terminal: { output: 'Halo, Rustacean! 🦀', label: 'Terminal' },
	badge: 'Rust 1.97 · edisi 2024',
	seo: {
		siteName: 'Belajar Rust',
		locale: 'id_ID',
		home: {
			title: 'Belajar Rust: dari Nol sampai Siap Produksi',
			description:
				'Belajar Rust gratis dalam bahasa Indonesia: 51 bab bertahap dari dasar sampai REST API, Rust tingkat lanjut, dan AI agent, plus 72 soal latihan.',
		},
		beginner: {
			title: 'Belajar Rust untuk Pemula: dari Dasar sampai REST API',
			description:
				'Kursus Rust untuk pemula: variabel, ownership, borrowing, error handling, async Tokio, sampai REST API dengan Axum dan SQLite. 23 bab dengan kode teruji.',
		},
		advanced: {
			title: 'Rust Tingkat Lanjut: Lifetime, Async, Macro, Produksi',
			description:
				'Rust tingkat lanjut: lifetime, trait lanjutan, smart pointer, thread dan async, thiserror dan anyhow, macro, testing, performa, unsafe, hingga API produksi.',
		},
		'ai-agent': {
			title: 'AI Agent dengan Rust: Gemini, OpenAI, atau Ollama',
			description:
				'Bangun AI agent dengan Rust memakai Gemini gratis, OpenAI, atau Ollama: cara dapat API key, streaming, tool calling, RAG, workflow, dan REST API dengan SSE.',
		},
		exercises: {
			title: 'Bank Soal Rust Pemula: 72 Latihan dan Kunci Jawaban',
			description:
				'72 soal latihan Rust untuk pemula dengan kunci jawaban: pilihan ganda, tebak output, perbaiki error, dan tulis kode, dari Cargo sampai REST API dan SQLx.',
		},
		notFound: { title: 'Halaman tidak ditemukan', description: 'Halaman ini tidak ada.' },
		breadcrumbHome: 'Beranda',
		level: { beginner: 'Pemula', advanced: 'Tingkat lanjut' },
	},
};

type Dict = typeof id;

const en: Dict = {
	site: 'Learn Rust',
	langName: 'English',
	language: 'Language',
	toggleTheme: 'Switch between light and dark theme',
	landing: {
		title: 'Learn Rust from zero to production',
		lead: 'Step-by-step lessons with everyday analogies and tested code. Pick a level to start.',
		path: 'Pick a level',
		saved: 'Progress is saved in this browser.',
		chaptersDone: (d, n) => `${d} of ${n} chapters done`,
		questionsRight: (d, n) => `${d} of ${n} questions right`,
	},
	levels: {
		beginner: { name: 'Beginner', desc: "From Rust's history to a REST API with Axum and SQLite" },
		exercises: { name: 'Beginner question bank', desc: 'Multiple choice, guess the output, fix the error, write code' },
		advanced: { name: 'Advanced', desc: 'Lifetimes, concurrency, macros, testing, and production architecture' },
		'ai-agent': { name: 'Specialization: AI Agent', desc: 'A chat agent with Gemini, OpenAI, or Ollama: streaming, tools, RAG, workflows' },
	},
	units: {
		chapters: (n) => `${n} chapters`,
		questions: (n) => `${n} questions`,
	},
	course: {
		progress: 'Your progress',
		progressCount: (d, n) => `${d} / ${n} chapters`,
		chapter: 'Chapter',
		chapterList: 'Chapters',
		markDone: 'Mark chapter as done',
		done: 'Done',
		next: 'Next',
		home: 'Home',
		allLevels: 'All levels',
		legend: [
			{ tone: 'oxide', name: 'Analogy', text: 'explained through a comparison' },
			{ tone: 'primary', name: 'Tip/Info', text: 'extra notes' },
			{ tone: 'warn', name: 'Watch out', text: 'common pitfalls' },
		],
		related: 'Continue with',
		footer: 'Mark the chapters you finish; your progress is saved in this browser.',
		copy: 'Copy',
		copied: 'Copied',
	},
	bank: {
		score: 'Your score',
		scoreCount: (d, n) => `/ ${n} correct`,
		topics: 'Topics',
		topic: 'Topic',
		filter: 'Filter questions',
		all: 'All',
		types: { pg: 'Multiple choice', out: 'Guess the output', dbg: 'Fix the error', kode: 'Write code' },
		openAll: 'Show all answers',
		closeAll: 'Hide all answers',
		gotIt: 'I got it right',
		readLesson: 'Read the lesson',
		backToLessons: 'Back to the beginner lessons',
		empty: 'No questions match this filter.',
		footer: 'Tick "I got it right" on the questions you answered correctly; your score is saved in this browser.',
	},
	install: {
		button: 'Install',
		app: 'app',
		text: 'Read the lessons without internet',
		ios: 'In Safari, tap Share, then Add to Home Screen.',
	},
	offline: {
		title: "You're offline",
		text: 'This page is not saved on your device yet. Connect to the internet, then try again.',
		retry: 'Try again',
		saved: 'Ready to read now',
	},
	credit: {
		title: 'This site was made by',
		madeBy: 'Made by',
		text: 'Every course is free to read without an account. Questions or feedback? Say hello on social media below.',
		follow: 'Social media',
		never: "Don't show this again",
		close: 'Got it',
	},
	notFound: {
		title: 'Page not found',
		text: 'This address does not exist. Pick a level from the home page.',
		back: 'Back to home',
	},
	close: 'Close',
	rail: {
		close: 'Close panel',
		open: 'Open panel',
		resize: 'Resize panel',
		resizeHint: 'Drag to resize, double-click to reset',
	},
	toggleDone: (title, done) => (done ? `Unmark as done: ${title}` : `Mark as done: ${title}`),
	terminal: { output: 'Hello, Rustacean! 🦀', label: 'Terminal' },
	badge: 'Rust 1.97 · 2024 edition',
	seo: {
		siteName: 'Learn Rust',
		locale: 'en_US',
		home: {
			title: 'Learn Rust: From Zero to Production',
			description:
				'Learn Rust for free: 51 step-by-step chapters from the basics to a REST API, advanced Rust, and AI agents, plus 72 practice questions.',
		},
		beginner: {
			title: 'Rust for Beginners: From the Basics to a REST API',
			description:
				'A Rust course for beginners: variables, ownership, borrowing, error handling, async Tokio, and a REST API with Axum and SQLite. 23 chapters with tested code.',
		},
		advanced: {
			title: 'Advanced Rust: Lifetimes, Async, Macros, Production',
			description:
				'Advanced Rust: lifetimes, advanced traits, smart pointers, threads and async, thiserror and anyhow, macros, testing, performance, unsafe, and production APIs.',
		},
		'ai-agent': {
			title: 'Build AI Agents in Rust: Gemini, OpenAI, or Ollama',
			description:
				'Build an AI agent in Rust with free Gemini, OpenAI, or Ollama: getting an API key, streaming, tool calling, RAG, workflows, and a REST API with SSE.',
		},
		exercises: {
			title: 'Rust Practice Questions: 72 Exercises with Answers',
			description:
				'72 Rust practice questions for beginners with answer keys: multiple choice, guess the output, fix the error, and write code, from Cargo to REST APIs and SQLx.',
		},
		notFound: { title: 'Page not found', description: 'This page does not exist.' },
		breadcrumbHome: 'Home',
		level: { beginner: 'Beginner', advanced: 'Advanced' },
	},
};

export const dict: Record<Lang, Dict> = { id, en };
export const isLang = (v: string | undefined | null): v is Lang => v === 'id' || v === 'en';
