// The demo keeps files in the browser, which has little room. Cloudinary takes over from this.

const ROOM = 4_500_000; // characters a browser surely keeps for one site

/** A picture as a JPEG data URL, no side longer than `side`. */
export async function smaller(file: File, side: number) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, side / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const draw = canvas.getContext("2d")!;
  draw.fillStyle = "white";
  draw.fillRect(0, 0, canvas.width, canvas.height);
  draw.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.7);
}

export function hasRoom(characters: number) {
  try {
    return Object.entries(localStorage).reduce((n, [k, v]) => n + k.length + v.length, characters) <= ROOM;
  } catch {
    return true; // Nothing is kept anyway.
  }
}
