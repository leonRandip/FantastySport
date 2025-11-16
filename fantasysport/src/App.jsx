import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { TeamProvider } from "./context/TeamContext.jsx";
import Layout from "./components/Layout.jsx";
import UpcomingMatches from "./pages/UpcomingMatches.jsx";
import PickPlayers from "./pages/PickPlayers.jsx";
import PickCaptain from "./pages/PickCaptain.jsx";
import MyTeams from "./pages/MyTeams.jsx";
import {
  matchesLoader,
  playersLoader,
  teamsLoader,
  captainLoader,
} from "./routes/loaders.js";
import "./App.css";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <UpcomingMatches />,
        loader: matchesLoader,
      },
      {
        path: "/matches/:matchId/players",
        element: <PickPlayers />,
        loader: playersLoader,
      },
      {
        path: "/matches/:matchId/captain",
        element: <PickCaptain />,
        loader: captainLoader,
      },
      {
        path: "/matches/:matchId/teams",
        element: <MyTeams />,
        loader: teamsLoader,
      },
    ],
  },
]);

function App() {
  return (
    <TeamProvider>
      <RouterProvider router={router} />
    </TeamProvider>
  );
}

export default App;
