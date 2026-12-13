import { Page, Locator } from '@playwright/test'

export class BookingPage {
  readonly page: Page
  readonly seatsHeading: Locator
  readonly passengersHeading: Locator
  readonly noSeatChosenText: Locator
  readonly continueButton: Locator
  readonly seatAlert: Locator
  readonly orderSummary: Locator
  readonly paymentHeading: Locator
  readonly fullNameInput: Locator
  readonly passportInput: Locator
  readonly goToPaymentButton: Locator
  readonly validationAlert: Locator

  constructor(page: Page) {
    this.page = page
    this.seatsHeading = page.getByRole('heading', { name: 'Escolha seus assentos' })
    this.passengersHeading = page.getByRole('heading', { name: 'Cadastre os passageiros' })
    this.noSeatChosenText = page.getByText('Nenhum assento escolhido')
    this.continueButton = page.getByRole('button', { name: 'Continuar' })
    this.seatAlert = page.getByRole('alert')
    this.orderSummary = page.getByRole('complementary')
    this.paymentHeading = page.getByRole('heading', { name: 'Pagamento' })
    this.fullNameInput = page.getByLabel('Nome completo')
    this.passportInput = page.getByLabel('Passaporte')
    this.goToPaymentButton = page.getByRole('button', { name: 'Ir para pagamento' })
    this.validationAlert = page.getByRole('alert')
  }

  async go(missionId: string) {
    await this.page.goto(`/booking/${missionId}`)
  }

  getSeat(seat: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^Assento ${seat},`) })
  }

  async selectSeat(seat: string) {
    await this.getSeat(seat).click()
  }

  async trySelectOccupiedSeat(seat: string) {
    // Assento ocupado usa aria-disabled="true" mas mantém onClick para exibir o alerta na tela
    await this.getSeat(seat).click({ force: true })
  }

  async selectSeats(seats: string[]) {
    for (const seat of seats) {
      await this.selectSeat(seat)
    }
  }

  async continue() {
    await this.continueButton.click()
  }

  async fillPassenger(fullName: string, passport: string) {
    await this.fullNameInput.fill(fullName)
    await this.passportInput.fill(passport)
  }

  async goToPayment() {
    await this.goToPaymentButton.click()
  }
}
