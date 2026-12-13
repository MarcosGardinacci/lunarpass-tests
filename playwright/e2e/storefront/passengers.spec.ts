import { test, expect } from '../../support'
import { Mission } from '../../support/types'
import { cleanMission, cleanAndInsertMission } from '../../support/db'

const buildMission = (id: string): Mission => ({
  id,
  rocket: 'Starship',
  baseId: 'alpha',
  departureDate: '2029-09-10',
  returnDate: '2029-09-17',
  price: 1000.0,
})

let currentMission: Mission | undefined

test.afterEach(async () => {
  if (currentMission) {
    await cleanMission(currentMission)
    currentMission = undefined
  }
})

test('Aceitar nome com 3 caracteres e passaporte com 5 caracteres (mínimos válidos)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7001')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('Ana', 'ab123')
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.paymentHeading).toBeVisible()
})

test('Aceitar nome com 120 caracteres e passaporte com 30 caracteres (máximos válidos)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7002')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('A'.repeat(120), 'P'.repeat(30))
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.paymentHeading).toBeVisible()
})

test('Recusar nome com 2 caracteres (abaixo do limite mínimo)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7003')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('AB', 'P'.repeat(15))
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.passengersHeading).toBeVisible()
  await expect(app.store.bookingPage.validationAlert).toHaveText('O nome deve ter pelo menos 3 caracteres')
  await expect(app.store.bookingPage.fullNameInput).toBeFocused()
})

test('Recusar nome com 121 caracteres (acima do limite máximo)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7004')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('A'.repeat(121), 'P'.repeat(15))
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.passengersHeading).toBeVisible()
  await expect(app.store.bookingPage.validationAlert).toHaveText('O nome deve ter no máximo 120 caracteres')
  await expect(app.store.bookingPage.fullNameInput).toBeFocused()
})

test('Recusar passaporte com 4 caracteres (abaixo do limite mínimo)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7005')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('A'.repeat(30), 'ABCD')
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.passengersHeading).toBeVisible()
  await expect(app.store.bookingPage.validationAlert).toHaveText('O passaporte deve ter pelo menos 5 caracteres')
  await expect(app.store.bookingPage.passportInput).toBeFocused()
})

test('Recusar passaporte com 31 caracteres (acima do limite máximo)', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  currentMission = buildMission('LP-7006')
  await cleanAndInsertMission(currentMission)
  await app.store.bookingPage.go(currentMission.id)
  await app.store.bookingPage.selectSeat('A1')
  await app.store.bookingPage.continue()

  // Act - execução da ação a ser testada
  await app.store.bookingPage.fillPassenger('A'.repeat(30), 'P'.repeat(31))
  await app.store.bookingPage.goToPayment()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.passengersHeading).toBeVisible()
  await expect(app.store.bookingPage.validationAlert).toHaveText('O passaporte deve ter no máximo 30 caracteres')
  await expect(app.store.bookingPage.passportInput).toBeFocused()
})
