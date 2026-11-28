<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { OnyxIconButton } from "sit-onyx";
import { iconChevronLeft, iconChevronRight, iconX } from "@sit-onyx/icons";
import PhotoImage from "./PhotoImage.vue";
import { gallery, photoById, type Photo } from "./photos";

const home = import.meta.env.BASE_URL;
const galleryUrl = home + "gallery/";
const path = location.pathname.replace(/\/+$/, "");
const isGallery = path.endsWith("/gallery");
const slides = ["past", "mountains", "skiathos"].map(photoById);
const slide = ref(0);
const featured = computed(() => slides[slide.value]);
// A landscape frame can extend well beyond the edges of a portrait screen.
const heroSizes = computed(() => {
  const ratio = featured.value.width / featured.value.height;
  return `max(100vw, ${100 * ratio}dvh)`;
});
const category = ref("All");
const categories = ["All", ...new Set(gallery.map(photo => photo.category).sort())];
const visible = computed(() => gallery.filter(photo => category.value === "All" || photo.category === category.value));
const grid = ref<HTMLElement>();
const gridWidth = ref(1000);
let observer: ResizeObserver | undefined;
const gap = 12;
const rows = computed(() => {
  const width = gridWidth.value;
  const target = Math.min(350, Math.max(185, width / 3.8));
  const result: { photos: Photo[]; height: number }[] = [];
  let photos: Photo[] = [];
  let ratios = 0;
  function finish(last = false) {
    const height = (width - gap * (photos.length - 1)) / ratios;
    result.push({ photos, height: last ? Math.min(height, target * 1.25) : height });
    photos = [];
    ratios = 0;
  }
  for (const photo of visible.value) {
    const ratio = photo.width / photo.height;
    const withPhoto = (width - gap * photos.length) / (ratios + ratio);
    if (photos.length && withPhoto < target) {
      const without = (width - gap * (photos.length - 1)) / ratios;
      if (Math.abs(without - target) < target - withPhoto) finish();
    }
    photos.push(photo);
    ratios += ratio;
    if ((width - gap * (photos.length - 1)) / ratios <= target) finish();
  }
  if (photos.length) finish(true);
  return result;
});
const dialog = ref<HTMLDialogElement>();
const selected = ref<Photo>();
const index = computed(() => visible.value.findIndex(photo => photo.id === selected.value?.id));
function stepSlide(delta: number) {
  slide.value = (slide.value + delta + slides.length) % slides.length;
}
function openPhoto(photo: Photo) {
  selected.value = photo;
  dialog.value?.showModal();
}
function stepPhoto(delta: number) {
  const photos = visible.value;
  selected.value = photos[(index.value + delta + photos.length) % photos.length];
}
onMounted(() => {
  if (grid.value) {
    gridWidth.value = grid.value.clientWidth;
    observer = new ResizeObserver(([entry]) => { gridWidth.value = entry.contentRect.width; });
    observer.observe(grid.value);
  }
  if (path.endsWith("/aboutme") || location.hash === "#about") document.getElementById("about")?.scrollIntoView();
  if (isGallery) document.title = "Gallery — Wanderlust on the Road";
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>
  <header class="mast">
    <a class="brand" :href="home" aria-label="Zsolt Stenger photography, home">
      <img class="mark" :src="home + 'favicon.png'" width="30" height="30" alt="" />
      <span>Zsolt Stenger<small>Photography</small></span>
    </a>
    <nav aria-label="Main navigation">
      <a :href="home" :aria-current="!isGallery ? 'page' : undefined">Home</a>
      <a :href="galleryUrl" :aria-current="isGallery ? 'page' : undefined">Gallery</a>
      <a :href="home + '#about'">About</a>
    </nav>
  </header>
  <main v-if="!isGallery" id="main">
    <section class="hero" aria-labelledby="hero-title">
      <PhotoImage :photo="featured" :sizes="heroSizes" priority class="hero-image" />
      <div class="hero-copy">
        <h1 id="hero-title">Wanderlust<br /><em>on the Road.</em></h1>
      </div>
      <div class="slide-bar">
        <div class="caption" aria-live="polite"><span class="counter">{{ String(slide + 1).padStart(2, '0') }} <b>/</b> 03</span><span>{{ featured.title }}</span></div>
        <div class="controls">
          <OnyxIconButton label="Previous featured photograph" :icon="iconChevronLeft" @click="stepSlide(-1)" />
          <OnyxIconButton label="Next featured photograph" :icon="iconChevronRight" @click="stepSlide(1)" />
        </div>
      </div>
    </section>
    <section id="about" class="about">
      <div class="about-copy">
        <p class="eyebrow"><i></i>Behind the lens</p>
        <h2>Hello, I’m <em>Zsolt.</em></h2>
        <p>I’m a photographer, software developer, cabinetmaker, joiner and an amateur triathlete living in Germany.</p>
        <p>Here you’ll find the things that catch my eye on the road, from the first light over Mount Fuji to the blur of a passing crowd.</p>
        <p>When I leave the camera behind I write software or pin on a race bib to push my absolute limits. These are a few moments from the other side of the lens.</p>
      </div>
      <div class="prints">
        <figure v-for="id in ['leipzig', 'heartbeat-ultra', 'thun', 'zsolt']" :key="id">
          <PhotoImage :photo="photoById(id)" :sizes="id === 'zsolt' || id === 'leipzig' ? '(max-width: 700px) 55vw, 28vw' : '(max-width: 700px) 33vw, 14vw'" />
        </figure>
      </div>
    </section>
  </main>
  <main v-else id="main" class="archive">
    <h1 class="eyebrow"><i></i>Photography by Zsolt Stenger</h1>
    <div class="filters" aria-label="Filter photographs" role="group">
      <button v-for="item in categories" :key="item" :aria-pressed="category === item" @click="category = item">{{ item === 'city' ? 'City & architecture' : item }}</button>
    </div>
    <div ref="grid" class="photo-grid" :style="{ '--tile-gap': gap + 'px' }">
      <div v-for="(row, r) in rows" :key="row.photos[0].id" class="photo-row" :style="{ height: row.height + 'px' }">
        <button v-for="(photo, i) in row.photos" :key="photo.id" class="thumbnail" :style="{ width: row.height * photo.width / photo.height + 'px' }" @click="openPhoto(photo)">
          <PhotoImage :photo="photo" :sizes="Math.ceil(row.height * photo.width / photo.height) + 'px'" :priority="r === 0 && i === 0" />
          <span aria-hidden="true">{{ photo.title }}</span>
        </button>
      </div>
    </div>
    <dialog ref="dialog" aria-label="Photograph viewer" @close="selected = undefined" @keydown.left.prevent="stepPhoto(-1)" @keydown.right.prevent="stepPhoto(1)" @click.self="dialog?.close()">
      <template v-if="selected">
        <OnyxIconButton class="close" label="Close photograph" :icon="iconX" @click="dialog?.close()" />
        <PhotoImage class="full-photo" :photo="selected" sizes="94vw" priority />
        <div class="viewer-bar"><span aria-live="polite">{{ selected.title }} <small>{{ index + 1 }} / {{ visible.length }}</small></span>
          <div class="controls"><OnyxIconButton label="Previous photograph" :icon="iconChevronLeft" @click="stepPhoto(-1)" /><OnyxIconButton label="Next photograph" :icon="iconChevronRight" @click="stepPhoto(1)" /></div>
        </div>
      </template>
    </dialog>
  </main>
  <footer>
    <span>Wanderlust on the Road</span>
    <nav class="profiles" aria-label="Social profiles">
      <a href="https://www.instagram.com/wanderlustontheroad/">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.5" r="1.2"/></svg>
        Instagram
      </a>
      <a href="https://www.strava.com/athletes/168714238">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M9.4 2 2.8 15h4l2.6-5.2L12 15h4L9.4 2Zm6.6 13 2.1 4.2 2.1-4.2h3L18.1 24 13 15Z"/></svg>
        Strava
      </a>
      <a href="https://github.com/zstenger93">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.09.67-3.74-1.31-3.74-1.31-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.14 1.7 1.14.99 1.7 2.6 1.21 3.24.93.1-.72.39-1.21.71-1.49-2.47-.28-5.07-1.23-5.07-5.49 0-1.21.43-2.2 1.14-2.97-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.65 10.65 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.11 2.94.71.77 1.14 1.76 1.14 2.97 0 4.27-2.6 5.21-5.09 5.49.4.35.76 1.02.76 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
        GitHub
      </a>
      <a href="https://www.linkedin.com/in/zstenger/">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><circle cx="4.5" cy="4.5" r="2.2"/><path d="M2.6 8h3.8v13H2.6zm6.4 0h3.7v1.8h.1A4.2 4.2 0 0 1 16.6 7.6c4 0 4.8 2.6 4.8 6V21h-3.9v-6.6c0-1.6 0-3.5-2.1-3.5s-2.5 1.7-2.5 3.4V21H9Z"/></svg>
        LinkedIn
      </a>
    </nav>
    <small>© Zsolt Stenger</small>
  </footer>
</template>
