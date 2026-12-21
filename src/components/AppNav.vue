<template>
  <nav class="app-nav">
    <router-link
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      class="nav-link"
      :class="{ active: isActive(item.to) }"
    >
      <i :class="item.icon"></i>
      <span>{{ $t(item.key) }}</span>
    </router-link>
  </nav>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const items = [
  { to: "/", key: "collection", icon: "fa-duotone fa-game-board-simple" },
  { to: "/plays", key: "playsNav", icon: "fa-duotone fa-rectangle-list" },
  { to: "/picker", key: "pickerNav", icon: "fa-duotone fa-dice" },
  { to: "/loans", key: "loansNav", icon: "fa-duotone fa-hand-holding-hand" },
  { to: "/stats", key: "statsNav", icon: "fa-duotone fa-chart-simple" },
  { to: "/session", key: "sessionNav", icon: "fa-duotone fa-calendar-star" },
  { to: "/labels", key: "labelsNav", icon: "fa-duotone fa-qrcode" },
  { to: "/admin", key: "adminNav", icon: "fa-duotone fa-gear" },
];

const current = computed(() => route.path);
const isActive = (to) =>
  to === "/" ? current.value === "/" || current.value === "/dashboard" : current.value.startsWith(to);
</script>

<style scoped>
.app-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 1.25rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 0.4rem 0.65rem;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.nav-link.active {
  color: white;
  background: rgba(99, 102, 241, 0.22);
  border-color: rgba(99, 102, 241, 0.45);
}

.nav-link i {
  font-size: 0.85rem;
}

@media (max-width: 560px) {
  .app-nav {
    gap: 0.25rem;
  }
  .nav-link {
    font-size: 0.72rem;
    padding: 0.35rem 0.5rem;
  }
  .nav-link i {
    display: none;
  }
}
</style>
