import type { RecipeExtractionResult, Ingredient, Instruction } from '../types/recipe';

const EXTRACTION_PROMPT = `You are a recipe extraction assistant. Analyze this image of a recipe and extract the following information in JSON format:

{
  "name": "Recipe name",
  "description": "Brief description of the dish",
  "servings": "Number of servings (e.g., '4 servings')",
  "prepTime": "Preparation time (e.g., '15 minutes')",
  "cookTime": "Cooking time (e.g., '30 minutes')",
  "totalTime": "Total time (e.g., '45 minutes')",
  "cuisine": "Type of cuisine (e.g., 'Italian', 'Mexican', 'American')",
  "category": "Meal category (e.g., 'Main Dish', 'Dessert', 'Appetizer', 'Breakfast', 'Soup', 'Salad', 'Side Dish')",
  "tags": ["array", "of", "relevant", "tags"],
  "ingredients": [
    {
      "name": "ingredient name",
      "amount": "quantity (e.g., '2', '1/2')",
      "unit": "unit of measurement (e.g., 'cups', 'tablespoons', 'pounds')",
      "notes": "optional notes like 'diced' or 'room temperature'"
    }
  ],
  "instructions": [
    {
      "step": 1,
      "text": "First instruction step"
    }
  ],
  "notes": "Any additional notes, tips, or variations mentioned"
}

Important guidelines:
- Extract ALL ingredients mentioned, even if amounts are vague
- Number each instruction step sequentially
- If information is not available, use null for that field
- Keep ingredient notes separate from the ingredient name
- Preserve the original measurements (don't convert units)
- Return ONLY valid JSON, no additional text`;

export async function extractRecipeFromImage(
  imageBase64: string,
  apiKey: string
): Promise<RecipeExtractionResult> {
  try {
    // Remove data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: getMediaType(imageBase64),
                  data: base64Data
                }
              },
              {
                type: 'text',
                text: EXTRACTION_PROMPT
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.content[0]?.text;

    if (!content) {
      throw new Error('No response content from API');
    }

    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not find JSON in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate and transform the response
    const recipe = {
      name: parsed.name || 'Untitled Recipe',
      description: parsed.description || undefined,
      servings: parsed.servings || undefined,
      prepTime: parsed.prepTime || undefined,
      cookTime: parsed.cookTime || undefined,
      totalTime: parsed.totalTime || undefined,
      cuisine: parsed.cuisine || undefined,
      category: parsed.category || undefined,
      tags: Array.isArray(parsed.tags) ? parsed.tags : undefined,
      ingredients: validateIngredients(parsed.ingredients),
      instructions: validateInstructions(parsed.instructions),
      notes: parsed.notes || undefined,
      imageData: imageBase64
    };

    return {
      success: true,
      recipe,
      rawResponse: content
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      rawResponse: undefined
    };
  }
}

function getMediaType(base64String: string): string {
  if (base64String.startsWith('data:image/png')) return 'image/png';
  if (base64String.startsWith('data:image/gif')) return 'image/gif';
  if (base64String.startsWith('data:image/webp')) return 'image/webp';
  return 'image/jpeg'; // Default to JPEG
}

function validateIngredients(ingredients: unknown): Ingredient[] {
  if (!Array.isArray(ingredients)) return [];

  return ingredients.map((ing: Record<string, unknown>) => ({
    name: String(ing.name || ''),
    amount: String(ing.amount || ''),
    unit: String(ing.unit || ''),
    notes: ing.notes ? String(ing.notes) : undefined
  })).filter(ing => ing.name.trim() !== '');
}

function validateInstructions(instructions: unknown): Instruction[] {
  if (!Array.isArray(instructions)) return [];

  return instructions.map((inst: Record<string, unknown>, index: number) => ({
    step: typeof inst.step === 'number' ? inst.step : index + 1,
    text: String(inst.text || '')
  })).filter(inst => inst.text.trim() !== '');
}

// Create a thumbnail from the original image
export function createThumbnail(imageBase64: string, maxSize: number = 200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageBase64;
  });
}
