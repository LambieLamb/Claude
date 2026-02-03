import { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

interface ApiKeyInputProps {
  onApiKeySet: (key: string) => void;
}

const API_KEY_STORAGE_KEY = 'recipe-snap-api-key';

export function ApiKeyInput({ onApiKeySet }: ApiKeyInputProps) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (savedKey) {
      setApiKey(savedKey);
      setIsSaved(true);
      onApiKeySet(savedKey);
    }
  }, [onApiKeySet]);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKey.trim());
      setIsSaved(true);
      onApiKeySet(apiKey.trim());
    }
  };

  const handleClear = () => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey('');
    setIsSaved(false);
    onApiKeySet('');
  };

  return (
    <div className="api-key-input">
      <div className="api-key-header">
        <Key size={20} />
        <h3>Anthropic API Key</h3>
      </div>

      <p className="api-key-description">
        Enter your Anthropic API key to enable recipe extraction.
        Your key is stored locally on your device.
      </p>

      <div className="api-key-field">
        <input
          type={showKey ? 'text' : 'password'}
          value={apiKey}
          onChange={e => {
            setApiKey(e.target.value);
            setIsSaved(false);
          }}
          placeholder="sk-ant-api..."
        />
        <button
          className="toggle-visibility"
          onClick={() => setShowKey(!showKey)}
          type="button"
        >
          {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {isSaved ? (
        <div className="api-key-status saved">
          <Check size={16} />
          <span>API key saved</span>
          <button className="clear-btn" onClick={handleClear}>Clear</button>
        </div>
      ) : apiKey.trim() ? (
        <button className="save-key-btn" onClick={handleSave}>
          Save API Key
        </button>
      ) : null}

      <div className="api-key-help">
        <AlertCircle size={14} />
        <span>
          Get your API key from{' '}
          <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">
            console.anthropic.com
          </a>
        </span>
      </div>
    </div>
  );
}

export function getStoredApiKey(): string | null {
  return localStorage.getItem(API_KEY_STORAGE_KEY);
}
