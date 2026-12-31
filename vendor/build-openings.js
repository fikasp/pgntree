// Generuje openings.js (książka debiutów) z lichess-org/chess-openings (CC0 1.0).
// Użycie:  npm i chess.js@0.10.3   i potem   node build-openings.js [folder_z_plikami_tsv]
// Bez argumentu pliki a.tsv ... e.tsv są pobierane z GitHuba (Node 18+).
// Pozycja = układ bierek + strona na ruchu + prawa do roszady (bez pola bicia w przelocie
// i liczników ruchów), dzięki czemu transpozycje dostają tę samą nazwę.

const fs = require('fs')
const path = require('path')
const { Chess } = require('chess.js')

const SOURCE = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master/'

// Ten sam skrót (cyrb53) jest użyty w script.js (OpeningBook.hash)
const cyrb53 = (str, seed = 0) => {
	let h1 = 0xdeadbeef ^ seed
	let h2 = 0x41c6ce57 ^ seed
	for (let i = 0, ch; i < str.length; i++) {
		ch = str.charCodeAt(i)
		h1 = Math.imul(h1 ^ ch, 2654435761)
		h2 = Math.imul(h2 ^ ch, 1597334677)
	}
	h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
	h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
	return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}
const positionKey = (fen) => fen.split(' ').slice(0, 3).join(' ')

const load = async (letter, dir) =>
	dir ? fs.readFileSync(path.join(dir, `${letter}.tsv`), 'utf8') : await (await fetch(`${SOURCE}${letter}.tsv`)).text()

;(async () => {
	const dir = process.argv[2]
	const entries = new Map()
	let total = 0
	for (const letter of 'abcde') {
		const text = await load(letter, dir)
		text
			.split(/\r?\n/)
			.slice(1)
			.filter(Boolean)
			.forEach((line) => {
				const [eco, name, pgn] = line.split('\t')
				const game = new Chess()
				if (!game.load_pgn(pgn)) throw new Error(`Niepoprawne ruchy: ${eco} ${name}`)
				total++
				const key = positionKey(game.fen())
				const previous = entries.get(key)
				// ta sama pozycja pod dwiema nazwami: wolimy konkretny kod zamiast ogólnego A00
				if (!previous || (previous.eco === 'A00' && eco !== 'A00')) entries.set(key, { eco, name })
			})
	}

	const seen = new Map()
	const lines = []
	for (const [key, { eco, name }] of entries) {
		const hash = cyrb53(key).toString(36)
		if (seen.has(hash)) throw new Error(`Kolizja skrótu: ${key} / ${seen.get(hash)}`)
		seen.set(hash, key)
		lines.push(`${hash}|${eco}|${name.replace(/[`\\]|\$\{/g, '')}`)
	}

	const output = `// Książka debiutów: lichess-org/chess-openings (CC0 1.0, domena publiczna).
// Wygenerowane przez build-openings.js (${new Date().toISOString().slice(0, 10)}): ${lines.length} pozycji z ${total} wpisów.
// Format wiersza: skrót pozycji (base36) | kod ECO | nazwa.

const OPENINGS_DATA = \`
${lines.join('\n')}
\`
`
	fs.writeFileSync(path.join(__dirname, 'openings.js'), output)
	console.log(`openings.js: ${lines.length} pozycji, ${(output.length / 1024).toFixed(0)} KB`)
})()
