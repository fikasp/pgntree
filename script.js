// @p PGNtree
//========================
//#region @r CONFIG
//========================
const CONFIG = {
	storage_key: 'PGN_settings',
	pieceThemePath: 'img/{piece}.png',
	minBoardSize: 150,
	maxBoardSize: 750,
	boardGap: 10,
	// Tree view
	treeNodeSize: 160,
	treeLabelHeight: 26,
	treeCaptionHeight: 22,
	treeGapDepth: 70,
	treeGapRow: 28,
	treeMinScale: 0.02,
	treeMaxScale: 3,
	treeStartBoardPx: 90,
	treeAnimMs: 250,
	// Engine
	enginePath: 'vendor/stockfish/stockfish-19-lite-single.js',
	engineHashMb: 32,
	engineWatchMs: 5000,
	editorMinBoard: 180,
	engineBarMinDepth: 8,
}
// #endregion
//========================
//#region @r UTILITIES
//========================
// @g Logger
//------------------------
const Log = {
	// Config
	config: {
		active: true,
		maxDepth: Infinity,
		location: { active: true, style: 'font-size: 0.9em; font-style: italic; color: dimgray;' },
		divider: { active: false, style: 'font-size: 1.1em; font-weight: bold;', char: '-', length: 12 },
		group: { active: true, style: 'font-size: 1.2em; font-weight: bold;', collapsed: false },
		depth: { active: true, char: ' ' },
	},
	styles: {
		blue: { active: true, style: 'color: steelblue;' },
		gray: { active: true, style: 'color: gray;' },
		orange: { active: true, style: 'color: orange;' },
		red: { active: true, style: 'color: red;' },
		white: { active: true, style: 'color: white;' },
		yellow: { active: true, style: 'color: yellow;' },
	},

	// Depth
	_depth: 0,

	// Should log
	_shouldLog() {
		return this.config.active && this._depth <= this.config.maxDepth
	},

	// Get indent
	_getIndent() {
		return this.config.depth.active ? this.config.depth.char.repeat(this._depth) : ''
	},

	// Get caller info
	_getCallerInfo: (idx) => {
		const line = new Error().stack?.split('\n')[idx]?.trim() || ''
		const match = line.match(/at\s+(.+?)\s+\((.+)\)/) || line.match(/^(.+?)@(.+)/)
		if (!match) return { caller: '', location: '' }

		const fullName = match[1]
		const parts = fullName.split('.')
		const caller = parts.pop()
		const fullPath = match[2] || match[1]
		const loc = fullPath.match(/([^\/\\]+):(\d+):\d+/)
		const location = loc ? `${loc[1]}:${loc[2]}` : ''
		return { caller, location }
	},

	// Format args
	_formatArgs: (args) =>
		args
			.map((a) =>
				a instanceof HTMLElement ? `[${a.tagName}]` : typeof a === 'object' ? JSON.stringify(a, null, 2) : a,
			)
			.join(', '),

	// Enter with style
	_enterWithStyle(color, ...data) {
		if (!this.config.active || !this.styles[color]?.active) return

		const indent = this._getIndent()
		const { caller, location } = this._getCallerInfo(4)

		if (this._depth <= this.config.maxDepth) {
			const formatted = data.length > 0 ? this._formatArgs(data) : ''
			const message = `${indent}→ ${caller}(${formatted})`
			console.log(`%c${message}`, this.styles[color].style)

			if (this.config.location.active) {
				console.log(`${indent}%c→ ${location}`, this.config.location.style)
			}
		}
		this._depth++
	},

	// Start with style
	_startWithStyle(color, text = null) {
		if (!this._shouldLog() || !this.config.group.active || !this.styles[color]?.active) return

		const indent = this._getIndent()
		const displayText = text !== null ? text : this._getCallerInfo(5).caller
		const method = this.config.group.collapsed ? console.groupCollapsed : console.group

		const combinedStyle = `${this.config.group.style} ${this.styles[color].style}`
		method(`${indent}%c${displayText}`, combinedStyle)
	},

	// Styled
	_styled(mode, ...args) {
		if (!this._shouldLog() || !this.styles[mode]?.active) return
		const { location } = this._getCallerInfo(4)
		const content = this._formatArgs(args)
		const style = this.styles[mode].style
		const indent = this._getIndent()

		let message = `${indent}%c${content}`
		let styles = [style]

		if (this.config.location.active) {
			message += `\n${indent}%c→ ${location}`
			styles.push(this.config.location.style)
		}
		console.log(message, ...styles)
	},

	// Enter
	enter(...data) {
		if (!this.config.active) return

		const indent = this._getIndent()
		const { caller, location } = this._getCallerInfo(3)

		if (this._depth <= this.config.maxDepth) {
			const formatted = data.length > 0 ? this._formatArgs(data) : ''
			console.log(`${indent}→ ${caller}(${formatted})`)

			if (this.config.location.active) {
				console.log(`${indent}%c→ ${location}`, this.config.location.style)
			}
		}
		this._depth++
	},

	// Exit
	exit() {
		if (!this.config.active) return
		this._depth = Math.max(0, this._depth - 1)
	},

	// Start
	start(text = null) {
		if (!this._shouldLog() || !this.config.group.active) return

		const indent = this._getIndent()
		const displayText = text !== null ? text : this._getCallerInfo(3).caller
		const method = this.config.group.collapsed ? console.groupCollapsed : console.group

		method(`${indent}%c${displayText}`, `${this.config.group.style} color: yellow;`)
	},

	// End
	end() {
		if (!this.config.active || !this.config.group.active) return
		console.groupEnd()
	},

	// Default
	default(...args) {
		if (!this._shouldLog()) return
		const indent = this._getIndent()
		console.log(indent, ...args)
		if (this.config.location.active) {
			const { location } = this._getCallerInfo(3)
			console.log(`${indent}%c↑ ${location}`, this.config.location.style)
		}
	},

	// Error
	error(...args) {
		if (!this._shouldLog()) return
		const indent = this._getIndent()
		console.error(indent, ...args)
	},

	// Warn
	warn(...args) {
		if (!this._shouldLog()) return
		const indent = this._getIndent()
		console.warn(indent, ...args)
	},

	// Divider
	divider(text = '') {
		if (!this._shouldLog() || !this.config.divider.active) return

		const char = this.config.divider.char
		const style = this.config.divider.style
		const indent = this._getIndent()

		if (text) {
			console.log(`${indent}%c${text}\n${indent}${char.repeat(text.length)}`, style)
		} else {
			console.log(`${indent}%c${char.repeat(this.config.divider.length)}`, style)
		}
	},

	// Init
	init() {
		Object.keys(this.styles).forEach((color) => {
			this[color] = (...args) => this._styled(color, ...args)
			this.start[color] = (text = null) => this._startWithStyle(color, text)
			this.enter[color] = (...data) => this._enterWithStyle(color, ...data)
		})
	},
}

// @g Storage
//------------------------
const Storage = {
	// Get
	get: (key, defaultValue = null) => {
		try {
			const item = localStorage.getItem(key)
			return item ? JSON.parse(item) : defaultValue
		} catch (e) {
			Log.red('Storage read error:', e)
			return defaultValue
		}
	},
	// Set
	set: (key, value) => {
		try {
			localStorage.setItem(key, JSON.stringify(value))
			return true
		} catch (e) {
			Log.red('Storage write error:', e)
			return false
		}
	},
}

// @g DOM API
//------------------------
const DOM = {
	// Selectors
	get: (selector) => document.querySelector(selector),
	getAll: (selector) => document.querySelectorAll(selector),
	getById: (id) => document.getElementById(id),

	// Properties
	getValue: (element) => element?.value || '',
	setValue: (element, value) => element && (element.value = value),
	setDisabled: (element, disabled) => element && (element.disabled = disabled),
	isDisabled: (element) => element?.disabled || false,

	// Content
	clear: (element) => element && (element.innerHTML = ''),
	setHTML: (element, html) => element && (element.innerHTML = html),
	setText: (element, text) => element && (element.innerText = text),
	getText: (element) => element?.innerText || '',
	getHTML: (element) => element?.innerHTML || '',

	// Classes
	addClass: (element, className) => element?.classList.add(className),
	removeClass: (element, className) => element?.classList.remove(className),
	toggleClass: (element, className) => element?.classList.toggle(className),
	hasClass: (element, className) => element?.classList.contains(className) || false,

	// Styles
	setStyle: (element, property, value) => {
		if (!element) return
		if (typeof property === 'object') {
			Object.entries(property).forEach(([key, val]) => (element.style[key] = val))
		} else {
			element.style[property] = value
		}
	},
	getStyle: (element, property) => (element ? getComputedStyle(element)[property] : null),
	setCSS: (property, value) => document.documentElement.style.setProperty(property, value),

	// Attributes
	getAttr: (element, name) => element?.getAttribute(name),
	setAttr: (element, name, value) => element?.setAttribute(name, value),
	removeAttr: (element, name) => element?.removeAttribute(name),
	hasAttr: (element, name) => element?.hasAttribute(name) || false,

	// Visibility
	hide: (element) => element && (element.style.display = 'none'),
	show: (element, display = 'block') => element && (element.style.display = display),
	isVisible: (element) => (element ? element.style.display !== 'none' : false),

	// Events
	on: (element, event, handler, options) => element?.addEventListener(event, handler, options),
	off: (element, event, handler, options) => element?.removeEventListener(event, handler, options),
	trigger: (element, eventName) => {
		if (element) {
			const event = new Event(eventName, { bubbles: true })
			element.dispatchEvent(event)
		}
	},
	onSelectWheel: (selectElement, callback) => {
		if (!selectElement) return
		DOM.on(selectElement, 'wheel', (event) => {
			event.preventDefault()
			const currentIndex = selectElement.selectedIndex
			const maxIndex = selectElement.options.length - 1
			const newIndex = event.deltaY > 0 ? Math.min(currentIndex + 1, maxIndex) : Math.max(currentIndex - 1, 0)
			if (newIndex !== currentIndex) {
				selectElement.selectedIndex = newIndex
				callback()
			}
		})
	},

	// Manipulation
	remove: (element) => element?.remove(),
	append: (parent, child) => parent?.appendChild(child),
	create: ({ type = 'div', parent, children, listeners, dataset, ...attributes }) => {
		const element = document.createElement(type)
		if (parent) parent.appendChild(element)
		if (dataset) {
			Object.entries(dataset).forEach(([key, value]) => {
				element.dataset[key] = value
			})
		}
		if (attributes) {
			Object.entries(attributes).forEach(([key, value]) => {
				element.setAttribute(key, value)
			})
		}
		if (listeners) {
			Object.entries(listeners).forEach(([key, value]) => {
				element.addEventListener(key, value)
			})
		}
		if (children) {
			if (!Array.isArray(children)) children = [children]
			children.forEach((child) => {
				if (typeof child === 'string' || typeof child === 'number') {
					element.appendChild(document.createTextNode(child))
				} else if (child instanceof HTMLElement) {
					element.appendChild(child)
				}
			})
		}
		return element
	},

	// Document
	setFavicon: (canvas) => {
		const existingLink = DOM.get("link[rel='icon']")
		if (existingLink) DOM.remove(existingLink)
		DOM.create({
			type: 'link',
			rel: 'icon',
			href: canvas.toDataURL('image/png'),
			parent: document.head,
		})
	},
	setTitle: (title) => (document.title = title),
	scrollTo: (element, options) => element?.scrollTo(options),
}

// @g Tools
//------------------------
const Tools = {
	// Debounce
	debounce: (func, delay) => {
		let timeoutId
		return function (...args) {
			clearTimeout(timeoutId)
			timeoutId = setTimeout(() => func.apply(this, args), delay)
		}
	},

	// Download text as file
	download: (filename, text, mime = 'text/plain') => {
		const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
		const link = DOM.create({ type: 'a', href: url, download: filename })
		link.click()
		setTimeout(() => URL.revokeObjectURL(url), 1000)
	},

	// Lighten color
	lightenColor: (hex, percent) =>
		'#' +
		hex.slice(1).replace(/../g, (c) =>
			Math.round(parseInt(c, 16) + (255 - parseInt(c, 16)) * percent)
				.toString(16)
				.padStart(2, '0'),
		),
}

// #endregion
//========================
//#region @r STATE
//========================

const STATE = {
	allGames: [],
	bigBoard: null,
	chessboards: [],
	currentBoardIndex: 0,
	lastWidth: window.innerWidth,
	lastHeight: window.innerHeight,
	pgnString: '',
	positions: [],
	settings: {
		darkColor: '#998877',
		highlightColor: '#336699',
		orientation: 'white',
		columns: 3,
		view: 'tree',
		treeLayout: 'horizontal',
		engine: false,
		engineLines: 3,
		engineDepth: '20',
		engineArrows: 'on',
	},
	touchStartX: 0,
	touchEndX: 0,
	treeAll: null,
	source: '',
	treeName: 'Nowe drzewo',
	dirty: false,
	gridNode: null,
	edit: { undo: [], redo: [] },
	editor: { board: null, game: null, promotion: null, selected: null, selectedNode: null, press: null, drag: null, boardSize: 0 },
	menu: { node: null },
	engine: {
		worker: null,
		ready: false,
		running: 0,
		waiting: true,
		lines: [],
		shown: null,
		depth: 0,
		nodeFen: null,
		terminal: '',
		error: '',
		timer: 0,
		watch: 0,
		badFen: null,
		frame: 0,
	},
	tree: {
		data: null,
		nodes: [],
		cells: new Map(),
		layout: null,
		camera: { x: 0, y: 0, scale: 0.5 },
		anim: null,
		selected: null,
		hover: null,
		pathIds: new Set(),
		warnings: [],
		pieces: {},
		ctx: null,
		dpr: 1,
		width: 0,
		height: 0,
		frame: 0,
		pointers: new Map(),
		drag: null,
		pinch: null,
		lastClick: { node: null, time: 0 },
		lastMiddleClick: 0,
		needsHome: false,
		longPress: 0,
	},
}

// #endregion
//========================
//#region @r SELECTORS
//========================

const $ = {
	// Document
	body: document.body,
	root: document.documentElement,
	logo: DOM.getById('logo'),

	// Main areas
	boards: DOM.getById('boards'),

	// Header
	header: {
		root: DOM.get('.header'),
		center: DOM.get('.header__center'),
		right: DOM.get('.header__right'),
	},

	// Workspace (toolbar + editor + tree)
	workspace: {
		root: DOM.getById('workspace'),
		tabBoard: DOM.getById('btn-tab-board'),
		tabTree: DOM.getById('btn-tab-tree'),
		newTree: DOM.getById('btn-new'),
		undo: DOM.getById('btn-undo'),
		redo: DOM.getById('btn-redo'),
		del: DOM.getById('btn-delete'),
		grid: DOM.getById('btn-to-grid'),
		save: DOM.getById('btn-save'),
		engine: DOM.getById('btn-engine'),
	},

	// Editor (board panel)
	editor: {
		root: DOM.getById('editor'),
		board: DOM.getById('editor-board'),
		boardWrap: DOM.getById('editor-board-wrap'),
		opening: DOM.getById('editor-opening'),
		openingEco: DOM.getById('editor-opening-eco'),
		openingName: DOM.getById('editor-opening-name'),
		promotion: DOM.getById('promotion'),
		first: DOM.getById('btn-nav-first'),
		prev: DOM.getById('btn-nav-prev'),
		next: DOM.getById('btn-nav-next'),
		last: DOM.getById('btn-nav-last'),
	},

	// Context menu of tree nodes
	menu: {
		root: DOM.getById('tree-menu'),
		up: DOM.getById('menu-up'),
		down: DOM.getById('menu-down'),
	},

	// Engine panel
	engine: {
		root: DOM.getById('engine'),
		status: DOM.getById('engine-status'),
		bar: DOM.getById('engine-bar'),
		barWhite: DOM.getById('engine-bar-white'),
		eval: DOM.getById('engine-eval'),
		lines: DOM.getById('engine-lines'),
		arrows: DOM.getById('engine-arrows'),
	},

	// Export Modal
	export: {
		modal: DOM.getById('export-modal'),
		close: DOM.getById('btn-close-export'),
		name: DOM.getById('export-name'),
		scope: DOM.getById('export-scope'),
		format: DOM.getById('export-format'),
		save: DOM.getById('btn-export-save'),
	},

	// Tree view
	tree: {
		root: DOM.getById('tree'),
		canvas: DOM.getById('tree-canvas'),
		zoomIn: DOM.getById('btn-tree-zoom-in'),
		zoomOut: DOM.getById('btn-tree-zoom-out'),
		fit: DOM.getById('btn-tree-fit'),
		home: DOM.getById('btn-tree-home'),
	},

	// Big Board Modal (wszystko w jednym miejscu)
	bigBoard: {
		modal: DOM.getById('big-board-modal'),
		board: DOM.getById('big-board'),
		moveList: DOM.getById('move-list-display'),
		close: DOM.getById('btn-close-board'),
		prev: DOM.getById('btn-prev-move'),
		next: DOM.getById('btn-next-move'),
	},

	// Settings Modal
	settings: {
		modal: DOM.getById('settings-modal'),
		close: DOM.getById('btn-close-settings'),
		columns: DOM.getById('board-columns'),
		game: DOM.getById('game-select'),
		treeLayout: DOM.getById('tree-layout'),
		engineLines: DOM.getById('engine-lines-count'),
		engineDepth: DOM.getById('engine-depth'),
		engineArrows: DOM.getById('engine-arrows-toggle'),
		darkColor: DOM.getById('dark-color-picker'),
		highlightColor: DOM.getById('highlight-color-picker'),
	},

	// Error Modal
	error: {
		modal: DOM.getById('error-modal'),
		close: DOM.getById('btn-close-error'),
		ok: DOM.getById('btn-error-ok'),
	},

	// Toolbar buttons
	toolbar: {
		view: DOM.getById('btn-view'),
		orientation: DOM.getById('btn-orientation'),
		settings: DOM.getById('btn-settings'),
		print: DOM.getById('btn-print'),
		file: DOM.getById('btn-file'),
	},

	// File inputs
	file: {
		input: DOM.getById('pgn-file'),
	},
}

// #endregion
//========================
//#region @r PURE
//========================

const Pure = {
	// @b Game helpers
	//------------------------
	// Title of game for the select list
	gameTitle: (header, index) => {
		const known = (value) => value && value !== '?'
		if (known(header.Event)) return header.Event
		if (known(header.White) && known(header.Black)) return `${header.White} - ${header.Black}`
		return `Partia ${index + 1}`
	},

	// Is tree view (with editor) currently displayed
	isTreeMode: () => STATE.settings.view === 'tree',

	// Position that can occur in a game: valid FEN and the side NOT to move is not in check
	isLegalFen: (fen) => {
		if (!new Chess().validate_fen(fen).valid) return false
		const ranks = fen.trim().split(/\s+/)[0].split('/')
		const board = ranks.join('')
		if ((board.match(/K/g) || []).length !== 1 || (board.match(/k/g) || []).length !== 1) return false
		if (/[Pp]/.test(ranks[0]) || /[Pp]/.test(ranks[ranks.length - 1])) return false
		const parts = fen.trim().split(/\s+/)
		parts[1] = parts[1] === 'w' ? 'b' : 'w'
		parts[3] = '-'
		return !new Chess(parts.join(' ')).in_check()
	},

	// @b Board calculations
	//------------------------
	// Calculate optimal board size based on container width
	calculateBoardSize: (containerWidth, columns) => {
		Log.enter()
		let boardSize = (containerWidth - (columns - 1) * CONFIG.boardGap) / columns
		boardSize = Math.max(CONFIG.minBoardSize, Math.min(boardSize, CONFIG.maxBoardSize))
		Log.exit()
		return Math.floor(boardSize)
	},

	// Calculate maximum number of columns that fit
	calculateMaxColumns: (containerWidth) => {
		return Math.max(1, Math.floor((containerWidth + CONFIG.boardGap) / (CONFIG.minBoardSize + CONFIG.boardGap)))
	},

	// @b Color helpers
	//------------------------
	// Get current board colors from UI
	getBoardColors: () => {
		const darkColor = DOM.getValue($.settings.darkColor)
		const lightColor = Tools.lightenColor(darkColor, 0.5)
		return { darkColor, lightColor }
	},

	// Get current highlight color from UI
	getHighlightColor: () => DOM.getValue($.settings.highlightColor),
}

//#endregion
//========================
//#region @r PGN TREE
//========================
// Parser PGN z wariantami + model drzewa.
// Wymaga: chess.js (globalne Chess). Nie zależy od DOM ani od Log.

const PgnTree = {
	// @b Config
	//------------------------
	START_FEN: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',

	// komentarz {..} | komentarz ;.. | NAG | nawiasy | wyniki | numer ruchu | ruch
	TOKEN_REGEX: /\{[^}]*\}|;[^\r\n]*|\$\d+|\(|\)|1-0|0-1|1\/2-1\/2|\*|\d+\.+|[^\s(){};$]+/g,
	HEADER_REGEX: /^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]$/,

	NAG_SYMBOLS: { 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!' },

	// @g Pure helpers
	//------------------------

	// @b Split multi-game PGN text into game strings
	//------------------------
	splitGames: (pgn) => {
		const text = pgn.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
		const games = []
		let lines = []
		let hasHeader = false
		let hasMoves = false

		const flush = () => {
			if (hasHeader || hasMoves) games.push(lines.join('\n'))
			lines = []
			hasHeader = false
			hasMoves = false
		}

		text.split('\n').forEach((line) => {
			const t = line.trim()
			if (PgnTree.HEADER_REGEX.test(t)) {
				if (hasMoves) flush()
				hasHeader = true
				lines.push(line)
			} else if (t === '') {
				// bez nagłówków pusta linia kończy partię
				if (hasMoves && !hasHeader) flush()
				else lines.push(line)
			} else {
				hasMoves = true
				lines.push(line)
			}
		})
		flush()
		return games
	},

	// @b Split game string into headers and movetext
	//------------------------
	splitHeaders: (gameText) => {
		const headers = {}
		const body = []
		gameText.split('\n').forEach((line) => {
			const m = line.trim().match(PgnTree.HEADER_REGEX)
			if (m) headers[m[1]] = m[2].replace(/\\(["\\])/g, '$1')
			else body.push(line)
		})
		return { headers, movetext: body.join('\n') }
	},

	// @b Normalize SAN token (annotations, zero castling)
	//------------------------
	cleanSan: (raw) => {
		const san = raw
			.replace(/[!?]+$/, '')
			.replace(/e\.p\.$/, '')
			.replace(/^0-0-0/, 'O-O-O')
			.replace(/^0-0/, 'O-O')
		return san === '--' || san === 'Z0' ? '' : san
	},

	// @b Strip check/mate marks (key for matching children)
	//------------------------
	sanKey: (san) => san.replace(/[+#]/g, ''),

	// @g Tree model
	//------------------------

	// @b Create empty tree
	//------------------------
	createTree: (fen = PgnTree.START_FEN) => {
		const root = {
			id: 0,
			parent: null,
			children: [],
			san: '',
			key: '',
			from: null,
			to: null,
			promotion: null,
			color: null,
			moveNumber: parseInt(fen.split(' ')[5], 10) || 1,
			ply: 0,
			moveText: '',
			fen,
			comment: '',
			nags: [],
			labels: [],
			count: 0,
			lastGame: -1,
		}
		return { startFen: fen, root, nodeCount: 1, games: [] }
	},

	// @b Add move under parent (reuses existing child with same move)
	//------------------------
	addMove: (tree, parent, rawSan) => {
		const san = PgnTree.cleanSan(rawSan)
		if (!san) return null

		// szybka ścieżka: istniejące dziecko o tym samym SAN
		let node = parent.children.find((c) => c.key === PgnTree.sanKey(san))
		if (node) return node

		// walidacja i kanoniczny SAN
		const game = new Chess(parent.fen)
		// najpierw ścisły SAN (szybszy), potem tolerancyjny (np. "Nge2" bez potrzeby, "e7e8q")
		const move = game.move(san) || game.move(san, { sloppy: true })
		if (!move) return null

		const key = PgnTree.sanKey(move.san)
		node = parent.children.find((c) => c.key === key)
		if (node) return node

		const parts = parent.fen.split(' ')
		const moveNumber = parseInt(parts[5], 10) || 1
		const color = move.color
		node = {
			id: tree.nodeCount++,
			parent,
			children: [],
			san: move.san,
			key,
			from: move.from,
			to: move.to,
			promotion: move.promotion || null,
			color,
			moveNumber,
			ply: parent.ply + 1,
			moveText: color === 'w' ? `${moveNumber}. ${move.san}` : `${moveNumber}... ${move.san}`,
			fen: game.fen(),
			comment: '',
			nags: [],
			labels: [],
			count: 0,
			lastGame: -1,
		}
		parent.children.push(node)
		return node
	},

	// @g Parsing
	//------------------------

	// @b Parse movetext of one game into tree
	//------------------------
	parseMovetext: (tree, movetext, gameIndex, warnings) => {
		const tokens = movetext.match(PgnTree.TOKEN_REGEX) || []
		const stack = []
		let frame = { cur: tree.root, dead: false }
		let main = tree.root
		let result = null

		const warn = (msg) => warnings.push(`Partia ${gameIndex + 1}: ${msg}`)

		tokens.forEach((tok) => {
			const c = tok[0]

			// Comment
			if (c === '{' || c === ';') {
				const text = tok
					.slice(1, c === '{' ? -1 : undefined)
					.replace(/\[%[^\]]*\]/g, '')
					.trim()
				if (text && !frame.dead) frame.cur.comment += (frame.cur.comment ? ' ' : '') + text
				return
			}

			// NAG
			if (c === '$') {
				if (!frame.dead && frame.cur !== tree.root) frame.cur.nags.push(parseInt(tok.slice(1), 10))
				return
			}

			// Variation start: alternatywa dla ostatniego ruchu
			if (c === '(') {
				const alt = frame.cur.parent
				stack.push(frame)
				if (!alt || frame.dead) {
					if (!alt && !frame.dead) warn('wariant przed pierwszym ruchem')
					frame = { cur: tree.root, dead: true }
				} else {
					frame = { cur: alt, dead: false }
				}
				return
			}

			// Variation end
			if (c === ')') {
				if (stack.length === 0) warn('nadmiarowy nawias zamykający')
				else frame = stack.pop()
				return
			}

			// Result
			if (tok === '*' || tok === '1-0' || tok === '0-1' || tok === '1/2-1/2') {
				if (stack.length === 0) result = tok
				return
			}

			// Move number
			if (/^\d+\.+$/.test(tok)) return

			// Move
			if (frame.dead) return
			const node = PgnTree.addMove(tree, frame.cur, tok)
			if (!node) {
				warn(`nieprawidłowy ruch "${tok}" po ${frame.cur.moveText || 'pozycji startowej'}`)
				frame.dead = true
				return
			}
			if (node.lastGame !== gameIndex) {
				node.lastGame = gameIndex
				node.count++
			}
			frame.cur = node
			if (stack.length === 0) main = node
		})

		if (stack.length > 0) warn('niezamknięty wariant')
		return { end: main, result }
	},

	// @b Parse PGN text into trees
	//------------------------
	// options.merge = true  → partie z tą samą pozycją startową trafiają do jednego drzewa
	// options.merge = false → osobne drzewo dla każdej partii
	parse: (pgnString, { merge = true } = {}) => {
		const trees = []
		const byFen = new Map()
		const warnings = []

		PgnTree.splitGames(pgnString).forEach((gameText, index) => {
			const { headers, movetext } = PgnTree.splitHeaders(gameText)
			const fen = headers.SetUp === '0' || !headers.FEN ? PgnTree.START_FEN : headers.FEN

			let tree = merge ? byFen.get(fen) : null
			if (!tree) {
				tree = PgnTree.createTree(fen)
				trees.push(tree)
				if (merge) byFen.set(fen, tree)
			}

			const { end, result } = PgnTree.parseMovetext(tree, movetext, index, warnings)
			const label = headers.Event && headers.Event !== '?' ? headers.Event : `Partia ${index + 1}`
			end.labels.push(label)
			tree.games.push({ index, header: headers, result: headers.Result || result || '*' })
		})

		return { trees, warnings }
	},

	// @g Queries
	//------------------------

	// @b Path from root (excluded) to node
	//------------------------
	getPath: (node) => {
		const path = []
		for (let n = node; n && n.parent; n = n.parent) path.push(n)
		return path.reverse()
	},

	// @b Main line (first child chain)
	//------------------------
	getMainLine: (root) => {
		const line = []
		for (let n = root.children[0]; n; n = n.children[0]) line.push(n)
		return line
	},

	// @b Convert path to STATE.positions shape (for the big board modal)
	//------------------------
	toPositions: (path) =>
		path.map((n) => ({ fen: n.fen, moveText: n.moveText, color: n.color, from: n.from, to: n.to, node: n })),

	// @b Visit all nodes (depth-first, iterative)
	//------------------------
	walk: (root, callback) => {
		const stack = [root]
		while (stack.length) {
			const n = stack.pop()
			callback(n)
			for (let i = n.children.length - 1; i >= 0; i--) stack.push(n.children[i])
		}
	},

	// @b Line through node: path from start + continuation along first children
	//------------------------
	getLine: (node) => {
		const line = PgnTree.getPath(node)
		for (let n = node.children[0]; n; n = n.children[0]) line.push(n)
		return line
	},

	// @g Export
	//------------------------

	// @b Copy of tree limited to the line to node plus the whole subtree of node
	//------------------------
	extract: (tree, node) => {
		const copy = (source, parent) => ({
			...source,
			parent,
			children: [],
			labels: [...source.labels],
			nags: [...source.nags],
		})
		const root = copy(tree.root, null)
		let current = root
		PgnTree.getPath(node).forEach((step) => {
			const clone = copy(step, current)
			current.children.push(clone)
			current = clone
		})
		const stack = [[node, current]]
		while (stack.length) {
			const [source, target] = stack.pop()
			source.children.forEach((child) => {
				const clone = copy(child, target)
				target.children.push(clone)
				stack.push([child, clone])
			})
		}
		return { startFen: tree.startFen, root, nodeCount: tree.nodeCount, games: [] }
	},

	// @b Tag value escaping
	//------------------------
	escapeTag: (value) => String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"'),

	// @b Today as PGN date
	//------------------------
	today: () => {
		const d = new Date()
		const p = (n) => String(n).padStart(2, '0')
		return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`
	},

	// @b Header block (seven tag roster + FEN when needed)
	//------------------------
	buildHeaders: (tree, tags) => {
		const all = { Event: '?', Site: '?', Date: PgnTree.today(), Round: '?', White: '?', Black: '?', Result: '*', ...tags }
		if (tree.startFen !== PgnTree.START_FEN) {
			all.SetUp = '1'
			all.FEN = tree.startFen
		}
		return Object.entries(all)
			.map(([key, value]) => `[${key} "${PgnTree.escapeTag(value)}"]`)
			.join('\n')
	},

	// @b Tokens of a line; variations in parentheses (recursive only per variation)
	//------------------------
	// options: next(node) → next node of the line, variations(node) → alternatives written after node,
	//          commentOf(node) → comment text or ''
	moveTokens: (first, options) => {
		const { next, variations, commentOf } = options
		const out = []
		let node = first
		let needNumber = true
		while (node) {
			const number = node.color === 'w' ? `${node.moveNumber}. ` : needNumber ? `${node.moveNumber}... ` : ''
			out.push(number + node.san)
			needNumber = false
			node.nags.forEach((nag) => out.push(`$${nag}`))
			const comment = commentOf(node)
			if (comment) {
				out.push(`{${comment}}`)
				needNumber = true
			}
			variations(node).forEach((alt) => {
				const inner = PgnTree.moveTokens(alt, options)
				inner[0] = '(' + inner[0]
				inner[inner.length - 1] += ')'
				out.push(...inner)
				needNumber = true
			})
			node = next(node)
		}
		return out
	},

	// @b Comment text safe for PGN (labels of ending games are kept as comments)
	//------------------------
	commentText: (node, withLabels) =>
		[node.comment, ...(withLabels ? node.labels : [])]
			.filter(Boolean)
			.join(' ')
			.replace(/[\r\n]+/g, ' ')
			.replace(/}/g, ')'),

	// @b Wrap tokens to lines
	//------------------------
	wrapTokens: (tokens, width = 80) => {
		const lines = []
		let line = ''
		tokens.forEach((token) => {
			if (line && (line + ' ' + token).length > width) {
				lines.push(line)
				line = token
			} else {
				line = line ? line + ' ' + token : token
			}
		})
		if (line) lines.push(line)
		return lines.join('\n')
	},

	// @b One game with all variations
	//------------------------
	writeTree: (tree, name) => {
		const commentOf = (node) => PgnTree.commentText(node, true)
		const tokens = []
		const rootComment = commentOf(tree.root)
		if (rootComment) tokens.push(`{${rootComment}}`)
		if (tree.root.children[0]) {
			tokens.push(
				...PgnTree.moveTokens(tree.root.children[0], {
					next: (node) => node.children[0],
					variations: (node) => (node === node.parent.children[0] ? node.parent.children.slice(1) : []),
					commentOf,
				}),
			)
		}
		tokens.push('*')
		return `${PgnTree.buildHeaders(tree, { Event: name })}\n\n${PgnTree.wrapTokens(tokens)}\n`
	},

	// @b Separate game for every ending (named games and unnamed leaves)
	//------------------------
	writeGames: (tree, name, from) => {
		const ends = []
		PgnTree.walk(from || tree.root, (node) => {
			if (node.ply === 0) return
			if (node.labels.length) node.labels.forEach((label) => ends.push({ node, title: label }))
			else if (node.children.length === 0) ends.push({ node, title: null })
		})
		if (ends.length === 0) return ''
		return (
			ends
				.map(({ node, title }, index) => {
					const path = PgnTree.getPath(node)
					const tokens = PgnTree.moveTokens(path[0], {
						next: (n) => path[path.indexOf(n) + 1],
						variations: () => [],
						commentOf: (n) => PgnTree.commentText(n, false),
					})
					tokens.push('*')
					const tags = { Event: title || `${name} - linia ${index + 1}`, Round: String(index + 1) }
					return `${PgnTree.buildHeaders(tree, tags)}\n\n${PgnTree.wrapTokens(tokens)}\n`
				})
				.join('\n')
		)
	},

	// @b Export tree to PGN text
	//------------------------
	// options.format: 'tree' (one game with variations) | 'games' (a game per ending)
	// options.from: export only the line to this node and its subtree
	toPgn: (tree, { name = 'Drzewo', format = 'tree', from = null } = {}) => {
		if (format === 'games') return PgnTree.writeGames(tree, name, from)
		return PgnTree.writeTree(from ? PgnTree.extract(tree, from) : tree, name)
	},

	// @b Tree statistics
	//------------------------
	stats: (tree) => {
		let leaves = 0
		let maxPly = 0
		PgnTree.walk(tree.root, (n) => {
			if (n.children.length === 0) leaves++
			if (n.ply > maxPly) maxPly = n.ply
		})
		return { nodes: tree.nodeCount, leaves, maxPly, games: tree.games.length }
	},
}

//#endregion

//========================
//#region @r EFFECTS
//========================

const Effects = {
	// @b Apply highlight to squares
	//------------------------
	applyHighlight: (fromSquare, toSquare, highlightColor) => {
		if (!fromSquare || !toSquare) return
		const fromIsLight = DOM.hasClass(fromSquare, 'white-1e1d7')
		DOM.setStyle(fromSquare, 'backgroundColor', fromIsLight ? Tools.lightenColor(highlightColor, 0.5) : highlightColor)
		const toIsLight = DOM.hasClass(toSquare, 'white-1e1d7')
		DOM.setStyle(toSquare, 'backgroundColor', toIsLight ? Tools.lightenColor(highlightColor, 0.5) : highlightColor)
	},

	// @b Scroll to active move in list
	//------------------------
	scrollToActiveMove: () => {
		Log.enter()
		const activeMoveElement = DOM.get('.modal__move-list .active-move')
		if (!activeMoveElement) return
		const listContainer = activeMoveElement.parentElement
		const containerWidth = listContainer.clientWidth
		const scrollPosition = activeMoveElement.offsetLeft - containerWidth / 2 + activeMoveElement.offsetWidth / 2
		DOM.scrollTo(listContainer, { left: scrollPosition, behavior: 'smooth' })
		Log.exit()
	},

	// @b Draw mini chessboard on canvas
	//------------------------
	drawMiniBoard: (canvas) => {
		const { darkColor, lightColor } = Pure.getBoardColors()
		const ctx = canvas.getContext('2d')
		const size = canvas.width / 2
		ctx.fillStyle = lightColor
		ctx.fillRect(0, 0, size, size)
		ctx.fillRect(size, size, size, size)
		ctx.fillStyle = darkColor
		ctx.fillRect(size, 0, size, size)
		ctx.fillRect(0, size, size, size)
	},

	// @b Update logo and favicon
	//------------------------
	updateLogo: () => {
		Log.enter()
		const canvas = DOM.create({ type: 'canvas', width: 16, height: 16 })
		Effects.drawMiniBoard(canvas)
		Effects.drawMiniBoard($.logo)
		DOM.setFavicon(canvas)
		Log.exit()
	},

	// @b Show error modal with message
	//------------------------
	showError: (message) => {
		Log.red(message)
		const errorMessage = DOM.getById('error-message')
		DOM.setText(errorMessage, message)
		DOM.addClass($.error.modal, 'show-modal')
	},

	// @b Hide error modal
	//------------------------
	hideError: () => {
		Log.enter()
		DOM.removeClass($.error.modal, 'show-modal')
		Log.exit()
	},
}

// #endregion
//========================
//#region @r SETTINGS
//========================

const Settings = {
	// @b Load settings from storage
	//------------------------
	load: () => {
		Log.enter.blue(STATE.settings)
		const saved = Storage.get(CONFIG.storage_key, {})
		STATE.settings = { ...STATE.settings, ...saved, view: 'tree' }
		Log.exit()
	},

	// @b Save settings to storage
	//------------------------
	save: () => {
		const settings = {
			columns: DOM.getValue($.settings.columns),
			darkColor: DOM.getValue($.settings.darkColor),
			highlightColor: DOM.getValue($.settings.highlightColor),
			orientation: STATE.settings.orientation,
			treeLayout: STATE.settings.treeLayout,
			engine: STATE.settings.engine,
			engineLines: STATE.settings.engineLines,
			engineDepth: STATE.settings.engineDepth,
			engineArrows: STATE.settings.engineArrows,
		}
		Log.enter.blue(settings)
		Storage.set(CONFIG.storage_key, settings)
		Log.exit()
	},

	// @b Apply settings to UI
	//------------------------
	applyToUI: () => {
		Log.enter()
		DOM.setValue($.settings.columns, STATE.settings.columns)
		DOM.setValue($.settings.darkColor, STATE.settings.darkColor)
		DOM.setValue($.settings.highlightColor, STATE.settings.highlightColor)
		DOM.setValue($.settings.treeLayout, STATE.settings.treeLayout)
		DOM.setValue($.settings.engineLines, String(STATE.settings.engineLines))
		DOM.setValue($.settings.engineDepth, STATE.settings.engineDepth)
		DOM.setValue($.settings.engineArrows, STATE.settings.engineArrows)
		Settings.updateBoardColors()
		Settings.updateHighlightColor()
		Settings.updateColumnsSelect()
		Settings.updateBoardLayout()
		Settings.applyView()
		Log.exit()
	},

	// @b Update board colors in CSS
	//------------------------
	updateBoardColors: () => {
		Log.enter()
		const { darkColor, lightColor } = Pure.getBoardColors()
		DOM.setCSS('--board-dark-color', darkColor)
		DOM.setCSS('--board-light-color', lightColor)
		Effects.updateLogo()
		Log.exit()
	},

	// @b Update highlight color in CSS
	//------------------------
	updateHighlightColor: () => {
		Log.enter()
		const highlightColor = Pure.getHighlightColor()
		DOM.setCSS('--highlight-color', highlightColor)
		Log.exit()
	},

	// @b Update columns select options
	//------------------------
	updateColumnsSelect: () => {
		Log.enter()
		if (!$.settings.columns || !$.boards.clientWidth) {
			Log.exit()
			return
		}
		const containerWidth = $.boards.clientWidth - 20
		const maxColumns = Pure.calculateMaxColumns(containerWidth)
		DOM.clear($.settings.columns)
		for (let i = 1; i <= maxColumns; i++) {
			DOM.create({
				type: 'option',
				parent: $.settings.columns,
				children: i.toString(),
				value: i.toString(),
			})
		}
		let current = parseInt(STATE.settings.columns, 10)
		if (isNaN(current) || current > maxColumns || current < 1) current = maxColumns
		DOM.setValue($.settings.columns, current)
		STATE.settings.columns = current
		Log.exit()
	},

	// @b Update game select dropdown
	//------------------------
	updateGameSelect: (selected = null) => {
		Log.enter()
		DOM.clear($.settings.game)
		if (STATE.allGames.length === 0) {
			DOM.hide($.settings.game)
			DOM.hide($.header.center)
			Settings.updateHeaderHeight()
			Log.exit()
			return
		}
		DOM.show($.header.center, 'flex')
		DOM.show($.settings.game, 'block')
		if (STATE.allGames.length > 1) {
			DOM.create({
				type: 'option',
				parent: $.settings.game,
				children: 'Wszystkie partie (jedno drzewo)',
				value: 'all',
			})
		}
		STATE.allGames.forEach((game, index) => {
			DOM.create({
				type: 'option',
				parent: $.settings.game,
				children: game.title,
				value: index.toString(),
			})
		})
		if (selected !== null) DOM.setValue($.settings.game, selected)
		Settings.updateHeaderHeight()
		Log.exit()
	},

	// @b Update header height variable (workspace sits below the header)
	//------------------------
	updateHeaderHeight: () => DOM.setCSS('--header-height', `${$.header.root.offsetHeight}px`),

	// @b Switch between tree view (with editor) and grid view
	//------------------------
	applyView: () => {
		Log.enter()
		const treeOn = Pure.isTreeMode()
		if (treeOn) {
			DOM.addClass($.body, 'tree-mode')
			DOM.hide($.boards)
			DOM.show($.workspace.root, 'flex')
		} else {
			DOM.removeClass($.body, 'tree-mode')
			DOM.hide($.workspace.root)
			DOM.show($.boards, 'grid')
		}
		DOM.setAttr($.toolbar.view, 'title', treeOn ? 'Widok siatki' : 'Widok drzewa')
		DOM.setAttr($.toolbar.print, 'title', treeOn ? 'Zapisz widok jako PNG' : 'Drukuj')
		Settings.updateHeaderHeight()
		if (treeOn) {
			TreeView.resize()
			Editor.resize()
		} else {
			Settings.updateColumnsSelect()
		}
		Engine.viewChanged()
		Log.exit()
	},

	// @b Update board grid layout
	//------------------------
	updateBoardLayout: () => {
		Log.enter()
		if ($.settings.columns) {
			const columns = DOM.getValue($.settings.columns)
			DOM.setStyle($.boards, 'gridTemplateColumns', `repeat(${columns}, 1fr)`)
		}
		Log.exit()
	},
}

// #endregion
//========================
//#region @r RENDERERS
//========================

const Renderers = {
	// @b Highlight last moves on all boards
	//------------------------
	highlightMoves: () => {
		Log.enter()
		if (!STATE.positions.length) {
			Log.exit()
			return
		}
		const currentPosition = STATE.positions[STATE.currentBoardIndex]
		const highlightColor = Pure.getHighlightColor()

		STATE.chessboards.forEach(({ boardId }, index) => {
			const pos = STATE.positions[index]
			const fromSquare = DOM.get(`#${boardId} .square-${pos.from}`)
			const toSquare = DOM.get(`#${boardId} .square-${pos.to}`)
			Effects.applyHighlight(fromSquare, toSquare, highlightColor)
		})

		if (STATE.bigBoard && currentPosition) {
			const fromBig = DOM.get(`#big-board .square-${currentPosition.from}`)
			const toBig = DOM.get(`#big-board .square-${currentPosition.to}`)
			Effects.applyHighlight(fromBig, toBig, highlightColor)
		}

		Log.exit()
	},

	// @b Render all small boards in grid
	//------------------------
	renderBoards: () => {
		Log.enter()
		DOM.clear($.boards)
		STATE.chessboards.length = 0
		const currentSize = Pure.calculateBoardSize(
			$.boards.clientWidth - 20,
			parseInt(DOM.getValue($.settings.columns), 10),
		)

		STATE.positions.forEach((pos, index) => {
			const boardWrapper = DOM.create({
				type: 'div',
				class: 'board-wrapper',
				parent: $.boards,
			})
			DOM.setStyle(boardWrapper, 'width', `${currentSize}px`)

			const boardId = 'board-' + Date.now() + Math.random().toString(36).substr(2, 9)

			if (pos.moveText) {
				const moveInfo = DOM.create({
					type: 'div',
					class: 'move-info',
					parent: boardWrapper,
					children: pos.moveText,
				})
				if (
					(STATE.settings.orientation === 'white' && pos.color === 'w') ||
					(STATE.settings.orientation === 'black' && pos.color === 'b')
				) {
					DOM.addClass(moveInfo, 'bold-move')
				}
			}

			DOM.create({
				type: 'div',
				id: boardId,
				parent: boardWrapper,
			})

			const config = {
				position: pos.fen,
				draggable: false,
				pieceTheme: CONFIG.pieceThemePath,
				orientation: STATE.settings.orientation,
				showNotation: false,
			}
			const board = new Chessboard(boardId, config)
			STATE.chessboards.push({ board, boardId })
			DOM.on(boardWrapper, 'click', () => Handlers.modals.boardClick(index))
		})

		Settings.updateBoardLayout()
		Renderers.highlightMoves()
		Log.exit()
	},

	// @b Render big board in modal
	//------------------------
	renderBigBoard: () => {
		Log.enter()
		const position = STATE.positions[STATE.currentBoardIndex]
		if (!position) return

		if (STATE.bigBoard) STATE.bigBoard.destroy()

		if ($.bigBoard.board) {
			const config = {
				position: position.fen,
				draggable: false,
				pieceTheme: CONFIG.pieceThemePath,
				showNotation: true,
				orientation: STATE.settings.orientation,
			}
			STATE.bigBoard = new Chessboard('big-board', config)

			const squares = DOM.getAll('#big-board .square-55d63')
			squares.forEach((square) => {
				DOM.removeClass(square, 'highlight-3c678')
				DOM.setStyle(square, 'boxShadow', 'none')
			})
			Renderers.highlightMoves()
		}

		DOM.setDisabled($.bigBoard.prev, STATE.currentBoardIndex === 0)
		DOM.setDisabled($.bigBoard.next, STATE.currentBoardIndex >= STATE.positions.length - 1)
		Renderers.renderMoveList()
		Log.exit()
	},

	// @b Render move list above big board
	//------------------------
	renderMoveList: () => {
		Log.enter()
		DOM.clear($.bigBoard.moveList)
		STATE.positions.forEach((pos, index) => {
			const moveSpan = DOM.create({
				type: 'span',
				parent: $.bigBoard.moveList,
				children: pos.moveText,
			})
			if (index === STATE.currentBoardIndex) {
				DOM.addClass(moveSpan, 'active-move')
			}
			DOM.on(moveSpan, 'click', () => {
				Log.start('moveListClick')
				STATE.currentBoardIndex = index
				Renderers.renderBigBoard()
				Log.end()
			})
		})
		Effects.scrollToActiveMove()
		Log.exit()
	},
}

//#endregion
//========================
//#region @r OPENINGS
//========================
// Nazwy debiutów rozpoznawane po pozycji (transpozycje dostają tę samą nazwę).
// Dane: openings.js (lichess-org/chess-openings, CC0), generowane przez build-openings.js.

const OpeningBook = {
	map: new Map(),

	// @b Hash of position key (cyrb53, the same as in build-openings.js)
	//------------------------
	hash: (str) => {
		let h1 = 0xdeadbeef
		let h2 = 0x41c6ce57
		for (let i = 0, ch; i < str.length; i++) {
			ch = str.charCodeAt(i)
			h1 = Math.imul(h1 ^ ch, 2654435761)
			h2 = Math.imul(h2 ^ ch, 1597334677)
		}
		h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
		h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
		return 4294967296 * (2097151 & h2) + (h1 >>> 0)
	},

	// @b Position key: pieces + side to move + castling (no en passant, no move counters)
	//------------------------
	key: (fen) => fen.split(' ').slice(0, 3).join(' '),

	// @b Load data
	//------------------------
	init: () => {
		Log.enter()
		if (typeof OPENINGS_DATA === 'undefined') {
			Log.warn('Brak pliku openings.js: nazwy debiutów są wyłączone.')
			Log.exit()
			return
		}
		OPENINGS_DATA.split(/\r?\n/).forEach((line) => {
			const [hash, eco, name] = line.split('|')
			if (name) OpeningBook.map.set(hash, { eco, name })
		})
		Log.exit()
	},

	// @b Opening of exactly this position (or null)
	//------------------------
	lookup: (fen) => {
		if (OpeningBook.map.size === 0) return null
		return OpeningBook.map.get(OpeningBook.hash(OpeningBook.key(fen)).toString(36)) || null
	},

	// @b Opening for node: its own name, else the last named position on the way from the start
	//------------------------
	// result: { eco, name, exact } where exact = false when the name comes from an earlier position
	forNode: (node) => {
		if (node.opening !== undefined) return node.opening
		const own = OpeningBook.lookup(node.fen)
		let result = null
		if (own) {
			result = { eco: own.eco, name: own.name, exact: true }
		} else if (node.parent) {
			const inherited = OpeningBook.forNode(node.parent)
			if (inherited) result = { eco: inherited.eco, name: inherited.name, exact: false }
		}
		return (node.opening = result)
	},

	// @b Does the name change at this node (exact match different than at the parent)
	//------------------------
	startsOpening: (node) => {
		const opening = OpeningBook.forNode(node)
		if (!opening || !opening.exact) return false
		const before = node.parent ? OpeningBook.forNode(node.parent) : null
		return !before || before.name !== opening.name
	},

	// @b "ECO name" text
	//------------------------
	text: (opening) => `${opening.eco} ${opening.name}`,
}

//#endregion
//========================
//#region @r TREE VIEW
//========================
// Widok drzewa wariantów: układ, canvas, kamera (pan/zoom), zaznaczanie.
// Węzły to miniplansze rysowane bezpośrednio na <canvas> (bez chessboard.js),
// z poziomami szczegółowości (LOD) i rysowaniem tylko widocznych węzłów.

const TreeView = {
	// @b Init
	//------------------------
	init: () => {
		Log.enter()
		STATE.tree.ctx = $.tree.canvas.getContext('2d')
		TreeView.loadPieces()
		if (window.ResizeObserver) new ResizeObserver(() => TreeView.resize()).observe($.tree.root)
		if (document.fonts) document.fonts.load('17px Play').then(() => TreeView.requestRender())
		Log.exit()
	},

	// @b Preload piece sprites (the same images as chessboard.js)
	//------------------------
	loadPieces: () => {
		const names = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP']
		names.forEach((name) => {
			const img = new Image()
			img.onload = () => TreeView.requestRender()
			img.src = CONFIG.pieceThemePath.replace('{piece}', name)
			STATE.tree.pieces[name] = img
		})
	},

	// @g Data and layout
	//------------------------

	// @b Set tree to display
	//------------------------
	setTree: (tree, warnings = []) => {
		Log.enter()
		const T = STATE.tree
		T.data = tree
		T.warnings = warnings
		T.selected = null
		T.hover = null
		T.pathIds = new Set()
		T.anim = null
		TreeView.layout()
		TreeView.home(false)
		T.needsHome = !T.width
		TreeEdit.reset()
		Editor.sync()
		Log.exit()
	},

	// @b Layout nodes (main line straight, every leaf gets its own row)
	//------------------------
	layout: () => {
		const T = STATE.tree
		if (!T.data) return
		const B = CONFIG.treeNodeSize
		const boxH = CONFIG.treeLabelHeight + B + CONFIG.treeCaptionHeight
		const horizontal = STATE.settings.treeLayout !== 'vertical'
		const stepDepth = horizontal ? B + CONFIG.treeGapDepth : boxH + CONFIG.treeGapDepth
		const stepRow = horizontal ? boxH + CONFIG.treeGapRow : B + CONFIG.treeGapRow

		// Pre-order (first child first), iteratively
		const order = []
		const stack = [T.data.root]
		while (stack.length) {
			const node = stack.pop()
			order.push(node)
			for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i])
		}

		// Rows: leaves consecutively, inner nodes take the row of their first child
		let row = 0
		order.forEach((node) => {
			if (node.children.length === 0) node.row = row++
		})
		for (let i = order.length - 1; i >= 0; i--) {
			const node = order[i]
			if (node.children.length > 0) node.row = node.children[0].row
		}

		// Coordinates and hit-test cells
		const cells = new Map()
		let maxX = 0
		let maxY = 0
		order.forEach((node) => {
			node.x = horizontal ? node.ply * stepDepth : node.row * stepRow
			node.y = horizontal ? node.row * stepRow : node.ply * stepDepth
			cells.set(node.ply * 1e6 + node.row, node)
			maxX = Math.max(maxX, node.x + B)
			maxY = Math.max(maxY, node.y + boxH)
		})

		T.nodes = order
		T.cells = cells
		T.layout = { horizontal, boxW: B, boxH, stepDepth, stepRow, width: maxX, height: maxY }
		TreeEdit.recount()
	},

	// @b Find node under screen point
	//------------------------
	nodeAt: (sx, sy) => {
		const T = STATE.tree
		if (!T.data || !T.layout) return null
		const { camera: cam, layout: l } = T
		const wx = (sx - cam.x) / cam.scale
		const wy = (sy - cam.y) / cam.scale
		const depth = Math.floor((l.horizontal ? wx : wy) / l.stepDepth)
		const row = Math.floor((l.horizontal ? wy : wx) / l.stepRow)
		const node = T.cells.get(depth * 1e6 + row)
		if (!node) return null
		if (wx < node.x || wx > node.x + l.boxW || wy < node.y || wy > node.y + l.boxH) return null
		return node
	},

	// @g Camera
	//------------------------

	// @b Clamp zoom
	//------------------------
	clampScale: (scale) => Math.min(CONFIG.treeMaxScale, Math.max(CONFIG.treeMinScale, scale)),

	// @b Resize canvas to container
	//------------------------
	resize: () => {
		const T = STATE.tree
		const w = $.tree.root.clientWidth
		const h = $.tree.root.clientHeight
		if (!w || !h) return
		T.dpr = window.devicePixelRatio || 1
		T.width = w
		T.height = h
		$.tree.canvas.width = Math.round(w * T.dpr)
		$.tree.canvas.height = Math.round(h * T.dpr)
		if (T.needsHome && T.data) {
			T.needsHome = false
			TreeView.home(false)
		}
		TreeView.requestRender()
	},

	// @b Move camera (optionally animated)
	//------------------------
	moveCamera: (target, animate = true) => {
		const T = STATE.tree
		if (animate) {
			T.anim = { from: { ...T.camera }, to: target, start: performance.now(), duration: CONFIG.treeAnimMs }
		} else {
			T.camera = { ...target }
			T.anim = null
		}
		TreeView.requestRender()
	},

	// @b Zoom around screen point
	//------------------------
	zoomAt: (factor, sx, sy) => {
		const T = STATE.tree
		T.anim = null
		const cam = T.camera
		const scale = TreeView.clampScale(cam.scale * factor)
		const k = scale / cam.scale
		T.camera = { scale, x: sx - (sx - cam.x) * k, y: sy - (sy - cam.y) * k }
		TreeView.requestRender()
	},

	// @b Zoom extents (fit whole tree)
	//------------------------
	fit: (animate = true) => {
		const T = STATE.tree
		if (!T.data) return
		const pad = 40
		const { width, height } = T.layout
		const scale = TreeView.clampScale(Math.min((T.width - 2 * pad) / width, (T.height - 2 * pad) / height))
		TreeView.moveCamera(
			{ scale, x: (T.width - width * scale) / 2, y: (T.height - height * scale) / 2 },
			animate,
		)
	},

	// @b Go to start position at readable zoom
	//------------------------
	home: (animate = true) => {
		const T = STATE.tree
		if (!T.data) return
		const { boxW, boxH, horizontal } = T.layout
		const root = T.data.root
		const scale = TreeView.clampScale(CONFIG.treeStartBoardPx / CONFIG.treeNodeSize)
		const target = horizontal
			? { scale, x: 40 - root.x * scale, y: T.height * 0.3 - (root.y + boxH / 2) * scale }
			: { scale, x: T.width / 2 - (root.x + boxW / 2) * scale, y: 40 - root.y * scale }
		TreeView.moveCamera(target, animate)
	},

	// @b Center camera on node
	//------------------------
	centerOn: (node, animate = true) => {
		const T = STATE.tree
		const { boxW, boxH } = T.layout
		const scale = T.camera.scale
		TreeView.moveCamera(
			{
				scale,
				x: T.width / 2 - (node.x + boxW / 2) * scale,
				y: T.height / 2 - (node.y + boxH / 2) * scale,
			},
			animate,
		)
	},

	// @b Scroll view only when node is outside it
	//------------------------
	ensureVisible: (node) => {
		const T = STATE.tree
		const { boxW, boxH } = T.layout
		const { x, y, scale } = T.camera
		const margin = 60
		const left = node.x * scale + x
		const top = node.y * scale + y
		const outside =
			left < margin ||
			top < margin ||
			left + boxW * scale > T.width - margin ||
			top + boxH * scale > T.height - margin
		if (outside) TreeView.centerOn(node)
	},

	// @g Selection
	//------------------------

	// @b Select node (null clears selection)
	//------------------------
	select: (node, ensureVisible = true) => {
		const T = STATE.tree
		T.selected = node
		T.pathIds = new Set()
		for (let n = node; n; n = n.parent) T.pathIds.add(n.id)
		if (node && ensureVisible) TreeView.ensureVisible(node)
		TreeView.requestRender()
		Editor.sync()
	},

	// @b Move selection: parent | child | prev | next
	//------------------------
	move: (direction) => {
		const T = STATE.tree
		if (!T.selected) {
			TreeView.select(T.data.root)
			return
		}
		const node = T.selected
		let target = null
		if (direction === 'parent') target = node.parent
		else if (direction === 'child') target = node.children[0]
		else if (node.parent) {
			const siblings = node.parent.children
			target = siblings[siblings.indexOf(node) + (direction === 'next' ? 1 : -1)]
		}
		if (target) TreeView.select(target)
	},

	// @b Open node in big board modal (line through node, continued along first children)
	//------------------------
	openNode: (node) => {
		if (!node || node.ply === 0) return
		const path = PgnTree.getPath(node)
		const line = [...path]
		for (let n = node.children[0]; n; n = n.children[0]) line.push(n)
		STATE.positions = PgnTree.toPositions(line)
		Handlers.modals.boardClick(path.length - 1)
	},

	// @b Keyboard navigation
	//------------------------
	keyDown: (event) => {
		const T = STATE.tree
		if (STATE.editor.drag) {
			if (event.key === 'Escape') Editor.endDrag(null, true)
			return
		}
		if (STATE.editor.promotion) {
			if (event.key === 'Escape') Editor.cancelPromotion()
			return
		}
		if (TreeMenu.isOpen()) {
			TreeMenu.hide()
			if (event.key === 'Escape') return
		}
		if (!T.data || ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName)) return
		const ctrl = event.ctrlKey || event.metaKey
		if (ctrl && event.key.toLowerCase() === 'z') {
			event.preventDefault()
			if (event.shiftKey) TreeEdit.redo()
			else TreeEdit.undo()
			return
		}
		if (ctrl && event.key.toLowerCase() === 'y') {
			event.preventDefault()
			TreeEdit.redo()
			return
		}
		const h = T.layout.horizontal
		const arrows = {
			ArrowRight: h ? 'child' : 'next',
			ArrowLeft: h ? 'parent' : 'prev',
			ArrowDown: h ? 'next' : 'child',
			ArrowUp: h ? 'prev' : 'parent',
		}
		if (arrows[event.key]) {
			event.preventDefault()
			TreeView.move(arrows[event.key])
		} else if (event.key === 'Enter') TreeView.openNode(T.selected)
		else if (event.key === 'Delete' || event.key === 'Backspace') {
			event.preventDefault()
			TreeEdit.deleteBranch(T.selected)
		} else if (event.key === 'g' || event.key === 'G') Handlers.tree.toGrid()
		else if (event.key === 'Escape') TreeView.select(null)
		else if (event.key === 'f' || event.key === 'F') TreeView.fit()
		else if (event.key === 'Home') {
			TreeView.select(T.data.root, false)
			TreeView.home()
		} else if (event.key === '+' || event.key === '=') Handlers.tree.zoomIn()
		else if (event.key === '-') Handlers.tree.zoomOut()
	},

	// @g Rendering
	//------------------------

	// @b Schedule a frame
	//------------------------
	requestRender: () => {
		const T = STATE.tree
		if (T.frame) return
		T.frame = requestAnimationFrame((now) => {
			T.frame = 0
			TreeView.render(now)
		})
	},

	// @b Colors from current settings
	//------------------------
	getColors: () => {
		const { darkColor, lightColor } = Pure.getBoardColors()
		const highlight = Pure.getHighlightColor()
		return {
			dark: darkColor,
			light: lightColor,
			highlight,
			highlightLight: Tools.lightenColor(highlight, 0.5),
			background: '#111111',
			text: '#cccccc',
			edge: '#555555',
		}
	},

	// @b Render frame
	//------------------------
	render: (now) => {
		const T = STATE.tree
		const ctx = T.ctx
		if (!ctx || !T.width) return

		// Camera animation (ease-out, zoom interpolated exponentially)
		if (T.anim) {
			const { from, to, start, duration } = T.anim
			const t = Math.min(1, Math.max(0, (now - start) / duration))
			const e = 1 - Math.pow(1 - t, 3)
			T.camera = {
				scale: from.scale * Math.pow(to.scale / from.scale, e),
				x: from.x + (to.x - from.x) * e,
				y: from.y + (to.y - from.y) * e,
			}
			if (t >= 1) T.anim = null
			else TreeView.requestRender()
		}

		const colors = TreeView.getColors()
		const { camera: cam, dpr } = T
		ctx.setTransform(1, 0, 0, 1, 0, 0)
		ctx.fillStyle = colors.background
		ctx.fillRect(0, 0, $.tree.canvas.width, $.tree.canvas.height)
		if (!T.data) return

		ctx.setTransform(dpr * cam.scale, 0, 0, dpr * cam.scale, dpr * cam.x, dpr * cam.y)
		const view = {
			x0: -cam.x / cam.scale,
			y0: -cam.y / cam.scale,
			x1: (T.width - cam.x) / cam.scale,
			y1: (T.height - cam.y) / cam.scale,
		}
		TreeView.drawEdges(ctx, view, colors)
		TreeView.drawNodes(ctx, view, colors)
	},

	// @b Draw edges (visible only)
	//------------------------
	drawEdges: (ctx, view, colors) => {
		const T = STATE.tree
		const { horizontal, boxW, boxH } = T.layout
		const B = CONFIG.treeNodeSize
		const L = CONFIG.treeLabelHeight
		const normal = new Path2D()
		const marked = new Path2D()

		T.nodes.forEach((node) => {
			const p = node.parent
			if (!p) return
			if (
				Math.max(p.x, node.x) + boxW < view.x0 ||
				Math.min(p.x, node.x) > view.x1 ||
				Math.max(p.y, node.y) + boxH < view.y0 ||
				Math.min(p.y, node.y) > view.y1
			)
				return
			const path = T.pathIds.has(node.id) ? marked : normal
			if (horizontal) {
				const x1 = p.x + boxW
				const y1 = p.y + L + B / 2
				const x2 = node.x
				const y2 = node.y + L + B / 2
				const mx = (x1 + x2) / 2
				path.moveTo(x1, y1)
				path.bezierCurveTo(mx, y1, mx, y2, x2, y2)
			} else {
				const x1 = p.x + boxW / 2
				const y1 = p.y + boxH
				const x2 = node.x + boxW / 2
				const y2 = node.y
				const my = (y1 + y2) / 2
				path.moveTo(x1, y1)
				path.bezierCurveTo(x1, my, x2, my, x2, y2)
			}
		})

		ctx.lineJoin = 'round'
		ctx.lineWidth = 2 / T.camera.scale
		ctx.strokeStyle = colors.edge
		ctx.stroke(normal)
		ctx.lineWidth = 3 / T.camera.scale
		ctx.strokeStyle = colors.highlightLight
		ctx.stroke(marked)
	},

	// @b Draw nodes (visible only)
	//------------------------
	drawNodes: (ctx, view, colors) => {
		const T = STATE.tree
		const { boxW, boxH } = T.layout
		const boardPx = CONFIG.treeNodeSize * T.camera.scale
		T.nodes.forEach((node) => {
			if (node.x > view.x1 || node.x + boxW < view.x0 || node.y > view.y1 || node.y + boxH < view.y0) return
			TreeView.drawNode(ctx, node, boardPx, colors)
		})
	},

	// @b Draw single node with level of detail
	//------------------------
	drawNode: (ctx, node, boardPx, colors) => {
		const T = STATE.tree
		const B = CONFIG.treeNodeSize
		const L = CONFIG.treeLabelHeight
		const scale = T.camera.scale
		const bx = node.x
		const by = node.y + L
		const selected = node === T.selected
		const onPath = T.pathIds.has(node.id)

		// Board
		if (boardPx < 8) {
			ctx.fillStyle = onPath ? colors.highlightLight : colors.dark
			ctx.fillRect(bx, by, B, B)
		} else {
			TreeView.drawSquares(ctx, node, bx, by, colors)
			if (boardPx >= 28) TreeView.drawPieces(ctx, node, bx, by)
		}

		// Outline
		if (selected || onPath || node === T.hover) {
			ctx.lineWidth = (selected ? 4 : 2.5) / scale
			ctx.strokeStyle = selected ? '#ffffff' : onPath ? colors.highlightLight : '#888888'
			ctx.strokeRect(bx, by, B, B)
		}

		// Move label
		if (boardPx >= 80) {
			const mine =
				(STATE.settings.orientation === 'white' && node.color === 'w') ||
				(STATE.settings.orientation === 'black' && node.color === 'b')
			const marks = node.nags.map((n) => PgnTree.NAG_SYMBOLS[n] || '').join('')
			ctx.font = `${mine ? 700 : 400} 17px Play, Verdana, sans-serif`
			ctx.textAlign = 'center'
			ctx.textBaseline = 'middle'
			ctx.fillStyle = selected ? '#ffffff' : colors.text
			ctx.fillText((node.moveText || 'Start') + marks, node.x + B / 2, node.y + L / 2)
		}

		// Caption (game names ending here) and number of games passing through
		if (boardPx >= 60) {
			const caption = TreeView.getCaption(ctx, node)
			if (caption) {
				ctx.font = '400 14px Play, Verdana, sans-serif'
				ctx.textAlign = 'center'
				ctx.textBaseline = 'middle'
				ctx.fillStyle = colors.text
				ctx.fillText(caption, node.x + B / 2, by + B + CONFIG.treeCaptionHeight / 2)
			}
			if (node.count > 1) {
				ctx.beginPath()
				ctx.arc(bx + B - 14, by + 14, 12, 0, Math.PI * 2)
				ctx.fillStyle = colors.highlight
				ctx.fill()
				ctx.font = '700 13px Play, Verdana, sans-serif'
				ctx.textAlign = 'center'
				ctx.textBaseline = 'middle'
				ctx.fillStyle = '#ffffff'
				ctx.fillText(String(node.count), bx + B - 14, by + 14)
			}
		}
	},

	// @b Caption text truncated to node width (cached)
	//------------------------
	getCaption: (ctx, node) => {
		if (node.caption !== undefined) return node.caption
		let text = ''
		if (node.labels.length > 0) text = node.labels[0] + (node.labels.length > 1 ? ` (+${node.labels.length - 1})` : '')
		else if (OpeningBook.startsOpening(node)) text = OpeningBook.text(OpeningBook.forNode(node))
		if (!text) return (node.caption = '')
		ctx.font = '400 14px Play, Verdana, sans-serif'
		if (ctx.measureText(text).width > CONFIG.treeNodeSize) {
			while (text.length > 1 && ctx.measureText(text + '…').width > CONFIG.treeNodeSize) text = text.slice(0, -1)
			text += '…'
		}
		return (node.caption = text)
	},

	// @b Square cell (col,row) in displayed board for square name
	//------------------------
	squareToCell: (name, flip) => {
		const file = name.charCodeAt(0) - 97
		const rank = parseInt(name[1], 10)
		return { col: flip ? 7 - file : file, row: flip ? rank - 1 : 8 - rank }
	},

	// @b Draw squares and last move highlight
	//------------------------
	drawSquares: (ctx, node, bx, by, colors) => {
		const sq = CONFIG.treeNodeSize / 8
		const flip = STATE.settings.orientation === 'black'
		ctx.fillStyle = colors.dark
		ctx.fillRect(bx, by, sq * 8, sq * 8)
		ctx.fillStyle = colors.light
		for (let row = 0; row < 8; row++) {
			for (let col = 0; col < 8; col++) {
				if ((row + col) % 2 === 0) ctx.fillRect(bx + col * sq, by + row * sq, sq, sq)
			}
		}
		if (node.from && node.to) {
			;[node.from, node.to].forEach((name) => {
				const { col, row } = TreeView.squareToCell(name, flip)
				ctx.fillStyle = (row + col) % 2 === 0 ? colors.highlightLight : colors.highlight
				ctx.fillRect(bx + col * sq, by + row * sq, sq, sq)
			})
		}
	},

	// @b Pieces of node as 64 codes (white-at-bottom order, cached)
	//------------------------
	getPieces: (node) => {
		if (node.pieces) return node.pieces
		const pieces = []
		node.fen
			.split(' ')[0]
			.split('/')
			.forEach((rank) => {
				for (const ch of rank) {
					if (ch >= '1' && ch <= '8') for (let i = 0; i < Number(ch); i++) pieces.push('')
					else pieces.push((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase())
				}
			})
		return (node.pieces = pieces)
	},

	// @b Draw pieces
	//------------------------
	drawPieces: (ctx, node, bx, by) => {
		const sq = CONFIG.treeNodeSize / 8
		const flip = STATE.settings.orientation === 'black'
		const pieces = TreeView.getPieces(node)
		for (let i = 0; i < 64; i++) {
			const code = pieces[i]
			if (!code) continue
			const img = STATE.tree.pieces[code]
			if (!img || !img.complete || !img.naturalWidth) continue
			const file = i % 8
			const rank = (i / 8) | 0
			const col = flip ? 7 - file : file
			const row = flip ? 7 - rank : rank
			ctx.drawImage(img, bx + col * sq, by + row * sq, sq, sq)
		}
	},

	// @b Export current view as PNG
	//------------------------
	exportPng: () => {
		Log.enter()
		const T = STATE.tree
		if (!T.data) return
		TreeView.render(performance.now())
		$.tree.canvas.toBlob((blob) => {
			if (!blob) return
			const url = URL.createObjectURL(blob)
			const link = DOM.create({ type: 'a', href: url, download: 'PGNtree-drzewo.png' })
			link.click()
			setTimeout(() => URL.revokeObjectURL(url), 1000)
		})
		Log.exit()
	},
}

//#endregion
//========================
//#region @r EDITOR
//========================
// Edycja drzewa: usuwanie gałęzi z cofaniem/ponawianiem (TreeEdit)
// oraz plansza do grania ruchów, które trafiają do drzewa (Editor).

const TreeEdit = {
	// @b Reset history (new tree loaded)
	//------------------------
	reset: () => {
		STATE.edit.undo = []
		STATE.edit.redo = []
		STATE.dirty = false
		TreeEdit.updateButtons()
	},

	// @b Number of games in subtree (names of ending games)
	//------------------------
	recount: () => {
		const nodes = STATE.tree.nodes
		for (let i = nodes.length - 1; i >= 0; i--) {
			const node = nodes[i]
			node.count = node.labels.length + node.children.reduce((sum, child) => sum + child.count, 0)
		}
	},

	// @b Enable / disable toolbar buttons
	//------------------------
	updateButtons: () => {
		const T = STATE.tree
		DOM.setDisabled($.workspace.undo, STATE.edit.undo.length === 0)
		DOM.setDisabled($.workspace.redo, STATE.edit.redo.length === 0)
		DOM.setDisabled($.workspace.del, !T.selected || !T.selected.parent)
	},

	// @b Re-layout after structure change (camera stays where it is)
	//------------------------
	refresh: () => {
		const T = STATE.tree
		TreeView.layout()
		// selection inside a removed branch moves to the nearest remaining ancestor
		let fixed = null
		for (let n = T.selected; n && n.parent; n = n.parent) {
			if (!n.parent.children.includes(n)) fixed = n.parent
		}
		if (fixed) TreeView.select(fixed, false)
		T.hover = null
		TreeView.requestRender()
		TreeEdit.updateButtons()
	},

	// @b Remember operation (clears redo)
	//------------------------
	record: (op) => {
		STATE.edit.undo.push(op)
		STATE.edit.redo = []
		STATE.dirty = true
	},

	// @b Delete node with its whole subtree
	//------------------------
	deleteBranch: (node) => {
		if (!node || !node.parent) return false
		const parent = node.parent
		const index = parent.children.indexOf(node)
		parent.children.splice(index, 1)
		TreeEdit.record({ type: 'delete', node, parent, index })
		TreeEdit.refresh()
		TreeView.select(parent)
		return true
	},

	// @b Move node among its siblings (dir -1 = up, +1 = down); returns success
	//------------------------
	moveNode: (node, dir) => {
		if (!node || !node.parent) return false
		const siblings = node.parent.children
		const from = siblings.indexOf(node)
		const to = from + dir
		if (to < 0 || to >= siblings.length) return false
		TreeEdit.shift({ parent: node.parent, node }, to)
		TreeEdit.record({ type: 'move', node, parent: node.parent, from, to })
		TreeEdit.refresh()
		TreeView.select(node)
		return true
	},

	// @b Put node at index among its siblings
	//------------------------
	shift: (op, index) => {
		const siblings = op.parent.children
		siblings.splice(siblings.indexOf(op.node), 1)
		siblings.splice(index, 0, op.node)
	},

	// @b Insert / remove node (for undo and redo)
	//------------------------
	insert: (op) => op.parent.children.splice(op.index, 0, op.node),
	remove: (op) => op.parent.children.splice(op.parent.children.indexOf(op.node), 1),

	// @b Undo last operation
	//------------------------
	undo: () => {
		const op = STATE.edit.undo.pop()
		if (!op) return
		if (op.type === 'delete') TreeEdit.insert(op)
		else if (op.type === 'add') TreeEdit.remove(op)
		else TreeEdit.shift(op, op.from)
		STATE.edit.redo.push(op)
		STATE.dirty = true
		TreeEdit.refresh()
		TreeView.select(op.type === 'add' ? op.parent : op.node)
	},

	// @b Redo operation
	//------------------------
	redo: () => {
		const op = STATE.edit.redo.pop()
		if (!op) return
		if (op.type === 'delete') TreeEdit.remove(op)
		else if (op.type === 'add') TreeEdit.insert(op)
		else TreeEdit.shift(op, op.to)
		STATE.edit.undo.push(op)
		STATE.dirty = true
		TreeEdit.refresh()
		TreeView.select(op.type === 'delete' ? op.parent : op.node)
	},
}

const Editor = {
	// @b Init board
	//------------------------
	init: () => {
		Log.enter()
		STATE.editor.board = new Chessboard('editor-board', {
			position: PgnTree.START_FEN,
			// dragging is done by Editor.startDrag (chessboard.js hides the piece and animates it back on a plain click)
			draggable: false,
			pieceTheme: CONFIG.pieceThemePath,
			orientation: STATE.settings.orientation,
			showNotation: true,
		})
		if (window.ResizeObserver) {
			new ResizeObserver(() => Editor.resize()).observe($.editor.root)
			const refit = new ResizeObserver(() => Editor.refit())
			refit.observe($.engine.root)
			refit.observe($.editor.opening)
		}
		Editor.resize()
		Log.exit()
	},

	// @b Resize board to panel
	//------------------------
	resize: () => {
		if (!STATE.editor.board) return
		Editor.fitBoard()
		STATE.editor.board.resize()
		Editor.sync()
	},

	// @b Panel content changed height (engine lines, opening name): refit board if needed
	//------------------------
	refit: () => {
		if (!STATE.editor.board || !Editor.fitBoard()) return
		STATE.editor.board.resize()
		Editor.sync()
	},

	// @b Size the board so that board + everything below it fits the panel height
	//------------------------
	// The board is a square: its size is the smaller of the panel width and the height left
	// after navigation, opening name and engine panel. Returns true when the size changed.
	fitBoard: () => {
		const E = STATE.editor
		const root = $.editor.root
		if (!root.clientHeight || !root.clientWidth) return false
		const css = getComputedStyle(root)
		const px = (value) => parseFloat(value) || 0
		const padX = px(css.paddingLeft) + px(css.paddingRight)
		const padY = px(css.paddingTop) + px(css.paddingBottom)
		const gap = px(css.rowGap)
		let others = 0
		let blocks = 0
		for (const child of root.children) {
			if (child === $.editor.boardWrap || child === $.editor.promotion || child.offsetHeight === 0) continue
			others += child.offsetHeight
			blocks++
		}
		const room = root.clientHeight - padY - others - gap * blocks
		const size = Math.max(CONFIG.editorMinBoard, Math.floor(Math.min(root.clientWidth - padX, room)))
		if (size === E.boardSize) return false
		E.boardSize = size
		DOM.setStyle($.editor.boardWrap, 'width', `${size}px`)
		return true
	},

	// @b Flip board to current orientation
	//------------------------
	setOrientation: () => {
		if (!STATE.editor.board) return
		STATE.editor.board.orientation(STATE.settings.orientation)
		Editor.sync()
	},

	// @b Show selected position and its last move
	//------------------------
	sync: () => {
		const E = STATE.editor
		const T = STATE.tree
		TreeEdit.updateButtons()
		if (!E.board || !T.data) return
		const node = T.selected || T.data.root
		E.board.position(node.fen, false)
		Editor.updateOpening(node)
		Engine.onPosition(node)
		DOM.getAll('#editor-board .square-55d63').forEach((square) => DOM.setStyle(square, 'backgroundColor', ''))
		if (node.from && node.to) {
			Effects.applyHighlight(
				DOM.get(`#editor-board .square-${node.from}`),
				DOM.get(`#editor-board .square-${node.to}`),
				Pure.getHighlightColor(),
			)
		}
		// click selection survives only while the position stays the same
		if (E.selected && E.selectedNode === node) Editor.showMoves()
		else {
			E.selected = null
			Editor.hideMoves()
		}
		Engine.drawArrows()
	},

	// @b Opening name under the board
	//------------------------
	updateOpening: (node) => {
		const opening = node.ply === 0 ? null : OpeningBook.forNode(node)
		const root = $.editor.opening
		DOM.setText($.editor.openingEco, opening ? opening.eco : '')
		DOM.setText($.editor.openingName, node.ply === 0 ? 'Pozycja początkowa' : opening ? opening.name : 'Poza książką debiutów')
		DOM.setAttr(
			root,
			'title',
			opening && !opening.exact
				? 'Nazwa z wcześniejszej pozycji tej linii (obecna nie ma osobnej nazwy). Źródło: lichess-org/chess-openings (CC0).'
				: 'Źródło nazw: lichess-org/chess-openings (CC0).',
		)
		if (opening && !opening.exact) DOM.addClass(root, 'editor__opening--inherited')
		else DOM.removeClass(root, 'editor__opening--inherited')
		if (!opening) DOM.addClass(root, 'editor__opening--none')
		else DOM.removeClass(root, 'editor__opening--none')
	},

	// @b Square element by name
	//------------------------
	square: (name) => DOM.get(`#editor-board .square-${name}`),

	// @b Select own piece and show its legal moves
	//------------------------
	select: (square) => {
		const E = STATE.editor
		E.selected = square
		E.selectedNode = STATE.tree.selected || STATE.tree.data.root
		Editor.showMoves()
	},

	// @b Clear selection
	//------------------------
	clearSelection: () => {
		STATE.editor.selected = null
		Editor.hideMoves()
	},

	// @b Mark selected square and its targets (dot, ring for captures)
	//------------------------
	showMoves: () => {
		const E = STATE.editor
		Editor.hideMoves()
		if (!E.selected || !E.selectedNode) return
		DOM.addClass(Editor.square(E.selected), 'editor-board__selected')
		new Chess(E.selectedNode.fen).moves({ square: E.selected, verbose: true }).forEach((move) => {
			const square = Editor.square(move.to)
			DOM.addClass(square, 'editor-board__legal')
			if (move.flags.includes('c') || move.flags.includes('e')) DOM.addClass(square, 'editor-board__legal--capture')
		})
	},

	// @b Remove all move marks
	//------------------------
	hideMoves: () => {
		DOM.getAll('#editor-board .square-55d63').forEach((square) => {
			DOM.removeClass(square, 'editor-board__selected')
			DOM.removeClass(square, 'editor-board__legal')
			DOM.removeClass(square, 'editor-board__legal--capture')
			DOM.removeClass(square, 'editor-board__over')
		})
	},

	// @b Square name under screen point (the dragged piece copy is skipped)
	//------------------------
	squareAtPoint: (x, y) => {
		const elements = document.elementsFromPoint ? document.elementsFromPoint(x, y) : []
		const element = elements.find((el) => el.dataset && el.dataset.square && $.editor.board.contains(el))
		return element ? element.dataset.square : null
	},

	// @b Click on a square: pick a piece, then click where it should go
	//------------------------
	clickSquare: (square) => {
		const E = STATE.editor
		const T = STATE.tree
		if (!T.data || E.promotion) return
		const game = new Chess((T.selected || T.data.root).fen)
		if (E.selected) {
			const from = E.selected
			const moves = game.moves({ square: from, verbose: true }).filter((move) => move.to === square)
			if (moves.length > 0) {
				Editor.clearSelection()
				if (moves[0].promotion) Editor.askPromotion(moves[0].color, from, square)
				else Editor.playMove(moves[0].san)
				return
			}
		}
		const piece = game.get(square)
		if (piece && piece.color === game.turn() && !game.game_over()) {
			if (E.selected === square) Editor.clearSelection()
			else Editor.select(square)
		} else {
			Editor.clearSelection()
		}
	},

	// @b Dragging: only the side to move, nothing while choosing promotion
	//------------------------
	onDragStart: (source, piece) => {
		const E = STATE.editor
		const T = STATE.tree
		if (!T.data || E.promotion) return false
		const game = new Chess((T.selected || T.data.root).fen)
		if (game.game_over() || piece.charAt(0) !== game.turn()) return false
		E.game = game
	},

	// @b Drop: legal move goes to the tree, anything else snaps back
	//------------------------
	onDrop: (source, target) => {
		if (target === 'offboard' || source === target || !STATE.editor.game) return 'snapback'
		const moves = STATE.editor.game.moves({ square: source, verbose: true }).filter((move) => move.to === target)
		if (moves.length === 0) return 'snapback'
		if (moves[0].promotion) {
			Editor.askPromotion(moves[0].color, source, target)
			return 'snapback'
		}
		Editor.playMove(moves[0].san)
	},

	// @b Own dragging: begins only after the pointer moved, so a plain click never touches the piece
	//------------------------
	startDrag: (press, event) => {
		const E = STATE.editor
		const square = Editor.square(press.square)
		const img = square && square.querySelector('img')
		const piece = img && img.getAttribute('data-piece')
		if (!piece || Editor.onDragStart(press.square, piece) === false) return false
		Editor.select(press.square)
		const rect = img.getBoundingClientRect()
		const ghost = img.cloneNode(true)
		ghost.removeAttribute('style')
		ghost.className = 'editor-board__ghost'
		DOM.setStyle(ghost, 'width', `${rect.width}px`)
		DOM.setStyle(ghost, 'height', `${rect.height}px`)
		document.body.appendChild(ghost)
		DOM.setStyle(img, 'visibility', 'hidden')
		E.drag = { source: press.square, piece, img, ghost, size: rect.width, over: null }
		Editor.moveGhost(event)
		return true
	},

	// @b Dragged piece follows the pointer; square under it gets the accent frame
	//------------------------
	moveGhost: (event) => {
		const drag = STATE.editor.drag
		if (!drag) return
		DOM.setStyle(drag.ghost, 'left', `${event.clientX - drag.size / 2}px`)
		DOM.setStyle(drag.ghost, 'top', `${event.clientY - drag.size / 2}px`)
		const name = Editor.squareAtPoint(event.clientX, event.clientY)
		if (name === drag.over) return
		DOM.removeClass(drag.over && Editor.square(drag.over), 'editor-board__over')
		DOM.addClass(name && Editor.square(name), 'editor-board__over')
		drag.over = name
	},

	// @b Drop (legal move goes to the tree) or cancel; the board always ends in sync with the tree
	//------------------------
	endDrag: (event, cancel = false) => {
		const E = STATE.editor
		const drag = E.drag
		if (!drag) return
		E.drag = null
		drag.ghost.remove()
		DOM.setStyle(drag.img, 'visibility', '')
		DOM.removeClass(drag.over && Editor.square(drag.over), 'editor-board__over')
		const target = cancel ? null : Editor.squareAtPoint(event.clientX, event.clientY)
		if (target && target !== drag.source) Editor.onDrop(drag.source, target, drag.piece)
		Editor.sync()
	},

	// @b Add move under selected node (or reuse existing one) and select it
	//------------------------
	playMove: (san) => {
		const T = STATE.tree
		const parent = T.selected || T.data.root
		const before = parent.children.length
		const node = PgnTree.addMove(T.data, parent, san)
		if (!node) return false
		if (parent.children.length > before) TreeEdit.record({ type: 'add', node, parent, index: parent.children.length - 1 })
		TreeEdit.refresh()
		TreeView.select(node)
		return true
	},

	// @b Promotion chooser
	//------------------------
	askPromotion: (color, from, to) => {
		STATE.editor.promotion = { from, to }
		DOM.getAll('#promotion .promotion__btn').forEach((button) => {
			const piece = color + button.dataset.piece.toUpperCase()
			DOM.setAttr(button.firstElementChild, 'src', CONFIG.pieceThemePath.replace('{piece}', piece))
		})
		DOM.show($.editor.promotion, 'flex')
	},

	choosePromotion: (piece) => {
		const E = STATE.editor
		const pending = E.promotion
		Editor.cancelPromotion()
		if (!pending) return
		const game = new Chess((STATE.tree.selected || STATE.tree.data.root).fen)
		const move = game.move({ from: pending.from, to: pending.to, promotion: piece })
		if (move) Editor.playMove(move.san)
	},

	cancelPromotion: () => {
		STATE.editor.promotion = null
		DOM.hide($.editor.promotion)
	},
}

// @b Context menu of a tree node: delete, move up, move down
//------------------------
const TreeMenu = {
	isOpen: () => STATE.menu.node !== null,

	show: (node, x, y) => {
		if (!node || !node.parent) {
			TreeMenu.hide()
			return
		}
		STATE.menu.node = node
		const siblings = node.parent.children
		const index = siblings.indexOf(node)
		DOM.setDisabled($.menu.up, index === 0)
		DOM.setDisabled($.menu.down, index === siblings.length - 1)
		DOM.show($.menu.root, 'flex')
		const left = Math.max(0, Math.min(x, window.innerWidth - $.menu.root.offsetWidth - 4))
		const top = Math.max(0, Math.min(y, window.innerHeight - $.menu.root.offsetHeight - 4))
		DOM.setStyle($.menu.root, 'left', `${left}px`)
		DOM.setStyle($.menu.root, 'top', `${top}px`)
	},

	hide: () => {
		STATE.menu.node = null
		DOM.hide($.menu.root)
	},

	// @b Run menu action on the node the menu was opened for
	//------------------------
	action: (name) => {
		const node = STATE.menu.node
		TreeMenu.hide()
		if (!node) return
		if (name === 'delete') TreeEdit.deleteBranch(node)
		else if (name === 'up') TreeEdit.moveNode(node, -1)
		else if (name === 'down') TreeEdit.moveNode(node, 1)
	},
}

//#endregion
//========================
//#region @r ENGINE
//========================
// Silnik szachowy (Stockfish, WASM w Web Workerze): ocena pozycji i najlepsze ruchy (MultiPV).
// Komunikacja przez protokół UCI. Wyniki dotyczą zawsze pozycji zaznaczonego węzła.

const Engine = {
	// @b Init (called once at startup)
	//------------------------
	init: () => {
		Log.enter()
		if (STATE.settings.engine) Engine.start()
		Engine.render()
		Log.exit()
	},

	// @b Node whose position is analysed
	//------------------------
	currentNode: () => STATE.tree.selected || (STATE.tree.data && STATE.tree.data.root),

	// @b Turn engine on / off
	//------------------------
	setEnabled: (on) => {
		Log.enter(on)
		STATE.settings.engine = on
		if (on) Engine.start()
		else Engine.stop()
		Engine.render()
		Log.exit()
	},

	// @b Start worker
	//------------------------
	start: () => {
		const E = STATE.engine
		if (E.worker) return
		E.error = ''
		if (typeof Worker === 'undefined' || location.protocol === 'file:') {
			E.error = 'Silnik wymaga uruchomienia aplikacji przez serwer http(s), a nie z pliku.'
			return
		}
		try {
			E.worker = new Worker(CONFIG.enginePath)
		} catch (error) {
			E.worker = null
			E.error = 'Nie udało się uruchomić silnika.'
			Log.red('Silnik:', error)
			return
		}
		E.ready = false
		E.running = 0
		E.waiting = true
		E.nodeFen = null
		E.worker.onmessage = (event) => {
			if (typeof event.data === 'string') Engine.onLine(event.data)
		}
		E.worker.onerror = (event) => {
			E.error = `Błąd silnika (brak plików w ${CONFIG.enginePath.replace(/[^/]*$/, '')}?)`
			Log.red('Silnik:', event && event.message)
			Engine.render()
		}
		Engine.send('uci')
	},

	// @b Stop and release worker
	//------------------------
	stop: () => {
		const E = STATE.engine
		clearTimeout(E.timer)
		clearTimeout(E.watch)
		if (E.worker) {
			E.worker.onmessage = null
			E.worker.onerror = null
			E.worker.terminate()
		}
		Object.assign(E, { worker: null, ready: false, running: 0, waiting: true, lines: [], shown: null, depth: 0, nodeFen: null, terminal: '', error: '' })
	},

	// @b Restart worker (engine stopped answering)
	//------------------------
	restartWorker: () => {
		Log.warn('Silnik nie odpowiada: restart.')
		Engine.stop()
		if (STATE.settings.engine) Engine.start()
		Engine.render()
	},

	// @b Watchdog: no output at all (or an old search that cannot be stopped) means the engine hangs
	//------------------------
	checkStuck: () => {
		const E = STATE.engine
		if (!E.worker || !STATE.settings.engine || E.terminal || E.waiting) return
		if (E.depth === 0 || E.running > 1) {
			// only a silent current search blames the position; an unstoppable old one does not
			if (E.depth === 0 && E.running <= 1) E.badFen = E.nodeFen
			Engine.restartWorker()
		}
	},

	send: (command) => {
		if (STATE.engine.worker) STATE.engine.worker.postMessage(command)
	},

	// @b Line from engine
	//------------------------
	onLine: (line) => {
		const E = STATE.engine
		if (line === 'uciok') {
			Engine.send(`setoption name MultiPV value ${STATE.settings.engineLines}`)
			Engine.send(`setoption name Hash value ${CONFIG.engineHashMb}`)
			Engine.send('isready')
		} else if (line === 'readyok') {
			E.ready = true
			Engine.analyze()
		} else if (line.startsWith('info ')) {
			// lines of an interrupted search are ignored until its bestmove arrives
			if (!E.waiting && E.running <= 1) Engine.onInfo(line)
		} else if (line.startsWith('bestmove')) {
			E.running = Math.max(0, E.running - 1)
			Engine.requestRender()
		}
	},

	// @b Apply change of number of lines (MultiPV): restart analysis
	//------------------------
	configure: () => {
		const E = STATE.engine
		if (!E.worker || !E.ready) return
		E.ready = false
		E.waiting = true
		if (E.running > 0) Engine.send('stop')
		Engine.send(`setoption name MultiPV value ${STATE.settings.engineLines}`)
		Engine.send('isready')
	},

	// @b Selected position changed (debounced, so that arrow keys do not flood the engine)
	//------------------------
	onPosition: (node) => {
		const E = STATE.engine
		if (!STATE.settings.engine || !node || E.nodeFen === node.fen) return
		E.nodeFen = node.fen
		E.lines = []
		E.depth = 0
		E.terminal = ''
		E.waiting = true
		clearTimeout(E.watch)
		clearTimeout(E.timer)
		E.timer = setTimeout(Engine.analyze, 120)
		Engine.requestRender()
	},

	// @b Tree / grid view changed: no analysis while the grid is shown
	//------------------------
	viewChanged: () => {
		const E = STATE.engine
		if (!E.worker) return
		if (Pure.isTreeMode()) {
			E.nodeFen = null
			Engine.analyze()
		} else {
			clearTimeout(E.timer)
			clearTimeout(E.watch)
			E.waiting = true
			if (E.running > 0) Engine.send('stop')
		}
	},

	// @b Restart analysis of current position (e.g. after depth change)
	//------------------------
	restart: () => {
		STATE.engine.nodeFen = null
		Engine.analyze()
	},

	// @b Analyse position of selected node
	//------------------------
	analyze: () => {
		const E = STATE.engine
		if (!STATE.settings.engine || !E.worker || !E.ready || !Pure.isTreeMode()) return
		const node = Engine.currentNode()
		if (!node) return
		clearTimeout(E.timer)
		E.nodeFen = node.fen
		E.lines = []
		E.depth = 0
		const game = new Chess(node.fen)
		clearTimeout(E.watch)
		if (!Pure.isLegalFen(node.fen)) E.terminal = 'illegal'
		else if (node.fen === E.badFen) E.terminal = 'stuck'
		else if (game.moves().length === 0) E.terminal = game.in_checkmate() ? 'mate' : 'stalemate'
		else if (game.insufficient_material()) E.terminal = 'draw'
		else E.terminal = ''
		if (E.running > 0) Engine.send('stop')
		if (E.terminal) {
			E.waiting = true
		} else {
			E.waiting = false
			Engine.send(`position fen ${node.fen}`)
			// a damaged saved setting must never reach the engine as an invalid command
			const depth = String(STATE.settings.engineDepth)
			Engine.send(depth === 'inf' ? 'go infinite' : `go depth ${/^\d{1,2}$/.test(depth) && Number(depth) > 0 ? depth : 20}`)
			E.running++
			E.watch = setTimeout(Engine.checkStuck, CONFIG.engineWatchMs)
		}
		Engine.requestRender()
	},

	// @b Parse "info ... score ... pv ..." (null for other lines and for bound estimates)
	//------------------------
	parseInfo: (line) => {
		if (line.includes('lowerbound') || line.includes('upperbound')) return null
		const t = line.split(' ')
		const at = (name) => t.indexOf(name)
		const score = at('score')
		const pv = at('pv')
		if (score < 0 || pv < 0 || at('depth') < 0) return null
		return {
			depth: Number(t[at('depth') + 1]),
			multipv: at('multipv') >= 0 ? Number(t[at('multipv') + 1]) : 1,
			kind: t[score + 1],
			value: Number(t[score + 2]),
			pv: t.slice(pv + 1),
		}
	},

	// @b Moves of a variation with SAN (stops at the first illegal move)
	//------------------------
	pvMoves: (fen, pv, max = 10) => {
		const game = new Chess(fen)
		const moves = []
		for (const uci of pv.slice(0, max)) {
			const move = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
			if (!move) break
			moves.push({ san: move.san, color: move.color })
		}
		return moves
	},

	// @b Store line (score converted to White's point of view)
	//------------------------
	onInfo: (line) => {
		const E = STATE.engine
		const info = Engine.parseInfo(line)
		if (!info || !E.nodeFen) return
		const moves = Engine.pvMoves(E.nodeFen, info.pv)
		if (moves.length === 0) return
		const sign = E.nodeFen.split(' ')[1] === 'w' ? 1 : -1
		E.lines[info.multipv - 1] = { ...info, white: info.value * sign, uci: info.pv[0], moves }
		E.depth = Math.max(E.depth, info.depth)
		Engine.requestRender()
	},

	// @b Score text: +0.34, -1.20, M3, -M3
	//------------------------
	formatScore: (line) => {
		if (line.kind === 'mate') return line.white > 0 ? `M${line.white}` : `-M${-line.white}`
		const pawns = line.white / 100
		return (pawns > 0 ? '+' : '') + pawns.toFixed(2)
	},

	// @b Share of the bar taken by White (0..1)
	//------------------------
	barFraction: (line) => {
		if (line.kind === 'mate') return line.white > 0 ? 1 : 0
		return 1 / (1 + Math.exp(-line.white / 400))
	},

	// @b Move numbers for a variation: [{ prefix, san }]
	//------------------------
	pvTokens: (fen, moves) => {
		let number = parseInt(fen.split(' ')[5], 10) || 1
		return moves.map((move, index) => {
			const prefix = move.color === 'w' ? `${number}.` : index === 0 ? `${number}...` : ''
			if (move.color === 'b') number++
			return { prefix, san: move.san }
		})
	},

	// @b Redraw panel at most once per frame
	//------------------------
	requestRender: () => {
		const E = STATE.engine
		if (E.frame) return
		E.frame = requestAnimationFrame(() => {
			E.frame = 0
			Engine.render()
		})
	},

	// @b Panel: status, evaluation bar, candidate lines, arrows
	//------------------------
	render: () => {
		const E = STATE.engine
		const on = STATE.settings.engine
		if (on) DOM.addClass($.workspace.engine, 'workspace__btn--on')
		else DOM.removeClass($.workspace.engine, 'workspace__btn--on')
		if (!on) {
			DOM.hide($.engine.root)
			Engine.drawArrows()
			return
		}
		DOM.show($.engine.root, 'block')

		const lines = E.lines.filter(Boolean)
		let status = 'Analizuję…'
		let shown = null
		if (E.error) status = E.error
		else if (!E.ready) status = 'Ładowanie silnika…'
		else if (E.terminal === 'illegal') status = 'Niedozwolona pozycja: silnik jej nie analizuje'
		else if (E.terminal === 'stuck') status = 'Silnik nie odpowiada dla tej pozycji'
		else if (E.terminal) status = 'Pozycja końcowa'
		else if (E.depth > 0) status = `Stockfish 19 Lite · głębokość ${E.depth}${E.running > 0 ? '…' : ''}`

		if (E.terminal === 'illegal' || E.terminal === 'stuck') {
			shown = { text: '—', fraction: 0.5 }
		} else if (E.terminal && E.nodeFen) {
			const loser = E.nodeFen.split(' ')[1]
			shown = {
				text: E.terminal === 'mate' ? (loser === 'w' ? '0-1' : '1-0') : '½-½',
				fraction: E.terminal === 'mate' ? (loser === 'w' ? 0 : 1) : 0.5,
			}
		} else if (lines[0] && (E.depth >= CONFIG.engineBarMinDepth || E.running === 0)) {
			// very shallow searches swing wildly, so the bar waits for a reasonably deep line
			shown = { text: Engine.formatScore(lines[0]), fraction: Engine.barFraction(lines[0]) }
		}
		// new position not evaluated yet: keep the last value (dimmed) instead of jumping to the middle
		const stale = !shown && E.shown !== null
		if (shown) E.shown = shown
		else shown = E.shown || { text: '…', fraction: 0.5 }
		if (stale) DOM.addClass($.engine.bar, 'engine__bar--stale')
		else DOM.removeClass($.engine.bar, 'engine__bar--stale')

		DOM.setText($.engine.status, status)
		DOM.setAttr($.engine.status, 'title', status)
		DOM.setText($.engine.eval, shown.text)
		DOM.setStyle($.engine.barWhite, 'width', `${(shown.fraction * 100).toFixed(1)}%`)
		const whiteBetter = shown.fraction >= 0.5
		DOM.addClass($.engine.eval, whiteBetter ? 'engine__eval--white' : 'engine__eval--black')
		DOM.removeClass($.engine.eval, whiteBetter ? 'engine__eval--black' : 'engine__eval--white')

		DOM.clear($.engine.lines)
		const analysing = E.ready && !E.error && !E.terminal
		for (let index = 0; index < STATE.settings.engineLines; index++) {
			const line = E.terminal ? null : E.lines[index]
			if (!line) {
				DOM.create({
					type: 'div',
					class: analysing ? 'engine__line engine__line--empty' : 'engine__line engine__line--empty engine__line--hidden',
					parent: $.engine.lines,
					children: analysing ? '…' : '',
				})
				continue
			}
			const row = DOM.create({ type: 'button', class: 'engine__line', parent: $.engine.lines })
			DOM.setAttr(row, 'data-rank', String(index + 1))
			DOM.setAttr(row, 'data-san', line.moves[0].san)
			DOM.setAttr(row, 'title', 'Zagraj ten ruch (dodaje go do drzewa)')
			DOM.create({ type: 'span', class: 'engine__score', parent: row, children: Engine.formatScore(line) })
			const text = DOM.create({ type: 'span', class: 'engine__pv', parent: row })
			Engine.pvTokens(E.nodeFen, line.moves.slice(0, 8)).forEach((token, i) => {
				if (token.prefix) DOM.create({ type: 'span', class: 'engine__num', parent: text, children: token.prefix + ' ' })
				DOM.create({
					type: 'span',
					class: i === 0 ? 'engine__san engine__san--first' : 'engine__san',
					parent: text,
					children: token.san + ' ',
				})
			})
		}
		Engine.drawArrows()
	},

	// @b Arrows of the best moves over the editor board (SVG, positions from real squares)
	//------------------------
	ARROW_COLORS: ['#22cc88', '#3399dd', '#e0a030', '#aa77dd'],
	drawArrows: () => {
		const svg = $.engine.arrows
		if (!svg) return
		while (svg.firstChild) svg.removeChild(svg.firstChild)
		const E = STATE.engine
		if (!STATE.settings.engine || STATE.settings.engineArrows !== 'on' || E.terminal || !E.nodeFen) return
		const lines = E.lines.filter(Boolean)
		if (lines.length === 0) return
		const wrap = svg.parentElement.getBoundingClientRect()
		if (!wrap.width) return
		svg.setAttribute('viewBox', `0 0 ${wrap.width} ${wrap.height}`)
		const center = (name) => {
			const square = Editor.square(name)
			if (!square) return null
			const r = square.getBoundingClientRect()
			return { x: r.left - wrap.left + r.width / 2, y: r.top - wrap.top + r.height / 2, size: r.width }
		}
		// weaker moves first, so that the best one is on top
		for (let i = lines.length - 1; i >= 0; i--) {
			const from = center(lines[i].uci.slice(0, 2))
			const to = center(lines[i].uci.slice(2, 4))
			if (!from || !to) continue
			const dx = to.x - from.x
			const dy = to.y - from.y
			const len = Math.hypot(dx, dy)
			if (!len) continue
			const s = from.size
			const ux = dx / len
			const uy = dy / len
			const nx = -uy
			const ny = ux
			const start = { x: from.x + ux * s * 0.25, y: from.y + uy * s * 0.25 }
			const tip = { x: to.x - ux * s * 0.12, y: to.y - uy * s * 0.12 }
			const base = { x: tip.x - ux * s * 0.45, y: tip.y - uy * s * 0.45 }
			const sw = s * 0.09
			const hw = s * 0.24
			const pt = (p, k) => `${(p.x + nx * k).toFixed(1)},${(p.y + ny * k).toFixed(1)}`
			const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
			polygon.setAttribute('points', [pt(start, sw), pt(base, sw), pt(base, hw), pt(tip, 0), pt(base, -hw), pt(base, -sw), pt(start, -sw)].join(' '))
			polygon.setAttribute('fill', Engine.ARROW_COLORS[i] || Engine.ARROW_COLORS[3])
			polygon.setAttribute('fill-opacity', String(i === 0 ? 0.85 : 0.65))
			polygon.setAttribute('data-rank', String(i + 1))
			svg.appendChild(polygon)
		}
	},
}

//#endregion
//========================
//#region @r LOGIC
//========================

const Logic = {
	// @b Ask before throwing away unsaved edits
	//------------------------
	confirmDiscard: () =>
		!STATE.dirty || window.confirm('Masz niezapisane zmiany w drzewie. Zastąpić je nowymi danymi?'),

	// @b Handle file upload
	//------------------------
	handleFile: (file) => {
		if (!file) return
		if (!Logic.confirmDiscard()) return
		try {
			const reader = new FileReader()
			reader.onload = (e) => {
				STATE.pgnString = e.target.result
				Logic.processPgn()
			}
			reader.readAsText(file)
		} catch (error) {
			Log.red('Błąd podczas wczytywania pliku:', error)
			Effects.showError('Błąd podczas wczytywania pliku')
		}
	},

	// @b Process PGN string: list of games + first tree
	//------------------------
	processPgn: () => {
		Log.start()
		Log.enter()
		try {
			if (STATE.pgnString.length === 0) return

			const gamesArray = PgnTree.splitGames(STATE.pgnString)
			if (gamesArray.length === 0) throw new Error('No games found in the provided PGN.')

			const games = gamesArray.map((gamePgn, index) => {
				const { headers } = PgnTree.splitHeaders(gamePgn)
				return { pgn: gamePgn, header: headers, title: Pure.gameTitle(headers, index) }
			})

			const previous = { games: STATE.allGames, treeAll: STATE.treeAll }
			STATE.allGames = games
			STATE.treeAll = null
			const selected = games.length > 1 ? 'all' : '0'
			Settings.updateGameSelect(selected)
			if (!Logic.openSource(selected)) {
				STATE.allGames = previous.games
				STATE.treeAll = previous.treeAll
				Settings.updateGameSelect(STATE.source)
			}
		} catch (error) {
			Log.red('Błąd podczas przetwarzania PGN:', error)
			Effects.showError('Wystąpił błąd podczas przetwarzania PGN. Upewnij się, że format jest poprawny.')
		} finally {
			Log.exit()
			Log.end()
		}
	},

	// @b Open one game (or all merged) as the current tree
	//------------------------
	openSource: (value) => {
		Log.enter(value)
		const opened = Logic.processTree(value)
		if (opened) {
			STATE.source = value
			STATE.gridNode = null
			DOM.setTitle('PGNtree - ' + STATE.treeName)
			Logic.renderGrid()
		}
		Log.exit()
		return opened
	},

	// @b Start new empty tree (from standard or custom position)
	//------------------------
	newTree: (fen = PgnTree.START_FEN) => {
		Log.enter()
		STATE.allGames = []
		STATE.treeAll = null
		STATE.source = ''
		STATE.gridNode = null
		STATE.treeName = 'Nowe drzewo'
		Settings.updateGameSelect()
		TreeView.setTree(PgnTree.createTree(fen), [])
		DOM.setTitle('PGNtree')
		Logic.renderGrid()
		Log.exit()
	},

	// @b Build tree for one game or for all games merged ('all'); returns success
	//------------------------
	processTree: (value) => {
		Log.enter(value)
		try {
			let result
			if (value === 'all') {
				STATE.treeAll = STATE.treeAll || PgnTree.parse(STATE.pgnString, { merge: true })
				result = STATE.treeAll
				if (result.trees.length > 1) {
					Log.warn(`Partie mają ${result.trees.length} różnych pozycji startowych, pokazano pierwsze drzewo.`)
				}
			} else {
				result = PgnTree.parse(STATE.allGames[value].pgn, { merge: false })
			}
			result.warnings.forEach((warning) => Log.warn(warning))
			const tree = result.trees[0]
			if (!tree || tree.root.children.length === 0) {
				Logic.noMoves()
				return false
			}
			STATE.treeName = value === 'all' ? 'Wszystkie partie' : STATE.allGames[value].title
			TreeView.setTree(tree, result.warnings)
			return true
		} catch (error) {
			Log.red('Błąd podczas budowania drzewa:', error)
			console.error('Błąd podczas budowania drzewa:', error)
			return false
		} finally {
			Log.exit()
		}
	},

	// @b Render grid view: the line through chosen node (default: main line)
	//------------------------
	renderGrid: () => {
		Log.enter()
		if (Pure.isTreeMode()) {
			Log.exit()
			return
		}
		const T = STATE.tree
		const node = STATE.gridNode || (T.data && T.data.root)
		STATE.positions = node ? PgnTree.toPositions(PgnTree.getLine(node)) : []
		if (STATE.positions.length === 0) {
			DOM.clear($.boards)
			STATE.chessboards.length = 0
			DOM.create({
				type: 'div',
				class: 'board-grid__empty',
				parent: $.boards,
				children: 'Brak ruchów do wyświetlenia. Wróć do widoku drzewa i zagraj kilka ruchów.',
			})
		} else {
			Renderers.renderBoards()
		}
		Log.exit()
	},

	// @b No valid moves found
	//------------------------
	noMoves: () => {
		Effects.showError('Nie znaleziono żadnych poprawnych ruchów w podanym tekście.')
	},
}
// #endregion
//========================
//#region @r HANDLERS
//========================

const Handlers = {
	// @g Window handlers
	//------------------------
	window: {
		// @b Handle keyboard navigation
		//------------------------
		keyDown: (event) => {
			Log.enter.orange(event.key)
			if (DOM.hasClass($.bigBoard.modal, 'show-modal')) {
				if (event.key === 'ArrowLeft') Handlers.navigation.prevMoveClick()
				else if (event.key === 'ArrowRight') Handlers.navigation.nextMoveClick()
				else if (event.key === 'Escape') Handlers.modals.closeBoardClick(event)
			} else if (DOM.hasClass($.settings.modal, 'show-modal') && event.key === 'Escape') {
				Handlers.modals.closeSettingsClick(event)
			} else if (DOM.hasClass($.error.modal, 'show-modal') && event.key === 'Escape') {
				Effects.hideError()
			} else if (DOM.hasClass($.export.modal, 'show-modal') && event.key === 'Escape') {
				Handlers.modals.closeExportClick(event)
			} else if (Pure.isTreeMode()) {
				TreeView.keyDown(event)
			}
			Log.exit()
		},

		// @b Handle window resize
		//------------------------
		resize: () => {
			Log.start()
			TreeMenu.hide()
			Settings.updateHeaderHeight()
			const currentWidth = window.innerWidth
			const currentHeight = window.innerHeight
			const widthDifference = Math.abs(currentWidth - STATE.lastWidth)
			const heightDifference = Math.abs(currentHeight - STATE.lastHeight)
			Log.enter(widthDifference, heightDifference)

			const MIN_CHANGE_THRESHOLD = 100
			if (widthDifference < MIN_CHANGE_THRESHOLD && heightDifference < MIN_CHANGE_THRESHOLD) {
				Log.exit()
				Log.end()
				return
			}

			STATE.lastWidth = currentWidth
			STATE.lastHeight = currentHeight

			Settings.updateColumnsSelect()
			if (!Pure.isTreeMode()) Logic.renderGrid()
			if (DOM.hasClass($.bigBoard.modal, 'show-modal')) {
				Renderers.renderBigBoard()
			}
			Log.exit()
			Log.end()
		},

		// @b Block background scroll when modal open
		//------------------------
		blockScroll: (event) => {
			if (DOM.hasClass($.bigBoard.modal, 'show-modal') || DOM.hasClass($.settings.modal, 'show-modal')) {
				event.preventDefault()
			}
		},

		// @b Print current board grid
		//------------------------
		printBoards: () => {
			Log.start()
			if (Pure.isTreeMode()) TreeView.exportPng()
			else window.print()
			Log.end()
		},
	},

	// @g File handlers
	//------------------------
	file: {
		// @b Dragging a file over the window
		//------------------------
		windowDragOver: (e) => {
			if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return
			e.preventDefault()
			DOM.addClass($.body, 'drag-over')
		},

		// @b Dragged file left the window
		//------------------------
		windowDragLeave: (e) => {
			if (e.relatedTarget === null) DOM.removeClass($.body, 'drag-over')
		},

		// @b File dropped anywhere in the window
		//------------------------
		windowDrop: (e) => {
			if (!e.dataTransfer || e.dataTransfer.files.length === 0) return
			e.preventDefault()
			DOM.removeClass($.body, 'drag-over')
			Logic.handleFile(e.dataTransfer.files[0])
		},

		// @b Handle file input change
		//------------------------
		change: (event) => Logic.handleFile(event.target.files[0]),

		// @b Handle drag over file button
		//------------------------
		dragOverOnButton: (e) => {
			e.preventDefault()
			e.stopPropagation()
			DOM.addClass($.toolbar.file, 'drag-over')
		},

		// @b Handle drag leave file button
		//------------------------
		dragLeaveOnButton: (e) => {
			e.preventDefault()
			e.stopPropagation()
			DOM.removeClass($.toolbar.file, 'drag-over')
		},

		// @b Handle file drop on button
		//------------------------
		dropOnButton: (e) => {
			e.preventDefault()
			e.stopPropagation()
			DOM.removeClass($.toolbar.file, 'drag-over')
			Logic.handleFile(e.dataTransfer.files[0])
		},
	},

	// @g Input handlers
	//------------------------
	input: {
		// @b Paste PGN text anywhere (outside of text fields)
		//------------------------
		paste: (event) => {
			if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return
			const text = (event.clipboardData && event.clipboardData.getData('text')) || ''
			if (!/\[Event\s|\b1\.\s*[a-hNBRQKO]/.test(text)) return
			event.preventDefault()
			if (!Logic.confirmDiscard()) return
			STATE.pgnString = text.trim()
			Logic.processPgn()
		},
	},

	// @g Select handlers
	//------------------------
	selects: {
		// @b Handle game selection change
		//------------------------
		gameSelectChange: () => {
			Log.start()
			const value = DOM.getValue($.settings.game)
			Log.enter(value)
			if (value !== '' && value !== STATE.source) {
				if (!Logic.confirmDiscard() || !Logic.openSource(value)) DOM.setValue($.settings.game, STATE.source)
			}
			Log.exit()
			Log.end()
		},

		// @b Handle columns selection change
		//------------------------
		columnsSelectChange: () => {
			Log.start()
			Log.enter(DOM.getValue($.settings.game))
			if (!Pure.isTreeMode()) Logic.renderGrid()
			Settings.updateBoardLayout()
			Settings.save()
			Log.exit()
			Log.end()
		},
	},

	// @g Settings handlers
	//------------------------
	settings: {
		// @b Toggle board orientation
		//------------------------
		orientationToggle: () => {
			STATE.settings.orientation = STATE.settings.orientation === 'white' ? 'black' : 'white'
			Log.start()
			Log.enter(STATE.settings.orientation)
			if (Pure.isTreeMode()) {
				TreeView.requestRender()
				Editor.setOrientation()
			} else Renderers.renderBoards()
			Settings.save()
			Log.exit()
			Log.end()
		},

		// @b Handle board color picker change
		//------------------------
		boardColorPicker: () => {
			Log.start()
			Log.enter()
			Settings.updateBoardColors()
			if (Pure.isTreeMode()) {
				TreeView.requestRender()
				Editor.sync()
			}
			Settings.save()
			Log.exit()
			Log.end()
		},

		// @b Handle highlight color picker change
		//------------------------
		highlightColorPicker: () => {
			Log.start()
			Log.enter()
			Settings.updateHighlightColor()
			Renderers.highlightMoves()
			if (Pure.isTreeMode()) {
				TreeView.requestRender()
				Editor.sync()
			}
			Settings.save()
			Log.exit()
			Log.end()
		},
		// @b Toggle grid / tree view (the tree stays in memory)
		//------------------------
		viewToggle: () => {
			Log.start()
			Log.enter()
			STATE.settings.view = STATE.settings.view === 'tree' ? 'grid' : 'tree'
			if (STATE.settings.view === 'grid') STATE.gridNode = STATE.tree.selected
			Settings.applyView()
			Logic.renderGrid()
			Log.exit()
			Log.end()
		},

		// @b Handle engine settings change
		//------------------------
		engineLinesChange: () => {
			Log.start()
			STATE.settings.engineLines = Number(DOM.getValue($.settings.engineLines))
			Settings.save()
			Engine.configure()
			Engine.requestRender()
			Log.end()
		},
		engineDepthChange: () => {
			Log.start()
			STATE.settings.engineDepth = DOM.getValue($.settings.engineDepth)
			Settings.save()
			Engine.restart()
			Log.end()
		},
		engineArrowsChange: () => {
			Log.start()
			STATE.settings.engineArrows = DOM.getValue($.settings.engineArrows)
			Settings.save()
			Engine.drawArrows()
			Log.end()
		},

		// @b Handle tree layout change
		//------------------------
		treeLayoutChange: () => {
			Log.start()
			Log.enter()
			STATE.settings.treeLayout = DOM.getValue($.settings.treeLayout)
			if (STATE.tree.data) {
				TreeView.layout()
				TreeView.home(false)
			}
			Settings.save()
			Log.exit()
			Log.end()
		},
	},

	// @g Modal handlers
	//------------------------
	modals: {
		// @b Open settings modal
		//------------------------
		settingsClick: () => {
			Log.start()
			DOM.addClass($.settings.modal, 'show-modal')
			Log.end()
		},

		// @b Close settings modal
		//------------------------
		closeSettingsClick: (event) => {
			Log.enter()
			if (event.key || event.target === $.settings.modal || event.target === $.settings.close) {
				DOM.removeClass($.settings.modal, 'show-modal')
			}
			Log.exit()
		},

		// @b Open big board modal
		//------------------------
		boardClick: (index) => {
			Log.start()
			Log.enter(index)
			STATE.currentBoardIndex = index
			DOM.addClass($.bigBoard.modal, 'show-modal')
			DOM.on($.bigBoard.modal, 'wheel', Handlers.navigation.wheelNavigation, { passive: false })
			DOM.on($.bigBoard.board, 'touchstart', Handlers.navigation.touchStart, { passive: false })
			DOM.on($.bigBoard.board, 'touchend', Handlers.navigation.touchEnd, { passive: false })
			Renderers.renderBigBoard()
			Log.exit()
			Log.end()
		},

		// @b Close big board modal
		//------------------------
		closeBoardClick: (event) => {
			Log.enter()
			event.stopPropagation()
			if (event.key || event.target === $.bigBoard.modal || event.currentTarget === $.bigBoard.close) {
				DOM.removeClass($.bigBoard.modal, 'show-modal')
				DOM.off($.bigBoard.modal, 'wheel', Handlers.navigation.wheelNavigation)
				DOM.off($.bigBoard.board, 'touchstart', Handlers.navigation.touchStart)
				DOM.off($.bigBoard.board, 'touchend', Handlers.navigation.touchEnd)
				const position = STATE.positions[STATE.currentBoardIndex]
				if (Pure.isTreeMode() && position && position.node) TreeView.select(position.node)
			}
			Log.exit()
		},

		// @b Open export modal
		//------------------------
		openExportClick: () => {
			Log.start()
			const T = STATE.tree
			DOM.setValue($.export.name, STATE.treeName)
			const hasBranch = Boolean(T.selected && T.selected.parent)
			$.export.scope.options[1].disabled = !hasBranch
			DOM.setValue($.export.scope, 'all')
			DOM.addClass($.export.modal, 'show-modal')
			Log.end()
		},

		// @b Close export modal
		//------------------------
		closeExportClick: (event) => {
			Log.enter()
			if (event.key || event.target === $.export.modal || event.target === $.export.close) {
				DOM.removeClass($.export.modal, 'show-modal')
			}
			Log.exit()
		},

		// @b Save tree to PGN file
		//------------------------
		saveExportClick: () => {
			Log.start()
			const T = STATE.tree
			const name = DOM.getValue($.export.name).trim() || 'Drzewo'
			const scope = DOM.getValue($.export.scope)
			const format = DOM.getValue($.export.format)
			const from = scope === 'branch' && T.selected && T.selected.parent ? T.selected : null
			const pgn = T.nodes.length > 1 ? PgnTree.toPgn(T.data, { name, format, from }) : ''
			DOM.removeClass($.export.modal, 'show-modal')
			if (!pgn) {
				Effects.showError('Brak ruchów do zapisania.')
			} else {
				Tools.download(`${name.replace(/[\\/:*?"<>|]+/g, '_')}.pgn`, pgn, 'application/x-chess-pgn')
				STATE.treeName = name
				if (!from) STATE.dirty = false
				TreeView.requestRender()
			}
			Log.end()
		},

		// @b Close error modal
		//------------------------
		closeErrorClick: (event) => {
			Log.enter()
			if (
				event.key ||
				event.target === $.error.modal ||
				event.target === $.error.close ||
				event.target === $.error.ok
			) {
				Effects.hideError()
			}
			Log.exit()
		},
	},

	// @g Navigation handlers
	//------------------------
	navigation: {
		// @b Navigate to previous move
		//------------------------
		prevMoveClick: () => {
			Log.start()
			Log.enter()
			if (STATE.currentBoardIndex > 0) {
				STATE.currentBoardIndex--
				Renderers.renderBigBoard()
			}
			Log.exit()
			Log.end()
		},

		// @b Navigate to next move
		//------------------------
		nextMoveClick: () => {
			Log.start()
			Log.enter()
			if (STATE.currentBoardIndex < STATE.positions.length - 1) {
				STATE.currentBoardIndex++
				Renderers.renderBigBoard()
			}
			Log.exit()
			Log.end()
		},

		// @b Handle mouse wheel navigation
		//------------------------
		wheelNavigation: (event) => {
			event.preventDefault()
			if (event.deltaY > 0) Handlers.navigation.nextMoveClick()
			else Handlers.navigation.prevMoveClick()
		},

		// @b Handle touch start
		//------------------------
		touchStart: (event) => (STATE.touchStartX = event.changedTouches[0].screenX),

		// @b Handle touch end
		//------------------------
		touchEnd: (event) => {
			STATE.touchEndX = event.changedTouches[0].screenX
			Handlers.navigation.swipe()
		},

		// @b Detect swipe direction
		//------------------------
		swipe: () => {
			if (STATE.touchEndX < STATE.touchStartX - 50) Handlers.navigation.nextMoveClick()
			else if (STATE.touchEndX > STATE.touchStartX + 50) Handlers.navigation.prevMoveClick()
		},
	},
	// @g Tree view handlers
	//------------------------
	tree: {
		// @b Pointer position relative to canvas
		//------------------------
		pointerPos: (event) => {
			const rect = $.tree.canvas.getBoundingClientRect()
			return { x: event.clientX - rect.left, y: event.clientY - rect.top }
		},

		// @b Start pan / pinch
		//------------------------
		pointerDown: (event) => {
			const T = STATE.tree
			if (event.pointerType === 'mouse' && event.button > 1) return
			event.preventDefault()
			if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur()
			$.tree.canvas.setPointerCapture(event.pointerId)
			const pos = Handlers.tree.pointerPos(event)
			T.pointers.set(event.pointerId, pos)
			T.anim = null
			if (T.pointers.size === 2) {
				const [a, b] = [...T.pointers.values()]
				T.pinch = {
					dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
					camera: { ...T.camera },
					mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
				}
				T.drag = null
			} else if (T.pointers.size === 1) {
				T.drag = { start: pos, camera: { ...T.camera }, moved: false, button: event.button }
				// touch: long press opens the context menu
				if (event.pointerType !== 'mouse') {
					const { clientX, clientY } = event
					clearTimeout(T.longPress)
					T.longPress = setTimeout(() => {
						if (!T.drag || T.drag.moved || T.pointers.size !== 1) return
						T.drag.moved = true
						Handlers.tree.contextMenu({ preventDefault() {}, clientX, clientY })
					}, 500)
				}
			}
		},

		// @b Pan / pinch / hover
		//------------------------
		pointerMove: (event) => {
			const T = STATE.tree
			const pos = Handlers.tree.pointerPos(event)
			if (T.pointers.has(event.pointerId)) T.pointers.set(event.pointerId, pos)

			if (T.pinch && T.pointers.size >= 2) {
				const [a, b] = [...T.pointers.values()]
				const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1
				const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
				const p = T.pinch
				const scale = TreeView.clampScale((p.camera.scale * dist) / p.dist)
				const wx = (p.mid.x - p.camera.x) / p.camera.scale
				const wy = (p.mid.y - p.camera.y) / p.camera.scale
				T.camera = { scale, x: mid.x - wx * scale, y: mid.y - wy * scale }
				TreeView.requestRender()
			} else if (T.drag) {
				const dx = pos.x - T.drag.start.x
				const dy = pos.y - T.drag.start.y
				if (!T.drag.moved && Math.hypot(dx, dy) > 4) {
					T.drag.moved = true
					clearTimeout(T.longPress)
					DOM.addClass($.tree.canvas, 'tree__canvas--panning')
				}
				if (T.drag.moved) {
					T.camera = { ...T.drag.camera, x: T.drag.camera.x + dx, y: T.drag.camera.y + dy }
					TreeView.requestRender()
				}
			} else if (event.pointerType === 'mouse') {
				const node = TreeView.nodeAt(pos.x, pos.y)
				if (node !== T.hover) {
					T.hover = node
					DOM.setStyle($.tree.canvas, 'cursor', node ? 'pointer' : '')
					TreeView.requestRender()
				}
			}
		},

		// @b End pan; click selects, double click opens, double middle click fits
		//------------------------
		pointerUp: (event) => {
			const T = STATE.tree
			const pos = Handlers.tree.pointerPos(event)
			const drag = T.drag
			clearTimeout(T.longPress)
			T.pointers.delete(event.pointerId)
			if (T.pointers.size < 2) T.pinch = null
			DOM.removeClass($.tree.canvas, 'tree__canvas--panning')
			T.drag = null
			if (!drag || drag.moved) return

			const now = performance.now()
			if (drag.button === 1) {
				if (now - T.lastMiddleClick < 350) TreeView.fit()
				T.lastMiddleClick = now
				return
			}
			const node = TreeView.nodeAt(pos.x, pos.y)
			if (node && node === T.lastClick.node && now - T.lastClick.time < 350) {
				T.lastClick = { node: null, time: 0 }
				TreeView.openNode(node)
				return
			}
			T.lastClick = { node, time: now }
			TreeView.select(node, false)
		},

		// @b Cancel gesture
		//------------------------
		pointerCancel: (event) => {
			const T = STATE.tree
			clearTimeout(T.longPress)
			T.pointers.delete(event.pointerId)
			T.pinch = null
			T.drag = null
			DOM.removeClass($.tree.canvas, 'tree__canvas--panning')
		},

		// @b Zoom with mouse wheel (around cursor)
		//------------------------
		wheel: (event) => {
			event.preventDefault()
			TreeMenu.hide()
			const pos = Handlers.tree.pointerPos(event)
			const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1)
			TreeView.zoomAt(Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0015)), pos.x, pos.y)
		},

		// @b Right click on a node: select it and open its menu
		//------------------------
		contextMenu: (event) => {
			event.preventDefault()
			const pos = Handlers.tree.pointerPos(event)
			const node = TreeView.nodeAt(pos.x, pos.y)
			if (!node) {
				TreeMenu.hide()
				return
			}
			TreeView.select(node, false)
			TreeMenu.show(node, event.clientX, event.clientY)
		},

		// @b Show line through selected node in grid view
		//------------------------
		toGrid: () => {
			Log.start()
			STATE.settings.view = 'grid'
			STATE.gridNode = STATE.tree.selected
			Settings.applyView()
			Logic.renderGrid()
			Log.end()
		},

		// @b Toolbar buttons
		//------------------------
		zoomIn: () => TreeView.zoomAt(1.4, STATE.tree.width / 2, STATE.tree.height / 2),
		zoomOut: () => TreeView.zoomAt(1 / 1.4, STATE.tree.width / 2, STATE.tree.height / 2),
		fit: () => TreeView.fit(),
		home: () => TreeView.home(),
	},

	// @g Engine handlers
	//------------------------
	engine: {
		// @b Engine on / off button
		//------------------------
		toggle: () => {
			Log.start()
			Engine.setEnabled(!STATE.settings.engine)
			Settings.save()
			Log.end()
		},

		// @b Click on a candidate line plays its first move
		//------------------------
		lineClick: (event) => {
			const row = event.target.closest('.engine__line')
			if (row && row.dataset.san) Editor.playMove(row.dataset.san)
		},
	},

	// @g Editor handlers
	//------------------------
	editor: {
		// @b New empty tree (optionally from custom position)
		//------------------------
		newTree: () => {
			Log.start()
			if (!Logic.confirmDiscard()) {
				Log.end()
				return
			}
			const answer = window.prompt('Pozycja startowa w notacji FEN (puste = pozycja początkowa):', '')
			if (answer === null) {
				Log.end()
				return
			}
			const fen = answer.trim()
			if (fen && !Pure.isLegalFen(fen)) Effects.showError('Nieprawidłowy lub niemożliwy zapis FEN (np. król strony, która nie ma ruchu, jest w szachu).')
			else Logic.newTree(fen || PgnTree.START_FEN)
			Log.end()
		},

		// @b Undo / redo / delete selected branch
		//------------------------
		undo: () => TreeEdit.undo(),
		redo: () => TreeEdit.redo(),
		deleteBranch: () => TreeEdit.deleteBranch(STATE.tree.selected),

		// @b Step through the tree from the board panel
		//------------------------
		first: () => TreeView.select(STATE.tree.data.root),
		prev: () => TreeView.move('parent'),
		next: () => TreeView.move('child'),
		last: () => {
			let node = STATE.tree.selected || STATE.tree.data.root
			while (node.children[0]) node = node.children[0]
			TreeView.select(node)
		},

		// @b Tabs (narrow screens): board / tree
		//------------------------
		tabBoard: () => {
			DOM.removeClass($.workspace.root, 'workspace--show-tree')
			Editor.resize()
		},
		tabTree: () => {
			DOM.addClass($.workspace.root, 'workspace--show-tree')
			TreeView.resize()
		},

		// @b Board press / release: a click (without moving) on one square selects or moves
		//------------------------
		boardPointerDown: (event) => {
			if (event.pointerType === 'mouse' && event.button !== 0) return
			STATE.editor.press = {
				x: event.clientX,
				y: event.clientY,
				id: event.pointerId,
				dragging: false,
				square: Editor.squareAtPoint(event.clientX, event.clientY),
			}
			// keep receiving events when the pointer leaves the board
			if ($.editor.board.setPointerCapture) {
				try {
					$.editor.board.setPointerCapture(event.pointerId)
				} catch (error) {
					// pointer already gone
				}
			}
		},
		boardPointerMove: (event) => {
			const press = STATE.editor.press
			if (!press || press.id !== event.pointerId) return
			if (!press.dragging) {
				if (!press.square || Math.hypot(event.clientX - press.x, event.clientY - press.y) <= 6) return
				// not a piece of the side to move (or an empty square): nothing to drag
				if (!Editor.startDrag(press, event)) {
					STATE.editor.press = null
					return
				}
				press.dragging = true
			}
			Editor.moveGhost(event)
		},
		boardPointerUp: (event) => {
			const press = STATE.editor.press
			STATE.editor.press = null
			if (!press) return
			if (press.dragging) {
				Editor.endDrag(event)
				return
			}
			if (!press.square) return
			if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) return
			if (Editor.squareAtPoint(event.clientX, event.clientY) === press.square) Editor.clickSquare(press.square)
		},
		boardPointerCancel: (event) => {
			const press = STATE.editor.press
			STATE.editor.press = null
			if (press && press.dragging) Editor.endDrag(event, true)
		},

		// @b Context menu: click on item / outside
		//------------------------
		menuClick: (event) => {
			const button = event.target.closest('.context-menu__item')
			if (button && !button.disabled) TreeMenu.action(button.dataset.action)
		},
		documentPointerDown: (event) => {
			if (TreeMenu.isOpen() && !$.menu.root.contains(event.target)) TreeMenu.hide()
		},

		// @b Promotion chooser click
		//------------------------
		promotionClick: (event) => {
			const button = event.target.closest('.promotion__btn')
			if (button) Editor.choosePromotion(button.dataset.piece)
			else Editor.cancelPromotion()
		},
	},
}

// #endregion
//========================
//#region @r LISTENERS
//========================

const Listeners = {
	setup: () => {
		Log.enter()
		window.onresize = Tools.debounce(Handlers.window.resize, 200)
		DOM.on(window, 'touchmove', Handlers.window.blockScroll, { passive: false })
		DOM.on(document, 'keydown', Handlers.window.keyDown)

		// Modals
		DOM.on($.bigBoard.modal, 'click', Handlers.modals.closeBoardClick)
		DOM.on($.settings.modal, 'click', Handlers.modals.closeSettingsClick)
		DOM.on($.error.modal, 'click', Handlers.modals.closeErrorClick)
		DOM.on($.export.modal, 'click', Handlers.modals.closeExportClick)

		// Drop file / paste text anywhere in the window
		DOM.on(window, 'dragover', Handlers.file.windowDragOver)
		DOM.on(window, 'dragleave', Handlers.file.windowDragLeave)
		DOM.on(window, 'drop', Handlers.file.windowDrop)
		DOM.on(document, 'paste', Handlers.input.paste)

		// Buttons
		DOM.on($.bigBoard.close, 'click', Handlers.modals.closeBoardClick)
		DOM.on($.settings.close, 'click', Handlers.modals.closeSettingsClick)
		DOM.on($.error.close, 'click', Handlers.modals.closeErrorClick)
		DOM.on($.error.ok, 'click', Handlers.modals.closeErrorClick)
		DOM.on($.bigBoard.next, 'click', Handlers.navigation.nextMoveClick)
		DOM.on($.bigBoard.prev, 'click', Handlers.navigation.prevMoveClick)
		DOM.on($.toolbar.view, 'click', Handlers.settings.viewToggle)
		DOM.on($.toolbar.orientation, 'click', Handlers.settings.orientationToggle)
		DOM.on($.toolbar.settings, 'click', Handlers.modals.settingsClick)
		DOM.on($.toolbar.print, 'click', Handlers.window.printBoards)

		// File Button
		DOM.on($.toolbar.file, 'dragover', Handlers.file.dragOverOnButton)
		DOM.on($.toolbar.file, 'dragleave', Handlers.file.dragLeaveOnButton)
		DOM.on($.toolbar.file, 'drop', Handlers.file.dropOnButton)
		DOM.on($.file.input, 'change', Handlers.file.change)

		// Selects
		DOM.on($.settings.game, 'change', Handlers.selects.gameSelectChange)
		DOM.on($.settings.columns, 'change', Handlers.selects.columnsSelectChange)
		DOM.onSelectWheel($.settings.columns, Handlers.selects.columnsSelectChange)
		DOM.onSelectWheel($.settings.game, Handlers.selects.gameSelectChange)

		// Workspace toolbar and editor
		DOM.on($.workspace.newTree, 'click', Handlers.editor.newTree)
		DOM.on($.workspace.undo, 'click', Handlers.editor.undo)
		DOM.on($.workspace.redo, 'click', Handlers.editor.redo)
		DOM.on($.workspace.del, 'click', Handlers.editor.deleteBranch)
		DOM.on($.workspace.grid, 'click', Handlers.tree.toGrid)
		DOM.on($.workspace.save, 'click', Handlers.modals.openExportClick)
		DOM.on($.workspace.engine, 'click', Handlers.engine.toggle)
		DOM.on($.engine.lines, 'click', Handlers.engine.lineClick)
		DOM.on($.settings.engineLines, 'change', Handlers.settings.engineLinesChange)
		DOM.on($.settings.engineDepth, 'change', Handlers.settings.engineDepthChange)
		DOM.on($.settings.engineArrows, 'change', Handlers.settings.engineArrowsChange)
		DOM.on($.workspace.tabBoard, 'click', Handlers.editor.tabBoard)
		DOM.on($.workspace.tabTree, 'click', Handlers.editor.tabTree)
		DOM.on($.editor.first, 'click', Handlers.editor.first)
		DOM.on($.editor.prev, 'click', Handlers.editor.prev)
		DOM.on($.editor.next, 'click', Handlers.editor.next)
		DOM.on($.editor.last, 'click', Handlers.editor.last)
		DOM.on($.editor.promotion, 'click', Handlers.editor.promotionClick)
		DOM.on($.export.close, 'click', Handlers.modals.closeExportClick)
		DOM.on($.export.save, 'click', Handlers.modals.saveExportClick)

		// Tree view
		DOM.on($.tree.canvas, 'pointerdown', Handlers.tree.pointerDown)
		DOM.on($.tree.canvas, 'pointermove', Handlers.tree.pointerMove)
		DOM.on($.tree.canvas, 'pointerup', Handlers.tree.pointerUp)
		DOM.on($.tree.canvas, 'pointercancel', Handlers.tree.pointerCancel)
		DOM.on($.tree.canvas, 'wheel', Handlers.tree.wheel, { passive: false })
		DOM.on($.tree.canvas, 'contextmenu', Handlers.tree.contextMenu)
		DOM.on($.menu.root, 'click', Handlers.editor.menuClick)
		DOM.on(document, 'pointerdown', Handlers.editor.documentPointerDown)
		DOM.on($.editor.board, 'pointerdown', Handlers.editor.boardPointerDown)
		DOM.on($.editor.board, 'pointermove', Handlers.editor.boardPointerMove)
		DOM.on($.editor.board, 'pointerup', Handlers.editor.boardPointerUp)
		DOM.on($.editor.board, 'dragstart', (event) => event.preventDefault())
		DOM.on($.editor.board, 'pointercancel', Handlers.editor.boardPointerCancel)
		DOM.on($.tree.zoomIn, 'click', Handlers.tree.zoomIn)
		DOM.on($.tree.zoomOut, 'click', Handlers.tree.zoomOut)
		DOM.on($.tree.fit, 'click', Handlers.tree.fit)
		DOM.on($.tree.home, 'click', Handlers.tree.home)
		DOM.on($.settings.treeLayout, 'change', Handlers.settings.treeLayoutChange)

		// Color Pickers
		DOM.on($.settings.darkColor, 'input', Handlers.settings.boardColorPicker)
		DOM.on($.settings.highlightColor, 'input', Handlers.settings.highlightColorPicker)
		Log.exit()
	},
}

// #endregion
//========================
//#region @r APP
//========================

const App = {
	init: () => {
		Log.init()
		Log.start('App init')
		Log.enter()
		Settings.load()
		OpeningBook.init()
		TreeView.init()
		DOM.show($.header.right, 'flex')
		Settings.applyToUI()
		Editor.init()
		Logic.newTree()
		Engine.init()
		Listeners.setup()
		window.onbeforeunload = (event) => {
			if (!STATE.dirty) return undefined
			event.preventDefault()
			event.returnValue = ''
			return ''
		}
		Log.exit()
		Log.end()
	},
}

App.init()
// #endregion
