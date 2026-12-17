import { expect, it } from 'vitest'
import { circleSize, keepInCircle, shownSize, viewSize, zoomRange } from './cropPhoto'

const portrait = { width: 600, height: 1200 }

it('starts with the photo filling the whole view', () => {
  expect(shownSize(portrait, zoomRange.start).width).toBeCloseTo(viewSize)
})

it('just fills the circle at the smallest zoom', () => {
  expect(shownSize(portrait, zoomRange.min)).toEqual({ width: circleSize, height: circleSize * 2 })
})

it('never lets the circle show past the edge of the photo', () => {
  expect(keepInCircle(portrait, { zoom: 1, x: 50, y: 500 })).toEqual({ zoom: 1, x: 0, y: circleSize / 2 })
  expect(keepInCircle(portrait, { zoom: 2, x: -999, y: 0 }).x).toBe(-circleSize / 2)
})
