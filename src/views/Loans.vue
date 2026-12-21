<template>
  <div class="ui-page">
    <header class="ui-header">
      <div>
        <h1 class="ui-title">{{ $t('loansTitle') }}</h1>
        <p class="ui-sub">{{ $t('loansSubtitle') }}</p>
      </div>
    </header>

    <div class="ui-panel">
      <h2>{{ $t('addLoan') }}</h2>
      <form class="ui-form-grid" @submit.prevent="submit">
        <label class="ui-field span-2">
          <span>{{ $t('loanGame') }}</span>
          <select class="ui-input" v-model="form.gameId" required>
            <option value="" disabled>{{ $t('selectGamePlaceholder') }}</option>
            <option v-for="g in games" :key="g.Id" :value="g.Id">
              {{ g.Name }}{{ g.Shelf ? ` — ${g.Shelf}` : '' }}
            </option>
          </select>
        </label>
        <label class="ui-field">
          <span>{{ $t('borrower') }}</span>
          <input class="ui-input" v-model="form.borrower" type="text" :placeholder="$t('borrowerPlaceholder')" required />
        </label>
        <label class="ui-field">
          <span>{{ $t('dueOn') }}</span>
          <input class="ui-input" v-model="form.dueOn" type="date" />
        </label>
        <label class="ui-field">
          <span>{{ $t('borrowedOn') }}</span>
          <input class="ui-input" v-model="form.borrowedOn" type="date" required />
        </label>
        <label class="ui-field">
          <span>{{ $t('notes') }}</span>
          <input class="ui-input" v-model="form.notes" type="text" :placeholder="$t('notesPlaceholder')" />
        </label>
        <div class="span-2">
          <button type="submit" class="ui-btn ui-btn-primary" :disabled="saving">
            <i v-if="saving" class="fa-duotone fa-spinner spin-loader"></i>
            <i v-else class="fa-duotone fa-hand-holding-hand"></i>
            <span>{{ $t('addLoan') }}</span>
          </button>
        </div>
      </form>
    </div>

    <div class="ui-panel">
      <h2>{{ $t('activeLoans') }} ({{ active.length }})</h2>
      <div v-if="!active.length" class="ui-empty">{{ $t('noActiveLoans') }}</div>
      <ul v-else class="loan-list">
        <li v-for="loan in active" :key="loan.Id" class="ui-row">
          <img v-if="gameById(loan.GameID)?.Image" class="ui-thumb" :src="gameById(loan.GameID).Image" alt="" loading="lazy" />
          <div class="ui-row main">
            <span class="ui-row-title">{{ loan.GameName || gameById(loan.GameID)?.Name || $t('unknownGameName') }}</span>
            <span class="ui-row-meta">
              <span><i class="fa-duotone fa-user"></i> {{ loan.Borrower }}</span>
              <span><i class="fa-duotone fa-calendar"></i> {{ loan.BorrowedOn || '—' }}</span>
              <span v-if="loan.DueOn" :class="isOverdue(loan) ? 'overdue' : ''">
                <i class="fa-duotone fa-hourglass-half"></i> {{ loan.DueOn }}
              </span>
              <span v-if="isOverdue(loan)" class="ui-badge ui-badge-danger">{{ $t('overdue') }}</span>
            </span>
          </div>
          <button class="ui-btn ui-btn-primary" @click="giveBack(loan)">
            <i class="fa-duotone fa-rotate-left"></i>
            <span>{{ $t('returnGame') }}</span>
          </button>
        </li>
      </ul>
    </div>

    <div class="ui-panel" v-if="history.length">
      <h2>{{ $t('loanHistory') }}</h2>
      <ul class="loan-list">
        <li v-for="loan in history" :key="loan.Id" class="ui-row">
          <div class="ui-row main">
            <span class="ui-row-title">{{ loan.GameName || gameById(loan.GameID)?.Name || $t('unknownGameName') }}</span>
            <span class="ui-row-meta">
              <span><i class="fa-duotone fa-user"></i> {{ loan.Borrower }}</span>
              <span><i class="fa-duotone fa-calendar"></i> {{ loan.BorrowedOn || '—' }}</span>
              <span class="ui-badge ui-badge-ok"><i class="fa-duotone fa-check"></i> {{ $t('returnedOn') }} {{ loan.ReturnedOn }}</span>
            </span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import {
  store,
  loadLoans,
  loadGames,
  gameById,
  activeLoans,
  createLoan,
  returnLoan,
  today,
  addDays,
} from "../store.js";
import { showToast } from "../toast.js";
import { i18n } from "../i18n.js";

const saving = ref(false);
const form = reactive({
  gameId: "",
  borrower: "",
  borrowedOn: today(),
  dueOn: addDays(today(), 14),
  notes: "",
});

const games = computed(() => {
  const onLoan = new Set(activeLoans.value.map((l) => Number(l.GameID)));
  return [...store.games]
    .filter((g) => !onLoan.has(Number(g.Id)))
    .sort((a, b) => String(a.Name).localeCompare(String(b.Name)));
});

const active = computed(() => activeLoans.value);

const history = computed(() =>
  store.loans
    .filter((l) => l.ReturnedOn)
    .sort((a, b) => String(b.ReturnedOn).localeCompare(String(a.ReturnedOn)))
    .slice(0, 20),
);

const isOverdue = (loan) => Boolean(loan.DueOn && !loan.ReturnedOn && loan.DueOn < today());

const submit = async () => {
  const game = gameById(form.gameId);
  if (!game || !form.borrower.trim()) return;
  saving.value = true;
  try {
    await createLoan({
      game,
      borrower: form.borrower.trim(),
      borrowedOn: form.borrowedOn,
      dueOn: form.dueOn,
      notes: form.notes.trim(),
    });
    showToast(i18n.global.t("loanAdded", { name: game.Name }), "success");
    form.gameId = "";
    form.borrower = "";
    form.notes = "";
    form.borrowedOn = today();
    form.dueOn = addDays(today(), 14);
  } catch (err) {
    console.error(err);
    showToast(i18n.global.t("loanError"), "error");
  } finally {
    saving.value = false;
  }
};

const giveBack = async (loan) => {
  try {
    await returnLoan(loan);
    showToast(i18n.global.t("loanReturned"), "success");
  } catch (err) {
    console.error(err);
    showToast(i18n.global.t("loanError"), "error");
  }
};

onMounted(() => {
  loadLoans().catch(() => {});
  if (!store.games.length) loadGames().catch(() => {});
});
</script>

<style scoped>
.loan-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.overdue {
  color: #fca5a5;
  font-weight: 700;
}
</style>
