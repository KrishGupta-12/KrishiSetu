'use server';
/**
 * @fileOverview A Genkit flow to fetch real-time Mandi (market) prices for agricultural commodities.
 *
 * - getMarketData - A function that fetches market data and provides a price forecast.
 * - MarketDataInput - The input type for the getMarketData function.
 * - MarketDataOutput - The return type for the getMarketData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const MarketDataInputSchema = z.object({
  unitPrice: z.number().optional().describe("The farmer's selling price per unit."),
  unitSize: z.number().optional().describe("The size of the unit in kg."),
  market: z.string().optional().describe("The market to fetch data for (e.g., 'Pune', 'Nashik'). Defaults to 'Pune'."),
});
export type MarketDataInput = z.infer<typeof MarketDataInputSchema>;

const PriceInfoSchema = z.object({
  commodity: z.string().describe('The name of the commodity, e.g., "Tomatoes".'),
  min_price: z.number().describe('The minimum price observed in the market.'),
  max_price: z.number().describe('The maximum price observed in the market.'),
  modal_price: z.number().describe('The most frequently observed price in the market.'),
  forecast: z.enum(['up', 'down', 'stable']).describe('A simple price forecast for the next period.'),
  price_difference_percentage: z.number().optional().describe('The percentage difference between the farmer\'s price and the modal market price per kg.'),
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
    description: 'Fetches the latest agricultural commodity prices from a specified market.',
    inputSchema: z.object({
      market: z.string().optional().default('Pune'),
    }),
    outputSchema: z.object({
      records: z.array(z.object({
        market: z.string(),
        commodity: z.string(),
        min_price: z.string(),
        max_price: z.string(),
        modal_price: z.string(),
      })),
    }),
  },
  async ({ market }) => {
    // In a real app, this would hit a live API endpoint.
    // For this demo, we're returning a larger, more realistic mock dataset
    // that resembles a real API response from data.gov.in.
    const mockApiData = {
      records: [
        // Pune Market Data
        { market: 'Pune', commodity: 'Tomatoes', min_price: '2000', max_price: '2500', modal_price: '2200' },
        { market: 'Pune', commodity: 'Corn', min_price: '700', max_price: '900', modal_price: '800' },
        { market: 'Pune', commodity: 'Wheat', min_price: '1750', max_price: '1850', modal_price: '1800' },
        { market: 'Pune', commodity: 'Onions', min_price: '1500', max_price: '2000', modal_price: '1700' },
        { market: 'Pune', commodity: 'Sugarcane', min_price: '280', max_price: '320', modal_price: '300' },
        { market: 'Pune', commodity: 'Potatoes', min_price: '1800', max_price: '2200', modal_price: '2000' },
        
        // Nashik Market Data
        { market: 'Nashik', commodity: 'Grapes', min_price: '4000', max_price: '6000', modal_price: '5500' },
        { market: 'Nashik', commodity: 'Onions', min_price: '1600', max_price: '2100', modal_price: '1800' },
        { market: 'Nashik', commodity: 'Tomatoes', min_price: '1900', max_price: '2400', modal_price: '2100' },
        { market: 'Nashik', commodity: 'Pomegranate', min_price: '7000', max_price: '9000', modal_price: '8000' },

        // Mumbai Market Data
        { market: 'Mumbai', commodity: 'Mangoes', min_price: '3000', max_price: '5000', modal_price: '4000' },
        { market: 'Mumbai', commodity: 'Onions', min_price: '1700', max_price: '2200', modal_price: '1900' },
        { market: 'Mumbai', commodity: 'Potatoes', min_price: '2000', max_price: '2400', modal_price: '2200' },
        { market: 'Mumbai', commodity: 'Tomatoes', min_price: '2200', max_price: '2800', modal_price: '2500' },
      ],
    };
    
    return {
      records: mockApiData.records.filter(record => record.market === market),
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
    Your task is to use the mandiPriceTool to fetch the latest commodity prices from the specified market (defaulting to Pune if not provided).
    The prices from the tool are per quintal (100 kg).
    Then, for each commodity, provide a simple price forecast ('up', 'down', or 'stable').
    
    Base your forecast on a simple mock logic:
    - If max_price is more than 20% higher than modal_price, forecast 'up'.
    - If min_price is more than 20% lower than modal_price, forecast 'down'.
    - Otherwise, forecast 'stable'.
    
    {{#if unitPrice}}
    Additionally, you have been given a farmer's price for a specific commodity.
    The farmer's price per unit is {{unitPrice}} and the unit size is {{unitSize}} kg.
    First, calculate the farmer's price per kg.
    Then, for the relevant commodity in the tool's response, calculate the percentage difference between the farmer's per-kg price and the modal market price per kg.
    The formula is: ((farmer_price_per_kg - modal_price_per_kg) / modal_price_per_kg) * 100, where the modal_price_per_kg is modal_price / 100.
    Set this value in the 'price_difference_percentage' field for that commodity.
    Round the result to a whole number.
    {{/if}}

    IMPORTANT: Do not perform any conversions on the main price values (min_price, max_price, modal_price) in the final output array.
    Return the prices from the tool as they are, but convert them to numbers. The per-kg conversion for the main list will be handled later.
  `,
});

const mandiPriceFlow = ai.defineFlow(
  {
    name: 'mandiPriceFlow',
    inputSchema: MarketDataInputSchema,
    outputSchema: MarketDataOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      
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
