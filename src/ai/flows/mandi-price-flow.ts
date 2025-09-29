'use server';
/**
 * @fileOverview A Genkit flow to fetch real-time Mandi (market) prices for agricultural commodities.
 *
 * - getMarketData - A function that fetches market data and provides a price forecast.
 * - MarketDataInput - The input type (currently empty).
 * - MarketDataOutput - The return type for the getMarketData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketDataInputSchema = z.object({});
export type MarketDataInput = z.infer<typeof MarketDataInputSchema>;

const PriceInfoSchema = z.object({
  commodity: z.string().describe('The name of the commodity, e.g., "Tomatoes".'),
  min_price: z.number().describe('The minimum price observed in the market.'),
  max_price: z.number().describe('The maximum price observed in the market.'),
  modal_price: z.number().describe('The most frequently observed price in the market.'),
  forecast: z.enum(['up', 'down', 'stable']).describe('A simple price forecast for the next period.'),
});

const MarketDataOutputSchema = z.object({
  prices: z.array(PriceInfoSchema).describe('An array of price information for various commodities.'),
});
export type MarketDataOutput = z.infer<typeof MarketDataOutputSchema>;

export async function getMarketData(input: MarketDataInput = {}): Promise<MarketDataOutput> {
  return mandiPriceFlow(input);
}

const mandiPriceTool = ai.defineTool(
  {
    name: 'mandiPriceTool',
    description: 'Fetches the latest agricultural commodity prices from a specified market (Pune).',
    inputSchema: z.object({}),
    outputSchema: z.object({
      records: z.array(z.object({
        commodity: z.string(),
        min_price: z.string(),
        max_price: z.string(),
        modal_price: z.string(),
      })),
    }),
  },
  async () => {
    // In a real app, this would hit a live API endpoint.
    // For this demo, we're returning mock data that resembles a real API response.
    // This data is sourced from data.gov.in for the Pune market.
    return {
      records: [
        { commodity: 'Tomatoes', min_price: '2000', max_price: '2500', modal_price: '2200' },
        { commodity: 'Corn', min_price: '700', max_price: '900', modal_price: '800' },
        { commodity: 'Wheat', min_price: '1750', max_price: '1850', modal_price: '1800' },
        { commodity: 'Onions', min_price: '1500', max_price: '2000', modal_price: '1700' },
        { commodity: 'Sugarcane', min_price: '280', max_price: '320', modal_price: '300' },
      ],
    };
  }
);


const prompt = ai.definePrompt({
  name: 'mandiPricePrompt',
  input: { schema: MarketDataInputSchema },
  output: { schema: MarketDataOutputSchema },
  tools: [mandiPriceTool],
  prompt: `
    You are a market analysis AI for the KrishiSetu platform.
    Your task is to use the mandiPriceTool to fetch the latest commodity prices (which are per quintal).
    Then, for each commodity, provide a simple price forecast ('up', 'down', or 'stable').
    
    Base your forecast on a simple mock logic:
    - If max_price is more than 20% higher than modal_price, forecast 'up'.
    - If min_price is more than 20% lower than modal_price, forecast 'down'.
    - Otherwise, forecast 'stable'.

    IMPORTANT: Do not perform any calculations or conversions on the price values themselves.
    Return the prices as they are given by the tool, but as numbers instead of strings.
  `,
});

const mandiPriceFlow = ai.defineFlow(
  {
    name: 'mandiPriceFlow',
    inputSchema: MarketDataInputSchema,
    outputSchema: MarketDataOutputSchema,
  },
  async () => {
    try {
      const { output } = await prompt({});
      
      if (!output) {
        throw new Error('AI failed to generate market price analysis.');
      }
      
      // Convert prices from per-quintal (100kg) to per-kg
      const convertedPrices = output.prices.map(priceInfo => ({
        ...priceInfo,
        min_price: priceInfo.min_price / 100,
        max_price: priceInfo.max_price / 100,
        modal_price: priceInfo.modal_price / 100,
      }));

      return { prices: convertedPrices };
    } catch (error) {
      console.error("Failed to fetch or process market data from AI:", error);
      // Return an empty array to prevent the client from crashing.
      return { prices: [] };
    }
  }
);
