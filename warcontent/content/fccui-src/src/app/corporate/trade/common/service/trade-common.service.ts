import { FccBusinessConstantsService } from './../../../../common/core/fcc-business-constants.service';
import { CommonService } from '../../../../common/services/common.service';
import { Injectable } from '@angular/core';
import { FCCFormGroup } from './../../../../base/model/fcc-control.model';


@Injectable({ providedIn: 'root' })
export class TradeCommonService {

  constructor(protected commonService: CommonService) {

    }

  /**
   * Returns true if the transmission mode is SWIFT.
   * @param transmissionMode - is the mode of transmission
   */
  isSwiftTransmissionMode(transmissionMode: string): boolean{
    return this.commonService.isNonEmptyValue(transmissionMode) && transmissionMode === FccBusinessConstantsService.SWIFT;
  }

  // Common function for handling keyup events on Swift BIC code fields.
  handleKeyupSwiftCode(form:FCCFormGroup, fieldId: string): void {
    const control = form.get(fieldId);
    if (control) {
      const val: string = control.value.toUpperCase();
      control.patchValue(val);
      form.updateValueAndValidity();
    }
  }

  // Common function for handling blur events on Swift BIC code fields.
  handleBlurSwiftCode(form: FCCFormGroup, fieldId: string, swiftCodeRegex?: any): void {
    const control = form.get(fieldId);
    if (control) {
      if(!swiftCodeRegex) {
        this.commonService.loadDefaultConfiguration().subscribe(response => {
          if (response?.bigSwiftCode) {
            swiftCodeRegex = response.bigSwiftCode;
          }
        });
      }

      const val: string = control.value;
      const regex = new RegExp(swiftCodeRegex);
      if (this.commonService.isnonEMptyString(val) && !regex.test(val)) {
        control.setErrors({ invalidBICError: true });
      }
    }
  }

  
}
