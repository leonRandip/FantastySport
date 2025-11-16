import styles from './MatchCard.module.css'

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function MatchCard({ match, onSelect }) {
  return (
    <button className={styles.card} type="button" onClick={() => onSelect(match)}>
      <div className={styles.meta}>
        <span className={styles.event}>{match.event_name}</span>
        <span className={styles.type}>{match.match_type}</span>
      </div>
      <div className={styles.teams}>
        <div className={styles.team}>
          <img src={match.t1_image} alt={match.t1_name} loading="lazy" />
          <div>
            <p className={styles.teamName}>{match.t1_name}</p>
            <span className={styles.teamShort}>{match.t1_short_name}</span>
          </div>
        </div>
        <span className={styles.vs}>vs</span>
        <div className={styles.team}>
          <img src={match.t2_image} alt={match.t2_name} loading="lazy" />
          <div>
            <p className={styles.teamName}>{match.t2_name}</p>
            <span className={styles.teamShort}>{match.t2_short_name}</span>
          </div>
        </div>
      </div>
      <div className={styles.footer}>
        <span className={styles.dateLabel}>Starts</span>
        <span className={styles.date}>{formatDate(match.match_date)}</span>
      </div>
    </button>
  )
}

export default MatchCard

