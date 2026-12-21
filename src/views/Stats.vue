<template>
  <div class="ui-page">
    <header class="ui-header">
      <div>
        <h1 class="ui-title">{{ $t('statsTitle') }}</h1>
        <p class="ui-sub">{{ $t('statsSubtitle') }}</p>
      </div>
    </header>

    <div class="ui-stat-grid">
      <div class="ui-stat">
        <span class="ui-stat-label">{{ $t('gamesInCollection') }}</span>
        <span class="ui-stat-value">{{ store.games.length }}</span>
      </div>
      <div class="ui-stat">
        <span class="ui-stat-label">{{ $t('totalPlays') }}</span>
        <span class="ui-stat-value">{{ store.plays.length }}</span>
      </div>
      <div class="ui-stat">
        <span class="ui-stat-label">{{ $t('gamesPlayed') }}</span>
        <span class="ui-stat-value">{{ playedGameIds.size }}</span>
      </div>
    </div>
    <p class="ui-sub">{{ $t('sinceNote') }}</p>

    <div v-if="!store.plays.length" class="ui-empty">
      <i class="fa-duotone fa-chart-simple"></i>
      <p>{{ $t('noPlaysYet') }}</p>
    </div>

    <template v-else>
      <div class="ui-panel">
        <h2>{{ $t('playsByMonth') }}</h2>
        <div class="bars">
          <div v-for="row in months" :key="row.key" class="bar-col" :title="`${row.key}: ${row.count}`">
            <span class="bar-count">{{ row.count || '' }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: `${row.pct}%` }"></div>
            </div>
            <span class="bar-label">{{ row.label }}</span>
          </div>
        </div>
      </div>

      <div class="ui-panel">
        <h2>{{ $t('topGames') }}</h2>
        <ul class="stats-list">
          <li v-for="(row, index) in topGames" :key="row.name" class="ui-row">
            <span class="rank">{{ index + 1 }}</span>
            <div class="ui-row main">
              <span class="ui-row-title">{{ row.name }}</span>
            </div>
            <span class="ui-badge ui-badge-ok">{{ row.count }} {{ $t('playsUnit') }}</span>
          </li>
        </ul>
      </div>

      <div class="ui-panel" v-if="topPlayers.length">
        <h2>{{ $t('topPlayers') }}</h2>
        <ul class="stats-list">
          <li v-for="(row, index) in topPlayers" :key="row.name" class="ui-row">
            <span class="rank">{{ index + 1 }}</span>
            <div class="ui-row main">
              <span class="ui-row-title">{{ row.name }}</span>
            </div>
            <span class="ui-badge">{{ row.count }} {{ $t('times') }}</span>
          </li>
        </ul>
      </div>

      <div class="ui-panel" v-if="neverPlayed.length">
        <h2>{{ $t('neverPlayed') }} ({{ neverPlayed.length }})</h2>
        <div class="ui-chips">
          <router-link
            v-for="g in neverPlayed"
            :key="g.Id"
            class="ui-chip"
            :to="{ path: '/', query: { game: g.BGG_ID } }"
          >
            {{ g.Name }}
          </router-link>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { store, loadPlays, loadGames } from "../store.js";

const playedGameIds = computed(() => new Set(store.plays.map((p) => Number(p.GameID))));

const months = computed(() => {
  const now = new Date();
  const list = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const count = store.plays.filter((p) => String(p.PlayedOn || "").startsWith(key)).length;
    list.push({ key, label: `${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`, count });
  }
  const max = Math.max(1, ...list.map((r) => r.count));
  return list.map((r) => ({ ...r, pct: Math.round((r.count / max) * 100) }));
});

const topGames = computed(() => {
  const counts = new Map();
  store.plays.forEach((p) => {
    const name = p.GameName || store.games.find((g) => Number(g.Id) === Number(p.GameID))?.Name || "?";
    counts.set(name, (counts.get(name) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
});

const topPlayers = computed(() => {
  const counts = new Map();
  store.plays.forEach((p) => {
    String(p.PlayerNames || "")
      .split(/[,;]/)
      .map((n) => n.trim())
      .filter(Boolean)
      .forEach((name) => counts.set(name, (counts.get(name) || 0) + 1));
  });
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
});

const neverPlayed = computed(() =>
  store.games
    .filter((g) => !Number(g.Played) && !playedGameIds.value.has(Number(g.Id)))
    .sort((a, b) => String(a.Name).localeCompare(String(b.Name))),
);

onMounted(() => {
  loadPlays().catch(() => {});
  loadGames().catch(() => {});
});
</script>

<style scoped>
.bars {
  display: flex;
  gap: 0.35rem;
  align-items: flex-end;
  height: 150px;
}
.bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  height: 100%;
  justify-content: flex-end;
  min-width: 0;
}
.bar-count {
  font-size: 0.65rem;
  color: var(--text-secondary);
  min-height: 0.9rem;
}
.bar-track {
  width: 100%;
  flex: 1;
  display: flex;
  align-items: flex-end;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 0.25rem;
  overflow: hidden;
}
.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, var(--primary), rgba(99, 102, 241, 0.4));
  border-radius: 0.25rem 0.25rem 0 0;
  min-height: 2px;
  transition: height 0.3s ease;
}
.bar-label {
  font-size: 0.6rem;
  color: var(--text-muted);
  white-space: nowrap;
}
.stats-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.rank {
  width: 1.4rem;
  text-align: center;
  font-weight: 800;
  color: var(--secondary);
  flex: 0 0 auto;
}
a.ui-chip:hover {
  color: var(--text-primary);
}
</style>
