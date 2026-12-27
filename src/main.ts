import './style.css'
import { createInitialState } from './game/state'
import { setupCanvas, render } from './render/render'
import { applyThemeToPage, CELL } from './render/theme'
import { performAction, type Action } from './game/action'
import { parseMap, transposeMap } from './game/map'
import level1 from './levels/level-1.txt?raw'

const canvas = document.querySelector<HTMLCanvasElement>('#game')
if (!canvas) throw new Error('Canvas #game not found')

applyThemeToPage()

const parsedMap = parseMap(level1, 2)
const map =
    parsedMap.cols * CELL > window.innerWidth && parsedMap.rows < parsedMap.cols
        ? transposeMap(parsedMap)
        : parsedMap
const state = createInitialState(map)
const ctx = setupCanvas(canvas, state)
render(ctx, state)

const KEY_ACTIONS: Record<string, Action | undefined> = {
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

// The single entry point for player input: keys now, buttons next.
function handleAction(action: Action): void {
    if (performAction(state, action)) console.log('turn', state.turn)
    render(ctx, state)
}

window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code]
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
