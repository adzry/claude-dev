/**
 * Language Support Generator
 *
 * Generates tree-sitter query files and parser configurations for new programming languages
 */

import path from "path"
import { AbstractBaseGenerator } from "./BaseGenerator"
import { GeneratorConfig, GeneratorResult, GeneratedFile, LanguageConfig } from "./types"
import { toCamelCase, toKebabCase, renderTemplate, generateFileHeader } from "./utils"

export class LanguageSupportGenerator extends AbstractBaseGenerator {
	name = "language-support"
	description = "Generate language support configuration for code parsing"

	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const baseValidation = await super.validate(config)
		const errors = [...baseValidation.errors]

		const data = config.templateData as LanguageConfig

		if (!data.languageName) {
			errors.push("Language name is required")
		}

		if (!data.fileExtensions || !Array.isArray(data.fileExtensions) || data.fileExtensions.length === 0) {
			errors.push("At least one file extension is required")
		}

		if (!data.queries || !Array.isArray(data.queries) || data.queries.length === 0) {
			errors.push("At least one tree-sitter query is required")
		}

		return {
			valid: errors.length === 0,
			errors,
		}
	}

	async generate(config: GeneratorConfig): Promise<GeneratorResult> {
		// Validate configuration
		const validation = await this.validate(config)
		if (!validation.valid) {
			return this.createErrorResult(validation.errors)
		}

		const data = config.templateData as LanguageConfig
		const langName = data.languageName.toLowerCase()
		const fileName = toKebabCase(langName)
		const queryName = toCamelCase(langName) + "Query"

		// Generate query file
		const queryContent = this.generateQueryFile(data)

		// Generate integration instructions
		const instructions = this.generateIntegrationInstructions(fileName, queryName, data)

		const files: GeneratedFile[] = [
			{
				path: path.join(config.outputPath, "src", "parse-source-code", "queries", `${fileName}.ts`),
				content: queryContent,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "LANGUAGE_INTEGRATION.md"),
				content: instructions,
				overwrite: true,
			},
		]

		// Write files
		const writeResult = await this.writeFiles(files)
		if (!writeResult.success) {
			return this.createErrorResult(writeResult.errors)
		}

		return this.createSuccessResult(
			files,
			`Successfully generated language support for: ${data.languageName}\n\n` +
				`Files created:\n` +
				`- Query file: src/parse-source-code/queries/${fileName}.ts\n` +
				`- Integration guide: LANGUAGE_INTEGRATION.md\n\n` +
				`Next steps:\n` +
				`1. Install the tree-sitter WASM binary for ${data.languageName}\n` +
				`2. Follow the integration instructions in LANGUAGE_INTEGRATION.md\n` +
				`3. Test the parser with sample ${data.languageName} files\n` +
				`4. Adjust tree-sitter queries as needed`
		)
	}

	private generateQueryFile(config: LanguageConfig): string {
		const comments = config.queries.map((q) => `- ${q.queryType} definitions`).join("\n")

		const queries = config.queries
			.map((q) => {
				if (q.queryType === "custom") {
					return q.query
				}
				return this.generateStandardQuery(q.queryType, q.query)
			})
			.join("\n\n")

		const template = `{{fileHeader}}/*
{{comments}}
*/
export default \`
{{queries}}
\`
`

		const templateData = {
			fileHeader: generateFileHeader(`Tree-sitter queries for ${config.languageName}`),
			comments,
			queries,
		}

		return renderTemplate(template, templateData)
	}

	private generateStandardQuery(queryType: string, customQuery?: string): string {
		if (customQuery) {
			return customQuery
		}

		// Provide standard query templates based on type
		switch (queryType) {
			case "class":
				return `(class_definition
  name: (identifier) @name.definition.class) @definition.class`

			case "function":
				return `(function_definition
  name: (identifier) @name.definition.function) @definition.function`

			case "method":
				return `(method_definition
  name: (identifier) @name.definition.method) @definition.method`

			case "interface":
				return `(interface_declaration
  name: (identifier) @name.definition.interface) @definition.interface`

			case "type":
				return `(type_declaration
  name: (identifier) @name.definition.type) @definition.type`

			default:
				return `; TODO: Define custom query for ${queryType}`
		}
	}

	private generateIntegrationInstructions(fileName: string, queryName: string, config: LanguageConfig): string {
		const template = `# Language Integration Guide: {{languageName}}

## Overview

This guide explains how to integrate {{languageName}} language support into Claude Dev.

## Prerequisites

1. Install the tree-sitter WASM binary for {{languageName}}:

\`\`\`bash
npm install tree-sitter-wasms
\`\`\`

2. Ensure the WASM file exists in your build output:
   - Source: \`node_modules/tree-sitter-wasms/out/tree-sitter-{{wasmName}}.wasm\`
   - Destination: \`dist/tree-sitter-{{wasmName}}.wasm\`

## Integration Steps

### Step 1: Export the Query

Add the export to \`src/parse-source-code/queries/index.ts\`:

\`\`\`typescript
export { default as {{queryName}} } from "./{{fileName}}"
\`\`\`

### Step 2: Import the Query

In \`src/parse-source-code/languageParser.ts\`, add the import:

\`\`\`typescript
import {
	javascriptQuery,
	typescriptQuery,
	pythonQuery,
	// ... other imports ...
	{{queryName}},  // <-- Add this line
} from "./queries"
\`\`\`

### Step 3: Add Parser Case

In the \`loadRequiredLanguageParsers\` function in \`languageParser.ts\`, add a case for each file extension:

\`\`\`typescript
switch (ext) {
	// ... existing cases ...
	{{#each fileExtensions}}
	case "{{this}}":
	{{/each}}	language = await loadLanguage("{{wasmName}}")
		query = language.query({{queryName}})
		break
	// ... other cases ...
}
\`\`\`

### Step 4: Update Parser Creation

In the same file, add the parser initialization:

\`\`\`typescript
{{#each fileExtensions}}
if (language) {
	const parser = new Parser()
	parser.setLanguage(language)
	parsers["{{this}}"] = { parser, query }
}
{{/each}}
\`\`\`

### Step 5: Update Build Configuration

Ensure the WASM file is copied during build. In \`package.json\` or your build script, add:

\`\`\`json
{
	"scripts": {
		"build": "... && cp node_modules/tree-sitter-wasms/out/tree-sitter-{{wasmName}}.wasm dist/"
	}
}
\`\`\`

Or in \`webpack.config.js\` or \`vite.config.js\`:

\`\`\`javascript
// Copy WASM files
new CopyPlugin({
	patterns: [
		{
			from: "node_modules/tree-sitter-wasms/out/tree-sitter-{{wasmName}}.wasm",
			to: "tree-sitter-{{wasmName}}.wasm"
		}
	]
})
\`\`\`

## File Extensions

This language support handles the following file extensions:

{{#each fileExtensions}}
- \`.{{this}}\`
{{/each}}

## Tree-sitter Queries

The following code structures are parsed:

{{#each queries}}
- **{{queryType}}**: {{#if query}}Custom query defined{{else}}Standard query{{/if}}
{{/each}}

## Testing

1. Create a test {{languageName}} file with sample code
2. Use the \`list_code_definition_names\` tool to verify parsing
3. Check that all expected definitions are extracted

Example test file (\`test.{{firstExtension}}\`):

\`\`\`{{languageName}}
{{sampleCode}}
\`\`\`

## Troubleshooting

### WASM File Not Found

- Verify the WASM file exists in \`node_modules/tree-sitter-wasms/out/\`
- Check that your build process copies it to the dist folder
- Ensure the filename matches exactly: \`tree-sitter-{{wasmName}}.wasm\`

### Parser Not Loading

- Check the console for initialization errors
- Verify the import statement is correct
- Ensure tree-sitter is initialized before loading languages

### Queries Not Matching

- Use the tree-sitter playground to test queries: https://tree-sitter.github.io/tree-sitter/playground
- Check the tree-sitter grammar for {{languageName}}: https://github.com/tree-sitter/tree-sitter-{{wasmName}}
- Adjust queries based on the actual AST structure

## Additional Resources

- Tree-sitter documentation: https://tree-sitter.github.io/tree-sitter/
- {{languageName}} grammar: https://github.com/tree-sitter/tree-sitter-{{wasmName}}
- Query syntax: https://tree-sitter.github.io/tree-sitter/using-parsers#pattern-matching-with-queries
`

		const templateData = {
			languageName: config.languageName,
			fileName,
			queryName,
			wasmName: config.treeitterParser || toKebabCase(config.languageName),
			fileExtensions: config.fileExtensions,
			firstExtension: config.fileExtensions[0],
			queries: config.queries,
			sampleCode: this.generateSampleCode(config),
		}

		return renderTemplate(template, templateData)
	}

	private generateSampleCode(config: LanguageConfig): string {
		// Generate simple sample code based on query types
		const hasClass = config.queries.some((q) => q.queryType === "class")
		const hasFunction = config.queries.some((q) => q.queryType === "function")
		const hasMethod = config.queries.some((q) => q.queryType === "method")

		if (hasClass && hasMethod) {
			return `class Example {
    function method() {
        // Sample method
    }
}`
		} else if (hasFunction) {
			return `function example() {
    // Sample function
}`
		} else {
			return `// TODO: Add sample ${config.languageName} code here`
		}
	}
}
