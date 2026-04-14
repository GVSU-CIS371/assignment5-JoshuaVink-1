import { defineStore } from "pinia";
import type { User } from "firebase/auth";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { seedFirestoreCollections } from "../firebase";

let beveragesUnsubscribe: (() => void) | null = null;

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
  }),

  actions: {
    async init() {
      await seedFirestoreCollections();

      const [basesSnapshot, syrupsSnapshot, creamersSnapshot] = await Promise.all([
        getDocs(collection(db, "bases")),
        getDocs(collection(db, "syrups")),
        getDocs(collection(db, "creamers")),
      ]);

      this.bases = basesSnapshot.docs.map((d) => d.data() as BaseBeverageType);
      this.syrups = syrupsSnapshot.docs.map((d) => d.data() as SyrupType);
      this.creamers = creamersSnapshot.docs.map((d) => d.data() as CreamerType);

      this.currentBase = this.bases[0] ?? null;
      this.currentSyrup = this.syrups[0] ?? null;
      this.currentCreamer = this.creamers[0] ?? null;
    },

    setUser(user: User | null) {
      this.user = user;

      if (beveragesUnsubscribe) {
        beveragesUnsubscribe();
        beveragesUnsubscribe = null;
      }

      if (!user) {
        this.beverages = [];
        this.currentBeverage = null;
        return;
      }

      const beveragesQuery = query(
        collection(db, "beverages"),
        where("userId", "==", user.uid),
      );

      beveragesUnsubscribe = onSnapshot(beveragesQuery, (snapshot) => {
        this.beverages = snapshot.docs.map(
          (snapshotDoc) => ({
            id: snapshotDoc.id,
            ...(snapshotDoc.data() as Omit<BeverageType, "id">),
          }) as BeverageType,
        );

        const currentId = this.currentBeverage?.id;
        const nextCurrent =
          this.beverages.find((beverage) => beverage.id === currentId) ??
          this.beverages[0] ??
          null;

        this.currentBeverage = nextCurrent;
        if (nextCurrent) {
          this.currentName = nextCurrent.name;
          this.currentTemp = nextCurrent.temp;
          this.currentBase = nextCurrent.base;
          this.currentSyrup = nextCurrent.syrup;
          this.currentCreamer = nextCurrent.creamer;
        }
      });
    },

    async makeBeverage() {
      if (!this.user) {
        return "No user logged in, please sign in first.";
      }

      const beverageName = this.currentName.trim();
      if (
        !beverageName ||
        !this.currentTemp ||
        !this.currentBase ||
        !this.currentCreamer ||
        !this.currentSyrup
      ) {
        return "Please complete all beverage options and the name before making a beverage.";
      }

      const beverageId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${this.user.uid}-${Date.now()}`;

      const beverage: BeverageType = {
        id: beverageId,
        name: beverageName,
        temp: this.currentTemp,
        base: this.currentBase,
        syrup: this.currentSyrup,
        creamer: this.currentCreamer,
        userId: this.user.uid,
      };

      this.beverages = [beverage, ...this.beverages];
      this.currentBeverage = beverage;

      try {
        await setDoc(doc(db, "beverages", beverageId), beverage);
        this.currentName = "";
        return `Beverage ${beverageName} made successfully!`;
      } catch {
        this.beverages = this.beverages.filter((b) => b.id !== beverageId);
        this.currentBeverage = this.beverages[0] ?? null;
        return "Unable to save beverage right now. Please try again.";
      }
    },

    showBeverage(beverageId: string) {
      const selected = this.beverages.find((beverage) => beverage.id === beverageId);
      if (!selected) {
        return;
      }

      this.currentBeverage = selected;
      this.currentName = selected.name;
      this.currentTemp = selected.temp;
      this.currentBase = selected.base;
      this.currentSyrup = selected.syrup;
      this.currentCreamer = selected.creamer;
    },
  },
});
