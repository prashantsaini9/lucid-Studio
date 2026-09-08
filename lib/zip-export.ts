import JSZip from "jszip";
import { generateIcoFromSvg, triggerDownload } from "./ico-generator";
import { IconMeta } from "./icons-catalog";

export interface BatchExportOptions {
  icons: IconMeta[];
  svgMap: Record<string, string>; // Maps icon name to serialized SVG string
  sizes: number[];
  onProgress?: (done: number, total: number, currentName: string) => void;
}

export async function exportIconsAsZip(options: BatchExportOptions): Promise<void> {
  const { icons, svgMap, sizes, onProgress } = options;
  const zip = new JSZip();
  const folder = zip.folder("lucide-icos");

  const total = icons.length;
  for (let i = 0; i < total; i++) {
    const icon = icons[i];
    const svgString = svgMap[icon.name] || icon.customSvg;
    if (!svgString) continue;

    onProgress?.(i + 1, total, icon.label);

    try {
      const icoBlob = await generateIcoFromSvg(svgString, sizes);
      const filename = `${icon.kebab || icon.name.toLowerCase()}.ico`;
      folder?.file(filename, icoBlob);
    } catch (err) {
      console.error(`Failed to convert ${icon.name}: `, err);
    }
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  triggerDownload(zipBlob, `lucideforge-icons-${total}.zip`);
}
