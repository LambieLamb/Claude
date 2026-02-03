import Dexie, { type EntityTable } from 'dexie';
import type { Recipe } from '../types/recipe';

const db = new Dexie('RecipeSnapDB') as Dexie & {
  recipes: EntityTable<Recipe, 'id'>;
};

db.version(1).stores({
  recipes: '++id, name, category, cuisine, createdAt, updatedAt, *tags'
});

export { db };

// Helper functions for recipe operations
export async function addRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const now = new Date();
  const id = await db.recipes.add({
    ...recipe,
    createdAt: now,
    updatedAt: now
  } as Recipe);
  return id as number;
}

export async function updateRecipe(id: number, updates: Partial<Recipe>): Promise<void> {
  await db.recipes.update(id, {
    ...updates,
    updatedAt: new Date()
  });
}

export async function deleteRecipe(id: number): Promise<void> {
  await db.recipes.delete(id);
}

export async function getRecipe(id: number): Promise<Recipe | undefined> {
  return await db.recipes.get(id);
}

export async function getAllRecipes(): Promise<Recipe[]> {
  return await db.recipes.orderBy('createdAt').reverse().toArray();
}

export async function searchRecipes(query: string): Promise<Recipe[]> {
  const lowerQuery = query.toLowerCase();
  return await db.recipes
    .filter(recipe =>
      recipe.name.toLowerCase().includes(lowerQuery) ||
      recipe.description?.toLowerCase().includes(lowerQuery) ||
      recipe.tags?.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      recipe.ingredients.some(ing => ing.name.toLowerCase().includes(lowerQuery))
    )
    .toArray();
}

export async function getRecipesByCategory(category: string): Promise<Recipe[]> {
  return await db.recipes.where('category').equals(category).toArray();
}

export async function getRecipesByCuisine(cuisine: string): Promise<Recipe[]> {
  return await db.recipes.where('cuisine').equals(cuisine).toArray();
}
