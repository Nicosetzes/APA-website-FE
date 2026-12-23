import styled from 'styled-components'

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  max-width: 1200px;
  min-height: 100vh;
  padding: 2rem 1rem;
  width: 100%;
`

export const Header = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  margin-bottom: 2rem;
  gap: 1rem;
`

export const Title = styled.h1`
  color: var(--blue-900);
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0;
  text-align: center;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`

export const Subtitle = styled.p`
  color: rgba(0, 0, 0, 0.6);
  font-size: 1.1rem;
  margin: 0;
  text-align: center;
`

export const UploadButtonLink = styled.button`
  background: var(--blue-900);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  padding: 0.75rem 1.5rem;
  transition: opacity 0.3s;

  &:hover {
    opacity: 0.9;
  }
`

export const EditsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
  place-items: center;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

export const EditCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  width: 100%;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
`

export const EditImage = styled.img`
  width: 100%;
  height: 400px;
  object-fit: cover;
  display: block;
  cursor: pointer;
  transition: opacity 0.3s;

  &:hover {
    opacity: 0.9;
  }
`

export const EditInfo = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`

export const EditInfoHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
`

export const UserName = styled.div`
  color: var(--blue-900);
  font-size: 1rem;
  font-weight: 700;
`

export const Caption = styled.div`
  color: rgba(0, 0, 0, 0.8);
  font-size: 0.9rem;
  line-height: 1.4;
`

export const EditDate = styled.div`
  color: rgba(0, 0, 0, 0.5);
  font-size: 0.85rem;
  margin-top: 0.25rem;
`

export const Message = styled.div`
  background: ${(props) => (props.$error ? '#fee' : '#efe')};
  border: 1px solid ${(props) => (props.$error ? '#c00' : '#0c0')};
  border-radius: 8px;
  color: ${(props) => (props.$error ? '#c00' : '#0c0')};
  font-weight: 600;
  margin-bottom: 1rem;
  padding: 1rem;
  text-align: center;
`

export const SpinnerContainer = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 400px;
  padding: 2rem;
`

export const PaginationContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  padding: 1rem 0;
`

export const PaginationInfo = styled.div`
  color: rgba(0, 0, 0, 0.6);
  font-size: 0.95rem;
  text-align: center;
`

export const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`

export const ModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
`

export const ModalContent = styled.div`
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  z-index: 1;
`

export const ModalImage = styled.img`
  max-width: 100%;
  max-height: 90vh;
  width: auto;
  height: auto;
  display: block;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
`

export const CloseButton = styled.button`
  position: absolute;
  top: -40px;
  right: 0;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  color: #333;
  cursor: pointer;
  font-size: 1.5rem;
  font-weight: 700;
  height: 36px;
  width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: background 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);

  &:hover {
    background: white;
  }

  @media (max-width: 768px) {
    top: 0;
    right: 0;
  }
`

export const Toolbar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  justify-content: space-between;
  margin-bottom: 1rem;
`

export const ToolbarGroup = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

export const ToolbarLabel = styled.span`
  color: rgba(0, 0, 0, 0.6);
  font-size: 0.9rem;
  font-weight: 600;
`

export const FilterBar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
`

export const FilterChip = styled.button`
  background: ${(props) => (props.$active ? 'var(--blue-900)' : 'white')};
  border: 1px solid var(--blue-900);
  border-radius: 999px;
  color: ${(props) => (props.$active ? 'white' : 'var(--blue-900)')};
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.35rem 0.85rem;
  transition: background 0.2s, color 0.2s;

  &:hover {
    opacity: 0.9;
  }
`

export const TagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
`

export const TagBadge = styled.span`
  background: rgba(0, 0, 0, 0.07);
  border-radius: 999px;
  color: var(--blue-900);
  font-size: ${(props) => (props.$small ? '0.7rem' : '0.8rem')};
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  padding: ${(props) => (props.$small ? '0.1rem 0.45rem' : '0.2rem 0.6rem')};
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const CardActions = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
`

export const SelectableMedia = styled.div`
  position: relative;
`

export const SelectBox = styled.div`
  background: rgba(255, 255, 255, 0.9);
  border-radius: 6px;
  left: 0.5rem;
  line-height: 0;
  position: absolute;
  top: 0.5rem;
  z-index: 1;
`

export const CompactGrid = styled.div`
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  margin-bottom: 2rem;
`

export const CompactCard = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: ${(props) =>
    props.$selected
      ? '0 0 0 3px var(--blue-900)'
      : '0 1px 4px rgba(0, 0, 0, 0.12)'};
  display: flex;
  flex-direction: column;
  overflow: hidden;
`

export const CompactImage = styled.img`
  aspect-ratio: 1 / 1;
  cursor: pointer;
  display: block;
  object-fit: cover;
  width: 100%;
`

export const CompactInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.4rem 0.5rem 0.5rem;
`

export const CompactMeta = styled.div`
  align-items: center;
  display: flex;
  gap: 0.25rem;
  justify-content: space-between;
`

export const CompactText = styled.div`
  color: rgba(0, 0, 0, 0.6);
  font-size: 0.75rem;
  line-height: 1.3;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const SelectionBar = styled.div`
  align-items: center;
  background: var(--blue-900);
  border-radius: 12px;
  bottom: 1rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  color: white;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  justify-content: space-between;
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  position: sticky;
  z-index: 10;
`

export const SelectionCount = styled.span`
  font-weight: 700;
`

export const SelectionActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

export const BarButton = styled.button`
  background: ${(props) => (props.$danger ? 'var(--red-700)' : 'white')};
  border: none;
  border-radius: 6px;
  color: ${(props) => (props.$danger ? 'white' : 'var(--blue-900)')};
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.45rem 0.9rem;

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`

export const SecondaryButton = styled.button`
  background: white;
  border: 1px solid var(--blue-900);
  border-radius: 8px;
  color: var(--blue-900);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.45rem 0.9rem;

  &:hover {
    opacity: 0.9;
  }
`

export const SegmentedControl = styled.div`
  border: 1px solid var(--blue-900);
  border-radius: 8px;
  display: inline-flex;
  overflow: hidden;
`

export const SegmentButton = styled.button`
  background: ${(props) => (props.$active ? 'var(--blue-900)' : 'white')};
  border: none;
  color: ${(props) => (props.$active ? 'white' : 'var(--blue-900)')};
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.4rem 0.75rem;
`

export const DialogTagRow = styled.div`
  align-items: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  display: flex;
  justify-content: space-between;
  padding: 0.35rem 0;
`

export const DialogTagName = styled.span`
  color: var(--blue-900);
  font-weight: 600;
`

export const DialogTagCount = styled.span`
  color: rgba(0, 0, 0, 0.5);
  font-size: 0.85rem;
  margin-left: 0.5rem;
`

export const DialogForm = styled.form`
  align-items: flex-start;
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
`

export const EmptyTags = styled.p`
  color: rgba(0, 0, 0, 0.6);
  margin: 0.5rem 0;
`

export const DialogConfirmText = styled.span`
  color: rgba(0, 0, 0, 0.8);
  font-size: 0.9rem;
  margin-right: 0.5rem;
`
