# AI Voice Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/your-username/ai-voice-studio)

**A lightweight, open-source AI voice synthesis management system**

Transform text into natural speech with organized project management, course editing, and batch audio generation capabilities.

---

## 🎯 Overview

AI Voice Studio is a self-hosted web application that simplifies the process of converting written content into professional audio. Built with simplicity and efficiency in mind, it provides an intuitive interface for managing voice synthesis projects at scale.

### Why AI Voice Studio?

- **🎙️ Clone Voice Support** - Use your own cloned voice for personalized audio content
- **📁 Project Organization** - Organize content into projects and courses for better management
- **⚡ Real-time Progress** - Track audio generation progress with live status updates
- **💾 Self-hosted** - Full control over your data and voice synthesis process
- **🔌 API-first** - RESTful API design for easy integration with existing workflows

---

## 🎨 Design Philosophy

### Simplicity First

We believe powerful tools don't need to be complicated. AI Voice Studio focuses on core functionality without unnecessary complexity:

- **Zero-configuration database** - SQLite for easy deployment
- **Clean REST API** - Intuitive endpoints for all operations
- **Minimal dependencies** - Only essential packages required

### Developer-Friendly

Every design decision prioritizes developer experience:

- **API-first architecture** - All features accessible via REST API
- **Extensible voice system** - Easily add new voice models
- **Clear documentation** - Comprehensive guides and examples

### Privacy-Focused

Your voice data and content stay on your servers:

- **Self-hosted** - No external data transmission
- **Local storage** - All audio files stored locally
- **API key control** - You manage your own API credentials

---

## 👥 Target Users

### Content Creators

- **YouTubers** - Generate voice-overs for videos
- **Podcasters** - Create consistent voice content
- **Course creators** - Produce educational audio materials
- **Audiobook producers** - Convert written content to audio

### Businesses

- **Training departments** - Create corporate training audio
- **Marketing teams** - Produce ad copy voice-overs
- **Customer support** - Generate IVR prompts and announcements

### Developers

- **App developers** - Add voice features to applications
- **Media companies** - Integrate with content pipelines
- **Automation engineers** - Build audio generation workflows

---

## ✨ Features

### Core Features

| Feature | Description |
|---------|-------------|
| 📁 **Project Management** | Organize content into logical projects |
| 📝 **Course Editor** | Write and edit scripts with word count tracking |
| 🎤 **Voice Selection** | Choose from multiple cloned voices |
| ⚡ **Batch Generation** | Generate multiple audio files efficiently |
| 📊 **Progress Tracking** | Real-time status updates during synthesis |
| 🔊 **Audio Preview** | Listen to generated audio directly in browser |
| ⬇️ **Download Center** | Export MP3 files for external use |

### Technical Features

- RESTful API design
- SQLite database (no external DB required)
- Python integration for DashScope TTS
- Progress polling system
- CORS support for cross-origin requests

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- Python 3.10+ with `dashscope` package
- DashScope API key

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/ai-voice-studio.git
cd ai-voice-studio

# Install Node.js dependencies
npm install

# Install Python dependencies
pip install dashscope

# Set your API key
export DASHSCOPE_API_KEY=your-api-key-here

# Start the server
npm start
```

The application will be available at `http://localhost:3097`

### Docker Deployment

```bash
# Build the image
docker build -t ai-voice-studio .

# Run the container
docker run -p 3097:3097 -e DASHSCOPE_API_KEY=your-api-key ai-voice-studio
```

---

## 📖 Usage Guide

### 1. Create a Project

Projects help organize related content:

1. Click **"+ New Project"** in the top-right corner
2. Enter a project name and optional description
3. Click **"Create"** to save

### 2. Add Courses

Courses represent individual pieces of content:

1. Click on a project card to enter
2. Click **"+ New Course"**
3. Enter a course title
4. Click **"Create"**

### 3. Write Script

Edit the course content:

1. Click **"Edit"** on a course
2. Write or paste your script (max 10,000 characters)
3. The word count updates in real-time

### 4. Select Voice

Choose your preferred voice:

1. Use the voice dropdown to select a cloned voice
2. Each voice has different pricing and quality options

### 5. Generate Audio

Create your audio file:

1. Click **"Save"** to preserve your changes
2. Click **"Generate Speech"** to start synthesis
3. Watch the progress bar update in real-time
4. Once complete, preview or download the MP3

---

## 🔧 API Reference

### Projects

```http
GET    /api/projects           # List all projects
POST   /api/projects           # Create a project
GET    /api/projects/:id       # Get project details
DELETE /api/projects/:id       # Delete a project
```

### Courses

```http
GET    /api/courses                    # List all courses
GET    /api/courses?project_id=xxx     # List courses by project
POST   /api/courses                    # Create a course
GET    /api/courses/:id                # Get course details
PUT    /api/courses/:id                # Update a course
DELETE /api/courses/:id                # Delete a course
GET    /api/courses/:id/status         # Get generation status
```

### Voices

```http
GET    /api/voices             # List available voices
POST   /api/voices             # Add a new voice
DELETE /api/voices/:id         # Remove a voice
```

### Generation

```http
POST   /api/generate/:courseId # Start audio generation
GET    /api/status/:taskId     # Check task status
```

### Audio

```http
GET    /api/audio/download/:filename  # Download audio file
```

### Example: Create and Generate

```bash
# Create a project
curl -X POST http://localhost:3097/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"My Podcast","description":"Weekly episodes"}'

# Create a course
curl -X POST http://localhost:3097/api/courses \
  -H "Content-Type: application/json" \
  -d '{"project_id":"proj_xxx","title":"Episode 1","script":"Welcome to my podcast..."}'

# Generate audio
curl -X POST http://localhost:3097/api/generate/course_xxx \
  -H "Content-Type: application/json" \
  -d '{"voice_id":"your-voice-id"}'

# Check status
curl http://localhost:3097/api/courses/course_xxx/status
```

---

## 🔮 Future Roadmap

### v0.2.0 - Enhanced Features

- [ ] Batch audio generation for entire projects
- [ ] Audio preview before generation
- [ ] Script templates library
- [ ] Export to video (audio + subtitles)

### v0.3.0 - Collaboration

- [ ] Multi-user support
- [ ] Role-based permissions
- [ ] Project sharing

### v0.4.0 - AI Integration

- [ ] AI-powered script generation
- [ ] Voice style adjustment
- [ ] Background music mixing

### v1.0.0 - Enterprise

- [ ] PostgreSQL support
- [ ] S3 storage integration
- [ ] Webhook notifications
- [ ] Analytics dashboard

---

## 💡 Value Proposition

### For Individuals

**Time Savings** - Convert hours of manual voice recording into automated batch processing. A 10,000-word script that would take 2+ hours to record can be generated in minutes.

**Consistency** - Maintain the same voice quality across all content without voice fatigue or variation.

**Cost Efficiency** - Pay only for what you use. DashScope pricing starts at ¥0.8 per 10,000 characters, making it affordable for personal projects.

### For Teams

**Collaboration Ready** - Organize content by project, assign courses to team members, and track progress centrally.

**Workflow Integration** - REST API enables integration with existing content pipelines, CMS systems, and automation tools.

**Scalability** - Generate hundreds of audio files with consistent quality, perfect for large-scale content operations.

### For Businesses

**Brand Consistency** - Use cloned voices to maintain brand identity across all audio content.

**Training at Scale** - Quickly produce corporate training materials, product demos, and customer support scripts.

**Compliance** - Self-hosted solution ensures data privacy and regulatory compliance.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Web Browser                           │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Single Page Application (Vanilla JS + HTML)    │   │
│  └──────────────────────┬──────────────────────────┘   │
└─────────────────────────┼───────────────────────────────┘
                          │ HTTP
                          ▼
┌─────────────────────────────────────────────────────────┐
│                 Express.js Server                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │ REST API │  │  SQLite  │  │  Python TTS Process  │  │
│  │ Routes   │  │ Database │  │  (DashScope SDK)     │  │
│  └──────────┘  └──────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │   DashScope API       │
              │   (Voice Synthesis)   │
              └───────────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | HTML/CSS/JavaScript | User interface |
| Backend | Express.js | API server |
| Database | SQLite (sql.js) | Data persistence |
| TTS Engine | DashScope SDK | Voice synthesis |
| Runtime | Node.js | Server runtime |

---

## 🔒 Security Considerations

- **API Key Protection** - Never commit API keys to version control
- **Input Validation** - All user inputs are validated and sanitized
- **CORS Configuration** - Configure allowed origins for production
- **Rate Limiting** - Consider adding rate limiting for public deployments

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/ai-voice-studio.git

# Create a feature branch
git checkout -b feature/your-feature

# Make your changes and test
npm test

# Submit a pull request
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [DashScope](https://dashscope.aliyun.com/) for the excellent TTS API
- [Express.js](https://expressjs.com/) for the web framework
- [sql.js](https://github.com/sql-js/sql.js) for SQLite in JavaScript

---

## 📞 Support

- **Documentation**: [Wiki](https://github.com/your-username/ai-voice-studio/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/ai-voice-studio/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/ai-voice-studio/discussions)

---

**Made with ❤️ for content creators everywhere**
