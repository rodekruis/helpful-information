import { TestBed } from '@angular/core/testing';
import type {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigService } from 'src/app/services/config.service';
import { environment } from 'src/environments/environment';

import { getRootRedirectPath, rootRedirectGuard } from './root-redirect.guard';

describe('Root Redirect Guard', () => {
  const isKnownRegion = (slug: string) => ['en', 'nl'].includes(slug);

  describe('getRootRedirectPath', () => {
    it.each([
      ['', ''],
      [undefined, ''],
      ['/', ''],
      ['/en', '/en'],
      ['en', '/en'],
      [' /en/ ', '/en'],
      ['/nl/category-a', '/nl/category-a'],
      ['/about', '/about'],
    ])('should return for "%s": "%s"', (input, expectedOutput) => {
      expect(getRootRedirectPath(input, isKnownRegion)).toEqual(expectedOutput);
    });

    it('should NOT redirect to an unknown Region, to prevent a redirect-loop', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});

      expect(getRootRedirectPath('/xx', isKnownRegion)).toEqual('');
      expect(console.warn).toHaveBeenCalled();
    });
  });

  describe('rootRedirectGuard', () => {
    const originalValue = environment.redirectRootToPath;

    const runGuard = (queryParams = {}, fragment: string | null = null) =>
      TestBed.runInInjectionContext(() =>
        rootRedirectGuard(
          { queryParams, fragment } as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
        ),
      );

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [provideRouter([])],
      });
      TestBed.inject(ConfigService).config.regions = [
        { regions: [{ slug: 'test', label: 'Test', sheetId: 'test' }] },
      ];
    });

    afterEach(() => {
      environment.redirectRootToPath = originalValue;
    });

    it('should allow the main-page when not configured', () => {
      environment.redirectRootToPath = '';

      expect(runGuard()).toBe(true);
    });

    it('should redirect to the configured Region, preserving query-params and fragment', () => {
      environment.redirectRootToPath = '/test';

      const result = runGuard({ utm_source: 'qr' }, 'top') as UrlTree;
      const router = TestBed.inject(Router);

      expect(router.serializeUrl(result)).toEqual('/test?utm_source=qr#top');
    });
  });
});
