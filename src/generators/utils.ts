/**
 * Code Generator Utilities
 *
 * Utility functions for code generation including template rendering,
 * file manipulation, and naming conventions
 */

import * as fs from "fs"
import * as path from "path"

/**
 * Convert a string to PascalCase
 */
export function toPascalCase(str: string): string {
	return str
		.replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
		.replace(/^[a-z]/, (char) => char.toUpperCase())
}

/**
 * Convert a string to camelCase
 */
export function toCamelCase(str: string): string {
	const pascal = toPascalCase(str)
	return pascal.charAt(0).toLowerCase() + pascal.slice(1)
}

/**
 * Convert a string to kebab-case
 */
export function toKebabCase(str: string): string {
	return str
		.replace(/([a-z])([A-Z])/g, "$1-$2")
		.replace(/[\s_]+/g, "-")
		.toLowerCase()
}

/**
 * Convert a string to snake_case
 */
export function toSnakeCase(str: string): string {
	return str
		.replace(/([a-z])([A-Z])/g, "$1_$2")
		.replace(/[\s-]+/g, "_")
		.toLowerCase()
}

/**
 * Convert a string to SCREAMING_SNAKE_CASE
 */
export function toScreamingSnakeCase(str: string): string {
	return toSnakeCase(str).toUpperCase()
}

/**
 * Render a template with the given data
 */
export function renderTemplate(template: string, data: Record<string, any>): string {
	let result = template

	// Replace all {{variable}} with values from data
	Object.keys(data).forEach((key) => {
		const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g")
		const value = data[key]
		result = result.replace(regex, String(value))
	})

	// Handle conditional blocks {{#if condition}}...{{/if}}
	result = result.replace(/{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g, (match, condition, content) => {
		return data[condition] ? content : ""
	})

	// Handle loop blocks {{#each array}}...{{/each}}
	result = result.replace(/{{#each\s+(\w+)}}([\s\S]*?){{\/each}}/g, (match, arrayName, content) => {
		const array = data[arrayName]
		if (!Array.isArray(array)) return ""

		return array
			.map((item) => {
				let itemContent = content
				// Replace item properties
				Object.keys(item).forEach((key) => {
					const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g")
					itemContent = itemContent.replace(regex, String(item[key]))
				})
				return itemContent
			})
			.join("")
	})

	return result
}

/**
 * Ensure a directory exists, creating it if necessary
 */
export async function ensureDirectory(dirPath: string): Promise<void> {
	if (!fs.existsSync(dirPath)) {
		await fs.promises.mkdir(dirPath, { recursive: true })
	}
}

/**
 * Write a file to disk with directory creation
 */
export async function writeFile(filePath: string, content: string): Promise<void> {
	const dir = path.dirname(filePath)
	await ensureDirectory(dir)
	await fs.promises.writeFile(filePath, content, "utf-8")
}

/**
 * Check if a file exists
 */
export function fileExists(filePath: string): boolean {
	return fs.existsSync(filePath)
}

/**
 * Read a file from disk
 */
export async function readFile(filePath: string): Promise<string> {
	return await fs.promises.readFile(filePath, "utf-8")
}

/**
 * Generate a timestamp string
 */
export function generateTimestamp(): string {
	return new Date().toISOString().replace(/[:.]/g, "-")
}

/**
 * Validate a JavaScript/TypeScript identifier
 */
export function isValidIdentifier(name: string): boolean {
	return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name)
}

/**
 * Format TypeScript code with basic indentation
 */
export function formatTypeScript(code: string, indentSize: number = 2): string {
	const lines = code.split("\n")
	let indentLevel = 0
	const formatted: string[] = []

	lines.forEach((line) => {
		const trimmed = line.trim()
		if (!trimmed) {
			formatted.push("")
			return
		}

		// Decrease indent for closing braces
		if (trimmed.startsWith("}") || trimmed.startsWith("]") || trimmed.startsWith(")")) {
			indentLevel = Math.max(0, indentLevel - 1)
		}

		// Add indentation
		formatted.push(" ".repeat(indentLevel * indentSize) + trimmed)

		// Increase indent for opening braces
		if (trimmed.endsWith("{") || trimmed.endsWith("[") || trimmed.endsWith("(")) {
			indentLevel++
		}

		// Decrease indent if line both opens and closes
		if (
			(trimmed.startsWith("}") || trimmed.startsWith("]")) &&
			(trimmed.endsWith("{") || trimmed.endsWith("["))
		) {
			// Already handled
		}
	})

	return formatted.join("\n")
}

/**
 * Generate a file header comment
 */
export function generateFileHeader(description: string, author?: string): string {
	const timestamp = new Date().toISOString()
	let header = `/**\n * ${description}\n *\n`

	if (author) {
		header += ` * @author ${author}\n`
	}

	header += ` * @generated ${timestamp}\n */\n\n`

	return header
}

/**
 * Pluralize a word (simple implementation)
 */
export function pluralize(word: string): string {
	if (word.endsWith("y")) {
		return word.slice(0, -1) + "ies"
	}
	if (word.endsWith("s") || word.endsWith("x") || word.endsWith("ch") || word.endsWith("sh")) {
		return word + "es"
	}
	return word + "s"
}

/**
 * Singularize a word (simple implementation)
 */
export function singularize(word: string): string {
	if (word.endsWith("ies")) {
		return word.slice(0, -3) + "y"
	}
	if (word.endsWith("es")) {
		return word.slice(0, -2)
	}
	if (word.endsWith("s")) {
		return word.slice(0, -1)
	}
	return word
}
