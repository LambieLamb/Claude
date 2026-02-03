import { Clock, Users, ChefHat } from 'lucide-react';
import type { Recipe } from '../types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: () => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  return (
    <div className="recipe-card" onClick={onClick}>
      <div className="recipe-card-image">
        {recipe.thumbnailData || recipe.imageData ? (
          <img
            src={recipe.thumbnailData || recipe.imageData}
            alt={recipe.name}
          />
        ) : (
          <div className="recipe-card-placeholder">
            <ChefHat size={32} />
          </div>
        )}
      </div>

      <div className="recipe-card-content">
        <h3 className="recipe-card-title">{recipe.name}</h3>

        {recipe.description && (
          <p className="recipe-card-description">{recipe.description}</p>
        )}

        <div className="recipe-card-meta">
          {recipe.totalTime && (
            <span className="meta-item">
              <Clock size={14} />
              {recipe.totalTime}
            </span>
          )}
          {recipe.servings && (
            <span className="meta-item">
              <Users size={14} />
              {recipe.servings}
            </span>
          )}
        </div>

        {recipe.category && (
          <span className="recipe-card-category">{recipe.category}</span>
        )}
      </div>
    </div>
  );
}
