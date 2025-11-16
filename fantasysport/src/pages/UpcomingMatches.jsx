import { useLoaderData, useNavigate } from 'react-router-dom'
import MatchCard from '../components/MatchCard.jsx'
import styles from './UpcomingMatches.module.css'

function UpcomingMatches() {
  const { matches, error } = useLoaderData()
  const navigate = useNavigate()

  const handleSelectMatch = (match) => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('fantasy-last-matchId', String(match.id))
      }
    } catch {}
    navigate(`/matches/${match.id}/players`)
  }

  if (error) {
    return (
      <div className={styles.state}>
        <p>{error}</p>
        <button type="button" className={styles.retry} onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  if (!matches || !matches.length) {
    return (
      <div className={styles.state}>
        <p>No upcoming matches right now. Check back soon!</p>
      </div>
    )
  }

  return (
    <section className={styles.wrapper}>
      <header className={styles.hero}>
        <h1>Upcoming Matches</h1>
        <p>Select a fixture and craft your winning lineup.</p>
      </header>
      <div className={styles.grid}>
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} onSelect={handleSelectMatch} />
        ))}
      </div>
    </section>
  )
}

export default UpcomingMatches

