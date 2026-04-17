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
export class BulkUploadMappingService {

  bulkDropdownMap = [];
  constructor(protected commonService: CommonService, protected stateService: ProductStateService,
    protected translateService: TranslateService) { }

  getDropdownValues(form, entityVal,uploadFormat) {
    if (this.commonService.isNonEmptyValue(this.bulkDropdownMap) && this.bulkDropdownMap.length === 0) {
      this.commonService.getBulkUploadMappingDetails(null,uploadFormat).subscribe(response => {
        if (response && this.commonService.isNonEmptyValue(this.bulkDropdownMap) && this.bulkDropdownMap.length === 0) {
          if (response.body instanceof Array) {
            this.bulkDropdownMap = response.body[0].bktype;
          } else {
            this.bulkDropdownMap = response.body.bktype;
          }
          this.getProductGroupValues(this.bulkDropdownMap, form, entityVal);
        }
      });
    } else {
      this.getProductGroupValues(this.bulkDropdownMap, form, entityVal);
    }
  }

  getProductGroupValues(response, form, entityVal, elementId = '') {
    if (response) {
      const productGroupList = [];
      if ((form.get(FccGlobalConstant.BU_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] && entityVal !== '*') ||
        !(form.get(FccGlobalConstant.BU_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] && entityVal === '*')) {
        if (this.commonService.bulkUploadFileFormat == 'Standard' || 
              (this.commonService.bulkUploadFileFormat == FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT &&
                form.get('buUploadFormatOptions').value == 'Single')) {
          response.forEach(element => {
            if (element.entity == entityVal || element.entity === undefined) {
              let productGroup: { label: string, value: any } = {
                label: element.description,
                value: {
                  label: element.description,
                  code: element.code
                }
              };
              if (this.commonService.isnonEMptyString(element.code)) {
                productGroup = {
                  label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + element.code)}`,
                  value: {
                    label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + element.code)}`,
                    code: element.code
                  }
                };
                productGroupList.push(productGroup);
              }
            }
          });
        } else if (this.commonService.bulkUploadFileFormat == FccGlobalConstant.BU_FLEXI_BULK_UPLOAD_FRMT ||
          (this.commonService.bulkUploadFileFormat == FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT &&
            form.get('buUploadFormatOptions').value == 'Multi')) {
          response.forEach(element => {
            if (element.code == 'PAYRL') {
              element.payroll_type.forEach(id => {
                if (id.entity == entityVal) {
                    if (typeof id.bk_sub_product_code === 'object' && this.commonService.isNonEmptyValue(id.bk_sub_product_code.length)
                      && id.bk_sub_product_code.length > 0) {
                      const temp = id.bk_sub_product_code.filter(ele => ele.product_type === '*');
                      if(this.commonService.isNonEmptyValue(temp.length) && temp.length > 0){
                        const productType: { label: string, value: any } = {
                          label: temp[0].file_type_description,
                          value: {
                            label: temp[0].file_type_description,
                            code: temp[0].product_group,
                            description: temp[0].file_type_description,
                            productAttributes: temp[0],
                            uploadFileType: temp[0].file_type_description
                          }
                        };
                        productGroupList.push(productType);
                      }
                    }else if (typeof id.bk_sub_product_code === 'object' && 
                    this.commonService.isEmptyValue(id.bk_sub_product_code.length)) {
                      const productType: { label: string, value: any } = {
                        label: id.bk_sub_product_code.file_type_description,
                        value: {
                          label: id.bk_sub_product_code.file_type_description,
                          code: id.bk_sub_product_code.product_group,
                          description: id.bk_sub_product_code.file_type_description,
                          productAttributes: id.bk_sub_product_code,
                          uploadFileType: id.file_type_description
                        }
                      };
                      productGroupList.push(productType);
                    }
                  } 
              });
            } else if (element.entity == entityVal || element.entity === undefined) {
              let productGroup: { label: string, value: any } = {
                label: element.description,
                value: {
                  label: element.description,
                  code: element.code
                }
              };
              if (this.commonService.isnonEMptyString(element.code)) {
                productGroup = {
                  label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + element.code)}`,
                  value: {
                    label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + element.code)}`,
                    code: element.code,
                    productAttributes: element.bk_sub_product_code,
                    uploadFileType: element.file_type_description
                  }
                };
                productGroupList.push(productGroup);
              }
            }
          });
        }



        form.get('buProductGroup')[FccGlobalConstant.OPTIONS] = productGroupList;
        form.get('buProductGroup')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = productGroupList;
        if (elementId) {
          productGroupList.forEach((item) => {
            if (item.value.code === form.get(elementId).value.value) {
              form.get(elementId).setValue(item.value);
              form.get(elementId).updateValueAndValidity();
              this.getSubProductCode(form, entityVal, item.value, 'buProductType');
            }
          });
        }
        form.updateValueAndValidity();
      }
    }
  }

  getDropdownValuesOnBankSelect(form, entityVal, bankVal,uploadFormat) {
    const uploadFormats = uploadFormat.toUpperCase();
    this.commonService.getBulkUploadMappingDetails(bankVal,uploadFormats).subscribe(response => {
      if (response.body.bktype) {
        this.bulkDropdownMap = response.body.bktype;
        this.getProductGroupValues(this.bulkDropdownMap, form, entityVal);
      } else {
        this.commonService.bulkBankError.next(true);
      }
    });
  }


  getSubProductCode(form, entityVal, productGroupVal, elementId = '') {
    form.get('buProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    if (!elementId) {
      form.get('buProductType').setValue(null);
    }
    const subProductCodeList = [];
    this.bulkDropdownMap.forEach(element => {
      if (element.entity == entityVal && element.code === productGroupVal.code) {
        if (typeof element.bk_sub_product_code === 'object' && 
        this.commonService.isEmptyValue(element.bk_sub_product_code.length)) {
          if(element.bk_sub_product_code.product_type != '*'){
          const productType: { label: string, value: any } = {
            label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + 
            element.bk_sub_product_code.product_type + "_BK")}`,
            value: {
              label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' +
                element.bk_sub_product_code.product_type + "_BK")}`,
              code: element.bk_sub_product_code.product_group,
              description: element.bk_sub_product_code.file_type_description
            }
          };
          subProductCodeList.push(productType);
          }
        } else if (element.bk_sub_product_code.length > 1) {
          element.bk_sub_product_code.forEach(element => {
            if(element.product_type != '*'){
            const productType: { label: string, value: any } = {
              label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' 
              + element.product_type + "_BK")}`,
              value: {
                label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' 
                + element.product_type + "_BK")}`,
                code: element.product_type,
                description: element.file_type_description,
                productAttributes: element,
                uploadFileType: element.file_type_description
              }
            };
            subProductCodeList.push(productType);
            }
          });
        }
      }
    });
    form.get('buProductType')[FccGlobalConstant.OPTIONS] = subProductCodeList;
    form.get('buProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
    if (elementId) {
      subProductCodeList.forEach((item) => {
        if (item.value.code === form.get(elementId).value.value) {
          form.get(elementId).setValue(item.value);
          form.get(elementId).updateValueAndValidity();
        }
      });
    }
    form.updateValueAndValidity();
  }

  getPayrollType(form, entityVal, productGroup) {
    const payrollTypeList = [];
    this.bulkDropdownMap.forEach(element => {
      if (element.code === productGroup.code) {
        element.payroll_type.forEach(id => {
          if (id.entity == entityVal) {
            const productGroup: { label: string, value: any } = {
              label: id.description,
              value: {
                label: id.description,
                code: id.code
              }
            };
            payrollTypeList.push(productGroup);
          }
        });
      }
    });
    form.get('buPayrollType')[FccGlobalConstant.OPTIONS] = payrollTypeList;
    form.get('buPayrollType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = payrollTypeList;
    form.updateValueAndValidity();
  }

  getPayrollSubProductCode(form, entityVal, productGroup, payrollType) {
    form.get('buProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    form.get('buProductType').setValue(null);
    const subProductCodeList = [];
    this.bulkDropdownMap.forEach(id => {
      if (id.code === productGroup.code) {
        id.payroll_type.forEach(element => {
          if (element.entity == entityVal && element.code === payrollType.code) {
            if (typeof element.bk_sub_product_code === 'object' && this.commonService.isEmptyValue(element.bk_sub_product_code.length)) {
              if(element?.bk_sub_product_code?.product_type != '*'){
                const productType: { label: string, value: any } = {
                  label: element.bk_sub_product_code.description,
                  value: {
                    label: element.bk_sub_product_code.description,
                    code: element.bk_sub_product_code.code,
                    subProductCode: element.bk_sub_product_code.sub_product_code,
                    description: element.bk_sub_product_code.sub_product_code_description
                  }
                };
                subProductCodeList.push(productType);
              }
            } else if (element.bk_sub_product_code.length > 1) {
              element.bk_sub_product_code.forEach(element => {
                if(element.product_type != '*'){
                const productType: { label: string, value: any } = {
                  label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_'
                   + element.product_type + "_BK")}`,
                  value: {
                    label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_'
                     + element.product_type + "_BK")}`,
                    code: element.product_type,
                    description: element.file_type_description,
                    productAttributes: element,
                    uploadFileType: element.file_type_description
                  }
                };
                subProductCodeList.push(productType);
              }
              });
            }
          }
        });
      }
    });
    form.get('buProductType')[FccGlobalConstant.OPTIONS] = subProductCodeList;
    form.get('buProductType')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
    form.updateValueAndValidity();
  }
}
