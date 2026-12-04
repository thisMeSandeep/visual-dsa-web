/** Byte offsets in a PNG: the IHDR chunk's width and height follow the 8-byte signature. */
const WIDTH_OFFSET = 16;
const HEIGHT_OFFSET = 20;

/** A PNG's pixel size, read from its header. */
export function pngSize(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(WIDTH_OFFSET), height: view.getUint32(HEIGHT_OFFSET) };
}
