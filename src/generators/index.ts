/**
 * Code Generator Registry
 *
 * Central registry for all code generators
 */

import { BaseGenerator, GeneratorConfig, GeneratorResult } from "./types"
import { ApiProviderGenerator } from "./ApiProviderGenerator"
import { ToolGenerator } from "./ToolGenerator"
import { ComponentGenerator } from "./ComponentGenerator"
import { LanguageSupportGenerator } from "./LanguageSupportGenerator"
import { ScaffoldGenerator } from "./ScaffoldGenerator"

export class GeneratorRegistry {
	private generators: Map<string, BaseGenerator> = new Map()

	constructor() {
		this.registerGenerator(new ApiProviderGenerator())
		this.registerGenerator(new ToolGenerator())
		this.registerGenerator(new ComponentGenerator())
		this.registerGenerator(new LanguageSupportGenerator())
		this.registerGenerator(new ScaffoldGenerator())
	}

	/**
	 * Register a generator
	 */
	registerGenerator(generator: BaseGenerator): void {
		this.generators.set(generator.name, generator)
	}

	/**
	 * Get a generator by name
	 */
	getGenerator(name: string): BaseGenerator | undefined {
		return this.generators.get(name)
	}

	/**
	 * Get all registered generators
	 */
	getAllGenerators(): BaseGenerator[] {
		return Array.from(this.generators.values())
	}

	/**
	 * List all available generator names
	 */
	listGenerators(): string[] {
		return Array.from(this.generators.keys())
	}

	/**
	 * Generate code using a specific generator
	 */
	async generate(generatorName: string, config: GeneratorConfig): Promise<GeneratorResult> {
		const generator = this.getGenerator(generatorName)

		if (!generator) {
			return {
				success: false,
				files: [],
				message: `Generator not found: ${generatorName}`,
				errors: [`Available generators: ${this.listGenerators().join(", ")}`],
			}
		}

		return await generator.generate(config)
	}
}

// Export singleton instance
export const generatorRegistry = new GeneratorRegistry()

// Export all generators
export { ApiProviderGenerator } from "./ApiProviderGenerator"
export { ToolGenerator } from "./ToolGenerator"
export { ComponentGenerator } from "./ComponentGenerator"
export { LanguageSupportGenerator } from "./LanguageSupportGenerator"
export { ScaffoldGenerator } from "./ScaffoldGenerator"

// Export types
export * from "./types"
export * from "./utils"
