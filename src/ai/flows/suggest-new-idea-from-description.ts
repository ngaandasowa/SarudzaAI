'use server';
/**
 * @fileOverview Suggests a new idea for a list based on a description.
 *
 * - suggestNewIdea - A function that suggests a new idea from description.
 * - SuggestNewIdeaInput - The input type for the suggestNewIdea function.
 * - SuggestNewIdeaOutput - The return type for the suggestNewIdea function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNewIdeaInputSchema = z.object({
  description: z.string().describe('The description to base the new idea on.'),
  existingIdeas: z.array(z.string()).describe('The existing ideas in the list.'),
});
export type SuggestNewIdeaInput = z.infer<typeof SuggestNewIdeaInputSchema>;

const SuggestNewIdeaOutputSchema = z.object({
  newIdea: z.string().describe('The suggested new idea.'),
});
export type SuggestNewIdeaOutput = z.infer<typeof SuggestNewIdeaOutputSchema>;

export async function suggestNewIdea(input: SuggestNewIdeaInput): Promise<SuggestNewIdeaOutput> {
  return suggestNewIdeaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNewIdeaPrompt',
  input: {schema: SuggestNewIdeaInputSchema},
  output: {schema: SuggestNewIdeaOutputSchema},
  prompt: `Given the following description: {{{description}}}, and the following existing ideas: {{{existingIdeas}}}, suggest a new idea that fits the description and is not already in the list.`,
});

const suggestNewIdeaFlow = ai.defineFlow(
  {
    name: 'suggestNewIdeaFlow',
    inputSchema: SuggestNewIdeaInputSchema,
    outputSchema: SuggestNewIdeaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
