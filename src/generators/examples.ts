/**
 * Code Generator Examples
 *
 * Example usage of all generators
 */

import { generatorRegistry } from "./index"
import * as path from "path"

/**
 * Example 1: API Provider Generator
 */
export async function exampleApiProvider() {
	const result = await generatorRegistry.generate("api-provider", {
		name: "groq-provider",
		description: "Groq API Provider",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			providerName: "Groq",
			className: "GroqHandler",
			hasStreaming: true,
			requiresApiKey: true,
			baseUrl: "https://api.groq.com/openai/v1",
			defaultModel: "llama-3.1-70b-versatile",
			supportedModels: ["llama-3.1-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
		},
	})

	console.log("API Provider Generator Result:", result)
	return result
}

/**
 * Example 2: Tool Generator
 */
export async function exampleTool() {
	const result = await generatorRegistry.generate("tool", {
		name: "format-code",
		description: "Format Code Tool",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			toolName: "format_code",
			description: "Format code using Prettier or other formatters",
			parameters: [
				{
					name: "code",
					type: "string",
					description: "The code to format",
					required: true,
				},
				{
					name: "language",
					type: "string",
					description: "Programming language (javascript, typescript, python, etc.)",
					required: true,
				},
				{
					name: "options",
					type: "object",
					description: "Formatter options",
					required: false,
				},
			],
			requiresApproval: false,
			returnsValue: true,
		},
	})

	console.log("Tool Generator Result:", result)
	return result
}

/**
 * Example 3: Component Generator
 */
export async function exampleComponent() {
	const result = await generatorRegistry.generate("component", {
		name: "user-profile",
		description: "User Profile Component",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			componentName: "UserProfile",
			componentType: "functional",
			hasState: true,
			hasProps: true,
			propTypes: [
				{
					name: "userId",
					type: "string",
					description: "The user's unique identifier",
					required: true,
				},
				{
					name: "showAvatar",
					type: "boolean",
					description: "Whether to show the user's avatar",
					required: false,
					default: true,
				},
				{
					name: "onUpdate",
					type: "(user: User) => void",
					description: "Callback when user profile is updated",
					required: false,
				},
			],
			styling: "styled-components",
		},
	})

	console.log("Component Generator Result:", result)
	return result
}

/**
 * Example 4: Language Support Generator
 */
export async function exampleLanguageSupport() {
	const result = await generatorRegistry.generate("language-support", {
		name: "kotlin",
		description: "Kotlin Language Support",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			languageName: "Kotlin",
			fileExtensions: ["kt", "kts"],
			treeitterParser: "kotlin",
			queries: [
				{
					queryType: "class",
				},
				{
					queryType: "function",
				},
				{
					queryType: "interface",
				},
				{
					queryType: "custom",
					query: `(property_declaration
  name: (simple_identifier) @name.definition.property) @definition.property`,
				},
			],
		},
	})

	console.log("Language Support Generator Result:", result)
	return result
}

/**
 * Example 5: Scaffold Generator - API Route
 */
export async function exampleScaffoldApiRoute() {
	const result = await generatorRegistry.generate("scaffold", {
		name: "users-api",
		description: "Users API Route",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			projectType: "api-route",
			projectName: "users",
			includeTests: true,
			includeTypes: true,
			includeDocs: false,
		},
	})

	console.log("Scaffold (API Route) Generator Result:", result)
	return result
}

/**
 * Example 6: Scaffold Generator - React Feature
 */
export async function exampleScaffoldReactFeature() {
	const result = await generatorRegistry.generate("scaffold", {
		name: "dashboard-feature",
		description: "Dashboard Feature Module",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			projectType: "react-feature",
			projectName: "dashboard",
			includeTests: true,
			includeTypes: true,
			includeDocs: true,
		},
	})

	console.log("Scaffold (React Feature) Generator Result:", result)
	return result
}

/**
 * Example 7: Scaffold Generator - Node CLI
 */
export async function exampleScaffoldNodeCli() {
	const result = await generatorRegistry.generate("scaffold", {
		name: "deploy-cli",
		description: "Deployment CLI Tool",
		outputPath: path.join(process.cwd(), "generated-examples"),
		templateData: {
			projectType: "node-cli",
			projectName: "deploy",
			includeTests: true,
			includeTypes: true,
		},
	})

	console.log("Scaffold (Node CLI) Generator Result:", result)
	return result
}

/**
 * Run all examples
 */
export async function runAllExamples() {
	console.log("=== Running All Generator Examples ===\n")

	try {
		console.log("1. API Provider Generator")
		await exampleApiProvider()
		console.log("\n---\n")

		console.log("2. Tool Generator")
		await exampleTool()
		console.log("\n---\n")

		console.log("3. Component Generator")
		await exampleComponent()
		console.log("\n---\n")

		console.log("4. Language Support Generator")
		await exampleLanguageSupport()
		console.log("\n---\n")

		console.log("5. Scaffold Generator - API Route")
		await exampleScaffoldApiRoute()
		console.log("\n---\n")

		console.log("6. Scaffold Generator - React Feature")
		await exampleScaffoldReactFeature()
		console.log("\n---\n")

		console.log("7. Scaffold Generator - Node CLI")
		await exampleScaffoldNodeCli()
		console.log("\n---\n")

		console.log("=== All Examples Completed ===")
	} catch (error) {
		console.error("Error running examples:", error)
	}
}

// Run if called directly
if (require.main === module) {
	runAllExamples()
}
