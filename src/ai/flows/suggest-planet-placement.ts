'use server';

/**
 * @fileOverview An AI agent for suggesting planet placements in a solar system.
 *
 * - suggestPlanetPlacement - A function that suggests appropriate distances for a new planet.
 * - SuggestPlanetPlacementInput - The input type for the suggestPlanetPlacement function.
 * - SuggestPlanetPlacementOutput - The return type for the suggestPlanetPlacement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPlanetPlacementInputSchema = z.object({
  existingPlanetDistances: z
    .array(z.number())
    .describe('Distances of existing planets from the sun.'),
  sunDistanceMax: z.number().describe('The max distance any planet can be from the sun.'),
  planetName: z.string().describe('Name of planet to place'),
});
export type SuggestPlanetPlacementInput = z.infer<typeof SuggestPlanetPlacementInputSchema>;

const SuggestPlanetPlacementOutputSchema = z.object({
  suggestedDistance: z
    .number()
    .describe('The suggested distance for the new planet from the sun.'),
  reasoning: z.string().describe('The reasoning behind the suggested placement.'),
});
export type SuggestPlanetPlacementOutput = z.infer<typeof SuggestPlanetPlacementOutputSchema>;

export async function suggestPlanetPlacement(
  input: SuggestPlanetPlacementInput
): Promise<SuggestPlanetPlacementOutput> {
  return suggestPlanetPlacementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPlanetPlacementPrompt',
  input: {schema: SuggestPlanetPlacementInputSchema},
  output: {schema: SuggestPlanetPlacementOutputSchema},
  prompt: `You are an expert in planetary placement within solar systems.

  Given the existing planet distances from the sun: {{{existingPlanetDistances}}},
  the maximum sun distance of planets: {{{sunDistanceMax}}},
  and the need to place the planet called: {{{planetName}}},
  suggest an appropriate distance from the sun for the new planet.

  Consider both visually pleasing arrangements and scientifically plausible orbital mechanics.
  Explain your reasoning for the suggested distance.
  Return a JSON object that can be parsed by Typescript.
  `,
});

const suggestPlanetPlacementFlow = ai.defineFlow(
  {
    name: 'suggestPlanetPlacementFlow',
    inputSchema: SuggestPlanetPlacementInputSchema,
    outputSchema: SuggestPlanetPlacementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
