import type { GameMap, Position } from './map'
import { isWall } from './map'
import type { GameState } from './state'

const DIRECTIONS: readonly Position[] = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
]

function posKey(x: number, y: number): string {
    return `${x},${y}`
}

// Returns the next step from `start` toward `target` using BFS, or null if unreachable.
function nextStepTowards(
    map: GameMap,
    start: Position,
    target: Position,
    blocked: Set<string>,
): Position | null {
    if (start.x === target.x && start.y === target.y) return null

    const queue: { pos: Position; firstStep: Position | null }[] = [{ pos: start, firstStep: null }]
    const visited = new Set<string>([posKey(start.x, start.y)])

    while (queue.length > 0) {
        const current = queue.shift()!
        for (const dir of DIRECTIONS) {
            const nx = current.pos.x + dir.x
            const ny = current.pos.y + dir.y
            const key = posKey(nx, ny)

            if (visited.has(key) || isWall(map, nx, ny)) continue
            if (current.firstStep === null && blocked.has(key) && !(nx === target.x && ny === target.y)) continue

            const firstStep = current.firstStep ?? { x: nx, y: ny }
            if (nx === target.x && ny === target.y) return firstStep

            visited.add(key)
            queue.push({ pos: { x: nx, y: ny }, firstStep })
        }
    }

    return null
}

function moveEnemies(state: GameState): void {
    const occupied = new Set(state.map.enemies.map((e) => posKey(e.x, e.y)))

    for (const enemy of state.map.enemies) {
        occupied.delete(posKey(enemy.x, enemy.y))
        const step = nextStepTowards(state.map, enemy, state.player, occupied)
        if (step && !(step.x === state.player.x && step.y === state.player.y)) {
            enemy.x = step.x
            enemy.y = step.y
        }
        occupied.add(posKey(enemy.x, enemy.y))
    }
}

// Everything that happens after the player has acted.
// Later: VIGOR regenerates, candles burn.
export function endTurn(state: GameState): void {
    state.turn += 1
    if (!state.won) {
        moveEnemies(state)
    }
}