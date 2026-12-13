import { setupWorker } from 'msw/browser'
import { createHandlers } from './handlers'
import { scenarioFrom } from './scenarios'

// The scenario is read once, when the app loads: in-app links drop the
// ?scenario= parameter, and the scenario should last until a reload.
export const worker = setupWorker(
  ...createHandlers(scenarioFrom(window.location.search)),
)
