<template>
  <div class="map-container">
    <div id="map" ref="mapContainer"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, type Ref } from "vue";

const emits = defineEmits<{
  (e: "container-setup", container: Ref<HTMLElement | null>): void;
}>();

const mapContainer = ref<HTMLElement | null>(null);

onMounted(() => {
  if (mapContainer.value) {
    emits("container-setup", mapContainer);
  }
});
</script>

<style scoped>
#map {
  width: 100vw;
  height: 100vh;
  aspect-ratio: 1;
}
</style>
