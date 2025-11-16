import { NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import styles from "./Layout.module.css";

const ICONS = {
  matches: "🗓️",
  teams: "👥",
  players: "🏏",
};

function getLastMatchId() {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem("fantasy-last-matchId");
    return v ? String(v) : null;
  } catch {
    return null;
  }
}

function buildLinks(matchId) {
  const activeMatchId = matchId ?? getLastMatchId();
  const base = "/";
  const teamsTo = activeMatchId ? `/matches/${activeMatchId}/teams` : base;
  const playersTo = activeMatchId ? `/matches/${activeMatchId}/players` : base;
  return [
    { to: base, label: "Matches", exact: true, icon: ICONS.matches },
    { to: teamsTo, label: "My Teams", icon: ICONS.teams },
    { to: playersTo, label: "Pick Players", icon: ICONS.players },
  ];
}

function Layout() {
  const location = useLocation();
  const params = useParams();
  const matchId = params.matchId;
  const links = buildLinks(matchId);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <nav className={styles.dock} aria-label="Primary">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.exact}
              className={({ isActive }) =>
                `${styles.dockItem} ${isActive ? styles.dockActive : ""}`
              }
              state={location.state}
              title={link.label}
            >
              <span className={styles.iconCircle}>{link.icon}</span>
              <span className={styles.tooltip}>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className={styles.content}>
        <header className={styles.topbar}>
          <span className={styles.brand}>Fantasy sport</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
