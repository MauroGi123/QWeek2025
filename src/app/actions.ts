'use server';

export type ValidateTobaccoBoxFeaturesOutput = {
  correctFeatures: string[];
  incorrectFeatures: string[];
  missingFeatures: string[];
};

const correctFeatureList = [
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
  'Moho',
];

export async function validateFeaturesAction(
  submittedFeatures: string[]
): Promise<ValidateTobaccoBoxFeaturesOutput> {
  const filteredFeatures = submittedFeatures.filter(
    (feature) => feature && feature.trim() !== ''
  );
  
  const lowerCaseCorrectFeatures = correctFeatureList.map(f => f.toLowerCase());
  const lowerCaseSubmittedFeatures = filteredFeatures.map(f => f.toLowerCase());

  const correctFeatures: string[] = [];
  const incorrectFeatures: string[] = [];
  
  const submittedSet = new Set<string>();

  filteredFeatures.forEach((originalFeature, index) => {
    const submitted = lowerCaseSubmittedFeatures[index];
    if (lowerCaseCorrectFeatures.includes(submitted)) {
      if (!submittedSet.has(submitted)) {
        correctFeatures.push(originalFeature);
        submittedSet.add(submitted);
      }
    } else {
      incorrectFeatures.push(originalFeature);
    }
  });

  const missingFeatures = correctFeatureList.filter(
    (feature) => !submittedSet.has(feature.toLowerCase())
  );

  return {
    correctFeatures,
    incorrectFeatures,
    missingFeatures,
  };
}
