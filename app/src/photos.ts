import manifest from "./photos.generated.json";

export type Photo = (typeof manifest)[number];
export const gallery = manifest.filter(photo => photo.category !== "me");
export const photoById = (id: string) => manifest.find(photo => photo.id === id)!;
export const photoUrl = (photo: Photo, width: number) =>
  import.meta.env.BASE_URL + "photos/" + photo.prefix + "-" + width + ".webp";
