import './style.css'
import { createInitialState } from './game/state'
import { setupCanvas, render } from './render/render'
import { applyThemeToPage } from './render/theme'
import { tryMove } from './game/move'
import { endTurn } from './game/turn'
import { parseMap } from './game/map'
import level1 from './levels/level-1.txt?raw'

const canvas = document.querySelector<HTMLCanvasElement>('#game')
if (!canvas) throw new Error('Canvas #game not found')

applyThemeToPage()

const state = createInitialState(parseMap(level1, 2))
const ctx = setupCanvas(canvas, state)
render(ctx, state)

type Action = 'up' | 'down' | 'left' | 'right' | 'wait'

function handleAction(action: Action): void {
    if (state.won) return

    let acted = false
    switch (action) {
        case 'up':
            acted = tryMove(state, 0, -1)
            break
        case 'down':
            acted = tryMove(state, 0, +1)
            break
        case 'left':
            acted = tryMove(state, -1, 0)
            break
        case 'right':
            acted = tryMove(state, +1, 0)
            break
        case 'wait':
            acted = true // waiting is always a valid action
            break
    }

    if (acted) {
        endTurn(state)
        console.log('turn', state.turn)
    }

    render(ctx, state)
}

const KEY_TO_ACTION: Record<string, Action> = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    Space: 'wait',
}

window.addEventListener('keydown', (event) => {
    const action = KEY_TO_ACTION[event.code]
    if (!action) return // not a game key: let the browser handle it

    event.preventDefault()
    handleAction(action)
})

document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
        const action = button.dataset.action as Action | undefined
        if (action) handleAction(action)
    })
})