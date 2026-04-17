import { Injectable } from '@angular/core';
import { StructuredAddressService } from '../../../../common/services/structured-address.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';

import { DropDownAPIService } from '../../../../../common/services/dropdownAPI.service';
import { CommonService } from '../../../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class FtMT103ProductService
{
  isCashSNAEnabled: boolean;
  MT103ReadonlyFields = [
    'swiftCode' ,'Name', 'department', 'subDepartment', 'streetName', 'buildingNumber',
    'buildingName', 'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocation',
    'districtName', 'countrySubDiv', 'firstAddress', 'secondAddress',
    'FirstAddress', 'SecondAddress', 'ThirdAddress', 'optionalCheckbox'
  ];
  isPAB: string;
  LEIValidationRegex: string;
  isInterBankEnabled: boolean;

  // this map is based on swiftBanks.xml(listdef) columns and index
  addressSNAMap = new Map([
    ['department', '10'],
    ['subDepartment', '11'],
    ['streetName', '21'],
    ['buildingNumber', '12'],
    ['buildingName', '13'],
    ['floor', '14'],
    ['postBox', '15'],
    ['room', '16'],
    ['postCode', '2'],
    ['townName', '20'],
    ['townLocation', '17'],
    ['districtName', '22'],
    ['countrySubDiv', '18'],
    ['firstAddress', '1'],
    ['secondAddress', '3']
  ]);

  addressSNAMapForSwift = new Map([
    ['department', '12'],
    ['subDepartment', '13'],
    ['streetName', '16'],
    ['buildingNumber', '3'],
    ['buildingName', '1'],
    ['floor', '4'],
    ['postBox', '14'],
    ['room', '6'],
    ['postCode', '2'],
    ['townName', '5'],
    ['townLocation', '8'],
    ['districtName', '15'],
    ['countrySubDiv', '17']
  ]);
  swifCodeRegex: any;
  ftRegularBeneficiaryAccess: boolean;
  isInvalid: boolean;

  constructor(protected structuredAddressService: StructuredAddressService,
              protected dropdownAPIService: DropDownAPIService, protected commonService: CommonService,
              protected translateService: TranslateService
  ) {
  }


  toggleInterBankFields(form, productCode, event?, checked?) {
    const children = [
      'ftIntermediaryBankswiftCode',
      'ftIntermediaryBanklookUpIcon',
      'ftIntermediaryBankName'
    ];
    const interBankAddrFields = ['ftIntermediaryBankFirstAddress','ftIntermediaryBankSecondAddress','ftIntermediaryBankThirdAddress',
      'ftIntermediaryBankcountry'];
    if(event?.checked || checked ) {
      form.get('ftIntermediaryBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= true;
      form.get('ftIntermediaryBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= true;
      children.forEach((key) => {
        if(form.get(key)) {
          form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          form.get(key).updateValueAndValidity();
        }
      });
      if(this.structuredAddressService.enableStructuredAddress) {
        this.structuredAddressService
        .handleMTMXAddressfields(form, 'ftIntermediaryBank', productCode);
      } else {
        this.structuredAddressService.hideAndClearAllSNAFields(form, 'ftIntermediaryBank');
        this.structuredAddressService.hideClubbedAddress(form, 'ftIntermediaryBank');
        this.commonService.toggleControls(form, interBankAddrFields, true);
      }
    } else {
      form.get('ftIntermediaryBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= false;
      form.get('ftIntermediaryBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= false;
      children.forEach((key) => {
        if(form.get(key)) {
          form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          form.get(key).updateValueAndValidity();
        }
      });
      this.structuredAddressService.hideAndClearAllSNAFields(form, 'ftIntermediaryBank');
      this.structuredAddressService.hideClubbedAddress(form, 'ftIntermediaryBank');
      this.commonService.toggleControls(form, interBankAddrFields, false);
      this.clearInterBankMTFields(form, 'ftIntermediaryBank');

    }
    form.updateValueAndValidity();
  }

  toggleBankBranchFields(form, event?, checked?) {
    const children = [
      'ftBeneficiaryBankBranchFirstAddress',
      'ftBeneficiaryBankBranchSecondAddress',
      'ftBeneficiaryBankBranchThirdAddress'
    ];
    if(event?.checked || checked ) {
      children.forEach((key) => {
        if(form.get(key)) {
          form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          form.get(key).updateValueAndValidity();
        }
      });
      form.get('ftBeneficiaryBankBranchFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= true;
    } else {
      children.forEach((key) => {
        if(form.get(key)) {
          form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          form.get(key).updateValueAndValidity();
        }
      });
      form.get('ftBeneficiaryBankBranchFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= false;
      form.get('ftBeneficiaryBankBranchFirstAddress')?.setErrors(null);
      form.get('ftBeneficiaryBankBranchFirstAddress')?.clearValidators();
      form.get('ftBeneficiaryBankBranchFirstAddress')?.updateValueAndValidity();
      this.clearBranchAddressFields(form, 'ftBeneficiaryBankBranch');
    }
    form.updateValueAndValidity();
  }

  clearMXFields(form, prefix: string) {
    this.structuredAddressService.newAddressFields.forEach((field) => {
      this.structuredAddressService.clearFieldValue(`${prefix}${field}`, form);
    });
  }

  clearMTFields(form, prefix: string) {
    this.structuredAddressService.oldAddressFields.forEach((field) => {
      this.structuredAddressService.clearFieldValue(`${prefix}${field}`, form);
    });
  }

  populateFieldValues(form, response) {

    const { HEADER_BENEFICIARY_PRE_APPROVED: beneficiaryPABStatus } = response.responseData;
    const applicantActPAB = this.isPAB;
    form.get(FccGlobalConstant.FT_BENE_ACT_PAB).setValue(
      beneficiaryPABStatus === FccGlobalConstant.YES ? FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N
    );
    form.updateValueAndValidity();
    this.populateBeneficiaryFields(form, response);
    this.populateBeneBankFields(form, response);
    this.populateInterBankFields(form, response);

    this.setApplicantBeneficiaryAccIDandPAB(form, response);
    this.setBeneficiaryEmailFields(form, response);

    form.get(FccGlobalConstant.FT_CURRCODE).reset();
    form.get(FccGlobalConstant.FT_AMOUNT_FIELD).reset();
    form.get(FccGlobalConstant.FT_BENE_ACC).setValue(response.responseData[FccGlobalConstant.BENE_ACC]);
    this.handlePABStatus(form, applicantActPAB, beneficiaryPABStatus);
  }

  setReadonlyClass(form, arr, className) {
    arr?.forEach((id) => {
      if (form && form.get(id)) {
        form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = className;
      }
    });
  }

  setReadOnly(form, id, flag) {
    if (form && form.get(id)) {
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = flag;
    }
  }

  setReadOnlyFields(form, arr, flag) {
    arr?.forEach((id) => this.setReadOnly(form, id, flag));
  }

  toggleControl(form, id, flag) {
    if(form.controls[id] !== undefined){
    form.controls[id].params.rendered = flag;
    }
  }

   handlePABStatus(form: any, applicantActPAB: string, beneficiaryPABStatus: string) {
    if (beneficiaryPABStatus === FccGlobalConstant.YES &&
      applicantActPAB === FccGlobalConstant.YES) {
      form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
    }

    //if debit = NonPAB, credit = PAB
    if (beneficiaryPABStatus === FccGlobalConstant.YES &&
      applicantActPAB === FccGlobalConstant.NO) {
      form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
    }

    //if debit, credit NonPAB
    if (beneficiaryPABStatus === FccGlobalConstant.NO &&
      applicantActPAB === FccGlobalConstant.NO) {
      form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = FccGlobalConstant.EMPTY_STRING;
    }
    const readOnly = true;
    this.setReadOnlyFields(form,[FccGlobalConstant.FT_BENE_NAME],false);
    this.setReadonlyClass(form,[FccGlobalConstant.FT_BENE_NAME],FccGlobalConstant.EMPTY_STRING);

    if(applicantActPAB === FccGlobalConstant.YES){
      this.setReadOnlyFields(form,[FccGlobalConstant.FT_BENE_NAME],true);
      this.setReadonlyClass(form,[FccGlobalConstant.FT_BENE_NAME],FccGlobalConstant.EMPTY_STRING);
      this.markBeneFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
      this.markBeneBankFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
      this.markBranchAddressFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
    }
  }

  private createReadOnlyFieldsObject() {
    const readOnlyBeneFields = [FccGlobalConstant.FT_BENE_ACC, 'ftBeneficiaryLEI',
    ...this.MT103ReadonlyFields.map((field) => `ftBeneficiary${field}`)];
    const readOnlyBeneBankFields = [...this.MT103ReadonlyFields.map((field) => `ftBeneficiaryBank${field}`)];
    const readOnlyInterBankFields = [...this.MT103ReadonlyFields.map((field) => `ftIntermediaryBank${field}`)];
    return { readOnlyBeneFields, readOnlyBeneBankFields, readOnlyInterBankFields };
  }

  setBeneficiaryEmailFields(form, response) {
    const defaultBeneEmail = this.commonService.isnonEMptyString(response.responseData[FccGlobalConstant.BENE_EMAIL_ID]) ?
      response.responseData[FccGlobalConstant.BENE_EMAIL_ID] : response.responseData[FccGlobalConstant.BENE_EMAIL_ID2];
    form.get('bene_email_1').setValue(response.responseData[FccGlobalConstant.BENE_EMAIL_ID]);
    form.get('bene_email_2').setValue(response.responseData[FccGlobalConstant.BENE_EMAIL_ID2]);
    form.get('ftEmailAddressText').reset();
    this.commonService.patchFieldParameters(form.get('ftEmailAddressChips'), { options: [] });
    form.get('ftEmailAddressText').updateValueAndValidity();
    this.commonService.beneDefaultEmailId.next(defaultBeneEmail);
  }

  setApplicantBeneficiaryAccIDandPAB(form, response) {
    form.get(FccGlobalConstant.FT_BENE_ACT_ID).setValue(response.responseData[FccGlobalConstant.beneActID]);
    form.get(FccGlobalConstant.FT_BENE_ACT_PAB).setValue(
      response.responseData[FccGlobalConstant.beneActPab].toLowerCase() === FccGlobalConstant.CONFIRMATION_YES ?
        FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N);
    if (form.get(FccGlobalConstant.APPLICANT_ACT_PAB)) {
      form.get(FccGlobalConstant.APPLICANT_ACT_PAB).setValue(
        response.responseData[FccGlobalConstant.beneActPab].toLowerCase() === FccGlobalConstant.CONFIRMATION_YES ?
          FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N);
    }
  }

  applyReadOnlyAttribute(form, readOnlyFields: string[], isReadOnly) {
    this.commonService.setReadOnlyFields(form, readOnlyFields, isReadOnly);
  }

  applyReadOnlyClass(form, readOnlyFields: string[], readOnlyInputClass) {
    this.commonService.setReadonlyClass(form, readOnlyFields, readOnlyInputClass);
  }


  private populateInterBankFields(form: any, response: any) {
    if(this.isInterBankEnabled) {
      if(this.commonService.isnonEMptyString(response.responseData['INTERMEDIARY_BANK_SWIFT_BIC_CODE'])) {
        form.get('ftIntermediaryBankToggle')?.setValue('Y');
        this.toggleInterBankFields(form, 'FT', null, true);
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankswiftCode', form);
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankName', form);
        form.get('ftIntermediaryBankswiftCode')?.setValue(
          this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_SWIFT_BIC_CODE']));
        form.get('ftIntermediaryBankName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_NAME']));
        if(this.isCashSNAEnabled) {
          this.setIntermediaryBankMXAddressValues(form, response);
        } else {
          this.setIntermediaryBankMTAddressValues(form, response);
        }
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankcountry', form);
        form.get('ftIntermediaryBankcountry')?.setValue(
          this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_COUNTRY']));
        this.patchDropdownValue('ftIntermediaryBankcountry', form);
        if (response?.responseData?.HEADER_BENEFICIARY_PRE_APPROVED === FccGlobalConstant.YES) {
          this.markInterBankFieldsReadOnly(form, true, FccGlobalConstant.READONLY_INPUT_CLASS);
          form.get('ftIntermediaryBanklookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }
      }
      else {
        this.hideInterBank(form);
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankswiftCode', form);
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankName', form);
        if(this.isCashSNAEnabled) {
          this.clearMXFields(form, 'ftIntermediaryBank');
          this.structuredAddressService.hideOptionalCheckbox(form, 'ftIntermediaryBank');
        } else {
          this.clearMTFields(form, 'ftIntermediaryBank');
        }
        this.structuredAddressService.clearFieldValue('ftIntermediaryBankcountry', form);

        const readOnly = false;
        this.markInterBankFieldsReadOnly(form, readOnly, FccGlobalConstant.EMPTY_STRING);
      }
    }
  }

  private setIntermediaryBankMTAddressValues(form: any, response: any) {
    this.clearMTFields(form, 'ftIntermediaryBank');
    form.get('ftIntermediaryBankFirstAddress')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_ADDRESS_LINE_1']));
    form.get('ftIntermediaryBankSecondAddress')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_ADDRESS_LINE_2']));
    form.get('ftIntermediaryBankThirdAddress')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_DOM']));
  }

  private setIntermediaryBankMXAddressValues(form: any, response: any) {
    this.clearMXFields(form, 'ftIntermediaryBank');
    form.get('ftIntermediaryBankfirstAddress')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_ADDRESS_LINE_1']));
    form.get('ftIntermediaryBanksecondAddress')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INTERMEDIARY_BANK_ADDRESS_LINE_2']));
    form.get('ftIntermediaryBankdepartment')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_DEPARTMENT']));
    form.get('ftIntermediaryBanksubDepartment')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_SUB_DEPARTMENT']));
    form.get('ftIntermediaryBankstreetName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_STREET_NAME']));
    form.get('ftIntermediaryBankbuildingNumber')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_BUILDING_NUMBER']));
    form.get('ftIntermediaryBankbuildingName')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_BUILDING_NAME']));
    form.get('ftIntermediaryBankfloor')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_FLOOR']));
    form.get('ftIntermediaryBankpostBox')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_POST_BOX']));
    form.get('ftIntermediaryBankroom')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_ROOM']));
    form.get('ftIntermediaryBankpostCode')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_POST_CODE']));
    form.get('ftIntermediaryBanktownName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_TOWN_NAME']));
    form.get('ftIntermediaryBanktownLocation')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_TOWN_LOCATION_NAME']));
    form.get('ftIntermediaryBankdistrictName')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_DISTRICT_NAME']));
    form.get('ftIntermediaryBankcountrySubDiv')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['INT_BANK_COUNTRY_SUB_DIVISION']));
    this.structuredAddressService.displayAdditionalFields(form, 'ftIntermediaryBank');
  }

  private populateBeneBankFields(form: any, response: any) {
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankswiftCode', form);
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankName', form);
    form.get('ftBeneficiaryBankswiftCode')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['BANK_ISO_CODE']));
    form.get('ftBeneficiaryBankName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANKNAME']));
    if(this.isCashSNAEnabled) {
      this.setBeneBankMXAddressValues(form, response);
    } else {
      this.setBeneBankMTAddressValues(form, response);
    }
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankcountry', form);
    form.get('ftBeneficiaryBankcountry')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_COUNTRY']));
    this.patchDropdownValue('ftBeneficiaryBankcountry', form);
    this.setBranchAddressValues(form, response);
    if (response?.responseData?.HEADER_BENEFICIARY_PRE_APPROVED === FccGlobalConstant.YES) {
      this.markBeneBankFieldsReadOnly(form, true, FccGlobalConstant.READONLY_INPUT_CLASS);
    }
  }

  private setBeneBankMTAddressValues(form: any, response: any) {
    this.clearMTFields(form, 'ftBeneficiaryBank');
    form.get('ftBeneficiaryBankFirstAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_ADDRESS_LINE_1']));
    form.get('ftBeneficiaryBankSecondAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_ADDRESS_LINE_2']));
    form.get('ftBeneficiaryBankThirdAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_DOM']));
  }

  private setBeneBankMXAddressValues(form: any, response: any) {
    this.clearMXFields(form, 'ftBeneficiaryBank');
    form.get('ftBeneficiaryBankfirstAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_ADDRESS_LINE_1']));
    form.get('ftBeneficiaryBanksecondAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_ADDRESS_LINE_2']));
    form.get('ftBeneficiaryBankdepartment')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_DEPARTMENT']));
    form.get('ftBeneficiaryBanksubDepartment')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_SUB_DEPARTMENT']));
    form.get('ftBeneficiaryBankstreetName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_STREET_NAME']));
    form.get('ftBeneficiaryBankbuildingNumber')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['BANK_BUILDING_NUMBER']));
    form.get('ftBeneficiaryBankbuildingName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_BUILDING_NAME']));
    form.get('ftBeneficiaryBankfloor')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_FLOOR']));
    form.get('ftBeneficiaryBankpostBox')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_POST_BOX']));
    form.get('ftBeneficiaryBankroom')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_ROOM']));
    form.get('ftBeneficiaryBankpostCode')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_POST_CODE']));
    form.get('ftBeneficiaryBanktownName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_TOWN_NAME']));
    form.get('ftBeneficiaryBanktownLocation')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['BANK_TOWN_LOCATION_NAME']));
    form.get('ftBeneficiaryBankdistrictName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BANK_DISTRICT_NAME']));
    form.get('ftBeneficiaryBankcountrySubDiv')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['BANK_COUNTRY_SUB_DIVISION']));

    this.structuredAddressService.displayAdditionalFields(form, 'ftBeneficiaryBank');
  }

  setBranchAddressValues(form, response) {
    if(this.commonService.isnonEMptyString(response.responseData['BRANCH_ADDRESS_LINE_1'])) {
      this.clearBranchAddressFields(form, 'ftBeneficiaryBankBranch');
      form.get('ftBeneficiaryBankBranchFirstAddress')?.setValue(
        this.checkAndReturnIfDataAvailable(response.responseData['BRANCH_ADDRESS_LINE_1']));
      form.get('ftBeneficiaryBankBranchSecondAddress')?.setValue(
        this.checkAndReturnIfDataAvailable(response.responseData['BRANCH_ADDRESS_LINE_2']));
      form.get('ftBeneficiaryBankBranchThirdAddress')?.setValue(
        this.checkAndReturnIfDataAvailable(response.responseData['BRANCH_DOM']));

      const firstAddrVal = form.get('ftBeneficiaryBankBranchFirstAddress').value;
      if(this.commonService.isnonEMptyString(firstAddrVal)) {
        form.get('ftBeneficiaryBankBranchAddress_flag')?.setValue('Y');
        this.toggleBankBranchFields(form, null, true);
      }
    } else {
      this.structuredAddressService.clearFieldValue('ftBeneficiaryBankBranchFirstAddress', form);
      this.structuredAddressService.clearFieldValue('ftBeneficiaryBankBranchSecondAddress', form);
      this.structuredAddressService.clearFieldValue('ftBeneficiaryBankBranchThirdAddress', form);
      form.get('ftBeneficiaryBankBranchAddress_flag')?.setValue('N');
      this.toggleBankBranchFields(form, null, false);
    }
  }

  private populateBeneficiaryFields(form: any, response: any) {
    this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_NAME, form);
    form.get(FccGlobalConstant.FT_BENE_NAME).setValue(response.responseData[FccGlobalConstant.HEADER_BENE_NAME]);
    if(this.isCashSNAEnabled) {
      this.setBeneficiaryMXAddressValues(form, response);
      this.structuredAddressService.clearFieldValue('ftBeneficiarycountry', form);
      form.get('ftBeneficiarycountry')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['COUNTRY']));
      this.patchDropdownValue('ftBeneficiarycountry', form);
    } else {
      this.setBeneficiaryMTAddressValues(form, response);
    }

    this.structuredAddressService.clearFieldValue('ftBeneficiaryLEI', form);
    form.get('ftBeneficiaryLEI')?.setValue(response.responseData['LEI_CODE']);
    this.structuredAddressService.setValidationsOnLEI(form, 'ftBeneficiary', this.LEIValidationRegex);

  }


  private setBeneficiaryMTAddressValues(form: any, response: any) {
    this.clearMTFields(form, 'ftBeneficiary');
    form.get('ftBeneficiaryFirstAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['ADDRESS_LINE_1']));
    form.get('ftBeneficiarySecondAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['ADDRESS_LINE_2']));
    form.get('ftBeneficiaryThirdAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['DOM']));
  }

  private setBeneficiaryMXAddressValues(form: any, response: any) {
    this.clearMXFields(form, 'ftBeneficiary');
    form.get('ftBeneficiaryfirstAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['ADDRESS_LINE_1']));
    form.get('ftBeneficiarysecondAddress')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['ADDRESS_LINE_2']));
    form.get('ftBeneficiarydepartment')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['DEPARTMENT']));
    form.get('ftBeneficiarysubDepartment')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['SUB_DEPARTMENT']));
    form.get('ftBeneficiarystreetName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['STREET_NAME']));
    form.get('ftBeneficiarybuildingNumber')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BUILDING_NUMBER']));
    form.get('ftBeneficiarybuildingName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['BUILDING_NAME']));
    form.get('ftBeneficiaryfloor')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['FLOOR']));
    form.get('ftBeneficiarypostBox')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['POST_BOX']));
    form.get('ftBeneficiaryroom')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['ROOM']));
    form.get('ftBeneficiarypostCode')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['POST_CODE']));
    form.get('ftBeneficiarytownName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['TOWN_NAME']));
    form.get('ftBeneficiarytownLocation')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['TOWN_LOCATION_NAME']));
    form.get('ftBeneficiarydistrictName')?.setValue(this.checkAndReturnIfDataAvailable(response.responseData['DISTRICT_NAME']));
    form.get('ftBeneficiarycountrySubDiv')?.setValue(
      this.checkAndReturnIfDataAvailable(response.responseData['COUNTRY_SUB_DIVISION']));

    this.structuredAddressService.displayAdditionalFields(form, 'ftBeneficiary');
  }

  patchDropdownValue(key,form) {
    if (form.get(key).value !== FccGlobalConstant.EMPTY_STRING) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[key]['options'], key,form);
      if (valObj) {
        form.get(key).patchValue(valObj[`value`]);
      }
    }
  }

  checkAndReturnIfDataAvailable(data): string | null {
    return this.commonService.isnonEMptyString(data) ? data : null;
  }

  clearBeneficiaryFields(form) {
    if(this.isCashSNAEnabled) {
      this.clearBeneficiaryMXFields(form, 'ftBeneficiary');
      this.structuredAddressService.clearFieldValue('ftBeneficiarycountry', form);
    } else {
      this.clearBeneficiaryMTFields(form, 'ftBeneficiary');
    }
    this.structuredAddressService.clearFieldValue('ftBeneficiaryLEI', form);
  }

  clearBeneficiaryMTFields(form, prefix: string) {
   this.clearMTFields(form, prefix);
  }

  clearBeneficiaryMXFields(form, prefix: string) {
    this.clearMXFields(form, prefix);
  }


  clearBeneficiaryBankFields(form) {
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankswiftCode', form);
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankName', form);
    if(this.isCashSNAEnabled) {
      this.clearBeneficiaryBankMXFields(form, 'ftBeneficiaryBank');
    } else {
      this.clearBeneficiaryBankMTFields(form, 'ftBeneficiaryBank');
    }
    this.structuredAddressService.clearFieldValue('ftBeneficiaryBankcountry', form);
    this.clearBranchAddressFields(form, 'ftBeneficiaryBankBranch');
  }

  clearBeneficiaryBankMTFields(form, prefix: string) {
   this.clearMTFields(form, prefix);
  }

  clearBeneficiaryBankMXFields(form, prefix: string) {
    this.clearMXFields(form, prefix);
  }

  clearBranchAddressFields(form, prefix) {
    this.clearMTFields(form, prefix);
  }

  clearInterBankFields(form) {
    if(this.isInterBankEnabled) {
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankswiftCode', form);
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankName', form);
      if(this.isCashSNAEnabled) {
        this.clearInterBankMXFields(form, 'ftIntermediaryBank');
      } else {
        this.clearInterBankMTFields(form, 'ftIntermediaryBank');
      }
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankcountry', form);
      this.hideInterBank(form);
    }
  }

  clearInterBankMTFields(form, prefix: string) {
   this.clearMTFields(form, prefix);
  }

  clearInterBankMXFields(form, prefix: string) {
    this.clearMXFields(form, prefix);
  }


  clearMT103Fields(form) {
    this.clearBeneficiaryFields(form);
    this.clearBeneficiaryBankFields(form);
    this.clearInterBankFields(form);
  }

  markBeneFieldsReadOnly(form, isReadOnly, readOnlyClass) {
    const readOnlyBeneFields = this.createReadOnlyFieldsObject().readOnlyBeneFields;
    this.applyReadOnlyAttribute(form, [...readOnlyBeneFields, 'ftBeneficiarycountry'], isReadOnly);
    this.applyReadOnlyClass(form, readOnlyBeneFields, readOnlyClass);
  }

  markBeneBankFieldsReadOnly(form, isReadOnly, readOnlyClass) {
    const readOnlyBeneBankFields = this.createReadOnlyFieldsObject().readOnlyBeneBankFields;
    this.applyReadOnlyAttribute(form, [...readOnlyBeneBankFields, 'ftBeneficiaryBankcountry'], isReadOnly);
    this.applyReadOnlyClass(form, readOnlyBeneBankFields, readOnlyClass);
    form.get('ftBeneficiaryBanklookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = !isReadOnly;
  }

  markInterBankFieldsReadOnly(form, isReadOnly, readOnlyClass) {
    if(this.isInterBankEnabled) {
      const readOnlyInterBankFields = this.createReadOnlyFieldsObject().readOnlyInterBankFields;
      this.applyReadOnlyAttribute(form, [...readOnlyInterBankFields, 'ftIntermediaryBankcountry'], isReadOnly);
      this.applyReadOnlyClass(form, readOnlyInterBankFields, readOnlyClass);
      form.get('ftIntermediaryBankToggle')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = isReadOnly;
    }
  }

  markBranchAddressFieldsReadOnly(form, isReadOnly, readOnlyClass) {
    const readOnlyBranchAddressFields = ['ftBeneficiaryBankBranchFirstAddress','ftBeneficiaryBankBranchSecondAddress',
      'ftBeneficiaryBankBranchThirdAddress', 'ftBeneficiaryBankBranchAddress_flag'];
    this.applyReadOnlyAttribute(form, readOnlyBranchAddressFields, isReadOnly);
    this.applyReadOnlyClass(form, readOnlyBranchAddressFields, readOnlyClass);
  }

  setSwiftBankFields(form, response, prefix) {
    this.structuredAddressService.newAddressFields.forEach((field) => {
      this.structuredAddressService.clearFieldValue(`${prefix}${field}`, form);
      this.structuredAddressService.setSwiftBankField(`${prefix}${field}`, form, response, this.addressSNAMap.get(field));
      this.structuredAddressService.displayAdditionalFields(form, prefix);
    });
  }

  setSwiftBankFieldsBySwift(form, response, prefix) {
    this.structuredAddressService.newAddressFields.forEach((field) => {
      this.structuredAddressService.clearFieldValue(`${prefix}${field}`, form);
      this.structuredAddressService.setSwiftBankFieldBySwift(`${prefix}${field}`, form, response, this.addressSNAMapForSwift.get(field));
      this.structuredAddressService.displayAdditionalFields(form, prefix);
    });
  }

  handleMT103Banks(form, response, prefix) {
    form.get(`${prefix}swiftCode`).patchValue(response.responseData[4]);
    form.get(`${prefix}Name`).patchValue(response.responseData[0]);
    if (this.isCashSNAEnabled) {
      this.setSwiftBankFields(form, response.responseData, prefix);
    } else {
      form.get(`${prefix}FirstAddress`)?.patchValue(response.responseData[1] ?? '');
      form.get(`${prefix}SecondAddress`)?.patchValue(response.responseData[2] ?? '');
      form.get(`${prefix}ThirdAddress`)?.patchValue(response.responseData[3] ?? '');
    }
    form.get(`${prefix}country`)?.setValue(this.checkAndReturnIfDataAvailable(response.responseData[8]));
    this.patchDropdownValue(`${prefix}country`, form);

    this.validateSwiftCode(form, prefix);

  }

  handleMT103BanksBySwiftCode(form, response, prefix) {
    form.get(`${prefix}Name`).patchValue(response.body.bankName);
    if (this.isCashSNAEnabled) {
      this.setSwiftBankFieldsBySwift(form, response.body, prefix);

    }
     else {
      form.get(`${prefix}FirstAddress`)?.patchValue(response.body.bankAddressLine1 ?? '');
      form.get(`${prefix}SecondAddress`)?.patchValue(response.body.bankAddressLine2 ?? '');
      form.get(`${prefix}ThirdAddress`)?.patchValue(response.body.bankAddressLine3 ?? '');
    }
    form.get(`${prefix}country`)?.setValue(this.checkAndReturnIfDataAvailable(response.body.bankCountry));
    this.patchDropdownValue(`${prefix}country`, form);
    this.validateSwiftCode(form, prefix);

  }

  validateBeneficiaryAccount(form: any){
    const tranferFromAccount: string = form.get('ftTransferFromActNumber').value;
    const beneAccount: string = form.get('ftBeneficiaryAccount').value;
    if (tranferFromAccount == beneAccount.trim()) {
      form.get('ftBeneficiaryAccount').setErrors(null);
      form.get('ftBeneficiaryAccount').setErrors({ sameAsBeneficiaryActError: true }, { emitEvent: false });
      form.get('ftBeneficiaryAccount').markAsDirty();
      form.get('ftBeneficiaryAccount').markAsTouched();
   }
  }


  validateSwiftCode(form: any, prefix: any) {
    const val: string = form.get(`${prefix}swiftCode`).value;
    const regex = new RegExp(this.swifCodeRegex);
    if (this.commonService.isnonEMptyString(val) && !regex.test(val)) {
      form.get(`${prefix}swiftCode`).setErrors({ invalidBICError: true });
      form.get(`${prefix}swiftCode`).markAsDirty();
      form.get(`${prefix}swiftCode`).markAsTouched();
    }
    const beneficiaryBankswiftCode = form.get('ftBeneficiaryBankswiftCode')?.value;
      const intermediaryBankswiftCode = form.get('ftIntermediaryBankswiftCode')?.value;
      // Check if ftBeneficiaryBankswiftCode is same as ftIntermediaryBankswiftCode
    if (beneficiaryBankswiftCode === intermediaryBankswiftCode) {
     form.get('ftIntermediaryBankswiftCode')?.setErrors(null);
     form.get('ftIntermediaryBankswiftCode')?.setErrors({ sameAsBeneficiaryError: true });
     form.get('ftIntermediaryBankswiftCode')?.markAsDirty();
     form.get('ftIntermediaryBankswiftCode')?.markAsTouched();
     this.isInvalid = true;
  }
  else{
    this.isInvalid = false;
  }
  }

  hideInterBank(form) {
    form.get('ftIntermediaryBankToggle')?.setValue('N');
    this.toggleInterBankFields(form, 'FT', null, false);
  }
}
