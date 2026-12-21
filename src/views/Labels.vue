<template>
  <div class="ui-page labels-page">
    <header class="ui-header no-print">
      <div>
        <h1 class="ui-title">{{ $t('labelsTitle') }}</h1>
        <p class="ui-sub">{{ $t('labelsHint') }}</p>
      </div>
      <button class="ui-btn ui-btn-primary" @click="print">
        <i class="fa-duotone fa-print"></i>
        <span>{{ $t('printLabels') }}</span>
      </button>
    </header>

    <div v-if="!store.games.length" class="ui-empty no-print">{{ $t('noGames') }}</div>

    <div class="labels-grid">
      <div v-for="game in sortedGames" :key="game.Id" class="label-card">
        <img v-if="qr[game.Id]" :src="qr[game.Id]" class="label-qr" alt="QR" />
        <div class="label-text">
          <span class="label-name">{{ game.Name }}</span>
          <span class="label-shelf" v-if="game.Shelf">{{ game.Shelf }}</span>
          <span class="label-meta">{{ game.Player }} {{ $t('people') }} · {{ game.Playtime }} {{ $t('minutes') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive } from "vue";
import QRCode from "qrcode";
import { store, loadGames } from "../store.js";

const qr = reactive({});

const sortedGames = computed(() =>
  [...store.games].sort((a, b) =>
    String(a.Shelf || "zzz").localeCompare(String(b.Shelf || "zzz"), undefined, { numeric: true }) ||
    String(a.Name).localeCompare(String(b.Name)),
  ),
);

const buildQr = async () => {
  const origin = window.location.origin;
  for (const game of store.games) {
    if (qr[game.Id]) continue;
    try {
      qr[game.Id] = await QRCode.toDataURL(`${origin}/?game=${game.BGG_ID}`, {
        width: 220,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      });
    } catch (err) {
      console.error("QR failed", game.Name, err);
    }
  }
};

const print = () => window.print();

onMounted(async () => {
  if (!store.games.length) {
    try {
      await loadGames();
    } catch {
      /* show cached list */
    }
  }
  buildQr();
});
</script>

<style scoped>
.labels-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}
.label-card {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem;
  border: 1px dashed #94a3b8;
  border-radius: 0.5rem;
  background: white;
  color: #0b0f19;
  break-inside: avoid;
}
.label-qr {
  width: 74px;
  height: 74px;
  flex: 0 0 auto;
  image-rendering: pixelated;
}
.label-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.label-name {
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.label-shelf {
  font-size: 0.9rem;
  font-weight: 900;
  color: #4338ca;
}
.label-meta {
  font-size: 0.62rem;
  color: #475569;
}

@media (max-width: 560px) {
  .labels-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media print {
  .no-print {
    display: none !important;
  }
  .labels-page {
    gap: 0;
  }
  .labels-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 0.35rem;
  }
  .label-card {
    padding: 0.35rem;
    gap: 0.35rem;
  }
  .label-qr {
    width: 58px;
    height: 58px;
  }
}
</style>
