#!/bin/bash

# Installation script for Weather API project
set -e

echo "🚀 Weather API - Installation Script"
echo "===================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node --version) is installed"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Redis won't work without it."
    echo "   Please install Docker from https://www.docker.com/"
    exit 1
fi

echo "✅ Docker is installed"

# Install root dependencies
echo ""
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo ""
echo "📦 Installing server dependencies..."
npm install -w server

# Install client dependencies
echo ""
echo "📦 Installing client dependencies..."
npm install -w client

# Setup Husky
echo ""
echo "🔐 Setting up Husky git hooks..."
npm run prepare
chmod +x .husky/pre-commit
chmod +x .husky/prepare-commit-msg

# Create .env files if they don't exist
echo ""
echo "⚙️  Creating environment files..."

if [ ! -f "server/.env" ]; then
    cp server/.env.example server/.env
    echo "✅ Created server/.env - Please add your WEATHER_API_KEY"
else
    echo "⚠️  server/.env already exists"
fi

if [ ! -f "client/.env" ]; then
    cp client/.env.example client/.env
    echo "✅ Created client/.env"
else
    echo "⚠️  client/.env already exists"
fi

echo ""
echo "✅ Installation complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit server/.env and add your OpenWeather API key:"
echo "   nano server/.env"
echo ""
echo "2. Start Redis:"
echo "   npm run docker:up"
echo ""
echo "3. In another terminal, start the development server:"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo "🎉 Happy coding!"
