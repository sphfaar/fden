import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { CATALOG_CSP_HOSTS } from './src/lib/safe-catalog-url.ts';

const DEV_SECRET_NAMES = [
	'TURNSTILE_SITE_KEY',
	'TURNSTILE_SECRET_KEY',
	'PARKER_API_KEY',
	'BALDWIN_SUBSCRIPTION_KEY',
	'DONALDSON_SERVICE_TOKEN'
] as const;

// Vite reloads this file on restart, after `.dev.vars` has already been copied into
// `process.env`. Keep the original shell values on globalThis so that reload is not the shell.
const devSecretShellSlot = '__fdenDevSecretShell';
const devSecretShell = globalThis as { [devSecretShellSlot]?: Map<string, string | undefined> };
devSecretShell[devSecretShellSlot] ??= new Map(
	DEV_SECRET_NAMES.map((name) => [name, process.env[name]])
);
const devSecretPrior = devSecretShell[devSecretShellSlot];

// getPlatformProxy reads `.dev.vars` next to the generated Wrangler file, not the repo root.
// Copy on each dev start. A symlink under `.svelte-kit/` does not survive `svelte-kit sync`.
// `process.env` has to change too, or the adapter reuses the previous platform proxy.
function cloudflareDevVars(): Plugin {
	return {
		name: 'fden-cloudflare-dev-vars',
		configureServer(server) {
			const root = server.config.root;
			const source = path.join(root, '.dev.vars');
			const dest = path.join(root, '.svelte-kit/cloudflare/.dev.vars');
			const values = fs.existsSync(source) ? parseEnv(fs.readFileSync(source, 'utf8')) : undefined;
			if (values === undefined) {
				fs.rmSync(dest, { force: true });
			} else {
				fs.mkdirSync(path.dirname(dest), { recursive: true });
				fs.copyFileSync(source, dest);
			}
			for (const name of DEV_SECRET_NAMES) {
				const next = values?.[name];
				if (next !== undefined) {
					process.env[name] = next;
					continue;
				}
				const prior = devSecretPrior.get(name);
				if (prior === undefined) delete process.env[name];
				else process.env[name] = prior;
			}
		}
	};
}

export default defineConfig({
	server: {
		fs: {
			// Replaces Vite's default list. Keep those entries.
			deny: [
				'.env',
				'.env.*',
				'*.{crt,pem,key,p12,pfx,cer,der}',
				'.npmrc',
				'.yarnrc.yml',
				'**/.git/**',
				'.dev.vars',
				'.dev.vars.*',
				'**/.svelte-kit/**/.dev.vars'
			]
		}
	},
	plugins: [
		tailwindcss(),
		cloudflareDevVars(),
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter(),
			inspector: true,
			csp: {
				mode: 'auto',
				directives: {
					'base-uri': ['self'],
					'default-src': ['self'],
					'connect-src': ['self'],
					'font-src': ['self'],
					'form-action': ['self'],
					'frame-ancestors': ['none'],
					// Turnstile renders its challenge in an iframe and loads api.js from this host.
					'frame-src': ['https://challenges.cloudflare.com'],
					'img-src': ['self', 'data:', ...CATALOG_CSP_HOSTS],
					'object-src': ['none'],
					'script-src': ['self', 'https://challenges.cloudflare.com'],
					'style-src': ['self'],
					// `style:` bindings and the app.html wrapper cannot take a nonce.
					'style-src-attr': ['unsafe-inline'],
					'worker-src': ['none']
				}
			}
		})
	]
});
