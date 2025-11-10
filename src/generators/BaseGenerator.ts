/**
 * Base Generator
 *
 * Abstract base class for all code generators
 */

import { BaseGenerator, GeneratorConfig, GeneratorResult, GeneratedFile } from "./types"
import { writeFile, fileExists } from "./utils"

export abstract class AbstractBaseGenerator implements BaseGenerator {
	abstract name: string
	abstract description: string

	/**
	 * Generate code based on the configuration
	 */
	abstract generate(config: GeneratorConfig): Promise<GeneratorResult>

	/**
	 * Validate the configuration
	 */
	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const errors: string[] = []

		if (!config.name) {
			errors.push("Name is required")
		}

		if (!config.outputPath) {
			errors.push("Output path is required")
		}

		return {
			valid: errors.length === 0,
			errors,
		}
	}

	/**
	 * Write generated files to disk
	 */
	protected async writeFiles(files: GeneratedFile[]): Promise<{ success: boolean; errors: string[] }> {
		const errors: string[] = []

		for (const file of files) {
			try {
				// Check if file exists and overwrite is false
				if (!file.overwrite && fileExists(file.path)) {
					errors.push(`File already exists: ${file.path}`)
					continue
				}

				await writeFile(file.path, file.content)
			} catch (error) {
				errors.push(`Failed to write ${file.path}: ${error}`)
			}
		}

		return {
			success: errors.length === 0,
			errors,
		}
	}

	/**
	 * Create a success result
	 */
	protected createSuccessResult(files: GeneratedFile[], message: string): GeneratorResult {
		return {
			success: true,
			files,
			message,
		}
	}

	/**
	 * Create an error result
	 */
	protected createErrorResult(errors: string[]): GeneratorResult {
		return {
			success: false,
			files: [],
			message: "Generation failed",
			errors,
		}
	}
}
