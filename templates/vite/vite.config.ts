import type { UserConfig } from "vite";
import path from "node:path";
import fs from 'node:fs';
import vttSync from "foundryvtt-sync/vite";
import { defineConfig } from "vite";
import moduleJSON from "./module.json" with { type: "json" };
import postcssPresetEnv from "postcss-preset-env";
import 'dotenv/config'

const target = "es2022"; // Build target for the final bundle.
const cssTarget = ["chrome123", "firefox120", "safari17.5"]; // Oldest browsers with light-dark(), so Lightning CSS keeps the CSS as written.
const noPacks = process.env.NO_PACKS === "true"; // Skip compendium compilation (watch/no-packs builds).
const foundryPort = Number(process.env.FOUNDRY_PORT || 30000); // Which port your FoundryVTT instance is hosted at.
const devPort = Number(process.env.DEV_PORT || 30001); // Which port you want to use for development.
const libEntry = "index.ts"; // The main entry file to begin crawling from (root being `src/`).

const postcss = {
	inject: false,
	sourceMap: true,
	extensions: [".css"],
	plugins: [postcssPresetEnv],
};

const PACKAGE_ID = `modules/${moduleJSON.id}`;


export default defineConfig(({ command }) => {
	if (command === 'serve') console.log(`Running foundry port ${foundryPort} -> dev port ${devPort}`);
	return {
		root: "src/", // Source location.
		base: `/${PACKAGE_ID}/dist`, // Base module path.
		publicDir: false, // No public resources to copy.
		cacheDir: "../.vite-cache", // Relative from root directory.

		resolve: {
			conditions: ["browser", "import", "default"], // Only use browser-compatible exports from node modules.
			alias: {
				$lib: path.resolve(import.meta.dirname, "./src/lib"),
				moduleJSON: path.resolve(import.meta.dirname, "./module.json"),
				// Modify also the tsconfig.json file to include the alias
			},
		},

		oxc: { target }, // https://vite.dev/config/shared-options#oxc

		// Library mode leaves `process.env` for the consumer to replace, but Foundry has no `process`, so dependencies that check it would throw.
		define: { "process.env.NODE_ENV": JSON.stringify(command === "serve" ? "development" : "production") },

		css: { postcss }, // https://vite.dev/config/shared-options#css-postcss

		server: {
			port: devPort,
			open: "/game",
			proxy: {
				// Serves static files from main Foundry server.
				[`^(/${PACKAGE_ID}/(assets|lang|packs))`]: `http://localhost:${foundryPort}`,

				// All other paths besides package ID path are served from main Foundry server.
				[`^(?!/${PACKAGE_ID}/)`]: `http://localhost:${foundryPort}`,

				// Rewrite incoming `module-id.js` request from Foundry to the dev server libEntry.
				[`/${PACKAGE_ID}/dist/${moduleJSON.id}.js`]: {
					target: `http://localhost:${devPort}/${PACKAGE_ID}/dist`,
					rewrite: () => libEntry,
				},

				// Enable socket.io from main Foundry server.
				"/socket.io": { target: `ws://localhost:${foundryPort}`, ws: true },
			},
		},
		build: {
			outDir: "../dist", // The output directory.
			emptyOutDir: true,
			sourcemap: true, // Provide a publicly available sourcemap for debugging purposes.
			target,
			cssTarget,
			minify: true,
			lib: {
				entry: "./" + libEntry,
				formats: ["es"],
				fileName: moduleJSON.id,
			},
			rolldownOptions: {
				output: {
					// Minify here, as library mode leaves the whitespace in. Don't mangle class names since Foundry relies on them.
					minify: {
						compress: { keepNames: { function: false, class: true } },
						mangle: { keepNames: { function: false, class: true } },
						codegen: { removeWhitespace: true },
					},
					// Rewrite the default style.css to a more recognizable file name.
					assetFileNames: assetInfo =>
						assetInfo.name === "style.css" ? `${moduleJSON.id}.css` : assetInfo.name as string,
				},
			},
		},

		plugins: [
			...(noPacks ? [] : [vttSync(moduleJSON)]), // Build the database from JSON files on build
			{
				name: 'foundryvtt-stubs', // Create dummy files for Foundry's tests to pass
				apply: 'serve',
				buildStart() {
					if (!fs.existsSync('dist')) fs.mkdirSync('dist');

					const files = [...moduleJSON.esmodules, ...moduleJSON.styles];
					for (const name of files) {
						fs.writeFileSync(name, '', { flag: 'a' });
					}
				},
				configureServer(server) {
					const stylePaths = new Set(moduleJSON.styles.map(s => `/${PACKAGE_ID}/${s}`));
					server.middlewares.use((req, res, next) => {
						if (req.url && stylePaths.has(req.url.split('?')[0])) {
							res.setHeader('Content-Type', 'text/css');
							res.end('');
							return;
						}
						next();
					});
				},
			},
			{
				name: 'foundryvtt-empty-styles', // Vite emits no CSS file for empty styles, and Foundry refuses to load a module whose `styles` file is missing
				apply: 'build',
				enforce: 'post', // After Vite's own CSS plugin has added the stylesheet to the bundle
				generateBundle(_, bundle) {
					for (const style of moduleJSON.styles) {
						const fileName = path.posix.relative("dist", style);
						if (!(fileName in bundle)) this.emitFile({ type: "asset", fileName, source: "" });
					}
				},
			},
		],
	} satisfies UserConfig;
});
