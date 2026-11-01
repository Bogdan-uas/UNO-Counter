import toast, { Toaster } from "react-hot-toast";
import Header from "../Header/Header";
import PlayerCard from "../PlayerCard/PlayerCard";
import usePersistentState from "../../hooks/usePersistentState";
import css from "./App.module.css";

const createPlayer = (name) => ({
  id: Date.now(),
  name,
  isNameEditing: false,
  nameDraft: "",
  points: 0,
  prevPoints: 0,
  amount: "",
  mode: "addition",
  isModeMenuOpen: false,
  note: "",
  isNoteOpen: false,
  isNoteEditing: false,
});

function App() {
  const [query, setQuery] = usePersistentState("query", "");
  const [players, setPlayers] = usePersistentState("players", []);

  const [isFullRestartModalOpen, setIsFullRestartModalOpen] = usePersistentState("isFullRestartModalOpen", false);
  const [isResetPointsModalOpen, setIsResetPointsModalOpen] = usePersistentState("isResetPointsModalOpen", false);
  const [playerToDeleteId, setPlayerToDeleteId] = usePersistentState("playerToDeleteId", null);

  const playerToDelete = players.find((p) => p.id === playerToDeleteId);

  const sortedPlayers = [...players].sort((a, b) => b.points - a.points);

  const getPlacement = (points) =>
    sortedPlayers.findIndex((p) => p.points === points) + 1;

  const updatePlayer = (id, patch) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = query.trim();
    if (!name) return;

    setPlayers((prev) => [...prev, createPlayer(name)]);
    setQuery("");
  };

  const handleApply = (player) => {
    if (player.amount === "") return;

    const value = Number(player.amount);
    let newPoints =
      player.mode === "subtraction"
        ? player.points - value
        : player.points + value;

    if (newPoints < 0) {
      toast.error("Points of a player cannot go beyond 0");
      newPoints = 0;
    }

    updatePlayer(player.id, {
      prevPoints: player.points,
      points: newPoints,
      amount: "",
    });
  };

  const resetPoints = () => {
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, prevPoints: p.points, points: 0 }))
    );
    setIsResetPointsModalOpen(false);
  };

  const deletePlayer = () => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerToDeleteId));
    setPlayerToDeleteId(null);
  };

  const deleteAll = () => {
    setPlayers([]);
    setIsFullRestartModalOpen(false);
  };

  return (
    <div className={css.container}>
      <Header
        setIsFullRestartModalOpen={() => setIsFullRestartModalOpen(true)}
        setIsResetPointsModalOpen={() => setIsResetPointsModalOpen(true)}
        isDeleteLocked={players.length === 0}
        isResetLocked={players.every((p) => p.points === 0)}
      />

      <form className={css.form} onSubmit={handleSubmit}>
        <input
          className={css.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter player name"
          aria-label="Player name"
        />
        <button className={css.button} type="submit" disabled={!query.trim()}>
          Add
        </button>
      </form>

      <Toaster containerStyle={{ top: 82 }} />

      {sortedPlayers.length > 0 && (
        <ul className={css.player_list}>
          {sortedPlayers.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              placement={getPlacement(player.points)}
              onChange={(patch) => updatePlayer(player.id, patch)}
              onApply={() => handleApply(player)}
              onDelete={() => setPlayerToDeleteId(player.id)}
            />
          ))}
        </ul>
      )}

      {isFullRestartModalOpen && (
        <div className={css.restart_modal}>
          <p className={css.restart_text}>Delete all players?</p>
          <div className={css.restart_buttons}>
            <button className={css.cancel_button} onClick={() => setIsFullRestartModalOpen(false)}>
              Cancel
            </button>
            <button className={css.confirm_button} onClick={deleteAll}>Delete</button>
          </div>
        </div>
      )}

      {playerToDelete && (
        <div className={css.restart_modal}>
          <p className={css.restart_text}>Delete {playerToDelete.name}?</p>
          <div className={css.restart_buttons}>
            <button className={css.cancel_button} onClick={() => setPlayerToDeleteId(null)}>
              Cancel
            </button>
            <button className={css.confirm_button} onClick={deletePlayer}>Delete</button>
          </div>
        </div>
      )}

      {isResetPointsModalOpen && (
        <div className={css.restart_modal}>
          <p className={css.restart_text}>Reset all points?</p>
          <div className={css.restart_buttons}>
            <button className={css.cancel_button} onClick={() => setIsResetPointsModalOpen(false)}>
              Cancel
            </button>
            <button className={css.confirm_button} onClick={resetPoints}>Confirm</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
