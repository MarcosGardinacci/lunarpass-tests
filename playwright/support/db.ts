import { Pool } from 'pg'
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely'

import { Mission, Reservation, Ticket, LunarBase } from './types'

interface Database {
  missions: Mission
  reservations: Reservation
  tickets: Ticket
  lunarBases: LunarBase
}

const dialect = new PostgresDialect({
  pool: new Pool({
    connectionString: 'postgresql://postgres:kYQ6MUokspRNgcfH@db.yorzgstffdmyaftgkdjg.supabase.co:5432/postgres',
    ssl: {
      rejectUnauthorized: false,
    },
  })
})

export const db = new Kysely<Database>({
  dialect,
  plugins: [new CamelCasePlugin()],
})

// ---- missions ----

export async function cleanMission(mission: Mission) {
  await deleteTicket(mission.id)
  await deleteReservation(mission.id)
  await deleteMission(mission.id)
}

export async function cleanAndInsertMission(mission: Mission) {
  await cleanMission(mission)
  await insertMission(mission)
}

export async function insertMission(mission: Mission) {
  await db
    .insertInto('missions')
    .values(mission)
    .execute()
}

export async function deleteMission(id: string) {
  await db
    .deleteFrom('missions')
    .where('id', '=', id)
    .execute()
}

// ---- reservations ----

export async function insertReservation(reservation: Reservation) {
  await db
    .insertInto('reservations')
    .values(reservation)
    .execute()
}

export async function deleteReservation(mission_id: string) {
  await db
    .deleteFrom('reservations')
    .where('missionId', '=', mission_id)
    .execute()
}

// ---- tickets ----

export async function insertTicket(ticket: Ticket) {
  await db
    .insertInto('tickets')
    .values(ticket)
    .execute()
}

export async function insertTickets(tickets: Ticket[]) {
  await db
    .insertInto('tickets')
    .values(tickets)
    .execute()
}

export async function deleteTicket(mission_id: string) {
  await db
    .deleteFrom('tickets')
    .where('missionId', '=', mission_id)
    .execute()
}

// ---- helpers ----

export async function cleanReservationAndTickets(missionId: string) {
  await deleteTicket(missionId)
  await deleteReservation(missionId)
}

function generateReservationCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function createSoldOutReservation(missionId: string) {
  const reservationId = crypto.randomUUID()
  const reservation: Reservation = {
    id: reservationId,
    userId: null,
    missionId,
    reservationCode: generateReservationCode(),
    contactEmail: 'papito@teste.com',
    totalPrice: '4000.00',
    status: 'confirmed',
  }
  await insertReservation(reservation)

  const tickets: Ticket[] = [
    { id: crypto.randomUUID(), reservationId, missionId, seat: 'A1', fullName: 'Fernando Papito', document: 'XP12345' },
    { id: crypto.randomUUID(), reservationId, missionId, seat: 'A2', fullName: 'João da Silva', document: 'XP2002' },
    { id: crypto.randomUUID(), reservationId, missionId, seat: 'B1', fullName: 'Maria da Silva', document: 'XP2003' },
    { id: crypto.randomUUID(), reservationId, missionId, seat: 'B2', fullName: 'Jose de Alencar', document: 'XP2004' },
  ]
  await insertTickets(tickets)
}

export async function createReservationWithSeats(missionId: string, seats: string[]) {
  const reservationId = crypto.randomUUID()
  const reservation: Reservation = {
    id: reservationId,
    userId: null,
    missionId,
    reservationCode: generateReservationCode(),
    contactEmail: 'papito@teste.com',
    totalPrice: (seats.length * 1000).toFixed(2),
    status: 'confirmed',
  }
  await insertReservation(reservation)

  const tickets: Ticket[] = seats.map((seat, index) => ({
    id: crypto.randomUUID(),
    reservationId,
    missionId,
    seat,
    fullName: `Passageiro ${index + 1}`,
    document: `XP200${index + 1}`,
  }))
  await insertTickets(tickets)
}

// ---- lunar bases ----

export async function insertLunarBase(base: LunarBase) {
  await db
    .insertInto('lunarBases')
    .values(base)
    .execute()
}

export async function deleteLunarBase(id: string) {
  await db
    .deleteFrom('lunarBases')
    .where('id', '=', id)
    .execute()
}

export async function cleanLunarBase(id: string) {
  const missions = await db
    .selectFrom('missions')
    .select('id')
    .where('baseId', '=', id)
    .execute()

  for (const m of missions) {
    await deleteTicket(m.id)
    await deleteReservation(m.id)
    await deleteMission(m.id)
  }

  await deleteLunarBase(id)
}

export async function cleanAndInsertLunarBase(base: LunarBase) {
  await cleanLunarBase(base.id)
  await insertLunarBase(base)
}

