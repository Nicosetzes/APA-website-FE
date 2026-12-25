// Sincroniza lo asignado en el wizard con lo que sigue elegido en pasos
// anteriores: se conserva lo que sigue siendo válido y se descarta el resto.

const playerIdOf = (player) =>
  player && typeof player === 'object' ? player.id : player

const keepPlayer = (player, selectedPlayers) =>
  player && selectedPlayers.includes(playerIdOf(player)) ? player : null

const teamNameOf = (teamId, teamsData, fallback = '') =>
  teamsData.find(({ team }) => team.id === teamId)?.team?.name || fallback

/**
 * Una asignación por cada equipo de `selectedTeams`, en ese orden. Las
 * existentes se conservan; el jugador se borra si ya no está entre los
 * elegidos y el grupo si no existe en el formato actual.
 */
export const reconcileTeamAssignments = ({
  assignments = [],
  selectedTeams = [],
  selectedPlayers = [],
  teamsData = [],
  groups = [],
}) =>
  selectedTeams.map((teamId) => {
    const current = assignments.find((a) => a.teamId === teamId)
    return {
      teamId,
      teamName: teamNameOf(teamId, teamsData, current?.teamName),
      playerId: keepPlayer(current?.playerId, selectedPlayers),
      group:
        current?.group && groups.includes(current.group) ? current.group : null,
    }
  })

/**
 * Vacía los lugares del bracket cuyo equipo ya no está elegido y quita los
 * jugadores que ya no participan.
 */
export const reconcilePlayoffBracket = ({
  bracket = [],
  selectedTeams = [],
  selectedPlayers = [],
}) =>
  bracket.map((match) => {
    const slot = (value) =>
      value && selectedTeams.includes(value.teamId)
        ? { ...value, playerId: keepPlayer(value.playerId, selectedPlayers) }
        : null
    return { ...match, slot1: slot(match.slot1), slot2: slot(match.slot2) }
  })

export const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b)
