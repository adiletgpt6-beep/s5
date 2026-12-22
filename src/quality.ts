export type Level = "high" | "medium" | "light";
export const LEVELS: Level[] = ["high", "medium", "light"];
export const isLevel = (v: unknown): v is Level => LEVELS.includes(v as Level);

export type Device = {
  memory?: number; cores?: number; saveData?: boolean; net?: string; downlink?: number;
  /** Измеренная скорость загрузки обложки, Мбит/с (iPhone не сообщает тип сети). */
  measured?: number;
  calm?: boolean;
};
/** Самое слабое звено — телефон или сеть — определяет режим. */
export function pick(d: Device): Level {
  // iPhone не сообщает память и занижает число ядер, поэтому четыре ядра без данных о памяти — не признак слабости.
  const phone: Level = (d.memory ?? 8) <= 2 || (d.cores ?? 8) <= 2 ? "light" : (d.memory ?? 8) <= 4 || (d.memory !== undefined && (d.cores ?? 8) <= 4) ? "medium" : "high";
  const speed = d.measured ?? d.downlink ?? 10;
  const net: Level = d.saveData || /2g/.test(d.net ?? "") || speed < 1.2 ? "light" : d.net === "3g" || speed < 5 ? "medium" : "high";
  const i = Math.max(LEVELS.indexOf(phone), LEVELS.indexOf(net), d.calm ? 1 : 0);
  return LEVELS[i];
}
export function device(): Device {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } };
  let measured: number | undefined;
  for (const e of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
    // Кеш и мелкие файлы о скорости ничего не говорят.
    if (!/\/cover[^/]*\.webp/.test(e.name) || e.transferSize < 30000) continue;
    const ms = e.responseEnd - e.responseStart;
    if (ms > 8) measured = (e.transferSize * 8) / ms / 1000;
  }
  return {
    memory: n.deviceMemory, cores: n.hardwareConcurrency, saveData: n.connection?.saveData,
    net: n.connection?.effectiveType, downlink: n.connection?.downlink, measured, calm: calm(),
  };
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
