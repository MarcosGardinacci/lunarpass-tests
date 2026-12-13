import { test, expect } from '../../support'
import { Mission, LunarBase } from '../../support/types'
import {
  cleanMission,
  cleanAndInsertMission,
  createSoldOutReservation,
  cleanLunarBase,
  cleanAndInsertLunarBase,
} from '../../support/db'

test.describe.configure({ mode: 'serial' })

const missions: { mission: Mission; baseName: string }[] = [
  {
    mission: {
      id: 'LP-4001',
      rocket: 'Starship',
      baseId: 'alpha',
      departureDate: '2029-01-10',
      returnDate: '2029-01-17',
      price: 1000.0,
    },
    baseName: 'Base Lunar Alpha',
  },
  {
    mission: {
      id: 'LP-4002',
      rocket: 'Starship',
      baseId: 'orion',
      departureDate: '2029-02-10',
      returnDate: '2029-02-17',
      price: 1000.0,
    },
    baseName: 'Base Lunar Orion',
  },
  {
    mission: {
      id: 'LP-4003',
      rocket: 'Starship',
      baseId: 'aurora',
      departureDate: '2029-03-10',
      returnDate: '2029-03-17',
      price: 1000.0,
    },
    baseName: 'Base Lunar Aurora',
  },
  {
    mission: {
      id: 'LP-4004',
      rocket: 'Starship',
      baseId: 'selene',
      departureDate: '2029-04-10',
      returnDate: '2029-04-17',
      price: 1000.0,
    },
    baseName: 'Base Lunar Selene',
  },
]

const soldOutMission: Mission = {
  id: 'LP-5001',
  rocket: 'Starship',
  baseId: 'selene',
  departureDate: '2029-05-10',
  returnDate: '2029-05-17',
  price: 1000.0,
}

const emptyBase: LunarBase = {
  id: 'tycho',
  name: 'Base Lunar Tycho',
  shortName: 'Tycho',
  tagline: 'Cratera Tycho',
  description: 'Estação exclusiva para testes de ausência de missões.',
  sortOrder: 50,
  isActive: true,
}

test.beforeAll(async () => {
  for (const { mission } of missions) {
    await cleanAndInsertMission(mission)
  }
})

// test.afterAll(async () => {
//   for (const { mission } of missions) {
//     await cleanMission(mission)
//   }
// })

test.beforeEach(async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await app.store.homePage.go()
})

// test.afterEach(async () => {
//   await cleanMission(soldOutMission)
//   await cleanLunarBase(emptyBase.id)
// })

test('Buscar missões para todas as bases lunares disponíveis', async ({ app }) => {
  // Act - execução da ação a ser testada
  await app.store.homePage.search()

  // Assert - verificação do resultado esperado
  for (const { mission, baseName } of missions) {
    await expect(app.store.missionsPage.getMissionBaseHeading(mission.id)).toHaveText(baseName)
  }
  await expect(app.store.missionsPage.sortSelect).toHaveValue('nearest')
})

test('Buscar missões filtrando por uma base específica', async ({ app }) => {
  // Act - execução da ação a ser testada
  await app.store.homePage.selectBase('Base Lunar Alpha')
  await app.store.homePage.search()

  // Assert - verificação do resultado esperado
  await expect(app.store.missionsPage.getMissionBaseHeading('LP-4001')).toHaveText('Base Lunar Alpha')
  for (const { mission } of missions.filter(({ mission }) => mission.baseId !== 'alpha')) {
    await expect(app.store.missionsPage.getMissionCard(mission.id)).not.toBeVisible()
  }
  await expect(app.store.missionsPage.baseFilterButton).toHaveText('Base Lunar Alpha')
  await expect(app.store.missionsPage.heading).toHaveText(/\d+ missões disponíveis/)
})

test('Missão esgotada aparece nos resultados sem opção de reserva', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await cleanAndInsertMission(soldOutMission)
  await createSoldOutReservation(soldOutMission.id)

  // Act - execução da ação a ser testada
  await app.store.homePage.selectBase('Base Lunar Selene')
  await app.store.homePage.search()

  // Assert - verificação do resultado esperado
  await expect(app.store.missionsPage.getSoldOutBadge(soldOutMission.id)).toHaveText('Esgotado')
  await expect(app.store.missionsPage.getReserveLink(soldOutMission.id)).not.toBeVisible()
})

test('Lidar com ausência de missões para os filtros', async ({ app }) => {
  // Arrange - preparação do cenário de teste
  await cleanAndInsertLunarBase(emptyBase)
  await app.store.homePage.go()

  // Act - execução da ação a ser testada
  await app.store.homePage.selectBase(emptyBase.name)
  await app.store.homePage.search()

  // Assert - verificação do resultado esperado
  await expect(app.store.missionsPage.emptyState).toContainText('Nenhuma missão programada com esses filtros.')
  await expect(app.store.missionsPage.viewAllLink).toBeVisible()
})

