import { describe, it, expect } from 'vitest'
import { parseMap, isWall } from './map'

describe('parseMap', () => {
    it('reads size and tiles from text', () => {
        const map = parseMap(`
###
#@>
###
`)

        expect(map.cols).toBe(3)
        expect(map.rows).toBe(3)
        expect(map.tiles[0][0]).toBe('wall')
        expect(map.tiles[1][1]).toBe('floor')
        expect(map.end).toEqual({ x: 2, y: 1 })
    })

    it('rejects lines of different length', () => {
        expect(() => parseMap('###\n##')).toThrow()
    })

    it('finds the player start', () => {
        const map = parseMap(`
###
#@>
###
`)

        expect(map.start).toEqual({ x: 1, y: 1 })
    })

    it('keeps the selected enemy position while treating its tile as floor', () => {
        const map = parseMap(`
#####
#@K>#
#####
`)

        expect(map.enemy).toEqual({ x: 2, y: 1 })
        expect(map.tiles[1][2]).toBe('floor')
    })

    it('rejects a map without an end', () => {
        expect(() => parseMap('###\n#@#\n###')).toThrow()
    })

    it('rejects a map with two ends', () => {
        expect(() => parseMap('#@>>#')).toThrow()
    })

    it('rejects a map without a start', () => {
        expect(() => parseMap('###\n#>#\n###')).toThrow()
    })

    it('rejects a map with two starts', () => {
        expect(() => parseMap('#@@>')).toThrow()
    })
})

describe('isWall', () => {
    const map = parseMap(`
###
#@>
###
`)

    it('tells walls from floor', () => {
        expect(isWall(map, 0, 0)).toBe(true)
        expect(isWall(map, 1, 1)).toBe(false)
        expect(isWall(map, 2, 1)).toBe(false)
    })

    it('treats cells outside the map as wall', () => {
        expect(isWall(map, -1, 1)).toBe(true)
        expect(isWall(map, 1, 3)).toBe(true)
    })
})
