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
  readonly contactEmailInput: Locator
  readonly cardNameInput: Locator
  readonly cardNumberInput: Locator
  readonly expiryInput: Locator
  readonly cvvInput: Locator
  readonly payButton: Locator
  readonly confirmationHeading: Locator
  readonly reservationCode: Locator
  readonly reservationTickets: Locator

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
    this.contactEmailInput = page.getByLabel('E-mail de contato')
    this.cardNameInput = page.getByLabel('Nome no cartão')
    this.cardNumberInput = page.getByLabel('Número do cartão')
    this.expiryInput = page.getByLabel('Validade')
    this.cvvInput = page.getByLabel('CVV')
    this.payButton = page.getByRole('button', { name: 'Pagar e reservar' })
    this.confirmationHeading = page.getByRole('heading', { name: 'Sua reserva está confirmada.' })
    this.reservationCode = page.getByTestId('reservation-code')
    this.reservationTickets = page.getByTestId('reservation-ticket')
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

  getTicketBySeat(seat: string): Locator {
    return this.page.locator(`[data-testid="reservation-ticket"][data-seat="${seat}"]`)
  }

  async fillPayment(data: {
    contactEmail: string
    cardName: string
    cardNumber: string
    expiry: string
    cvv: string
  }) {
    await this.contactEmailInput.fill(data.contactEmail)
    await this.cardNameInput.fill(data.cardName)
    await this.cardNumberInput.fill(data.cardNumber)
    await this.expiryInput.fill(data.expiry)
    await this.cvvInput.fill(data.cvv)
  }

  async submitPayment() {
    await this.payButton.click()
  }
}
