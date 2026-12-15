import type { OnInit } from '@angular/core';
import {
  Component,
  inject,
  Input,
  ChangeDetectionStrategy,
} from '@angular/core';
import type { Params } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { MarkdownModule } from 'ngx-markdown';
import { ParentLinkComponent } from 'src/app/components/parent-link/parent-link.component';
import { ShareUrlComponent } from 'src/app/components/share-url/share-url.component';
import { SubCategoryLinkComponent } from 'src/app/components/sub-category-link/sub-category-link.component';
import type { Category } from 'src/app/models/category.model';
import type { RegionData } from 'src/app/models/region-data';
import { SlugPrefix } from 'src/app/models/slug-prefix.enum';
import type { SubCategory } from 'src/app/models/sub-category.model';
import { CategoryFilterPipe } from 'src/app/pipes/category-filter.pipe';
import { OffersService } from 'src/app/services/offers.service';
import { PageMetaService } from 'src/app/services/page-meta.service';
import { RegionDataService } from 'src/app/services/region-data.service';
import { getLegacyID } from 'src/app/shared/utils';

@Component({
  selector: 'app-category-page',
  templateUrl: './category.page.html',
  styleUrls: ['./category.page.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    SubCategoryLinkComponent,
    CategoryFilterPipe,
    MarkdownModule,
    ParentLinkComponent,
    ShareUrlComponent,
  ],
})
export default class CategoryPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private offersService = inject(OffersService);
  private pageMeta = inject(PageMetaService);
  private regionDataService = inject(RegionDataService);

  public region: string;
  public regionData: RegionData;

  @Input()
  public category: Category;

  @Input()
  public subCategories: SubCategory[];

  async ngOnInit() {
    this.route.params.subscribe(async (params: Params) => {
      this.handleRouteParams(params);
    });
  }

  private async handleRouteParams(params: Params) {
    this.region = params.region;

    if (!this.region && this.route.snapshot.parent) {
      this.region = this.route.snapshot.parent.params.region;
    }

    if (!this.region) return;

    if (!this.category) {
      this.category = await this.offersService.findCategory({
        region: this.region,
        categoryID: getLegacyID(params.categorySlug, SlugPrefix.category),
        categorySlug: params.categorySlug,
      });
    }

    if (!this.category) {
      this.router.navigate([this.region]);
      return;
    }

    if (!this.subCategories) {
      this.subCategories = await this.offersService.getAllSubCategories(
        this.region,
      );
    }

    this.regionData = await this.regionDataService.getData(this.region);

    this.pageMeta.setTitle({
      categoryName: this.category.categoryName,
      region: this.region,
    });

    this.pageMeta.setCanonicalUrl({
      region: this.region,
      categorySlug: this.category.slug,
    });

    // Upgrade ID-based slug(s) to real slug(s)
    if (params.categorySlug !== this.category.slug) {
      this.router.navigate([this.region, this.category.slug], {
        replaceUrl: true,
      });
    }
  }
}
