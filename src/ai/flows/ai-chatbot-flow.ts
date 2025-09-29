'use server';
/**
 * @fileOverview An AI agent that provides information about the KrishiSetu platform.
 *
 * - getChatbotResponse - A function that handles chatbot queries.
 * - ChatbotInput - The input type for the getChatbotResponse function.
 * - ChatbotOutput - The return type for the getChatbotResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatbotInputSchema = z.object({
  query: z.string().describe('The user\'s question about the KrishiSetu platform.'),
  language: z.string().describe('The language for the response (e.g., "English", "Hindi", "Marathi").'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  response: z.string().describe('The AI\'s helpful response in the requested language.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

export async function getChatbotResponse(input: ChatbotInput): Promise<ChatbotOutput> {
  return chatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: {schema: ChatbotInputSchema},
  output: {schema: ChatbotOutputSchema},
  prompt: `You are an AI assistant for KrishiSetu, a platform for farmers.
Your goal is to help users understand and use the platform's features.
Answer the user's query clearly and concisely in the requested language.

Platform Features:
- AI Crop Doctor: Farmers can upload a photo of a crop to get an AI-based diagnosis for diseases, pests, or nutrient deficiencies.
- Marketplace: Verified farmers can list their produce for sale. Buyers can browse these listings and send purchase inquiries directly to farmers.
- Farmer Verification: Farmers submit documents and photos to get a "Verified" status, which builds trust.
- Trust Score: A score for farmers based on their verification, transaction history, and buyer ratings. A higher score increases visibility and trust.
- Community Forum: A place for farmers to ask questions and share knowledge with each other and with agricultural experts.

User Query: {{{query}}}
Response Language: {{{language}}}

Provide a helpful response based on the feature descriptions above.
`,
});

const chatbotFlow = ai.defineFlow(
  {
    name: 'chatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
