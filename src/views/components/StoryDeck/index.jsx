import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import confetti from 'canvas-confetti'
import { AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Controls,
  Deck,
  NavButton,
  Progress,
  ProgressSegment,
  Slide,
  Stage,
} from './styled'
import { useCallback, useEffect, useState } from 'react'

const SLIDE_ENTER = { duration: 0.25, ease: 'easeOut' }
const SLIDE_EXIT = { duration: 0.15, ease: 'easeIn' }

const FADE_VARIANTS = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
}

// La diapositiva entra desde el lado hacia el que se avanza.
const SLIDE_VARIANTS = {
  enter: (direction) => ({ opacity: 0, x: direction * 48 }),
  center: { opacity: 1, x: 0, transition: SLIDE_ENTER },
  exit: (direction) => ({
    opacity: 0,
    x: direction * -48,
    transition: SLIDE_EXIT,
  }),
}

// Un toque sobre estos elementos no cambia de diapositiva.
const INTERACTIVE_TARGETS = 'a, button, input, select, textarea, summary'

const isTypingTarget = (target) =>
  Boolean(target?.closest?.('input, textarea, select, [contenteditable]'))

export const fireConfetti = () =>
  confetti({
    particleCount: 160,
    spread: 80,
    origin: { y: 0.6 },
    disableForReducedMotion: true,
  })

/**
 * Historia por diapositivas, sin avance automático. Se mueve con los botones,
 * tocando la mitad izquierda o derecha, o con las flechas del teclado.
 * `slides`: `[{ key, title, content, confetti? }]`.
 */
const StoryDeck = ({ slides, label }) => {
  const reducedMotion = Boolean(useReducedMotion())
  const [position, setPosition] = useState({ index: 0, direction: 1 })
  const total = slides.length
  const index = Math.min(position.index, Math.max(total - 1, 0))
  const slide = slides[index]

  const go = useCallback(
    (step) =>
      setPosition((previous) => {
        const next = previous.index + step
        if (next < 0 || next >= total) return previous
        return { index: next, direction: step }
      }),
    [total],
  )

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey) return
      if (event.metaKey || isTypingTarget(event.target)) return
      if (event.key === 'ArrowRight') go(1)
      else if (event.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [go])

  useEffect(() => {
    if (slide?.confetti) fireConfetti()
  }, [slide?.key])

  const handleTap = (event) => {
    if (event.target.closest?.(INTERACTIVE_TARGETS)) return
    if (window.getSelection?.()?.toString()) return
    const rect = event.currentTarget.getBoundingClientRect()
    go(event.clientX - rect.left < rect.width / 2 ? -1 : 1)
  }

  if (!slide) return null

  return (
    <Deck aria-roledescription="historia" aria-label={label}>
      <Progress aria-hidden="true">
        {slides.map((item, itemIndex) => {
          const state =
            itemIndex < index
              ? 'done'
              : itemIndex === index
              ? 'current'
              : 'todo'
          return (
            <ProgressSegment key={item.key} data-state={state} $state={state} />
          )
        })}
      </Progress>
      <Stage onClick={handleTap} data-testid="story-stage">
        <AnimatePresence
          exitBeforeEnter
          initial={false}
          custom={position.direction}
        >
          <Slide
            key={slide.key}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${index + 1} de ${total}: ${slide.title}`}
            data-slide={slide.key}
            custom={position.direction}
            variants={reducedMotion ? FADE_VARIANTS : SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {slide.content}
          </Slide>
        </AnimatePresence>
      </Stage>
      <Controls>
        <NavButton
          type="button"
          aria-label="Anterior"
          disabled={index === 0}
          onClick={() => go(-1)}
        >
          <ChevronLeftIcon />
        </NavButton>
        <span className="counter" aria-live="polite">
          {index + 1} / {total}
        </span>
        <NavButton
          type="button"
          aria-label="Siguiente"
          disabled={index === total - 1}
          onClick={() => go(1)}
        >
          <ChevronRightIcon />
        </NavButton>
      </Controls>
    </Deck>
  )
}

export default StoryDeck
