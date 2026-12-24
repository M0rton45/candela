import { describe, it, expect } from 'vitest'
import { createInitialState } from './state'
import { tryMove } from './move'
import { parseMap } from './map'

const ROOM = `
#######
#.....#
#..@.>#
#.....#
#######
`

describe('tryMove', () => {
    it('moves the player onto a free cell', () => {
        // Given: player in the middle of the room
        const state = createInitialState(parseMap(ROOM))
        state.player = { x: 3, y: 2 }   // first test: middle of the room

        // When: moving right
        const moved = tryMove(state, 1, 0)

        // Then: player is one cell to the right
        expect(moved).toBe(true)
        expect(state.player).toEqual({ x: 4, y: 2 })
    })

    it('does not move the player into a wall', () => {
        // Given: player right next to the left wall
        const state = createInitialState(parseMap(ROOM))
        state.player = { x: 1, y: 2 }   // second test: next to the left wall

        // When: moving left, into the wall
        const moved = tryMove(state, -1, 0)

        // Then: player stays where it was
        expect(moved).toBe(false)
        expect(state.player).toEqual({ x: 1, y: 2 })
    })

    it('wins when the player moves onto the exit', () => {
        const state = createInitialState(parseMap(ROOM))
        state.player = { x: 4, y: 2 }

        const moved = tryMove(state, 1, 0)

        expect(moved).toBe(true)
        expect(state.player).toEqual({ x: 5, y: 2 })
        expect(state.won).toBe(true)
    })

    it('does not allow movement after winning', () => {
        const state = createInitialState(parseMap(ROOM))
        state.player = { x: 4, y: 2 }
        tryMove(state, 1, 0)

        const moved = tryMove(state, -1, 0)

        expect(moved).toBe(false)
        expect(state.player).toEqual({ x: 5, y: 2 })
    })

    it('does not move the player onto an enemy', () => {
        const state = createInitialState(parseMap(ROOM))
        state.player = { x: 2, y: 2 }
        state.map.enemies = [{ x: 3, y: 2 }]

        const moved = tryMove(state, 1, 0)

        expect(moved).toBe(false)
        expect(state.player).toEqual({ x: 2, y: 2 })
    })

    it('requires collecting the key before winning at the exit', () => {
        const map = parseMap('#####\n#@F>#\n#####', 0)
        const state = createInitialState(map)

        expect(state.hasKey).toBe(false)

        // Move onto key
        expect(tryMove(state, 1, 0)).toBe(true)
        expect(state.hasKey).toBe(true)
        expect(state.won).toBe(false)

        // Move onto exit
        expect(tryMove(state, 1, 0)).toBe(true)
        expect(state.won).toBe(true)
    })

    it('blocks movement onto the exit without the key', () => {
        const map = parseMap('#####\n#F@>#\n#####', 0)
        const state = createInitialState(map)

        expect(tryMove(state, 1, 0)).toBe(false)
        expect(state.player).toEqual({ x: 2, y: 1 })
        expect(state.won).toBe(false)
    })
})