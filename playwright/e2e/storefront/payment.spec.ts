import { test, expect } from '../../support'
import { Mission } from '../../support/types'
import {
  cleanMission,
  cleanAndInsertMission,
  createReservationWithSeats,
} from '../../support/db'

const buildMission = (id: string): Mission => ({
  id,
  rocket: 'Starship',
  baseId: 'alpha',
  departureDate: '2029-10-10',
  returnDate: '2029-10-17',
  price: 1000.0,
})

 let currentMission: Mission | undefined

// test.afterEach(async () => {
//   if (currentMission) {
//     await cleanMission(currentMission)
//     currentMission = undefined
//   }
// })

test('Emissão de tickets com sucesso após pagamento aprovado', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-8001')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()
  await app.store.bookingPage.fillPassenger('Buzz Aldrin', 'AB12345')
  await app.store.bookingPage.goToPayment()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPayment({
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/30',
    cvv: '123',
  })
  await app.store.bookingPage.submitPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.confirmationHeading).toBeVisible()
  await expect(app.store.bookingPage.reservationCode).toHaveText(/^[A-Z0-9]{6}$/)
  await expect(app.store.bookingPage.getTicketBySeat('A1')).toContainText('Buzz Aldrin')
  await expect(app.store.bookingPage.getTicketBySeat('A1')).toContainText('AB12345')
})

test('Manter dados na tela quando o pagamento é recusado', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-8002')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()
  await app.store.bookingPage.fillPassenger('Buzz Aldrin', 'AB12345')
  await app.store.bookingPage.goToPayment()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPayment({
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4000 0000 0000 0127',
    expiry: '12/30',
    cvv: '123',
  })
  await app.store.bookingPage.submitPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.validationAlert).toContainText('Dados do cartão incorretos.')
  await expect(app.store.bookingPage.paymentHeading).toBeVisible()
  await expect(app.store.bookingPage.contactEmailInput).toHaveValue('buzz@lunarpass.dev')
  await expect(app.store.bookingPage.cardNameInput).toHaveValue('Buzz Aldrin')
  await expect(app.store.bookingPage.cardNumberInput).toHaveValue('4000 0000 0000 0127')
  await expect(app.store.bookingPage.expiryInput).toHaveValue('12/30')
  await expect(app.store.bookingPage.cvvInput).toHaveValue('123')
})

test('Bloqueio da reserva por concorrência de assentos no momento do processamento', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-8003')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()
  await app.store.bookingPage.fillPassenger('Buzz Aldrin', 'AB12345')
  await app.store.bookingPage.goToPayment()
  await createReservationWithSeats(currentMission.id, ['A1'])

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPayment({
    contactEmail: 'buzz@lunarpass.dev',
    cardName: 'Buzz Aldrin',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/30',
    cvv: '123',
  })
  await app.store.bookingPage.submitPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.paymentHeading).toBeVisible()
  await expect(app.store.bookingPage.confirmationHeading).not.toBeVisible()
  await expect(app.store.bookingPage.validationAlert).toContainText('Um dos assentos acabou de ser reservado. Escolha outro.')
})
