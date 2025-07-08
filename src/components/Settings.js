import React, { useState, useEffect } from 'react';
import { AI_MODELS } from '../utils/ai';
import { setStorageData, getStorageData } from '../utils/storage';
import './styles.css';

const Settings = ({ onClose }) => {
  const [selectedModel, setSelectedModel] = useState(AI_MODELS.CHATGPT);
  const [apiKeys, setApiKeys] = useState({
    [AI_MODELS.CHATGPT]: '',
    [AI_MODELS.GEMINI]: '',
    [AI_MODELS.CLAUDE]: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [containerHeight, setContainerHeight] = useState(550);
  const [detailedAnswers, setDetailedAnswers] = useState(false);
  const [apiKeysExpanded, setApiKeysExpanded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const model = await getStorageData('selectedModel');
      const chatgptKey = await getStorageData('chatgptApiKey');
      const geminiKey = await getStorageData('geminiApiKey');
      const claudeKey = await getStorageData('claudeApiKey');
      const detailed = await getStorageData('detailedAnswers');
      
      // Legacy support - check for old single API key
      const legacyKey = await getStorageData('apiKey');
      
      if (model) setSelectedModel(model);
      
      setApiKeys({
        [AI_MODELS.CHATGPT]: chatgptKey || (model === AI_MODELS.CHATGPT ? legacyKey : '') || '',
        [AI_MODELS.GEMINI]: geminiKey || (model === AI_MODELS.GEMINI ? legacyKey : '') || '',
        [AI_MODELS.CLAUDE]: claudeKey || (model === AI_MODELS.CLAUDE ? legacyKey : '') || ''
      });
      
      setDetailedAnswers(detailed || false);
    };
    
    loadSettings();
  }, []);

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

    if (!availableModels.includes(selectedModel)) {
      setSelectedModel(availableModels[0]);
    }

    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      await setStorageData('selectedModel', availableModels.includes(selectedModel) ? selectedModel : availableModels[0]);
      await setStorageData('chatgptApiKey', apiKeys[AI_MODELS.CHATGPT]);
      await setStorageData('geminiApiKey', apiKeys[AI_MODELS.GEMINI]);
      await setStorageData('claudeApiKey', apiKeys[AI_MODELS.CLAUDE]);
      await setStorageData('detailedAnswers', detailedAnswers);
      
      // Remove legacy API key
      await setStorageData('apiKey', '');
      
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError('Failed to save settings');
    }

    setIsLoading(false);
  };

  const handleDetailToggle = () => {
    setDetailedAnswers(!detailedAnswers);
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
        <h2>Settings</h2>
        <button onClick={onClose} className="close-button">
          ×
        </button>
      </div>
      
      <div className="content">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="answer-detail-toggle" onClick={handleDetailToggle}>
              <div className="toggle-info">
                <span className="toggle-label">Answer style</span>
                <span className="toggle-status">{detailedAnswers ? 'detailed' : 'brief'}</span>
              </div>
              <div className={`toggle-switch ${detailedAnswers ? 'active' : ''}`}>
                <div className="toggle-slider"></div>
              </div>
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
                Add API keys below to see available models
              </div>
            )}
          </div>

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

          {error && (
            <div className="error-card">
              <div className="error-content">{error}</div>
            </div>
          )}

          {success && (
            <div className="result-card" style={{ borderLeftColor: '#4caf50' }}>
              <div className="result-header">
                <span className="result-icon">✅</span>
                <h3 className="result-title">Success</h3>
              </div>
              <div className="result-content">Settings saved successfully!</div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="submit-button"
          >
            {isLoading && <span className="loading-spinner"></span>}
            {isLoading ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;