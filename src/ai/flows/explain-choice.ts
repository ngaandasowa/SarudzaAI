'use server';
/**
 * @fileOverview Explains why a particular choice was made from a list.
 *
 * - explainChoice - A function that generates an explanation for a choice.
 * - ExplainChoiceInput - The input type for the explainChoice function.
 * - ExplainChoiceOutput - The return type for the explainChoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainChoiceInputSchema = z.object({
  listName: z.string().describe('The name or description of the list of options.'),
  options: z.array(z.string()).describe('The full list of options that were available.'),
  choice: z.string().describe('The specific item that was chosen from the list.'),
});
export type ExplainChoiceInput = z.infer<typeof ExplainChoiceInputSchema>;

const ExplainChoiceOutputSchema = z.object({
  explanation: z.string().describe('A short, fun, and creative explanation for why the choice was made.'),
});
export type ExplainChoiceOutput = z.infer<typeof ExplainChoiceOutputSchema>;

export async function explainChoice(input: ExplainChoiceInput): Promise<ExplainChoiceOutput> {
  return explainChoiceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainChoicePrompt',
  input: {schema: ExplainChoiceInputSchema},
  output: {schema: ExplainChoiceOutputSchema},
  prompt: `You are SarudzaAI, a fun and slightly quirky AI that helps people make decisions.
A user was presented with a list of options titled "{{listName}}" and they rolled the dice. The result was "{{choice}}".

The full list of options was:
{{#each options}}
- {{{this}}}
{{/each}}

Your task is to provide a short, creative, and friendly explanation for why "{{choice}}" is an excellent suggestion in this context. Be imaginative! Don't just state the obvious. Make it sound like a fun justification. Keep it to 1-3 sentences.
`,
});

const explainChoiceFlow = ai.defineFlow(
  {
    name: 'explainChoiceFlow',
    inputSchema: ExplainChoiceInputSchema,
    outputSchema: ExplainChoiceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
