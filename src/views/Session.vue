<template>
  <div class="ui-page">
    <header class="ui-header">
      <div>
        <h1 class="ui-title">{{ $t('sessionTitle') }}</h1>
        <p class="ui-sub">{{ $t('sessionSubtitle') }}</p>
      </div>
    </header>

    <div v-if="!store.session" class="ui-panel">
      <h2>{{ $t('startSession') }}</h2>
      <p class="ui-sub">{{ $t('noSessionHint') }}</p>
      <form class="session-form" @submit.prevent="start">
        <label class="ui-field">
          <span>{{ $t('sessionName') }}</span>
          <input
            class="ui-input"
            v-model="sessionName"
            type="text"
            :placeholder="defaultName"
          />
        </label>
        <button type="submit" class="ui-btn ui-btn-primary">
          <i class="fa-duotone fa-calendar-star"></i>
          <span>{{ $t('startSession') }}</span>
        </button>
      </form>
    </div>

    <template v-else>
      <div class="ui-panel session-live">
        <div class="session-head">
          <div>
            <span class="ui-badge ui-badge-ok"><i class="fa-duotone fa-circle"></i> {{ $t('sessionLive') }}</span>
            <h2>{{ store.session.name }}</h2>
            <p class="ui-sub">{{ store.session.date }}</p>
          </div>
          <button class="ui-btn ui-btn-danger" @click="finish">
            <i class="fa-duotone fa-flag-checkered"></i>
            <span>{{ $t('endSession') }}</span>
          </button>
        </div>
      </div>

      <div class="ui-panel">
        <h2>{{ $t('addPlayToSession') }}</h2>
        <div class="pick-grid">
          <button
            v-for="game in sortedGames"
            :key="game.Id"
            class="pick-game"
            @click="playGame = game"
          >
            <img v-if="game.Image" :src="game.Image" alt="" loading="lazy" />
            <span>{{ game.Name }}</span>
          </button>
        </div>
      </div>

      <div class="ui-panel">
        <h2>{{ $t('playsThisSession') }} ({{ sessionPlays.length }})</h2>
        <div v-if="!sessionPlays.length" class="ui-empty">{{ $t('sessionEmpty') }}</div>
        <ul v-else class="session-plays">
          <li v-for="play in sessionPlays" :key="play.Id" class="ui-row">
            <div class="ui-row main">
              <span class="ui-row-title">{{ play.GameName }}</span>
              <span class="ui-row-meta">
                <span v-if="play.PlayerNames"><i class="fa-duotone fa-users"></i> {{ play.PlayerNames }}</span>
                <span v-else-if="play.Players"><i class="fa-duotone fa-users"></i> {{ play.Players }} {{ $t('people') }}</span>
                <span v-if="play.Winner" class="ui-badge ui-badge-ok"><i class="fa-duotone fa-trophy"></i> {{ play.Winner }}</span>
              </span>
            </div>
            <button class="ui-btn" @click="playGame = gameById(play.GameID)">
              <i class="fa-duotone fa-plus"></i>
              <span>{{ $t('playAgain') }}</span>
            </button>
          </li>
        </ul>
      </div>
    </template>

    <div v-if="summary" class="ui-panel summary-panel">
      <h2><i class="fa-duotone fa-flag-checkered"></i> {{ $t('sessionSummary') }}</h2>
      <p class="ui-sub">{{ summary.name }} — {{ summary.date }}</p>
      <p class="summary-line">{{ $t('sessionSummaryLine', { plays: summary.count, games: summary.games }) }}</p>
      <div class="ui-chips">
        <span v-for="g in summary.gameNames" :key="g" class="ui-chip">{{ g }}</span>
      </div>
      <button class="ui-btn" @click="summary = null">{{ $t('close') }}</button>
    </div>

    <PlayDialog v-if="playGame" :game="playGame" @close="playGame = null" @saved="playGame = null" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import PlayDialog from "../components/PlayDialog.vue";
import { store, loadPlays, loadGames, gameById, startSession, endSession } from "../store.js";
import { showToast } from "../toast.js";
import { i18n } from "../i18n.js";

const sessionName = ref("");
const playGame = ref(null);
const summary = ref(null);

const defaultName = computed(() =>
  i18n.global.t("sessionDefaultName", { date: new Date().toISOString().slice(0, 10) }),
);

const sortedGames = computed(() =>
  [...store.games].sort((a, b) => String(a.Name).localeCompare(String(b.Name))),
);

const sessionPlays = computed(() =>
  store.plays.filter((p) => store.session && p.Session === store.session.name),
);

const start = () => {
  const name = sessionName.value.trim() || defaultName.value;
  startSession(name);
  sessionName.value = "";
  showToast(i18n.global.t("sessionStarted"), "success");
};

const finish = () => {
  const name = store.session.name;
  const date = store.session.date;
  const plays = [...sessionPlays.value];
  const gameNames = [...new Set(plays.map((p) => p.GameName).filter(Boolean))];
  summary.value = { name, date, count: plays.length, games: gameNames.length, gameNames };
  endSession();
  showToast(i18n.global.t("sessionEnded"), "success");
};

onMounted(() => {
  loadPlays().catch(() => {});
  if (!store.games.length) loadGames().catch(() => {});
});
</script>

<style scoped>
.session-form {
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
  flex-wrap: wrap;
}
.session-form .ui-field {
  flex: 1;
  min-width: 200px;
}
.session-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}
.session-head h2 {
  font-size: 1.25rem;
  margin-top: 0.35rem;
}
.session-live {
  border-color: rgba(16, 185, 129, 0.3);
  background: rgba(16, 185, 129, 0.05);
}
.pick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
  max-height: 260px;
  overflow-y: auto;
}
.pick-game {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.4rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: 0.72rem;
  font-weight: 600;
  text-align: left;
}
.pick-game:hover {
  border-color: var(--primary);
  background: rgba(99, 102, 241, 0.12);
}
.pick-game img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 0.2rem;
}
.session-plays {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.summary-panel {
  border-color: rgba(6, 182, 212, 0.35);
  background: rgba(6, 182, 212, 0.06);
  align-items: flex-start;
}
.summary-line {
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
