import {
  detectShortcut,
  getPeriodOptions,
  getShortcutRange,
  getTodayArgentina,
} from 'utils/ratingHistory'
import {
  PeriodShortcutsWrapper,
  ShortcutButton,
  ShortcutRow,
  YearSelect,
} from './styled'

const ALL_HISTORY = 'todo'

const PeriodShortcuts = ({ dateFrom, dateTo, onChange, today: todayProp }) => {
  const today = todayProp || getTodayArgentina()
  const { shortcuts, years } = getPeriodOptions(today)
  const activeSlug =
    !dateFrom && !dateTo ? ALL_HISTORY : detectShortcut(dateFrom, dateTo, today)
  const activeYear = years.some((year) => year.slug === activeSlug)
    ? activeSlug
    : ''

  const select = (slug) => {
    if (slug === ALL_HISTORY) {
      onChange({ dateFrom: '', dateTo: '' })
      return
    }
    const range = getShortcutRange(slug, today)
    if (range) onChange(range)
  }

  return (
    <PeriodShortcutsWrapper>
      <ShortcutRow role="group" aria-label="Períodos frecuentes">
        {shortcuts.map((option) => (
          <ShortcutButton
            key={option.slug}
            type="button"
            $active={activeSlug === option.slug}
            aria-pressed={activeSlug === option.slug}
            onClick={() => select(option.slug)}
          >
            {option.label}
          </ShortcutButton>
        ))}
      </ShortcutRow>
      <YearSelect
        aria-label="Año"
        value={activeYear}
        $active={Boolean(activeYear)}
        onChange={(event) => {
          if (event.target.value) select(event.target.value)
        }}
      >
        <option value="">Elegir año</option>
        {years.map((year) => (
          <option key={year.slug} value={year.slug}>
            {year.label}
          </option>
        ))}
      </YearSelect>
    </PeriodShortcutsWrapper>
  )
}

export default PeriodShortcuts
