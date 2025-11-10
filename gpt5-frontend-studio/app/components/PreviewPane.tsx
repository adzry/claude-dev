'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Code, Eye, Check } from 'lucide-react';

interface PreviewPaneProps {
  code: string;
  language: string;
}

export default function PreviewPane({ code, language }: PreviewPaneProps) {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'code' | 'preview'>('code');

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!code) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6 text-center text-gray-500 dark:text-gray-400">
        Your generated code will appear here
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto p-6"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {language.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('code')}
              className={`p-2 rounded-md transition-colors ${
                mode === 'code'
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}
              title="Code View"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMode('preview')}
              className={`p-2 rounded-md transition-colors ${
                mode === 'preview'
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}
              title="Preview"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={copyToClipboard}
              className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
              title="Copy Code"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="relative">
          {mode === 'code' ? (
            <pre className="p-4 overflow-x-auto text-sm bg-gray-50 dark:bg-gray-900">
              <code className="text-gray-800 dark:text-gray-200 font-mono">
                {code}
              </code>
            </pre>
          ) : (
            <div className="p-4 min-h-[200px] bg-white dark:bg-gray-800">
              <div
                className="preview-content"
                dangerouslySetInnerHTML={{ __html: code }}
              />
              <div className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                Note: For security, only code view is available. Copy the code and run it in your project.
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
