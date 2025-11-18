<template>
  <main>
    <Map class="map" @container-setup="initMap($event)" />
    <div class="chart-container">
      <button @click="drawPoints" class="generate-button">
        {{ dataLoading ? "Загрузка данных..." : "Генерация точек" }}
      </button>
      <Chart
        class="chart"
        :simplifiedMarkers="simplifiedMarkers"
        @slice-click="tooglePoints"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import Map from "@/components/Map.vue";
import Chart from "@/components/Chart.vue";
import { useMapStore } from "@/stores/mapStore";
import { storeToRefs } from "pinia";
import type { SimplifiedMarkers } from "@/types/markers";

const mapStore = useMapStore();
const { drawPoints, tooglePointVisibility, initMap } = mapStore;

const { dataLoading, simplifiedMarkers } = storeToRefs(mapStore);

function tooglePoints(e: SimplifiedMarkers) {
  tooglePointVisibility(e.text);
}
</script>

<style scoped>
.generate-button {
  all: unset;
  margin-bottom: 20px;
  background-color: goldenrod;
  padding: 10px;
  cursor: pointer;
}

body {
  overflow: hidden;
}

main {
  position: relative;
}

.map {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.chart-container {
  position: absolute;
  z-index: 2;
  top: 0;
  right: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;

  padding-top: 20px;
}

.chart-container .chart {
  z-index: 2;
}
</style>
