import { computed, reactive } from "vue";
import * as api from "./nocoApi.js";

const KEYS = {
  games: "BoardgameDB",
  plays: "BoardgamePlays",
  loans: "BoardgameLoans",
  session: "BoardgameSession",
};

const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or private mode */
  }
};

export const store = reactive({
  games: read(KEYS.games, []),
  plays: read(KEYS.plays, []),
  loans: read(KEYS.loans, []),
  session: read(KEYS.session, null),
  loadingGames: false,
  loadingPlays: false,
  loadingLoans: false,
});

export const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const loadGames = async () => {
  store.loadingGames = true;
  try {
    const { games } = await api.listGames();
    store.games = games;
    write(KEYS.games, games);
  } finally {
    store.loadingGames = false;
  }
};

export const loadPlays = async () => {
  store.loadingPlays = true;
  try {
    const plays = await api.listPlays();
    store.plays = sortPlays(plays);
    write(KEYS.plays, store.plays);
  } finally {
    store.loadingPlays = false;
  }
};

export const loadLoans = async () => {
  store.loadingLoans = true;
  try {
    const loans = await api.listLoans();
    store.loans = loans;
    write(KEYS.loans, loans);
  } finally {
    store.loadingLoans = false;
  }
};

export const loadAll = () =>
  Promise.allSettled([loadGames(), loadPlays(), loadLoans()]);

const sortPlays = (plays) =>
  [...plays].sort(
    (a, b) =>
      String(b.PlayedOn || "").localeCompare(String(a.PlayedOn || "")) ||
      Number(b.Id) - Number(a.Id),
  );

export const gameById = (id) => store.games.find((g) => Number(g.Id) === Number(id));

export const gameByBggId = (bggId) =>
  store.games.find((g) => String(g.BGG_ID) === String(bggId));

export const playsForGame = (gameId) =>
  sortPlays(store.plays.filter((p) => Number(p.GameID) === Number(gameId)));

export const activeLoans = computed(() =>
  store.loans.filter((loan) => !loan.ReturnedOn),
);

export const activeLoanForGame = (gameId) =>
  activeLoans.value.find((loan) => Number(loan.GameID) === Number(gameId));

export const recordPlay = async ({
  game,
  playedOn = today(),
  players = null,
  playerNames = "",
  winner = "",
  notes = "",
  session = "",
}) => {
  const fields = {
    GameID: Number(game.Id),
    GameName: game.Name || "",
    PlayedOn: playedOn,
    Players: players ? Number(players) : null,
    PlayerNames: playerNames || null,
    Winner: winner || null,
    Notes: notes || null,
    Session: session || null,
  };
  const created = await api.addPlay(fields);
  const played = (Number(game.Played) || 0) + 1;
  await api.updateGame(game.Id, { Played: played });
  game.Played = played;
  const play = { Id: created?.Id ?? created?.id, ...fields };
  store.plays = sortPlays([play, ...store.plays]);
  write(KEYS.games, store.games);
  write(KEYS.plays, store.plays);
  return play;
};

export const removePlay = async (play) => {
  await api.deletePlay(play.Id);
  store.plays = store.plays.filter((p) => p.Id !== play.Id);
  const game = gameById(play.GameID);
  if (game) {
    const played = Math.max(0, (Number(game.Played) || 0) - 1);
    try {
      await api.updateGame(game.Id, { Played: played });
      game.Played = played;
    } catch {
      /* keep play deleted locally even if counter sync fails */
    }
  }
  write(KEYS.games, store.games);
  write(KEYS.plays, store.plays);
};

export const createLoan = async ({
  game,
  borrower,
  borrowedOn = today(),
  dueOn = "",
  notes = "",
}) => {
  const fields = {
    GameID: Number(game.Id),
    GameName: game.Name || "",
    Borrower: borrower,
    BorrowedOn: borrowedOn,
    DueOn: dueOn || null,
    ReturnedOn: null,
    Notes: notes || null,
  };
  const created = await api.addLoan(fields);
  const loan = { Id: created?.Id ?? created?.id, ...fields };
  store.loans = [loan, ...store.loans];
  write(KEYS.loans, store.loans);
  return loan;
};

export const returnLoan = async (loan, returnedOn = today()) => {
  await api.updateLoan(loan.Id, { ReturnedOn: returnedOn });
  loan.ReturnedOn = returnedOn;
  write(KEYS.loans, store.loans);
};

export const startSession = (name) => {
  store.session = { name, date: today() };
  write(KEYS.session, store.session);
};

export const endSession = () => {
  store.session = null;
  write(KEYS.session, null);
};
