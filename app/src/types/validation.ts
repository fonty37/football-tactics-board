// Pitch validation types for IFAB Law 1 compliance

export interface ValidationResult {
  isValid: boolean;
  standard: 'general' | 'international';
  checks: ValidationCheck[];
  errors: string[];
  warnings: string[];
  summary: string;
}

export interface ValidationCheck {
  id: string;
  category: string;
  name: string;
  passed: boolean;
  measured: number | string;
  expected: number | string;
  unit: string;
  tolerance?: number;
  message: string;
}

export interface PitchDimensions {
  width: number;  // in meters
  height: number; // in meters (length)
}

export type ValidationStandard = 'general' | 'international';

export interface ValidationCategory {
  name: string;
  checks: ValidationCheck[];
  passed: boolean;
}
