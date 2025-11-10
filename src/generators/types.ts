/**
 * Code Generator Types
 *
 * Core type definitions for the code generator system
 */

export interface GeneratorConfig {
	name: string
	description: string
	outputPath: string
	templateData: Record<string, any>
}

export interface GeneratedFile {
	path: string
	content: string
	overwrite?: boolean
}

export interface GeneratorResult {
	success: boolean
	files: GeneratedFile[]
	message: string
	errors?: string[]
}

export interface BaseGenerator {
	name: string
	description: string
	generate(config: GeneratorConfig): Promise<GeneratorResult>
	validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }>
}

export interface ApiProviderConfig {
	providerName: string
	className: string
	hasStreaming?: boolean
	requiresApiKey?: boolean
	baseUrl?: string
	defaultModel?: string
	supportedModels?: string[]
}

export interface ToolConfig {
	toolName: string
	description: string
	parameters: ToolParameter[]
	returnsValue?: boolean
	requiresApproval?: boolean
}

export interface ToolParameter {
	name: string
	type: string
	description: string
	required: boolean
	default?: any
}

export interface ComponentConfig {
	componentName: string
	componentType: "functional" | "class"
	hasState?: boolean
	hasProps?: boolean
	propTypes?: ComponentProp[]
	styling?: "styled-components" | "css-modules" | "inline" | "none"
}

export interface ComponentProp {
	name: string
	type: string
	required: boolean
	description: string
	default?: any
}

export interface LanguageConfig {
	languageName: string
	fileExtensions: string[]
	treeitterParser: string
	queries: LanguageQuery[]
}

export interface LanguageQuery {
	queryType: "class" | "function" | "method" | "interface" | "type" | "custom"
	query: string
}

export interface ScaffoldConfig {
	projectType: string
	projectName: string
	includeTests?: boolean
	includeTypes?: boolean
	includeDocs?: boolean
	framework?: string
}
