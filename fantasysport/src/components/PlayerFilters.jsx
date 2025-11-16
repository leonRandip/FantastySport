import styles from "./PlayerFilters.module.css";

const roleOptions = [
  { label: "All", value: "ALL" },
  { label: "WK", value: "Wicket-Keeper" },
  { label: "BAT", value: "Batsman" },
  { label: "AR", value: "All-Rounder" },
  { label: "BOWL", value: "Bowler" },
];

function PlayerFilters({
  selectedRole,
  onRoleChange,
  teams,
  selectedTeam,
  onTeamChange,
  maxCredit,
  onMaxCreditChange,
  search,
  onSearchChange,
}) {
  const teamA = teams?.[0];
  const teamB = teams?.[1];

  return (
    <div className={styles.filters}>
      <div className={styles.toolbar}>
        <div className={styles.left}>
          <label className={styles.field}>
            <span className={styles.label}>Search</span>
            <input
              type="text"
              placeholder="Player name"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className={styles.search}
            />
          </label>
        </div>
        <div className={styles.right}>
          <div
            className={styles.toggleGroup}
            role="tablist"
            aria-label="Team filter"
          >
            <button
              type="button"
              className={`${styles.toggleBtn} ${
                selectedTeam === "ALL" ? styles.toggleActive : ""
              }`}
              onClick={() => onTeamChange("ALL")}
            >
              ALL
            </button>
            {teamA && (
              <button
                type="button"
                className={`${styles.toggleBtn} ${
                  selectedTeam === teamA.value ? styles.toggleActive : ""
                }`}
                onClick={() => onTeamChange(teamA.value)}
              >
                {teamA.value}
              </button>
            )}
            {teamB && (
              <button
                type="button"
                className={`${styles.toggleBtn} ${
                  selectedTeam === teamB.value ? styles.toggleActive : ""
                }`}
                onClick={() => onTeamChange(teamB.value)}
              >
                {teamB.value}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.roles}>
        {roleOptions.map((role) => (
          <button
            type="button"
            key={role.value}
            className={`${styles.roleButton} ${
              selectedRole === role.value ? styles.active : ""
            }`}
            onClick={() => onRoleChange(role.value)}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div className={styles.toolbox}>
        <label className={styles.field}>
          <span className={styles.label}>Max Credits</span>
          <div className={styles.rangeWrapper}>
            <input
              type="range"
              min="6"
              max="12"
              step="0.5"
              value={maxCredit}
              onChange={(event) =>
                onMaxCreditChange(Number(event.target.value))
              }
            />
            <span className={styles.rangeValue}>{maxCredit}</span>
          </div>
        </label>
      </div>
    </div>
  );
}

export default PlayerFilters;
