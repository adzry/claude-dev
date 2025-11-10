/**
 * Tool Generator
 *
 * Generates new tools for the Claude Dev agentic loop
 */

import path from "path"
import { AbstractBaseGenerator } from "./BaseGenerator"
import { GeneratorConfig, GeneratorResult, GeneratedFile, ToolConfig } from "./types"
import { toSnakeCase, toPascalCase, renderTemplate, generateFileHeader, isValidIdentifier } from "./utils"

export class ToolGenerator extends AbstractBaseGenerator {
	name = "tool"
	description = "Generate a new tool for the agentic loop"

	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const baseValidation = await super.validate(config)
		const errors = [...baseValidation.errors]

		const data = config.templateData as ToolConfig

		if (!data.toolName) {
			errors.push("Tool name is required")
		}

		if (!data.description) {
			errors.push("Tool description is required")
		}

		if (!data.parameters || !Array.isArray(data.parameters)) {
			errors.push("Parameters array is required")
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

		const data = config.templateData as ToolConfig
		const toolName = toSnakeCase(data.toolName)
		const handlerName = toPascalCase(data.toolName) + "Handler"

		// Generate tool definition
		const toolDefinition = this.generateToolDefinition(toolName, data)

		// Generate tool handler
		const toolHandler = this.generateToolHandler(toolName, handlerName, data)

		// Generate integration instructions
		const instructions = this.generateIntegrationInstructions(toolName, handlerName, data)

		const files: GeneratedFile[] = [
			{
				path: path.join(config.outputPath, "tool-definitions", `${toolName}.json`),
				content: toolDefinition,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "tool-handlers", `${toolName}.ts`),
				content: toolHandler,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "INTEGRATION_INSTRUCTIONS.md"),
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
			`Successfully generated tool: ${toolName}\n\n` +
				`Files created:\n` +
				`- Tool definition: tool-definitions/${toolName}.json\n` +
				`- Tool handler: tool-handlers/${toolName}.ts\n` +
				`- Integration instructions: INTEGRATION_INSTRUCTIONS.md\n\n` +
				`Next steps:\n` +
				`1. Review the generated files\n` +
				`2. Follow the integration instructions to add the tool to ClaudeDev.ts\n` +
				`3. Implement the tool logic in the handler\n` +
				`4. Test the tool thoroughly`
		)
	}

	private generateToolDefinition(toolName: string, config: ToolConfig): string {
		const properties: Record<string, any> = {}
		const required: string[] = []

		config.parameters.forEach((param) => {
			properties[param.name] = {
				type: param.type,
				description: param.description,
			}

			if (param.default !== undefined) {
				properties[param.name].default = param.default
			}

			if (param.required) {
				required.push(param.name)
			}
		})

		const tool = {
			name: toolName,
			description: config.description,
			input_schema: {
				type: "object",
				properties,
				required,
			},
		}

		return JSON.stringify(tool, null, 2)
	}

	private generateToolHandler(toolName: string, handlerName: string, config: ToolConfig): string {
		const template = `{{fileHeader}}/**
 * {{handlerName}} - Handler for the {{toolName}} tool
 *
 * {{description}}
 */

export interface {{handlerName}}Params {
{{#each parameters}}	{{name}}{{#if required}}{{else}}?{{/if}}: {{type}}{{#if description}} // {{description}}{{/if}}
{{/each}}}

export interface {{handlerName}}Result {
	success: boolean
	{{#if returnsValue}}value?: any
	{{/if}}message?: string
	error?: string
}

export class {{handlerName}} {
	/**
	 * Execute the {{toolName}} tool
	 */
	async execute(params: {{handlerName}}Params): Promise<{{handlerName}}Result> {
		try {
			// TODO: Implement the tool logic here
			// 1. Validate parameters
			// 2. Perform the tool action
			// 3. Return the result

			{{#each parameters}}
			{{#if required}}// Required parameter: {{name}}
			if (!params.{{name}}) {
				return {
					success: false,
					error: "Missing required parameter: {{name}}"
				}
			}
			{{/if}}
			{{/each}}

			// Placeholder implementation
			console.log("Executing {{toolName}} with params:", params)

			return {
				success: true,
				message: "Tool executed successfully (placeholder)"
			}
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : "Unknown error occurred"
			}
		}
	}

	/**
	 * Validate tool parameters
	 */
	validate(params: {{handlerName}}Params): { valid: boolean; errors: string[] } {
		const errors: string[] = []

		{{#each parameters}}
		{{#if required}}
		if (!params.{{name}}) {
			errors.push("Missing required parameter: {{name}}")
		}
		{{/if}}
		{{/each}}

		return {
			valid: errors.length === 0,
			errors
		}
	}
}
`

		const templateData = {
			fileHeader: generateFileHeader(`Handler for ${toolName} tool`),
			toolName,
			handlerName,
			description: config.description,
			parameters: config.parameters.map((p) => ({
				name: p.name,
				type: this.mapTypeToTypeScript(p.type),
				required: p.required,
				description: p.description,
			})),
			returnsValue: config.returnsValue || false,
		}

		return renderTemplate(template, templateData)
	}

	private generateIntegrationInstructions(toolName: string, handlerName: string, config: ToolConfig): string {
		const template = `# Integration Instructions for {{toolName}}

## Step 1: Add Tool Name to Tool.ts

Add the new tool name to the \`ToolName\` type in \`src/shared/Tool.ts\`:

\`\`\`typescript
export type ToolName =
	| "write_to_file"
	| "read_file"
	| "list_files"
	| "list_code_definition_names"
	| "search_files"
	| "execute_command"
	| "ask_followup_question"
	| "attempt_completion"
	| "{{toolName}}"  // <-- Add this line
\`\`\`

## Step 2: Add Tool Definition to ClaudeDev.ts

Add the tool definition to the tools array in \`src/ClaudeDev.ts\` (around line 150):

\`\`\`typescript
{
	name: "{{toolName}}",
	description: "{{description}}",
	input_schema: {
		type: "object",
		properties: {
{{#each parameters}}			{{name}}: {
				type: "{{type}}",
				description: "{{description}}"{{#if default}},
				default: {{default}}{{/if}}
			},
{{/each}}		},
		required: [{{#each parameters}}{{#if required}}"{{name}}"{{#if @last}}{{else}}, {{/if}}{{/if}}{{/each}}]
	}
}
\`\`\`

## Step 3: Import the Tool Handler

Add the import at the top of \`src/ClaudeDev.ts\`:

\`\`\`typescript
import { {{handlerName}} } from "./tool-handlers/{{toolName}}"
\`\`\`

## Step 4: Add Tool Handler Instance

In the ClaudeDev class constructor, add:

\`\`\`typescript
private {{toolName}}Handler: {{handlerName}}

constructor(...) {
	// ... existing code ...
	this.{{toolName}}Handler = new {{handlerName}}()
}
\`\`\`

## Step 5: Add Tool Case in executeTool Method

In the \`executeTool\` method, add a case for the new tool:

\`\`\`typescript
case "{{toolName}}": {
{{#if requiresApproval}}	// This tool requires user approval
	const approval = await this.askApproval("{{toolName}}", toolInput)
	if (!approval) {
		return "User denied approval for {{toolName}}"
	}
{{/if}}
	const result = await this.{{toolName}}Handler.execute(toolInput)
	if (!result.success) {
		return \`Error: \${result.error}\`
	}
	return result.message || "{{toolName}} executed successfully"
}
\`\`\`

## Step 6: Add Tests

Create a test file at \`src/test/{{toolName}}.test.ts\`:

\`\`\`typescript
import { {{handlerName}} } from "../tool-handlers/{{toolName}}"

describe("{{handlerName}}", () => {
	let handler: {{handlerName}}

	beforeEach(() => {
		handler = new {{handlerName}}()
	})

	it("should validate required parameters", () => {
		const result = handler.validate({} as any)
		expect(result.valid).toBe(false)
	})

	it("should execute successfully with valid parameters", async () => {
		const params = {
{{#each parameters}}{{#if required}}			{{name}}: "test-value",
{{/if}}{{/each}}		}
		const result = await handler.execute(params)
		expect(result.success).toBe(true)
	})
})
\`\`\`

## Step 7: Update Documentation

Update the README or documentation to include information about the new tool:

- Tool name: \`{{toolName}}\`
- Description: {{description}}
- Parameters: {{#each parameters}}{{name}} ({{type}}){{#if @last}}{{else}}, {{/if}}{{/each}}

## Notes

{{#if requiresApproval}}- This tool requires user approval before execution
{{/if}}- Remember to handle errors gracefully
- Add appropriate logging for debugging
- Consider adding usage examples in the documentation
`

		const templateData = {
			toolName,
			handlerName,
			description: config.description,
			parameters: config.parameters,
			requiresApproval: config.requiresApproval || false,
		}

		return renderTemplate(template, templateData)
	}

	private mapTypeToTypeScript(jsonType: string): string {
		const typeMap: Record<string, string> = {
			string: "string",
			number: "number",
			boolean: "boolean",
			array: "any[]",
			object: "Record<string, any>",
		}

		return typeMap[jsonType] || "any"
	}
}
