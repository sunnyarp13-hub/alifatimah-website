import type { TemplateId } from "./types";

export const THEMES = {
  "sacred-book": {
    background: "#F8F5EF", table: "#E8DFD1", cover: "#F3EEE3", foil: ["#B8934E", "#8A692F"],
    coverInk: "#4C443B", paper: "#FFFDF8", ink: "#4C443B", accent: "#9C7C42", text: "#4C443B",
    ambient: 1.75, sun: 1.5, sunColor: "#fff1da",
  },
  "sacred-book-noir": {
    background: "#1F1A16", table: "#2B231D", cover: "#3A2F27", foil: ["#CBA96B", "#8C6C39"],
    coverInk: "#E8DFD1", paper: "#F4EDE0", ink: "#3A2F27", accent: "#8C6C39", text: "#E8DFD1",
    ambient: 0.65, sun: 3.2, sunColor: "#ffe8cc",
  },
} satisfies Record<TemplateId, Record<string, unknown>>;

export type Theme = (typeof THEMES)[TemplateId];
