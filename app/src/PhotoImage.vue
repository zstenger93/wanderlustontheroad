<script setup lang="ts">
import { computed } from "vue";
import { photoUrl, type Photo } from "./photos";

const props = defineProps<{ photo: Photo; sizes: string; priority?: boolean }>();
const srcset = computed(() => props.photo.widths.map(w => photoUrl(props.photo, w) + " " + w + "w").join(", "));
</script>

<template>
  <img :src="photoUrl(photo, photo.widths[0])" :srcset="srcset" :sizes="sizes"
    :alt="photo.title" :width="photo.width" :height="photo.height"
    :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : 'auto'" decoding="async" />
</template>
