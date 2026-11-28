import { createApp } from "vue";
import { createOnyx } from "sit-onyx";
import "sit-onyx/style.css";
import "./style.css";
import App from "./App.vue";

createApp(App).use(createOnyx()).mount("#app");
