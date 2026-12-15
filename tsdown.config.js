import { defineConfig } from 'tsdown';

export default defineConfig({
	entry: './backend/main.ts',
	outDir: './backend/dist',
	format: 'esm',
	platform: 'browser',
	target: 'es2022',
	dts: false,
	minify: true,
	clean: true,
	fixedExtension: false,
	deps: {
		alwaysBundle: [/.*/],
		onlyBundle: false,
	},
	outputOptions: {
		codeSplitting: false,
	},
});
