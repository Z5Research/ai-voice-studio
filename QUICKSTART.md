# Quick Start Guide

## 1. Get Your DashScope API Key

1. Visit [DashScope Console](https://dashscope.console.aliyun.com/apiKey)
2. Create or log in to your Alibaba Cloud account
3. Generate an API key

## 2. Clone Your Voice

1. Visit [DashScope Voice Cloning](https://dashscope.console.aliyun.com/voice)
2. Upload audio samples (10-30 seconds recommended)
3. Wait for voice cloning to complete
4. Copy your voice ID (format: `cosyvoice-v3.5-flash-xxx`)

## 3. Start the Application

```bash
# Set environment
export DASHSCOPE_API_KEY=your-api-key

# Install and start
npm install
npm start
```

## 4. Add Your Voice

1. Open http://localhost:3097
2. Click "🎵 Voices"
3. Click "+ Add Voice"
4. Enter your voice ID and name
5. Click "Add Voice"

## 5. Create Content

1. Click "+ New Project"
2. Enter project name
3. Click on project card
4. Click "+ New Course"
5. Enter course title
6. Write your script
7. Select your voice
8. Click "Generate Speech"

## Pricing (DashScope)

| Model | Price | Speed | Quality |
|-------|-------|-------|---------|
| cosyvoice-v3.5-flash | ¥0.8/10k chars | Fast | Good |
| cosyvoice-v3-flash | ¥1.0/10k chars | Medium | Better |
| cosyvoice-v3.5-plus | ¥1.5/10k chars | Medium | Best |

## Support

- Issues: [GitHub Issues](https://github.com/your-username/ai-voice-studio/issues)
- Docs: [Wiki](https://github.com/your-username/ai-voice-studio/wiki)
