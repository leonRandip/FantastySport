import styles from "./PlayerCard.module.css";

function PlayerCard({ player, selected, disabled, onToggle, onOpen }) {
  const handleOpen = () => {
    if (onOpen) onOpen(player);
  };

  return (
    <article
      className={`${styles.card} ${selected ? styles.selected : ""} ${
        disabled ? styles.disabled : ""
      }`}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
    >
      <div className={styles.media}>
        <img
          src={player.team_logo}
          alt={player.team_short_name}
          loading="lazy"
        />
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{player.name}</h3>
        <p className={styles.meta}>
          <span>{player.role}</span>
          <span>•</span>
          <span>{player.team_short_name}</span>
        </p>
      </div>
      <div className={styles.footer}>
        <span className={styles.credits}>
          {Number(player.event_player_credit).toFixed(1)} Cr
        </span>
        <button
          type="button"
          className={styles.cta}
          onClick={handleOpen}
          disabled={disabled}
        >
          View
        </button>
      </div>
    </article>
  );
}

export default PlayerCard;
