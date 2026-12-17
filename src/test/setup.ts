import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// The test page (jsdom) has no real window, dialogs or pictures. These stand in for them.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
}
HTMLImageElement.prototype.decode ??= () => Promise.resolve()
Object.defineProperties(HTMLImageElement.prototype, {
  naturalWidth: { get: () => 600 },
  naturalHeight: { get: () => 800 },
})
URL.createObjectURL = () => 'blob:photo'
window.scrollTo = () => {}
