import { Injectable } from '@angular/core';
import { ProductValidator } from '../../../common/validator/productValidator';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../../common/services/common.service';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { EventEmitterService } from '../../../../common/services/event-emitter-service';
import { ProductStateService } from '../../lc/common/services/product-state.service';
import { CollectionPaymentService } from '../../common/service/collection-payment.service';

@Injectable({
  providedIn: 'root'
})
export class EcProductService implements ProductValidator{
  tnxTypeCode: any;
  stepperSelected = false;
  prevTermCode: any;

  constructor(protected eventEmitterService: EventEmitterService,
              protected productStateService: ProductStateService,
              protected commonService: CommonService,
              protected translateService: TranslateService,
              protected paymentService: CollectionPaymentService) { }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  beforeSaveValidation(form?: any): boolean {
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    let sectionForm: FCCFormGroup;
    if (this.tnxTypeCode === null || this.tnxTypeCode === undefined || this.tnxTypeCode === '') {
      this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    }
    if (this.tnxTypeCode !== FccGlobalConstant.N002_INQUIRE && this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
      sectionForm = this.productStateService.getSectionData('ecGeneralDetails', FccGlobalConstant.PRODUCT_EC);
      if (sectionForm.get('collectionTypeOptions')) {
        const colTypeVal = sectionForm.get('collectionTypeOptions').value;
        const val = sectionForm.get('collectionTypeOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
        //this.toggleCreateFormButtons(val, colTypeVal);
      }
    }
    if (this.tnxTypeCode !== FccGlobalConstant.N002_INQUIRE){
      sectionForm = this.productStateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, FccGlobalConstant.PRODUCT_EC);
      this.paymentService.getSinglePaymentData(sectionForm);
    }
    return true;
  }


  toggleCreateFormButtons(val, colTypeVal) {
    val.forEach((element) => {
      if (colTypeVal !== element.value) {
        element[FccGlobalConstant.DISABLED] = true;
      } else {
        element[FccGlobalConstant.DISABLED] = false;
      }
    });
  }
  /**
   * Invoked before submit
   */
  beforeSubmitValidation(): boolean {
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    const isValid = this.validate();
    this.eventEmitterService.subFlag.next(isValid);
    return true;
  }

  validate() {
    let isValid = false;
    let sectionForm: FCCFormGroup;
    if (this.tnxTypeCode !== FccGlobalConstant.N002_INQUIRE) {
      sectionForm = this.productStateService.getSectionData('ecGeneralDetails', FccGlobalConstant.PRODUCT_EC);
      // Do Business Validation
      if (sectionForm) {
        isValid = true;
      }
    } else {
      isValid = true;
    }
    return isValid;
  }
}
