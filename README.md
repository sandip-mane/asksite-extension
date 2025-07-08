# AskSite Browser Extension

AskSite is a modern browser extension that allows you to ask questions about any website using AI. It uses advanced AI models (ChatGPT, Gemini, or Claude) to directly analyze websites and provide accurate answers based on the site's content.

## Features

- **🤖 AI-Powered Q&A**: Ask questions about any website and get intelligent answers
- **🎯 Multi-Model Support**: Choose between ChatGPT, Gemini, and Claude AI models  
- **🔑 Multiple API Keys**: Configure API keys for multiple models simultaneously
- **🌐 Direct AI Analysis**: AI models analyze websites directly without manual crawling
- **🔧 Cross-Browser**: Works on both Chrome and Firefox
- **⚙️ Advanced Settings**: Collapsible settings with answer style preferences
- **⚡ Fast & Reliable**: No CORS issues or authentication barriers
- **🎨 Modern UI**: Beautiful gradients, animations, and responsive design
- **📱 Dynamic Sizing**: Extension automatically resizes based on content

## Prerequisites

Before using AskSite, you'll need:

1. **OpenAI API Key** (for ChatGPT) - Get one from [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Google AI API Key** (for Gemini) - Get one from [Google AI Studio](https://makersuite.google.com/app/apikey)
3. **Anthropic API Key** (for Claude) - Get one from [Anthropic Console](https://console.anthropic.com/)

## Installation

### Development Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd asksite-extension
   yarn install
   ```

2. **Build the extension:**
   ```bash
   yarn build
   ```

### Installing in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from your project directory
5. The AskSite extension should now appear in your extensions list

### Installing in Firefox

1. **Build for Firefox:**
   ```bash
   yarn build:firefox
   ```

2. **Install temporarily:**
   - Open Firefox and go to `about:debugging`
   - Click "This Firefox"
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file from the `dist` folder

3. **Install permanently:**
   - Package the extension: `web-ext build --source-dir=dist`
   - Install the generated `.xpi` file from the `web-ext-artifacts` folder

## Usage

### First Time Setup

1. Click the AskSite extension icon in your browser toolbar
2. Click to expand the "API Keys" section
3. Enter API keys for any combination of ChatGPT, Gemini, or Claude (at least one required)
4. Select your default AI model from available options
5. Click "Get Started"

### Asking Questions

1. Navigate to any website
2. Click the AskSite extension icon
3. Type your question in the search box
4. Click "Ask Question"
5. Wait for the AI to crawl the site and provide an answer

### Managing Settings

1. Click the AskSite extension icon
2. Click the "Settings" button in the top right
3. Toggle answer style preference (brief/detailed)
4. Change your default AI model
5. Expand "API Keys" section to update any API keys
6. Click "Save Settings"

## Development

### Available Scripts

- `yarn dev` - Start development mode with file watching
- `yarn build` - Build for production
- `yarn build:chrome` - Build for Chrome (same as `yarn build`)
- `yarn build:firefox` - Build for Firefox with web-ext

### Project Structure

```
asksite-extension/
├── src/
│   ├── popup/           # Extension popup UI
│   ├── background/      # Background script
│   ├── content/         # Content scripts
│   ├── components/      # React components
│   └── utils/           # Utility functions
├── dist/                # Built extension files
├── manifest.json        # Extension manifest
└── webpack.config.js    # Webpack configuration
```

### Key Components

- **App.js**: Main application component with routing logic
- **Setup.js**: Initial setup flow for API keys
- **Search.js**: Main search interface
- **Settings.js**: Settings management interface
- **crawler.js**: Domain crawling utilities
- **ai.js**: AI API integration
- **storage.js**: Chrome storage utilities

## API Integration

### ChatGPT Integration
Uses OpenAI's GPT-3.5-turbo model via the `/v1/chat/completions` endpoint.

### Gemini Integration
Uses Google's Gemini 2.0 Flash model via the `/v1beta/models/gemini-2.0-flash:generateContent` endpoint (supports free API usage).

### Claude Integration
Uses Anthropic's Claude 3 Haiku model via the `/v1/messages` endpoint.

## Limitations

- **AI Model Capabilities**: Limited by the web browsing capabilities of each AI service
- **Rate Limits**: Subject to API rate limits of chosen AI service
- **API Costs**: Usage may incur costs depending on your API plan

## Troubleshooting

### Common Issues

1. **"API key not found"**: Check your settings and ensure API key is properly set for your selected model
2. **"An error occurred"**: The AI service may be temporarily unavailable or rate limited
3. **Extension not loading**: Ensure you've built the project and loaded the `dist` folder
4. **Slow responses**: Some AI models may take longer to analyze complex websites

### Development Issues

1. **Build errors**: Run `yarn install` to ensure all dependencies are installed
2. **Chrome extension not updating**: Reload the extension in `chrome://extensions/`
3. **Firefox installation fails**: Ensure you're using the correct manifest version

## Security Notes

- API keys are stored locally in browser storage
- No data is sent to external servers except AI API calls
- Content crawling respects robots.txt when possible
- All network requests are made from the extension context

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test in both Chrome and Firefox
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and feature requests, please create an issue in the project repository.