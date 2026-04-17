import { BkProductComponent } from '../bk-product/bk-product.component';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { Component, Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../../../../../common/services/common.service';
import { FormModelService } from '../../../../../../common/services/form-model.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../../../trade/lc/common/services/product-state.service';
import { SaveDraftService } from '../../../../../trade/lc/common/services/save-draft.service';
import { FormControlService } from '../../../../../trade/lc/initiation/services/form-control.service';
import { PrevNextService } from '../../../../../trade/lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../../../trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from '../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { TransactionDetailService } from '../../../../../../common/services/transactionDetail.service';
import { ProductMappingService } from '../../../../../../common/services/productMapping.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { DashboardService } from '../../../../../../common/services/dashboard.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { BkProductService } from '../../services/bk-product.service';
import { BulkUploadMappingService } from '../../../../../../common/services/bulk-upload-mapping.service';
import { Subscription } from 'rxjs';
import { AdminCommonService } from '../../../../services/admin-common.service';

@Component({
  selector: 'app-bu-general-details',
  templateUrl: './bu-general-details.component.html',
  styleUrls: ['./bu-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: BuGeneralDetailsComponent }]
})
export class BuGeneralDetailsComponent extends BkProductComponent {
  option: string;
  contextPath: any;
  productCode: any;
  form: FCCFormGroup;
  module = `${this.translateService.instant('buGeneralDetails')}`;
  mode: any;
  useOnChange = true;
  bulkUploadFileFormat: any = '';
  hiddenControls = ['fileEncrypted', 'fileName', 'amendAble', 'formatType', 'mapCode', 'formatName',
  'uploadFileType', 'applicationDate', 'format', 'productType', 'payrollType'];
  entitySelection$ : Subscription;
  category: any;
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService,
    protected translate: TranslateService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected multiBankService: MultiBankService,
    protected corporateCommonService: CorporateCommonService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected renderer: Renderer2, public bkProductService: BkProductService,
    protected bulkUploadMappingService: BulkUploadMappingService, protected adminCommonService : AdminCommonService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, bkProductService);
  }
  ngOnInit(): void {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    const sectionName = FccConstants.BU_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    if (this.mode !== FccGlobalConstant.VIEW) {
      this.hideControls(this.form, this.hiddenControls, true);
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        const bulkUploadFileFormat = response.BulkUploadFileFormat;
        this.bulkUploadFileFormat = bulkUploadFileFormat?.includes(FccGlobalConstant.BU_STANDARD_BULK_UPLOAD_FRMT) ?
          FccGlobalConstant.BU_STANDARD_BULK_UPLOAD_FRMT : bulkUploadFileFormat?.includes(FccGlobalConstant.BU_FLEXI_BULK_UPLOAD_FRMT) ? 
           FccGlobalConstant.BU_FLEXI_BULK_UPLOAD_FRMT : FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT;
        this.commonService.bulkUploadFileFormat = this.bulkUploadFileFormat;
        this.renderFieldsBasedOnFormat();
      }
    });
    this.entitySelection$ = this.commonService.entitySelection.subscribe(res=>{
      if(res){
        this.bulkUploadMappingService.getDropdownValues(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
            this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
            this.bulkUploadFileFormat);
      }
    });
    this.form.updateValueAndValidity();
    this.initialiseFormGroup();
  }

  renderFieldsBasedOnFormat(){
    if (this.bulkUploadFileFormat == FccGlobalConstant.BU_FLEXI_BULK_UPLOAD_FRMT) {
      this.toggleRequired(false,this.form,[FccGlobalConstant.BU_PRODUCT_TYPE,FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS]);
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.BU_PRODUCT_TYPE,FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS,
        FccGlobalConstant.BU_UPLOAD_FORMAT], false);
    } else if (this.bulkUploadFileFormat == FccGlobalConstant.BU_STANDARD_BULK_UPLOAD_FRMT) {
      this.form.get(FccGlobalConstant.BU_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.toggleRequired(false,this.form,[FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS]);
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS,
        FccGlobalConstant.BU_UPLOAD_FORMAT], false);
    }else{
      this.form.get(FccGlobalConstant.BU_PRODUCT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS,
        FccGlobalConstant.BU_UPLOAD_FORMAT], true);
      this.toggleRequired(true,this.form,[FccGlobalConstant.BU_UPLOAD_FORMAT_OPTIONS]);
    }
  }

  onClickBuUploadFormatOptions(event: any) {
    this.resetValues(this.form,[FccGlobalConstant.BU_PRODUCT_GROUP]);
    if(event.value == FccGlobalConstant.SINGLE_UPLOAD_FORMAT){
        this.toggleFormFields(true, this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
        this.toggleRequired(true, this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
    }else{
      this.toggleFormFields(false, this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
      this.toggleRequired(false, this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
    }
    this.toggleFormFields(false, this.form, [FccGlobalConstant.BU_PAYROLL_TYPE]);
    this.toggleRequired(false, this.form, [FccGlobalConstant.BU_PAYROLL_TYPE]);
    this.resetOptions(this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
    this.bulkUploadMappingService.getDropdownValues(this.form, 
      this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
    this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
    this.bulkUploadFileFormat);
  }

  initialiseFormGroup() {
    this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.BU_ENTITY, FccGlobalConstant.BU_BANK);
    this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.BU_BANK, FccGlobalConstant.BU_ENTITY, false);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    this.form.updateValueAndValidity();
  }

  onChangebuEntity(event) {
    this.resetFields(this.form,
      [FccGlobalConstant.BU_PRODUCT_GROUP, FccGlobalConstant.BU_PRODUCT_TYPE]);
    this.setRenderOnlyFields(this.form, [FccGlobalConstant.BU_PAYROLL_TYPE], false);
    this.resetOptions(this.form, [FccGlobalConstant.BU_PRODUCT_GROUP, 
      FccGlobalConstant.BU_PRODUCT_TYPE, FccGlobalConstant.BU_PAYROLL_TYPE]);
    this.doReadOnlyFields(this.form, [FccGlobalConstant.BU_PRODUCT_GROUP, FccGlobalConstant.BU_PRODUCT_TYPE], false);
    if (event?.value) {
      this.form.get(FccGlobalConstant.BU_ENTITY).setValue(event.value);
      this.form.get(FccGlobalConstant.BU_BANK)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
      this.bulkUploadMappingService.getDropdownValues(this.form, this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName,
    this.bulkUploadFileFormat);
      this.form.updateValueAndValidity();
    }
  }

  onChangebuProductType(event: any) {
    if(event && event.value) {
      this.form.get('productType').setValue(event.value?.code);
      if(event && event.value && event.value.productAttributes) {
        this.updateFormDetails(event);
      }
      this.getUploadTemplateList();
      this.form.updateValueAndValidity();
    }
  }

  onChangebuProductGroup(event: any) {
    this.resetFields(this.form, [FccGlobalConstant.BU_PRODUCT_TYPE, FccGlobalConstant.BU_PAYROLL_TYPE]);
    this.resetOptions(this.form, [FccGlobalConstant.BU_PRODUCT_TYPE, FccGlobalConstant.BU_PAYROLL_TYPE]);
    if(this.form.get('buUploadFormatOptions').value != 'Multi'){
      if (event?.value && event.value.code !== FccGlobalConstant.BULK_PAYRL) {
        this.setRenderOnlyFields(this.form,
          [FccGlobalConstant.BU_PAYROLL_TYPE],
          false);
        this.bulkUploadMappingService.getSubProductCode(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
            this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
          this.form.get(FccGlobalConstant.BU_PRODUCT_GROUP).value);
      } else {
        const renderPayrollField = (this.bulkUploadFileFormat == FccGlobalConstant.BU_STANDARD_BULK_UPLOAD_FRMT) ? true : 
        (this.bulkUploadFileFormat == FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT 
          && (this.form.get('buUploadFormatOptions').value == FccGlobalConstant.SINGLE_UPLOAD_FORMAT)) ? true : false;
        this.setRenderOnlyFields(this.form,
          [FccGlobalConstant.BU_PAYROLL_TYPE],
          renderPayrollField);
        this.toggleRequired(renderPayrollField, this.form, [FccGlobalConstant.BU_PAYROLL_TYPE]);
        this.bulkUploadMappingService.getPayrollType(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
            this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
          this.form.get(FccGlobalConstant.BU_PRODUCT_GROUP).value);
      }
    } else {
      this.toggleRequired(false, this.form, [FccGlobalConstant.BU_PRODUCT_TYPE]);
    }
    if(event && event.value && event.value.productAttributes) {
      this.updateFormDetails(event);
    }
    if(this.form.get('buUploadFormatOptions').value == 'Multi'){
      this.getUploadTemplateList();
    }
  }

  updateFormDetails(event) {
    if(event && event.value && event.value.productAttributes) {
      const attributes = event.value.productAttributes;
      this.form.get('fileTypePermission').setValue(attributes.file_type_permission);
      this.form.get('overrideDuplicateRef').setValue(attributes.override_duplicate_reference);
      this.form.get('fileEncrypted').setValue(attributes.file_encrypted);
      this.form.get('amendAble').setValue(attributes.amendable);
      this.form.get('formatType').setValue(attributes.format_type);
      this.form.get('mapCode').setValue(attributes.map_code);
      this.form.get('formatName').setValue(attributes.format_name);
      this.form.get('uploadFileType').setValue(attributes.file_type_description);
      this.form.get('format').setValue(this.bulkUploadFileFormat.toUpperCase());
      this.form.get('payrollType').setValue(attributes.payroll_type);
      this.form.get('productType').setValue(attributes.product_type);
      this.form.updateValueAndValidity();
    }
  }

  onChangebuPayrollType(event: any) {
    if (event?.value) {
      this.bulkUploadMappingService.getPayrollSubProductCode(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
          this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
        this.form.get(FccGlobalConstant.BU_PRODUCT_GROUP).value, this.form.get(FccGlobalConstant.BU_PAYROLL_TYPE).value);
      this.toggleFormFields(true,this.form,[FccGlobalConstant.BU_PRODUCT_TYPE]);
    }
  }

  getUploadTemplateList(){
    const uploadTemplateList = [];
    const mode = this.form.get('buUploadFormatOptions').value;
    const productCode = FccGlobalConstant.PRODUCT_UT;
    const bkType = this.form.get(FccGlobalConstant.BU_PRODUCT_GROUP).value;
    let subProductCode = '*';
    if(this.form.get(FccGlobalConstant.BU_PRODUCT_TYPE).value){
      subProductCode = this.form.get(FccGlobalConstant.BU_PRODUCT_TYPE).value.code;
    } else if (this.form.get('buUploadFormatOptions').value === 'Multi' && 
      bkType.code == 'PAYRL'){
      subProductCode = bkType.productAttributes.payroll_type;
    }
    const entity = this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
    this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*';
    let bankName = '';
    if(this.form.get('Bank').value){
      bankName = this.form.get('Bank').value.shortName;
    } else if(this.commonService.loggedInUserData['body']){
      bankName = this.commonService.loggedInUserData['body']['parentBankShortName'];
    } else {
      bankName = this.commonService.loggedInUserData['parentBankShortName'];
    }
    this.adminCommonService.getUploadTemplateList(mode , productCode , subProductCode,entity,bankName,bkType.code).subscribe(res=>{
      if(res){
        res.body?.forEach(responseValue => {
          const eventData: { label: string; value: any } = {
              label: this.commonService.decodeHtml(responseValue?.templateName),
              value: {
                  label: this.commonService.decodeHtml(responseValue?.templateName),
                  value: this.commonService.decodeHtml(responseValue?.templateID),
              }
          };
          uploadTemplateList.push(eventData);
      });
        this.commonService.bulkUploadTemplateList = uploadTemplateList;
        this.commonService.uploadTemplateList.next(uploadTemplateList);
      }
    });
  }

  onChangeBank(event: any) {
    this.resetFields(this.form, [FccGlobalConstant.BU_PRODUCT_GROUP, FccGlobalConstant.BU_PRODUCT_TYPE]);
    this.setRenderOnlyFields(this.form, [FccGlobalConstant.BU_PAYROLL_TYPE], false);
    this.resetOptions(this.form, [FccGlobalConstant.BU_PRODUCT_GROUP, 
      FccGlobalConstant.BU_PRODUCT_TYPE, FccGlobalConstant.BU_PAYROLL_TYPE]);
    this.doReadOnlyFields(this.form,
      [FccGlobalConstant.BU_PRODUCT_GROUP, FccGlobalConstant.BU_PRODUCT_TYPE], false);
    if (event?.value) {
      this.bulkUploadMappingService.getDropdownValuesOnBankSelect(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BU_ENTITY).value) ?
          this.form.get(FccGlobalConstant.BU_ENTITY).value.shortName : '*',
        event.value.shortName,this.bulkUploadFileFormat);
    }
  }

  resetFields(form, ids: string[]) {
    ids.forEach((id) => {
      form.controls[id].setValue(null);
      form.controls[id].setErrors(null);
      form.controls[id].updateValueAndValidity();
    });
  }

  setRenderOnlyFields(form, ids: string[], flag) {
    ids.forEach((id) => {
      if (!flag) {
        form.controls[id].setValue(null);
        form.controls[id].setErrors(null);
        form.controls[id].updateValueAndValidity();
      }
      this.patchFieldParameters(form.controls[id], { rendered: flag });
    });
  }

  resetOptions(form, ids: string[]) {
    ids.forEach((id) => {
      this.patchFieldParameters(form.controls[id], { options: [] });
    });
  }

  doReadOnlyFields(form, ids: string[], flag) {
    ids.forEach((id) => {
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = flag;
    });
  }

  hideControls(form, ids: string[], flag) {
    ids.forEach((id) => {
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = !flag;
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = !flag;
    });
  }

  disableFields(form, ids: string[], flag) {
    ids.forEach((id) => {
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = flag;
    });
  }

  ngOnDestroy(): void {
    if(this.entitySelection$){
      this.entitySelection$.unsubscribe();
    }
    if(this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.BU_PAYROLL_TYPE).value)){
      this.form.get(FccGlobalConstant.BU_PAYROLL_TYPE).setValue(null);
      this.form.get(FccGlobalConstant.BU_PAYROLL_TYPE).setErrors(null);
    }
  }
}


