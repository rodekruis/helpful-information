/**
 * @typedef {import('@playwright/test').Page} Page
 * @typedef {import('@playwright/test').Locator} Locator
 */

export class SubCategoryPage {
  /**
   * @param {Page} page
   */
  constructor(page) {
    /** @type {Page} */
    this.page = page;
    /** @type {Locator} */
    this.pageContent = page.getByRole('main');
    /** @type {Locator} */
    this.pageHeading = this.pageContent.getByRole('heading', { level: 2 });
    /** @type {Locator} */
    this.parentCategoryLink = this.pageContent
      .getByRole('navigation')
      .getByRole('link');
    /** @type {Locator} */
    this.introduction = this.pageContent.getByTestId(
      'subcategory-introduction',
    );
    /** @type {Locator} */
    this.topLevelQAs = this.pageContent
      .getByTestId('qa-list')
      .getByTestId('qa-parent');
    /** @type {Locator} */
    this.offerGroups = this.pageContent.getByTestId('offer-group');
    /** @type {Locator} */
    this.offerLinks = this.offerGroups.getByTestId('offer-link');
    /** @type {Locator} */
    this.offerNames = this.offerLinks.getByTestId('offer-name');
    /** @type {Locator} */
    this.offerPreviews = this.offerLinks.getByTestId('offer-preview');
    /** @type {Locator} */
    this.offerImages = this.offerLinks.getByTestId('offer-image');
    /** @type {Locator} */
    this.chapterHeadings = this.offerGroups.getByRole('heading', {
      level: 3,
    });
  }

  /**
   * @param {{
   * regionSlug: string,
   * categorySlug: string,
   * subCategorySlug: string,
   * }} args
   * @returns {Promise<void>}
   */
  async goto({ regionSlug, categorySlug, subCategorySlug }) {
    await this.page.goto(`/${regionSlug}/${categorySlug}/${subCategorySlug}`);
  }
}
