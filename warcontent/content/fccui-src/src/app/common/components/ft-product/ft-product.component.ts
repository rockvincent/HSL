import { Component, OnInit, ChangeDetectorRef, ViewChild, Input, AfterViewInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonService } from '../../services/common.service';

import { ProductComponent } from '../product-component/product.component';

@Component({
  selector: 'fcc-ft-product-component',
  templateUrl: './ft-product.component.html',
  styleUrls: ['./ft-product.component.scss']
})
export class FtProductComponent implements OnInit, AfterViewInit, OnDestroy {

  updateBtnSubscription$: Subscription;


  constructor(protected commonService: CommonService,protected changedetector: ChangeDetectorRef)
   {

   }

  params: any = {};

  @Input()
  childParams: any;

  @ViewChild('ftProductComponent') protected ftProductComponent: ProductComponent;
  ngOnInit(): void {
    this.params = this.childParams;
  }


  ngAfterViewInit(): void {
    this.updateBtnSubscription$ = this.commonService.updateButtonStatus.subscribe((value) => {
      this.ftProductComponent.disableUpdateFTBtn(value);
    });
  }

  ngOnDestroy(): void {
    this.updateBtnSubscription$.unsubscribe();
  }
}
