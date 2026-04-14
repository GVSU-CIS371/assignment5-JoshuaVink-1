<template>
  <div>
    <div class="auth-bar">
      <div v-if="beverageStore.user" class="user-info">
        <span>Signed in as {{ signedInLabel }}</span>
        <button @click="handleSignOut">Sign out</button>
      </div>
    </div>
    <p v-if="authMessage">{{ authMessage }}</p>

    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>
    <div class="controls">
      <button
        v-if="!beverageStore.user"
        @click="withGoogle"
        class="google-sign-in"
      >
        Sign in with Google
      </button>
      <div class="name-and-action">
        <input
          type="text"
          placeholder="Beverage Name"
          v-model="beverageStore.currentName"
          class="name-input"
        />
        <button @click="handleMakeBeverage" :disabled="!beverageStore.user">
          🍺 Make Beverage
        </button>
      </div>
      <p v-if="!beverageStore.user" class="signin-hint">
        Please sign in to save your beverage.
      </p>
    </div>
    <p v-if="makeBeverageMessage">{{ makeBeverageMessage }}</p>

    <div v-if="beverageStore.user && beverageStore.beverages.length > 0">
      <h3>Saved Beverages</h3>
      <ul>
        <li v-for="bev in beverageStore.beverages" :key="bev.id">
          <label>
            <input
              type="radio"
              name="saved-beverages"
              :value="bev.id"
              v-model="selectedSavedBeverageId"
            />
            {{ bev.name }} ({{ bev.temp }})
          </label>
        </li>
      </ul>
    </div>
  </div>
  <div id="beverage-container" style="margin-top: 20px"></div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { auth } from "./firebase";

const beverageStore = useBeverageStore();
const makeBeverageMessage = ref("");
const authMessage = ref("");

const signedInLabel = computed(
  () => beverageStore.user?.displayName ?? beverageStore.user?.email ?? "Unknown User",
);

const selectedSavedBeverageId = computed({
  get: () => beverageStore.currentBeverage?.id ?? "",
  set: (beverageId: string) => {
    if (beverageId) {
      beverageStore.showBeverage(beverageId);
    }
  },
});

const withGoogle = async () => {
  authMessage.value = "";
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    authMessage.value = "Signed in successfully.";
  } catch (error) {
    authMessage.value = `Google sign in failed: ${(error as Error).message}`;
  }
};

const handleSignOut = async () => {
  authMessage.value = "";
  makeBeverageMessage.value = "";

  try {
    await signOut(auth);
    authMessage.value = "Signed out successfully.";
  } catch (error) {
    authMessage.value = `Sign out failed: ${(error as Error).message}`;
  }
};

const handleMakeBeverage = async () => {
  makeBeverageMessage.value = await beverageStore.makeBeverage();
};
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}

.auth-bar {
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.google-sign-in {
  margin: 0;
}

.name-and-action {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-input {
  width: 210px;
}

.signin-hint {
  margin-top: 6px;
}
</style>
