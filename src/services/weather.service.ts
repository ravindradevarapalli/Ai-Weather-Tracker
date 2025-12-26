
import { Injectable } from '@angular/core';
import { GoogleGenAI } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  // Guidelines: Use process.env.API_KEY directly
  private ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  async getWeatherForecast(query: string): Promise<any> {
    const prompt = `
      Search for the current weather, a 5-day weather forecast, AND any active severe weather alerts (warnings, watches, advisories) for the location: ${query}. 
      If the input is coordinates (e.g., lat, lon), resolve it to a readable city and country name.
      Include temperature (Celsius), conditions, humidity, wind speed, wind direction, visibility, and UV Index.
      Also provide "AI Insights": An outfit recommendation and a travel tip based on this specific weather.
      
      Return ONLY a JSON object with this exact structure:
      {
        "location": "City Name, Country",
        "current": {
          "temp": 22,
          "condition": "Partly Cloudy",
          "humidity": 60,
          "windSpeed": 15,
          "windDirection": "NW",
          "visibility": 10,
          "uvIndex": 5,
          "feelsLike": 24,
          "icon": "cloud-sun"
        },
        "forecast": [
          { "date": "Monday", "high": 24, "low": 18, "condition": "Sunny", "icon": "sun" },
          { "date": "Tuesday", "high": 22, "low": 17, "condition": "Cloudy", "icon": "cloud" },
          { "date": "Wednesday", "high": 20, "low": 15, "condition": "Rain", "icon": "cloud-rain" },
          { "date": "Thursday", "high": 21, "low": 16, "condition": "Partly Cloudy", "icon": "cloud-sun" },
          { "date": "Friday", "high": 23, "low": 18, "condition": "Sunny", "icon": "sun" }
        ],
        "alerts": [
          { "severity": "Warning/Watch/Advisory", "title": "Alert Title", "description": "Short description of the hazard" }
        ],
        "insights": {
          "outfit": "Short description",
          "tip": "Short travel/activity tip"
        },
        "sources": []
      }
      Important: If there are no active weather alerts, set "alerts" to an empty array [].
      Use "icon" values that match Font Awesome icons (sun, cloud, cloud-rain, cloud-bolt, snowflake, wind). 
      Ensure the output is valid JSON.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      const text = response.text;
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);
        const chunks = (response as any).candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
          parsedData.sources = chunks.map((c: any) => ({
            uri: c.web?.uri,
            title: c.web?.title
          })).filter((s: any) => s.uri);
        }
        return parsedData;
      }
      throw new Error("Invalid AI response format");
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}
