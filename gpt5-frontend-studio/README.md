# GPT-5 Frontend Studio

An AI-powered frontend code generator that transforms natural language descriptions into production-ready React components.

## Features

- 🧠 **AI-Powered Generation**: Leverages OpenAI GPT-4 to generate clean, modern code
- ⚡ **Real-Time Preview**: See your generated components instantly
- 🎨 **Modern Stack**: Built with Next.js 15, TypeScript, and Tailwind CSS
- 🌙 **Dark Mode**: Automatic dark mode support
- 📋 **Copy & Export**: Easy code copying for immediate use
- 🎯 **Smart Detection**: Automatically detects code language (TypeScript, TSX, HTML, CSS)

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI GPT-4 API
- **Icons**: Lucide React
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd gpt5-frontend-studio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure your OpenAI API key**:
   - Open `.env.local`
   - Replace `sk-your-openai-key-here` with your actual OpenAI API key:
     ```
     OPENAI_API_KEY=sk-proj-...your-actual-key...
     ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Describe your component**: Type a natural language description of the UI component you want to create
2. **Generate**: Click the "Generate Component" button
3. **Review**: View the generated code in the preview pane
4. **Copy & Use**: Copy the code and integrate it into your project

### Example Prompts

- "Create a modern pricing card with 3 tiers"
- "Build a responsive navbar with mobile menu"
- "Design a contact form with validation"
- "Create an animated hero section with gradient background"
- "Build a testimonial carousel component"
- "Create a dashboard stats card with icons"

## Project Structure

```
gpt5-frontend-studio/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts          # API endpoint for code generation
│   ├── components/
│   │   ├── PromptForm.tsx        # User input form
│   │   └── PreviewPane.tsx       # Code preview component
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page
├── lib/
│   └── openai.ts                 # OpenAI client configuration
├── .env.local                    # Environment variables
├── package.json
└── README.md
```

## Configuration

### OpenAI Model

The default model is `gpt-4-turbo-preview`. You can change this in `lib/openai.ts`:

```typescript
export const DEFAULT_MODEL = 'gpt-4-turbo-preview';
```

### Temperature

Adjust creativity/randomness in `app/api/generate/route.ts`:

```typescript
temperature: 0.7, // Range: 0.0 (deterministic) to 2.0 (creative)
```

### Max Tokens

Limit response length in `app/api/generate/route.ts`:

```typescript
max_tokens: 2000, // Increase for longer code outputs
```

## Building for Production

```bash
# Build the application
npm run build

# Start the production server
npm start
```

## Deployment

### Deploy to Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add your `OPENAI_API_KEY` environment variable
4. Deploy!

### Environment Variables

Make sure to set these environment variables in your deployment platform:

- `OPENAI_API_KEY`: Your OpenAI API key

## Development

### Run in Development Mode

```bash
npm run dev
```

### Linting

```bash
npm run lint
```

### Type Checking

```bash
npx tsc --noEmit
```

## Troubleshooting

### API Key Issues

- Ensure your OpenAI API key is correctly set in `.env.local`
- Check that your API key has sufficient credits
- Verify the key starts with `sk-`

### Build Errors

- Delete `.next` folder and rebuild: `rm -rf .next && npm run build`
- Clear npm cache: `npm cache clean --force`
- Reinstall dependencies: `rm -rf node_modules && npm install`

### Port Already in Use

Change the port in `package.json`:

```json
"scripts": {
  "dev": "next dev -p 3001"
}
```

## Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions:
- Check the [Next.js documentation](https://nextjs.org/docs)
- Review [OpenAI API docs](https://platform.openai.com/docs)
- Open an issue in this repository

---

**Built with ❤️ using Next.js, TypeScript, and OpenAI GPT-4**
