'use server';
/**
 * @fileOverview Suggests an item from a list based on user-provided context.
 *
 * - suggestFromContext - A function that suggests an item based on context.
 * - SuggestFromContextInput - The input type for the suggestFromContext function.
 * - SuggestFromContextOutput - The return type for the suggestFromContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFromContextInputSchema = z.object({
  options: z.array(z.string()).describe('The full list of options that are available.'),
  context: z.string().describe('The user-provided context to help make a decision.'),
});
export type SuggestFromContextInput = z.infer<typeof SuggestFromContextInputSchema>;

const SuggestFromContextOutputSchema = z.object({
  suggestion: z.string().describe('The suggested item from the list.'),
});
export type SuggestFromContextOutput = z.infer<typeof SuggestFromContextOutputSchema>;

export async function suggestFromContext(input: SuggestFromContextInput): Promise<SuggestFromContextOutput> {
  return suggestFromContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFromContextPrompt',
  input: {schema: SuggestFromContextInputSchema},
  output: {schema: SuggestFromContextOutputSchema},
  prompt: `You are SarudzaAI, an AI that helps people make decisions.
A user needs help choosing from a list of options. Use the provided context to pick the best option for them.

The user's context is: "{{context}}"

The full list of options is:
{{#each options}}
- {{{this}}}
{{/each}}

Your task is to analyze the context and the options, and return the single best suggestion from the list.
`,
});

const suggestFromContextFlow = ai.defineFlow(
  {
    name: 'suggestFromContextFlow',
    inputSchema: SuggestFromContextInputSchema,
    outputSchema: SuggestFromContextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
