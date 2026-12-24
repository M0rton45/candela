import { describe, it, expect } from 'vitest'
import { createInitialState } from './state'
import { endTurn } from './turn'
import {parseMap} from "./map.ts";

describe('endTurn', () => {
    it('advances the turn counter by one', () => {
        const state = createInitialState(parseMap('####\n#@>#\n####'))

        endTurn(state)

        expect(state.turn).toBe(1)
    })

    it('moves an enemy one step toward the player using BFS', () => {
        const map = parseMap(
            [
                '#######',
                '#@...>#',
                '#.###.#',
                '#....K#',
                '#######',
            ].join('\n'),
            0,
        )
        map.enemies = [{ x: 5, y: 3 }]
        const state = createInitialState(map)

        endTurn(state)

        // Shortest path around the wall goes up through (5, 2) or left; either way it moves 1 step
        const enemy = state.map.enemies[0]
        const dist = Math.abs(enemy.x - 5) + Math.abs(enemy.y - 3)
        expect(dist).toBe(1)
    })

    it('does not move an enemy if the player is unreachable', () => {
        const map = parseMap(
            [
                '#######',
                '#@.#>K#',
                '#######',
            ].join('\n'),
            0,
        )
        map.enemies = [{ x: 5, y: 1 }]
        const state = createInitialState(map)

        endTurn(state)

        expect(state.map.enemies[0]).toEqual({ x: 5, y: 1 })
    })

    it('lets a trailing enemy follow without detouring around a leading enemy', () => {
        const map = parseMap(
            [
                '########',
                '#.....>#',
                '#K..K.@#',
                '########',
            ].join('\n'),
            0,
        )
        map.enemies = [
            { x: 1, y: 2 },
            { x: 4, y: 2 },
        ]
        const state = createInitialState(map)

        endTurn(state)

        expect(state.map.enemies[0]).toEqual({ x: 2, y: 2 })
        expect(state.map.enemies[1]).toEqual({ x: 5, y: 2 })
    })

    it('does not move an enemy onto the player position', () => {
        const map = parseMap(
            [
                '#######',
                '#@K..>#',
                '#######',
            ].join('\n'),
            0,
        )
        map.enemies = [{ x: 2, y: 1 }]
        const state = createInitialState(map)

        endTurn(state)

        expect(state.map.enemies[0]).toEqual({ x: 2, y: 1 })
    })
})