/** Widest any photo is shown, with room for sharp screens. */
const MAX_EDGE = 1920;
const QUALITY = 0.82;
const SMALL_ENOUGH = 250 * 1024;

/**
 * Shrink a photo before it is uploaded to the CMS. Editors upload straight from
 * a phone, and a 6 MB original would otherwise be sent to every visitor.
 * Returns the original if it is already small, isn't a plain photo, or if
 * anything goes wrong.
 */
export async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= SMALL_ENOUGH) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", QUALITY));
    // Safari can't encode WebP and hands back a PNG instead: keep the original.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}
