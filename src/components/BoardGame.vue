<template>
  <Teleport to="body">
    <div class="modal-backdrop" v-if="showModal && ready" @click.self="close()">
      <div class="modal-container">
        <!-- Close Button (Top Right) -->
        <button class="modal-close-btn" @click="close()" :title="$t('close')">
          <i class="fa-duotone fa-xmark"></i>
        </button>

        <!-- Header Area -->
        <header class="modal-header">
          <h1 class="modal-title">{{ bgData.name }}</h1>
          <p class="modal-year" v-if="bgData.yearpublished">
            ({{ bgData.yearpublished.value }})
          </p>
        </header>

        <!-- Main Summary Section -->
        <div class="modal-summary">
          <div class="modal-image-wrapper">
            <img :src="bgData.image" class="modal-image" alt="Game cover" />
          </div>

          <div class="modal-info-list">
            <div class="info-pill pill-cyan">
              <i class="fa-duotone fa-users"></i>
              <span class="pill-label">{{ $t('players') }}</span>
              <span class="pill-text">
                {{
                  bgData.minplayers.value === bgData.maxplayers.value
                    ? bgData.minplayers.value
                    : `${bgData.minplayers.value} – ${bgData.maxplayers.value}`
                }}
                {{ $t('people') }}
              </span>
            </div>

            <div class="info-pill pill-violet">
              <i class="fa-duotone fa-clock"></i>
              <span class="pill-label">{{ $t('playtime') }}</span>
              <span class="pill-text">
                {{
                  bgData.minplaytime.value === bgData.maxplaytime.value
                    ? bgData.minplaytime.value
                    : `${bgData.minplaytime.value} – ${bgData.maxplaytime.value}`
                }}
                {{ $t('minutes') }}
              </span>
            </div>

            <div class="info-pill pill-amber">
              <i class="fa-duotone fa-cake-candles"></i>
              <span class="pill-label">{{ $t('minAge') }}</span>
              <span class="pill-text"
                >{{ bgData.minage.value }}+ {{ $t('yearsUnit') }}</span
              >
            </div>

            <div v-if="game?.Shelf" class="info-pill pill-violet">
              <i class="fa-duotone fa-box-archive"></i>
              <span class="pill-label">{{ $t('shelf') }}</span>
              <span class="pill-text">{{ game.Shelf }}</span>
            </div>

            <div v-if="loan" class="info-pill pill-amber">
              <i class="fa-duotone fa-hand-holding-hand"></i>
              <span class="pill-label">{{ $t('onLoan') }}</span>
              <span class="pill-text">{{ loan.Borrower }}</span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="modal-action-buttons">
          <a
            target="_blank"
            class="youtube-tutorial-btn"
            :href="
              'https://www.youtube.com/results?search_query=' +
              encodeURIComponent(bgData.name + ' ' + $t('wayToPlay'))
            "
            :title="$t('watchTutorial')"
          >
            <i class="fa-brands fa-youtube"></i>
            <span>{{ $t('watchTutorial') }}</span>
          </a>

          <a
            target="_blank"
            class="bgg-link-btn"
            :href="'https://boardgamegeek.com/boardgame/' + props.objectid"
            :title="$t('viewOnBgg')"
          >
            <i class="fa-solid fa-globe"></i>
            <span>{{ $t('viewOnBgg') }}</span>
          </a>
        </div>

        <!-- Categories & Mechanics Tags -->
        <div
          class="modal-tags-section"
          v-if="categories && categories.length > 0"
        >
          <div class="tags-header">
            <i class="fa-duotone fa-tags"></i>
            <span>{{ $t('tagsMechanics') }}</span>
          </div>
          <div class="tags-cloud">
            <span class="tag-badge" v-for="link in categories" :key="link.id">
              {{ link.value }}
            </span>
          </div>
        </div>

        <!-- Recent play history -->
        <div class="modal-plays" v-if="plays.length">
          <div class="tags-header">
            <i class="fa-duotone fa-rectangle-list"></i>
            <span>{{ $t('recentPlays') }} ({{ plays.length }})</span>
          </div>
          <ul class="plays-list">
            <li v-for="play in plays.slice(0, 5)" :key="play.Id" class="play-row">
              <span class="play-date">{{ play.PlayedOn || '—' }}</span>
              <span class="play-meta">
                <template v-if="play.PlayerNames">{{ play.PlayerNames }}</template>
                <template v-else-if="play.Players">{{ play.Players }} {{ $t('people') }}</template>
              </span>
              <span v-if="play.Winner" class="play-win"><i class="fa-duotone fa-trophy"></i> {{ play.Winner }}</span>
            </li>
          </ul>
        </div>

        <!-- Description Block -->
        <div class="modal-description-box">
          <h3>{{ $t('description') }}</h3>
          <div class="desc-divider"></div>
          <div class="description-text" v-html="bgData.description"></div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, inject, onMounted, ref } from "vue";
import { getBoardGame } from "../bggApi.js";
import { showToast } from "../toast.js";
import { i18n } from "../i18n.js";
import { store, playsForGame, activeLoanForGame } from "../store.js";

const bgData = ref({});
const showModal = inject("showModal");
const props = defineProps(["objectid"]);
const ready = ref(false);

const game = computed(() =>
  store.games.find((g) => String(g.BGG_ID) === String(props.objectid)),
);
const loan = computed(() => (game.value ? activeLoanForGame(game.value.Id) : null));
const plays = computed(() => (game.value ? playsForGame(game.value.Id) : []));

const categories = computed(() => {
  const links = bgData.value.link;
  if (!links) return [];

  // Return links matching BGG category or mechanic
  return links.filter(
    (link) =>
      link.type === "boardgamecategory" || link.type === "boardgamemechanic",
  );
});

const SCRIPT_PATTERNS = {
  th: /[\u0E00-\u0E7F]/,
  ja: /[\u3040-\u30FF\u31F0-\u31FF]/,
  zh: /[\u3400-\u4DBF\u4E00-\u9FFF]/,
};

const selectLocalizedName = (names) => {
  const list = Array.isArray(names) ? names : [];
  if (list.length === 0) return "";

  const primary =
    list.find((n) => n.type === "primary")?.value ||
    list[0]?.value ||
    i18n.global.t("unknownGameName");

  const locale = i18n.global.locale.value;
  const pattern = SCRIPT_PATTERNS[locale];
  if (pattern) {
    const localized = list.find((n) => pattern.test(n.value));
    if (localized) return localized.value;
  }
  return primary;
};

const close = () => {
  showModal.value = false;
};

const getBG = (id) => {
  getBoardGame(id)
    .then((data) => {

      bgData.value = data;
      bgData.value.name =
        selectLocalizedName(data.name) ||
        i18n.global.t("unknownGameName");

      ready.value = true;
    })
    .catch((err) => {
      console.error(err);
      showToast(i18n.global.t("loadGameError"), "error");
    });
};

onMounted(() => {
  getBG(props.objectid);
});
</script>

<style scoped>
/* Modal backdrop with blur & dark background overlay */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 1rem;
  animation: fadeIn 0.25s ease forwards;
}

/* Modal Content Container Card */
.modal-container {
  background: #151f32;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-lg);
  max-width: 600px;
  overflow-y: auto;
  padding: 2rem;
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
}

/* Floating Close Button top right */
.modal-close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  color: var(--text-secondary);
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
}

.modal-close-btn i {
  font-size: 1.1rem;
}

/* Header typography styling */
.modal-header {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding-right: 2rem;
  text-align: left;
}

.modal-title {
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.3;
  color: var(--text-primary);
}

.modal-year {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-muted);
}

/* Split Image and Information Row */
.modal-summary {
  display: flex;
  gap: 1.5rem;
}

.modal-image-wrapper {
  width: 42%;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: #090d16;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.modal-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-info-list {
  width: 58%;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  justify-content: center;
}

/* Rounded metadata list items styling */
.info-pill {
  padding: 0.5rem 0.85rem;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.03);
}

.info-pill i {
  font-size: 1rem;
  width: 1.25rem;
  text-align: center;
}

.pill-label {
  color: var(--text-secondary);
  font-weight: 500;
}

.pill-text {
  margin-left: auto;
  font-weight: 700;
  color: var(--text-primary);
}

.pill-cyan {
  background: rgba(6, 182, 212, 0.08);
  color: var(--secondary);
  border-color: rgba(6, 182, 212, 0.15);
}

.pill-violet {
  background: rgba(99, 102, 241, 0.08);
  color: #a5b4fc;
  border-color: rgba(99, 102, 241, 0.15);
}

.pill-amber {
  background: rgba(245, 158, 11, 0.08);
  color: var(--warning);
  border-color: rgba(245, 158, 11, 0.15);
}

/* High-end custom crimson YouTube pill button */
.modal-action-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.youtube-tutorial-btn {
  background: linear-gradient(135deg, #e50914 0%, #b80710 100%);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  box-shadow: 0 4px 15px rgba(229, 9, 20, 0.3);
  transition: all var(--transition-fast);
}

.youtube-tutorial-btn:hover {
  transform: translateY(-2.5px);
  box-shadow: 0 6px 20px rgba(229, 9, 20, 0.55);
  color: white;
}

.youtube-tutorial-btn:active {
  transform: translateY(0);
}

.youtube-tutorial-btn i {
  font-size: 1.25rem;
}

/* BGG link button */
.bgg-link-btn {
  background: transparent;
  color: var(--text-secondary);
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all var(--transition-fast);
}

.bgg-link-btn:hover {
  transform: translateY(-2.5px);
  border-color: rgba(255, 255, 255, 0.25);
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.bgg-link-btn:active {
  transform: translateY(0);
}

.bgg-link-btn i {
  font-size: 1.05rem;
}

/* Tags section */
.modal-tags-section {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  text-align: left;
}

.tags-header {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tag-badge {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: var(--text-secondary);
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 500;
}

.modal-plays {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  text-align: left;
}

.plays-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.play-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.78rem;
  padding: 0.4rem 0.55rem;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.03);
}

.play-date {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex: 0 0 auto;
}

.play-meta {
  color: var(--text-secondary);
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.play-win {
  color: var(--warning);
  font-weight: 700;
  flex: 0 0 auto;
}

/* Beautiful scrollable description block */
.modal-description-box {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  text-align: left;
}

.modal-description-box h3 {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
}

.desc-divider {
  height: 1px;
  background: linear-gradient(90deg, var(--border-color) 0%, transparent 100%);
  width: 100%;
}

.description-text {
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--text-secondary);
  max-height: 220px;
  overflow-y: auto;
  padding-right: 0.5rem;
  text-align: justify;
}

/* Responsive adjustment */
@media (max-width: 480px) {
  .modal-container {
    padding: 1.5rem 1.25rem;
    max-height: 90vh;
  }
  .modal-summary {
    flex-direction: column;
    gap: 1rem;
  }
  .modal-image-wrapper {
    width: 100%;
    aspect-ratio: 1 / 1;
  }
  .modal-info-list {
    width: 100%;
  }
}
</style>
