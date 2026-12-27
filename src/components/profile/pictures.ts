/** Shrinks a picture in the browser, so it uploads quickly and there's no size to worry about. */
export const shrink = async (file: File, w: number, h: number): Promise<File> => {
  if (!file.type.startsWith('image/')) throw new Error('Choose a picture.');
  let pic: ImageBitmap;
  try { pic = await createImageBitmap(file); } catch { throw new Error("That picture can't be read. Try a JPG or PNG."); }
  // Fills the shape and crops the rest, and never makes a small picture bigger.
  const scale = Math.min(1, Math.max(w / pic.width, h / pic.height)), cw = Math.min(w, Math.round(pic.width * scale)), ch = Math.min(h, Math.round(pic.height * scale));
  const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch); // JPEG has no see-through
  ctx.drawImage(pic, (cw - pic.width * scale) / 2, (ch - pic.height * scale) / 2, pic.width * scale, pic.height * scale);
  pic.close();
  const blob = await new Promise<Blob | null>((done) => { canvas.toBlob(done, 'image/jpeg', 0.88); });
  if (!blob) throw new Error("That picture can't be read. Try a JPG or PNG.");
  return new File([blob], 'picture.jpg', { type: 'image/jpeg' });
};
