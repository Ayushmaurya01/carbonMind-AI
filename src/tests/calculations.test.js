import { describe, it, expect } from 'vitest';
import { 
  getFoodEmissionFactor, 
  getWasteEmissionFactor, 
  calculateCategoryEmissions, 
  calculateSustainabilityScore 
} from '../utils/carbonCalculations';

describe('Carbon Footprint Calculation Suite', () => {
  
  describe('Dietary Emission Coefficients', () => {
    it('should retrieve correct daily emission weight for vegan preferences', () => {
      expect(getFoodEmissionFactor('vegan')).toBe(2.5);
    });

    it('should retrieve correct daily emission weight for heavy-meat preferences', () => {
      expect(getFoodEmissionFactor('heavy-meat')).toBe(10.5);
    });

    it('should fallback to average omnivore score if preferences key is unknown', () => {
      expect(getFoodEmissionFactor('unknown_pref')).toBe(5.0);
    });
  });

  describe('Waste Disposal Coefficients', () => {
    it('should retrieve low factor for committed recycling/composting', () => {
      expect(getWasteEmissionFactor('low')).toBe(1.5);
    });

    it('should retrieve high factor for standard large trash bags', () => {
      expect(getWasteEmissionFactor('high')).toBe(4.5);
    });
  });

  describe('Calculator Category Logic', () => {
    it('should calculate transport, electric, water, food, and waste weights correctly', () => {
      const sampleInputs = {
        transportDistance: 100, // 100 miles/km * 0.21 * 30 = 630 kg
        electricityKwh: 200,    // 200 kWh * 0.45 = 90 kg
        waterGallons: 50,       // 50 Gal * 0.005 * 30 = 7.5 (rounds to 8 kg)
        foodPreference: 'omnivore', // 7.2 * 30 = 216 kg
        wasteFrequency: 'medium'   // 2.8 * 30 = 84 kg
      };

      const result = calculateCategoryEmissions(sampleInputs);
      
      expect(result.transport).toBe(630);
      expect(result.electricity).toBe(90);
      expect(result.water).toBe(8);
      expect(result.food).toBe(216);
      expect(result.waste).toBe(84);
    });

    it('should handle missing inputs by defaulting to zero', () => {
      const emptyInputs = {};
      const result = calculateCategoryEmissions(emptyInputs);
      expect(result.transport).toBe(0);
      expect(result.electricity).toBe(0);
      expect(result.water).toBe(0);
    });
  });

  describe('Sustainability Eco Score Logic', () => {
    it('should return 100 for zero footprint emissions', () => {
      expect(calculateSustainabilityScore(0)).toBe(100);
      expect(calculateSustainabilityScore(-10)).toBe(100);
    });

    it('should decrease score proportionally as carbon footprint grows', () => {
      // 100 - (1000 / 25) = 100 - 40 = 60
      expect(calculateSustainabilityScore(1000)).toBe(60);
    });

    it('should respect minimum score floor boundary', () => {
      // Very high footprint should clamp score to 10
      expect(calculateSustainabilityScore(5000)).toBe(10);
    });
  });
});
