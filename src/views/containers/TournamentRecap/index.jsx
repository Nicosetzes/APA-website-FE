import Markdown from 'markdown-to-jsx'
import { PageLoader } from 'views/components'
import { motion } from 'framer-motion'
import { useOutletContext } from 'react-router-dom'
import {
  RecapEmpty,
  RecapHeadline,
  RecapPage,
  RecapSection,
  RecapStatus,
  RecapText,
  RecapTitle,
} from './styled'

const TournamentRecap = () => {
  const { tournamentRecap, recapError, recapLoading } = useOutletContext()

  if (recapLoading) return <PageLoader />

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <RecapPage>
        {tournamentRecap ? (
          <RecapSection aria-label="Crónica del torneo">
            <RecapTitle>Crónica del torneo</RecapTitle>
            {tournamentRecap.headline && (
              <RecapHeadline>{tournamentRecap.headline}</RecapHeadline>
            )}
            <RecapText>
              <Markdown
                options={{ disableParsingRawHTML: true, forceBlock: true }}
              >
                {tournamentRecap.recap}
              </Markdown>
            </RecapText>
          </RecapSection>
        ) : recapError ? (
          <RecapEmpty>
            <RecapStatus as="span">{recapError}</RecapStatus>
          </RecapEmpty>
        ) : (
          <RecapEmpty>Este torneo todavía no tiene crónica.</RecapEmpty>
        )}
      </RecapPage>
    </motion.div>
  )
}

export default TournamentRecap
