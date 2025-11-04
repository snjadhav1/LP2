#!/bin/bash
# Quick Deployment Setup Script

echo "🚀 Digital Literacy Buddy - Deployment Setup"
echo "============================================="

# Install dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found!"
    echo "📝 Copying .env.example to .env..."
    cp .env.example .env
    echo "✅ Please edit .env file with your actual database credentials!"
else
    echo "✅ .env file found"
fi

# Test database connection
echo "🔌 Testing database connection..."
python -c "from app import get_db_connection; conn = get_db_connection(); print('✅ Database connected!' if conn else '❌ Database connection failed!')"

# Run the app
echo "🎉 Setup complete!"
echo ""
echo "To run locally:"
echo "  python app.py"
echo ""
echo "To deploy to Render:"
echo "  1. Push code to GitHub"
echo "  2. Follow DEPLOYMENT_GUIDE.md"
echo ""
