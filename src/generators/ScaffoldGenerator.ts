/**
 * Project Scaffolding Generator
 *
 * Generates project templates and boilerplate code for common patterns
 */

import path from "path"
import { AbstractBaseGenerator } from "./BaseGenerator"
import { GeneratorConfig, GeneratorResult, GeneratedFile, ScaffoldConfig } from "./types"
import { toKebabCase, toPascalCase, renderTemplate, generateFileHeader } from "./utils"

export class ScaffoldGenerator extends AbstractBaseGenerator {
	name = "scaffold"
	description = "Generate project scaffolding and boilerplate code"

	private templates: Record<string, (config: ScaffoldConfig) => GeneratedFile[]> = {
		"api-route": this.generateApiRoute.bind(this),
		"crud-service": this.generateCrudService.bind(this),
		"react-feature": this.generateReactFeature.bind(this),
		"test-suite": this.generateTestSuite.bind(this),
		"vscode-extension": this.generateVSCodeExtension.bind(this),
		"node-cli": this.generateNodeCli.bind(this),
	}

	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const baseValidation = await super.validate(config)
		const errors = [...baseValidation.errors]

		const data = config.templateData as ScaffoldConfig

		if (!data.projectType) {
			errors.push("Project type is required")
		}

		if (data.projectType && !this.templates[data.projectType]) {
			errors.push(
				`Unknown project type: ${data.projectType}. Available types: ${Object.keys(this.templates).join(", ")}`
			)
		}

		if (!data.projectName) {
			errors.push("Project name is required")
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

		const data = config.templateData as ScaffoldConfig
		const generator = this.templates[data.projectType]

		if (!generator) {
			return this.createErrorResult([`No generator found for project type: ${data.projectType}`])
		}

		const files = generator(data).map((file) => ({
			...file,
			path: path.join(config.outputPath, file.path),
		}))

		// Write files
		const writeResult = await this.writeFiles(files)
		if (!writeResult.success) {
			return this.createErrorResult(writeResult.errors)
		}

		return this.createSuccessResult(
			files,
			`Successfully generated ${data.projectType} scaffold: ${data.projectName}\n\n` +
				`Files created: ${files.length}\n\n` +
				`Next steps:\n` +
				`1. Review the generated files\n` +
				`2. Install dependencies (if applicable)\n` +
				`3. Customize the code for your needs\n` +
				`4. Run tests to verify the setup`
		)
	}

	private generateApiRoute(config: ScaffoldConfig): GeneratedFile[] {
		const routeName = toKebabCase(config.projectName)
		const handlerName = toPascalCase(config.projectName) + "Handler"

		const routeFile = `${generateFileHeader("API Route for " + config.projectName)}import express, { Request, Response, NextFunction } from "express"

const router = express.Router()

/**
 * GET /${routeName}
 * Get all ${config.projectName}
 */
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
	try {
		// TODO: Implement GET logic
		res.json({
			success: true,
			data: [],
		})
	} catch (error) {
		next(error)
	}
})

/**
 * GET /${routeName}/:id
 * Get a specific ${config.projectName} by ID
 */
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
	try {
		const { id } = req.params
		// TODO: Implement GET by ID logic
		res.json({
			success: true,
			data: { id },
		})
	} catch (error) {
		next(error)
	}
})

/**
 * POST /${routeName}
 * Create a new ${config.projectName}
 */
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
	try {
		const data = req.body
		// TODO: Implement POST logic
		res.status(201).json({
			success: true,
			data,
		})
	} catch (error) {
		next(error)
	}
})

/**
 * PUT /${routeName}/:id
 * Update a ${config.projectName}
 */
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
	try {
		const { id } = req.params
		const data = req.body
		// TODO: Implement PUT logic
		res.json({
			success: true,
			data: { id, ...data },
		})
	} catch (error) {
		next(error)
	}
})

/**
 * DELETE /${routeName}/:id
 * Delete a ${config.projectName}
 */
router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
	try {
		const { id } = req.params
		// TODO: Implement DELETE logic
		res.json({
			success: true,
			message: \`\${config.projectName} deleted\`,
		})
	} catch (error) {
		next(error)
	}
})

export default router
`

		const testFile = `${generateFileHeader("Tests for " + config.projectName + " API")}import request from "supertest"
import express from "express"
import router from "./${routeName}"

const app = express()
app.use(express.json())
app.use("/${routeName}", router)

describe("${config.projectName} API Routes", () => {
	describe("GET /${routeName}", () => {
		it("should return all items", async () => {
			const response = await request(app).get("/${routeName}")
			expect(response.status).toBe(200)
			expect(response.body.success).toBe(true)
		})
	})

	describe("GET /${routeName}/:id", () => {
		it("should return a specific item", async () => {
			const response = await request(app).get("/${routeName}/123")
			expect(response.status).toBe(200)
			expect(response.body.success).toBe(true)
		})
	})

	describe("POST /${routeName}", () => {
		it("should create a new item", async () => {
			const data = { name: "Test" }
			const response = await request(app).post("/${routeName}").send(data)
			expect(response.status).toBe(201)
			expect(response.body.success).toBe(true)
		})
	})

	describe("PUT /${routeName}/:id", () => {
		it("should update an item", async () => {
			const data = { name: "Updated" }
			const response = await request(app).put("/${routeName}/123").send(data)
			expect(response.status).toBe(200)
			expect(response.body.success).toBe(true)
		})
	})

	describe("DELETE /${routeName}/:id", () => {
		it("should delete an item", async () => {
			const response = await request(app).delete("/${routeName}/123")
			expect(response.status).toBe(200)
			expect(response.body.success).toBe(true)
		})
	})
})
`

		const files: GeneratedFile[] = [
			{
				path: `routes/${routeName}.ts`,
				content: routeFile,
			},
		]

		if (config.includeTests) {
			files.push({
				path: `routes/${routeName}.test.ts`,
				content: testFile,
			})
		}

		return files
	}

	private generateCrudService(config: ScaffoldConfig): GeneratedFile[] {
		const serviceName = toPascalCase(config.projectName) + "Service"
		const modelName = toPascalCase(config.projectName)

		const serviceFile = `${generateFileHeader(serviceName)}export interface ${modelName} {
	id: string
	createdAt: Date
	updatedAt: Date
	// TODO: Add more fields
}

export interface Create${modelName}Input {
	// TODO: Define input fields
}

export interface Update${modelName}Input {
	// TODO: Define input fields
}

export class ${serviceName} {
	private items: Map<string, ${modelName}> = new Map()

	async findAll(): Promise<${modelName}[]> {
		return Array.from(this.items.values())
	}

	async findById(id: string): Promise<${modelName} | null> {
		return this.items.get(id) || null
	}

	async create(input: Create${modelName}Input): Promise<${modelName}> {
		const item: ${modelName} = {
			id: this.generateId(),
			createdAt: new Date(),
			updatedAt: new Date(),
			...input,
		}
		this.items.set(item.id, item)
		return item
	}

	async update(id: string, input: Update${modelName}Input): Promise<${modelName} | null> {
		const item = this.items.get(id)
		if (!item) {
			return null
		}

		const updated: ${modelName} = {
			...item,
			...input,
			updatedAt: new Date(),
		}
		this.items.set(id, updated)
		return updated
	}

	async delete(id: string): Promise<boolean> {
		return this.items.delete(id)
	}

	private generateId(): string {
		return Math.random().toString(36).substring(2, 15)
	}
}
`

		return [
			{
				path: `services/${serviceName}.ts`,
				content: serviceFile,
			},
		]
	}

	private generateReactFeature(config: ScaffoldConfig): GeneratedFile[] {
		const featureName = toPascalCase(config.projectName)
		const files: GeneratedFile[] = []

		// Component
		const componentFile = `${generateFileHeader(featureName + " Component")}import React, { useState, useEffect } from "react"
import styled from "styled-components"

interface ${featureName}Props {
	// TODO: Define props
}

const Container = styled.div\`
	padding: 20px;
\`

const ${featureName}: React.FC<${featureName}Props> = () => {
	const [loading, setLoading] = useState(false)

	useEffect(() => {
		// Component initialization
	}, [])

	return (
		<Container>
			<h1>${featureName}</h1>
			{/* TODO: Implement UI */}
		</Container>
	)
}

export default ${featureName}
`

		// Hook
		const hookFile = `${generateFileHeader("use" + featureName + " Hook")}import { useState, useEffect } from "react"

export interface Use${featureName}Result {
	loading: boolean
	error: Error | null
	// TODO: Add more return values
}

export function use${featureName}(): Use${featureName}Result {
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<Error | null>(null)

	useEffect(() => {
		// Hook logic
	}, [])

	return {
		loading,
		error,
	}
}
`

		// Types
		const typesFile = `${generateFileHeader(featureName + " Types")}export interface ${featureName}Item {
	id: string
	createdAt: Date
	// TODO: Add more fields
}

export interface ${featureName}State {
	items: ${featureName}Item[]
	loading: boolean
	error: Error | null
}
`

		files.push(
			{
				path: `features/${config.projectName}/components/${featureName}.tsx`,
				content: componentFile,
			},
			{
				path: `features/${config.projectName}/hooks/use${featureName}.ts`,
				content: hookFile,
			}
		)

		if (config.includeTypes) {
			files.push({
				path: `features/${config.projectName}/types.ts`,
				content: typesFile,
			})
		}

		return files
	}

	private generateTestSuite(config: ScaffoldConfig): GeneratedFile[] {
		const suiteName = toPascalCase(config.projectName)

		const testFile = `${generateFileHeader(suiteName + " Test Suite")}describe("${suiteName}", () => {
	describe("Unit Tests", () => {
		it("should pass", () => {
			expect(true).toBe(true)
		})
	})

	describe("Integration Tests", () => {
		it("should pass", () => {
			expect(true).toBe(true)
		})
	})

	describe("E2E Tests", () => {
		it("should pass", () => {
			expect(true).toBe(true)
		})
	})
})
`

		return [
			{
				path: `tests/${config.projectName}.test.ts`,
				content: testFile,
			},
		]
	}

	private generateVSCodeExtension(config: ScaffoldConfig): GeneratedFile[] {
		const extensionName = config.projectName

		const extensionFile = `${generateFileHeader("VSCode Extension")}import * as vscode from "vscode"

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension "${extensionName}" is now active')

	const disposable = vscode.commands.registerCommand(
		"${extensionName}.helloWorld",
		() => {
			vscode.window.showInformationMessage("Hello from ${extensionName}!")
		}
	)

	context.subscriptions.push(disposable)
}

export function deactivate() {}
`

		const packageJson = `{
	"name": "${extensionName}",
	"displayName": "${extensionName}",
	"description": "",
	"version": "0.0.1",
	"engines": {
		"vscode": "^1.74.0"
	},
	"categories": ["Other"],
	"activationEvents": [],
	"main": "./out/extension.js",
	"contributes": {
		"commands": [
			{
				"command": "${extensionName}.helloWorld",
				"title": "Hello World"
			}
		]
	},
	"scripts": {
		"vscode:prepublish": "npm run compile",
		"compile": "tsc -p ./",
		"watch": "tsc -watch -p ./"
	},
	"devDependencies": {
		"@types/vscode": "^1.74.0",
		"@types/node": "16.x",
		"typescript": "^4.9.4"
	}
}
`

		return [
			{
				path: `src/extension.ts`,
				content: extensionFile,
			},
			{
				path: `package.json`,
				content: packageJson,
			},
		]
	}

	private generateNodeCli(config: ScaffoldConfig): GeneratedFile[] {
		const cliName = toKebabCase(config.projectName)

		const indexFile = `#!/usr/bin/env node
${generateFileHeader("CLI Entry Point")}import { program } from "commander"
import { version } from "../package.json"

program
	.name("${cliName}")
	.description("CLI for ${config.projectName}")
	.version(version)

program
	.command("hello")
	.description("Say hello")
	.argument("[name]", "Name to greet")
	.action((name) => {
		console.log(\`Hello \${name || "World"}!\`)
	})

program.parse()
`

		const packageJson = `{
	"name": "${cliName}",
	"version": "1.0.0",
	"description": "CLI for ${config.projectName}",
	"main": "dist/index.js",
	"bin": {
		"${cliName}": "./dist/index.js"
	},
	"scripts": {
		"build": "tsc",
		"start": "node dist/index.js"
	},
	"dependencies": {
		"commander": "^11.0.0"
	},
	"devDependencies": {
		"@types/node": "^20.0.0",
		"typescript": "^5.0.0"
	}
}
`

		return [
			{
				path: `src/index.ts`,
				content: indexFile,
			},
			{
				path: `package.json`,
				content: packageJson,
			},
		]
	}
}
