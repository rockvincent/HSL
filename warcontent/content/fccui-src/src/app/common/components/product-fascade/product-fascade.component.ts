import { ActivatedRoute } from '@angular/router';
import { Component } from '@angular/core';
import { CommonService } from '../../services/common.service';

@Component({
  template: `
    <ng-container>
      <fcc-bk-product-component *ngIf="productCode && productCode === 'BK' && category && category === 'CASH';
      else defaultCase"></fcc-bk-product-component>
      <ng-template #defaultCase>
        <fcc-product-component ></fcc-product-component>
      </ng-template>
    </ng-container>
  `
})
export class ProductFascadeComponent {

  productCode: string;
  category: string;

  constructor(protected route: ActivatedRoute,protected commonService: CommonService) {
    this.route.queryParams.subscribe(params => {
      this.commonService.clearQueryParameters();
      this.productCode = params.productCode;
      this.category = params.category;
    });
   }
}
