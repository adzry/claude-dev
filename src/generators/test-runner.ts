/**
 * Generator Test Runner
 *
 * Quick test to verify all generators work correctly
 */

import { generatorRegistry } from "./index"

async function testGenerator(name: string, config: any): Promise<boolean> {
	try {
		console.log(`Testing ${name}...`)
		const result = await generatorRegistry.generate(name, config)

		if (result.success) {
			console.log(`✓ ${name} passed`)
			console.log(`  Generated ${result.files.length} files`)
			return true
		} else {
			console.log(`✗ ${name} failed`)
			console.log(`  Errors:`, result.errors)
			return false
		}
	} catch (error) {
		console.log(`✗ ${name} threw exception`)
		console.error(error)
		return false
	}
}

export async function runTests(): Promise<void> {
	console.log("=== Generator Test Suite ===\n")

	const results: Record<string, boolean> = {}

	// Test API Provider Generator
	results["api-provider"] = await testGenerator("api-provider", {
		name: "test-provider",
		description: "Test API Provider",
		outputPath: "/tmp/generator-test",
		templateData: {
			providerName: "TestProvider",
			hasStreaming: true,
			requiresApiKey: true,
		},
	})

	// Test Tool Generator
	results["tool"] = await testGenerator("tool", {
		name: "test-tool",
		description: "Test Tool",
		outputPath: "/tmp/generator-test",
		templateData: {
			toolName: "test_tool",
			description: "A test tool",
			parameters: [
				{
					name: "input",
					type: "string",
					description: "Test input",
					required: true,
				},
			],
		},
	})

	// Test Component Generator
	results["component"] = await testGenerator("component", {
		name: "test-component",
		description: "Test Component",
		outputPath: "/tmp/generator-test",
		templateData: {
			componentName: "TestComponent",
			componentType: "functional",
			hasState: true,
			hasProps: true,
			propTypes: [
				{
					name: "testProp",
					type: "string",
					description: "Test prop",
					required: true,
				},
			],
		},
	})

	// Test Language Support Generator
	results["language-support"] = await testGenerator("language-support", {
		name: "test-lang",
		description: "Test Language",
		outputPath: "/tmp/generator-test",
		templateData: {
			languageName: "TestLang",
			fileExtensions: ["tl"],
			queries: [
				{
					queryType: "function",
				},
			],
		},
	})

	// Test Scaffold Generator
	results["scaffold"] = await testGenerator("scaffold", {
		name: "test-scaffold",
		description: "Test Scaffold",
		outputPath: "/tmp/generator-test",
		templateData: {
			projectType: "api-route",
			projectName: "test",
			includeTests: true,
		},
	})

	// Summary
	console.log("\n=== Test Summary ===")
	const total = Object.keys(results).length
	const passed = Object.values(results).filter((r) => r).length
	const failed = total - passed

	console.log(`Total: ${total}`)
	console.log(`Passed: ${passed}`)
	console.log(`Failed: ${failed}`)

	if (failed === 0) {
		console.log("\n✓ All tests passed!")
	} else {
		console.log("\n✗ Some tests failed")
		Object.entries(results).forEach(([name, result]) => {
			if (!result) {
				console.log(`  - ${name}`)
			}
		})
	}
}

// Run if called directly
if (require.main === module) {
	runTests()
		.then(() => {
			console.log("\nTests complete")
		})
		.catch((error) => {
			console.error("Test runner error:", error)
			process.exit(1)
		})
}
