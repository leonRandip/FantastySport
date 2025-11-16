import { MAX_CREDITS, ROLE_LIMITS, TEAM_SIZE } from '../utils/teamRules.js'
import styles from './SelectionSummary.module.css'

function SelectionSummary({ players, summary }) {
  const creditsLeft = (MAX_CREDITS - summary.totalCredits).toFixed(1)

  return (
    <section className={styles.summary}>
      <div>
        <h2 className={styles.heading}>Selected Players</h2>
        <p className={styles.caption}>
          {players.length} / {TEAM_SIZE} selected · Credits left {creditsLeft}
        </p>
      </div>

      <div className={styles.grid}>
        {Object.entries(ROLE_LIMITS).map(([role, limit]) => (
          <article key={role} className={styles.pill}>
            <span className={styles.roleKey}>{limit.key}</span>
            <span className={styles.roleCount}>
              {summary.roleCounts[role]} <span className={styles.roleRange}>({limit.min}-{limit.max})</span>
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}

export default SelectionSummary

