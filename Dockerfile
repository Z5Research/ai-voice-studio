FROM node:20-alpine

# Install Python for TTS
RUN apk add --no-cache python3 py3-pip

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm install --production

# Install DashScope Python SDK
RUN pip3 install dashscope --break-system-packages

# Copy application
COPY . .

# Create directories
RUN mkdir -p /app/data /app/public/audio

# Expose port
EXPOSE 3097

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3097/api/health || exit 1

# Start server
CMD ["node", "server/index.js"]
