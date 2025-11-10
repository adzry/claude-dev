# Code Generator System

A comprehensive code generation system for Claude Dev that provides multiple generators to accelerate development workflows.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Available Generators](#available-generators)
- [Usage](#usage)
- [Generator Reference](#generator-reference)
- [Creating Custom Generators](#creating-custom-generators)
- [Examples](#examples)

## Overview

The Code Generator System provides automated code generation for common development tasks:

- **API Provider Generator** - Create new LLM API provider integrations
- **Tool Generator** - Generate new tools for the agentic loop
- **Component Generator** - Scaffold React components for the webview UI
- **Language Support Generator** - Add support for new programming languages
- **Scaffold Generator** - Generate complete project templates and boilerplate

## Installation

The code generators are located in `src/generators/` and are integrated into the Claude Dev extension.

### CLI Usage

To use the interactive CLI:

```bash
# From the project root
npx ts-node src/generators/cli.ts
```

### Programmatic Usage

```typescript
import { generatorRegistry, GeneratorConfig } from './src/generators'

const config: GeneratorConfig = {
  name: "my-generator",
  description: "My custom generator",
  outputPath: "./output",
  templateData: {
    // Generator-specific configuration
  }
}

const result = await generatorRegistry.generate('api-provider', config)
```

## Available Generators

### 1. API Provider Generator (`api-provider`)

Generates boilerplate for integrating new LLM providers.

**Outputs:**
- API handler class implementing the `ApiHandler` interface
- Test file with basic test cases
- Integration instructions

**Use Cases:**
- Adding support for Mistral AI
- Integrating Groq API
- Custom LLM endpoints

### 2. Tool Generator (`tool`)

Creates new tools for Claude's agentic loop.

**Outputs:**
- Tool definition (JSON schema)
- Tool handler class with validation
- Integration instructions
- Test template

**Use Cases:**
- File system operations
- External API integrations
- Code analysis tools

### 3. Component Generator (`component`)

Scaffolds React components for the webview UI.

**Outputs:**
- React component with TypeScript
- Test file with React Testing Library
- Storybook story file
- Styled-components support

**Use Cases:**
- New UI features
- Reusable components
- Settings panels

### 4. Language Support Generator (`language-support`)

Adds tree-sitter parsing support for new programming languages.

**Outputs:**
- Tree-sitter query file
- Integration guide
- Sample code templates

**Use Cases:**
- Adding Kotlin support
- Supporting Elixir
- Custom DSLs

### 5. Scaffold Generator (`scaffold`)

Generates complete project templates and boilerplate.

**Project Types:**
- `api-route` - REST API endpoints
- `crud-service` - Complete CRUD service
- `react-feature` - React feature module
- `test-suite` - Test suite template
- `vscode-extension` - VSCode extension scaffold
- `node-cli` - Node.js CLI application

## Usage

### Interactive CLI

The easiest way to use the generators is through the interactive CLI:

```bash
npx ts-node src/generators/cli.ts
```

The CLI will guide you through:
1. Selecting a generator
2. Providing a name
3. Specifying output path
4. Configuring generator-specific options

### Programmatic API

```typescript
import { generatorRegistry } from './src/generators'

// API Provider Example
const result = await generatorRegistry.generate('api-provider', {
  name: 'mistral-provider',
  outputPath: './src/api',
  templateData: {
    providerName: 'Mistral',
    className: 'MistralHandler',
    hasStreaming: true,
    requiresApiKey: true,
    baseUrl: 'https://api.mistral.ai',
    defaultModel: 'mistral-large-latest'
  }
})

// Tool Example
const toolResult = await generatorRegistry.generate('tool', {
  name: 'format-code',
  outputPath: './tools',
  templateData: {
    toolName: 'format_code',
    description: 'Format code using prettier',
    parameters: [
      {
        name: 'code',
        type: 'string',
        description: 'Code to format',
        required: true
      },
      {
        name: 'parser',
        type: 'string',
        description: 'Parser to use',
        required: false
      }
    ],
    requiresApproval: false,
    returnsValue: true
  }
})
```

## Generator Reference

### API Provider Generator

**Configuration:**

```typescript
interface ApiProviderConfig {
  providerName: string        // Display name (e.g., "Mistral")
  className?: string          // Handler class name (auto-generated if omitted)
  hasStreaming?: boolean      // Supports streaming responses
  requiresApiKey?: boolean    // Requires API key (default: true)
  baseUrl?: string           // API base URL
  defaultModel?: string      // Default model ID
  supportedModels?: string[] // List of supported models
}
```

**Integration Steps:**
1. Review generated handler file
2. Install required SDK packages
3. Add provider to `src/api/index.ts`
4. Add provider type to `src/shared/api.ts`
5. Implement API conversion logic

### Tool Generator

**Configuration:**

```typescript
interface ToolConfig {
  toolName: string              // Tool name (snake_case)
  description: string           // Tool description
  parameters: ToolParameter[]   // Tool parameters
  returnsValue?: boolean        // Whether tool returns a value
  requiresApproval?: boolean    // Requires user approval
}

interface ToolParameter {
  name: string
  type: string                  // JSON schema type
  description: string
  required: boolean
  default?: any
}
```

**Integration Steps:**
1. Add tool name to `ToolName` type in `src/shared/Tool.ts`
2. Add tool definition to tools array in `src/ClaudeDev.ts`
3. Import and instantiate tool handler
4. Add case in `executeTool` method
5. Implement tool logic
6. Write tests

### Component Generator

**Configuration:**

```typescript
interface ComponentConfig {
  componentName: string                              // Component name (PascalCase)
  componentType: "functional" | "class"              // Component type
  hasState?: boolean                                 // Uses state
  hasProps?: boolean                                 // Accepts props
  propTypes?: ComponentProp[]                        // Prop definitions
  styling?: "styled-components" | "css-modules" | "inline" | "none"
}

interface ComponentProp {
  name: string
  type: string          // TypeScript type
  required: boolean
  description: string
  default?: any
}
```

**Best Practices:**
- Use functional components with hooks
- Prefer styled-components for styling
- Keep components focused and single-purpose
- Write comprehensive tests

### Language Support Generator

**Configuration:**

```typescript
interface LanguageConfig {
  languageName: string           // Language name (e.g., "Kotlin")
  fileExtensions: string[]       // File extensions (e.g., ["kt", "kts"])
  treeitterParser: string        // Parser name (defaults to language name)
  queries: LanguageQuery[]       // Tree-sitter queries
}

interface LanguageQuery {
  queryType: "class" | "function" | "method" | "interface" | "type" | "custom"
  query?: string                 // Custom query (for "custom" type)
}
```

**Integration Steps:**
1. Install tree-sitter WASM for the language
2. Export query from `src/parse-source-code/queries/index.ts`
3. Import query in `src/parse-source-code/languageParser.ts`
4. Add cases for file extensions in `loadRequiredLanguageParsers`
5. Update build config to copy WASM file
6. Test with sample files

### Scaffold Generator

**Configuration:**

```typescript
interface ScaffoldConfig {
  projectType: string    // Type of project to scaffold
  projectName: string    // Project name
  includeTests?: boolean // Include test files
  includeTypes?: boolean // Include TypeScript types
  includeDocs?: boolean  // Include documentation
  framework?: string     // Framework to use
}
```

**Available Project Types:**

1. **api-route** - REST API route with CRUD operations
2. **crud-service** - Complete CRUD service with in-memory storage
3. **react-feature** - React feature module with components, hooks, and types
4. **test-suite** - Test suite with unit, integration, and E2E sections
5. **vscode-extension** - VSCode extension with basic command
6. **node-cli** - Node.js CLI application with Commander.js

## Creating Custom Generators

### Step 1: Extend BaseGenerator

```typescript
import { AbstractBaseGenerator } from './BaseGenerator'
import { GeneratorConfig, GeneratorResult } from './types'

export class MyCustomGenerator extends AbstractBaseGenerator {
  name = 'my-generator'
  description = 'My custom code generator'

  async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
    const baseValidation = await super.validate(config)
    const errors = [...baseValidation.errors]

    // Add custom validation

    return { valid: errors.length === 0, errors }
  }

  async generate(config: GeneratorConfig): Promise<GeneratorResult> {
    // Implement generation logic
    const files = [
      {
        path: 'output/file.ts',
        content: 'generated content',
        overwrite: false
      }
    ]

    const writeResult = await this.writeFiles(files)
    if (!writeResult.success) {
      return this.createErrorResult(writeResult.errors)
    }

    return this.createSuccessResult(files, 'Generation successful!')
  }
}
```

### Step 2: Register the Generator

```typescript
import { generatorRegistry } from './index'
import { MyCustomGenerator } from './MyCustomGenerator'

generatorRegistry.registerGenerator(new MyCustomGenerator())
```

## Examples

### Example 1: Add Groq API Provider

```bash
npx ts-node src/generators/cli.ts
# Select: api-provider
# Provider name: Groq
# Base URL: https://api.groq.com/openai/v1
# Default model: llama-3.1-70b-versatile
# Supports streaming: y
# Requires API key: y
```

### Example 2: Create a Tool

```typescript
const result = await generatorRegistry.generate('tool', {
  name: 'run-tests',
  outputPath: './src',
  templateData: {
    toolName: 'run_tests',
    description: 'Run test suite and return results',
    parameters: [
      {
        name: 'path',
        type: 'string',
        description: 'Path to test files',
        required: true
      },
      {
        name: 'watch',
        type: 'boolean',
        description: 'Run in watch mode',
        required: false,
        default: false
      }
    ],
    requiresApproval: false,
    returnsValue: true
  }
})
```

### Example 3: Generate React Component

```bash
npx ts-node src/generators/cli.ts
# Select: component
# Component name: UserProfile
# Component type: functional
# Has state: y
# Has props: y
# Prop: userId (string, required)
# Prop: onUpdate (function, optional)
# Styling: styled-components
```

### Example 4: Add Kotlin Language Support

```typescript
const result = await generatorRegistry.generate('language-support', {
  name: 'kotlin',
  outputPath: './src',
  templateData: {
    languageName: 'Kotlin',
    fileExtensions: ['kt', 'kts'],
    treeitterParser: 'kotlin',
    queries: [
      { queryType: 'class' },
      { queryType: 'function' },
      { queryType: 'interface' }
    ]
  }
})
```

### Example 5: Scaffold API Routes

```bash
npx ts-node src/generators/cli.ts
# Select: scaffold
# Project type: api-route
# Project name: users
# Include tests: y
# Include types: y
```

## Utilities

The generator system provides utility functions:

```typescript
import {
  toPascalCase,
  toCamelCase,
  toKebabCase,
  toSnakeCase,
  renderTemplate,
  formatTypeScript,
  generateFileHeader
} from './src/generators/utils'

// Naming conventions
toPascalCase('hello-world')      // HelloWorld
toCamelCase('hello-world')       // helloWorld
toKebabCase('HelloWorld')        // hello-world
toSnakeCase('HelloWorld')        // hello_world

// Template rendering
const output = renderTemplate(
  'Hello {{name}}!',
  { name: 'World' }
)

// File headers
const header = generateFileHeader('My Component', 'John Doe')
```

## Best Practices

1. **Always validate input** - Use the `validate` method to check configuration
2. **Use templates** - Leverage `renderTemplate` for consistent code generation
3. **Follow naming conventions** - Use utility functions for consistent naming
4. **Generate tests** - Include test files with generated code
5. **Provide instructions** - Generate integration guides for complex generators
6. **Don't overwrite** - Set `overwrite: false` by default to prevent data loss
7. **Add comments** - Generate TODO comments for manual implementation steps

## Troubleshooting

### Generator not found

Make sure the generator is registered in `src/generators/index.ts`:

```typescript
generatorRegistry.registerGenerator(new MyGenerator())
```

### Files not being created

Check the output path exists and you have write permissions:

```typescript
const config: GeneratorConfig = {
  outputPath: path.resolve(__dirname, '../output'), // Use absolute path
  // ...
}
```

### Template rendering issues

Ensure template variables match exactly:

```typescript
// Template
const template = 'Hello {{name}}'

// Data (keys must match)
const data = { name: 'World' }  // ✓ Correct
const data = { userName: 'World' }  // ✗ Won't work
```

## Contributing

To add a new generator:

1. Create a new file in `src/generators/`
2. Extend `AbstractBaseGenerator`
3. Implement `generate` and `validate` methods
4. Add to `GeneratorRegistry` in `index.ts`
5. Update this documentation
6. Add examples and tests

## License

Part of the Claude Dev project.
