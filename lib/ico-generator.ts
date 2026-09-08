/**
 * Pure client-side multi-resolution Windows .ico generator.
 * Compiles standard ICONDIR and ICONDIRENTRY binary structures with embedded PNG frames.
 */

export interface IcoImageFrame {
  size: number;
  pngBuffer: Uint8Array;
}

export function buildWindowsIco(frames: IcoImageFrame[]): Uint8Array {
  const sorted = [...frames].sort((a, b) => a.size - b.size);
  const count = sorted.length;
  if (count === 0) {
    throw new Error("Cannot generate an ICO file with 0 images.");
  }

  const headerSize = 6;
  const dirEntrySize = 16;
  const totalHeaderSize = headerSize + count * dirEntrySize;

  let totalPayloadSize = 0;
  for (const frame of sorted) {
    totalPayloadSize += frame.pngBuffer.length;
  }

  const totalBytes = totalHeaderSize + totalPayloadSize;
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const u8 = new Uint8Array(buffer);

  // 1. ICONDIR Header (6 bytes)
  view.setUint16(0, 0, true); // Reserved (must be 0)
  view.setUint16(2, 1, true); // Type (1 = ICO, 2 = CUR)
  view.setUint16(4, count, true); // Number of images

  // 2. ICONDIRENTRY Entries (16 bytes each)
  let entryOffset = headerSize;
  let currentDataOffset = totalHeaderSize;

  for (const frame of sorted) {
    const s = frame.size >= 256 ? 0 : frame.size; // 0 represents 256px in ICO spec
    const byteLength = frame.pngBuffer.length;

    view.setUint8(entryOffset + 0, s); // Width
    view.setUint8(entryOffset + 1, s); // Height
    view.setUint8(entryOffset + 2, 0); // Color count (0 if >=8bpp)
    view.setUint8(entryOffset + 3, 0); // Reserved (must be 0)
    view.setUint16(entryOffset + 4, 1, true); // Color planes
    view.setUint16(entryOffset + 6, 32, true); // Bits per pixel (32-bit RGBA)
    view.setUint32(entryOffset + 8, byteLength, true); // Image byte size
    view.setUint32(entryOffset + 12, currentDataOffset, true); // Image file offset

    // Copy PNG bytes into payload section
    u8.set(frame.pngBuffer, currentDataOffset);

    entryOffset += dirEntrySize;
    currentDataOffset += byteLength;
  }

  return u8;
}

/**
 * Renders an SVG string onto a canvas at target size and returns PNG Uint8Array.
 */
export async function rasterizeSvgToPng(
  svgString: string,
  targetSize: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    let svg = svgString.trim();

    // 1. Ensure xmlns is present (required for standalone SVG rendering)
    if (!svg.includes('xmlns=')) {
      svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    // 2. Extract the opening <svg ...> tag
    const openTagMatch = svg.match(/^<svg([^>]*)>/);
    if (!openTagMatch) {
      reject(new Error("Invalid SVG: no opening <svg> tag found."));
      return;
    }

    let attrs = openTagMatch[1];
    const body = svg.slice(openTagMatch[0].length);

    // 3. Remove ONLY standalone width/height attrs, NOT stroke-width etc.
    //    (?<!-) is a negative lookbehind: only match width/height NOT preceded by hyphen
    attrs = attrs.replace(/(?<!-)width="[^"]*"/g, '');
    attrs = attrs.replace(/(?<!-)height="[^"]*"/g, '');

    // Also strip class and aria-hidden (React artifacts, not needed for rasterization)
    attrs = attrs.replace(/class="[^"]*"/g, '');
    attrs = attrs.replace(/aria-hidden="[^"]*"/g, '');

    // Clean up double/triple spaces
    attrs = attrs.replace(/\s{2,}/g, ' ').trim();

    // 4. Ensure viewBox exists (Lucide always adds it, but custom SVGs might not)
    if (!attrs.includes('viewBox')) {
      attrs += ' viewBox="0 0 24 24"';
    }

    // 5. Rebuild the SVG with explicit pixel dimensions for the target size
    const finalSvg = `<svg width="${targetSize}" height="${targetSize}" ${attrs}>${body}`;

    // 6. Create a data URI (more reliable cross-browser than Blob URL for SVGs)
    const base64 = btoa(unescape(encodeURIComponent(finalSvg)));
    const dataUrl = "data:image/svg+xml;base64," + base64;

    // 7. Draw onto canvas
    const canvas = document.createElement("canvas");
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      reject(new Error("Could not acquire 2D canvas context."));
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      ctx.clearRect(0, 0, targetSize, targetSize);
      ctx.drawImage(img, 0, 0, targetSize, targetSize);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          reject(new Error("Canvas toBlob failed."));
          return;
        }
        pngBlob.arrayBuffer().then((ab) => {
          resolve(new Uint8Array(ab));
        });
      }, "image/png");
    };

    img.onerror = () => {
      console.error("SVG that failed to load:", finalSvg.substring(0, 500));
      reject(new Error("Failed to rasterize SVG into Image. The SVG markup may be invalid."));
    };

    img.src = dataUrl;
  });
}

/**
 * Converts an SVG string into a multi-resolution Windows ICO file Blob.
 */
export async function generateIcoFromSvg(
  svgString: string,
  sizes: number[]
): Promise<Blob> {
  const validSizes = sizes.filter((s) => s >= 8 && s <= 1024);
  if (validSizes.length === 0) {
    throw new Error("Select at least one valid ICO size.");
  }
  const frames: IcoImageFrame[] = [];
  for (const size of validSizes) {
    const pngBuffer = await rasterizeSvgToPng(svgString, size);
    frames.push({ size, pngBuffer });
  }

  const icoBytes = buildWindowsIco(frames);
  return new Blob([icoBytes.buffer as ArrayBuffer], { type: "image/x-icon" });
}

/**
 * Triggers an immediate browser download for any Blob.
 */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
