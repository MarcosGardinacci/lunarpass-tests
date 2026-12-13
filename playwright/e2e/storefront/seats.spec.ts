import { test, expect } from '../../support'
import { Mission } from '../../support/types'
import {
  cleanMission,
  cleanAndInsertMission,
  createReservationWithSeats,
} from '../../support/db'

const minSeatsMission: Mission = {
  id: 'LP-6001',
  rocket: 'Starship',
  baseId: 'alpha',
  departureDate: '2029-06-10',
  returnDate: '2029-06-17',
  price: 1000.0,
}

const maxSeatsMission: Mission = {
  id: 'LP-6002',
  rocket: 'Starship',
  baseId: 'alpha',
  departureDate: '2029-07-10',
  returnDate: '2029-07-17',
  price: 1000.0,
}

const occupiedSeatMission: Mission = {
  id: 'LP-6003',
  rocket: 'Starship',
  baseId: 'alpha',
  departureDate: '2029-08-10',
  returnDate: '2029-08-17',
  price: 1000.0,
}

test.afterEach(async () => {
  await cleanMission(minSeatsMission)
  await cleanMission(maxSeatsMission)
  await cleanMission(occupiedSeatMission)
})

test('Impedir o avanço sem seleção mínima de assentos', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await cleanAndInsertMission(minSeatsMission)
  await app.store.bookingPage.go(minSeatsMission.id)

  // Act - execução da ação a ser testada
  // O botão "Continuar" permanece desabilitado enquanto nenhum assento é selecionado, impedindo o avanço pela tela
  await expect(app.store.bookingPage.seatsHeading).toBeVisible()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.continueButton).toBeDisabled()
  await expect(app.store.bookingPage.noSeatChosenText).toBeVisible()
})

test('Avançar com seleção máxima de assentos permitida', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await cleanAndInsertMission(maxSeatsMission)
  await app.store.bookingPage.go(maxSeatsMission.id)

  // Act - execução da ação a ser testada
  await app.store.bookingPage.selectSeats(['A1', 'A2', 'B1', 'B2'])
  await app.store.bookingPage.continue()

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.orderSummary).toContainText('USD 4,000.00')
  await expect(app.store.bookingPage.passengersHeading).toBeVisible()
})

test('Tentar selecionar assento já ocupado', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await cleanAndInsertMission(occupiedSeatMission)
  await createReservationWithSeats(occupiedSeatMission.id, ['A1'])
  await app.store.bookingPage.go(occupiedSeatMission.id)

  // Act - execução da ação a ser testada
  await app.store.bookingPage.trySelectOccupiedSeat('A1')

  // Assert - verificação do resultado esperado
  await expect(app.store.bookingPage.getSeat('A1')).toHaveAttribute('aria-pressed', 'false')
  await expect(app.store.bookingPage.seatAlert).toHaveText('O assento A1 já está ocupado. Escolha outro.')
})
