/* eslint-env jest */
import { reconcilePlayoffBracket, reconcileTeamAssignments } from './reconcile'

const nico = { id: 'p1', name: 'Nico' }
const santi = { id: 'p2', name: 'Santi' }
const teamsData = [
  { team: { id: 1, name: 'Racing' } },
  { team: { id: 2, name: 'Boca' } },
  { team: { id: 3, name: 'River' } },
]

test('conserva las asignaciones de equipos que siguen y descarta las de los quitados', () => {
  const result = reconcileTeamAssignments({
    assignments: [
      { teamId: 1, teamName: 'Racing', playerId: nico, group: 'A' },
      { teamId: 2, teamName: 'Boca', playerId: santi, group: 'B' },
    ],
    selectedTeams: [2, 3],
    selectedPlayers: ['p1', 'p2'],
    teamsData,
    groups: ['A', 'B'],
  })
  expect(result).toEqual([
    { teamId: 2, teamName: 'Boca', playerId: santi, group: 'B' },
    { teamId: 3, teamName: 'River', playerId: null, group: null },
  ])
})

test('borra el jugador que ya no participa y el grupo que no existe en el formato', () => {
  const [result] = reconcileTeamAssignments({
    assignments: [
      { teamId: 1, teamName: 'Racing', playerId: santi, group: 'H' },
    ],
    selectedTeams: [1],
    selectedPlayers: ['p1'],
    teamsData,
    groups: ['A', 'B'],
  })
  expect(result).toEqual({
    teamId: 1,
    teamName: 'Racing',
    playerId: null,
    group: null,
  })
})

test('el bracket vacía los lugares de equipos quitados y conserva el resto', () => {
  const result = reconcilePlayoffBracket({
    bracket: [
      {
        playoff_id: 1,
        slot1: { teamId: 1, teamName: 'Racing', playerId: nico },
        slot2: { teamId: 2, teamName: 'Boca', playerId: santi },
      },
    ],
    selectedTeams: [2, 3],
    selectedPlayers: ['p1'],
  })
  expect(result).toEqual([
    {
      playoff_id: 1,
      slot1: null,
      slot2: { teamId: 2, teamName: 'Boca', playerId: null },
    },
  ])
})
