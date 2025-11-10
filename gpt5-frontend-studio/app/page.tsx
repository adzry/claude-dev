'use client';

import { useState } from 'react';
import PromptForm from './components/PromptForm';
import PreviewPane from './components/PreviewPane';

export default function Home() {
  const [generatedCode, setGeneratedCode] = useState('');
  const [language, setLanguage] = useState('typescript');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate code');
      }

      const data = await response.json();
      setGeneratedCode(data.code);
      setLanguage(data.language || 'typescript');
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Something went wrong');
      setGeneratedCode('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto py-8 px-4">
        <PromptForm onGenerate={handleGenerate} isLoading={isLoading} />

        {error && (
          <div className="w-full max-w-4xl mx-auto px-6 mb-4">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg">
              <strong className="font-bold">Error: </strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        <PreviewPane code={generatedCode} language={language} />
      </div>

      <footer className="text-center py-8 text-gray-600 dark:text-gray-400 text-sm">
        <p>Powered by OpenAI GPT-4 • Built with Next.js, TypeScript & Tailwind CSS</p>
      </footer>
    </main>
  );
}
