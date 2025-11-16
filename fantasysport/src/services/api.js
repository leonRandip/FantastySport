const MATCHES_URL = import.meta.env.VITE_MATCHES_URL;
const PLAYERS_URL = import.meta.env.VITE_PLAYERS_URL;

const cache = new Map();

async function request(url) {
  if (!url) {
    throw new Error(
      "API URL is not configured. Set VITE_MATCHES_URL and VITE_PLAYERS_URL in your environment variables."
    );
  }

  if (cache.has(url)) {
    return cache.get(url);
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  cache.set(url, data);
  return data;
}

export async function fetchMatches() {
  const data = await request(MATCHES_URL);
  const matches = Object.values(data.matches ?? {}).flat();
  return matches;
}

export async function fetchPlayers() {
  const data = await request(PLAYERS_URL);
  return data;
}

export function filterPlayersByTeams(players, teamIds) {
  return players.filter((player) => teamIds.includes(player.team_id));
}
