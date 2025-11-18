<template>
  <div id="chart-container"></div>
</template>

<script setup lang="ts">
import { onMounted, watch } from "vue";
import * as am5 from "@amcharts/amcharts5";
import * as am5percent from "@amcharts/amcharts5/percent";
import { OVERPASS_REF_TO_COLOR } from "@/constants/colors";
import type { SimplifiedMarkers } from "@/types/markers";
import am5themes_Responsive from "@amcharts/amcharts5/themes/Responsive";

const props = defineProps<{
  simplifiedMarkers: SimplifiedMarkers[];
}>();
const emits = defineEmits<{
  (e: "slice-click", sliceData: SimplifiedMarkers): void;
}>();

let root: am5.Root | undefined;
let chart: am5percent.PieChart | undefined;
let series: am5percent.PieSeries | undefined;
const slicePercentTrashhold = 5;

onMounted(() => {
  root = am5.Root.new("chart-container");
  root.setThemes([am5themes_Responsive.new(root)]);

  chart = root.container.children.push(am5percent.PieChart.new(root, {}));
  series = chart.series.push(
    am5percent.PieSeries.new(root, {
      valueField: "count",
      categoryField: "text",
      alignLabels: false,
    })
  );

  series.labels.template.adapters.add("y", function (y, target) {
    let dataItem = target.dataItem;
    if (dataItem) {
      let tick = dataItem.get("tick");
      let percentTotla = dataItem.get("valuePercentTotal");
      if (tick) {
        if (percentTotla < slicePercentTrashhold) {
          target.set("forceHidden", true);
          tick.set("forceHidden", true);
        } else {
          target.set("forceHidden", false);
          tick.set("forceHidden", false);
        }
      }
      return y;
    }
  });

  series.slices.template.adapters.add("tooltipText", (text, target) => {
    const dataItem = target.dataItem;
    if (dataItem) {
      const data = dataItem.dataContext as SimplifiedMarkers;
      if (dataItem.get("valuePercentTotal") < slicePercentTrashhold) {
        return `${data.text}\nточек: ${data.count}\nпроцент: ({valuePercentTotal.formatNumber('0.0')}%)`;
      } else {
        return "точек: {value} \n в процентах: ({valuePercentTotal.formatNumber('0.0')}%)";
      }
    }

    return text;
  });

  series.slices.template.setAll({
    cursorOverStyle: "pointer",
  });

  series.slices.template.events.on("click", (event) => {
    const dataItem = event.target.dataItem;
    if (dataItem) {
      const data = dataItem.dataContext as SimplifiedMarkers;
      emits("slice-click", data);
    }
  });

  series.labels.template.setAll({
    text: "{category}",
    textType: "radial",
    inside: true,
    centerX: am5.percent(100),
  });

  series.slices.template.adapters.add("fill", (fill, target) => {
    const dataItem = target.dataItem;
    if (dataItem) {
      const data = dataItem.dataContext as SimplifiedMarkers;
      const colorHex = OVERPASS_REF_TO_COLOR[data.text];
      if (colorHex) {
        return am5.color(colorHex);
      }
    }
    return fill;
  });
});

function updateChart(value: Array<SimplifiedMarkers>) {
  const renderValues = value.filter((item) => item.count);
  series?.data.setAll(renderValues);
}

watch(
  () => props.simplifiedMarkers,
  (val) => {
    updateChart(val);
  },
  { deep: true, immediate: true }
);
</script>

<style>
#chart-container {
  width: 600px;
  aspect-ratio: 1;
}
</style>
