import styles from './TeamSummaryCard.module.css'

const formatTimestamp = (timestamp) =>
  new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  }).format(timestamp)

function TeamSummaryCard({ team, onView, onEdit, onDelete }) {
  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.name}>{team.name}</h3>
          <p className={styles.meta}>
            {team.players.length} players · {team.creditsUsed.toFixed(1)} credits used ·
            Updated {formatTimestamp(team.updatedAt)}
          </p>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={onView} className={styles.action}>
            View
          </button>
          <button type="button" onClick={onEdit} className={styles.action}>
            Edit
          </button>
          <button type="button" onClick={onDelete} className={styles.destructive}>
            Delete
          </button>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.lineup}>
          {team.players.slice(0, 11).map((player) => (
            <div key={player.id} className={styles.player}>
              <img src={player.team_logo} alt={player.team_short_name} loading="lazy" />
              <div className={styles.playerInfo}>
                <span className={styles.playerName}>{player.short_name || player.name}</span>
                <span className={styles.playerRole}>{player.role}</span>
              </div>
              {team.captainId === player.id && <span className={styles.badge}>C</span>}
              {team.viceCaptainId === player.id && (
                <span className={`${styles.badge} ${styles.vice}`}>VC</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TeamSummaryCard

