export type PhotoShape = 'sun' | 'cup' | 'tree' | 'people';

/** Generates a small placeholder SVG data-URI. Replace with real uploads once the API exists. */
export function samplePhoto(bg: string, fg: string, shape: PhotoShape): string {
  const shapes: Record<PhotoShape, string> = {
    sun: `<circle cx="70" cy="30" r="14" fill="${fg}"/><path d="M0 80 Q30 55 60 75 T100 70 V100 H0Z" fill="${fg}" opacity=".6"/>`,
    cup: `<rect x="30" y="38" width="36" height="34" rx="6" fill="${fg}"/><path d="M66 45h6a8 8 0 0 1 0 16h-6" stroke="${fg}" stroke-width="5" fill="none"/>`,
    tree: `<path d="M50 18l22 36H28z" fill="${fg}"/><rect x="46" y="54" width="8" height="22" fill="${fg}"/><rect x="0" y="76" width="100" height="24" fill="${fg}" opacity=".5"/>`,
    people: `<circle cx="36" cy="40" r="10" fill="${fg}"/><circle cx="64" cy="40" r="10" fill="${fg}"/><path d="M20 80c0-12 7-20 16-20s16 8 16 20M48 80c0-12 7-20 16-20s16 8 16 20" fill="${fg}"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/>${shapes[shape]}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
