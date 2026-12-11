// On-demand dynamic loader for 800x800 WebP studio plates so the initial
// bundle stays lightweight and each plate loads only when requested.
export async function loadStudioPlateUrl(url: string): Promise<string> {
  switch (url) {
    case '/artworks/anvil-teacup.png':
      return (await import('./plates/anvil-teacup')).PLATE_DATA_URL;
    case '/artworks/broom-wings.png':
      return (await import('./plates/broom-wings')).PLATE_DATA_URL;
    case '/artworks/chair-chains.png':
      return (await import('./plates/chair-chains')).PLATE_DATA_URL;
    case '/artworks/hourglass-wires.png':
      return (await import('./plates/hourglass-wires')).PLATE_DATA_URL;
    case '/artworks/stapler-marble.png':
      return (await import('./plates/stapler-marble')).PLATE_DATA_URL;
    case '/artworks/telephone-concrete.png':
      return (await import('./plates/telephone-concrete')).PLATE_DATA_URL;
    case '/artworks/typewriter-moss.png':
      return (await import('./plates/typewriter-moss')).PLATE_DATA_URL;
    case '/artworks/umbrella-stones.png':
      return (await import('./plates/umbrella-stones')).PLATE_DATA_URL;
    default:
      return url;
  }
}
