import type { GameState } from './state'
import { tryMove } from './move'
import { endTurn } from './turn'

// Everything the player can do, no matter if it came from a key or a button.
export type Action = 'up' | 'down' | 'left' | 'right' | 'wait'

// Performs one player action and ends the turn if it counted.
// Returns true if a turn was used.
export function performAction(state: GameState, action: Action): boolean {
    if (state.won) return false

    const acted = applyAction(state, action)
    if (acted) endTurn(state)
    return acted
}

function applyAction(state: GameState, action: Action): boolean {
    switch (action) {
        case 'up':
            return tryMove(state, 0, -1)
        case 'down':
            return tryMove(state, 0, +1)
        case 'left':
            return tryMove(state, -1, 0)
        case 'right':
            return tryMove(state, +1, 0)
        case 'wait':
            return true // waiting is always a valid action
    }
}
