/**
 * API Provider Generator
 *
 * Generates boilerplate code for new API providers following the existing pattern
 */

import path from "path"
import { AbstractBaseGenerator } from "./BaseGenerator"
import { GeneratorConfig, GeneratorResult, GeneratedFile, ApiProviderConfig } from "./types"
import { toPascalCase, renderTemplate, generateFileHeader, isValidIdentifier } from "./utils"

export class ApiProviderGenerator extends AbstractBaseGenerator {
	name = "api-provider"
	description = "Generate a new API provider implementation"

	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const baseValidation = await super.validate(config)
		const errors = [...baseValidation.errors]

		const data = config.templateData as ApiProviderConfig

		if (!data.providerName) {
			errors.push("Provider name is required")
		}

		if (data.className && !isValidIdentifier(data.className)) {
			errors.push("Class name must be a valid identifier")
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

		const data = config.templateData as ApiProviderConfig
		const className = data.className || toPascalCase(data.providerName) + "Handler"
		const fileName = data.providerName.toLowerCase().replace(/\s+/g, "-")

		// Generate the API handler file
		const handlerContent = this.generateHandlerFile(className, data)

		// Generate the test file
		const testContent = this.generateTestFile(className, data)

		const files: GeneratedFile[] = [
			{
				path: path.join(config.outputPath, "src", "api", `${fileName}.ts`),
				content: handlerContent,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "src", "api", `${fileName}.test.ts`),
				content: testContent,
				overwrite: false,
			},
		]

		// Write files
		const writeResult = await this.writeFiles(files)
		if (!writeResult.success) {
			return this.createErrorResult(writeResult.errors)
		}

		return this.createSuccessResult(
			files,
			`Successfully generated API provider: ${className}\n\nNext steps:\n` +
				`1. Add the provider to src/api/index.ts\n` +
				`2. Add the provider type to src/shared/api.ts\n` +
				`3. Install any required dependencies\n` +
				`4. Implement the API client logic\n` +
				`5. Run tests to verify the implementation`
		)
	}

	private generateHandlerFile(className: string, config: ApiProviderConfig): string {
		const template = `{{fileHeader}}import { Anthropic } from "@anthropic-ai/sdk"
import { ApiHandler, ApiHandlerMessageResponse } from "."
import { ApiHandlerOptions, ModelInfo } from "../shared/api"

/**
 * {{className}} - API handler for {{providerName}}
 *
 * {{#if baseUrl}}Base URL: {{baseUrl}}{{/if}}
 * {{#if defaultModel}}Default Model: {{defaultModel}}{{/if}}
 */
export class {{className}} implements ApiHandler {
	private options: ApiHandlerOptions
	{{#if requiresApiKey}}private client: any // TODO: Replace with actual client type{{/if}}

	constructor(options: ApiHandlerOptions) {
		this.options = options
		{{#if requiresApiKey}}
		// TODO: Initialize the API client
		// Example:
		// this.client = new {{providerName}}Client({
		//     apiKey: this.options.apiKey,
		//     {{#if baseUrl}}baseURL: "{{baseUrl}}",{{/if}}
		// })
		{{/if}}
	}

	async createMessage(
		systemPrompt: string,
		messages: Anthropic.Messages.MessageParam[],
		tools: Anthropic.Messages.Tool[]
	): Promise<ApiHandlerMessageResponse> {
		// TODO: Implement the createMessage method
		// 1. Convert Anthropic format to provider format
		// 2. Call the provider API
		// 3. Convert response back to Anthropic format

		throw new Error("Not implemented: createMessage for {{className}}")

		{{#if hasStreaming}}
		// Note: This provider supports streaming
		// Consider implementing streaming support
		{{/if}}
	}

	getModel(): { id: string; info: ModelInfo } {
		const modelId = this.options.apiModelId || "{{defaultModel}}"

		// TODO: Return proper model info
		return {
			id: modelId,
			info: {
				maxTokens: 4096, // TODO: Update with actual max tokens
				contextWindow: 128000, // TODO: Update with actual context window
				supportsImages: false, // TODO: Update based on model capabilities
				supportsPromptCache: false, // TODO: Update based on provider capabilities
				inputPrice: 0, // TODO: Update with actual pricing
				outputPrice: 0, // TODO: Update with actual pricing
				cacheWritesPrice: 0,
				cacheReadsPrice: 0,
				description: "{{providerName}} model", // TODO: Add proper description
			},
		}
	}
}
`

		const templateData = {
			fileHeader: generateFileHeader(`${className} - API handler for ${config.providerName}`),
			className,
			providerName: config.providerName,
			hasStreaming: config.hasStreaming || false,
			requiresApiKey: config.requiresApiKey !== false,
			baseUrl: config.baseUrl || "",
			defaultModel: config.defaultModel || "default-model",
		}

		return renderTemplate(template, templateData)
	}

	private generateTestFile(className: string, config: ApiProviderConfig): string {
		const template = `{{fileHeader}}import { {{className}} } from "./{{fileName}}"
import { ApiHandlerOptions } from "../shared/api"

describe("{{className}}", () => {
	let handler: {{className}}
	let options: ApiHandlerOptions

	beforeEach(() => {
		options = {
			apiKey: "test-api-key",
			apiModelId: "{{defaultModel}}",
		}
		handler = new {{className}}(options)
	})

	describe("constructor", () => {
		it("should initialize with options", () => {
			expect(handler).toBeInstanceOf({{className}})
		})
	})

	describe("getModel", () => {
		it("should return model info", () => {
			const model = handler.getModel()
			expect(model.id).toBeDefined()
			expect(model.info).toBeDefined()
			expect(model.info.maxTokens).toBeGreaterThan(0)
		})
	})

	describe("createMessage", () => {
		it("should create a message", async () => {
			// TODO: Implement test
			// This is a placeholder test
			await expect(
				handler.createMessage("Test prompt", [], [])
			).rejects.toThrow("Not implemented")
		})
	})
})
`

		const fileName = config.providerName.toLowerCase().replace(/\s+/g, "-")

		const templateData = {
			fileHeader: generateFileHeader(`Tests for ${className}`),
			className,
			fileName,
			defaultModel: config.defaultModel || "default-model",
		}

		return renderTemplate(template, templateData)
	}
}
