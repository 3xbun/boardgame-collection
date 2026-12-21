<template>
  <div class="ui-page">
    <header class="ui-header">
      <div>
        <h1 class="ui-title">{{ $t('playsTitle') }}</h1>
        <p class="ui-sub">{{ $t('playsSubtitle') }}</p>
      </div>
      <router-link to="/" class="ui-btn">{{ $t('backToCollection') }}</router-link>
    </header>

    <div class="ui-panel">
      <div class="ui-form-grid">
        <label class="ui-field">
          <span>{{ $t('search') }}</span>
          <input class="ui-input" v-model="search" type="search" :placeholder="$t('playsSearchPlaceholder')" />
        </label>
        <label class="ui-field">
          <span>{{ $t('gameName') }}</span>
          <select class="ui-input" v-model="gameFilter">
            <option value="">{{ $t('all') }}</option>
            <option v-for="g in gameOptions" :key="g.Id" :value="g.Id">{{ g.Name }}</option>
          </select>
        </label>
      </div>
    </div>

    <div v-if="!filtered.length" class="ui-empty">
      <i class="fa-duotone fa-rectangle-list"></i>
      <p>{{ $t('noPlaysYet') }}</p>
    </div>

    <ul v-else class="plays-list">
      <li v-for="play in filtered" :key="play.Id" class="ui-row">
        <img v-if="gameOf(play)?.Image" class="ui-thumb" :src="gameOf(play).Image" alt="" loading="lazy" />
        <div class="ui-row main">
          <span class="ui-row-title">{{ play.GameName || gameOf(play)?.Name || $t('unknownGameName') }}</span>
          <span class="ui-row-meta">
            <span><i class="fa-duotone fa-calendar"></i> {{ play.PlayedOn || '—' }}</span>
            <span v-if="play.PlayerNames"><i class="fa-duotone fa-users"></i> {{ play.PlayerNames }}</span>
            <span v-else-if="play.Players"><i class="fa-duotone fa-users"></i> {{ play.Players }} {{ $t('people') }}</span>
            <span v-if="play.Winner" class="ui-badge ui-badge-ok"><i class="fa-duotone fa-trophy"></i> {{ play.Winner }}</span>
            <span v-if="play.Session" class="ui-badge"><i class="fa-duotone fa-calendar-star"></i> {{ play.Session }}</span>
          </span>
          <span v-if="play.Notes" class="play-note">{{ play.Notes }}</span>
        </div>
        <button class="ui-btn ui-btn-danger" :title="$t('delete')" @click="remove(play)">
          <i class="fa-duotone fa-trash"></i>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { store, loadPlays, loadGames, gameById, removePlay } from "../store.js";
import { showToast } from "../toast.js";
import { i18n } from "../i18n.js";

const search = ref("");
const gameFilter = ref("");

const gameOf = (play) => gameById(play.GameID);

const gameOptions = computed(() => {
  const ids = new Set(store.plays.map((p) => Number(p.GameID)));
  return store.games
    .filter((g) => ids.has(Number(g.Id)))
    .sort((a, b) => String(a.Name).localeCompare(String(b.Name)));
});

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return store.plays.filter((play) => {
    if (gameFilter.value && Number(play.GameID) !== Number(gameFilter.value)) return false;
    if (!q) return true;
    const haystack = [play.GameName, play.PlayerNames, play.Winner, play.Notes, play.Session]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
});

const remove = async (play) => {
  if (!window.confirm(i18n.global.t("confirmDeletePlay", { name: play.GameName || "" }))) return;
  try {
    await removePlay(play);
    showToast(i18n.global.t("playDeleted"), "success");
  } catch (err) {
    console.error(err);
    showToast(i18n.global.t("saveError"), "error");
  }
};

onMounted(() => {
  loadPlays().catch(() => {});
  if (!store.games.length) loadGames().catch(() => {});
});
</script>

<style scoped>
.plays-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.play-note {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-style: italic;
}
</style>
