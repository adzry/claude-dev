#!/usr/bin/env node
/**
 * Code Generator CLI
 *
 * Command-line interface for running code generators
 */

import * as readline from "readline"
import { generatorRegistry } from "./index"
import { GeneratorConfig } from "./types"

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
})

function prompt(question: string): Promise<string> {
	return new Promise((resolve) => {
		rl.question(question, (answer) => {
			resolve(answer.trim())
		})
	})
}

async function selectGenerator(): Promise<string> {
	console.log("\n=== Code Generator CLI ===\n")
	console.log("Available generators:")

	const generators = generatorRegistry.getAllGenerators()
	generators.forEach((gen, index) => {
		console.log(`  ${index + 1}. ${gen.name} - ${gen.description}`)
	})

	const choice = await prompt("\nSelect a generator (number or name): ")

	// Check if input is a number
	const choiceNum = parseInt(choice)
	if (!isNaN(choiceNum) && choiceNum > 0 && choiceNum <= generators.length) {
		return generators[choiceNum - 1].name
	}

	// Check if input is a generator name
	const generator = generatorRegistry.getGenerator(choice)
	if (generator) {
		return choice
	}

	console.log("Invalid selection. Please try again.")
	return selectGenerator()
}

async function getApiProviderConfig(): Promise<any> {
	const providerName = await prompt("Provider name (e.g., Mistral, Groq): ")
	const className = await prompt("Class name (optional, press Enter to skip): ")
	const baseUrl = await prompt("Base URL (optional): ")
	const defaultModel = await prompt("Default model (optional): ")
	const hasStreaming = (await prompt("Supports streaming? (y/n): ")).toLowerCase() === "y"
	const requiresApiKey = (await prompt("Requires API key? (y/n, default: y): ")).toLowerCase() !== "n"

	return {
		providerName,
		className: className || undefined,
		baseUrl: baseUrl || undefined,
		defaultModel: defaultModel || undefined,
		hasStreaming,
		requiresApiKey,
	}
}

async function getToolConfig(): Promise<any> {
	const toolName = await prompt("Tool name (e.g., format_code): ")
	const description = await prompt("Tool description: ")
	const requiresApproval = (await prompt("Requires user approval? (y/n): ")).toLowerCase() === "y"
	const returnsValue = (await prompt("Returns a value? (y/n): ")).toLowerCase() === "y"

	const parameters: any[] = []
	let addMore = true

	while (addMore) {
		const paramName = await prompt("\nParameter name (or press Enter to finish): ")
		if (!paramName) {
			addMore = false
			break
		}

		const paramType = await prompt("Parameter type (string/number/boolean/array/object): ")
		const paramDesc = await prompt("Parameter description: ")
		const paramRequired = (await prompt("Required? (y/n): ")).toLowerCase() === "y"

		parameters.push({
			name: paramName,
			type: paramType,
			description: paramDesc,
			required: paramRequired,
		})
	}

	return {
		toolName,
		description,
		parameters,
		requiresApproval,
		returnsValue,
	}
}

async function getComponentConfig(): Promise<any> {
	const componentName = await prompt("Component name (e.g., UserProfile): ")
	const componentType = (await prompt("Component type (functional/class, default: functional): ")) || "functional"
	const hasState = (await prompt("Has state? (y/n): ")).toLowerCase() === "y"
	const hasProps = (await prompt("Has props? (y/n): ")).toLowerCase() === "y"

	let propTypes: any[] = []
	if (hasProps) {
		let addMore = true
		while (addMore) {
			const propName = await prompt("\nProp name (or press Enter to finish): ")
			if (!propName) {
				addMore = false
				break
			}

			const propType = await prompt("Prop type: ")
			const propDesc = await prompt("Prop description: ")
			const propRequired = (await prompt("Required? (y/n): ")).toLowerCase() === "y"

			propTypes.push({
				name: propName,
				type: propType,
				description: propDesc,
				required: propRequired,
			})
		}
	}

	const styling = await prompt("Styling approach (styled-components/css-modules/inline/none, default: styled-components): ")

	return {
		componentName,
		componentType,
		hasState,
		hasProps,
		propTypes,
		styling: styling || "styled-components",
	}
}

async function getLanguageConfig(): Promise<any> {
	const languageName = await prompt("Language name (e.g., Kotlin): ")
	const extensionsInput = await prompt("File extensions (comma-separated, e.g., kt,kts): ")
	const fileExtensions = extensionsInput.split(",").map((ext) => ext.trim())
	const treeitterParser = await prompt("Tree-sitter parser name (optional, defaults to language name): ")

	const queries: any[] = []
	let addMore = true

	console.log("\nDefine tree-sitter queries:")
	while (addMore) {
		const queryType = await prompt(
			"\nQuery type (class/function/method/interface/type/custom, or press Enter to finish): "
		)
		if (!queryType) {
			addMore = false
			break
		}

		let query = ""
		if (queryType === "custom") {
			console.log("Enter custom query (type END on a new line when finished):")
			let line = ""
			while (line !== "END") {
				line = await prompt("")
				if (line !== "END") {
					query += line + "\n"
				}
			}
		}

		queries.push({
			queryType,
			query: query || undefined,
		})
	}

	return {
		languageName,
		fileExtensions,
		treeitterParser: treeitterParser || undefined,
		queries,
	}
}

async function getScaffoldConfig(): Promise<any> {
	console.log("\nAvailable project types:")
	console.log("  1. api-route - REST API route")
	console.log("  2. crud-service - CRUD service")
	console.log("  3. react-feature - React feature module")
	console.log("  4. test-suite - Test suite")
	console.log("  5. vscode-extension - VSCode extension")
	console.log("  6. node-cli - Node.js CLI application")

	const projectType = await prompt("\nProject type: ")
	const projectName = await prompt("Project name: ")
	const includeTests = (await prompt("Include tests? (y/n, default: y): ")).toLowerCase() !== "n"
	const includeTypes = (await prompt("Include TypeScript types? (y/n, default: y): ")).toLowerCase() !== "n"
	const includeDocs = (await prompt("Include documentation? (y/n, default: n): ")).toLowerCase() === "y"
	const framework = await prompt("Framework (optional): ")

	return {
		projectType,
		projectName,
		includeTests,
		includeTypes,
		includeDocs,
		framework: framework || undefined,
	}
}

async function getGeneratorConfig(generatorName: string): Promise<any> {
	switch (generatorName) {
		case "api-provider":
			return getApiProviderConfig()
		case "tool":
			return getToolConfig()
		case "component":
			return getComponentConfig()
		case "language-support":
			return getLanguageConfig()
		case "scaffold":
			return getScaffoldConfig()
		default:
			return {}
	}
}

async function main() {
	try {
		const generatorName = await selectGenerator()
		console.log(`\nSelected: ${generatorName}\n`)

		const name = await prompt("Generator name (used for file naming): ")
		const outputPath = (await prompt("Output path (default: current directory): ")) || process.cwd()

		const templateData = await getGeneratorConfig(generatorName)

		const config: GeneratorConfig = {
			name,
			description: `Generated ${generatorName}`,
			outputPath,
			templateData,
		}

		console.log("\n=== Generating Code ===\n")

		const result = await generatorRegistry.generate(generatorName, config)

		if (result.success) {
			console.log("✓ Success!")
			console.log(`\n${result.message}`)
			console.log(`\nFiles generated: ${result.files.length}`)
			result.files.forEach((file) => {
				console.log(`  - ${file.path}`)
			})
		} else {
			console.log("✗ Error!")
			console.log(`\n${result.message}`)
			if (result.errors && result.errors.length > 0) {
				console.log("\nErrors:")
				result.errors.forEach((error) => {
					console.log(`  - ${error}`)
				})
			}
		}
	} catch (error) {
		console.error("Error:", error)
	} finally {
		rl.close()
	}
}

// Run if called directly
if (require.main === module) {
	main()
}

export { main }
