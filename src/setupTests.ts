import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/server'
import { resetDb } from './mocks/handlers'

// Fail on any request without a handler, so a missing mock can't pass silently.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  resetDb()
})
afterAll(() => server.close())

// jsdom doesn't implement <dialog>'s methods yet. A minimal stand-in: open
// and close the dialog and fire its close event later, as browsers do (the
// event is queued, not fired during close()). Focus trapping and Escape are
// browser behaviour, checked in a real browser, not here.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.hasAttribute('open')) return
  this.removeAttribute('open')
  setTimeout(() => this.dispatchEvent(new Event('close')))
}
