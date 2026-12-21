<template>
  <Teleport to="body">
    <div class="pd-backdrop" @click.self="$emit('close')">
      <div class="pd-card" role="dialog" aria-modal="true">
        <div class="pd-head">
          <div>
            <span class="pd-eyebrow">{{ $t('logPlay') }}</span>
            <h2>{{ game.Name }}</h2>
          </div>
          <button class="pd-close" :title="$t('close')" @click="$emit('close')">
            <i class="fa-duotone fa-xmark"></i>
          </button>
        </div>

        <div v-if="store.session" class="pd-session">
          <i class="fa-duotone fa-calendar-check"></i>
          <span>{{ $t('sessionActive') }}: {{ store.session.name }}</span>
        </div>

        <form class="ui-form-grid" @submit.prevent="save">
          <label class="ui-field">
            <span>{{ $t('playDate') }}</span>
            <input class="ui-input" type="date" v-model="form.playedOn" required />
          </label>
          <label class="ui-field">
            <span>{{ $t('playersCount') }}</span>
            <input class="ui-input" type="number" min="1" v-model="form.players" />
          </label>
          <label class="ui-field span-2">
            <span>{{ $t('playerNames') }}</span>
            <input
              class="ui-input"
              type="text"
              v-model="form.playerNames"
              :placeholder="$t('playerNamesPlaceholder')"
            />
          </label>
          <label class="ui-field">
            <span>{{ $t('winner') }}</span>
            <input
              class="ui-input"
              type="text"
              v-model="form.winner"
              :placeholder="$t('winnerPlaceholder')"
            />
          </label>
          <label class="ui-field">
            <span>{{ $t('notes') }}</span>
            <input
              class="ui-input"
              type="text"
              v-model="form.notes"
              :placeholder="$t('notesPlaceholder')"
            />
          </label>

          <div class="pd-actions span-2">
            <button type="button" class="ui-btn" @click="$emit('close')">
              {{ $t('cancel') }}
            </button>
            <button type="submit" class="ui-btn ui-btn-primary" :disabled="saving">
              <i v-if="saving" class="fa-duotone fa-spinner spin-loader"></i>
              <i v-else class="fa-duotone fa-floppy-disk"></i>
              <span>{{ $t('savePlay') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref } from "vue";
import { store, recordPlay, today } from "../store.js";
import { showToast } from "../toast.js";
import { i18n } from "../i18n.js";

const props = defineProps({ game: { type: Object, required: true } });
const emit = defineEmits(["close", "saved"]);
const saving = ref(false);

const form = reactive({
  playedOn: today(),
  players: "",
  playerNames: "",
  winner: "",
  notes: "",
});

const save = async () => {
  saving.value = true;
  try {
    await recordPlay({
      game: props.game,
      playedOn: form.playedOn,
      players: form.players,
      playerNames: form.playerNames.trim(),
      winner: form.winner.trim(),
      notes: form.notes.trim(),
      session: store.session?.name || "",
    });
    showToast(i18n.global.t("playLogged", { name: props.game.Name }), "success");
    emit("saved");
  } catch (err) {
    console.error(err);
    showToast(i18n.global.t("saveError"), "error");
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.pd-backdrop {
  position: fixed;
  inset: 0;
  background: var(--bg-backdrop);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.pd-card {
  width: 100%;
  max-width: 480px;
  background: #151f32;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
}
.pd-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}
.pd-eyebrow {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--secondary);
  font-weight: 700;
}
.pd-head h2 {
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1.3;
}
.pd-close {
  background: none;
  color: var(--text-secondary);
  padding: 0.25rem;
}
.pd-close:hover {
  color: var(--text-primary);
}
.pd-session {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #6ee7b7;
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.2);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.7rem;
}
.pd-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 0.25rem;
}
</style>
