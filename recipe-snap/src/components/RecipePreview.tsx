import { Check, X, Edit2, Loader2 } from 'lucide-react';
import type { Recipe } from '../types/recipe';

interface RecipePreviewProps {
  recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;
  isLoading: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
  onEdit: (updates: Partial<Recipe>) => void;
}

export function RecipePreview({
  recipe,
  isLoading,
  error,
  onConfirm,
  onCancel,
  onEdit
}: RecipePreviewProps) {
  if (isLoading) {
    return (
      <div className="recipe-preview loading">
        <div className="loading-content">
          <Loader2 className="spinner" size={48} />
          <h2>Analyzing Recipe...</h2>
          <p>This may take a few seconds</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="recipe-preview error">
        <div className="error-content">
          <X size={48} className="error-icon" />
          <h2>Could Not Extract Recipe</h2>
          <p>{error}</p>
          <button className="preview-btn primary" onClick={onCancel}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="recipe-preview">
      <header className="preview-header">
        <h2>Review Extracted Recipe</h2>
        <p>Please verify the information below is correct</p>
      </header>

      <div className="preview-content">
        {recipe.imageData && (
          <div className="preview-image">
            <img src={recipe.imageData} alt={recipe.name} />
          </div>
        )}

        <div className="preview-field">
          <label>Recipe Name</label>
          <input
            type="text"
            value={recipe.name}
            onChange={e => onEdit({ name: e.target.value })}
          />
        </div>

        {recipe.description && (
          <div className="preview-field">
            <label>Description</label>
            <textarea
              value={recipe.description}
              onChange={e => onEdit({ description: e.target.value })}
            />
          </div>
        )}

        <div className="preview-meta-grid">
          <div className="preview-field small">
            <label>Prep Time</label>
            <input
              type="text"
              value={recipe.prepTime || ''}
              onChange={e => onEdit({ prepTime: e.target.value })}
              placeholder="e.g., 15 min"
            />
          </div>
          <div className="preview-field small">
            <label>Cook Time</label>
            <input
              type="text"
              value={recipe.cookTime || ''}
              onChange={e => onEdit({ cookTime: e.target.value })}
              placeholder="e.g., 30 min"
            />
          </div>
          <div className="preview-field small">
            <label>Servings</label>
            <input
              type="text"
              value={recipe.servings || ''}
              onChange={e => onEdit({ servings: e.target.value })}
              placeholder="e.g., 4"
            />
          </div>
          <div className="preview-field small">
            <label>Category</label>
            <input
              type="text"
              value={recipe.category || ''}
              onChange={e => onEdit({ category: e.target.value })}
              placeholder="e.g., Main Dish"
            />
          </div>
        </div>

        <div className="preview-section">
          <h3>
            <Edit2 size={16} />
            Ingredients ({recipe.ingredients.length})
          </h3>
          <ul className="preview-ingredients">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx}>
                <span className="amount">{ing.amount} {ing.unit}</span>
                <span className="name">{ing.name}</span>
                {ing.notes && <span className="notes">({ing.notes})</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="preview-section">
          <h3>
            <Edit2 size={16} />
            Instructions ({recipe.instructions.length} steps)
          </h3>
          <ol className="preview-instructions">
            {recipe.instructions.map((inst) => (
              <li key={inst.step}>{inst.text}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="preview-actions">
        <button className="preview-btn secondary" onClick={onCancel}>
          <X size={20} />
          <span>Cancel</span>
        </button>
        <button className="preview-btn primary" onClick={onConfirm}>
          <Check size={20} />
          <span>Save Recipe</span>
        </button>
      </div>
    </div>
  );
}
