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
import { CodeData } from '../../../common/model/codeData';
import { ProductStateService } from '../../trade/lc/common/services/product-state.service';
import { ProductMappingService } from '../../../common/services/productMapping.service';
import { PreviewService } from '../../trade/lc/initiation/services/preview.service';
import { ProductService } from '../../../base/services/product.service';
import { TabPanelService } from '../../../common/services/tab-panel.service';
import { EnumMapping } from '../../../base/model/enum-mapping';
import { EventEmitterService } from '../../../common/services/event-emitter-service';
import { Observable } from 'rxjs';
import { CurrencyRequest } from '../../../common/model/currency-request';
import { map } from 'rxjs/operators';
import { Validators } from '@angular/forms';
import { ResolverService } from '../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../common/services/search-layout.service';
import { FtMT103ProductService } from '../../../corporate/cash/fund transfer/ft/services/ft-mt103-product.service';
import { StructuredAddressService } from '../../../corporate/common/services/structured-address.service';


@Injectable({
  providedIn: 'root'
})
export class AdminCommonService {

    bulkDropdownMap = [];
    dynamicFieldFlag: boolean;
    dynamicFieldIndex: string;
    productCode;
    subProductCode;
    accountId;
    otherId;
    category;
    swiftCodeRegexError = false;
    tnx_stat_code = 'tnx_stat_code';
    companyEntityList = [];
    constructor(protected translateService: TranslateService, protected http: HttpClient, protected commonService: CommonService,
        protected multiBankService: MultiBankService, protected fccGlobalConstantService: FccGlobalConstantService,
        protected accountLookupService: AccountLookupService, protected bulkMappingService: BulkMappingService,
        protected dropdownAPIService: DropDownAPIService, protected taskService: FccTaskService,protected stateService: ProductStateService,
        protected productMappingService: ProductMappingService,protected previewService: PreviewService,
        protected productService: ProductService,protected tabservice: TabPanelService,
        protected eventEmitterService: EventEmitterService,
        protected resolverService: ResolverService, protected searchLayoutService: SearchLayoutService,
        protected ftMT103ProductService: FtMT103ProductService,
        protected structuredAddressService: StructuredAddressService) { }


    public fetchAdminDetailsData(id: string, productCode?: string, isTemplate = false, 
        subProductCode?: string, isRefId = false, auditRequired = 'Y',category?: string,accountId?: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
        let reqUrl: string;
        const url = this.fccGlobalConstantService.getAdminDetails;
        const typeOfId = isTemplate ? 'templateId' : 'eventId';
        const isModify = this.commonService.getQueryParametersFromKey('isModify');
        const fetchMaster = this.commonService.getQueryParametersFromKey('fetchMaster');
        if (productCode && subProductCode && !isRefId) {
            reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
        } else if (productCode && !isRefId) {
            reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}`; }
            else if (id === null){
            return;
        } else if (productCode && subProductCode && isRefId) {
            reqUrl = `${url}?refId=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
        } else {
            reqUrl = `${url}?refId=${id}&productCode=${productCode}`;
        }
        if (accountId) {
            reqUrl = `${reqUrl}&accountId=${accountId}&isModify=${isModify}&fetchMaster=${fetchMaster}`;
        }
        reqUrl = `${reqUrl}&auditRequired=${auditRequired}&category=${category}`;
        return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }

    /**
     * Sets the uploaded file error details for the response object.
     * 
     * This method configures the columns for displaying error details and processes
     * the error records from the response object to prepare them for display.
     * 
     * @param {Object} responseObj - The response object containing error details.
     **/  
    public setErrorDetails(responseObj) {
        this.commonService.setColumns(
        [{ field: 'lineno', align: 'left', width: '15%' },
        { field: 'colno', align: 'left', width: '15%' },
        { field: 'benid', align: 'left', width: '20%' },
        { field: 'error_msg', align: 'left', width: '30%' },
        { field: 'value', align: 'left', width: '20%' }]);

        const data = [];
        const errorRecords = responseObj?.error_details?.static_error;
        if (errorRecords?.length > 1) {
        errorRecords.forEach((rec) => {
            let errMsgTranslatedVal;
            if(rec.error_msg === "BUE_ERROR_01") {
                const messageArgsArr = rec.message_args.split(",");
                errMsgTranslatedVal = this.translateService.instant(rec.error_msg, { length: messageArgsArr[3],field: messageArgsArr[1]
                 });
            } else if(rec.error_msg === "BUE_ERROR_02") {
                const messageArgsArr = rec.message_args.split(",");
                errMsgTranslatedVal = this.translateService.instant(rec.error_msg, { field: messageArgsArr[1] });
            } else {
                errMsgTranslatedVal = this.translateService.instant(rec.error_msg);
            }
            data.push({
            lineno: rec.lineno, colno: rec.colno, benid: rec.benid, error_msg: errMsgTranslatedVal,
            value: rec.value
            });
        });
        } else {
            let errMsgTranslatedVal;
            if(errorRecords.error_msg === "BUE_ERROR_01") {
                const messageArgsArr = errorRecords.message_args.split(",");
                errMsgTranslatedVal = this.translateService.instant(errorRecords.error_msg, { val: errorRecords.value,
                    length: messageArgsArr[3],field: messageArgsArr[1]
                 });
            } else if(errorRecords.error_msg === "BUE_ERROR_02") {
                const messageArgsArr = errorRecords.message_args.split(",");
                errMsgTranslatedVal = this.translateService.instant(errorRecords.error_msg,
                     { val: errorRecords.value,field: messageArgsArr[1] });
            } else {
                errMsgTranslatedVal = this.translateService.instant(errorRecords.error_msg);
            }
        errorRecords.error_msg = errMsgTranslatedVal;
        data.push(errorRecords);
        }
        this.commonService.setData(data);
    }

    approve(reauthData) {
        let headers = new HttpHeaders().set('content-type', 'application/json').set('REQUEST-FROM', 'INTERNAL');
        if (reauthData?.etag)
        {
         headers = headers.set('If-Match', reauthData.etag);
        }
        const completePath = this.fccGlobalConstantService.baseUrl +
        'transaction/' + reauthData.tnxNumber + '/admin-approve' + `?productCode=${reauthData.productCode}`;
        const requestPayload = reauthData?.requestPayload || {};
        return this.http.post<any>(completePath, requestPayload, { headers });
    }

    reject(reauthData) {
        let headers = new HttpHeaders().set('content-type', 'application/json').set('REQUEST-FROM', 'INTERNAL');
        if (reauthData?.etag)
        {
         headers = headers.set('If-Match', reauthData.etag);
        }
        const completePath = this.fccGlobalConstantService.baseUrl +
        'transaction/' + reauthData.tnxNumber + '/admin-revert' + `?productCode=${reauthData.productCode}`;
        const requestPayload = reauthData?.requestPayload || {};
        return this.http.post<any>(completePath, requestPayload, { headers });
    }

    return(reauthData) {
        let headers = new HttpHeaders().set('content-type', 'application/json').set('REQUEST-FROM', 'INTERNAL');
        if (reauthData?.etag)
        {
         headers = headers.set('If-Match', reauthData.etag);
        }
        const completePath = this.fccGlobalConstantService.baseUrl + 'transaction/' + reauthData.tnxNumber +
        '/admin-reject' + `?productCode=${reauthData.productCode}`;
        const requestPayload = reauthData?.requestPayload || {};
        return this .http.post<any>(completePath, requestPayload, { headers });
    }


    loadEntity(elementId, form) {
        const companyId = this.getCompanyID();
        form?.get('companyID').setValue(companyId);
        let elementValue = form.get(elementId).value;
        if (this.commonService.isEmptyValue(elementValue)) {
            elementValue = FccGlobalConstant.EMPTY_STRING;
        }
        if (!elementValue.length) {
            let entityDataArray = [];
            if (form.get(elementId)['options'].length === 0) {
                this.multiBankService.getCorporateEntityDetails(companyId).subscribe(res=>{
                    res.items.forEach(value => {
                        const entity: { label: string; value: any } = {
                            label: this.commonService.decodeHtml(value?.shortName),
                            value: {
                                label: this.commonService.decodeHtml(value?.shortName),
                                name: this.commonService.decodeHtml(value?.name),
                                shortName: this.commonService.decodeHtml(value?.shortName),
                            }
                        };
                        entityDataArray.push(entity);
                    });
                    if(entityDataArray.length > 1){
                        entityDataArray = this.addDefaultValueToField(entityDataArray);
                    }
                    if (entityDataArray.length === 1 && 
                        form.get(elementId)?.value?.value === FccGlobalConstant.ENTITY_DEFAULT) {
                        entityDataArray = [];
                        this.addDefaultValueToField(entityDataArray);
                    }
                    entityDataArray = this.sortArray(entityDataArray);
                    this.setEntityDropDown(form, entityDataArray, elementId);
                    this.renderEntityField(entityDataArray, form, elementId);
                    this.loadBankList(FccGlobalConstant.BU_BANK, form, entityDataArray);
                });
            }

        }
    }

    getCompanyID(){
        let companyId = null;
        if(this.commonService && this.commonService.loggedInUserData &&
             this.commonService?.loggedInUserData['body']){
                companyId = this.commonService?.loggedInUserData['body']['companyId'];
        } else if (this.commonService && this.commonService.loggedInUserData &&
            this.commonService?.loggedInUserData['companyId']){
                companyId = this.commonService?.loggedInUserData['companyId'];
            }
        return companyId;
    }

    addDefaultValueToField(dataArray){
        const obj = {
            label: FccGlobalConstant.ENTITY_DEFAULT,
            value: {
                label: FccGlobalConstant.ENTITY_DEFAULT,
                name: FccGlobalConstant.ENTITY_DEFAULT,
                shortName: FccGlobalConstant.ENTITY_DEFAULT,
            }
        };
        dataArray.push(obj);
        return dataArray;
    }

    addDefaultValueToAdvanceFilter(dataArray){
        const obj = {
            label: FccGlobalConstant.ENTITY_DEFAULT,
            value: FccGlobalConstant.ENTITY_DEFAULT,
        };
        dataArray.push(obj);
        return dataArray;
    }

    setEntityDropDown(form, entityDataArray, elementId) {
        this.patchFieldParameters(form.get(elementId), { options: entityDataArray });
        const valObj = this.dropdownAPIService.getDropDownFilterValueObj(entityDataArray, elementId, form);
        if (valObj && valObj['value']) {
            form.get(elementId).patchValue(valObj['value']);
            this.multiBankService.setCurrentEntity(valObj['value'].name);
        }
        form.updateValueAndValidity();
    }

    sortArray(dataArray) {
        dataArray.sort((a, b) => {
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
        return dataArray;
    }

    renderEntityField(entityDataArray, form, elementId) {
        if (entityDataArray.length === 0) {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
            const value = {
                label: FccGlobalConstant.ENTITY_DEFAULT,
                name: FccGlobalConstant.ENTITY_DEFAULT,
                shortName: FccGlobalConstant.ENTITY_DEFAULT
            };
            if (elementId === FccGlobalConstant.ENTITY_TEXT) {
                form.get(elementId).setValue(value);
            }
            form.get(elementId).setErrors(null);
            form.get(elementId).clearValidators();
            this.commonService.entitySelection.next(true);
        } else if (entityDataArray.length === 1) {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get(elementId).setValue(entityDataArray[0].value);
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
            if (elementId === FccGlobalConstant.UT_ENTITY) {
                this.getDropdownValues(form, entityDataArray[0].value.shortName);
            }
            if (form.get(FccGlobalConstant.UT_ENTITY_NAME)) {
                form.get(FccGlobalConstant.UT_ENTITY_NAME).setValue(entityDataArray[0]?.value?.name);
            }
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
            this.commonService.entitySelection.next(true);
        } else {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        }
        form.updateValueAndValidity();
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

    loadBankList(elementId, form, entityDataArray) {
        if (form.get(elementId)) {
            let elementValue = form.get(elementId).value;
            if (elementValue === null) {
                elementValue = FccGlobalConstant.EMPTY_STRING;
            }
            if (!elementValue.length) {
                let bankList = [];
                this.multiBankService.getCorpBanksList(localStorage.getItem('companyName'))
                    .subscribe(result => {
                        result.forEach(value => {
                            const bank: { label: string; value: any } = {
                                label: this.commonService.decodeHtml(value?.label),
                                value: {
                                    label: this.commonService.decodeHtml(value?.label),
                                    value: this.commonService.decodeHtml(value?.value),
                                }
                            };
                            bankList.push(bank);
                        });
                        bankList = this.sortArray(bankList);
                        this.setBankDropDown(form, elementId);
                        this.renderBankField(bankList, form, elementId);
                        this.patchFieldParameters(form.get(elementId), { options: bankList });
                    });
            }
            form.updateValueAndValidity();
            this.getProductName(form, FccGlobalConstant.UT_PRODUCT_NAME);
        }
    }

    setBankDropDown(form, elementId) {
        if (form.get(elementId) && form.get(elementId)[FccGlobalConstant.PARAMS]
            && form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
            && (form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
            && form.get(elementId).value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[elementId]['options'], elementId, form);
            if (valObj) {
                form.get(elementId).patchValue(valObj[`value`]);
            }
        }
    }

    renderBankField(bankList, form, elementId) {
        if (bankList.length === 0) {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
            form.get(elementId).setErrors(null);
            form.get(elementId).clearValidators();
            this.commonService.entitySelection.next(true);
        } else if (bankList.length === 1) {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get(elementId).setValue(bankList[0].value);
        } else {
            form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        }
        form.updateValueAndValidity();
    }

    getEntityValues(entityDataArray) {
        const entityValues = [];
        if (entityDataArray && entityDataArray.length > 0) {
            entityDataArray.forEach(x => {
                entityValues.push(x.label);
            });
        }
        return entityValues;
    }

    getProductName(form, elementId) {
        const productNameArray = [];
        const codeData = new CodeData();
        codeData.codeId = FccGlobalConstant.PRODUCT_NAME_CODE_ID;
        codeData.productCode = FccGlobalConstant.PRODUCT_UT;
        codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
        codeData.language = localStorage.getItem(FccGlobalConstant.LANGUAGE) !== null ? 
        localStorage.getItem(FccGlobalConstant.LANGUAGE) : '';
        this.commonService.getCodeDataDetails(codeData).subscribe(response => {
            response.body.items.forEach(responseValue => {
                const eventData: { label: string; value: any } = {
                    label: this.commonService.decodeHtml(responseValue?.longDesc),
                    value: {
                        label: this.commonService.decodeHtml(responseValue?.longDesc),
                        value: this.commonService.decodeHtml(responseValue?.value),
                    }
                };
                productNameArray.push(eventData);
            });
            if (form.get(elementId) && form.get(elementId)[FccGlobalConstant.PARAMS]
                && form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
                && (form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
                && form.get(elementId).value !== FccGlobalConstant.EMPTY_STRING) {
                const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[elementId]['options'], elementId, form);
                if (valObj) {
                    form.get(elementId).patchValue(valObj[`value`]);
                }
            }
            this.patchFieldParameters(form.get(elementId), { options: productNameArray });
        });
        this.getAvailableDateFormats(form, FccGlobalConstant.UT_DATE_FORMAT);
        form.updateValueAndValidity();
    }

    getAvailableDateFormats(form, elementId) {
        const dateFormatsList = [];
        const codeData = new CodeData();
        codeData.codeId = FccGlobalConstant.DATE_FORMAT_CODE_ID;
        codeData.productCode = FccGlobalConstant.PRODUCT_UT;
        codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
        codeData.language = localStorage.getItem(FccGlobalConstant.LANGUAGE) !== null
         ? localStorage.getItem(FccGlobalConstant.LANGUAGE) : '';
        this.commonService.getCodeDataDetails(codeData).subscribe(response => {
            response.body.items.forEach(responseValue => {
                const eventData: { label: string; value: any } = {
                    label: this.commonService.decodeHtml(responseValue?.longDesc),
                    value: {
                        label: this.commonService.decodeHtml(responseValue?.longDesc),
                        value: this.commonService.decodeHtml(responseValue?.value),
                    }
                };
                dateFormatsList.push(eventData);
            });
            if (form.get(elementId) && form.get(elementId)[FccGlobalConstant.PARAMS]
                && form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
                && (form.get(elementId)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
                && form.get(elementId).value !== FccGlobalConstant.EMPTY_STRING) {
                const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[elementId]['options'], elementId, form);
                if (valObj) {
                    form.get(elementId).patchValue(valObj[`value`]);
                }
            }
            this.patchFieldParameters(form.get(elementId), { options: dateFormatsList });
        });
        form.updateValueAndValidity();
    }

    getDropdownValues(form, entityVal) {
        this.commonService.setEntityVal(entityVal);
        if (this.commonService.isNonEmptyValue(this.bulkDropdownMap) && this.bulkDropdownMap.length === 0) {
            this.commonService.getBulkAdminMappingDetails(FccGlobalConstant.MODULE_CASH).subscribe(response => {
                if (response && this.commonService.isNonEmptyValue(this.bulkDropdownMap) && 
                this.bulkDropdownMap.length === 0) {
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

    getProductGroupValues(response, form, entityVal, elementId = '') {
        if (response) {
            const productGroupList = [];
            if ((form.get(FccGlobalConstant.UT_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
            && entityVal !== FccGlobalConstant.ENTITY_DEFAULT) ||
                !(form.get(FccGlobalConstant.UT_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
                && entityVal === FccGlobalConstant.ENTITY_DEFAULT)) {
                response.forEach(element => {
                    if (element.entity === entityVal || element.entity === undefined) {
                        this.setProductGroupList(element,productGroupList);
                    }
                });
                form.get(FccGlobalConstant.UT_PRODUCT_GROUP)[FccGlobalConstant.OPTIONS] = productGroupList;
                form.get(FccGlobalConstant.UT_PRODUCT_GROUP)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] 
                = productGroupList;
                form.updateValueAndValidity();
            }else if(form.get(FccGlobalConstant.UT_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
            && entityVal == FccGlobalConstant.ENTITY_DEFAULT) {
                response.forEach(element => {
                        this.setProductGroupList(element,productGroupList);
                });
                
                form.get(FccGlobalConstant.UT_PRODUCT_GROUP)[FccGlobalConstant.OPTIONS] = productGroupList;
                form.get(FccGlobalConstant.UT_PRODUCT_GROUP)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] 
                = productGroupList;
            }

            if(elementId) {
                productGroupList.forEach((item) => {
                  if(item.value.code === form.get(elementId).value.value) {
                    form.get(elementId).setValue(item.value);
                    form.get(elementId).updateValueAndValidity();
                    if(item.value.code === FccGlobalConstant.BULK_PAYRL){
                      form.get(FccGlobalConstant.UT_PAYROLL_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
                      this.getPayrollType(form, entityVal, form.get(FccGlobalConstant.UT_PRODUCT_GROUP).value);
                    }
                    else {
                      this.getSubProductCode(form, entityVal, item.value,FccGlobalConstant.UT_PRODUCT_TYPE);
                    }
                  }
                });
              }
        }
        form.updateValueAndValidity();
    }

    setProductGroupList(element,productGroupList){
        let productGroup: { label: string, value: any } = {
            label: element.description,
            value: {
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
            if(productGroupList && productGroupList.findIndex(x=> x.label == productGroup.label) == -1){
                productGroupList.push(productGroup);
            }
        }
    }

    getSubProductCode(form, entityVal, productGroupVal, elementId = '') {
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
        if (!elementId) {
            form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setValue(null);
        }
        const subProductCodeList = [];
        this.bulkDropdownMap.forEach(element => {
            if (element.entity === entityVal && element.code === productGroupVal.code && entityVal !== FccGlobalConstant.ENTITY_DEFAULT) {
                this.setProductTypeList(element,subProductCodeList);
            }else if(element.code === productGroupVal.code){
                this.setProductTypeList(element,subProductCodeList);
            }
        });
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.OPTIONS] = subProductCodeList;
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
        if (elementId) {
            subProductCodeList.forEach((item) => {
                if (item.value.subProductCode === form.get(elementId).value.value) {
                    form.get(elementId).setValue(item.value);
                    form.get(elementId).updateValueAndValidity();
                }
            });
        }
        form.updateValueAndValidity();
    }

    setProductTypeList(element,subProductCodeList){
        if (typeof element.ft_sub_product_code === 'object' && 
                this.commonService.isEmptyValue(element.ft_sub_product_code.length)) {
                    const productType: { label: string, value: any } = {
                        label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' 
                        + element.ft_sub_product_code.code)}`,
                        value: {
                            label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' +
                                element.ft_sub_product_code.code)}`,
                            code: element.ft_sub_product_code.code,
                            subProductCode: element.ft_sub_product_code.sub_product_code,
                            description: element.ft_sub_product_code.sub_product_code_description
                        }
                    };
                    if(subProductCodeList && subProductCodeList.findIndex(x=> x.label == productType.label) == -1){
                        subProductCodeList.push(productType);
                    }
                } else if (element.ft_sub_product_code.length > 1) {
                    element.ft_sub_product_code.forEach(element => {
                        const productType: { label: string, value: any } = {
                            label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + element.code)}`,
                            value: {
                                label: `${this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047 + '_' + 
                                element.code)}`,
                                code: element.code,
                                subProductCode: element.sub_product_code,
                                description: element.sub_product_code_description
                            }
                        };
                        if(subProductCodeList && subProductCodeList.findIndex(x=> x.label == productType.label) == -1){
                            subProductCodeList.push(productType);
                        }
                    });
                }
    }

    getBulkUploadFields(mode, productCode, subProductCode, entityShortName, bankShortName) {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON, 'cache-request': 'true' });
        let reqURl = this.fccGlobalConstantService.getBulkUploadListofFields;
        if(this.commonService.isnonEMptyString(bankShortName) ||
            this.commonService.isnonEMptyString(entityShortName)){
        reqURl = reqURl + `?`;
        if(this.commonService.isnonEMptyString(mode)){
            reqURl = reqURl + `mode=${mode}&`;
        }
        if(this.commonService.isnonEMptyString(productCode)){
            reqURl = reqURl + `productCode=${productCode}&`;
        }
        if(this.commonService.isnonEMptyString(subProductCode)){
            reqURl = reqURl + `subProductCode=${subProductCode}&`;
        }
        if(this.commonService.isnonEMptyString(entityShortName)){
            reqURl = reqURl + `entityShortName=${entityShortName}&`;
        }
        if(this.commonService.isnonEMptyString(bankShortName)){
            reqURl = reqURl + `bankShortName=${bankShortName}`;
        }
        }
        
        return this.http.get<any>(reqURl, { headers , observe: 'response' });
    }

    getPayrollType(form, entityVal, productGroup){
        const payrollTypeList = [];
        this.bulkDropdownMap.forEach(element => {
          if(element.code === productGroup.code){
            element.payroll_type.forEach(id => {
              if(id.entity === entityVal && entityVal !== FccGlobalConstant.ENTITY_DEFAULT){
                const productGroup: { label: string, value: any } = {
                  label: id.description,
                    value : {
                      label: id.description,
                      code: id.code
                    }
                };
                payrollTypeList.push(productGroup);
              }else{
                const productGroup: { label: string, value: any } = {
                    label: id.description,
                      value : {
                        label: id.description,
                        code: id.code
                      }
                  };
                  if(payrollTypeList && payrollTypeList.findIndex(x=> x.label == productGroup.label) == -1){
                    payrollTypeList.push(productGroup);
                  }
              }
            });
          }
        });
        form.get(FccGlobalConstant.UT_PAYROLL_TYPE)[FccGlobalConstant.OPTIONS] = payrollTypeList;
        form.get(FccGlobalConstant.UT_PAYROLL_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = payrollTypeList;
        payrollTypeList.forEach((item) => {
            if(item.value.code === form.get(FccGlobalConstant.UT_PAYROLL_TYPE).value.value){
              form.get(FccGlobalConstant.UT_PAYROLL_TYPE).setValue(item.value);
              form.get(FccGlobalConstant.UT_PAYROLL_TYPE).updateValueAndValidity();
              this.getPayrollSubProductCode(form, entityVal, form.get(FccGlobalConstant.UT_PRODUCT_GROUP).value,
               form.get(FccGlobalConstant.UT_PAYROLL_TYPE).value, form.get(FccGlobalConstant.UT_PRODUCT_TYPE).value);
            }
          });
        form.updateValueAndValidity();
    }

    getPayrollSubProductCode(form, entityVal, productGroup, payrollType,elementId?){
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
        const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
        if(mode !== FccGlobalConstant.DRAFT_OPTION){
            form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setValue(null);
        }
        const subProductCodeList = [];
        this.bulkDropdownMap.forEach(id => {
        if(id.code === productGroup.code){
            id.payroll_type.forEach(element => {
            if(element.entity === entityVal && element.code === payrollType.code){
                this.setProductTypeList(element,subProductCodeList);
            }else if(element.code === payrollType.code){
                this.setProductTypeList(element,subProductCodeList);
            }
            });
        }
        });
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.OPTIONS] = subProductCodeList;
        form.get(FccGlobalConstant.UT_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = subProductCodeList;
        if(elementId){
            subProductCodeList.forEach((item) => {
              if(item.value.code === form.get(FccGlobalConstant.UT_PRODUCT_TYPE).value.value || 
              item.value.subProductCode === form.get(FccGlobalConstant.UT_PRODUCT_TYPE).value.value) {
                form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setValue(item.value);
                form.get(FccGlobalConstant.UT_PRODUCT_TYPE).updateValueAndValidity();
              }
            });
          }
        form.updateValueAndValidity();
    }

    loadProductGroup(form, entityVal, elementId) {
        if(this.bulkDropdownMap && this.bulkDropdownMap.length === 0){
          this.commonService.getBulkAdminMappingDetails(FccGlobalConstant.CATEGORY_CASH).subscribe(response => {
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
    

     // eslint-disable-next-line @typescript-eslint/no-unused-vars
    beforeSaveValidation(form?: any): boolean {
        return true;
    }

    /**
     * Invoked before submit
     */
    beforeSubmitValidation(): boolean {
        const isValid = this.validate();
        this.eventEmitterService.subFlag.next(isValid);
        return true;
    }

    validate() {
        const isValid = true;
        return isValid;
    }
    /**SAVE PART */

    buildRequestObject(mappingModel, actionType: string, option, mode, refId, referenceId, eventId, 
        tnxId, tnxType, moduleName, productCode): any {
        const requestObj = {};
        this.productCode = productCode;
        const common = 'common';
        const transaction = 'transaction';
        let commonRequestObj = {};
        commonRequestObj = this.buildCommonRequestObject(actionType, option, mode, refId, referenceId, eventId, tnxId, tnxType, moduleName);
        const tnxDetailsReqObject = this.buildTnxRequestObject(mappingModel);
        requestObj[common] = commonRequestObj;
        requestObj[transaction] = tnxDetailsReqObject;
        return requestObj;
    }

    protected buildCommonRequestObject(actionType: string, option, mode, refId, referenceId, eventId, tnxId, tnxType, moduleName): any {
        const commonParameters = {};
        commonParameters[FccGlobalConstant.SCREEN] = this.stateService.getScreenName();
        commonParameters[FccGlobalConstant.OPERATION] = actionType;
        commonParameters[FccGlobalConstant.OPTION] = (option !== undefined && option !== null) ? option : undefined;
        commonParameters[FccGlobalConstant.MODE] = (mode !== undefined && mode !== null) ? mode : undefined;
        commonParameters[FccGlobalConstant.REFERENCE_ID] = refId !== undefined ? refId : referenceId;
        commonParameters[FccGlobalConstant.TNXID] = eventId !== undefined ? eventId : tnxId;
        commonParameters[FccGlobalConstant.TNXTYPE] = tnxType;
        commonParameters[FccGlobalConstant.MODULE_NAME] = moduleName;
        if(option === FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC || option === FccGlobalConstant.BENEFICIARY_FILE_UPLOAD_MC){
            commonParameters['accountid'] = this.accountId ?? this.commonService.getQueryParametersFromKey('accountId');
            commonParameters['otherid'] = this.otherId ?? this.commonService.getQueryParametersFromKey('otherId');
            commonParameters['category'] = this.category ?? this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
        }
        return commonParameters;
    }


    buildTnxRequestObject(model): any {
        const forAPIRequestObj = true;
        const tnxObj = {};
        const stateType = EnumMapping.stateTypeEnum.TNXSTATE;
        this.stateService.getSectionNames(false, stateType).forEach(section => {
            const sectionFormValue = this.stateService.getSectionData(section, undefined, false, stateType);
            this.tabservice.initializeMaps(section, this.stateService.getSectionData(section, undefined, false, stateType));
            if (model !== null) {
                this.handleTnxObjFromMappingModel(sectionFormValue, model, tnxObj, forAPIRequestObj);
            }
        });
        if (Object.keys(tnxObj).length !== 0) {
            const productCode = 'product_code';
            tnxObj[productCode] = this.productCode;
            tnxObj[this.tnx_stat_code] = this.commonService.getQueryParametersFromKey('tnxStatCode');
        }
        return tnxObj;
    }

    handleTnxObjFromMappingModel(sectionFormValue: FCCFormGroup, mappingModel: any, tnxObj: any, forAPIRequestObj: boolean) {
        Object.keys(sectionFormValue.controls).forEach(fieldName => {
            let parentField = '';
            parentField = fieldName;
            const apiFieldName = this.productMappingService.getRequestFieldNameFromMappingModel(parentField, mappingModel);
            if (apiFieldName) {
                tnxObj[apiFieldName] = this.previewService.getPersistenceValue(sectionFormValue.controls[fieldName],
                     false, forAPIRequestObj);
            }
            if (apiFieldName && apiFieldName == 'field_details') {
                tnxObj[apiFieldName] = this.previewService.getValueOfUploadColumnType(sectionFormValue.controls[fieldName], false);
            }
            if (apiFieldName && parentField == 'attachments' && this.commonService.isnonEMptyString(tnxObj[apiFieldName])) {
                tnxObj[apiFieldName] = JSON.parse(tnxObj[apiFieldName]);
            }
        });
    }

    public fetchAdminDetails(id: string, productCode?: string, isTemplate = false, 
        subProductCode?: string, isRefId = false, auditRequired = 'N'): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
        let reqUrl: string;
        const url = this.fccGlobalConstantService.adminDetails;
        const typeOfId = isTemplate ? 'templateId' : 'eventId';
        if (isTemplate) {
          id = btoa(id);
        }
        if (productCode && subProductCode && !isRefId) {
          reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
        } else if (productCode && !isRefId) {
          reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}`; }
           else if (id === null){
            return;
        } else if (productCode && subProductCode && isRefId) {
          reqUrl = `${url}?refId=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
        } else {
          reqUrl = `${url}?refId=${id}`;
        }
        reqUrl = `${reqUrl}&auditRequired=${auditRequired}`;
        return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }

    getUploadTemplateList(mode, productCode, subProductCode, entityShortName, bankShortName, bkType) {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON, 'cache-request': 'true' });
        let reqURl = this.fccGlobalConstantService.getUploadTemplateList;
        if(this.commonService.isnonEMptyString(bankShortName) ||
            this.commonService.isnonEMptyString(entityShortName)){
        reqURl = reqURl + `?`;
        if(this.commonService.isnonEMptyString(mode)){
            reqURl = reqURl + `mode=${mode}&`;
        }
        if(this.commonService.isnonEMptyString(productCode)){
            reqURl = reqURl + `productCode=${productCode}&`;
        }
        if(this.commonService.isnonEMptyString(subProductCode)){
            reqURl = reqURl + `subProductCode=${subProductCode}&`;
        }
        if(this.commonService.isnonEMptyString(entityShortName)){
            reqURl = reqURl + `entityShortName=${entityShortName}&`;
        }
        if(this.commonService.isnonEMptyString(bankShortName)){
            reqURl = reqURl + `bankShortName=${bankShortName}&`;
        }
        if(this.commonService.isnonEMptyString(bkType)){
            reqURl = reqURl + `bkType=${bkType}`;
        }
        }
        
        return this.http.get<any>(reqURl, { headers , observe: 'response' });
    }

    isTemplateNameExists(templateId: string, templateName: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
        const url = this.fccGlobalConstantService.valiateTemplateId + `?templateId=${templateId}&templateName=${templateName}`;
        
        return this.http.get<any>(url, { headers, observe: 'response' });
      }

    /**
     * This function calls the API to fetch the country list
     * @returns the list of countries
     */
    getCountryDetail(): Observable<any[]> {
        return this.commonService.getCountries().pipe(
            map(data => this.updateCountries(data))
        );
    }

    updateCountries(body: any) {
        const countryList = body;
        const beneficiaryCountry = [];
        countryList?.countries?.forEach((value) => {
            const beneCountry: { label: string; value: any } = {
                label: value.alpha2code + '-' + value.name,
                value: {
                    label: value.alpha2code,
                    shortName: value.alpha2code,
                    name: value.name,
                },
            };
            beneficiaryCountry.push(beneCountry);
        });
        return beneficiaryCountry;
    }

    /**
     * This function calls the API to fetch the bank currency details
     * @returns the list of bank currency
     */
    updateCurrencyDetails(): Observable<any[]> {
        return this.commonService.bankCurrencies(new CurrencyRequest()).pipe(
            map(response => response.items.map(value => ({
                label: value.isoCode,
                value: {
                    label: value.isoCode,
                    iso: `${value.isoCode} - ${this.toTitleCase(value.name)}`,
                    country: value.principalCountryCode,
                    currencyCode: value.isoCode,
                    shortName: value.isoCode,
                    name: value.name,
                },
            })))
        );
    }

    toTitleCase(value) {
        return value.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    }

    validateEmailCount(emailElement: any, form: FCCFormGroup) {
        const email = emailElement.value;
        if (this.commonService.isnonEMptyString(email) && email.includes(';')) {
          const emailArray = email.split(';');
          if (emailArray.length > 10) {
            const validationError = { maxEmailIDs: true };
            form.addFCCValidators(emailElement.key, Validators.compose([() => validationError]), 0);
            emailElement.setErrors(validationError);
            emailElement.markAsDirty();
            emailElement.markAsTouched();
          } else {
            emailElement.setErrors(null);
            emailElement.clearValidators();
          }
        }
        emailElement.updateValueAndValidity();
    }

    fetchSwiftBankDetails(form, prefix: string, isCashSNAEnabled: boolean, depPrefix: string, isReadOnlyEnabled: boolean) {
        const header = `${this.translateService.instant('listOfBanks')}`;
        const productCode = 'productCode';
        const subProductCode = 'subProductCode';
        const headerDisplay = 'headerDisplay';
        const buttons = 'buttons';
        const savedList = 'savedList';
        const option = 'option';
        const downloadIconEnabled = 'downloadIconEnabled';
        const obj = {};
        obj[productCode] = '';
        obj[option] = 'swiftBanks';
        obj[subProductCode] = '';
        obj[buttons] = false;
        obj[savedList] = false;
        obj[headerDisplay] = false;
        obj[downloadIconEnabled] = false;
        this.resolverService.getSearchData(header, obj);
        this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
          if(response && response !== null && response.responseData && response.responseData !== null) {
            form.get(`${prefix}swiftCode`).setErrors(null);
            this.ftMT103ProductService.isCashSNAEnabled = isCashSNAEnabled;
            this.ftMT103ProductService.handleMT103Banks(form, response, prefix);
            this.structuredAddressService.displayAdditionalFieldsForBeneCreation(form, prefix);
            this.setReadOnlyFields(form, prefix, isCashSNAEnabled, isReadOnlyEnabled);
            document.getElementById(`${prefix}swiftCode`).focus();
            this.bicCodeCheck(form, prefix, depPrefix);
            form.get(`${prefix}optionalCheckbox`)['params'][FccGlobalConstant.RENDERED] = false;
          }
        });
      }

    renderStructuredFields(form: FCCFormGroup, productType: string, prefix: string) {
        if (this.structuredAddressService.enableStructuredAddress) {
          this.structuredAddressService.handleMTMXAddressfields(form, prefix, productType);
          this.structuredAddressService.displayAdditionalFieldsForBeneCreation(form, prefix);
          this.structuredAddressService.togglePreviewScreen(form, prefix, true);
        } else {
          this.disableStructuredFields(form, prefix);
        }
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

    isBicCodeAvailable(form: FCCFormGroup, prefix: string, isCashSNAEnabled: any) {
        if (!this.swiftCodeRegexError) {
            const validationError = { bicCodeNotFound: true };
            form.addFCCValidators(`${prefix}swiftCode`, Validators.compose([() => validationError]), 0);
            form.get(`${prefix}swiftCode`).setErrors(validationError);
            form.get(`${prefix}swiftCode`).markAsDirty();
            form.get(`${prefix}swiftCode`).markAsTouched();
            form.get(`${prefix}swiftCode`).updateValueAndValidity();
        }
        this.clearFields(form, prefix, isCashSNAEnabled);
    }

    validateSwiftCodeField(form: FCCFormGroup, regexString: string, prefix: string) {
        const regex = new RegExp(regexString);
        const field: any = form.get(`${prefix}swiftCode`);
        if (this.commonService.isnonEMptyString(field?.value)) {
            if(!regex.test(field.value)) {
                const validationError = { invalidBICError: true };
                form.addFCCValidators(field.key, Validators.compose([() => validationError]), 0);
                field.setErrors(validationError);
                field.markAsDirty();
                field.markAsTouched();
                field.updateValueAndValidity();
                this.swiftCodeRegexError = true;
            } else {
                if(field?.errors?.invalidBICError){
                    field.setErrors(null);
                    field.clearValidators();
                    field.updateValueAndValidity();
                }
                this.swiftCodeRegexError = false;
            }
        } else {
            if(field?.errors?.invalidBICError){
                field.setErrors(null);
                field.clearValidators();
                field.updateValueAndValidity();
                this.swiftCodeRegexError = false;
            }
        }
    }

    setReadOnlyFields(form: FCCFormGroup, prefix: string, isCashSNAEnabled: any, isReadOnlyEnabled: any) {
        if (isReadOnlyEnabled) {
            if (isCashSNAEnabled) {
                this.structuredAddressService.SNAFields.forEach(element => {
                    const field = form.get(prefix.concat(element));
                    if (field) {
                        field['params'][FccGlobalConstant.READONLY] = true;
                        field['params'][FccGlobalConstant.DISABLED] = true;
                        field['params'][FccGlobalConstant.REQUIRED] = false;
                    }
                 });
            } else {
                const oldAddressFields = ['Name','FirstAddress', 'SecondAddress', 'ThirdAddress', 'country'];
                oldAddressFields.forEach(element => {
                    const field = form.get(prefix.concat(element));
                   if (field) {
                       field['params'][FccGlobalConstant.READONLY] = true;
                       field['params'][FccGlobalConstant.DISABLED] = true;
                       field['params'][FccGlobalConstant.REQUIRED] = false;
                   }
                });
            }
        }
    }

    clearFields(form: FCCFormGroup, prefix: string, isCashSNAEnabled: any) {
        if (isCashSNAEnabled) {
            this.structuredAddressService.SNAFields.forEach(element => {
                const field = form.get(prefix.concat(element));
                if (field) {
                    field.setValue('');
                    field.reset();
                    field['params'][FccGlobalConstant.READONLY] = false;
                    field['params'][FccGlobalConstant.DISABLED] = false;
                    field.updateValueAndValidity();
                }
             });
        } else {
            const oldAddressFields = ['Name','FirstAddress', 'SecondAddress', 'ThirdAddress', 'country'];
            oldAddressFields.forEach(element => {
                const field = form.get(prefix.concat(element));
                if (field) {
                    field.setValue('');
                    field.reset();
                    field['params'][FccGlobalConstant.READONLY] = false;
                    field['params'][FccGlobalConstant.DISABLED] = false;
                    field.updateValueAndValidity();
                }
            });
        }
    }

    bicCodeCheck(form: FCCFormGroup, prefix: string, depPrefix: string) {
        const control: any = form.get(`${prefix}swiftCode`);
        const depControl: any = form.get(`${depPrefix}swiftCode`);
        const validationError = { sameBankName: true };
        let error = false;
        if (this.commonService.isnonEMptyString(control.value) && this.commonService.isnonEMptyString(depControl.value)) {
            if (control.value === depControl.value) {
                form.addFCCValidators(control.key, Validators.compose([() => validationError]), 0);
                error = true;  
            }
            if (error) {
                control.setErrors(validationError);
                control.markAsDirty();
                control.markAsTouched();
                control.updateValueAndValidity();
            } else {
                if(control?.errors?.sameBankName){
                    control.setErrors(null);
                    control.clearValidators();
                    control.updateValueAndValidity();
                }
            }
        }
    }

    disableStructuredFields(form: FCCFormGroup, prefix: string) {
        this.structuredAddressService.hideAndClearAllSNAFields(form, prefix);
        this.structuredAddressService.hideClubbedAddress(form, prefix);
    }

    handleDuplicateEmails(control: any, form: FCCFormGroup) {
        const { validation } = control?.params || {};
        const dependControl = form.get(validation?.dependentField);
        const dependControlValue = dependControl?.value;
        const controlValue = control?.value;
        if (dependControlValue && controlValue) {
          const emails1 = dependControlValue.toLowerCase().split(';');
          const emails2 = controlValue.toLowerCase().split(';');
    
          if (emails1.filter((v) => emails2.indexOf(v) > -1).length) {
            const validationError = { duplicateEmails: true };
            form.addFCCValidators(control.key, Validators.compose([() => validationError]), 0);
            form.get(control.key).setErrors({ duplicateEmails: true });
            form.get(control.key).markAsDirty();
            form.get(control.key).markAsTouched();
          } else {
            this.resetErrors(control.key, form);
          }
          form.updateValueAndValidity();
        } else {
          this.resetErrors(control.key, form);
        }
      }
    
      resetErrors(controlKey: any, form: FCCFormGroup){
        if(form.get(controlKey)?.errors?.duplicateEmails){
              form.get(controlKey)?.setErrors(null);
              form.get(controlKey)?.clearValidators();
              form.get(controlKey)?.updateValueAndValidity();
        }
      }

      validateLEICode(form: FCCFormGroup, regex: any) {
        const leiCode = form.get('beneLeiCode');
        const leiregex = new RegExp(regex);
        if (this.commonService.isnonEMptyString(leiCode.value)) {
            if (!leiregex.test(leiCode.value)) {
                const validationError = { invalidLEICode: true };
                form.addFCCValidators('beneLeiCode', Validators.compose([() => validationError]), 0);
                leiCode.setErrors(validationError);
                leiCode.markAsDirty();
                leiCode.markAsTouched();
            } else {
                leiCode.setErrors(null);
                leiCode.clearValidators();
            }
        } else {
            leiCode.setErrors(null);
            leiCode.clearValidators();
        }
        form.updateValueAndValidity();
      }

      validateEmailRegex(control: any, form: FCCFormGroup, eRegex: any) {
        const validationError = { invalidEmail: true };
        const emailregex = new RegExp(eRegex);
        if (!emailregex.test(control.value)) {
            form.addFCCValidators(control.key, Validators.compose([() => validationError]), 0);
            form.get(control.key).setErrors(validationError);
            form.get(control.key).markAsDirty();
            form.get(control.key).markAsTouched();
        } else {
            if (control?.errors?.invalidEmail) {
                control?.setErrors(null);
                control?.clearValidators();
                control?.updateValueAndValidity();
            }
        }
        control.updateValueAndValidity();
      }

      validateContact(form: FCCFormGroup, field: string) {
        const validationError = { invalidPhone: true };
        const control = form.get(field);
        const regex = new RegExp(FccGlobalConstant.PHONE_NUMBER_REGEX);
        if (this.commonService.isnonEMptyString(control.value) && !regex.test(control.value)) {
            form.addFCCValidators(field, Validators.compose([() => validationError]), 0);
            control.setErrors(validationError);
            control.markAsDirty();
            control.markAsTouched();
        } else {
            control.setErrors(null);
            control.clearValidators();
        }
        control.updateValueAndValidity();
        form.updateValueAndValidity();
      }

      getCompanyEntityList(){
        if(this.companyEntityList.length){
            return this.companyEntityList;
        }
        const entityDataArray = [];
        const companyId= this.getCompanyID();
        this.multiBankService.getCorporateEntityDetails(companyId)
            .subscribe(result => {
              result.items.forEach(value => {
                const entity: { label: string; value: any } = {
                  label: value.shortName,
                  value: value.shortName
                };
                entityDataArray.push(entity);
              });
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
              this.companyEntityList = entityDataArray;
            });
            return entityDataArray;
      }
}