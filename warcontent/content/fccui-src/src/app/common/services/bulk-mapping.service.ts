import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { CommonService } from './common.service';
import { ProductStateService } from '../../corporate/trade/lc/common/services/product-state.service';
import { FccConstants } from '../core/fcc-constants';
import { BulkGeneralDetails } from '../model/params-model';

@Injectable({
  providedIn: 'root'
})
export class BulkMappingService {

  bulkDropdownMap = [];
  constructor(protected commonService: CommonService, protected stateService: ProductStateService,
    protected translateService: TranslateService) { }

  getDropdownValues(form, entityVal, category?){
    this.commonService.setEntityVal(entityVal);
    if(this.commonService.isNonEmptyValue(this.bulkDropdownMap) && this.bulkDropdownMap.length === 0){
      this.commonService.getBulkMappingDetails(null,category).subscribe(response => {
        if(response && this.commonService.isNonEmptyValue(this.bulkDropdownMap) && this.bulkDropdownMap.length === 0){
          if (response.body instanceof Array) {
            this.bulkDropdownMap = response.body[0].bktype;
          } else {
            this.bulkDropdownMap = response.body.bktype;
          }
          this.getProductGroupValues(this.bulkDropdownMap, form, this.commonService.getEntityVal());
        }
      });
    } else {
      this.getProductGroupValues(this.bulkDropdownMap, form, entityVal);
    }
  }

  getProductGroupValues(response, form, entityVal, elementId?){
    if(response) {
      const productGroupList = [];
      if((form.get(FccGlobalConstant.BK_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] && entityVal !== '*') ||
          !(form.get(FccGlobalConstant.BK_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] && entityVal === '*')){
        response.forEach(element => {
          if(element.entity === entityVal || element.entity === undefined){
            let productGroup: { label: string, value: any } = {
              label: element.description,
                value : {
                  label: element.description,
                  code: element.code
                }
            };
            if(this.commonService.isnonEMptyString(element.code)){
              productGroup = {
                label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+element.code)}`,
                  value : {
                    label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+element.code)}`,
                    code: element.code
                  }
              };
            productGroupList.push(productGroup);
          }
        }
        });
        
        form.get('bkProductGroup')[FccGlobalConstant.OPTIONS] = productGroupList;
        form.get('bkProductGroup')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = productGroupList;
        if(elementId) {
          productGroupList.forEach((item) => {
            if(item.value.code === form.get(elementId).value.value) {
              form.get(elementId).setValue(item.value);
              form.get(elementId).updateValueAndValidity();
              if(item.value.code === FccGlobalConstant.BULK_PAYRL){
                form.get('bkPayrollType')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
                this.getPayrollType(form, entityVal, form.get('bkProductGroup').value);
              }
              else {
                this.getSubProductCode(form, entityVal, item.value, 'bkProductType');
              }
            }
          });
        }
        form.updateValueAndValidity();
      }
    }
  }

  getDropdownValuesOnBankSelect(form, entityVal, bankVal,category?){
    this.commonService.getBulkMappingDetails(bankVal,category).subscribe(response => {
      if(response.body.bktype){
        this.bulkDropdownMap = response.body.bktype;
        this.getProductGroupValues(this.bulkDropdownMap, form, entityVal);
      } else {
        this.commonService.bulkBankError.next(true);
      }
    });
  }


  getSubProductCode(form, entityVal, productGroupVal, elementId=''){
    form.get('bkProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    if(!elementId) {
      form.get('bkProductType').setValue(null);
    }
    const subProductCodeList = [];
    const prodGroup = productGroupVal.code || productGroupVal;
    this.bulkDropdownMap.forEach(element => {
      if(element.entity === entityVal && element.code === prodGroup){
        if(typeof element.ft_sub_product_code === 'object' && this.commonService.isEmptyValue(element.ft_sub_product_code.length)){
          const productType: { label: string, value: any } = {
            label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+element.ft_sub_product_code.code)}`,
              value : {
                label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+
                element.ft_sub_product_code.code)}`,
                code: element.ft_sub_product_code.code,
                subProductCode: element.ft_sub_product_code.sub_product_code,
                description: element.ft_sub_product_code.sub_product_code_description
              }
          };
          subProductCodeList.push(productType);
        } else if (element.ft_sub_product_code.length > 1){
          element.ft_sub_product_code.forEach(element => {
            const productType: { label: string, value: any } = {
              label:  `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+element.code)}`, 
                value : {
                  label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'+element.code)}`, 
                  code: element.code,
                  subProductCode: element.sub_product_code,
                  description: element.sub_product_code_description
                }
            };
            subProductCodeList.push(productType);
          });
        }
      } else if(element.code === prodGroup) {
        this.getPayrollSubProductCode(form, entityVal, { code: prodGroup },
          form.get(FccGlobalConstant.BULK_PAYROLL_TYPE).value, form.get(FccGlobalConstant.BK_PRODUCT_TYPE).value);
      }
    });
    if(form.get('bkProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length == 0) {
      form.get('bkProductType')[FccGlobalConstant.OPTIONS] = subProductCodeList;
      form.get('bkProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
    }
    const upload = this.commonService.isnonEMptyString(form.get('parentRef').value);
    if(elementId) {
      subProductCodeList.forEach((item) => {
        if(item.value.code === form.get(elementId).value.value) {
          form.get(elementId).setValue(item.value);
          form.get('bulkType')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('bulkType').setValue(upload ? item.value.description.replace('Manual', 'Upload') : item.value.description);
          form.get(elementId).updateValueAndValidity();
        }
      });
    }
    form.updateValueAndValidity();
  }

  getPayrollType(form, entityVal, productGroup){
    const payrollTypeList = [];
    this.bulkDropdownMap.forEach(element => {
      if(element.code === productGroup.code){
        element.payroll_type.forEach(id => {
          if(id.entity === entityVal){
            const productGroup: { label: string, value: any } = {
              label: id.description,
                value : {
                  label: id.description,
                  code: id.code
                }
            };
            payrollTypeList.push(productGroup);
          }
        });
      }
    });
    form.get('bkPayrollType')[FccGlobalConstant.OPTIONS] = payrollTypeList;
    form.get('bkPayrollType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = payrollTypeList;
       payrollTypeList.forEach((item) => {
        if((item.value.code) === form.get('bkPayrollType').value.value || 
        this.translateService.instant(item.value.code) === form.get('bkPayrollType').value.value){
          form.get('bkPayrollType').setValue(item.value);
          form.get('bkPayrollType').updateValueAndValidity();
          this.getPayrollSubProductCode(form, entityVal, form.get('bkProductGroup').value,
           form.get('bkPayrollType').value, form.get('bkProductType').value);
        }
      });
    form.updateValueAndValidity();
  }

  getPayrollSubProductCode(form, entityVal, productGroup, payrollType, elementId?){
    form.get('bkProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    if (productGroup.code !== FccGlobalConstant.BULK_PAYRL) {
      return;
    }
    if(!elementId){
      form.get('bkProductType').setValue(null);
    }
    const subProductCodeList = [];
    this.bulkDropdownMap.forEach(id => {
      if(id.code === productGroup.code){
        id.payroll_type.forEach(element => {
          if(element.entity === entityVal && (element.code === payrollType.code || element.code === payrollType.value)){
            if(typeof element.ft_sub_product_code === 'object' && this.commonService.isEmptyValue(element.ft_sub_product_code.length)){
              const productType: { label: string, value: any } = {
                label: element.ft_sub_product_code.description,
                  value : {
                    label: element.ft_sub_product_code.description,
                    code: element.ft_sub_product_code.code,
                    subProductCode: element.ft_sub_product_code.sub_product_code,
                    description: element.ft_sub_product_code.sub_product_code_description
                  }
              };
              subProductCodeList.push(productType);
            } else if (element.ft_sub_product_code.length > 1){
              element.ft_sub_product_code.forEach(element => {
                const productType: { label: string, value: any } = {
                  label: element.description,
                    value : {
                      label: element.description,
                      code: element.code,
                      subProductCode: element.sub_product_code,
                      description: element.sub_product_code_description
                    }
                };
                subProductCodeList.push(productType);
              });
            }
          }
        });
      }
    });
    form.get('bkProductType')[FccGlobalConstant.OPTIONS] = subProductCodeList;
    form.get('bkProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
    const upload = this.commonService.isnonEMptyString(form.get('parentRef').value);
     if(elementId){
      subProductCodeList.forEach((item) => {
        if(item.value.code === form.get("bkProductType").value.value) {
          form.get('bkProductType').setValue(item.value);
          form.get('bulkType')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('bulkType').setValue(upload ? item.value.description.replace('Manual', 'Upload') : item.value.description);
          form.get('bkProductType').updateValueAndValidity();
        }
      });
    }
    form.updateValueAndValidity();
  }

  loadProductGroup(form, entityVal, elementId,category?) {
    if(this.bulkDropdownMap && this.bulkDropdownMap.length === 0){
      this.commonService.getBulkMappingDetails(null,category).subscribe(response => {
        if(response.body instanceof Array){
          this.bulkDropdownMap = response.body[0].bktype;
        }else {
          this.bulkDropdownMap = response.body.bktype;
        }
        this.getProductGroupValues(this.bulkDropdownMap, form, entityVal, elementId);
      });
    } else {
      this.getProductGroupValues(this.bulkDropdownMap, form, entityVal, elementId);
    }
  }

  getBulkFormDetails() {
    const bkEntity = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
    FccGlobalConstant.BK_ENTITY, false);
    const bkBank = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
    FccGlobalConstant.BK_BANK, false);
    const transferFrom = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_TRANSFER_FROM, false);
    const transferFromCur = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_CUR_CODE, false);
    const transferFromActCur = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_TRANSFER_FROM_ACT_CURRENCY, false);
    const transferFromActNum = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_TRANSFER_FROM_ACT_NUMBER, false);
    const bkTransferDate = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_TRANSFER_DATE, false);
    const bkGeneralDetailsInfo: BulkGeneralDetails = {
      entity: bkEntity,
      bank: bkBank,
      bkTransferFrom: transferFrom,
      bk_cur_code: transferFromCur,
      bkTransferFromActCurrency: transferFromActCur,
      bkTransferFromActNumber: transferFromActNum,
      bkTransferDate: bkTransferDate
    };
    return bkGeneralDetailsInfo;
  }
}
