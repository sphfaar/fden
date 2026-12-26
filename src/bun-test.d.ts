// Ambient types for the two catalog tests. svelte-check does not load Bun's
// globals, and compilerOptions.types stays `$app/types` so app code does not
// see them either.
declare module 'bun:test' {
	export function describe(name: string, fn: () => void): void;
	export function test(
		name: string,
		fn: () => void | Promise<void>,
		timeout?: number
	): void;

	export interface Expect {
		toBe(expected: unknown): void;
		toBeGreaterThan(expected: number): void;
	}

	export function expect(actual: unknown): Expect;
}
