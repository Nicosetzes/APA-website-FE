/* eslint-env jest */
jest.mock('api', () => ({ database: 'http://db' }))
import ReactDOM from 'react-dom'
import { act, Simulate } from 'react-dom/test-utils'
import { FormProvider, useForm } from 'react-hook-form'
import StepAssignments from '.'

const players = [
  { id: 'p1', name: 'Nico' },
  { id: 'p2', name: 'Santi' },
]
const team = (id, name) => ({ team: { id, name }, league: { id: 'l1' } })
const format = { id: 'league_playin_playoff', groups: ['A', 'B'] }

let methods
let container
const Harness = ({ showStep }) => {
  methods = useForm({
    defaultValues: {
      selectedPlayers: ['p1', 'p2'],
      selectedTeams: [1, 2],
      teamsData: [team(1, 'Racing'), team(2, 'Boca')],
      teamAssignments: [],
    },
  })
  return (
    <FormProvider {...methods}>
      {showStep && <StepAssignments format={format} players={players} />}
    </FormProvider>
  )
}
const render = (showStep) =>
  act(() => {
    ReactDOM.render(<Harness showStep={showStep} />, container)
  })
const card = (name) =>
  [...container.querySelectorAll('img')].find((img) => img.alt === name)
    ?.parentElement?.parentElement
const choose = (select, value) =>
  act(() => {
    select.value = value
    Simulate.change(select)
  })

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
})
afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
})

test('volver atrás y cambiar equipos conserva lo que sigue y los selectores funcionan', () => {
  render(true)
  const [racingPlayer, racingGroup] = card('Racing').querySelectorAll('select')
  const [bocaPlayer, bocaGroup] = card('Boca').querySelectorAll('select')
  choose(racingPlayer, 'p1')
  choose(racingGroup, 'A')
  choose(bocaPlayer, 'p2')
  choose(bocaGroup, 'B')

  // "Anterior": se sale del paso, se saca Racing y se agrega River.
  render(false)
  act(() => {
    methods.setValue('selectedTeams', [2, 3])
    methods.setValue('teamsData', [team(2, 'Boca'), team(3, 'River')])
  })
  render(true)

  expect(card('Racing')).toBeUndefined()
  const [bocaPlayerAgain, bocaGroupAgain] =
    card('Boca').querySelectorAll('select')
  expect(bocaPlayerAgain.value).toBe('p2')
  expect(bocaGroupAgain.value).toBe('B')

  const [riverPlayer, riverGroup] = card('River').querySelectorAll('select')
  expect(riverPlayer.value).toBe('')
  choose(riverPlayer, 'p1')
  choose(riverGroup, 'A')
  expect(riverPlayer.value).toBe('p1')
  expect(riverGroup.value).toBe('A')

  expect(methods.getValues('teamAssignments')).toEqual([
    {
      teamId: 2,
      teamName: 'Boca',
      playerId: { id: 'p2', name: 'Santi' },
      group: 'B',
    },
    {
      teamId: 3,
      teamName: 'River',
      playerId: { id: 'p1', name: 'Nico' },
      group: 'A',
    },
  ])
})
