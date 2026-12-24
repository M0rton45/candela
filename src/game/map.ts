// A cell on the grid. (0, 0) is the top-left corner.
export type Position = { x: number; y: number }

export type Tile = 'wall' | 'floor'

export type GameMap = {
    cols: number
    rows: number
    tiles: Tile[][] // tiles[y][x]: rows first, then columns
    start: Position // where the player begins, marked with @
    end: Position // where the level ends, marked with >
    enemies: Position[] // selected enemy spawns, marked with K
    key?: Position // needed to open the exit, marked with F
}

// Turns a level drawn as text into a grid of tiles.
export function parseMap(text: string, enemyCount = 1): GameMap {
    if (!Number.isInteger(enemyCount) || enemyCount < 0) {
        throw new RangeError('Enemy count must be a non-negative integer')
    }

    const lines = text.trim().split('\n')
    const cols = lines[0].length
    let countOfW = 0
    const spawnPositions: Position[] = []
    const spawnKey: Position[] = []

    for (let y = 1; y < lines.length - 1; y++) {
        for (let x = 0; x < lines[y].length; x++) {
            if (lines[y][x] === 'w') countOfW++
            if (lines[y][x] === 's') spawnPositions.push({ x, y })
            if (lines[y][x] === 'F') spawnKey.push({ x, y })
        }
    }

    const endRow = Math.floor(Math.random() * countOfW) + 1

    lines[endRow] = lines[endRow].replace('w', '>')

    for (let i = spawnPositions.length - 1; i > 0; i--) {
        const swapIndex = Math.floor(Math.random() * (i + 1))
        const position = spawnPositions[i]
        spawnPositions[i] = spawnPositions[swapIndex]
        spawnPositions[swapIndex] = position
    }
    for (let i = spawnKey.length - 1; i > 0; i--) {
        const swapIndex = Math.floor(Math.random() * (i + 1))
        const position = spawnKey[i]
        spawnKey[i] = spawnKey[swapIndex]
        spawnKey[swapIndex] = position
    }

    const selectedSpawns = spawnPositions.slice(0, enemyCount)
    for (const { x, y } of selectedSpawns) {
        lines[y] = lines[y].slice(0, x) + 'K' + lines[y].slice(x + 1)
    }
    if (spawnKey.length > 0) {
        const { x, y } = spawnKey[0]
        lines[y] = lines[y].slice(0, x) + 'F' + lines[y].slice(x + 1)
    }
    lines.forEach((line, y) => {
        if (line.length !== cols) {
            throw new Error(`Map line ${y + 1} has ${line.length} chars, expected ${cols}`)
        }
    })

    let start: Position | undefined
    let end: Position | undefined
    const enemies: Position[] = []

    const tiles = lines.map((line, y) =>
        [...line].map((char, x): Tile => {
            if (char === '@') {
                if (start) throw new Error(`Map has a second start (@) on line ${y + 1}`)
                start = { x, y }
                return 'floor' // the player stands on floor
            }
            if (char === '>') {
                if (end) throw new Error(`Map has a second end (>) on line ${y + 1}`)
                end = { x, y }
                return 'floor'
            }
            if (char === 'K') {
                enemies.push({ x, y })
                return 'floor'
            }
            return char === '#' || char === 'w' ? 'wall' : 'floor'
        }),
    )

    if (!start) throw new Error('Map has no start (@)')
    if (!end) throw new Error('Map has no end (>)')

    return { cols, rows: lines.length, tiles, start, end, enemies, key: spawnKey[0] }
}

// Anything outside the map counts as wall.
export function isWall(map: GameMap, x: number, y: number): boolean {
    const row = map.tiles[y]
    if (row === undefined) return true
    return row[x] !== 'floor'
}
