'use server';

import { validateTobaccoBoxFeatures, type ValidateTobaccoBoxFeaturesInput, type ValidateTobaccoBoxFeaturesOutput } from '@/ai/flows/validate-tobacco-box-features';

export async function validateFeaturesAction(
  submittedFeatures: string[]
): Promise<ValidateTobaccoBoxFeaturesOutput> {
  const filteredFeatures = submittedFeatures.filter((feature) => feature && feature.trim() !== '');
  const input: ValidateTobaccoBoxFeaturesInput = {
    submittedFeatures: filteredFeatures,
  };

  try {
    const result = await validateTobaccoBoxFeatures(input);
    return result;
  } catch (error) {
    console.error("Error validating features:", error);
    throw new Error('Failed to validate features with AI.');
  }
}
