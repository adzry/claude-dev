#!/usr/bin/env bash
set -e

echo "🧠 Installing GPT-5 Frontend Studio..."
sleep 1

# ───────────────────────────────────────────────
# 1️⃣ Check Node.js
if ! command -v node &> /dev/null; then
  echo "⚠️ Node.js not found. Installing via nvm..."
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
  export NVM_DIR="$HOME/.nvm"
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
  nvm install 20
fi

# ───────────────────────────────────────────────
# 2️⃣ Create project
PROJECT="gpt5-frontend-studio"
rm -rf "$PROJECT"
npx create-next-app@latest $PROJECT --typescript --tailwind --eslint=false --app --no-git

cd $PROJECT

# ───────────────────────────────────────────────
# 3️⃣ Install core packages
npm install openai shadcn-ui lucide-react framer-motion

# ───────────────────────────────────────────────
# 4️⃣ Create environment file
if [ ! -f .env.local ]; then
  echo "OPENAI_API_KEY=sk-your-openai-key-here" > .env.local
  echo "✅ .env.local created — remember to add your real key."
fi

# ───────────────────────────────────────────────
# 5️⃣ Fetch library + app templates
mkdir -p lib app/api/generate app/components styles

curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/lib/openai.ts -o lib/openai.ts
curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/app/api/generate/route.ts -o app/api/generate/route.ts
curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/app/components/PromptForm.tsx -o app/components/PromptForm.tsx
curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/app/components/PreviewPane.tsx -o app/components/PreviewPane.tsx
curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/app/page.tsx -o app/page.tsx
curl -sL https://raw.githubusercontent.com/meta-jarvis/gpt5-frontend-studio/main/styles/globals.css -o styles/globals.css

# ───────────────────────────────────────────────
# 6️⃣ Start server
echo "🚀 Starting development server..."
npm run dev
