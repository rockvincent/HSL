import { FccGlobalConstant } from '../../../common/core/fcc-global-constants';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../common/services/common.service';
import { FCCFormGroup } from './../../../base/model/fcc-control.model';
import { MultiBankService } from './../../../common/services/multi-bank.service';
import { FccGlobalConstantService } from '../../../common/core/fcc-global-constant.service';
import { AccountLookupService } from '../../../common/services/accounts-lookup.service';
import { BulkMappingService } from '../../../common/services/bulk-mapping.service';
import { DropDownAPIService } from './../../../common/services/dropdownAPI.service';
import { FccTaskService } from './../../../common/services/fcc-task.service';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import moment from 'moment';
import { FccConstants } from '../../../common/core/fcc-constants';
import { Subject } from 'rxjs';
import { BulkUploadMappingService } from './../../../common/services/bulk-upload-mapping.service';
import { StructuredAddressService } from '../../common/services/structured-address.service';
import { CorporateDetails } from './../../../common/model/corporateDetails';
import { FtMT103ProductService } from './../fund transfer/ft/services/ft-mt103-product.service';



@Injectable({
  providedIn: 'root'
})
export class CashCommonDataService {
  prevCurVal: any;
  emptyString = 'KEY_EMPTYSTRING';
  entityBankMap = new Map<string, any[]>();
  billpCurCode;
  billpPayeeName;
  public cashBulkCardData = new Subject();
  private readonly VALUE = 'value';

  address = 'Address';
  addressLine1 = 'line1';
  addressLine2 = 'line2';
  addressLine3 = 'line3';
  addressLine4 = 'line4';
  corporateDetails: CorporateDetails;
 
  constructor(protected translateService: TranslateService, protected http: HttpClient, protected commonService: CommonService,
    protected multiBankService: MultiBankService, protected fccGlobalConstantService: FccGlobalConstantService,
    protected accountLookupService: AccountLookupService, protected bulkMappingService: BulkMappingService,
    protected dropdownAPIService: DropDownAPIService,protected taskService: FccTaskService,
    protected bulkUploadMappingService : BulkUploadMappingService, protected structuredAddressService: StructuredAddressService,
    protected ftMT103ProductService : FtMT103ProductService) { }

  public getStopChequeReasonParamData(response: any, bankName: string, language: string, elementId: any, product: string) {
    let stopChequeReasonList = [];
    const paramDetails = response.largeParamDetails;
    for (let i = 0; i < paramDetails.length; i++) {
      const keyDetails = paramDetails[i].largeParamKeyDetails;
      if (keyDetails.key_1 !== null) {
        if (keyDetails.key_1 !== '*' && keyDetails.key_2 === product && keyDetails.key_1 === bankName &&
          keyDetails.key_4 === language) {
          for (let j = 0; j < paramDetails[i].largeParamDataList.length; j++) {
            if (paramDetails[i].largeParamDataList[j].data_2 === FccGlobalConstant.CODE_Y) {
              if (stopChequeReasonList.length === FccGlobalConstant.ZERO) {
                stopChequeReasonList = [{ label: paramDetails[i].largeParamDataList[j].data_1,
                value: paramDetails[i].largeParamDataList[j].data_1 }];
              } else if (stopChequeReasonList.length > 0 && stopChequeReasonList[0].value !== '' ||
                          stopChequeReasonList[0].value !== null) {
                stopChequeReasonList.push({ label: paramDetails[i].largeParamDataList[j].data_1,
                value: paramDetails[i].largeParamDataList[j].data_1,
                id: elementId.concat('_').concat(paramDetails[i].largeParamDataList[j].data_1) });
              }
            }

          }
        } else if (keyDetails.key_1 === '*' && keyDetails.key_2 === product && keyDetails.key_4 === language) {
            for (let j = 0; j < paramDetails[i].largeParamDataList.length; j++) {
                if (stopChequeReasonList.length === FccGlobalConstant.ZERO) {
                  stopChequeReasonList = [{ label: paramDetails[i].largeParamDataList[j].data_1,
                  value: paramDetails[i].largeParamDataList[j].data_1 }];
                } else if (stopChequeReasonList.length > 0 && stopChequeReasonList[0].value !== '' ||
                            stopChequeReasonList[0].value !== null) {
                  stopChequeReasonList.push({ label: paramDetails[i].largeParamDataList[j].data_1,
                  value: paramDetails[i].largeParamDataList[j].data_1,
                  id: elementId.concat('_').concat(paramDetails[i].largeParamDataList[j].data_1) });
                }
            }
          }
      }
    }
    return stopChequeReasonList;
  }

  getDepositTypeList(paramDataList: any): any {
    return [...new Set(paramDataList.map(x => x.data_1))];
  }

  getTenorPeriodList(paramDataList: any, eventValue: any): any {
    const list = paramDataList.filter(value => (value.data_1 === eventValue)).map(a => a.data_4.concat(a.data_5));
    return [...new Set(list)];
  }

  setReadOnlyBasedOnPAB(form: FCCFormGroup) {
    if (form.get('ftBeneActPab')?.value === FccGlobalConstant.CODE_Y) {
      form.get(FccGlobalConstant.TRANSFER_ACCOUNT_PAB_STATUS)?.setValue(FccGlobalConstant.YES);
    }
    if (this.commonService.getAccPAB || (form.get(FccGlobalConstant.TRANSFER_ACCOUNT_PAB_STATUS)?.value == FccGlobalConstant.YES)) {
      if (form.get(FccGlobalConstant.FT_BENE_ACC)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
        form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = true;
      }
      if (form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = true;
        form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = true;
      }
      if (form.get(FccGlobalConstant.FT_BENE_NAME)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = true;
      }
    } else {
      if (form.get(FccGlobalConstant.FT_BENE_NAME)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
        form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = false;
      }
      if (form.get(FccGlobalConstant.FT_BENE_ACC)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
        form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
      }
      if (form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?.[FccGlobalConstant.PARAMS]) {
        form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = false;
        form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = false;
      }
    }
  }

  getCurrencyList(paramDataList: any, eventValue: any, selectedDT: any): any {
    const tpNum = eventValue.substr(0, eventValue.length - 1);
    const tpCode = eventValue.substr(eventValue.length - 1);
    const curList = paramDataList?.filter(value => value.data_1 === selectedDT && value.data_4 === tpNum && value.data_5 === tpCode)
    .map(a => a.data_6);
    return [...new Set(curList)];
  }

  getMaturityInstList(paramDataList: any, selectedDT: any): any {
    const tds = 'TDS';
    let miList;
    if (this.commonService.isNonEmptyValue(selectedDT)) {
      miList = paramDataList.filter(value => value.data_1 === selectedDT && value.data_2 === tds).map(a => a.data_3);
    }
    else {
      miList = paramDataList.filter(value => value.data_2 === tds).map(a => a.data_3);
    }
    return [...new Set(miList)];
  }

  getMaturityCreditEnable(paramDataList: any, selectedDT: any, maturityInst: any): any {
    const tds = 'TDS';
    let maturityCreditEnable;
    if (this.commonService.isNonEmptyValue(selectedDT)) {
      maturityCreditEnable = paramDataList.filter(
          value => value.data_1 === selectedDT && value.data_2 === tds && value.data_3 === maturityInst).map(a => a.data_5);
    }
    return maturityCreditEnable;
  }

  resetAmount(form: FCCFormGroup, curControlName, amtControlName) {
    if (this.commonService.isEmptyValue(this.prevCurVal)) {
      this.prevCurVal = form.get(curControlName).value;
    } else if (this.prevCurVal?.label !== form.get(curControlName)?.value.label) {
      this.prevCurVal = form.get(curControlName).value;
      form.get(amtControlName).reset();
      form.get(amtControlName).markAsTouched();
      form.get(amtControlName).markAsDirty();
      this.commonService.resetOriginalAmountValue.next(amtControlName);
    }
  }

  handleSwiftBicCodeField(form, prefix) {
    const bicCode = form.get(`${prefix}swiftCode`).value;
    if(this.commonService.isNonEmptyValue(bicCode)){
    this.fetchBankDetailsByBicCode(bicCode)
    .subscribe(response => {
    if(response) {
    this.ftMT103ProductService.handleMT103BanksBySwiftCode(form, response, prefix);
    }
    });
    }
  }

  fetchBankDetailsByBicCode(bicCode){
     return this.commonService.getDetailsBySwiftCode(bicCode);
    }

  patchFieldParameters(control: any, params: object) {
    if (control == null || control === undefined) {
      return;
    }
    control.params = Object.assign(control.params, params);
    Object.keys(params).forEach(element => {
      if ('updateOptions' in control && element === 'options') {
        control.updateOptions();
      }
    });
  }

  loadBankList(form: FCCFormGroup, elementId: string, entityKey: string, disableBankDropdown = true,
    subProductCode?: string): FCCFormGroup {
    let elementValue = form.get(elementId)?.value;
    let bankDisplay = false;
    const subProdCode = subProductCode ?? FccGlobalConstant.FT_TPT;
    if (elementValue === null) {
      elementValue = FccGlobalConstant.EMPTY_STRING;
    }
    if (!elementValue.length) {
      let bankList = [];
      let entity = '';
      if(this.multiBankService.bankdetailsSub$){
        this.multiBankService.bankdetailsSub$.unsubscribe();
      }
      this.multiBankService.bankdetailsSub$ = this.multiBankService.getCustomerBankDetailsAPI(FccGlobalConstant.PRODUCT_FT,
        subProdCode, FccGlobalConstant.REQUEST_INTERNAL).subscribe((result) => {
        if(result?.items?.length > 0) {
          result.items.forEach((item) => {
            bankList = [];
            item.banks.forEach((bank) => {
              const bankDetails: {label: string, value: any} = {
                label: this.commonService.decodeHtml(bank.bankShortName),
                value: {
                  label: this.commonService.decodeHtml(bank.bankShortName),
                  value: this.commonService.decodeHtml(bank.bankName),
                  shortName: this.commonService.decodeHtml(bank.bankShortName)
                }
              };
              bankList.push(bankDetails);
              entity = item.entityShortName || FccGlobalConstant.EMPTY_STRING;
            });
            if (bankList?.length > 1) {
              bankDisplay = true;
            }
            this.entityBankMap.set(entity, bankList);
          });
          let banks;
          if(this.commonService.isEmptyValue(form.get(entityKey).value)) {
            banks = this.entityBankMap.get(form.get(entityKey)?.value);
          } else {
            banks = this.entityBankMap.get(form.get(entityKey)?.value?.shortName);
          }

          if (this.commonService.isEmptyValue(form.get(entityKey).value) && banks && banks.length === 0 ) {
            this.patchFieldParameters(form.get(elementId), { options: [] });
            if (form.get(entityKey)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]) {
              form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = disableBankDropdown;
            }
          } else if (banks && banks.length) {
            this.patchFieldParameters(form.get(elementId), { options: [...banks] });
          }

          if(banks?.length === 0){
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
            form.get(elementId).setErrors(null);
            form.get(elementId).clearValidators();
            form.updateValueAndValidity();
          } else if(banks?.length === 1){
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
            form.get(elementId).setValue(banks[0].value);
            form.get(elementId).setErrors(null);
            form.get(elementId).clearValidators();
            form.updateValueAndValidity();
          } else {
            if (bankDisplay) {
              form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
              form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
            } else {
              form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
            }
          }

          if (form.get(elementId) && form.get(elementId)[FccGlobalConstant.PARAMS]
            && form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
              && (form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
                && form.get(elementId).value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[elementId]['options'], elementId, form);
            if (valObj) {
              form.get(elementId).patchValue(valObj[`value`]);
            }
          }
          form.updateValueAndValidity();
        }
      });
      return form;
    }
  }

  loadEntity(form: FCCFormGroup, elementId: string, bankKey: string): FCCFormGroup {
    let elementValue = form.get(elementId).value;
    if (this.commonService.isEmptyValue(elementValue)) {
      elementValue = FccGlobalConstant.EMPTY_STRING;
    }
    if (!elementValue.length) {
      const entityDataArray = [];
      if (form.get(elementId)['options'].length === 0) {
        const productCode = this.commonService.getQueryParametersFromKey(
          FccGlobalConstant.PRODUCT
        );
        const subProductCode = this.commonService.getQueryParametersFromKey(
          FccGlobalConstant.SUB_PRODUCT_CODE
        );
        const category = this.commonService.getQueryParametersFromKey(
          FccGlobalConstant.CATEGORY
        );
        if(category == FccGlobalConstant.CATEGORY_CASH && productCode === FccGlobalConstant.PRODUCT_BK) {
          this.commonService.getFormValues(this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.userEntities)
            .subscribe(result => {
            result.body.items.forEach(value => {
            const entity: { label: string; value: any } = {
              label: this.commonService.decodeHtml(value?.shortName),
              value: {
                label: this.commonService.decodeHtml(value?.shortName),
                name: this.commonService.decodeHtml(value?.name),
                shortName: this.commonService.decodeHtml(value?.shortName)
              }
            };
            entityDataArray.push(entity);
          });
          this.setEntityDropDown(form, entityDataArray, elementId);
        });
        } else {
          this.multiBankService.getCustomerBankDetailsAPI(productCode,
            subProductCode,
            FccGlobalConstant.REQUEST_INTERNAL).subscribe((result) => {
              result.items.forEach(value => {
                if(value?.entityShortName || value?.entityName) {
                  const entity: { label: string; value: any } = {
                    label: this.commonService.decodeHtml(value?.entityShortName),
                    value: {
                      label: this.commonService.decodeHtml(value?.entityShortName),
                      name: this.commonService.decodeHtml(value?.entityName),
                      shortName: this.commonService.decodeHtml(value?.entityShortName)
                    }
                  };
                  entityDataArray.push(entity);
                }
              });
              this.setEntityDropDown(form, entityDataArray, elementId);
            });
            this.taskService.notifySaveTransactionfromTask$.subscribe(
              taskObj => {
                if (taskObj && productCode !== FccGlobalConstant.PRODUCT_BK) {
                  form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=true;
                  const entityVal = this.taskService.getTaskEntity()? this.taskService.getTaskEntity() :
                  this.taskService.getTnxResponseObj().entity;
                  form.get(elementId).setValue(entityVal);
                  form.get(elementId).updateValueAndValidity();
                }
              });
        }

      }
    }
    return form;
  }

  setEntityDropDown(form, entityDataArray, elementId) {
    entityDataArray.sort((a, b) => {
      const x = a.label.toLowerCase();
      const y = b.label.toLowerCase();
      if (x < y) {
        return -1;
      }
      if (x > y) {
        return 1;
      }
      return 0;
    });
    this.patchFieldParameters(form.get(elementId), { options: entityDataArray });
    const valObj = this.dropdownAPIService.getDropDownFilterValueObj(entityDataArray, elementId, form);
if (valObj && valObj[this.VALUE] && !this.taskService.getTaskEntity())
{
form.get(elementId).patchValue(valObj[this.VALUE]);
this.multiBankService.setCurrentEntity(valObj[this.VALUE].name);
}

form.updateValueAndValidity();
    if(entityDataArray.length === 0){
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=false;
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]=false;
      form.get(elementId).setErrors(null);
      form.get(elementId).clearValidators();
      this.commonService.entitySelection.next(true);
      this.setApplicantAddressWithoutEntity(form);
    } else if(entityDataArray.length === 1){
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=true;
      form.get(elementId).setValue(entityDataArray[0].value);
      this.setApplicantAddressWithEntity(entityDataArray[0],form);
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY]=true;
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
      if(elementId === FccGlobalConstant.BK_ENTITY){
        const category = this.commonService.getQueryParametersFromKey(
          FccGlobalConstant.CATEGORY
        );
        if(this.commonService.isnonEMptyString(category)){
          this.bulkMappingService.getDropdownValues(form,entityDataArray[0].value.shortName, category);
        }
      }
      if (form.get(FccGlobalConstant.FT_ENTITY_NAME)) {
        form.get(FccGlobalConstant.FT_ENTITY_NAME).setValue(entityDataArray[0]?.value?.name);
      }
      if(elementId === FccGlobalConstant.BU_ENTITY){
          this.bulkUploadMappingService.getDropdownValues(form,entityDataArray[0].value.shortName,this.commonService.bulkUploadFileFormat);
      }
      this.commonService.entitySelection.next(true);
    } else {
      form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=true;
    }
  }
  setApplicantAddressWithoutEntity(form: any) {
    let entityAddressType;
    if (this.corporateDetails && this.corporateDetails !== null) {
      if (this.commonService.decodeHtml(this.corporateDetails['name']) !== "undefined") {
        form.get('ftEntityName')
          .setValue(this.commonService.decodeHtml(this.corporateDetails['name']));
      }
      if (this.commonService.addressType && this.commonService.addressType === FccGlobalConstant.POSTAL_ADDRESS_PA) {
        entityAddressType = FccGlobalConstant.POSTAL_ADDRESS;
      } else {
        entityAddressType = FccGlobalConstant.SWIFT_ADDRESS;
      }
      if (this.corporateDetails[entityAddressType]) {
        if (this.structuredAddressService.enableStructuredAddress) {
          const selectedddressTypeCode = this.structuredAddressService
            .getAddressTypeCodeByConfig(this.commonService.addressType, false);
          if (selectedddressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
            entityAddressType = FccGlobalConstant.POSTAL_ADDRESS;
          }
          else if (selectedddressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
            entityAddressType = FccGlobalConstant.SWIFT_ADDRESS;
          }
          if (!this.structuredAddressService.isSNAFieldsHasValue(form, 'ftApplicant')) {
            this.structuredAddressService.updateStructureFieldAddress('ftApplicant',
              form, this.corporateDetails[entityAddressType], selectedddressTypeCode);
          }
        } else {
          if (!form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_1).value) {
            if (this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line1) !== "undefined") {
              form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_1)
                .setValue(this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line1));
            }
          }

          if (!form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_2).value) {
            if (this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line2) !== "undefined") {
              form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_2)
                .setValue(this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line2));
            }
          }
          if (!form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_3).value) {
            if (this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line3) !== "undefined") {
              form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_3)
                .setValue(this.commonService.decodeHtml(this.corporateDetails[entityAddressType].line3));
            }
          }
        }
        form.get(FccGlobalConstant.FT_APPLICANT_COUNTRY).setValue(this.corporateDetails?.country);
        form.get('ftApplicantLEI').setValue(this.corporateDetails?.leiCode);
      }
    }
  }

  getTransferFromLookup(form, childContext = false, requestType?: any){
    let productCode;
    let subProductCode;
    if(!childContext){
       productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
       subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    }else{
      productCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_PRODUCT_CODE);
      subProductCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE);
    }
    const entityName = form.get(FccGlobalConstant.FT_ENTITY).value;
    const bankName = form.get(FccGlobalConstant.FT_BANK).value;
    this.accountLookupService.fetchAccountDetails(form, productCode, subProductCode, entityName,
      bankName,FccGlobalConstant.USER_ACCOUNT, childContext, requestType);
  }
  patchFieldValueAndParameters(control: any, value: any, params: any) {
    control.patchValue(value);
    control.updateValueAndValidity();
    this.patchFieldParameters(control, params);
  }

  updateCurrency(form) {
    const curList = [FccGlobalConstant.FT_TRANSFER_FROM_ACT_CURRENCY, FccGlobalConstant.FT_BENE_CUR_CODE];
    const valList = [];
    const options = form.get(FccGlobalConstant.FT_CURRCODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    curList.forEach((val) => {
      const curVal = form.get(val)?.value;
      if (this.commonService.isnonEMptyString(curVal) && typeof(curVal) !== 'object') {
        valList.push(curVal);
      } else if (this.commonService.isnonEMptyString(curVal) && typeof(curVal) === 'object'){
        valList.push(curVal.label);
      }
    });
    const filteredValue = options.filter((o) => valList.indexOf(o.label) > -1);
    this.patchFieldParameters(form.get(FccGlobalConstant.FT_CURRCODE), { options: filteredValue });
    if (filteredValue.length === 1) {
      form.get(FccGlobalConstant.FT_CURRCODE).setValue(filteredValue[0].value);
    }
    form.updateValueAndValidity();
    return form;
  }
  getBulkTransferFromLookup(form, entity, bank, subProductCode){
    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    const entityName = form.get(entity).value;
    const bankName = form.get(bank).value;
    this.accountLookupService.fetchAccountDetails(form, productCode, subProductCode, entityName,
      bankName,FccGlobalConstant.USER_ACCOUNT);
  }

  getTranserToLookup(form, childContext = false){
    let productCode;
    let subProductCode;
    if(!childContext){
       productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
       subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    }else{
      productCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_PRODUCT_CODE);
      subProductCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE);
    }
    const entityName = form.get(FccGlobalConstant.FT_ENTITY).value;
    const bankName = form.get(FccGlobalConstant.FT_BANK).value;
    this.accountLookupService.fetchBeneficiaryDetails(form, productCode, subProductCode,
      entityName, bankName, FccGlobalConstant.BENEACCOUNTS, childContext);
  }

  bankBranchLookup(form , childContext = false) {
    let prodCode;
    let subProdCode;
    if(!childContext){
      prodCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      subProdCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    }else{
      prodCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_PRODUCT_CODE);
      subProdCode = this.commonService.getChildParametersFromKey(FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE);
    }
    const category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    this.accountLookupService.fetchBranchBankCode(form, prodCode, subProdCode,category);
  }

  swiftBanksLookup(form, prefix) {
    this.accountLookupService.fetchSwiftBankDetails(form, prefix);
  }

  checkAmountValidation(issuingBank, currency, accountId){
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      const reqURl =
       `${this.fccGlobalConstantService.pabAmountValidationUrl}`;
      const params = new HttpParams({
        fromObject: {
          issuingBank,
          currency,
          accountId
        }
      });
      return this.http.get<any>(
        reqURl,
        { headers, params }
      );
    }


  getHolidayCutoff( currency?: string, amount?: string,productCode?: string, subProductCode?: string, bankShortName?: string,
     timezone?: string){
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON, 'cache-post-read-request': 'true' });
    const reqURl = `${this.fccGlobalConstantService.holidayCutOffs}`;
    const holidayAndCutoffPayload = {
      issueDate: timezone ? moment().tz(timezone).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
      amount,
      currency,
      productCode,
      subProductCode,
      isHolidayCutoffValid: true,
      bankShortName: bankShortName || ''
    };

    return this.http.post<any>(reqURl, holidayAndCutoffPayload, { headers } );
  }

  resetFieldValue(form, field){
    form.get(field).setValue(null);
  }

  calculateCharacterCount(form, field, count){
    if(form.get(field) && form.get(field).value){
      form.get(field)[FccGlobalConstant.PARAMS]['enteredCharCount'] = count;
    }
  }

  partition(array, filter) {
    const BULKFILE = [], FTFILE = [];
    array.forEach((e, idx, arr) => (filter(e, idx, arr) ? BULKFILE : FTFILE).push(e));
    return [BULKFILE, FTFILE];
  }

  nonMandatoryFields(array) {
    return array.filter(e => (e.mandatory == "N"));
  }

  mandatoryFields(array) {
    return array.filter(e => (e.mandatory == "Y"));
  }

  getLocalization(items) {
    items.forEach((item) => {
      item.displayKey = this.translateService.instant(item.localizationKey);
    });
    return items;
  }

  setDataForCoulumn(type, form, item, field) {
    const uploadData = new Map();
    item.headerFields = item.headerFields.sort((a,b) => a.order - b.order);
    item.transactionFields = item.transactionFields.sort((a,b) => a.order - b.order);
    item.headerFields = item.headerFields;
    item.transactionFields = item.transactionFields;
    item.localisedHeaderFields = this.getLocalization(item.headerFields);
    item.localisedTransactionFields = this.getLocalization(item.transactionFields);
    if(type == 'Single') {
      const headerNonMandatoryFields = this.nonMandatoryFields(item.headerFields);
      const transactionNonMandatoryFields = this.nonMandatoryFields(item.transactionFields);
      const headerMandatoryFields = this.mandatoryFields(item.headerFields);
      const transactionMandatoryFields = this.mandatoryFields(item.transactionFields);

      uploadData.set('leftSectionBulkHeader',headerNonMandatoryFields);
      uploadData.set('leftSectionTransactionHeader',transactionNonMandatoryFields);
      uploadData.set('rightSectionBulkHeader',headerMandatoryFields);
      uploadData.set('rightSectionTransactionHeader',transactionMandatoryFields);

    } else {
      const transactionNonMandatoryFields = this.nonMandatoryFields(item.transactionFields);
      const transactionMandatoryFields = this.mandatoryFields(item.transactionFields);
      uploadData.set('leftSectionTransactionHeader',transactionNonMandatoryFields);
      uploadData.set('rightSectionTransactionHeader',transactionMandatoryFields);
    }

    form.get(field)[FccConstants.PARAMS][FccConstants.DATA] = uploadData;
    form.get(field)[FccConstants.PARAMS][FccGlobalConstant.RENDERED] = true;
    form.updateValueAndValidity();
  }

  setBillPCurCode(curCode) {
    this.billpCurCode = curCode;
  }

  getBillPCurCode() {
    return this.billpCurCode;
  }

  setBillPPayeeName(payeeName) {
    this.billpPayeeName = payeeName;
  }

  getBillPPayeeName() {
    return this.billpPayeeName;
  }

  getCustomerPayeeDetails(payeeId: any){
    const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
    let reqURl = `${this.fccGlobalConstantService.customerPayeeDetailsUrl}?`;
    if(this.commonService.isnonEMptyString(payeeId)){
      reqURl = reqURl + `customerPayeeId=${payeeId}`;
    }
    return this.http.get<any>(reqURl, { headers } );
  }

  setApplicantAddressWithEntity(entity1: any, form: any) {
    const address = this.multiBankService.getAddress(entity1.value.shortName);
    if (this.commonService.isNonEmptyValue(address)) {
      if (this.structuredAddressService.enableStructuredAddress) {
        this.structuredAddressService.updateStructureFieldAddress("ftApplicant",
          form, address[this.address],
          this.structuredAddressService.getAddressTypeCodeByConfig(address[FccGlobalConstant.ADDRESS_TYPE], true));
      } else {
        if (this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_1))) {
        this.patchFieldValueAndParameters(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_1),
          address[this.address][this.addressLine1], {});
        }
        if (this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_2))) {
        this.patchFieldValueAndParameters(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_2),
          address[this.address][this.addressLine2], {});
        }
        if (this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_3))) {
        this.patchFieldValueAndParameters(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_3),
          address[this.address][this.addressLine3], {});
        }
        if (this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_4))) {
        this.patchFieldValueAndParameters(form.get(FccGlobalConstant.FT_APPLICANT_ADDRESS_4),
          address[this.address][this.addressLine4], {});
        }
      }
      if (this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.FT_APPLICANT_COUNTRY))) {
      this.patchFieldValueAndParameters(form.get(FccGlobalConstant.FT_APPLICANT_COUNTRY),
        address[this.address]['country'], {});
      }
    }
  } 
}

