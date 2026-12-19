// A cell on the grid. (0, 0) is the top-left corner.
export type Position = { x: number; y: number }

export type Tile = 'wall' | 'floor'

export type GameMap = {
    cols: number
    rows: number
    tiles: Tile[][] // tiles[y][x]: rows first, then columns
    start: Position // where the player begins, marked with @
    end: Position // where the level ends, marked with >
    enemy: Position | undefined // selected enemy spawn, marked with K
}

// Turns a level drawn as text into a grid of tiles.
export function parseMap(text: string): GameMap {
    const lines = text.trim().split('\n')
    const cols = lines[0].length
    // console.log(lines)

    // na 32 miejsce w tablicy w kolumnie jest w
    // jedynie do wylosowania zostaje w którym wierszu w zamieni sie na >
    
    let countOfW = 0;
    const sPosition = [];

    // iteracja po wierszach i kolumnach do zliczenia ilości 'w' na mapie
    // +1 pominięcie pierwszego wierszu #
    // -1 pominięcie ostatniego wierszu #
    for (let y = 1; y < lines.length - 1; y++) {
        // console.log('lines[y]', lines[y])
        for (let x = 0; x < lines[y].length; x++){
            // console.log('lines[y][x]', lines[y][x])
            if (lines[y][x] === 'w') countOfW++;
            // trzeba pobrać lokalizajce s z tablicy
            if (lines[y][x] === 's') {
                sPosition.push({x,y})
            };
        };
    };

    // losowanie wiersza na znak >  
    // +1 zeby losowac od 1 do 12
    // length-2 ze nie losowac rogów mapy
    console.log(sPosition);
    const endRow = (Math.floor(Math.random() * (countOfW))+1);

    lines[endRow] = lines[endRow].replace('w', '>');

    // console.log(sPosition[enemyId]);
    // console.log(lines[sPosition[enemyId].y][sPosition[enemyId].x]);
    // console.log(lines[sPosition[enemyId].y]);

    if (sPosition.length > 0) {
        const enemyId = Math.floor(Math.random() * sPosition.length)
        const { x, y } = sPosition[enemyId]
        // bierzemy zakres sprzed x i po x i pustą luke gdzie jest 's' zastępujemy 'K'
        lines[y] = lines[y].slice(0, x) + 'K' + lines[y].slice(x + 1)
        console.log(lines[y])
    }

    // zastąpienie w na > w wylosowanym wierszu
    // lines[endRow] = lines[endRow].replace('w', '>');
    lines.forEach((line, y) => {
        if (line.length !== cols) {
            throw new Error(`Map line ${y + 1} has ${line.length} chars, expected ${cols}`)
        }
    })

    let start: Position | undefined
    let end: Position | undefined
    let enemy: Position | undefined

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
                if (enemy) throw new Error(`Map has a second enemy (K) on line ${y + 1}`)
                enemy = { x, y }
                return 'floor'
            }
            return char === '#' || char === 'w' ? 'wall' : 'floor'
        }),
    )

    if (!start) throw new Error('Map has no start (@)')
    if (!end) throw new Error('Map has no end (>)')

    return { cols, rows: lines.length, tiles, start, end, enemy }
}

// Anything outside the map counts as wall.
export function isWall(map: GameMap, x: number, y: number): boolean {
    const row = map.tiles[y]
    if (row === undefined) return true
    return row[x] !== 'floor'
}
