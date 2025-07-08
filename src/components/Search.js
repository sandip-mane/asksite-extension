import React, { useState, useEffect } from 'react';
import { getStorageData, setStorageData } from '../utils/storage';
import { callChatGPT, callGemini, callClaude, AI_MODELS } from '../utils/ai';
import './styles.css';

const Search = ({ onOpenSettings }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [currentUrl, setCurrentUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [containerHeight, setContainerHeight] = useState(400);
  const [detailedAnswers, setDetailedAnswers] = useState(false);

  const getCurrentTabInfo = () => {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        resolve({
          url: tabs[0].url,
          title: tabs[0].title
        });
      });
    });
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const autoResizeTextarea = (textarea) => {
    textarea.style.height = 'auto';
    const newHeight = Math.min(Math.max(textarea.scrollHeight, 60), 200);
    textarea.style.height = newHeight + 'px';
  };

  const adjustContainerHeight = () => {
    setTimeout(() => {
      const content = document.querySelector('.content');
      if (content) {
        // Get the actual height of all content by measuring each child
        let totalContentHeight = 0;
        const children = content.children;

        for (let child of children) {
          const rect = child.getBoundingClientRect();
          totalContentHeight += rect.height;
        }

        // Add margin/padding between elements
        const spacing = children.length > 1 ? (children.length - 1) * 20 : 0;
        totalContentHeight += spacing;

        const headerHeight = 80; // Header height
        const contentPadding = 40; // Content padding (20px * 2)
        const extraPadding = 20; // Extra space

        const newHeight = Math.min(
          Math.max(totalContentHeight + headerHeight + contentPadding + extraPadding, 400),
          window.innerHeight * 0.8
        );

        setContainerHeight(newHeight);
      }
    }, 150);
  };

  useEffect(() => {
    const textarea = document.querySelector('.question-field');
    if (textarea) {
      const handleInput = () => {
        autoResizeTextarea(textarea);
        adjustContainerHeight();
      };

      textarea.addEventListener('keydown', handleKeyDown);
      textarea.addEventListener('input', handleInput);

      // Initial resize
      autoResizeTextarea(textarea);

      return () => {
        textarea.removeEventListener('keydown', handleKeyDown);
        textarea.removeEventListener('input', handleInput);
      };
    }
  }, [question]);

  // Load detailed answers setting on component mount
  useEffect(() => {
    const loadSettings = async () => {
      const detailed = await getStorageData('detailedAnswers');
      setDetailedAnswers(detailed || false);
    };
    loadSettings();
  }, []);

  useEffect(() => {
    // Multiple attempts to ensure proper measurement after DOM updates
    setTimeout(() => adjustContainerHeight(), 50);
    setTimeout(() => adjustContainerHeight(), 200);
    setTimeout(() => adjustContainerHeight(), 500);
  }, [answer, error, sources]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError('');
    setAnswer('');
    setSources([]);
    setCurrentUrl('');

    try {
      const tabInfo = await getCurrentTabInfo();
      const domain = new URL(tabInfo.url).origin;
      setCurrentUrl(tabInfo.url);

      const selectedModel = await getStorageData('selectedModel');

      // Get the appropriate API key for the selected model
      let apiKey;
      if (selectedModel === AI_MODELS.CHATGPT) {
        apiKey = await getStorageData('chatgptApiKey');
      } else if (selectedModel === AI_MODELS.GEMINI) {
        apiKey = await getStorageData('geminiApiKey');
      } else if (selectedModel === AI_MODELS.CLAUDE) {
        apiKey = await getStorageData('claudeApiKey');
      }

      // Fallback to legacy API key if new keys not found
      if (!apiKey) {
        apiKey = await getStorageData('apiKey');
      }

      if (!apiKey) {
        throw new Error('API key not found for the selected model. Please check your settings.');
      }

      const promptInstruction = detailedAnswers
        ? "Please provide a comprehensive, detailed answer with explanations and examples."
        : "Please provide a concise, direct answer. Keep it brief and to the point.";

      const prompt = `Please visit and analyze this website: ${domain}

Question: ${question}

${promptInstruction}

Please base your answer on the actual content of the website at the domain provided above.

IMPORTANT: At the end of your response, please include a "Sources:" section listing the specific page titles and URLs you referenced, formatted as:
Sources:
- Page Title 1 (URL1)
- Page Title 2 (URL2)
- etc.`;

      let response;
      if (selectedModel === AI_MODELS.CHATGPT) {
        response = await callChatGPT(apiKey, prompt);
      } else if (selectedModel === AI_MODELS.GEMINI) {
        response = await callGemini(apiKey, prompt);
      } else if (selectedModel === AI_MODELS.CLAUDE) {
        response = await callClaude(apiKey, prompt);
      }

      // Parse the response to extract answer and sources
      const parsedResult = parseAIResponse(response);
      setAnswer(parsedResult.answer);
      setSources(parsedResult.sources);
      
      // Trigger height adjustment after answer is set
      setTimeout(() => adjustContainerHeight(), 200);
    } catch (err) {
      setError(err.message || 'An error occurred while processing your question');
      // Trigger height adjustment after error is set
      setTimeout(() => adjustContainerHeight(), 200);
    }

    setIsLoading(false);
  };

  const parseAIResponse = (response) => {
    // Look for "Sources:" section in the response
    const sourcesRegex = /Sources?\s*:\s*([\s\S]*?)(?:\n\n|$)/i;
    const match = response.match(sourcesRegex);
    
    let answer = response;
    let sources = [];
    
    if (match) {
      // Remove sources section from answer
      answer = response.replace(sourcesRegex, '').trim();
      
      // Parse sources
      const sourcesText = match[1];
      const sourceLines = sourcesText.split('\n').filter(line => line.trim());
      
      sources = sourceLines.map(line => {
        // Try to match patterns like:
        // - Title (URL)
        // - Title - URL
        // - Title: URL
        const patterns = [
          /^[\s\-\*]*(.+?)\s*\((.+?)\)\s*$/,  // Title (URL)
          /^[\s\-\*]*(.+?)\s*[-–]\s*(.+?)\s*$/,  // Title - URL
          /^[\s\-\*]*(.+?)\s*:\s*(.+?)\s*$/,   // Title: URL
          /^[\s\-\*]*(.+?)\s+(.+?)\s*$/        // Title URL (fallback)
        ];
        
        for (const pattern of patterns) {
          const match = line.match(pattern);
          if (match) {
            const title = match[1].trim();
            const url = match[2].trim();
            // Basic URL validation
            if (url.startsWith('http') || url.startsWith('www.')) {
              return { title, url: url.startsWith('http') ? url : `https://${url}` };
            }
          }
        }
        
        // If no pattern matches, treat the whole line as title
        return { title: line.replace(/^[\s\-\*]*/, '').trim(), url: currentUrl };
      }).filter(source => source.title); // Remove empty sources
    }
    
    return { answer, sources };
  };


  return (
    <div className="container" style={{ height: containerHeight }}>
      <div className="header">
        <h2>AskSite</h2>
        <button onClick={onOpenSettings} className="settings-btn">
          Settings
        </button>
      </div>


      <div className="content">
        <form onSubmit={handleSubmit}>
          <div className="question-container">
            <textarea
              className="question-field"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about this website..."
            />
            <div className="question-hint">⌘+Enter to search</div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="ask-button"
          >
            {isLoading && <span className="loading-spinner"></span>}
            {isLoading ? 'Searching...' : 'Ask Question'}
          </button>
        </form>

        {error && (
          <div className="error-card">
            <div className="result-header">
              <span className="error-icon">⚠️</span>
              <h3 className="result-title">Error</h3>
            </div>
            <div className="error-content">{error}</div>
          </div>
        )}

        {answer && (
          <div className="result-card">
            <div className="result-header">
              <span className="result-icon">💡</span>
              <h3 className="result-title">Answer</h3>
            </div>
            <div className="result-content">{answer}</div>
            {sources.length > 0 && (
              <div className="result-sources">
                <div className="sources-title">Sources</div>
                {sources.map((source, index) => (
                  <a
                    key={index}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-link"
                  >
                    {source.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;