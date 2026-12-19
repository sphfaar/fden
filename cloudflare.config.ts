import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'w-cliffpanicmaidassaultsmokepropaterfieldclosuretrap',
		compatibilityDate: '2026-09-21',
		compatibilityFlags: ['nodejs_als'],
		previewUrls: false,
		observability: {
			enabled: true
		},
		// Adapter owns the Worker entrypoint.
		env: {
			// `cf workers types` only sees this file. The adapter adds the same binding during Vite if it is missing.
			ASSETS: bindings.assets(),
			BROWSER: bindings.browser(),
			PRODUCT_API_QUOTA: bindings.kv({
				id: '1590e540ac304386a3a129807e8d6587'
			}),
			// Root `.dev.vars` fills these names during `vite dev` and `vite preview`.
			TURNSTILE_SITE_KEY: bindings.secret(),
			TURNSTILE_SECRET_KEY: bindings.secret(),
			PARKER_API_KEY: bindings.secret(),
			BALDWIN_SUBSCRIPTION_KEY: bindings.secret(),
			DONALDSON_SERVICE_TOKEN: bindings.secret()
		}
	}
});
