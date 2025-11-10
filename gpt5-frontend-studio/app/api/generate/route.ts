import { NextRequest, NextResponse } from 'next/server';
import { openai, DEFAULT_MODEL, GenerateCodeRequest } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const body: GenerateCodeRequest = await request.json();
    const { prompt, model = DEFAULT_MODEL, temperature = 0.7 } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert frontend developer. Generate clean, modern, production-ready code based on the user's description.

    Rules:
    1. Use TypeScript, React, and Tailwind CSS
    2. Follow best practices and modern patterns
    3. Include comments for complex logic
    4. Make code responsive and accessible
    5. Return ONLY the code without markdown formatting
    6. If creating a component, make it a complete, working React component`;

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature,
      max_tokens: 2000,
    });

    const generatedCode = completion.choices[0]?.message?.content || '';

    // Detect language (simple heuristic)
    let language = 'typescript';
    if (generatedCode.includes('export default') || generatedCode.includes('import React')) {
      language = 'tsx';
    } else if (generatedCode.includes('<') && generatedCode.includes('>')) {
      language = 'html';
    } else if (generatedCode.includes('{') && generatedCode.includes('class')) {
      language = 'css';
    }

    return NextResponse.json({
      code: generatedCode,
      language,
      model: completion.model,
      usage: completion.usage,
    });
  } catch (error: any) {
    console.error('Error generating code:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate code' },
      { status: 500 }
    );
  }
}
