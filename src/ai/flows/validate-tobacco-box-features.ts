'use server';

/**
 * @fileOverview Validates employee-submitted features of a tobacco box against a pre-defined set of correct features using GenAI.
 *
 * - validateTobaccoBoxFeatures - A function that validates the features.
 * - ValidateTobaccoBoxFeaturesInput - The input type for the validateTobaccoBoxFeatures function.
 * - ValidateTobaccoBoxFeaturesOutput - The return type for the validateTobaccoBoxFeatures function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateTobaccoBoxFeaturesInputSchema = z.object({
  submittedFeatures: z
    .array(z.string())
    .describe('The features submitted by the employee.'),
});
export type ValidateTobaccoBoxFeaturesInput = z.infer<
  typeof ValidateTobaccoBoxFeaturesInputSchema
>;

const ValidateTobaccoBoxFeaturesOutputSchema = z.object({
  correctFeatures: z.array(z.string()).describe('The correctly identified features.'),
  incorrectFeatures: z
    .array(z.string())
    .describe('The incorrectly identified features.'),
  missingFeatures: z.array(z.string()).describe('The features that were missed.'),
});
export type ValidateTobaccoBoxFeaturesOutput = z.infer<
  typeof ValidateTobaccoBoxFeaturesOutputSchema
>;

export async function validateTobaccoBoxFeatures(
  input: ValidateTobaccoBoxFeaturesInput
): Promise<ValidateTobaccoBoxFeaturesOutput> {
  return validateTobaccoBoxFeaturesFlow(input);
}

const correctFeatures = [
  'Contenido de palo',
  'Humedad',
  'Contenido de PAN',
  'Degradación',
  'Tamaño',
  'Color',
  'Brillo',
  'Azúcares',
  'Nicotina',
  'Nitrosaminas',
  'Peso de la caja',
  'Caja en buen estado',
  'Estado',
  'Cantidad y color de flejes',
  'Cantidad de papeles',
  'Forma de la caja',
  'NTRM',
  'Moho'
];

const validateTobaccoBoxFeaturesPrompt = ai.definePrompt({
  name: 'validateTobaccoBoxFeaturesPrompt',
  input: {schema: ValidateTobaccoBoxFeaturesInputSchema},
  output: {schema: ValidateTobaccoBoxFeaturesOutputSchema},
  prompt: `You are an expert in tobacco box quality assurance. You are provided a list of features submitted by an employee. Compare this list to the list of known correct features, and determine which features are correct, incorrect, and missing from the employee\'s submission. The comparison must be case-insensitive.

Correct Features: ${correctFeatures.join(', ')}
Submitted Features: {{{submittedFeatures}}}

Output:
Correct Features: List only the features from the Submitted Features that are also found in the Correct Features.
Incorrect Features: List any invalid or nonsensical entries provided in Submitted Features that are not found in the Correct Features.
Missing Features: Features from the Correct Features list that were not included in the Submitted Features.

Ensure the output is a valid JSON object.
`,
});

const validateTobaccoBoxFeaturesFlow = ai.defineFlow(
  {
    name: 'validateTobaccoBoxFeaturesFlow',
    inputSchema: ValidateTobaccoBoxFeaturesInputSchema,
    outputSchema: ValidateTobaccoBoxFeaturesOutputSchema,
  },
  async input => {
    const {output} = await validateTobaccoBoxFeaturesPrompt(input);
    return output!;
  }
);
