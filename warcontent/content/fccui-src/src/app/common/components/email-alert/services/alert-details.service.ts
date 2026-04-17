import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../services/common.service';
import { FccGlobalConstant } from '../../../core/fcc-global-constants';
import { EventEmitterService } from '../../../services/event-emitter-service';
import { ProductStateService } from '../../../../corporate/trade/lc/common/services/product-state.service';
import { ProductValidator } from '../../../../corporate/common/validator/productValidator';

@Injectable({
    providedIn: 'root'
  })

  export class AlertDetailsService implements ProductValidator {

    constructor(protected eventEmitterService: EventEmitterService,
                protected productStateService: ProductStateService,
                protected commonService: CommonService,
                protected translateService: TranslateService) { }
  
    beforeSaveValidation(): boolean {
      return true;
    }

    beforeSubmitValidation(): boolean {
        const isValid = this.validate();
        this.eventEmitterService.subFlag.next(isValid);
        return true;
      }
      /**
   * performs validations.
   * called from beforeSubmitValidation().
   */
  validate() {
    let isValid = false;
    const sectionForm = this.productStateService.getSectionData('AlertGeneralDetails', 
    FccGlobalConstant.PRODUCT_AL);
    // Do Business Validation
    if (sectionForm) {
      isValid = true;
    }
    return isValid;
    }

}