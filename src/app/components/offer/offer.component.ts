import {
  Component,
  inject,
  Input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import {
  LoggingEvent,
  LoggingEventCategory,
} from 'src/app/models/logging-event.enum';
import type { Offer } from 'src/app/models/offer.model';
import type { RegionData } from 'src/app/models/region-data';
import { LoggingService } from 'src/app/services/logging.service';
import { formatPhoneNumberAsUrl } from 'src/app/shared/utils';

@Component({
  selector: 'app-offer',
  templateUrl: './offer.component.html',
  styleUrls: ['./offer.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MarkdownModule],
})
export class OfferComponent {
  private loggingService = inject(LoggingService);

  @Input()
  public offer: Offer;

  @Input()
  public regionData: RegionData = {};

  public formatPhoneNumberAsUrl = formatPhoneNumberAsUrl;

  public logDetailClick(name: string) {
    this.loggingService.logEvent(
      LoggingEventCategory.ai,
      LoggingEvent.OfferDetailClick,
      { name },
    );
  }
}
