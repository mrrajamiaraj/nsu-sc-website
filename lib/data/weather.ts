// Today's weather at NSU (Bashundhara, Dhaka) for the Gazette's ear, from Open-Meteo (free, no
// key). Cached for an hour, like the page; null when the service doesn't answer, so the ear can fall back.

const NSU = { lat: 23.8151, lon: 90.4255 };

// WMO weather codes in one word.
const WORDS: [number[], string][] = [
  [[0], "Clear"],
  [[1, 2], "Fair"],
  [[3], "Cloudy"],
  [[45, 48], "Hazy"],
  [[51, 53, 55, 56, 57], "Drizzle"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "Rain"],
  [[71, 73, 75, 77, 85, 86], "Snow"],
  [[95, 96, 99], "Storms"],
];

export async function getCampusWeather(): Promise<{ temp: number; word: string } | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${NSU.lat}&longitude=${NSU.lon}&current=temperature_2m,weather_code&timezone=Asia%2FDhaka`;
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const data = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number } };
    const temp = data.current?.temperature_2m;
    const code = data.current?.weather_code;
    if (typeof temp !== "number" || typeof code !== "number") return null;
    return { temp: Math.round(temp), word: WORDS.find(([codes]) => codes.includes(code))?.[1] ?? "Fair" };
  } catch {
    return null;
  }
}
