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

        expect(map.enemies).toEqual([{ x: 2, y: 1 }])
        expect(map.tiles[1][2]).toBe('floor')
    })

    it('selects one enemy by default from s spawn points', () => {
        const map = parseMap(`
######
#s@>s#
######
`)

        expect(map.enemies).toHaveLength(1)
        expect([1, 4]).toContain(map.enemies[0].x)
        expect(map.enemies[0].y).toBe(1)
    })

    it('randomly selects multiple distinct enemy positions from s spawns', () => {
        const map = parseMap(`
#######
#s.s.s#
#@...>#
#######
`, 2)

        expect(map.enemies).toHaveLength(2)
        expect(new Set(map.enemies.map(({ x, y }) => `${x},${y}`)).size).toBe(2)
        expect(map.enemies.every(({ y }) => y === 1)).toBe(true)
        expect(map.enemies.every(({ x }) => [1, 3, 5].includes(x))).toBe(true)
        expect(map.enemies.every(({ x, y }) => map.tiles[y][x] === 'floor')).toBe(true)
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
