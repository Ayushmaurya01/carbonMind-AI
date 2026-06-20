/**
 * Carbon Footprint Calculations Utility
 * Emission factors based on standard EPA and IPCC greenhouse gas metrics (expressed in kg CO2e).
 */

export const getFoodEmissionFactor = (pref) => {
  switch (pref) {
    case 'vegan': return 2.5;       // kg CO2e / day
    case 'vegetarian': return 3.8;  // kg CO2e / day
    case 'fish': return 5.4;        // kg CO2e / day
    case 'omnivore': return 7.2;    // kg CO2e / day
    case 'heavy-meat': return 10.5; // kg CO2e / day
    default: return 5.0;
  }
};

export const getWasteEmissionFactor = (freq) => {
  switch (freq) {
    case 'none': return 0.5;   // kg CO2e / day (recycles + composts everything)
    case 'low': return 1.5;    // kg CO2e / day (recycles frequently)
    case 'medium': return 2.8; // kg CO2e / day (average trash bag weekly)
    case 'high': return 4.5;   // kg CO2e / day (multiple trash bags weekly)
    default: return 2.5;
  }
};

/**
 * Calculates individual monthly carbon emissions for transport, energy, water, food, and waste.
 * @param {Object} inputs - User questionnaire results.
 */
export const calculateCategoryEmissions = (inputs) => {
  const transportDistance = Number(inputs.transportDistance || 0);
  const electricityKwh = Number(inputs.electricityKwh || 0);
  const waterGallons = Number(inputs.waterGallons || 0);
  const foodPreference = inputs.foodPreference || 'omnivore';
  const wasteFrequency = inputs.wasteFrequency || 'medium';

  // Coeffs mapping:
  // Transport: 0.21kg CO2e per mile/km * 30 days
  const transport = Math.round(transportDistance * 0.21 * 30);
  
  // Electricity: 0.45kg CO2e per kWh
  const electricity = Math.round(electricityKwh * 0.45);
  
  // Water: 0.005kg CO2e per gallon * 30 days
  const water = Math.round(waterGallons * 0.005 * 30);
  
  // Food: daily rate * 30 days
  const food = Math.round(getFoodEmissionFactor(foodPreference) * 30);
  
  // Waste: daily rate * 30 days
  const waste = Math.round(getWasteEmissionFactor(wasteFrequency) * 30);

  return {
    transport,
    electricity,
    water,
    food,
    waste
  };
};

/**
 * Calculate Sustainability Score on a scale from 10 to 100.
 * Decays as emissions increase, setting 100 as the ideal zero footprint.
 * @param {number} totalEmissions - The monthly emissions sum (kg CO2e).
 */
export const calculateSustainabilityScore = (totalEmissions) => {
  if (totalEmissions <= 0) return 100;
  // An average citizen emitting 1200kg will secure a score around 52.
  const score = Math.max(10, Math.min(100, Math.round(100 - (totalEmissions / 25))));
  return score;
};
