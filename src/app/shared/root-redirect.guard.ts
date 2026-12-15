import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { ConfigService } from 'src/app/services/config.service';
import { environment } from 'src/environments/environment';
import { AppPath } from 'src/routes';

export const normalizeRedirectPath = (path?: string): string => {
  const segments = (path ?? '')
    .trim()
    .split('/')
    .filter((segment) => !!segment);

  return segments.length ? `/${segments.join('/')}` : '';
};

/**
 * Only redirect to paths that will not redirect back to the main-page, to prevent an infinite loop.
 */
export const getRootRedirectPath = (
  value: string | undefined,
  isKnownRegion: (slug: string) => boolean,
): string => {
  const path = normalizeRedirectPath(value);

  if (!path) {
    return '';
  }

  const firstSegment = path.split('/')[1];
  const isStaticPage =
    path === `/${AppPath.about}` || path === `/${AppPath.privacy}`;

  if (!isStaticPage && !isKnownRegion(firstSegment)) {
    console.warn(
      `Redirect of main-page to "${path}" skipped; "${firstSegment}" is not a known Region.`,
    );
    return '';
  }

  return path;
};

export const rootRedirectGuard: CanActivateFn = (route) => {
  const configService = inject(ConfigService);
  const router = inject(Router);

  const path = getRootRedirectPath(
    environment.redirectRootToPath,
    (slug) => !!configService.getRegionByRegionSlug(slug),
  );

  if (
    !path ||
    (path === `/${AppPath.about}` && !environment.pageAbout?.trim()) ||
    (path === `/${AppPath.privacy}` && !environment.pagePrivacy?.trim())
  ) {
    return true;
  }

  const urlTree = router.parseUrl(path);
  urlTree.queryParams = { ...route.queryParams };
  urlTree.fragment = route.fragment;

  return urlTree;
};
