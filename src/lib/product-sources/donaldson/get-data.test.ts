import { describe, expect, test } from 'bun:test';
import { getNextProducts, getProducts } from './get-data.server';

describe('donaldson', () => {
	test('search 1111 returns two pages from the catalog', async () => {
		const page1 = await getProducts('1111', 4);
		expect(page1.meta.status).toBe(200);
		expect(page1.meta.page).toBe(1);
		expect(page1.products.length).toBeGreaterThan(0);
		expect(page1.meta.pages).toBeGreaterThan(1);
		expect(Number(page1.meta.totalItems)).toBeGreaterThan(0);
		const first = page1.products[0];
		expect(first.manufacturer.length).toBeGreaterThan(0);
		expect(first.manufacturer_code.length).toBeGreaterThan(0);
		expect(first.source_reference_code.length).toBeGreaterThan(0);

		const page2 = await getNextProducts('1111', 4, undefined, 1);
		if (page2 === undefined) throw new Error('getNextProducts returned undefined');
		expect(page2.meta.status).toBe(200);
		expect(page2.meta.page).toBe(2);
		expect(page2.products.length).toBeGreaterThan(0);
		expect(page2.products[0].source_reference_code.length).toBeGreaterThan(0);
	}, 60_000);
});
