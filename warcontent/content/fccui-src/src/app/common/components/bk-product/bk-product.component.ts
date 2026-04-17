import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { ChildProductDetails } from '../../model/params-model';
import { CommonService } from '../../services/common.service';
import { EventEmitterService } from '../../services/event-emitter-service';
import { ProductComponent } from '../product-component/product.component';


@Component({
  selector: 'fcc-bk-product-component',
  templateUrl: './bk-product.component.html',
  styleUrls: ['./bk-product.component.scss']
})
export class BkProductComponent implements OnInit, OnDestroy {

  transactionId : string;
  referenceId: string;
  tnxTypeCode: string;
  operation: string;
  mode: string;
  productCode: string;
  subProductCode: string;
  params: any = {};
  subscriptions: Subscription[] = [];
  readonly tnxMode = 'mode';
  readonly bulkrefId = 'bulkRefId';
  readonly bulktnxId = 'bulktnxId';
  readonly childProductCode = 'childProductCode';
  readonly childSubProductCode = 'childSubProductCode';
  readonly childProductContext = 'childProductContext';
  readonly bkSubProductCode = 'bkSubProductCode';
  readonly CATEGORY = 'category';
  readonly tnxType = 'tnxTypeCode';
  readonly componentType = 'componentType';
  readonly bulkGeneralDetails = 'bulkGeneralDetails';
  readonly parentComponentType = 'parentComponent';
  readonly action = 'action';
  readonly childrefId = 'childrefId';
  readonly childtnxId = 'childtnxId';
  readonly status = 'status';

  @ViewChild(ProductComponent) protected productComponent: ProductComponent;

  constructor(protected commonService: CommonService,
    protected eventEmitterService: EventEmitterService) { }




  ngOnInit(): void {

    // Subscribe to Cancel FT event from FT product component
    this.subscriptions.push(this.eventEmitterService.removeChildView$.subscribe((res)=>{
      if(res) {
        this.productComponent.loadPreviousParentContainer(res.parentComponent);
     }
     }));
    // Subscribe to events from BK Transaction summary component on click of add transaction
    // Set the Params for FT product component
    this.subscriptions.push(this.eventEmitterService.childContainerParams$.subscribe((res) => {
      if(res) {
        this.updateParamsForChildProduct(res);
    }
  }));

  // Subscribe to events from table component on click of action
    // Set the Params for FT product component edit mode
    this.subscriptions.push(this.eventEmitterService.editChildContainerEvent$.subscribe((data) => {
      if(data) {
        this.updateParamsForChildEditMode(data);
      }
    }));

  }

  updateParamsForChildProduct(childFormContextParams: ChildProductDetails): void {
    this.params[this.bulkrefId] = childFormContextParams[this.bulkrefId];
    this.params[this.bulktnxId] = childFormContextParams[this.bulktnxId];
    this.params[this.childProductCode] = childFormContextParams[this.childProductCode];
    this.params[this.childSubProductCode] = childFormContextParams[this.childSubProductCode];
    this.params[this.bkSubProductCode] = childFormContextParams[this.bkSubProductCode];
    this.params[this.tnxMode] = childFormContextParams[this.tnxMode];
    this.params[this.CATEGORY] = childFormContextParams[this.CATEGORY];
    this.params[this.tnxType] = childFormContextParams[this.tnxType];
    this.params[this.childrefId] = FccGlobalConstant.EMPTY_STRING;
    this.params[this.childtnxId] = FccGlobalConstant.EMPTY_STRING;
    this.params[this.childProductContext] = true;
    this.params[this.parentComponentType] = childFormContextParams[this.parentComponentType];
    this.params[this.action] = childFormContextParams[this.action];
    this.params[this.componentType] = childFormContextParams[this.componentType];
    this.params[this.bulkGeneralDetails] = childFormContextParams[this.bulkGeneralDetails];
    this.params[this.status] = FccGlobalConstant.EMPTY_STRING;
    this.loadChildContainer();

  }
  /**
   *  Adds the FT Product component to the Current View
   */
  loadChildContainer(): void {
    if(this.productComponent) {
      this.productComponent.loadChildProductContainer(this.params);
    }
  }

  updateParamsForChildEditMode(childFormContextParams: ChildProductDetails) {

    this.params[this.bulkrefId] = childFormContextParams[this.bulkrefId];
    this.params[this.bulktnxId] = childFormContextParams[this.bulktnxId];
    this.params[this.childProductCode] = childFormContextParams[this.childProductCode];
    this.params[this.childSubProductCode] = childFormContextParams[this.childSubProductCode];
    this.params[this.bkSubProductCode] = childFormContextParams[this.bkSubProductCode];
    this.params[this.tnxMode] = childFormContextParams[this.tnxMode];
    this.params[this.CATEGORY] = childFormContextParams[this.CATEGORY];
    this.params[this.tnxType] = childFormContextParams[this.tnxType];
    this.params[this.childProductContext] = true;
    this.params[this.parentComponentType] = childFormContextParams[this.parentComponentType];
    this.params[this.action] = childFormContextParams[this.action];
    this.params[this.componentType] = childFormContextParams[this.componentType];
    this.params[this.bulkGeneralDetails] = childFormContextParams[this.bulkGeneralDetails];
    this.params[this.childrefId] = childFormContextParams[this.childrefId];
    this.params[this.childtnxId] = childFormContextParams[this.childtnxId];
    this.params[this.status] = childFormContextParams[this.status];
    this.loadChildContainer();
  }

  ngOnDestroy(): void {
    this.eventEmitterService.editChildContainerEvent$.next(null);
    this.eventEmitterService.childContainerParams$.next(null);
    this.eventEmitterService.removeChildView$.next(null);
    if (this.subscriptions && this.subscriptions.length > 0) {
      this.subscriptions.forEach(sub => {
        if (sub) {
          sub.unsubscribe();
        }
      });
    }
  }

}
