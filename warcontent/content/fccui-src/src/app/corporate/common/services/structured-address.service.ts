import { Injectable } from '@angular/core';
import { FCCFormControl, FCCFormGroup } from './../../../base/model/fcc-control.model';
import { CommonService } from './../../../common/services/common.service';
import { FccBusinessConstantsService } from './../../../common/core/fcc-business-constants.service';
import { FccGlobalConstant } from './../../../common/core/fcc-global-constants';
import { Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class StructuredAddressService {
  enableStructuredAddress;
  bankName: string;
  params = 'params';
  rendered = 'rendered';
  required = 'required';
  maxlength = 'maxlength';
  optionalFieldsMap: Map<string, string[]> = new Map();  //contains Map<sectionType, [FieldName]>
  mandatoryFieldsMap: Map<string, string[]> = new Map();  //contains Map<sectionType, [FieldName]>
  defaultFieldsMap: Map<string, string[]> = new Map();
  SNAFields = ['Name', 'department', 'subDepartment', 'streetName', 'buildingNumber',
    'buildingName', 'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocation',
    'districtName', 'countrySubDiv', 'country', 'firstAddress', 'secondAddress'];
  regexType: any;
  swiftXChar: any;
  swiftZchar: any;
  SNANameLength: any;
  nameTradeLength: any;
  option: any;
  bankNameSubscription: Subscription;
  newAddressFields = ['department', 'subDepartment', 'streetName', 'buildingNumber',
    'buildingName', 'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocation',
    'districtName', 'countrySubDiv', 'firstAddress', 'secondAddress'];

  oldAddressFields = ['FirstAddress', 'SecondAddress', 'ThirdAddress', 'FourthAddress'];
  operation;
  prefix = 'prefix';

  addressJSONkeyCombinationMap = new Map([
    [FccGlobalConstant.DEPARTMENT, ['department', 'DEPARTMENT']],
    [FccGlobalConstant.SUB_DEPARTMENT, ['SUB_DEPARTMENT', 'sub_department', 'subDepartment']],
    [FccGlobalConstant.BUILDING_NUMBER, ['buildingNumber','building_number', 'BUILDING_NUMBER']],
    [FccGlobalConstant.BUILDING_NAME, ['buildingName','building_name', 'BUILDING_NAME']],
    [FccGlobalConstant.FLOOR, ['FLOOR', 'floor']],
    [FccGlobalConstant.POST_BOX, ['postBox','post_box', 'POST_BOX']],
    [FccGlobalConstant.ROOM, ['room', 'ROOM']],
    [FccGlobalConstant.TOWN_LOCATION_NAME, ['townLocation','town_location_name', 'TOWN_LOCATION_NAME']],
    [FccGlobalConstant.DISTRICT_NAME, ['districtName','district_name', 'DISTRICT_NAME']],
    [FccGlobalConstant.COUNTRY_SUB_DIVISION, ['countrySubDiv', 'country_sub_division','countrySubDivision', 'COUNTRY_SUB_DIVISION']],
    [FccGlobalConstant.STREET_NAME, ['streetName','street_name', 'STREET_NAME']],
    [FccGlobalConstant.POST_CODE, ['POST_CODE','post_code', 'postCode']],
    [FccGlobalConstant.TOWN_NAME, ['TOWN_NAME', 'town_name','townName']],
    [FccGlobalConstant.ADDRESS_LINE_1, ['line1', 'ADDRESS_LINE_1']],
    [FccGlobalConstant.ADDRESS_LINE_2, ['line2', 'ADDRESS_LINE_2']],
    [FccGlobalConstant.ADDRESS_LINE_3, ['line3', 'ADDRESS_LINE_3', 'DOM']],
    [FccGlobalConstant.ADDRESS_LINE_4, ['line4', 'ADDRESS_LINE_4']],
    [FccGlobalConstant.LEI_CODE, ['leiCode', 'LEI_CODE']]

  ]);
  tnxTypeCode: any;
  isBank = false;

  constructor(protected commonService: CommonService) {}

  setOptionalFieldsMap(sectionType: string, hiddenFields: string[]) {
    this.optionalFieldsMap.set(sectionType, hiddenFields);
  }

  setmandatoryFieldsMap(sectionType: string, requiredFields: string[]) {
    this.mandatoryFieldsMap.set(sectionType, requiredFields);
  }

  setdefaultFieldsMap(sectionType) {
    const optionalFieldsList = this.optionalFieldsMap.get(sectionType);
    const defaultFields: string[] = [];
    if (optionalFieldsList && optionalFieldsList.length > 0) {
      this.SNAFields.forEach(snaField => {
        if(optionalFieldsList.indexOf(snaField) === -1 && snaField !== 'Name') {
          defaultFields.push(snaField);
        }
      });
    }
    else {
      this.SNAFields.forEach(snaField => {
        if(snaField !== 'Name') {
          defaultFields.push(snaField);
        }
      });
    }
    this.defaultFieldsMap.set(sectionType, defaultFields);
  }

  /**
    * renders the structured address fields based on the configuration. the configurations are for mandatory fields,
 * default fields and additional Fields
 */
  handleMTMXAddressfields(form: FCCFormGroup, prefix: string, productCode: string, transmissionMode?: any, isMandatory=true
    , hideAdditionalCheckbox=false) {
    this.hideClubbedAddress(form, prefix);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if(response) {
        this.enableStructuredAddress = this.enableStructuredAddress ?? response.enableStructuredAddress;
        this.swiftXChar = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.SNANameLength = response.nameLengthSNA;
        this.nameTradeLength = response.nameTradeLength;
        if(this.enableStructuredAddress) {
          this.hideNonMXFields(form, prefix);
          if (transmissionMode) {
            this.addValidations(form, prefix, productCode, transmissionMode);
          } else {
            this.addValidators(form, prefix, productCode);
          }
          this.toggleDefaultFields(form,prefix,true);
          this.handleMandatoryFields(form, prefix,isMandatory);
          hideAdditionalCheckbox ? this.displayAdditionalFieldsForBeneCreation(form, prefix) :
            this.displayAdditionalFields(form, prefix);
        }
      }
    });
}
  hideClubbedAddress(form: FCCFormGroup, prefix: string) {
    if (form.get(`${prefix}clubbedAddress`)) {
      form.get(`${prefix}clubbedAddress`)[this.params][this.rendered] = false;
    }
  }

  toggleDefaultFields(form: FCCFormGroup, prefix: string, rendered: boolean) {
    const defaultFields = this.defaultFieldsMap.get(prefix);
    if (defaultFields && defaultFields !== null && defaultFields.length > 0 ) {
      defaultFields.forEach(defaultField => {
        if (form.get(prefix.concat(defaultField.trim()))) {
          form.get(prefix.concat(defaultField.trim()))[this.params][this.rendered] = rendered;
        }
    });
    }
  }

  hideAndClearAllSNAFields(form: FCCFormGroup, prefix: string) {
    if (this.enableStructuredAddress) {
      this.toggleDefaultFields(form, prefix, false);
      this.clearDefaultFieldsData(form, prefix);
      this.handleMandatoryFields(form,prefix,false);
      this.clearAdditonalFieldsData(form, prefix);
      this.toggleAdditionalFields(form, prefix, false);
      form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = false;
      form.get(`${prefix}optionalCheckbox`)?.setValue('N');
      form.updateValueAndValidity();
    }
  }

  hideSNAFields(form: FCCFormGroup, prefix: string) {
    if (this.enableStructuredAddress) {
      this.toggleDefaultFields(form, prefix, false);
      this.toggleAdditionalFields(form, prefix, false);
      form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = false;
      form.updateValueAndValidity();
    }
  }

  clearSNAFields(form: FCCFormGroup, prefix: string) {
    this.clearDefaultFieldsData(form, prefix);
    this.clearAdditonalFieldsData(form, prefix);
  }

  /**
   * to hide Name field
   */
  hideNameField(form: FCCFormGroup, prefix: string) {
    if(this.enableStructuredAddress && form.get(prefix.concat('Name'))) {
      form.get(prefix.concat('Name'))[this.params][this.rendered] = false;
      form.get(prefix.concat('Name'))[this.params][FccGlobalConstant.VIEW_DISPLAY] = false;
      this.commonService.patchFieldParameters(form.get(prefix.concat('Name')), { previewScreen: false });
      form.get(prefix.concat('Name')).clearValidators();
      form.get(prefix.concat('Name')).updateValueAndValidity();
    }
    else if (!this.enableStructuredAddress && form.get(prefix.concat('Name'))
      && (prefix === FccGlobalConstant.SECOND_BENEFICIARY_PREFIX || prefix === FccGlobalConstant.ASSIGNEE_PREFIX)) {
     form.get(prefix.concat('Name'))[this.params][this.rendered] = false;
     form.get(prefix.concat('Name'))[this.params][FccGlobalConstant.VIEW_DISPLAY] = false;
     this.commonService.patchFieldParameters(form.get(prefix.concat('Name')), { previewScreen: false });
     form.get(prefix.concat('Name')).clearValidators();
     form.get(prefix.concat('Name')).updateValueAndValidity();
   }
 }


  /**
   * updates the fixedHiddenFields array based on the availability of new address fields data
   * if new addr field data is not available then new addr fields will be hidden;
   * else old addr fields
   */
  updateFieldsToBeHidden(control: FCCFormControl, fieldsControl, isMasterView?, isTabSectionControl?: boolean,
    isAccordianlControl?: boolean, isPDF?: boolean, allocMapPDF?: any) {
   this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
   this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
   let hasData;
   if(isPDF) {
     hasData = this.isNewAddressDataAvlForPDF(control, allocMapPDF);
     this.updateFixedHiddenFields(control, hasData);
   } else {
     if (this.getConditionToCheckIfDataPresent(control, isMasterView)) {
       hasData = this.isNewAddressDataAvailable(control, fieldsControl, isTabSectionControl, isAccordianlControl);
       this.updateFixedHiddenFields(control, hasData);
     }
     this.markControlAsInvalidIfClubbedFieldisInvalid(control, fieldsControl, isTabSectionControl, isAccordianlControl, isMasterView);
   }
 }

 checkIfChildExists(control, fieldsControl, enableStructuredAddressCash){
   const hideFieldsSNAEnabled = ["ftIntermediaryBankclubbedAddress","ftIntermediaryBankFirstAddress","ftIntermediaryBankSecondAddress",
    "ftIntermediaryBankThirdAddress","ftIntermediaryBankFourthAddress"];
   const hideFieldsSNADisabled = ["ftIntermediaryBankclubbedAddress", "ftIntermediaryBankFourthAddress"];
   const prefix = control[this.params]['prefix'];
   const hideFields = enableStructuredAddressCash ? hideFieldsSNAEnabled : hideFieldsSNADisabled;
   if (prefix && fieldsControl[prefix + 'swiftCode'] && fieldsControl[prefix + 'swiftCode'].value != null
     && !hideFields.includes(control.key)) {
     control[this.params][this.rendered] = true;
   }
}

checkBranchAddressChildExists(control, fieldsControl){
  const BeneBankAddress = ["ftBeneficiaryBankBranchFirstAddress", "ftBeneficiaryBankBranchSecondAddress",
    "ftBeneficiaryBankBranchThirdAddress"];
    if (control.key && BeneBankAddress.includes(control.key) && 
    this.commonService.isnonEMptyString(fieldsControl['ftBeneficiaryBankBranchFirstAddress']?.value)) {
    control[this.params][this.rendered] = true;
    }
}

 updateFixedHiddenFields(control: FCCFormControl, hasData: boolean) {
    const controlPrefix = control.params[this.prefix];
     if(this.commonService.isnonEMptyString(controlPrefix)) {
       if(!hasData) {
         control[this.params][FccGlobalConstant.FIXED_HIDDEN_FIELDS] =
           [...this.newAddressFields.map(field => controlPrefix.concat(field))];
       } else {
         control[this.params][FccGlobalConstant.FIXED_HIDDEN_FIELDS] =
           [...this.oldAddressFields.map(field => controlPrefix.concat(field))];
       }
     }
 }

 markControlAsInvalidIfClubbedFieldisInvalid(control: FCCFormControl, fieldsControl, isTabSectionControl?: boolean,
  isAccordianlControl?: boolean, isMasterView?) {
  const clubbedList = control.params["clubbedList"];
  const mode = this.commonService.getQueryParametersFromKey('mode');

  const isInvalid = (field) => field && field.status === "INVALID" && (mode !== FccGlobalConstant.VIEW_MODE && !isMasterView);

  for (let i = 0; i < clubbedList.length; i++) {
    const fieldName = clubbedList[i];
    let field;

    if (isTabSectionControl || isAccordianlControl) {
      field = fieldsControl.get(fieldName);
    } else {
      field = fieldsControl[fieldName];
    }

    if (isInvalid(field)) {
      control.setErrors({ invalidValue: true });
      return;
    }
  }
    control.setErrors(null);
    control.clearValidators();
    control.updateValueAndValidity();
}



  /**
   * checks if data is present in any of the new address fields
   * if section is a tab section then fieldControl is Map<controlName<string>, control<FCCFormControl>
   */

  isNewAddressDataAvailable(control: FCCFormControl, fieldsControl, isTabSectionControl?: boolean, isAccordianlControl?: boolean): boolean {
    const prefix = control.params[this.prefix];
    let controlVal = '';
    if(this.commonService.isnonEMptyString(prefix)) {
      for(const addrField of this.newAddressFields) {
        const controlName = prefix.concat(addrField);

        if(isTabSectionControl) {
          controlVal = fieldsControl.get(controlName)?.value;
        }
        else if(isAccordianlControl) {
          controlVal = fieldsControl.get(controlName)?.value;
        } else {
          controlVal = fieldsControl[controlName]?.value;
        }

        if(this.commonService.isnonBlankString(controlVal)) {
          return true;
        }
      }
    }
    return false;
  }

   /*
  * Display free format address if SNA Address is not present
  *
  *
  * CASE 1: When SNA ON
  *       - Free format address should display if sna adderesses not present
  *       - SNA Addresses should display if present
  * CASE 2:
  *       - When SNA OFF
  *         Free format address should display
  **/
   isNewAddressDataAvlForPDF(control, allControlsMap) {
    const prefix = control.params[this.prefix];
    let controlVal = '';
    if(allControlsMap && allControlsMap.size > 0) {
      if(this.commonService.isnonEMptyString(prefix)) {
        for(const addrField of this.newAddressFields) {
          const controlName = prefix.concat(addrField);
          const childControl = allControlsMap.get(controlName);
          controlVal = childControl ? childControl.value: '';

          if(this.commonService.isnonBlankString(controlVal)) {
            return true;
          }
        }
     }
  }
    return false;

  }

  /**
   * gets clubbed data for view-mode controls in form
   */

  getClubbedData(form, prefix) {
    const addressDelimiter = ', ';
    let value: any;
    let val = '';
    this.newAddressFields.forEach(ele => {
      if(this.commonService.isNonEmptyField(prefix.concat(ele), form)) {
        if(form.get(prefix.concat(ele)).value) {
          value = form.get(prefix.concat(ele)).value;
          if(typeof(value) === FccGlobalConstant.OBJECT) {
            value = value['label'];
          }
          if (value && value.trim() && value.length > 0) {
            val += value + addressDelimiter;
          }
        }
      }
    });
    if (val.length > 0) {
      val = val.substring(0, val.length - FccGlobalConstant.LENGTH_2);
    }
    return val;
  }

  getClubbedFieldData(form, prefix, address) {
    const addressDelimiter = ', ';
    let value: any;
    let val = '';
    address.forEach(ele => {
      if(ele){
      if(this.commonService.isNonEmptyField(prefix.concat(ele), form)) {
        if(form.get(prefix.concat(ele)).value) {
          value = form.get(prefix.concat(ele)).value;
          if(typeof(value) === FccGlobalConstant.OBJECT) {
            value = value['label'];
          }
          if (value && value.trim() && value.length > 0) {
            val += value + addressDelimiter;
          }
        }
      }
    }
    });
    if (val.length > 0) {
      val = val.substring(0, val.length - FccGlobalConstant.LENGTH_2);
    }
    return val;
  }

  handleAmendFields(form: FCCFormGroup, prefix) {
    if(form.get(`${prefix}LEI`)) {
      form.get(`${prefix}LEI`)[this.params][this.rendered] = false;
    }
  }

  // to hide LEI field in form during AMEND(view-mode control) if value is empty
  hideLEIIfEmpty(form: FCCFormGroup, prefix) {
    if(form.get(`${prefix}LEI`)) {
      const LEIVal = form.get(`${prefix}LEI`).value;
      if(this.commonService.isEmptyValue(LEIVal) || LEIVal === ' ') {
        form.get(`${prefix}LEI`)[this.params][this.rendered] = false;
      }
    }
  }

  handleReadOnlyStructuredFields(form: FCCFormGroup, prefix: string) {
    this.hideOptionalCheckbox(form, prefix);
    this.newAddressFields.forEach(ele => {
      if(form.get(prefix.concat(ele))) {
        form.get(prefix.concat(ele))[this.params][this.rendered] = false;
      }
    });
    if(form.get(prefix.concat('country'))) {
      form.get(prefix.concat('country'))[this.params][this.rendered] = false;
    }
  }


  hideOptionalCheckbox(form: FCCFormGroup, prefix: string) {
    if(form.get(`${prefix}optionalCheckbox`)) {
      form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = false;
    }
  }


  // adds amend info icon and amend label for all new address fields
  addAmendLabel(form: FCCFormGroup, prefix: string, groupHeader: string) {
    const header = form.get(groupHeader);
    this.newAddressFields.forEach(field => {
      if(this.commonService.isNonEmptyField(prefix.concat(field), form)) {
        const control = form.get(prefix.concat(field)) as FCCFormControl;
        this.commonService.groupAmendLabel(control, control.value, form, header);
        if (this.commonService.isNonEmptyValue(control.params.previousCompareValue)
        && control.params.previousCompareValue === FccGlobalConstant.EMPTY_STRING &&
        control.value !== control.params.previousCompareValue)
        {
          this.commonService.patchFieldParameters(control, { infoIcon: true, groupLabel: true });
          this.commonService.patchFieldParameters(header, { infoIcon: true, infolabel: FccGlobalConstant.AMENDED });
        }
      }
    });
  }

  /**
   * add required validations for SNA fields
   */

  addValidations(form: FCCFormGroup, prefix: string, productCode, mode?: any) {
    // this.clearingFormValidators(form, this.SNAFields, prefix);
    let transmissionMode = mode;
    if(transmissionMode && typeof(transmissionMode) === FccGlobalConstant.OBJECT) {
      transmissionMode = mode[0]?.value;
    }
    if (transmissionMode && (transmissionMode === FccBusinessConstantsService.SWIFT)) {
      this.SNAFields.forEach(ele => {
      if(form.get(prefix.concat(ele)) &&
      form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS] &&
      form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION]
      && form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION][0] &&
      form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][FccGlobalConstant
        .APPLICABLE_VALIDATION][0][FccGlobalConstant.CHARACTER_VALIDATION]) {
        this.regexType =
        form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][FccGlobalConstant
          .APPLICABLE_VALIDATION][0][FccGlobalConstant.CHARACTER_VALIDATION];
        if (this.regexType === FccGlobalConstant.SWIFT_X) {
          this.regexType = this.swiftXChar;
        } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
          this.regexType = this.swiftZchar;
        }
        if (this.commonService.validateProduct(form, prefix.concat(ele), productCode)) {
          form.addFCCValidators(prefix.concat(ele), Validators.pattern(this.regexType), 0);
          form.get(prefix.concat(ele))?.updateValueAndValidity();
        }
      }
      });
    }

    if (transmissionMode !== FccBusinessConstantsService.SWIFT) {
      if(form.get(`${prefix}FourthAddress`)) {
        form.get(`${prefix}FourthAddress`)[this.params][this.rendered] = false;
      }
      this.clearingFormValidators(form, this.SNAFields, prefix);
    }
  }

  addValidators(form: FCCFormGroup, prefix: string, productCode) {
      this.SNAFields.forEach(ele => {
      if (
        form.get(prefix.concat(ele)) &&
        form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS] &&
        form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][
          FccGlobalConstant.APPLICABLE_VALIDATION
        ] &&
        form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][
          FccGlobalConstant.APPLICABLE_VALIDATION
        ][0] &&
        form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][
          FccGlobalConstant.APPLICABLE_VALIDATION
        ][0][FccGlobalConstant.CHARACTER_VALIDATION]
      ) {
        this.regexType = form.get(prefix.concat(ele))[FccGlobalConstant.PARAMS][
          FccGlobalConstant.APPLICABLE_VALIDATION
        ][0][FccGlobalConstant.CHARACTER_VALIDATION];
        if (this.regexType === FccGlobalConstant.SWIFT_X) {
          this.regexType = this.swiftXChar;
        } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
          this.regexType = this.swiftZchar;
        }
        if (
          this.commonService.validateProduct(
            form,
            prefix.concat(ele),
            productCode
          )
        ) {
          form.addFCCValidators(
            prefix.concat(ele),
            Validators.pattern(this.regexType),
            0
          );
          form.get(prefix.concat(ele))?.updateValueAndValidity();
        }
      }
      });
  }

  clearingFormValidators(form: FCCFormGroup, fields: any, prefix){
    for (let i = 0; i < fields.length; i++) {
      form.get(prefix.concat(fields[i]))?.clearValidators();
      form.get(prefix.concat(fields[i]))?.updateValueAndValidity();
    }
  }

  toggleAdditionalFields(form: FCCFormGroup, prefix: string, renderValue: boolean) {
    const optionalFields = this.optionalFieldsMap.get(prefix);
    if (optionalFields && optionalFields !== null && optionalFields.length > 0 ) {
      optionalFields.forEach(additionalField => {
        if(form.get(prefix.concat(additionalField.trim()))){
          form.get(prefix.concat(additionalField.trim()))[this.params][this.rendered] = renderValue;
        }
    });
    }
  }

  handleNameFieldLength(form: FCCFormGroup, prefix: string, tnxTypeCode: string, transmissionMode?: any) {
    const nameLength = (transmissionMode && (transmissionMode === FccBusinessConstantsService.SWIFT ||
    transmissionMode === "01")) ?
    this.SNANameLength : this.nameTradeLength;
    if(tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
      form.get(`${prefix}Name`).clearValidators();
      form.get(`${prefix}Name`)[this.params][this.maxlength] = nameLength;
      form.addFCCValidators(
        `${prefix}Name`,
        Validators.maxLength(nameLength),
        0
      );
      form.get(`${prefix}Name`).updateValueAndValidity();
    }
  }

  handleSNANameFieldLength(form: FCCFormGroup, prefix: string) {
    if(form.contains(`${prefix}`)) { //SNA ON -> set maxlength to 140 char
      const snanamelenght = FccGlobalConstant.LENGTH_140;
      form.get(`${prefix}`).clearValidators();
      form.get(`${prefix}`)[this.params][this.maxlength] = snanamelenght;
      form.addFCCValidators(
        `${prefix}`,
        Validators.maxLength(snanamelenght),
        0
      );
      form.get(`${prefix}`).updateValueAndValidity();
    }
  }

  hideNonMXFields(form: FCCFormGroup, prefix: string) {
      if(this.enableStructuredAddress) {
        this.oldAddressFields.forEach(addrField => {
          if(form.get(prefix.concat(addrField))) {
            form.get(prefix.concat(addrField))[this.params][this.rendered] = false;
            form.get(prefix.concat(addrField))[this.params][this.required] = false;
            form.get(prefix.concat(addrField)).clearValidators();
            form.get(prefix.concat(addrField)).updateValueAndValidity();
          }
        });

        // since country is common field, mandatory will be set based on config
        this.commonService.setMandatoryField(form, `${prefix}country`, false);
      }
  }

  /**
 * checks if atleast one of the additonal field has value and enables the checkbox to render all additonal fields
 */
  enableOptionalCheckbox(form: FCCFormGroup, prefix) {
    const optionalFields = this.optionalFieldsMap?.get(prefix);
    if (optionalFields && optionalFields!==null && optionalFields.length > 0 ) {
      for(const additionalField of optionalFields) {
        const val = form.get(prefix.concat(additionalField.trim()))?.value;
        if(this.commonService.isnonBlankString(val)) {
          form.get(`${prefix}optionalCheckbox`)?.setValue('Y');
          return;
        }
      }
    }
    form.get(`${prefix}optionalCheckbox`)?.setValue('N');
  }

   /**
    * displays additional fields if checkbox is checked
    */
  displayAdditionalFields(form, prefix) {
    if(form.get(`${prefix}optionalCheckbox`)) {
      if (this.optionalFieldsMap && this.optionalFieldsMap.get(prefix).length > 0) {
        form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = true;
        this.enableOptionalCheckbox(form, prefix);
        if (form.get(`${prefix}optionalCheckbox`).value === 'Y')
        {
          this.toggleAdditionalFields(form, prefix, true);
        } else {
          this.toggleAdditionalFields(form, prefix, false);
        }
      } else {
        form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = false;
      }
    }
  }

  displayAdditionalFieldsForBeneCreation(form, prefix) {
    form.get(`${prefix}optionalCheckbox`)[this.params][this.rendered] = false;
    if (this.optionalFieldsMap && this.optionalFieldsMap.get(prefix).length > 0) {
      this.toggleAdditionalFields(form, prefix, true);
    }
  }

  /**
    * clears all additional fields data, used when checkbox unchecked
    */
  clearAdditonalFieldsData(form, prefix, checkboxClicked = false) {
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (this.optionalFieldsMap && this.optionalFieldsMap.get(prefix).length > 0) {
      const optionalFields = this.optionalFieldsMap.get(prefix);
      if (optionalFields && optionalFields !== null && optionalFields.length > 0 ) {
        optionalFields.forEach(additionalField => {
        form.get(prefix.concat(additionalField.trim()))?.setValue('');
        if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND && checkboxClicked) {
          this.commonService.addAmendLabelIcon(form.get(prefix.concat(additionalField.trim())), form.controls);
        }
        form.get(prefix.concat(additionalField.trim()))?.clearValidators();
        form.get(prefix.concat(additionalField.trim()))?.updateValueAndValidity();
      });
      }
    }
  }

  clearDefaultFieldsData(form, prefix) {
    if (this.defaultFieldsMap && this.defaultFieldsMap.get(prefix).length > 0) {
      const defaultFields = this.defaultFieldsMap.get(prefix);
      if (defaultFields && defaultFields !== null && defaultFields.length > 0 ) {
        defaultFields.forEach(defaultField => {
        form.get(prefix.concat(defaultField.trim()))?.setValue('');
        form.get(prefix.concat(defaultField.trim()))?.clearValidators();
        form.get(prefix.concat(defaultField.trim()))?.updateValueAndValidity();
      });
      }
    }
  }

  altApplicantToggle(form: FCCFormGroup, prefix: string, toggleValue: string,
    productCode: string, isLEIEnabled, LEIRegex, transmissionMode?: any) {
      const fieldsArray = ["Header", "Name", "FirstAddress", "SecondAddress", "ThirdAddress","FourthAddress",
      "department", "subDepartment", "streetName", "buildingNumber", "buildingName","floor","postBox",
      "room", "postCode", "townName", "townLocation", "districtName", "countrySubDiv", "country", "LEI" , "optionalCheckbox"];
      form.get(`${prefix}clubbedAddress`)[this.params][this.rendered] = false;
      if (toggleValue === FccBusinessConstantsService.NO) {
        fieldsArray.forEach(field => {
          if(form.get(prefix.concat(field))) {
            form.get(prefix.concat(field))[this.params][this.rendered] = false;
            form.get(prefix.concat(field))[this.params][this.required] = false;
            form.get(prefix.concat(field)).reset();
            form.get(prefix.concat(field)).clearValidators();
            form.get(prefix.concat(field)).updateValueAndValidity();
          }
        });
      } else {
        fieldsArray.forEach(field => {
          if(form.get(prefix.concat(field))) {
            form.get(prefix.concat(field))[this.params][this.rendered] = true;
            form.get(prefix.concat(field)).clearValidators();
            form.get(prefix.concat(field)).updateValueAndValidity();
            this.handleLEIField(form, prefix, isLEIEnabled, LEIRegex);
          }
        });
        this.handleMTMXAddressfields(form, prefix, productCode, transmissionMode);
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.commonService.setMandatoryField(form, `${prefix}Name`, true);
        }
      }
  }


  /**
   * to render LEI field when LEI property is enabled
   */
  handleLEIField(form: FCCFormGroup, prefix: string, isLEIEnabled, LEIRegex) {
    if(form.get(prefix.concat('LEI'))) {
      if(isLEIEnabled) {
        form.get(prefix.concat('LEI'))[this.params][this.rendered] = true;
        this.setValidationsOnLEI(form, prefix, LEIRegex);
      } else {
        form.get(prefix.concat('LEI'))[this.params][this.rendered] = false;
        form.get(prefix.concat('LEI')).clearValidators();
      }
      form.get(prefix.concat('LEI')).updateValueAndValidity();
    }
  }

  /**
   * adds LEI specific regex validation
   * called on blur of LEI fields or when LEI data is populated
   */
  setValidationsOnLEI(form: FCCFormGroup, prefix: string, LEIRegex) {
    if(form.get(prefix.concat('LEI'))) {
      form.get(prefix.concat('LEI')).clearValidators();
      form.get(prefix.concat('LEI')).markAsUntouched();
      form.get(prefix.concat('LEI')).updateValueAndValidity();
      const val: string = form.get(prefix.concat('LEI')).value;
      const regex = new RegExp(LEIRegex);
      if(this.commonService.isnonBlankString(val) && !regex.test(val)) {
        form.get(prefix.concat('LEI')).setErrors({ invalidLEIError: true });
        const validationError = { invalidLEIError: true };
        form.addFCCValidators(prefix.concat('LEI'), Validators.compose([() => validationError]), 0);
        form.get(prefix.concat('LEI')).markAsDirty();
        form.get(prefix.concat('LEI')).markAsTouched();
       }
    }
  }

  transformLEICode(form: FCCFormGroup, prefix) {
    if(form.get(prefix.concat('LEI'))) {
      const val: string = form.get(prefix.concat('LEI')).value;
      if(this.commonService.isnonBlankString(val)) {
        form.get(prefix.concat('LEI')).setValue(val.toUpperCase());
      }
    }
  }

  handleMandatoryFields(form: FCCFormGroup, prefix: string, isMandatory=true) {
    if (this.option !== FccGlobalConstant.TEMPLATE) {
      const mandatoryFields = this.mandatoryFieldsMap.get(prefix);
      if(mandatoryFields && mandatoryFields.length > 0) {
        mandatoryFields.forEach(field => {
          if(form.get(prefix.concat(field.trim()))) {
            form.get(prefix.concat(field.trim()))[this.params][this.required] = isMandatory;
          }
        });
      }
   }
  }


  handleBankNameValueChange(form: FCCFormGroup, prefix: string) {
    if (this.enableStructuredAddress) {
      const bankNameField = `${prefix}Name`;
      if (bankNameField && form.get(bankNameField)) {
        if (form.get(bankNameField)[this.params][this.required] === true ) {
          this.handleMandatoryFields(form, prefix, true);
        } else {
          const value = form.get(bankNameField).value;
          if (this.commonService.isnonBlankString(value)) {
            this.handleMandatoryFields(form, prefix, true);
          } else {
            this.handleMandatoryFields(form, prefix, false);
          }
           this.bankNameSubscription = form.get(bankNameField).valueChanges.subscribe(bankNameChangedValue=> {
           let isMandatory = false;
           if (this.commonService.isnonBlankString(bankNameChangedValue)) {
            isMandatory = true;
           }
           this.handleMandatoryFields(form, prefix, isMandatory);
          });
        }
     }
   }
  }

  /**
  * For structure address config is Enabled
  *
  * 1. If Address Type and P347 Config Address type not matched then PA will be default Address
  * 2. If Address Type and P347 Config Address type is matched then address will display based on DATA_1
  * DATA_2, DATA_3 and DATA_4 config
  * 3. If P347 Config not present the PA will be default address
  * prefix The prefix for the field.
 * form The form group.
 * addressJSON The address JSON.
 * addressJSONType The address JSON type.
 * isBank Whether the address is for a bank.
 * isP347Apply = default P347 Config will be applied
 *   false -> If in any scenario P347 need to skip, pass value as false
 */
  updateStructureFieldAddress(prefix: string, form: FCCFormGroup, addressJSON: any, addressJSONType: string,
    isBank = false, isP347Apply = true) {
    // Fisrt Clear
    this.isBank = isBank;
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.DEPARTMENT), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.SUB_DEPARTMENT), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.BUILDING_NUMBER), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.BUILDING_NAME), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.FLOOR), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.POST_BOX), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.ROOM), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.TOWN_LOCATION_NAME),
     form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.DISTRICT_NAME),
     form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.COUNTRY_SUB_DIVISION),
     form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.STREET_NAME), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.POST_CODE), form);
    this.clearFieldValue(`${prefix}`.concat(FccGlobalConstant.TOWN_NAME), form);

    const isSwiftBank = addressJSON[9];
    // If the address is for a bank, set the fields for the other bank scenario.
    // If DATA_1 = */SA/PA
        // Get the configuration values.
    if (isBank && isSwiftBank === FccGlobalConstant.SWIFT_BANK_CONFIG && isP347Apply){
        // Get the configuration values.
      const data2 = this.commonService.P347_SWIFT_BANK_CONFIG.get(FccGlobalConstant.DATA_2);
      const data3 = this.commonService.P347_SWIFT_BANK_CONFIG.get(FccGlobalConstant.DATA_3);
      const data4 = this.commonService.P347_SWIFT_BANK_CONFIG.get(FccGlobalConstant.DATA_4);
      const data5 = this.commonService.P347_SWIFT_BANK_CONFIG.get(FccGlobalConstant.DATA_5);
      //set the fields for the other bank scenario
      this.setSwiftBankField(`${prefix}`.concat(data2), form, addressJSON, '1');
      this.setSwiftBankField(`${prefix}`.concat(data3), form, addressJSON, '2');
      this.setSwiftBankField(`${prefix}`.concat(data4), form, addressJSON, '3');
      this.setSwiftBankField(`${prefix}`.concat(data5), form, addressJSON, '5');
    }
    else {
    // Set new values
    if(isP347Apply && this.commonService.isnonEMptyString(this.commonService.addressType)
        && ((this.commonService.addressType === FccGlobalConstant.SWIFT_ADDRESS_SA
               && addressJSONType === FccGlobalConstant.SWIFT_ADDRESS_SA)
            || (this.commonService.addressType === FccGlobalConstant.CHARGE_ADDRESS_CA
                    && addressJSONType === FccGlobalConstant.CHARGE_ADDRESS_CA))) {

      const data2Config = this.commonService.P347_DATA_CONFIG.get(FccGlobalConstant.DATA_2);
      const data3Config = this.commonService.P347_DATA_CONFIG.get(FccGlobalConstant.DATA_3);
      const data4Config = this.commonService.P347_DATA_CONFIG.get(FccGlobalConstant.DATA_4);
      const data5Config = this.commonService.P347_DATA_CONFIG.get(FccGlobalConstant.DATA_5);

      // structureFieldMap
      if(this.commonService.isnonEMptyString(data2Config)
        && data2Config !== FccGlobalConstant.START_EMPTY_VALUE_CHECK
        && data2Config !== FccGlobalConstant.EMPTY_VALUE_CHECK) {
          this.setFieldValue(`${prefix}`.concat(data2Config), form, FccGlobalConstant.ADDRESS_LINE_1, addressJSON);
      }

      if(this.commonService.isnonEMptyString(data3Config)
        && data3Config !== FccGlobalConstant.START_EMPTY_VALUE_CHECK
        && data3Config !== FccGlobalConstant.EMPTY_VALUE_CHECK) {
          this.setFieldValue(`${prefix}`.concat(data3Config), form, FccGlobalConstant.ADDRESS_LINE_2, addressJSON);
      }

      if(this.commonService.isnonEMptyString(data4Config)
        && data4Config !== FccGlobalConstant.START_EMPTY_VALUE_CHECK
        && data4Config !== FccGlobalConstant.EMPTY_VALUE_CHECK) {
          this.setFieldValue(`${prefix}`.concat(data4Config), form, FccGlobalConstant.ADDRESS_LINE_3, addressJSON);
      }

      if(this.commonService.isnonEMptyString(data5Config)
        && data5Config !== FccGlobalConstant.START_EMPTY_VALUE_CHECK
        && data5Config !== FccGlobalConstant.EMPTY_VALUE_CHECK) {
          this.setFieldValue(`${prefix}`.concat(data5Config), form, FccGlobalConstant.ADDRESS_LINE_4, addressJSON);
      }

    } else if(addressJSONType === FccGlobalConstant.POSTAL_ADDRESS_PA || !isP347Apply) {

      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.DEPARTMENT), form, FccGlobalConstant.DEPARTMENT, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.SUB_DEPARTMENT), form, FccGlobalConstant.SUB_DEPARTMENT, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.BUILDING_NUMBER), form, FccGlobalConstant.BUILDING_NUMBER, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.BUILDING_NAME), form, FccGlobalConstant.BUILDING_NAME, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.FLOOR), form, FccGlobalConstant.FLOOR, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.POST_BOX), form, FccGlobalConstant.POST_BOX, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.ROOM), form, FccGlobalConstant.ROOM, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.TOWN_LOCATION_NAME), form,
       FccGlobalConstant.TOWN_LOCATION_NAME, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.DISTRICT_NAME), form, FccGlobalConstant.DISTRICT_NAME, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.COUNTRY_SUB_DIVISION), form,
      FccGlobalConstant.COUNTRY_SUB_DIVISION, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.STREET_NAME), form, FccGlobalConstant.STREET_NAME, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.POST_CODE), form, FccGlobalConstant.POST_CODE, addressJSON);
      this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.TOWN_NAME), form, FccGlobalConstant.TOWN_NAME, addressJSON);
    }
  }
    this.setFieldValue(`${prefix}`.concat(FccGlobalConstant.LEI_CODE), form, FccGlobalConstant.LEI_CODE, addressJSON);
    this.displayAdditionalFields(form, prefix);
    /***
     *  Added below code to avoid touched call on checkbox field, it cause UI look and feel issue in Bank
    * section of UI product (Additional Field and Confirmation required checkbox)
    */
    Object.keys(form.controls).forEach((controlName) => {
      FccGlobalConstant.NEW_SNA_FIELD.forEach((SNAFieldName) => {
        const filedName = `${prefix}`.concat(SNAFieldName);
        if (this.commonService.isNonEmptyField(filedName, form) && !controlName.toLocaleLowerCase().includes('checkbox')) {
          form.get(filedName).markAsTouched();
          form.get(filedName).updateValueAndValidity();
        }
      });
    });
  }

   /**
   sets Value for OTHER BANK
   index - The index of the address data to use.
   Check if the addressJSON has the index and sets the value
   */
   setSwiftBankField(fieldName: string, form: FCCFormGroup, addressJSON: any, index: string) {
    if(this.commonService.isNonEmptyField(fieldName, form)) {
      if (addressJSON[index]){
        let value = this.commonService.replacePhraseText(addressJSON[index]);
        value = this.commonService.decodeHtml(value);
        form.get(fieldName).setValue(value);
      }
    }
 }

 setSwiftBankFieldBySwift(fieldName: string, form: FCCFormGroup, addressJSON: any, index: string) {
  if(this.commonService.isNonEmptyField(fieldName, form)) {

    const values: string[] = Object.values(addressJSON) as string[];
    const indexedObject: { [key: number]: string } = {};
    values.forEach((value, index) => {
     indexedObject[index] = value;
    });

    if (indexedObject[index]){
      let value = this.commonService.replacePhraseText(indexedObject[index]);
      value = this.commonService.decodeHtml(value);
      form.get(fieldName).setValue(value);
    }
  }
}

   setFieldValue(fieldName: string, form: FCCFormGroup, key: string, addressJSON: any) {

    if(!this.commonService.isNonEmptyField(fieldName, form)) {
      return;
    }

    const keyCombinationArray = this.addressJSONkeyCombinationMap.get(key);

    if(keyCombinationArray === null
      || keyCombinationArray === undefined
      || keyCombinationArray.length === 0
      || !addressJSON) {
        return;
      }

      let value = '';
      keyCombinationArray.forEach(item => {
        if(this.commonService.isnonEMptyString(addressJSON[item])) {
         value = addressJSON[item];
          if (this.isBank) {
             value = this.commonService.replacePhraseText(value);
          }
          value = this.commonService.decodeHtml(value);
          return;
        }
      });

      form.get(fieldName).setValue((this.commonService.isnonBlankString(value)? value : null));
   }

   clearFieldValue(fieldName: string, form: FCCFormGroup) {
    if(this.commonService.isNonEmptyField(fieldName, form)) {
      form.get(fieldName).setValue(null);
    }
   }

   /*
   * Use this mehod in case of structure field enabled.
   *
   * 1. If P347 Config is not present then Default adrress is PA
   * 2. if P347 present and KEY_1 config as 'CA' and if CA is not applicable
   *  for any scenario then PA will be default Address
   *
   * Note: Caller method should pass weather charge address is applicable or not
   *
   * @return addressType - Address Type Code e.x CA, PA, SA etc
   * @return isChargeAddressApplicable - Flag to consider Charge Address
   * */
   getAddressTypeCodeByConfig(addressType: string, isChargeAddressApplicable: boolean) {
    if(this.enableStructuredAddress) {

      if(this.commonService.isnonEMptyString(addressType)
          && addressType === FccGlobalConstant.CHARGE_ADDRESS_CA
          && !isChargeAddressApplicable) {
          addressType = FccGlobalConstant.POSTAL_ADDRESS_PA;
      } else if(!this.commonService.addressType) {
        // Default Address Type PA IF f P347 not present
        addressType = FccGlobalConstant.POSTAL_ADDRESS_PA;
      }
    }

    return addressType;
   }

   togglePreviewScreen(form: FCCFormGroup, prefix: string, toggleValue) {
    this.SNAFields.forEach(fieldName => {
    if (fieldName !== 'Name') {
      if (form.get(prefix.concat(fieldName))) {
        this.commonService.patchFieldParameters(form.get(prefix.concat(fieldName)), { previewScreen: toggleValue });
      }
    }
    });
    if ( form.get(prefix.concat('Header'))) {
      this.commonService.patchFieldParameters(form.get(prefix.concat('Header')), { previewScreen: toggleValue });
    }
   }

   unsubsribe() {
   if (this.bankNameSubscription) {
    this.bankNameSubscription.unsubscribe();
   }
   }

   /**
   * check for displaying new/old address fields
   * currently applicable for below type, extend as per need
   */
   getConditionToCheckIfDataPresent(control, isMasterView): boolean {
    return (this.operation === FccGlobalConstant.PREVIEW || this.operation === FccGlobalConstant.LIST_INQUIRY) ||
        control.type === FccGlobalConstant.VIEW_MODE_TYPE || isMasterView;
   }

   /**
    * Make SNA Field readonly on editable
    *
    *  Reference - UI Issuing bank, for direct optional all fileds should be non editable
    * and for Indirect it should be editable
    * **/
  handleReadOnlyStateSNAFields(form: FCCFormGroup, prefix: string, readonly: boolean, readonlyClass: string) {
    // Handle Mandatory field Status
    const defaultFields = this.defaultFieldsMap.get(prefix);
    if (defaultFields && defaultFields !== null && defaultFields.length > 0 ) {
      defaultFields.forEach(field => {
        if(form.get(prefix.concat(field.trim()))) {
        form.get(prefix.concat(field.trim()))[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = readonly;

        if(field.trim() !== 'country') {
          form.get(prefix.concat(field.trim()))[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = readonlyClass;
        }
    }});
    }

    // Handle Additonal Field readonly state
    const optionalFields = this.optionalFieldsMap.get(prefix);
    if (optionalFields && optionalFields !== null && optionalFields.length > 0) {
      optionalFields.forEach(additionalField => {
        if(form.get(prefix.concat(additionalField.trim()))) {
        form.get(prefix.concat(additionalField.trim()))[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = readonly;

        if(additionalField.trim() !== 'country') {
          form.get(prefix.concat(additionalField.trim()))[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = readonlyClass;
        }
    }});
    }
  }

  /**
   * Set empty values to SNA Default and optional Fields
   * without clearing validators
   *
   * ***/
  initializeEmptyValuesWithExistingValidators(form: FCCFormGroup, prefix: string) {
    // Initialize empty value to deafult field
    const defaultFields = this.defaultFieldsMap.get(prefix);
    if (defaultFields && defaultFields !== null && defaultFields.length > 0 ) {
      defaultFields.forEach(field => {
        if(form.get(prefix.concat(field.trim()))) {
        form.get(prefix.concat(field.trim())).setValue('');
        }
      });
    }

    // Initialize empty value to optioanl field
    const optionalFields = this.optionalFieldsMap.get(prefix);
    if (optionalFields && optionalFields !== null && optionalFields.length > 0) {
      optionalFields.forEach(additionalField => {
        if(form.get(prefix.concat(additionalField.trim()))) {
        form.get(prefix.concat(additionalField.trim())).setValue('');
        }
      });

      if(form.get(`${prefix}optionalCheckbox`)) {
        form.get(`${prefix}optionalCheckbox`)?.setValue('N');
        this.displayAdditionalFields(form, prefix);

      }
    }

  }

  isSNAFieldsHasValue(form: FCCFormGroup, prefix: string): boolean {
    const defaultFields = this.defaultFieldsMap.get(prefix);
    let isValuePresent = false;
    if (defaultFields && defaultFields !== null && defaultFields.length > 0 ) {
      defaultFields.forEach(field => {

        if(!field.toLowerCase().trim().includes('country')) {
          if(this.commonService.isnonEMptyString(form.get(prefix.concat(field.trim()))?.value)) {
            isValuePresent = true;
          }

        }
      });
    }

    // Initialize empty value to optioanl field
    const optionalFields = this.optionalFieldsMap.get(prefix);
    if (!isValuePresent && optionalFields && optionalFields !== null && optionalFields.length > 0) {
      optionalFields.forEach(additionalField => {
        if(!additionalField.toLowerCase().trim().includes('country')) {
          if(this.commonService.isnonEMptyString(form.get(prefix.concat(additionalField.trim())).value)) {
            isValuePresent = true;
          }
        }
      });
    }

    return isValuePresent;
  }

}

