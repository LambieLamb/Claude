import { useState } from 'react';
import { ArrowLeft, Clock, Users, Trash2, Edit2, Check, X } from 'lucide-react';
import type { Recipe } from '../types/recipe';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
  onDelete: (id: number) => void;
  onUpdate: (id: number, updates: Partial<Recipe>) => void;
}

export function RecipeDetail({ recipe, onBack, onDelete, onUpdate }: RecipeDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedRecipe, setEditedRecipe] = useState(recipe);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSave = () => {
    if (recipe.id) {
      onUpdate(recipe.id, editedRecipe);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (recipe.id) {
      onDelete(recipe.id);
    }
  };

  return (
    <div className="recipe-detail">
      <header className="detail-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={24} />
        </button>

        <div className="header-actions">
          {isEditing ? (
            <>
              <button className="action-btn save" onClick={handleSave}>
                <Check size={20} />
              </button>
              <button className="action-btn cancel" onClick={() => {
                setEditedRecipe(recipe);
                setIsEditing(false);
              }}>
                <X size={20} />
              </button>
            </>
          ) : (
            <>
              <button className="action-btn" onClick={() => setIsEditing(true)}>
                <Edit2 size={20} />
              </button>
              <button className="action-btn delete" onClick={() => setShowDeleteConfirm(true)}>
                <Trash2 size={20} />
              </button>
            </>
          )}
        </div>
      </header>

      {recipe.imageData && (
        <div className="detail-image">
          <img src={recipe.imageData} alt={recipe.name} />
        </div>
      )}

      <div className="detail-content">
        {isEditing ? (
          <input
            type="text"
            className="edit-title"
            value={editedRecipe.name}
            onChange={e => setEditedRecipe({ ...editedRecipe, name: e.target.value })}
          />
        ) : (
          <h1 className="detail-title">{recipe.name}</h1>
        )}

        {(recipe.description || isEditing) && (
          isEditing ? (
            <textarea
              className="edit-description"
              value={editedRecipe.description || ''}
              onChange={e => setEditedRecipe({ ...editedRecipe, description: e.target.value })}
              placeholder="Add a description..."
            />
          ) : (
            <p className="detail-description">{recipe.description}</p>
          )
        )}

        <div className="detail-meta">
          {recipe.prepTime && (
            <div className="meta-badge">
              <Clock size={16} />
              <span>Prep: {recipe.prepTime}</span>
            </div>
          )}
          {recipe.cookTime && (
            <div className="meta-badge">
              <Clock size={16} />
              <span>Cook: {recipe.cookTime}</span>
            </div>
          )}
          {recipe.totalTime && (
            <div className="meta-badge">
              <Clock size={16} />
              <span>Total: {recipe.totalTime}</span>
            </div>
          )}
          {recipe.servings && (
            <div className="meta-badge">
              <Users size={16} />
              <span>{recipe.servings}</span>
            </div>
          )}
        </div>

        {recipe.tags && recipe.tags.length > 0 && (
          <div className="detail-tags">
            {recipe.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        )}

        <section className="detail-section">
          <h2>Ingredients</h2>
          <ul className="ingredients-list">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index} className="ingredient-item">
                <span className="ingredient-amount">
                  {ingredient.amount} {ingredient.unit}
                </span>
                <span className="ingredient-name">{ingredient.name}</span>
                {ingredient.notes && (
                  <span className="ingredient-notes">({ingredient.notes})</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="detail-section">
          <h2>Instructions</h2>
          <ol className="instructions-list">
            {recipe.instructions.map((instruction) => (
              <li key={instruction.step} className="instruction-item">
                <span className="instruction-step">{instruction.step}</span>
                <p className="instruction-text">{instruction.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {recipe.notes && (
          <section className="detail-section">
            <h2>Notes</h2>
            <p className="detail-notes">{recipe.notes}</p>
          </section>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Delete Recipe?</h3>
            <p>Are you sure you want to delete "{recipe.name}"? This cannot be undone.</p>
            <div className="modal-actions">
              <button className="modal-btn secondary" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </button>
              <button className="modal-btn danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
