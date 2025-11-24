export interface EarthStats {
  year: number;
  tempAnomaly: number; // in Celsius relative to baseline
  co2Level: number; // ppm
  forestCover: number; // million hectares lost/gained relative to 1990
  oceanHealth: number; // 0-100 scale
  population: number; // billions
  summary: string;
}

export interface YearScenario {
  year: number;
  label: string;
}

export type Scenario = 'optimistic' | 'business' | 'pessimistic';

export const TIMELINE_YEARS = [1990, 2005, 2020, 2035, 2050, 2065, 2080];