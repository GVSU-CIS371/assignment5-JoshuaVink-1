<template>
  <div class="syrup" :class="[syrupTextureClass, { 'no-syrup': isNoSyrup }]" :style="syrupStyle"></div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useBeverageStore } from "../stores/beverageStore";

const beverageStore = useBeverageStore();
const { currentSyrup, syrups } = storeToRefs(beverageStore);

const selectedSyrup = computed(() => currentSyrup.value ?? syrups.value[0]);

const isNoSyrup = computed(() => selectedSyrup.value?.name === "No Syrup");

const syrupStyle = computed<Record<string, string>>(() => ({
  "--syrup-color": selectedSyrup.value?.color ?? "transparent",
}));

const syrupTextureClass = computed(() => {
  switch (selectedSyrup.value?.name) {
    case "Vanilla":
      return "syrup-vanilla";
    case "Caramel":
      return "syrup-caramel";
    case "Hazelnut":
      return "syrup-hazelnut";
    default:
      return "";
  }
});
</script>
<style lang="scss" scoped>
.syrup {
  transform: translateY(400%);
  background-color: var(--syrup-color);
  position: relative;
  width: 100%;
  height: 20%;
  animation: pour-tea 2s 1s forwards;
  z-index: 2;
  transition: background-color 0.25s ease, opacity 0.25s ease, height 0.25s ease;
}

.syrup.no-syrup {
  height: 0;
  opacity: 0;
}

.syrup-vanilla {
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255, 248, 220, 0.45),
    rgba(255, 248, 220, 0.45) 4px,
    rgba(255, 229, 180, 0.2) 4px,
    rgba(255, 229, 180, 0.2) 8px
  );
}

.syrup-caramel {
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.2),
    rgba(255, 255, 255, 0.2) 4px,
    rgba(0, 0, 0, 0.08) 4px,
    rgba(0, 0, 0, 0.08) 8px
  );
}

.syrup-hazelnut {
  background-image: repeating-linear-gradient(
    90deg,
    rgba(191, 143, 106, 0.35),
    rgba(191, 143, 106, 0.35) 4px,
    rgba(62, 36, 20, 0.2) 4px,
    rgba(62, 36, 20, 0.2) 8px
  );
}
</style>
