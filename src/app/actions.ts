
'use server';

import {
  suggestPlanetPlacement,
  type SuggestPlanetPlacementInput,
  type SuggestPlanetPlacementOutput,
} from '@/ai/flows/suggest-planet-placement';

export async function getPlanetSuggestion(
  input: SuggestPlanetPlacementInput
): Promise<SuggestPlanetPlacementOutput | { error: string }> {
  try {
    // In a real application, you might add authentication or validation here.
    const result = await suggestPlanetPlacement(input);
    return result;
  } catch (error) {
    console.error('Error in getPlanetSuggestion action:', error);
    return { error: 'An unexpected error occurred. Please try again later.' };
  }
}
