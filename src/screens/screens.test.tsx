import { render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, it, vi } from 'vitest'
import { screens } from './registry'

it('lists the 45 screens of the design once each', () => {
  expect(screens.filter((screen) => screen.flow === 'login')).toHaveLength(26)
  expect(screens.filter((screen) => screen.flow === 'booking')).toHaveLength(19)
  expect(new Set(screens.map((screen) => screen.id)).size).toBe(45)
})

it.each(screens.map((screen) => [screen.id, screen] as const))('draws %s without errors', (id, screen) => {
  const problems = vi.spyOn(console, 'error').mockImplementation(() => {})
  const router = createMemoryRouter([{ path: '/', element: screen.render() }])
  const { container } = render(<RouterProvider router={router} />)

  // The crop screen waits for its photo, which a test page never loads.
  if (id !== 'login-08') expect(container).not.toBeEmptyDOMElement()
  expect(problems).not.toHaveBeenCalled()
  problems.mockRestore()
})
