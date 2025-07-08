import React, { useState } from 'react';
import { AI_MODELS } from '../utils/ai';
import { setStorageData } from '../utils/storage';
import './styles.css';

const Setup = ({ onSetupComplete }) => {
  const [selectedModel, setSelectedModel] = useState(AI_MODELS.CHATGPT);
  const [apiKeys, setApiKeys] = useState({
    [AI_MODELS.CHATGPT]: '',
    [AI_MODELS.GEMINI]: '',
    [AI_MODELS.CLAUDE]: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [containerHeight, setContainerHeight] = useState(600);
  const [apiKeysExpanded, setApiKeysExpanded] = useState(false);

  const getAvailableModels = () => {
    return Object.keys(apiKeys).filter(model => apiKeys[model].trim() !== '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const availableModels = getAvailableModels();
    if (availableModels.length === 0) {
      setError('Please enter at least one API key');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await setStorageData('selectedModel', availableModels.includes(selectedModel) ? selectedModel : availableModels[0]);
      await setStorageData('chatgptApiKey', apiKeys[AI_MODELS.CHATGPT]);
      await setStorageData('geminiApiKey', apiKeys[AI_MODELS.GEMINI]);
      await setStorageData('claudeApiKey', apiKeys[AI_MODELS.CLAUDE]);
      onSetupComplete();
    } catch (err) {
      setError('Failed to save settings');
    }

    setIsLoading(false);
  };

  const handleApiKeyChange = (model, value) => {
    setApiKeys(prev => ({
      ...prev,
      [model]: value
    }));
  };

  const getModelDisplayName = (model) => {
    switch (model) {
      case AI_MODELS.CHATGPT: return 'ChatGPT';
      case AI_MODELS.GEMINI: return 'Gemini';
      case AI_MODELS.CLAUDE: return 'Claude';
      default: return model;
    }
  };

  const getProviderName = (model) => {
    switch (model) {
      case AI_MODELS.CHATGPT: return 'OpenAI';
      case AI_MODELS.GEMINI: return 'Google';
      case AI_MODELS.CLAUDE: return 'Anthropic';
      default: return '';
    }
  };

  const toggleApiKeys = () => {
    setApiKeysExpanded(!apiKeysExpanded);
  };

  return (
    <div className="container" style={{ height: containerHeight }}>
      <div className="header">
        <h2>Welcome to AskSite</h2>
      </div>
      
      <div className="content">
        <div className="setup-container">
          <h1 className="setup-title">🚀 Get Started</h1>
          <p className="setup-subtitle">
            Set up your AI model and API key to start asking questions about any website
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="collapsible-section">
              <div 
                className={`collapsible-header ${apiKeysExpanded ? 'expanded' : ''}`}
                onClick={toggleApiKeys}
              >
                <div>
                  <div className="collapsible-title">API Keys</div>
                  <div className="collapsible-subtitle">Configure your AI model API keys</div>
                </div>
                <span className={`collapsible-arrow ${apiKeysExpanded ? 'expanded' : ''}`}>
                  ▼
                </span>
              </div>
              <div className={`collapsible-content ${apiKeysExpanded ? 'expanded' : ''}`}>
                {Object.keys(apiKeys).map(model => (
                  <div key={model} className="form-group">
                    <label className="form-label">
                      {getModelDisplayName(model)} API Key ({getProviderName(model)}):
                    </label>
                    <input
                      className="form-input"
                      type="password"
                      value={apiKeys[model]}
                      onChange={(e) => handleApiKeyChange(model, e.target.value)}
                      placeholder={`Enter your ${getProviderName(model)} API key (optional)`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Default AI Model:</label>
              <select
                className="form-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {getAvailableModels().length > 0 ? (
                  getAvailableModels().map(model => (
                    <option key={model} value={model}>
                      {getModelDisplayName(model)}
                    </option>
                  ))
                ) : (
                  <>
                    <option value={AI_MODELS.CHATGPT}>ChatGPT</option>
                    <option value={AI_MODELS.GEMINI}>Gemini</option>
                    <option value={AI_MODELS.CLAUDE}>Claude</option>
                  </>
                )}
              </select>
              {getAvailableModels().length === 0 && (
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  Add API keys above to see available models
                </div>
              )}
            </div>

            {error && (
              <div className="error-card">
                <div className="error-content">{error}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="submit-button"
            >
              {isLoading && <span className="loading-spinner"></span>}
              {isLoading ? 'Setting up...' : 'Get Started'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Setup;