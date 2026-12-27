import type { Page } from '@playwright/test'

/** The sections are in the HTML from the start; keys and clicks count once React has taken a section over. */
export const hydrated = (page: Page, ...ids: string[]) =>
  page.waitForFunction(`${JSON.stringify(ids)}.every((id) => Object.keys(document.getElementById(id) ?? {}).some((k) => k.startsWith('__reactFiber')))`)
