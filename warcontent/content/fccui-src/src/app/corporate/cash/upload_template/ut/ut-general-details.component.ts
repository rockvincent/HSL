import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { HOST_COMPONENT } from '../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccConstants } from './../../../../common/core/fcc-constants';
import { ProductStateService } from '../../../trade/lc/common/services/product-state.service';
import { TranslateService } from '@ngx-translate/core';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { CashCommonDataService } from '../../services/cash-common-data.service';
import { MultiBankService } from '../../../../common/services/multi-bank.service';
import { CommonService } from '../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../common/services/dropdownAPI.service';
import { AdminCommonService } from '../../services/admin-common.service';
import { FtTptProductService } from '../../fund transfer/ft/services/ft-tpt-product.service';
import { ConfirmationService, DynamicDialogRef } from 'primeng';


import { EventEmitterService } from '../../../../common/services/event-emitter-service';
import { ResolverService } from '../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../common/services/search-layout.service';
import { CurrencyConverterPipe } from '../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../trade/lc/initiation/services/filelist.service';
import { UtilityService } from '../../../trade/lc/initiation/services/utility.service';
import { UTProductComponent } from '../ut-product/ut-product.component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ut-general-details',
  templateUrl: './ut-general-details.component.html',
  styleUrls: ['./ut-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: UTGeneralDetailsComponent }]
})
export class UTGeneralDetailsComponent extends UTProductComponent implements OnInit, OnDestroy, AfterViewInit {
  form: FCCFormGroup;
  module = `${this.translateService.instant(FccGlobalConstant.UT_GENERAL_DETAILS)}`;
  mode: any;
  constructor(public stateService: ProductStateService,
    protected translateService: TranslateService, protected cashCommonDataService: CashCommonDataService,
    protected multiBankService: MultiBankService, protected commonService: CommonService,
    protected dropdownAPIService: DropDownAPIService, protected adminService: AdminCommonService,
    protected eventEmitterService: EventEmitterService,
    protected productStateService: ProductStateService,
    protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService,
    protected utilityService: UtilityService,
    protected resolverService: ResolverService,
    protected fileArray: FilelistService,
    protected dialogRef: DynamicDialogRef,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected paymentInstrumentProductService: FtTptProductService,
    protected route: ActivatedRoute
  ) {
    super(eventEmitterService,
      productStateService,
      commonService,
      translateService,
      confirmationService,
      customCommasInCurrenciesPipe,
      searchLayoutService,
      utilityService,
      resolverService,
      fileArray,
      dialogRef,
      currencyConverterPipe,
      paymentInstrumentProductService,
      adminService);
  }
  ngOnInit() {
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.initialiseFormGroup();
    this.route.queryParams.subscribe((data) => {
       if((data && data.mode == FccGlobalConstant.DRAFT_OPTION && data.templateId)){
        this.adminService.loadProductGroup(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.UT_ENTITY).value) ?
          this.form.get(FccGlobalConstant.UT_ENTITY).value.shortName : '*', FccGlobalConstant.UT_PRODUCT_GROUP);
       }
    });

  }

  ngAfterViewInit() {
    if(this.form.get('utEntity') && this.form.get('utEntity')[this.options] 
      && this.form.get('utEntity')[this.options].length === 1) {
        this.form.get('utEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
        this.form.get('utEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    }
  }

  initialiseFormGroup(){
    const sectionName = FccConstants.UT_TEMPLATE_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.adminService.loadEntity(FccGlobalConstant.UT_ENTITY, this.form);
    this.form.get('category').setValue(FccGlobalConstant.CUSTOMER_CSF);
    this.form.get(FccGlobalConstant.PROCESSING_MODE).setValue(FccGlobalConstant.BULK_OPTION);
    this.form.get(FccGlobalConstant.TEMPLATE_PRODUCT_CODE).setValue(FccGlobalConstant.PRODUCT_BK);
    this.getBKMappingDetails();
    if(this.mode == FccGlobalConstant.DRAFT_OPTION){
      // this.form.get(FccGlobalConstant.TEMPLATE_NAME)[FccGlobalConstant.PARAMS].disabled = true;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.TEMPLATE_NAME), { readonly: true });
      if(this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[this.params]['data'] &&
      this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[this.params]['data'].size > 0){
        this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[this.params]['rendered'] = true;
      }
      if(this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS)?.value === FccGlobalConstant.MULTI_UPLOAD_FORMAT){
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setErrors(null);
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).clearValidators();
      }
      
    }
      const productTypeVal = this.form.get('utProductGroup')?.value;
      if (this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP)?.value &&
          this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP)?.value.label === 'Payroll' && 
          this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS)?.value == FccGlobalConstant.MULTI_UPLOAD_FORMAT
        ) {
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setErrors(null);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE), { required: false });
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).clearValidators();
      } else if (this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP)?.value &&
      this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP)?.value.label === 'Payment' && 
      this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS)?.value == FccGlobalConstant.MULTI_UPLOAD_FORMAT
    ) {
        this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).setErrors(null);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE), { required: false, rendered: false });
        this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).clearValidators();
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setErrors(null);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE), { required: false });
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).clearValidators();
      } else if(productTypeVal && ((productTypeVal.value && productTypeVal.value !== FccGlobalConstant.BULK_PAYRL) || 
      (productTypeVal.code && productTypeVal.code !== FccGlobalConstant.BULK_PAYRL))){
        this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).setErrors(null);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE), { required: false, rendered: false });
        this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).clearValidators();
      }
      this.form.updateValueAndValidity();
    
  }

  onChangeutEntity(event) {
    if (event?.value) {
      this.clearFields([FccGlobalConstant.UT_PRODUCT_GROUP, FccGlobalConstant.UT_PRODUCT_TYPE,
      FccGlobalConstant.LIST_OF_FIELDS, FccGlobalConstant.UT_PAYROLL_TYPE,FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE]);
      this.toggleFormFields(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS]);
      this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[FccConstants.PARAMS][FccConstants.DATA] = [];
      this.patchFieldParameters(this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE), { options: [] });
    }
  }

  clearFields(fieldsArray) {
    fieldsArray?.forEach(arr => {
      this.form.get(arr).setValue(null);
    });
  }

  ngOnDestroy() {
    // Add component destroy logic here
  }


  getBKMappingDetails() {
      this.adminService.getDropdownValues(this.form, this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.UT_ENTITY).value) ?
      this.form.get(FccGlobalConstant.UT_ENTITY).value.shortName : '*');
      this.renderBasedOnUploadFormat([FccGlobalConstant.UT_PRODUCT_TYPE]);
  }


  onChangeutProductGroup(event: any) {
    this.toggleFormFields(false, this.form, [FccGlobalConstant.UT_PRODUCT_TYPE, FccGlobalConstant.LIST_OF_FIELDS,
    FccGlobalConstant.UT_PAYROLL_TYPE]);
    this.toggleRequired(false, this.form, [FccGlobalConstant.UT_PAYROLL_TYPE]);
    this.resetOptions(this.form, [FccGlobalConstant.UT_PRODUCT_TYPE, FccGlobalConstant.UT_PAYROLL_TYPE]);
    this.clearFields([FccGlobalConstant.UT_PAYROLL_TYPE, FccGlobalConstant.UT_PRODUCT_TYPE,FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE]);
    this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[this.params]['data'] = [];
    if (event?.value && event.value.code !== FccGlobalConstant.BULK_PAYRL) {
      this.toggleRequired(false, this.form, [FccGlobalConstant.UT_PAYROLL_TYPE]);
      this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).setErrors(null);
      this.renderBasedOnUploadFormat([FccGlobalConstant.UT_PRODUCT_TYPE]);
      this.adminService.getSubProductCode(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.UT_ENTITY).value) ?
          this.form.get(FccGlobalConstant.UT_ENTITY).value.shortName : '*',
        this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP).value);
      if (this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS).value == FccGlobalConstant.MULTI_UPLOAD_FORMAT) {
        this.getBulkUploadFields(FccGlobalConstant.SUBPRODUCT_DEFAULT);
      }
    } else {
      this.clearFields([FccGlobalConstant.LIST_OF_FIELDS]);
      this.toggleFormFields(true, this.form, [FccGlobalConstant.UT_PAYROLL_TYPE]);
      this.toggleRequired(true, this.form, [FccGlobalConstant.UT_PAYROLL_TYPE]);
      this.toggleFormFields(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS]);
      this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[FccConstants.PARAMS][FccConstants.DATA] = [];
      this.renderBasedOnUploadFormat([FccGlobalConstant.UT_PRODUCT_TYPE]);
      this.adminService.getPayrollType(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.UT_ENTITY).value) ?
          this.form.get(FccGlobalConstant.UT_ENTITY).value.shortName : '*',
        this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP).value);
    }
    this.form.updateValueAndValidity();
  }

  onClickAddRecords(event, key, control) {
    this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[this.params]['data'] = control[this.params]['data'];
    this.form.updateValueAndValidity();
  }

  getBulkUploadFields(productType) {
    const bankAbbvName = this.form.get(FccGlobalConstant.UT_BANK).value?.label;
    this.adminService.getBulkUploadFields(this.form.value.utUploadFormatOptions,
      FccGlobalConstant.PRODUCT_BK, productType, this.form.value.utEntity.shortName, bankAbbvName).subscribe((response) => {
        this.cashCommonDataService.setDataForCoulumn(this.form.value.utUploadFormatOptions, this.form,
          response.body, FccGlobalConstant.LIST_OF_FIELDS);
      });
  }

  resetOptions(form, ids: string[]) {
    ids.forEach((id) => {
      this.patchFieldParameters(form.controls[id], { options: [] });
    });
  }

  onChangeutProductType(event: any) {
    if (event?.value) {
      this.toggleFormFields(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS]);
      this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = [];
      this.form.get(FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE).setValue(
        this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).value.subProductCode);
      this.form.updateValueAndValidity();
      this.getBulkUploadFields(this.form.value.utProductType.code);
    }
  }

  onChangeutPayrollType(event: any) {
    this.resetOptions(this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
    this.clearFields([FccGlobalConstant.UT_PRODUCT_TYPE, FccGlobalConstant.LIST_OF_FIELDS,
      FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE]);
    this.toggleFormFields(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS]);
    this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[FccConstants.PARAMS][FccConstants.DATA] = [];
    if (event?.value) {
      this.adminService.getPayrollSubProductCode(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.UT_ENTITY).value) ?
          this.form.get(FccGlobalConstant.UT_ENTITY).value.shortName : '*',
        this.form.get(FccGlobalConstant.UT_PRODUCT_GROUP).value, this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).value);
      if (this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS).value == FccGlobalConstant.MULTI_UPLOAD_FORMAT) {
        this.getBulkUploadFields(FccGlobalConstant.SUBPRODUCT_DEFAULT);
      }
    }
    if(this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS).value == FccGlobalConstant.MULTI_UPLOAD_FORMAT){
      this.form.get(FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE).setValue(this.form.get(FccGlobalConstant.UT_PAYROLL_TYPE).value.code);
    }
  }

  renderBasedOnUploadFormat(Fields) {
    Fields?.forEach(element => {
      if (this.form.get(FccGlobalConstant.UT_UPLOAD_FORMAT_OPTIONS).value == FccGlobalConstant.MULTI_UPLOAD_FORMAT) {
        this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      } else {
        this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      }
      this.form.get(element).updateValueAndValidity();
      this.form.updateValueAndValidity();
    });

  }

  onClickUtUploadFormatOptions(event: any) {
    if(event.value == FccGlobalConstant.SINGLE_UPLOAD_FORMAT){
        this.toggleFormFields(true, this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
        this.toggleRequired(true, this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
    }else{
      this.toggleFormFields(false, this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
      this.toggleRequired(false, this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
      this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setValue(null);
      this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).setErrors(null);
      this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).clearValidators();
      this.form.get(FccGlobalConstant.UT_PRODUCT_TYPE).updateValueAndValidity();
      this.form.updateValueAndValidity();
    }
    this.toggleFormFields(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS,FccGlobalConstant.UT_PAYROLL_TYPE]);
    this.toggleRequired(false, this.form, [FccGlobalConstant.LIST_OF_FIELDS,
    FccGlobalConstant.UT_PAYROLL_TYPE]);
    this.form.get(FccGlobalConstant.LIST_OF_FIELDS)[FccConstants.PARAMS][FccConstants.DATA] = [];
    this.clearFields([FccGlobalConstant.UT_PRODUCT_GROUP, FccGlobalConstant.UT_PRODUCT_TYPE,
    FccGlobalConstant.LIST_OF_FIELDS, FccGlobalConstant.UT_PAYROLL_TYPE,FccGlobalConstant.TEMPLATE_SUB_PRODUCT_CODE]);
    this.resetOptions(this.form, [FccGlobalConstant.UT_PRODUCT_TYPE]);
  }


  /**Request Object Creation Part */
  /**API MAPPING MODEL */
  buildApiModelReqObject(){
    const apiModelReqObject = {
      "productCode" : FccGlobalConstant.PRODUCT_UT,
      "subProductCode" : "",
      "tnxType" : "",
      "mode" : "",
      "subTnxTypeCode" : "",
      "option" : FccGlobalConstant.BULK_TEMPLATE_MAINTAINANCE,
      "category" : FccGlobalConstant.CUSTOMER_CSF
    };
    return apiModelReqObject;
  }

  buildRequestObject(mappingModel , actionType,option,mode,refId,referenceId,eventId,tnxId,tnxType,moduleName){
    const requestObj = this.adminService.buildRequestObject(mappingModel,actionType,
      FccGlobalConstant.BULK_TEMPLATE_MAINTAINANCE,mode,refId,referenceId,eventId,tnxId,
      tnxType,moduleName,FccGlobalConstant.PRODUCT_UT);
    return requestObj;
  }

  onFocusTemplateName(){
    this.onBlurTemplateName();
  }
  onBlurTemplateName() {
    const templateName = this.form.get('templateName').value;
    this.form.get('templateName').setValue(templateName.trim());
    const templateId = this.form.get('templateId').value;
    this.adminService.isTemplateNameExists(templateId, templateName).subscribe( res => {
      const jsonContent = res.body as string[];
      const isTemplateIdExists = jsonContent[`isTemplateIdExists`];
      if (isTemplateIdExists) {
        this.form.get('templateName').setErrors({ duplicateTemplateName: { templateName } });
        // this.hideNavigation();
      } else {
        if (this.commonService.isEmptyValue(this.form.get('templateName')?.errors)) {
          this.form.get('templateName').setErrors(null);
        }
        this.commonService.announceMission('no');
      }
    });
    
  }
  
}
