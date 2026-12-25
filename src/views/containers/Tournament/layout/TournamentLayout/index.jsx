import { PageLoader } from 'views/components'
import TournamentTabs from '../../components/TournamentTabs'
import { canMutateTournament } from 'utils/tournamentPermissions'
import { toast } from 'utils/notifications'
import { useAuth } from 'context/AuthContext'
import { Outlet, useParams } from 'react-router-dom'
import { apiClient, getApiErrorMessage } from 'api/axiosConfig'
import { useCallback, useEffect, useRef, useState } from 'react'

const TournamentLayout = () => {
  const { tournament } = useParams()
  const { isAuthenticated, user, validation } = useAuth()
  const [tournamentData, setTournamentData] = useState(null)
  const [tournamentError, setTournamentError] = useState(null)
  const [loading, setLoading] = useState(true)
  const controllerRef = useRef(null)

  const fetchTournament = useCallback(
    async ({ silent = false } = {}) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller

      if (!silent) setLoading(true)
      try {
        const { data } = await apiClient.get(`/tournaments/${tournament}`, {
          signal: controller.signal,
        })
        if (controller.signal.aborted) return
        setTournamentData(data)
        setTournamentError(null)
      } catch (error) {
        if (controller.signal.aborted) return
        if (silent) {
          toast.apiError(error, 'No se pudo actualizar el torneo')
        } else {
          setTournamentError(
            getApiErrorMessage(error, 'No se pudo cargar el torneo'),
          )
        }
      } finally {
        if (!silent && controllerRef.current === controller) setLoading(false)
      }
    },
    [tournament],
  )

  useEffect(() => {
    fetchTournament()
    return () => controllerRef.current?.abort()
  }, [fetchTournament])

  const isOngoing = tournamentData?.ongoing
  const hasTournamentData = Boolean(tournamentData)
  const [recap, setRecap] = useState({
    data: null,
    error: null,
    loading: false,
  })
  useEffect(() => {
    if (!hasTournamentData || isOngoing) {
      setRecap({ data: null, error: null, loading: false })
      return undefined
    }
    let cancelled = false
    setRecap({ data: null, error: null, loading: true })
    apiClient
      .get(`/tournaments/${tournament}/recap`)
      .then(({ data }) => {
        if (cancelled) return
        setRecap({ data: data?.data || null, error: null, loading: false })
      })
      .catch((error) => {
        if (cancelled) return
        const missing = error?.response?.status === 404
        if (!missing) console.error(error)
        setRecap({
          data: null,
          error: missing ? null : 'No se pudo cargar la crónica del torneo',
          loading: false,
        })
      })
    return () => {
      cancelled = true
    }
  }, [tournament, hasTournamentData, isOngoing])

  const refreshTournament = useCallback(
    () => fetchTournament({ silent: true }),
    [fetchTournament],
  )

  if (loading) return <PageLoader />
  if (tournamentError) {
    return (
      <div style={{ margin: '2rem auto', textAlign: 'center' }}>
        {tournamentError}
      </div>
    )
  }

  const canMutate =
    isAuthenticated &&
    validation !== 'cache' &&
    canMutateTournament(tournamentData, user)

  return (
    <div style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
      {tournamentData && (
        <TournamentTabs
          cloudinary_id={tournamentData.cloudinary_id}
          format={tournamentData.format}
          hasRecap={Boolean(recap.data)}
          legacy={tournamentData.legacy}
          name={tournamentData.name}
          tournamentId={tournament}
        />
      )}
      {tournamentData ? (
        <Outlet
          context={{
            tournamentData,
            canMutate,
            refreshTournament,
            tournamentRecap: recap.data,
            recapError: recap.error,
            recapLoading: recap.loading,
          }}
        />
      ) : (
        <div style={{ margin: '2rem auto' }}>No se encontró el torneo</div>
      )}
    </div>
  )
}

export default TournamentLayout
