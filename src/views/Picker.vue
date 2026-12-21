<template>
  <div class="ui-page">
    <header class="ui-header">
      <div>
        <h1 class="ui-title">{{ $t('pickerTitle') }}</h1>
        <p class="ui-sub">{{ $t('pickerSubtitle') }}</p>
      </div>
    </header>

    <div class="ui-panel">
      <div class="picker-row">
        <div class="ui-field">
          <span>{{ $t('howManyPlayers') }}</span>
          <div class="ui-chips">
            <button
              v-for="n in playerOptions"
              :key="n"
              class="ui-chip"
              :class="{ active: players === n }"
              @click="players = n"
            >
              {{ n }}
            </button>
          </div>
        </div>
      </div>

      <div class="ui-field">
        <span>{{ $t('maxMinutes') }}</span>
        <div class="ui-chips">
          <button
            v-for="m in timeOptions"
            :key="m"
            class="ui-chip"
            :class="{ active: maxMinutes === m }"
            @click="maxMinutes = m"
          >
            {{ m ? `${m} ${$t('minutes')}` : $t('anyTime') }}
          </button>
        </div>
      </div>

      <div class="ui-field" v-if="tags.length">
        <span>{{ $t('filterByTag') }}</span>
        <select class="ui-input" v-model="tag">
          <option value="">{{ $t('all') }}</option>
          <option v-for="t in tags" :key="t" :value="t">{{ t }}</option>
        </select>
      </div>

      <label class="picker-check">
        <input type="checkbox" v-model="onlyUnplayed" />
        <span>{{ $t('onlyUnplayed') }}</span>
      </label>

      <button class="ui-btn ui-btn-primary pick-btn" :disabled="!pool.length" @click="pick">
        <i class="fa-duotone fa-dice"></i>
        <span>{{ result ? $t('pickAgain') : $t('pickGame') }}</span>
      </button>
      <p v-if="!pool.length" class="ui-sub">{{ $t('noPickMatch') }}</p>
      <p v-else class="ui-sub">{{ $t('pickerPool', { count: pool.length }) }}</p>
    </div>

    <div v-if="result" class="ui-panel result-panel">
      <div class="result-top">
        <img v-if="result.Image" class="result-img" :src="result.Image" alt="" />
        <div class="result-info">
          <span class="ui-badge ui-badge-ok"><i class="fa-duotone fa-wand-magic-sparkles"></i> {{ $t('pickerResult') }}</span>
          <h2 class="result-name">{{ result.Name }}</h2>
          <div class="ui-row-meta">
            <span><i class="fa-duotone fa-users"></i> {{ result.Player }} {{ $t('people') }}</span>
            <span><i class="fa-duotone fa-clock"></i> {{ result.Playtime }} {{ $t('minutes') }}</span>
            <span><i class="fa-duotone fa-gamepad"></i> {{ $t('playedLabel') }} {{ result.Played || 0 }}</span>
            <span v-if="result.Shelf" class="ui-badge"><i class="fa-duotone fa-box-archive"></i> {{ result.Shelf }}</span>
          </div>
          <div class="result-actions">
            <button class="ui-btn ui-btn-primary" @click="logIt">
              <i class="fa-duotone fa-play"></i>
              <span>{{ $t('play') }}</span>
            </button>
            <button class="ui-btn" @click="pick">
              <i class="fa-duotone fa-shuffle"></i>
              <span>{{ $t('pickAgain') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <PlayDialog v-if="playGame" :game="playGame" @close="playGame = null" @saved="onSaved" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import PlayDialog from "../components/PlayDialog.vue";
import { store } from "../store.js";

const playerOptions = [1, 2, 3, 4, 5, 6, 8, 10];
const timeOptions = [0, 15, 30, 45, 60, 90, 120];

const players = ref(null);
const maxMinutes = ref(0);
const tag = ref("");
const onlyUnplayed = ref(false);
const result = ref(null);
const playGame = ref(null);

const getTags = (game) =>
  String(game.Tags || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

const tags = computed(() => {
  const set = new Set();
  store.games.forEach((g) => getTags(g).forEach((t) => set.add(t)));
  return [...set].sort((a, b) => a.localeCompare(b));
});

const fitsPlayers = (game, count) => {
  if (!count) return true;
  const range = String(game.Player || "");
  const nums = range.match(/\d+/g)?.map(Number) || [];
  if (!nums.length) return true;
  const min = nums[0];
  const max = nums.length > 1 ? nums[1] : nums[0];
  return count >= min && count <= max;
};

const fitsTime = (game, max) => {
  if (!max) return true;
  const playtime = Number(game.Playtime) || 0;
  return playtime > 0 && playtime <= max;
};

const pool = computed(() =>
  store.games.filter((game) => {
    if (!fitsPlayers(game, players.value)) return false;
    if (!fitsTime(game, maxMinutes.value)) return false;
    if (tag.value && !getTags(game).includes(tag.value)) return false;
    if (onlyUnplayed.value && Number(game.Played) > 0) return false;
    return true;
  }),
);

const pick = () => {
  if (!pool.value.length) {
    result.value = null;
    return;
  }
  const options = pool.value;
  let choice = options[Math.floor(Math.random() * options.length)];
  if (options.length > 1 && result.value && choice.Id === result.value.Id) {
    choice = options[(options.indexOf(choice) + 1) % options.length];
  }
  result.value = choice;
};

const logIt = () => {
  playGame.value = result.value;
};

const onSaved = () => {
  playGame.value = null;
};
</script>

<style scoped>
.picker-row {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.picker-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
  font-weight: 600;
}
.picker-check input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--primary);
}
.pick-btn {
  align-self: flex-start;
}
.result-panel {
  border-color: rgba(99, 102, 241, 0.35);
  background: rgba(99, 102, 241, 0.06);
}
.result-top {
  display: flex;
  gap: 1rem;
}
.result-img {
  width: 110px;
  height: 110px;
  object-fit: cover;
  border-radius: var(--radius-md);
  flex: 0 0 auto;
  background: #090d16;
}
.result-info {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  align-items: flex-start;
  min-width: 0;
}
.result-name {
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1.3;
}
.result-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.35rem;
  flex-wrap: wrap;
}
@media (max-width: 480px) {
  .result-top {
    flex-direction: column;
  }
}
</style>
