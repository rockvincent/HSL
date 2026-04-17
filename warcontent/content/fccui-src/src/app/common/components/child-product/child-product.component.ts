import { ProductStateService } from './../../../corporate/trade/lc/common/services/product-state.service';
import { ChangeDetectorRef, Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'fcc-child-product',
  templateUrl: './child-product.component.html',
  styleUrls: ['./child-product.component.scss']
})
export class ChildProductComponent implements OnInit , OnDestroy{

  constructor(protected commonService: CommonService,protected changedetector: ChangeDetectorRef,
    protected stateService: ProductStateService) { }


  @Input()
  inputParams;

  params: any = {};
  component: string;
  componentType: string = 'componentType';
  childFormContextParams: any;
  childComponentType: string;
  parentComponent: string;
  childContainerContext: boolean = false;
  subscriptions: Subscription[] = [];


  ngOnInit(): void {
    this.component = this.inputParams[this.componentType];
    this.params = this.inputParams;
    this.childContainerContext = true;
  }

  ngOnDestroy(): void {
    if (this.subscriptions && this.subscriptions.length > 0) {
      this.subscriptions.forEach(sub => {
        if (sub) {
          sub.unsubscribe();
        }
      });
    }
  }


}
