import { useState, useEffect, useCallback } from 'react';
import { Plus, BookOpen, Settings, Search } from 'lucide-react';
import { ImageCapture } from './components/ImageCapture';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { RecipePreview } from './components/RecipePreview';
import { ApiKeyInput, getStoredApiKey } from './components/ApiKeyInput';
import { extractRecipeFromImage, createThumbnail } from './services/recipeExtractor';
import { db, addRecipe, getAllRecipes, deleteRecipe, updateRecipe } from './db/database';
import type { Recipe } from './types/recipe';
import './App.css';

type View = 'home' | 'capture' | 'preview' | 'detail' | 'settings';

function App() {
  const [view, setView] = useState<View>('home');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [extractedRecipe, setExtractedRecipe] = useState<Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'> | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | undefined>();
  const [apiKey, setApiKey] = useState<string>(getStoredApiKey() || '');
  const [searchQuery, setSearchQuery] = useState('');

  // Load recipes on mount
  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    const allRecipes = await getAllRecipes();
    setRecipes(allRecipes);
  };

  const handleImageCapture = useCallback(async (imageBase64: string) => {
    if (!apiKey) {
      setView('settings');
      alert('Please set your API key first');
      return;
    }

    setView('preview');
    setIsExtracting(true);
    setExtractionError(undefined);

    try {
      const result = await extractRecipeFromImage(imageBase64, apiKey);

      if (result.success && result.recipe) {
        // Create thumbnail
        const thumbnail = await createThumbnail(imageBase64);
        setExtractedRecipe({
          ...result.recipe,
          thumbnailData: thumbnail
        });
      } else {
        setExtractionError(result.error || 'Failed to extract recipe');
      }
    } catch (error) {
      setExtractionError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsExtracting(false);
    }
  }, [apiKey]);

  const handleSaveRecipe = useCallback(async () => {
    if (!extractedRecipe) return;

    try {
      await addRecipe(extractedRecipe);
      await loadRecipes();
      setExtractedRecipe(null);
      setView('home');
    } catch (error) {
      console.error('Failed to save recipe:', error);
      alert('Failed to save recipe. Please try again.');
    }
  }, [extractedRecipe]);

  const handleDeleteRecipe = useCallback(async (id: number) => {
    try {
      await deleteRecipe(id);
      await loadRecipes();
      setSelectedRecipe(null);
      setView('home');
    } catch (error) {
      console.error('Failed to delete recipe:', error);
    }
  }, []);

  const handleUpdateRecipe = useCallback(async (id: number, updates: Partial<Recipe>) => {
    try {
      await updateRecipe(id, updates);
      await loadRecipes();
      // Refresh selected recipe
      const updated = await db.recipes.get(id);
      if (updated) setSelectedRecipe(updated);
    } catch (error) {
      console.error('Failed to update recipe:', error);
    }
  }, []);

  const handleRecipeClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setView('detail');
  };

  const filteredRecipes = searchQuery
    ? recipes.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ingredients.some(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : recipes;

  return (
    <div className="app">
      {view === 'home' && (
        <>
          <header className="app-header">
            <h1>Recipe Snap</h1>
            <button className="settings-btn" onClick={() => setView('settings')}>
              <Settings size={22} />
            </button>
          </header>

          <div className="search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <main className="main-content">
            {recipes.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={64} />
                <h2>No recipes yet</h2>
                <p>Tap the + button to add your first recipe by taking a photo</p>
              </div>
            ) : filteredRecipes.length === 0 ? (
              <div className="empty-state">
                <Search size={64} />
                <h2>No matches found</h2>
                <p>Try a different search term</p>
              </div>
            ) : (
              <div className="recipe-grid">
                {filteredRecipes.map(recipe => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onClick={() => handleRecipeClick(recipe)}
                  />
                ))}
              </div>
            )}
          </main>

          <button className="fab" onClick={() => setView('capture')}>
            <Plus size={28} />
          </button>
        </>
      )}

      {view === 'capture' && (
        <ImageCapture
          onImageCapture={handleImageCapture}
          onCancel={() => setView('home')}
        />
      )}

      {view === 'preview' && (
        <RecipePreview
          recipe={extractedRecipe || {
            name: '',
            ingredients: [],
            instructions: []
          }}
          isLoading={isExtracting}
          error={extractionError}
          onConfirm={handleSaveRecipe}
          onCancel={() => {
            setExtractedRecipe(null);
            setExtractionError(undefined);
            setView('home');
          }}
          onEdit={(updates) => {
            if (extractedRecipe) {
              setExtractedRecipe({ ...extractedRecipe, ...updates });
            }
          }}
        />
      )}

      {view === 'detail' && selectedRecipe && (
        <RecipeDetail
          recipe={selectedRecipe}
          onBack={() => {
            setSelectedRecipe(null);
            setView('home');
          }}
          onDelete={handleDeleteRecipe}
          onUpdate={handleUpdateRecipe}
        />
      )}

      {view === 'settings' && (
        <div className="settings-page">
          <header className="settings-header">
            <button className="back-btn" onClick={() => setView('home')}>
              &larr; Back
            </button>
            <h2>Settings</h2>
          </header>

          <div className="settings-content">
            <ApiKeyInput onApiKeySet={setApiKey} />

            <div className="settings-section">
              <h3>About</h3>
              <p>Recipe Snap v1.0.0</p>
              <p>Capture recipes from photos using AI</p>
            </div>

            <div className="settings-section">
              <h3>Data</h3>
              <p>{recipes.length} recipes stored locally</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
