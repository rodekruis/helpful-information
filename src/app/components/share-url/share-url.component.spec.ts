import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ShareUrlComponent } from 'src/app/components/share-url/share-url.component';

describe('ShareUrlComponent', () => {
  let component: ShareUrlComponent;
  let fixture: ComponentFixture<ShareUrlComponent>;
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...window.navigator,
      share: undefined,
      clipboard: { writeText },
    });

    TestBed.configureTestingModule({
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(ShareUrlComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should show a button with the provided text-label', () => {
    // Arrange
    component.label = 'Test Share';

    // Act
    fixture.detectChanges();

    // Assert
    const button = fixture.nativeElement.querySelector('button');

    expect(button.textContent).toContain('Test Share');
  });

  it('should copy the current URL to the clipboard and show a checkmark', async () => {
    // Arrange
    fixture.detectChanges();

    // Act
    await component.share();
    fixture.detectChanges();

    // Assert
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(
      fixture.nativeElement.querySelector('[data-testid="share-url-copied"]'),
    ).toBeTruthy();
  });

  it('should use the native Share-API when available', async () => {
    // Arrange
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...window.navigator,
      share,
      clipboard: { writeText },
    });

    // Act
    await component.share();

    // Assert
    expect(share).toHaveBeenCalledWith({ url: window.location.href });
    expect(writeText).not.toHaveBeenCalled();
  });
});
