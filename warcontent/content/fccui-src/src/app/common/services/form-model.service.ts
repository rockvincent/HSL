
import { FormLayoutService } from './../../corporate/trade/lc/initiation/services/form-layout.service';

/**
 * Service to retrieve the product form model.
 */
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { Injectable } from '@angular/core';
import { Observable, of, forkJoin } from 'rxjs';
import { CommonService } from './common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductParams } from '../model/params-model';
import { FccGlobalConstantService } from '../core/fcc-global-constant.service';



@Injectable({
  providedIn: 'root'
})

export class FormModelService {
  option: any;
  tnxTypeCode: any;
  mode: any;
  subTnxTypeCode: any;
  operation: any;
  subProductCode: any;
  params: ProductParams;
  subSectionJson: any;
  category: any;
  constructor(protected formLayout: FormLayoutService, protected commonService: CommonService,
              protected router: Router, protected fccGlobalConstantService: FccGlobalConstantService,
              protected activatedRoute: ActivatedRoute) {}
  /**
   * This method is used to retrun the product form model
   * Here LCFomrModel is specified this model will be retrieved from server.
   * TODO: Retrieve the model from http request using productCode as parameter.
   */
  public getFormModel(productCode: string , tnxTypeCodeParam?: any, subTnxTypeCode?: any, option?: any, category?:any): Observable<any> {

    const params = this.commonService.getViewPopupParams();
    if (this.commonService.isnonEMptyString(option)) {
      this.option = option;
    } else if (!this.commonService.isEmptyValue(params)) {
      this.option = params.option;
      tnxTypeCodeParam = params.tnxTypeCode;
    } else {
      this.option = this.commonService.getQueryParametersFromKey('option');
    }
    this.operation = this.commonService.getQueryParametersFromKey('operation');
    this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
    this.category = category ?? this.commonService.getQueryParametersFromKey('category');

    if (subTnxTypeCode !== undefined && subTnxTypeCode !== '' && subTnxTypeCode !== null) {
      this.subTnxTypeCode = subTnxTypeCode;
    } else {
      this.subTnxTypeCode = this.commonService.getQueryParametersFromKey('subTnxTypeCode');
    }

    if (tnxTypeCodeParam !== undefined && tnxTypeCodeParam !== '' && tnxTypeCodeParam !== null) {
      this.tnxTypeCode = tnxTypeCodeParam;
    } else {
      this.tnxTypeCode = this.commonService.getQueryParametersFromKey('tnxTypeCode');
    }
    this.mode = this.commonService.isViewPopup ? FccGlobalConstant.VIEW_MODE : this.commonService.getQueryParametersFromKey('mode');
    let otherId = this.commonService.getOtherModelId();
    if (!otherId) {
      this.commonService.setOtherModelID(this.activatedRoute.snapshot.queryParams['otherId']);
        otherId = this.commonService.getOtherModelId();
    }


    this.params = {
      productCode,
      type: FccGlobalConstant.MODEL_FORM,
      tnxTypeCode: this.tnxTypeCode,
      subTnxTypeCode: this.subTnxTypeCode,
      subProductCode: this.subProductCode,
      operation: this.operation,
      mode: this.mode,
      option: this.option,
      category: this.category,
      otherId: otherId
    };

    // return this.getProductFormModel(productCode);
    return this.commonService.getProductModel(this.params);
  }

  /**
   * event details form model
   */
  public getFormModelForEvent() {

    const productCode = this.commonService.getQueryParametersFromKey('productCode');
    this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
    const category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    const params: ProductParams = {
      productCode,
      type: FccGlobalConstant.MODEL_EVENT,
      subProductCode: this.subProductCode,
      category: this.commonService.isnonEMptyString(category) ? category : ''
    };
    return this.commonService.getProductModel(params);
  }
  /**
   * event details child form model
   */
  public getChildFormModelForEvent() {

    const productCode = this.commonService.getChildParametersFromKey('productCode');
    this.subProductCode = this.commonService.getChildParametersFromKey('childSubProductCode');
    const params: ProductParams = {
      productCode,
      type: FccGlobalConstant.MODEL_EVENT,
      subProductCode: this.subProductCode
    };
    return this.commonService.getProductModel(params);
  }

  /**
   *
   * Fetch Form model for Child Product
   */
  public getChildProductFormModel(): any {

    this.params = {
      productCode: this.commonService.getChildParametersFromKey('childProductCode'),
      type: FccGlobalConstant.MODEL_FORM,
      tnxTypeCode: this.commonService.getChildParametersFromKey('tnxTypeCode'),
      subTnxTypeCode: this.subTnxTypeCode,
      subProductCode: this.commonService.getChildParametersFromKey('childSubProductCode'),
      operation: undefined,
      mode: this.commonService.getChildParametersFromKey('mode'),
      option: undefined,
      category: this.commonService.getChildParametersFromKey('category')
    };

    // return this.getProductFormModel(productCode);
    return this.commonService.getProductModel(this.params);
  }

/**
 * get subsection model from API if not already initialized
 */
public getSubSectionModelAPI(productCode?: string, subProductCode?: string, otherId?: string): Observable<any> {
  const params: ProductParams = {
    type: FccGlobalConstant.MODEL_SUBSECTION,
    productCode,
    subProductCode,
    otherId
  };
  return this.commonService.getProductModel(params);
}

public getSubSectionModel() {
  return this.subSectionJson;
}

public setSubSectionModel(model) {
  this.subSectionJson = model;
}

/**
 * fetches and returns both form and subsection model.
 */
public getFormAndSubSectionModel(productCode: string , tnxTypeCodeParam?: any, subTnxTypeCode?: any): Observable<any> {
  this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
  const subsectionModel = this.getSubSectionModelAPI(productCode, this.subProductCode);
  const formModelJson = this.getFormModel(productCode, tnxTypeCodeParam, subTnxTypeCode);

  return forkJoin([formModelJson, subsectionModel]);
}

/**
 * returns both form and event details models.
 * does parallel requests,
 * Usage: if both event and form models are required.
 * for only form model, use @getFormModel()
 */
public getFormAndEventModel(productCode: string , tnxTypeCodeParam?: any, subTnxTypeCode?: any): Observable<any> {
  const eventModel = this.getFormModelForEvent();
  const formModelJson = this.getFormModel(productCode, tnxTypeCodeParam, subTnxTypeCode);
  return forkJoin([formModelJson, eventModel]);
}

/**
 * does parallel requests to fetch form, subsection and event models together.
 */
public getFormSubsectionAndEventModel(productCode: string , tnxTypeCodeParam?: any, subTnxTypeCode?: any, option?: any,
                                      isChildProduct: boolean = false, subProductCode?: any): Observable<any> {
  const prodCode = productCode === FccGlobalConstant.PRODUCT_BENE ? '' : productCode;
  this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
  if ((this.subProductCode === null || this.subProductCode === undefined) && isChildProduct){
    this.subProductCode = subProductCode;
  }
  const subsectionModel = this.getSubSectionModelAPI(productCode, this.subProductCode);
  let formModelJson;
  let eventModelJson;

  if(!isChildProduct){
     formModelJson = this.getFormModel(prodCode, tnxTypeCodeParam, subTnxTypeCode, option);
     eventModelJson = this.getFormModelForEvent();
  }else {
     formModelJson = this.getChildProductFormModel();
     eventModelJson = this.getChildFormModelForEvent();
  }

  const paramKeysForAutoSaveConfig = { paramId : FccGlobalConstant.PARAMETER_P753, KEY_3: productCode, KEY_4: this.subProductCode };
  const autoSaveConfig = this.commonService.getAutosaveParameterConfiguredValues(paramKeysForAutoSaveConfig);
  const referenceId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REFERENCE_ID);
  const autoSavedFormJson = this.commonService.getAutoSavedForm(productCode, this.subProductCode, referenceId
    , tnxTypeCodeParam, this.option);
  return forkJoin([formModelJson, subsectionModel, eventModelJson, autoSaveConfig, autoSavedFormJson]);

}

public getProdStatCode()
{
  if(this.commonService.tnxResponse && this.commonService.tnxResponse.prod_stat_code)
  {
    return this.commonService.tnxResponse.prod_stat_code;
  }
}

public getAdminFormSubsectionAndEventModel(productCode: string , tnxTypeCodeParam?: any, subTnxTypeCode?: any, option?: any,
  isChildProduct: boolean = false, otherId?: string, category?: string): Observable<any> {
const prodCode = productCode === FccGlobalConstant.PRODUCT_BENE ? '' : productCode;
const subsectionModel = this.getSubSectionModelAPI(productCode, undefined, otherId);
let formModelJson;
let eventModelJson;

if(!isChildProduct){
formModelJson = this.getFormModel(prodCode, tnxTypeCodeParam, subTnxTypeCode, option,category);
eventModelJson = this.getFormModelForEvent();
}else {
formModelJson = this.getChildProductFormModel();
eventModelJson = this.getChildFormModelForEvent();
}

const paramKeysForAutoSaveConfig = { paramId : FccGlobalConstant.PARAMETER_P753, KEY_3: productCode, KEY_4: this.subProductCode };
const autoSaveConfig = this.commonService.getAutosaveParameterConfiguredValues(paramKeysForAutoSaveConfig);
const referenceId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REFERENCE_ID);
const autoSavedFormJson = this.commonService.getAutoSavedForm(productCode, this.subProductCode, referenceId
, tnxTypeCodeParam, this.option);
return forkJoin([formModelJson, subsectionModel, eventModelJson, autoSaveConfig, autoSavedFormJson]);

}

public getWidgetFormModel(widgetName: string ): Observable<any> {
  const formModelJson = this.getWidgetModel(widgetName);
  return forkJoin([formModelJson]);

}

public getWidgetModel(widgetName: string ): Observable<any> {
  this.params = {
    type: widgetName,
  };
  return this.commonService.getProductModel(this.params);
}

 /**
   * batch details form model
   */
 public getFormModelForBatchDetails() {

  const productCode = this.commonService.getQueryParametersFromKey('productCode');
  this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
  const params: ProductParams = {
    productCode,
    type: FccGlobalConstant.BATCH_DETAILS,
    subProductCode: this.subProductCode
  };
  return this.commonService.getProductModel(params);
}



}
