import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
  signal,
} from '@angular/core';
import {
  LoggingEvent,
  LoggingEventCategory,
} from 'src/app/models/logging-event.enum';
import { RegionDataFallback } from 'src/app/models/region-data';
import { LoggingService } from 'src/app/services/logging.service';
import { getShareUrl } from 'src/app/shared/utils';
import { environment } from 'src/environments/environment';

const COPIED_DURATION_MS = 3000;

@Component({
  selector: 'app-share-url',
  templateUrl: './share-url.component.html',
  styleUrls: ['./share-url.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class ShareUrlComponent {
  private loggingService = inject(LoggingService);

  @Input()
  public label?: string;

  public fallbackLabel = RegionDataFallback.labelShareUrl;

  public isCopied = signal(false);

  private copiedTimeout?: ReturnType<typeof setTimeout>;

  public async share(): Promise<void> {
    const url = getShareUrl(
      window.location.href,
      document.baseURI,
      environment.publicUrl,
    );
    const useShareApi = typeof navigator.share === 'function';

    this.loggingService.logEvent(
      LoggingEventCategory.ai,
      LoggingEvent.ShareUrlClick,
      {
        name: useShareApi ? 'share' : 'clipboard', // Use "name"-property for Matomo
      },
    );

    if (useShareApi) {
      try {
        await navigator.share({ url });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      this.showCopied();
    } catch (error) {
      console.warn('ShareUrlComponent: Could not copy URL', error);
    }
  }

  private showCopied(): void {
    clearTimeout(this.copiedTimeout);
    this.isCopied.set(true);
    this.copiedTimeout = setTimeout(() => {
      this.isCopied.set(false);
    }, COPIED_DURATION_MS);
  }
}
