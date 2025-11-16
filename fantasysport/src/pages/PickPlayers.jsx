import { useMemo, useRef, useState } from "react";
import {
  useLoaderData,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import PlayerCard from "../components/PlayerCard.jsx";
import PlayerFilters from "../components/PlayerFilters.jsx";
import { useTeamContext } from "../context/TeamContext.jsx";
import { useDraftInitialization } from "../hooks/useDraftInitialization.js";
import {
  MAX_CREDITS,
  summarizePlayers,
  TEAM_SIZE,
  validateTeam,
} from "../utils/teamRules.js";
import styles from "./PickPlayers.module.css";

function PickPlayers() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { match, players: allPlayers, error: loaderError } = useLoaderData();
  const { draft, updateDraft, startDraft } = useTeamContext();
  const { ensureDraftInitialized, isInitialized } = useDraftInitialization(
    matchId,
    match
  );
  const initRef = useRef(false);

  const [selectionError, setSelectionError] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [maxCredit, setMaxCredit] = useState(12);
  const [search, setSearch] = useState("");
  const [detailPlayer, setDetailPlayer] = useState(null);
  const listRef = useRef(null);

  // Initialize draft on first render using ref callback pattern (no useEffect)
  const initializeDraftIfNeeded = () => {
    if (match && !isInitialized && !initRef.current) {
      const teamId = searchParams.get("teamId");
      ensureDraftInitialized(teamId);
      initRef.current = true;
    }
  };

  // Auto-initialize on page load using ref callback (runs after render, no useEffect)
  const wrapperRef = (node) => {
    if (node && !initRef.current) {
      // Use requestAnimationFrame to defer initialization until after render
      requestAnimationFrame(() => {
        initializeDraftIfNeeded();
      });
    }
  };

  const selectedPlayers = useMemo(() => {
    if (!matchId || !draft.matchId) return [];
    if (
      String(draft.matchId) === String(matchId) ||
      draft.matchId === Number(matchId)
    ) {
      return draft.players || [];
    }
    return [];
  }, [draft.matchId, draft.players, matchId]);

  const summary = useMemo(
    () => summarizePlayers(selectedPlayers),
    [selectedPlayers]
  );

  const playersForList = useMemo(() => {
    if (!allPlayers || !Array.isArray(allPlayers)) return [];
    return allPlayers
      .filter((player) => {
        if (roleFilter !== "ALL" && player.role !== roleFilter) {
          return false;
        }
        if (teamFilter !== "ALL" && player.team_short_name !== teamFilter) {
          return false;
        }
        if (Number(player.event_player_credit) > maxCredit) {
          return false;
        }
        if (
          search &&
          !player.name.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) => Number(b.event_total_points) - Number(a.event_total_points)
      );
  }, [allPlayers, roleFilter, teamFilter, maxCredit, search]);

  const remainingCredits = MAX_CREDITS - summary.totalCredits;

  const handleTogglePlayer = (player) => {
    // Initialize draft if needed (lazy initialization on user interaction)
    initializeDraftIfNeeded();

    setSelectionError("");
    const isAlreadySelected = selectedPlayers.some(
      (item) => item.id === player.id
    );

    if (isAlreadySelected) {
      const updated = selectedPlayers.filter((item) => item.id !== player.id);
      updateDraft({ matchId: match.id, players: updated });
      return;
    }

    if (selectedPlayers.length >= TEAM_SIZE) {
      setSelectionError("You already have 11 players.");
      return;
    }

    if (remainingCredits - Number(player.event_player_credit) < 0) {
      setSelectionError("Adding this player exceeds credit limit.");
      return;
    }

    const sameTeamCount =
      selectedPlayers.filter((item) => item.team_id === player.team_id).length +
      1;
    if (sameTeamCount > 7) {
      setSelectionError("Max 7 players allowed from one team.");
      return;
    }

    const updated = [...selectedPlayers, player];
    updateDraft({ matchId: match.id, players: updated });
  };

  const handleFilterChange = (filterType, value) => {
    // Initialize draft if needed (lazy initialization on user interaction)
    initializeDraftIfNeeded();

    if (filterType === "role") {
      setRoleFilter(value);
    } else if (filterType === "team") {
      setTeamFilter(value);
    } else if (filterType === "credit") {
      setMaxCredit(value);
    } else if (filterType === "search") {
      setSearch(value);
    }
  };

  const openDetail = (player) => {
    setDetailPlayer(player);
  };

  const closeDetail = () => setDetailPlayer(null);

  const scrollToList = () => {
    if (listRef.current) {
      listRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const validation = useMemo(
    () => validateTeam(selectedPlayers),
    [selectedPlayers]
  );

  const handleContinue = () => {
    if (!validation.isValid) {
      setSelectionError(validation.errors[0]);
      return;
    }

    navigate(`/matches/${match.id}/captain`);
  };

  if (loaderError || !match) {
    return (
      <div className={styles.state}>
        <p>{loaderError || "Match not found"}</p>
        <button type="button" onClick={() => navigate("/")}>
          Back to matches
        </button>
      </div>
    );
  }

  if (!allPlayers || allPlayers.length === 0) {
    return (
      <div className={styles.state}>
        <p>No players available for this match.</p>
        <button type="button" onClick={() => navigate("/")}>
          Back to matches
        </button>
      </div>
    );
  }

  const teamOptions = [
    { value: match.t1_short_name, label: match.t1_name },
    { value: match.t2_short_name, label: match.t2_name },
  ];

  return (
    <section className={styles.wrapper} ref={wrapperRef}>
      <header className={styles.header}>
        <div>
          <p className={styles.event}>{match.event_name}</p>
          <h1>
            {match.t1_short_name} vs {match.t2_short_name}
          </h1>
          <p className={styles.caption}>Pick 11 players within 100 credits.</p>
        </div>
        <div className={styles.matchBadge}>
          <img src={match.t1_image} alt={match.t1_short_name} />
          <span>vs</span>
          <img src={match.t2_image} alt={match.t2_short_name} />
        </div>
      </header>

      <div className={styles.kpis}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Players</span>
          <div className={styles.kpiValue}>
            {selectedPlayers.length} / {TEAM_SIZE}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Team Cost</span>
          <div className={styles.kpiValue}>
            {summary.totalCredits.toFixed(1)} / {MAX_CREDITS} Cr
          </div>
        </div>
        <button
          type="button"
          className={`${styles.kpiCard} ${styles.kpiAction}`}
          onClick={() => {
            if (match) {
              startDraft({ matchId: match.id });
              // Ensure we are on the players page with a fresh draft
              navigate(`/matches/${match.id}/players`, { replace: false });
              // Also scroll to list for convenience
              scrollToList();
            }
          }}
        >
          <span className={styles.addIcon}>＋</span>
          <span className={styles.kpiLabel}>New Team</span>
        </button>
      </div>

      <PlayerFilters
        selectedRole={roleFilter}
        onRoleChange={(value) => handleFilterChange("role", value)}
        teams={teamOptions}
        selectedTeam={teamFilter}
        onTeamChange={(value) => handleFilterChange("team", value)}
        maxCredit={maxCredit}
        onMaxCreditChange={(value) => handleFilterChange("credit", value)}
        search={search}
        onSearchChange={(value) => handleFilterChange("search", value)}
      />

      {selectionError && <div className={styles.error}>{selectionError}</div>}

      <div ref={listRef} className={styles.playerList}>
        {playersForList.map((player) => {
          const selected = selectedPlayers.some(
            (item) => item.id === player.id
          );
          const creditAfterAdd =
            remainingCredits - Number(player.event_player_credit);
          const teamCount =
            selectedPlayers.filter((item) => item.team_id === player.team_id)
              .length + 1;
          const disabled =
            (!selected && selectedPlayers.length >= TEAM_SIZE) ||
            (!selected && creditAfterAdd < 0) ||
            (!selected && teamCount > 7);

          return (
            <PlayerCard
              key={player.id}
              player={player}
              selected={selected}
              disabled={disabled}
              onToggle={handleTogglePlayer}
              onOpen={openDetail}
            />
          );
        })}
      </div>

      <footer className={styles.footer}>
        {!validation.isValid && selectedPlayers.length === TEAM_SIZE && (
          <ul className={styles.validationList}>
            {validation.errors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className={styles.primary}
          onClick={handleContinue}
          disabled={!validation.isValid}
        >
          Choose Captain & Vice-Captain
        </button>
      </footer>

      {detailPlayer && (
        <aside className={styles.detailPanel}>
          <div className={styles.detailCard}>
            <header className={styles.detailHeader}>
              <button
                type="button"
                className={styles.backBtn}
                onClick={closeDetail}
              >
                Back to team
              </button>
            </header>
            <div className={styles.detailHero}>
              <img
                src={detailPlayer.team_logo}
                alt={detailPlayer.team_short_name}
              />
            </div>
            <div className={styles.detailBody}>
              <h2 className={styles.detailName}>{detailPlayer.name}</h2>
              <p className={styles.detailMeta}>
                {detailPlayer.role} • {detailPlayer.team_short_name}
              </p>
              <div className={styles.detailStats}>
                <div>
                  <strong>Matches</strong>
                  <div>— Lorem ipsum</div>
                </div>
                <div>
                  <strong>Goals</strong>
                  <div>— Lorem ipsum</div>
                </div>
                <div>
                  <strong>Runs</strong>
                  <div>— Lorem ipsum</div>
                </div>
              </div>
            </div>
            <div className={styles.detailFooter}>
              <button
                type="button"
                className={styles.detailAction}
                onClick={() => {
                  handleTogglePlayer(detailPlayer);
                  closeDetail();
                }}
              >
                {selectedPlayers.some((p) => p.id === detailPlayer.id)
                  ? "Remove"
                  : "Add"}
              </button>
            </div>
          </div>
        </aside>
      )}
    </section>
  );
}

export default PickPlayers;
