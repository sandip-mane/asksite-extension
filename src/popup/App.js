import React, { useState, useEffect } from 'react';
import Setup from '../components/Setup';
import Search from '../components/Search';
import Settings from '../components/Settings';
import { getStorageData } from '../utils/storage';
import '../components/styles.css';

const App = () => {
  const [isSetup, setIsSetup] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSetup = async () => {
      try {
        const selectedModel = await getStorageData('selectedModel');
        const chatgptKey = await getStorageData('chatgptApiKey');
        const geminiKey = await getStorageData('geminiApiKey');
        const claudeKey = await getStorageData('claudeApiKey');
        
        // Check for legacy API key
        const legacyKey = await getStorageData('apiKey');
        
        const hasAnyApiKey = chatgptKey || geminiKey || claudeKey || legacyKey;
        
        if (hasAnyApiKey && selectedModel) {
          setIsSetup(true);
        }
      } catch (error) {
        console.error('Error checking setup:', error);
      }
      setIsLoading(false);
    };

    checkSetup();
  }, []);

  const handleSetupComplete = () => {
    setIsSetup(true);
  };

  const handleOpenSettings = () => {
    setShowSettings(true);
  };

  const handleCloseSettings = () => {
    setShowSettings(false);
  };

  if (isLoading) {
    return (
      <div className="container" style={{ height: 300 }}>
        <div className="header">
          <h2>AskSite</h2>
        </div>
        <div className="content" style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '16px'
        }}>
          <span className="loading-spinner" style={{ marginRight: '8px' }}></span>
          Loading...
        </div>
      </div>
    );
  }

  if (showSettings) {
    return <Settings onClose={handleCloseSettings} />;
  }

  if (!isSetup) {
    return <Setup onSetupComplete={handleSetupComplete} />;
  }

  return <Search onOpenSettings={handleOpenSettings} />;
};

export default App;