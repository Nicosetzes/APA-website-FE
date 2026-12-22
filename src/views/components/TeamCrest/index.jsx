import { useState } from 'react'
import { teamLogoUrl } from 'utils/teams'
import { Crest, Label, MatchupGrid, Versus } from './styled'

const hasTeamId = (team) =>
  team?.id !== null && team?.id !== undefined && team?.id !== ''

/** Escudo de un equipo; no muestra nada si no hay id o la imagen no carga. */
export const TeamCrest = ({ team, size = 22 }) => {
  const [failed, setFailed] = useState(false)
  if (!hasTeamId(team) || failed) return null
  return (
    <Crest
      $size={size}
      alt=""
      className="team-crest"
      loading="lazy"
      onError={() => setFailed(true)}
      src={teamLogoUrl(team.id)}
    />
  )
}

/** Escudo y nombre de un equipo, en línea. */
export const TeamLabel = ({ team, size = 22 }) =>
  team?.name ? (
    <Label className="team-label">
      <TeamCrest team={team} size={size} />
      <span>{team.name}</span>
    </Label>
  ) : null

/** "[escudo] Equipo vs [escudo] Rival". */
export const TeamsVersus = ({ teams, size = 22 }) =>
  teams?.for?.name && teams?.against?.name ? (
    <Versus className="teams-versus">
      <TeamLabel team={teams.for} size={size} />
      <span className="versus-separator">vs</span>
      <TeamLabel team={teams.against} size={size} />
    </Versus>
  ) : null

/**
 * Cruce de dos lados con escudo, equipo, jugador y resultado en el medio.
 * `matchup`: `{ sides: [{ player, team }, { player, team }], score, penalties }`.
 */
export const Matchup = ({ matchup, large = false }) => {
  if (!matchup?.sides || matchup.sides.length !== 2) return null
  const [first, second] = matchup.sides
  const crestSize = large ? 72 : 40
  const renderSide = (side) => (
    <div className="side">
      <TeamCrest team={side.team} size={crestSize} />
      {side.team?.name && <span className="team">{side.team.name}</span>}
      <span className="player">{side.player}</span>
    </div>
  )
  return (
    <MatchupGrid className="matchup" $large={large}>
      {renderSide(first)}
      <div>
        <div className="score">{matchup.score}</div>
        {matchup.penalties && (
          <div className="penalties">{matchup.penalties}</div>
        )}
      </div>
      {renderSide(second)}
    </MatchupGrid>
  )
}
