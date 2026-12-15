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

    it('rejects a map without an end', () => {
        expect(() => parseMap('###\n#@#\n###')).toThrow()
    })

    it('rejects a map with two ends', () => {
        expect(() => parseMap('#@>>#')).toThrow()
    })

    it('picks the end from the w walls using the given random', () => {
        const text = '#ww\n#@w\n###'

        expect(parseMap(text, () => 0).end).toEqual({ x: 1, y: 0 })
        expect(parseMap(text, () => 0.99).end).toEqual({ x: 2, y: 1 })
    })

    it('turns the chosen w into floor and keeps the others as wall', () => {
        const map = parseMap('#ww\n#@w\n###', () => 0)

        expect(isWall(map, 1, 0)).toBe(false)
        expect(isWall(map, 2, 0)).toBe(true)
        expect(isWall(map, 2, 1)).toBe(true)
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
