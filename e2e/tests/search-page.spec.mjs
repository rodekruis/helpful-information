import { expect, test } from '@playwright/test';

import { RegionPage } from '../pages/RegionPage.mjs';
import { SearchPage } from '../pages/SearchPage.mjs';

/**
 * @param {import('@playwright/test').Page} page
 */
test.describe('Search-page', () => {
  test.beforeEach(async ({ page }) => {
    const regionPage = new RegionPage(page);
    await regionPage.goto('test-local-1');
    await regionPage.searchPageButton.click();
  });

  test('perform a successful search', async ({ page }) => {
    const query = 'test';
    const expectedSearchResultCount = 4;
    const expectedFirstResultText = 'A question to test with.';

    const searchPage = new SearchPage(page);
    await searchPage.performSearch({
      query,
    });

    await searchPage.assertSearchResultCount({
      expectedCount: expectedSearchResultCount,
    });

    await searchPage.assertSearchResultItemText({
      itemIndex: 0,
      expectedText: expectedFirstResultText,
    });
  });

  test('find a question by the answer to a sub-question', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.performSearch({ query: '"Sub-Answer B"' });

    await searchPage.assertSearchResultCount({ expectedCount: 1 });
    const result = searchPage.searchResultsItems.first();
    await result.getByTestId('qa-parent-question').click();
    const child = result.getByTestId('qa-child').filter({
      hasText: 'Sub-Quèstion B',
    });
    await child.getByTestId('qa-child-question').click();
    await expect(child.getByTestId('qa-child-answer')).toHaveText(
      'Sûb-Answer B',
    );
  });

  test('perform an unsuccessful search', async ({ page }) => {
    const query = 'foo';
    const expectedSearchResultCount = 0;

    const searchPage = new SearchPage(page);

    await searchPage.performSearch({
      query,
    });

    await searchPage.assertSearchResultCount({
      expectedCount: expectedSearchResultCount,
    });
  });

  test(`make sure items under hidden (sub)categories don't show up in results`, async ({
    page,
  }) => {
    const query = '"THIS Q&A SHOULD NOT SHOW"';
    const expectedSearchResultCount = 0;

    const searchPage = new SearchPage(page);

    await searchPage.performSearch({
      query,
    });

    await searchPage.assertSearchResultCount({
      expectedCount: expectedSearchResultCount,
    });

    await searchPage.assertTextIsMissingInSearchResults({
      expectedText: query,
    });
  });
});
