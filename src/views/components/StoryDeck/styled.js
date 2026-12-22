import styled from 'styled-components'
import { motion } from 'framer-motion'

export const Deck = styled.section`
  background: linear-gradient(160deg, #002d4a 0%, var(--blue-900) 55%, #0b6aa6);
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.3);
  color: #fff;
  display: flex;
  flex-direction: column;
  height: min(720px, calc(100vh - var(--navbar-height) - 6rem));
  min-height: 480px;
  overflow: hidden;
  position: relative;
  width: 100%;
`

export const Progress = styled.div`
  display: flex;
  gap: 4px;
  padding: 12px 12px 0;
`

export const ProgressSegment = styled.span`
  background-color: ${({ $state }) =>
    $state === 'todo' ? 'rgba(255, 255, 255, 0.3)' : '#fff'};
  border-radius: 2px;
  flex: 1;
  height: 4px;
  opacity: ${({ $state }) => ($state === 'done' ? 0.75 : 1)};
  transition: background-color 0.2s ease;
`

export const Stage = styled.div`
  cursor: pointer;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
`

export const Slide = styled(motion.section)`
  cursor: auto;
  height: 100%;
  overflow-y: auto;
  padding: 1.25rem 1.25rem 0.5rem;
  scrollbar-color: rgba(245, 216, 127, 0.45) transparent;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.06);
    border-radius: 3px;
    margin: 0.5rem 0;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(245, 216, 127, 0.4);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: rgba(245, 216, 127, 0.7);
  }
`

export const Controls = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0.75rem 0.75rem;

  .counter {
    font-size: 0.9rem;
    opacity: 0.8;
  }
`

export const NavButton = styled.button`
  align-items: center;
  background-color: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  height: 44px;
  justify-content: center;
  width: 44px;

  &:hover:not(:disabled) {
    background-color: rgba(255, 255, 255, 0.3);
  }

  &:disabled {
    cursor: default;
    opacity: 0.35;
  }
`
