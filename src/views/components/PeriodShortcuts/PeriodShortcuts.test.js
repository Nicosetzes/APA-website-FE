/* eslint-env jest */
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import PeriodShortcuts from '.'

let container
beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
})
afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
})

const render = (props) =>
  act(() => {
    ReactDOM.render(
      <PeriodShortcuts today="2025-06-15" onChange={() => {}} {...props} />,
      container,
    )
  })
const button = (label) =>
  [...container.querySelectorAll('button')].find(
    (item) => item.textContent === label,
  )

test('sin fechas marca "Todo el historial"', () => {
  render({ dateFrom: '', dateTo: '' })
  expect(button('Todo el historial').getAttribute('aria-pressed')).toBe('true')
})

test('detecta el atajo activo a partir del rango', () => {
  render({ dateFrom: '2025-03-15', dateTo: '2025-06-15' })
  expect(button('Últimos 3 meses').getAttribute('aria-pressed')).toBe('true')
  render({ dateFrom: '2023-01-01', dateTo: '2023-12-31' })
  expect(container.querySelector('select').value).toBe('2023')
})

test('elegir un atajo o un año informa el rango', () => {
  const onChange = jest.fn()
  render({ dateFrom: '', dateTo: '', onChange })
  act(() => {
    button('Último mes').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    )
  })
  expect(onChange).toHaveBeenLastCalledWith({
    dateFrom: '2025-05-15',
    dateTo: '2025-06-15',
  })
  const select = container.querySelector('select')
  act(() => {
    select.value = '2022'
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(onChange).toHaveBeenLastCalledWith({
    dateFrom: '2022-01-01',
    dateTo: '2022-12-31',
  })
  act(() => {
    button('Todo el historial').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    )
  })
  expect(onChange).toHaveBeenLastCalledWith({ dateFrom: '', dateTo: '' })
})
