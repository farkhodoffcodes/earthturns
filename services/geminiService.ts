import { GoogleGenAI, Type } from "@google/genai";
import { EarthStats, Scenario } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Cache responses to avoid hitting rate limits too hard during sliding
// Key format: "year-scenario"
const cache: Record<string, EarthStats> = {};

export const fetchEarthData = async (year: number, scenario: Scenario = 'business'): Promise<EarthStats> => {
  const cacheKey = `${year}-${scenario}`;
  
  if (cache[cacheKey]) {
    return cache[cacheKey];
  }

  // Fallback for missing key or quick interaction
  if (!apiKey) {
     return getMockData(year, scenario);
  }

  try {
    let scenarioContext = "Assume a standard historical or projected timeline.";
    if (year > 2025) {
      switch (scenario) {
        case 'optimistic':
          scenarioContext = "SCENARIO: GREEN RENAISSANCE. Aggressive global cooperation, rapid renewable adoption, rewilding success, and carbon capture breakthroughs. The world heals.";
          break;
        case 'pessimistic':
          scenarioContext = "SCENARIO: ECOLOGICAL COLLAPSE. Fossil fuel reliance continues, tipping points are breached, mass migration, and severe resource scarcity. The world burns.";
          break;
        case 'business':
        default:
          scenarioContext = "SCENARIO: BUSINESS AS USUAL. Current policies continue with slow adaptation. Mixed results with increasing climate volatility.";
          break;
      }
    }

    const prompt = `
      Generate scientific climate data and a brief narrative for the Earth in the year ${year}.
      Context: The user is scrolling through a timeline from 1990 to 2080.
      1990 is the baseline. 
      ${scenarioContext}
      
      Return JSON only.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tempAnomaly: { type: Type.NUMBER, description: "Temperature anomaly in Celsius vs 1990 baseline (e.g. 0.5, 1.2, 2.5)" },
            co2Level: { type: Type.NUMBER, description: "CO2 PPM (e.g., 354, 415, 500)" },
            forestCover: { type: Type.NUMBER, description: "Million hectares of forest lost since 1990 (negative number implies loss)" },
            oceanHealth: { type: Type.NUMBER, description: "Index 0-100 where 100 is pristine" },
            population: { type: Type.NUMBER, description: "Global population in billions" },
            summary: { type: Type.STRING, description: "A poetic, 1-2 sentence description of the state of the planet." }
          },
          required: ["tempAnomaly", "co2Level", "forestCover", "oceanHealth", "population", "summary"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    
    const result: EarthStats = {
      year,
      ...data
    };

    cache[cacheKey] = result;
    return result;

  } catch (error) {
    console.error("Gemini API Error", error);
    return getMockData(year, scenario);
  }
};

// Static fallback data
const getMockData = (year: number, scenario: Scenario): EarthStats => {
  const isFuture = year > 2025;
  const progress = (year - 1990) / (2080 - 1990);
  
  let tempMultiplier = 2.5;
  let forestMultiplier = 200;
  let summaryPrefix = "Historical Record:";

  if (isFuture) {
    summaryPrefix = "Projected:";
    if (scenario === 'optimistic') {
      tempMultiplier = 1.5; // Warms but stabilizes
      forestMultiplier = 50; // Less loss, maybe gain later
    } else if (scenario === 'pessimistic') {
      tempMultiplier = 4.5; // Severe warming
      forestMultiplier = 400; // Massive loss
    }
  }

  return {
    year,
    tempAnomaly: parseFloat((progress * tempMultiplier).toFixed(1)),
    co2Level: Math.floor(350 + (progress * 200)),
    forestCover: Math.floor(-100 - (progress * forestMultiplier)),
    oceanHealth: Math.floor(90 - (progress * 40)),
    population: parseFloat((5.3 + (progress * 5)).toFixed(1)),
    summary: isFuture 
      ? `${summaryPrefix} ${scenario} outcomes visualization.`
      : `${summaryPrefix} Industrial expansion accelerates.`
  };
};