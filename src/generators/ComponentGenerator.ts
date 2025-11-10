/**
 * UI Component Generator
 *
 * Generates React components for the webview UI
 */

import path from "path"
import { AbstractBaseGenerator } from "./BaseGenerator"
import { GeneratorConfig, GeneratorResult, GeneratedFile, ComponentConfig } from "./types"
import { toPascalCase, renderTemplate, generateFileHeader, isValidIdentifier } from "./utils"

export class ComponentGenerator extends AbstractBaseGenerator {
	name = "component"
	description = "Generate a new React component for the webview UI"

	async validate(config: GeneratorConfig): Promise<{ valid: boolean; errors: string[] }> {
		const baseValidation = await super.validate(config)
		const errors = [...baseValidation.errors]

		const data = config.templateData as ComponentConfig

		if (!data.componentName) {
			errors.push("Component name is required")
		}

		if (data.componentName && !isValidIdentifier(data.componentName)) {
			errors.push("Component name must be a valid identifier")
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

		const data = config.templateData as ComponentConfig
		const componentName = toPascalCase(data.componentName)

		// Generate component file
		const componentContent = this.generateComponent(componentName, data)

		// Generate test file
		const testContent = this.generateTest(componentName, data)

		// Generate story file (for Storybook, if desired)
		const storyContent = this.generateStory(componentName, data)

		const files: GeneratedFile[] = [
			{
				path: path.join(config.outputPath, "webview-ui", "src", "components", `${componentName}.tsx`),
				content: componentContent,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "webview-ui", "src", "components", `${componentName}.test.tsx`),
				content: testContent,
				overwrite: false,
			},
			{
				path: path.join(config.outputPath, "webview-ui", "src", "components", `${componentName}.stories.tsx`),
				content: storyContent,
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
			`Successfully generated React component: ${componentName}\n\n` +
				`Files created:\n` +
				`- Component: webview-ui/src/components/${componentName}.tsx\n` +
				`- Test: webview-ui/src/components/${componentName}.test.tsx\n` +
				`- Story: webview-ui/src/components/${componentName}.stories.tsx\n\n` +
				`Next steps:\n` +
				`1. Implement the component logic\n` +
				`2. Add styling (${data.styling || "styled-components"})\n` +
				`3. Write comprehensive tests\n` +
				`4. Import and use the component where needed`
		)
	}

	private generateComponent(componentName: string, config: ComponentConfig): string {
		const hasStyledComponents = config.styling === "styled-components"

		const template = `{{fileHeader}}import React{{#if hasState}}, { useState, useEffect }{{/if}}{{#if isClass}}, { Component }{{/if}} from "react"
{{#if hasStyledComponents}}import styled from "styled-components"{{/if}}
{{#if hasVSCodeImports}}import { VSCodeButton } from "@vscode/webview-ui-toolkit/react"{{/if}}

{{#if hasProps}}
interface {{componentName}}Props {
{{#each propTypes}}	{{name}}{{#if required}}{{else}}?{{/if}}: {{type}}{{#if description}} // {{description}}{{/if}}
{{/each}}}
{{/if}}

{{#if hasStyledComponents}}
const Container = styled.div\`
	display: flex;
	flex-direction: column;
	gap: 10px;
	padding: 10px;
\`
{{/if}}

{{#if isFunctional}}
const {{componentName}}: React.FC<{{#if hasProps}}{{componentName}}Props{{else}}{}{{/if}}> = ({{#if hasProps}}{ {{#each propTypes}}{{name}}{{#if @last}}{{else}}, {{/if}}{{/each}} }{{/if}}) => {
	{{#if hasState}}
	const [state, setState] = useState<any>(null)

	useEffect(() => {
		// Component initialization
	}, [])
	{{/if}}

	return (
		{{#if hasStyledComponents}}<Container>{{else}}<div>{{/if}}
			<h2>{{componentName}}</h2>
			{{#if hasProps}}
			{/* Props: {{#each propTypes}}{{name}}{{#if @last}}{{else}}, {{/if}}{{/each}} */}
			{{/if}}
			{/* TODO: Implement component UI */}
		{{#if hasStyledComponents}}</Container>{{else}}</div>{{/if}}
	)
}
{{/if}}

{{#if isClass}}
class {{componentName}} extends Component<{{#if hasProps}}{{componentName}}Props{{else}}{}{{/if}}{{#if hasState}}, any{{/if}}> {
	{{#if hasState}}
	constructor(props: {{#if hasProps}}{{componentName}}Props{{else}}{}{{/if}}) {
		super(props)
		this.state = {
			// TODO: Initialize state
		}
	}

	componentDidMount() {
		// Component initialization
	}
	{{/if}}

	render() {
		return (
			{{#if hasStyledComponents}}<Container>{{else}}<div>{{/if}}
				<h2>{{componentName}}</h2>
				{{#if hasProps}}
				{/* Props: {{#each propTypes}}{{name}}{{#if @last}}{{else}}, {{/if}}{{/each}} */}
				{{/if}}
				{/* TODO: Implement component UI */}
			{{#if hasStyledComponents}}</Container>{{else}}</div>{{/if}}
		)
	}
}
{{/if}}

export default {{componentName}}
`

		const templateData = {
			fileHeader: generateFileHeader(`${componentName} Component`),
			componentName,
			hasProps: config.hasProps && config.propTypes && config.propTypes.length > 0,
			propTypes: config.propTypes || [],
			hasState: config.hasState || false,
			isFunctional: config.componentType === "functional",
			isClass: config.componentType === "class",
			hasStyledComponents,
			hasVSCodeImports: false, // Can be extended based on requirements
		}

		return renderTemplate(template, templateData)
	}

	private generateTest(componentName: string, config: ComponentConfig): string {
		const template = `{{fileHeader}}import React from "react"
import { render, screen } from "@testing-library/react"
import {{componentName}} from "./{{componentName}}"

describe("{{componentName}}", () => {
	it("should render without crashing", () => {
		render(<{{componentName}}{{#if hasProps}} {{#each propTypes}}{{#if required}}{{name}}={{"test-value"}}{{/if}}{{/each}}{{/if}} />)
		expect(screen.getByText("{{componentName}}")).toBeInTheDocument()
	})

	{{#if hasProps}}
	{{#each propTypes}}
	it("should handle {{name}} prop", () => {
		const {{name}} = "test-{{name}}"
		render(<{{../componentName}} {{name}}={{="{"}}{{{name}}}{{="}"}}} />)
		// TODO: Add assertions for {{name}} prop
	})

	{{/each}}
	{{/if}}

	{{#if hasState}}
	it("should update state correctly", () => {
		render(<{{componentName}} />)
		// TODO: Test state updates
	})
	{{/if}}
})
`

		const templateData = {
			fileHeader: generateFileHeader(`Tests for ${componentName} component`),
			componentName,
			hasProps: config.hasProps && config.propTypes && config.propTypes.length > 0,
			propTypes: config.propTypes || [],
			hasState: config.hasState || false,
		}

		return renderTemplate(template, templateData)
	}

	private generateStory(componentName: string, config: ComponentConfig): string {
		const template = `{{fileHeader}}import type { Meta, StoryObj } from "@storybook/react"
import {{componentName}} from "./{{componentName}}"

const meta: Meta<typeof {{componentName}}> = {
	title: "Components/{{componentName}}",
	component: {{componentName}},
	tags: ["autodocs"],
	{{#if hasProps}}
	argTypes: {
{{#each propTypes}}		{{name}}: {
			description: "{{description}}",
			{{#if required}}required: true,{{/if}}
		},
{{/each}}	},
	{{/if}}
}

export default meta
type Story = StoryObj<typeof {{componentName}}>

export const Default: Story = {
	{{#if hasProps}}
	args: {
{{#each propTypes}}		{{name}}: {{#if default}}{{default}}{{else}}{{#if required}}"default-{{name}}"{{else}}undefined{{/if}}{{/if}},
{{/each}}	},
	{{/if}}
}

{{#if hasState}}
export const WithState: Story = {
	args: {
		// TODO: Add args for state testing
	},
}
{{/if}}
`

		const templateData = {
			fileHeader: generateFileHeader(`Storybook stories for ${componentName} component`),
			componentName,
			hasProps: config.hasProps && config.propTypes && config.propTypes.length > 0,
			propTypes: config.propTypes || [],
			hasState: config.hasState || false,
		}

		return renderTemplate(template, templateData)
	}
}
