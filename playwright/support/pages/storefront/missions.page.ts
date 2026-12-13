import { Page, Locator } from '@playwright/test'

export class MissionsPage {
  readonly page: Page
  readonly heading: Locator
  readonly baseHeadings: Locator
  readonly baseFilterButton: Locator
  readonly sortSelect: Locator
  readonly emptyState: Locator
  readonly viewAllLink: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: /missões disponíveis/i })
    this.baseHeadings = page.getByTestId('mission-card').getByRole('heading', { level: 3 })
    this.baseFilterButton = page.getByRole('button', { name: 'Bases lunares' })
    this.sortSelect = page.getByLabel('Ordenar por')
    this.emptyState = page.getByRole('status')
    this.viewAllLink = page.getByRole('link', { name: 'Ver todas as janelas' })
  }

  async go() {
    await this.page.goto('/missions')
  }

  getMissionCard(missionId: string): Locator {
    return this.page.locator(`[data-mission-code="${missionId}"]`)
  }

  getMissionBaseHeading(missionId: string): Locator {
    return this.getMissionCard(missionId).getByRole('heading', { level: 3 })
  }

  getSoldOutBadge(missionId: string): Locator {
    return this.getMissionCard(missionId).getByTestId('mission-sold-out')
  }

  getReserveLink(missionId: string): Locator {
    return this.getMissionCard(missionId).getByRole('link', { name: 'Reservar' })
  }
}
