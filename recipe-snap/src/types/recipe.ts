export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
  notes?: string;
}

export interface Instruction {
  step: number;
  text: string;
}

export interface Recipe {
  id?: number;
  name: string;
  description?: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  servings?: string;
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  cuisine?: string;
  category?: string;
  tags?: string[];
  imageData?: string; // Base64 encoded original image
  thumbnailData?: string; // Smaller base64 thumbnail
  source?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecipeExtractionResult {
  success: boolean;
  recipe?: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;
  error?: string;
  rawResponse?: string;
}
