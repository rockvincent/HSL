import { Injectable } from '@angular/core';
import { CommonService } from '../../../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core';
import { ProductStateService } from '../../../../trade/lc/common/services/product-state.service';
import { ProductMappingService } from '../../../../../common/services/productMapping.service';
import { TransactionDetailService } from '../../../../../common/services/transactionDetail.service';
import { LeftSectionService } from '../../../../common/services/leftSection.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { DropDownAPIService } from '../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../common/services/fcc-task.service';
import { BulkMappingService } from '../../../../../common/services/bulk-mapping.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { CashCommonDataService } from '../../../services/cash-common-data.service';
import { FccConstants } from '../../../../../common/core/fcc-constants';
import { FormModelService } from '../../../../../common/services/form-model.service';

@Injectable({
  providedIn: 'root'
})
export class FTCommonService {

  notifyAfterValuesFetched = new BehaviorSubject('');

  commonFxFields = ["exchangeRate","exchangeRateEquiCurrency","exchangeRateEquiAmount","toleranceRate","toleranceRateEquiCurrency",
                    "toleranceRateEquiAmount","totalAmountToUtiliseCurrency","contractNumber1","amountToUtilise1","totalAmountToUtilise"];

  constructor(protected commonService: CommonService,protected transactionDetailService: TransactionDetailService,
    protected leftSectionService: LeftSectionService, protected translateService: TranslateService,
    protected dropdownAPIService: DropDownAPIService, protected taskService: FccTaskService,
    protected stateService: ProductStateService, protected productMappingService: ProductMappingService,
    protected cashCommonDataService: CashCommonDataService, protected formModelService: FormModelService,
    protected bulkMappingService: BulkMappingService) { }

    mapFormValues(params, eventId, response, form) {
        const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
        this.stateService.populateAllEmptySectionsInState(FccGlobalConstant.PRODUCT_FT);
        const category = FccGlobalConstant.CATEGORY_CASH;
        this.productMappingService.getApiModel(params.productCode, params.subProductCode,undefined,undefined,undefined,undefined,category
          ).subscribe(apiMappingModel => {
          this.transactionDetailService.fetchTransactionDetails(eventId, params.prodCode, params.isTemplate, params.subProductCode)
          .subscribe(responseData => {
          const responseObj = responseData.body;
          const setStateForProduct = {
            responseObject: responseObj,
            apiModel: apiMappingModel,
            isMaster: false,
            fieldsList: params.fieldsArray,
            sectionsList: []
          };
          let eventType = '';
          this.commonService.productState.next(setStateForProduct);
          form = this.stateService.getSectionData(params.sectionName);
          this.patchDropdownValues(form);
          // Code to bind input values on selection of existing transaction
          Object.keys(form.controls).forEach((el) => {
            this.setFormValue(el, form);
          });
          
          this.taskService.notifyTaskAfterSaveTnx$.next(false);
          if (params.value == 'ftCopyFrom') {
            form.get('createFromOptions')[FccGlobalConstant.PARAMS]['rendered'] = false;
            form.get('referenceSelected')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('fetchedRefValue')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('removeLabel')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('fetchedRefValue').patchValue(response.responseData.REF_ID);
            form.get(FccGlobalConstant.PARENT_REF).patchValue(response.responseData.REF_ID);
            eventType = FccGlobalConstant.COPY_FROM;
            form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          } else {
            form.get('templateSelection')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('fetchedTemplate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('removeLabelTemplate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            const element = document.createElement('div');
            element.innerHTML = eventId;
            eventId = element.textContent;
            form.get('fetchedTemplate').patchValue(eventId);
            this.patchFieldParameters(form.get('fetchedTemplate'), { readonly: true });
            form.get('createFromOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('createFromOptions').setValue('');
            this.resetRenderOnlyFields(form,this.commonFxFields,true);
            eventType = FccGlobalConstant.TEMPLATE;
            form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          }
          // if (form.get(FccGlobalConstant.FT_BENE_CUR_CODE) &&
          // this.commonService.isEmptyValue(form.get(FccGlobalConstant.FT_BENE_CUR_CODE).value)) {
          //   form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(form.get(FccGlobalConstant.FT_TRANSFER_TO).value.substring(0,3));
          // }
          if (form.get(FccGlobalConstant.FT_BENE_CUR_CODE) &&
          this.commonService.isEmptyValue(form.get(FccGlobalConstant.FT_BENE_CUR_CODE).value) &&
                form.get(FccGlobalConstant.FT_TRANSFER_TO) &&
                    form.get(FccGlobalConstant.FT_TRANSFER_TO).value) {
                    form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(
                        form.get(FccGlobalConstant.FT_TRANSFER_TO).value.substring(0, 3));
          }
          if(form.get(FccGlobalConstant.FT_CURRCODE) && 
            form.get(FccGlobalConstant.FT_CURRCODE)[FccConstants.PARAMS][FccGlobalConstant.OPTIONS_RESTRICTION_REQUIRED] === true){
            form = this.cashCommonDataService.updateCurrency(form);
          }
          const emails = form.get('ftEmailAddressTextDummy')?.value;
          if(emails && form.get('ftNotifyBeneficiaryToggle')?.value === 'Y') {
            const opts = [];
            emails.split(';').forEach((val) => {
              opts.push({
                label: val,
                value: val,
                disabled: false,
                icon: undefined
              });
            });
            form.get('ftEmailAddressChips')[FccConstants.PARAMS][FccGlobalConstant.RENDERED] = true;
            this.patchFieldParameters(form.get('ftEmailAddressChips'), { options: opts });
          }
          this.leftSectionService.reEvaluateProgressBar.next(true);
          if(this.commonService.isnonEMptyString(form.get('ftBeneWarning')?.value)){
            form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] = 
            this.translateService.instant(FccGlobalConstant.BENE_WARNING);
            if(mode === 'INITIATE' || mode === 'DRAFT'){
              form.get('ftBeneficiaryName').setValue(null);
              form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = null;
              form.get('ftBeneficiaryAccount').setValue(null);
              form.get('ftBeneficiaryCurCode').setValue(null);
              form.get('ftBeneficiaryCurCode').markAsUntouched();
            }
          }
          form.updateValueAndValidity();
          this.notifyAfterValuesFetched.next(eventType);
          });
        });
      }

      patchDropdownValues(form) {
        Object.keys(form.controls).forEach(control => {
          if(form.get(control).key === FccGlobalConstant.BK_ENTITY) {
            this.bulkMappingService.loadProductGroup(form,
              this.commonService.isnonEMptyString(form.get(FccGlobalConstant.BK_ENTITY).value) ?
              form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*', FccGlobalConstant.BK_PRODUCT_GRP);
          }
          if (form.get(control) && form.get(control)[FccGlobalConstant.PARAMS]
            && form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
              && (form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
                && form.get(control).value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[control]['options'], control, form);
            if (valObj) {
              form.get(control).patchValue(valObj[`value`]);
            }
          }
        });
      }

      patchFieldParameters(control: any, params: any) {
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

      resetRenderOnlyFields(form, fields, resetDefaultValue){
        fields.forEach(field => {
          if(resetDefaultValue){
            const value = form.get(field)?.params?.defautValue;
            this.resetValue(form, field, value);
          } else {
            this.resetValue(form, field, null);
          }
          form.get(field).markAsUntouched();
          form.get(field).markAsPristine();
          form.get(field).updateValueAndValidity();
        });
      }

      resetValue(sectionForm, fieldName, value) {
        if (sectionForm.get(fieldName)) {
          sectionForm.get(fieldName).setValue(value);
          sectionForm.get(fieldName).updateValueAndValidity();
        }
      }

      mapBKFormValues(params, eventId, response, form , bulkResData) {
        this.stateService.populateAllEmptySectionsInState(params.productcode);
        this.productMappingService.getApiModel(params.productCode, params.subProductCode,null,null,null,null,'CASH')
        .subscribe(apiMappingModel => {
          const responseObj = bulkResData.body;
          const setStateForProduct = {
            responseObject: responseObj,
            apiModel: apiMappingModel,
            isMaster: false,
            fieldsList: params.fieldsArray,
            sectionsList: []
          };
          let eventType = '';
          this.commonService.productState.next(setStateForProduct);
          form = this.stateService.getSectionData(params.sectionName);
          form = this.cashCommonDataService.loadEntity(form, FccGlobalConstant.BK_ENTITY, FccGlobalConstant.BK_BANK);
          form = this.cashCommonDataService.loadBankList(form, FccGlobalConstant.BK_BANK, FccGlobalConstant.BK_ENTITY, false);
          this.bulkMappingService.getSubProductCode(form, form.get(FccGlobalConstant.BK_ENTITY)?.value?.shortName,
          form.get(FccGlobalConstant.BK_PRODUCT_GRP)?.value?.shortName, FccGlobalConstant.BK_PRODUCT_TYPE);
          this.bulkMappingService.getDropdownValues(form, form.get(FccGlobalConstant.BK_ENTITY).value.shortName);
          this.patchDropdownValues(form);
          // Code to bind input values on selection of existing transaction
          Object.keys(form.controls).forEach((el) => {
            this.setFormValue(el, form);
          });
          this.taskService.notifyTaskAfterSaveTnx$.next(false);
          if (params.value == 'bkCopyFrom') {
            form.get('bkCreateFromOptions')[FccGlobalConstant.PARAMS]['rendered'] = false;
            form.get('referenceSelected')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('fetchedRefValue')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('removeLabel')[FccGlobalConstant.PARAMS]['rendered'] = true;
            form.get('fetchedRefValue').patchValue(response.responseData.REF_ID);
            form.get(FccGlobalConstant.PARENT_REF).patchValue(response.responseData.REF_ID);
          } else {
            form.get('templateSelection')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('fetchedTemplate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('removeLabelTemplate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            const element = document.createElement('div');
            element.innerHTML = responseObj['template_id'];
            eventId = element.textContent;
            form.get('fetchedTemplate').patchValue(eventId);
            this.patchFieldParameters(form.get('fetchedTemplate'), { readonly: true });
            form.get('bkCreateFromOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('bkCreateFromOptions').setValue('');
            eventType = FccGlobalConstant.TEMPLATE;
          }
          this.leftSectionService.reEvaluateProgressBar.next(true);
         
          form.updateValueAndValidity();
          this.notifyAfterValuesFetched.next(eventType);
          });
      }

      setTemplateRemarksCount(form){
        if(form.get(FccGlobalConstant.TEMPLATE_DESC) && 
        form.get(FccGlobalConstant.TEMPLATE_DESC).value) {
          form.get(FccGlobalConstant.TEMPLATE_DESC)[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
          form.get(FccGlobalConstant.TEMPLATE_DESC).value.length;
          form.updateValueAndValidity();
        }
      }
      getLookupPayloadData(productCode, category, params) {
        const obj = {};
        obj[FccConstants.PRODUCT_CODE] = productCode;
        obj[FccGlobalConstant.OPTION] = params.value;
        obj[FccGlobalConstant.SUB_PRODUCT_CODE] = params.subProductCode;
        obj[FccGlobalConstant.BUTTONS] = false;
        obj[FccGlobalConstant.CATEGORY] = category;
        obj[FccGlobalConstant.SAVED_LIST] = false;
        obj[FccGlobalConstant.HEADER_DISPLAY] = false;
        obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
        obj[FccGlobalConstant.DEFAULT_CRITERIA] = params.defaultFilterParams;
        return obj;
      }

      resetFieldsForCopyFromTemplate(section, thisRef) {
        thisRef.stateService.clearState();
        thisRef.formModelService.getFormModel(FccGlobalConstant.PRODUCT_FT).subscribe(modelJson => {
          thisRef.stateService.initializeProductModel(modelJson);
          thisRef.stateService.initializeState(FccGlobalConstant.PRODUCT_FT);
          thisRef.stateService.populateAllEmptySectionsInState();
          thisRef.form = this.stateService.getSectionData(section);
          thisRef.form.get('createFromOptions')[FccGlobalConstant.PARAMS]['rendered'] = true;
          thisRef.form.get('referenceSelected')[FccGlobalConstant.PARAMS]['rendered'] = false;
          thisRef.form.get('fetchedRefValue')[FccGlobalConstant.PARAMS]['rendered'] = false;
          thisRef.form.get('removeLabel')[FccGlobalConstant.PARAMS]['rendered'] = false;
          thisRef.form.get('fetchedRefValue').setValue('');
          thisRef.form.get('customerReference').setValue('');
          thisRef.form.get('createFromOptions').setValue('');
        });
      }

      checkCopyFromTemplateRefValue(form){
        if(this.commonService.isNonEmptyValue(form) && 
        ((form.get(FccGlobalConstant.FETCH_REF_VALUE) && form.get(FccGlobalConstant.FETCH_REF_VALUE).value)
        || (form.get(FccGlobalConstant.TEMPLATE_NAME) && form.get(FccGlobalConstant.TEMPLATE_NAME).value) )){
            return true;
          }else{
            return false;
          }
      }

      setFormValue(el, form) {
        if(el && form.get(el) && form.get(el).value) {
          form.get(el).setValue(form.get(el).value);
        }
      }

      /**
   * This function is responsible to check if ftEmailAddressChips option in notify bene section
   * has reched max count
   */
  checkNotifyBeneSection(form,notifyBeneMaxEmailCount) {
    form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS]['label'] = `${this.translateService.instant('ftEmailAddressText',
      { maxEmailCount: notifyBeneMaxEmailCount })}`;
    const opts = form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS]['options'];
    if (opts?.length === notifyBeneMaxEmailCount) {
      form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
      form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
    }
  }

  /**
   * this fucntion is responsible to make changes in form if selected bene is PAB yes.
   * to show short description below FT_BENE_NAME
   * to make FT_BENE_NAME read only
   * to make FT_BENE_ACC and FT_BENE_CUR_CODE disabled
   */
  checkIfBenePAB(form) {
    if(form.get('applicantActPAB').value === 'Y') {
      if(form.get('ftBeneActPab').value === 'Y') {
        form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
      }
      form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
      form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
      form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = true;
      form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = true;
      form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = true;
      form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = true; 
    } else {
      form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = false;
      form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
      form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = false;
      form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = false;  
    }
  }
}
