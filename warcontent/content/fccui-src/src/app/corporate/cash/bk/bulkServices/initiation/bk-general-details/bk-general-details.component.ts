/* eslint-disable @typescript-eslint/no-unused-vars */
import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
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
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { BkProductService } from '../../services/bk-product.service';
import { BkProductComponent } from '../bk-product/bk-product.component';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { BulkMappingService } from '../../../../../../common/services/bulk-mapping.service';
import moment from 'moment';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { DatePipe } from '@angular/common';
import { AccountLookupService } from '../../../../../../common/services/accounts-lookup.service';
import { identity } from 'lodash';
import { Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FTCommonService } from '../../../../../../../app/corporate/cash/fund transfer/ft/services/ft-common.service';
import {
  ConfirmationDialogComponent
} from '../../../../../../../app/corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-bk-general-details',
  templateUrl: './bk-general-details.component.html',
  styleUrls: ['./bk-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: BkGeneralDetailsComponent }]
})
export class BkGeneralDetailsComponent extends BkProductComponent implements OnInit, OnDestroy, AfterViewInit {

  form: FCCFormGroup;
  module = `${this.translateService.instant('bkGeneralDetails')}`;
  contextPath: any;
  useOnChange = true;
  productCode: any;
  subProductCode: any;
  subscriptions: Subscription[] = [];
  dateError : any;
  category : any;
  bkCashSelectedTemplatedResponse: Subscription;
  bkCashResponse: Subscription;
  templateResponse: any;
  templateKey: string;
  bkNotifySubscription : Subscription;
  isCreateFrom = false;
  option : string;
  templPrevValue : string;
  blnAddEditFTTransactions : boolean = false;
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected ftCommonService:FTCommonService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected bkProductService: BkProductService,
    protected multiBankService: MultiBankService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected bulkMappingService: BulkMappingService,
    protected holidayCalendarService: HolidayCalendarService, public datepipe: DatePipe,
    protected accountLookupService: AccountLookupService) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, bkProductService);
    }

  ngOnInit(): void {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    this.initializeFormGroup();
    this.form.valueChanges.subscribe(change => {
      if(this.form.valid && this.form.get('bkProductGroup')[FccConstants.OPTIONS].length > 0){
        this.commonService.announceMission('no');
      } else {
        this.hideNavigation();
      }
    });
    this.commonService.bulkBankError.subscribe((value) => {
      if (value) {
        this.form.get(FccGlobalConstant.BK_BANK).setErrors({ bulkBankError: `${this.translateService.instant('bulkBankErrorMsg')}` });
        this.doReadOnlyFields(this.form,
          ['bkProductGroup', 'bkPayrollType', 'bkProductType', 'bkTransferFrom', 'bkTransferDate'], true);
        this.commonService.bulkBankError.next(false);
      }
    });

    this.commonService.referenceIdChange.subscribe((value) => {
      if (value && this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT) === FccGlobalConstant.PRODUCT_BK) {
        this.disableFields(this.form, [FccGlobalConstant.BK_ENTITY, FccGlobalConstant.BK_BANK,
        FccGlobalConstant.BK_PRODUCT_GRP, FccGlobalConstant.BULK_PAYROLL_TYPE,
         FccGlobalConstant.BK_PRODUCT_TYPE,FccGlobalConstant.BULK_PAB], true);
        this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS].readonly = true;
        this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= true;
        this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
        this.form.get(FccGlobalConstant.BK_TRANSFER_FROM_ICON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        
        if(this.form.get(FccGlobalConstant.BK_CUST_REFERENCE).value === null){
          this.form.get(FccGlobalConstant.BK_CUST_REFERENCE).setValue(value);
        }
      }
    });

    this.route.queryParams.subscribe((data) => {
      if (data && data.mode == FccGlobalConstant.VIEW_SCREEN) {
          const isPAB = this.form.get(FccGlobalConstant.BULK_PRE_APPROVED).value === FccGlobalConstant.CODE_Y ? 
          FccGlobalConstant.YES : FccGlobalConstant.NO;
          this.patchValueControl(this.form.get(FccGlobalConstant.BULK_PRE_APPROVED), isPAB, this.form);
          this.form.get(FccGlobalConstant.BULK_PRE_APPROVED)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true; 
        } else if((data && data.mode == 'DRAFT' && data.refId)
            || (data && data.mode === FccGlobalConstant.DRAFT_OPTION && data.option === FccGlobalConstant.TEMPLATE)) {
          this.bulkMappingService.loadProductGroup(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
          this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*', FccGlobalConstant.BK_PRODUCT_GRP,
          this.category);

        this.disableFields(this.form, [FccGlobalConstant.BK_ENTITY, FccGlobalConstant.BK_BANK,
          FccGlobalConstant.BK_PRODUCT_GRP, FccGlobalConstant.BK_PRODUCT_TYPE, FccGlobalConstant.BULK_PAYROLL_TYPE], true);
          this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS].readonly = true;
          this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= true;
          this.form.get(FccGlobalConstant.BK_TRANSFER_FROM)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
          this.form.get(FccGlobalConstant.BK_TRANSFER_FROM_ICON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('bkCreateFromOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
    });
    this.dateError = this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).errors;
    this.accountLookupService.fetchedAccountDetails.subscribe(data => {
      if(data){
        this.onOpenBkTransferDate();
      }
    });
    this.subscriptions.push(this.holidayCalendarService.holidaysList.subscribe(
      data => {
        if(data){
          this.onBlurBkTransferDate();
        }
      }));

    this.bkNotifySubscription = this.taskService.notifyTaskAfterSaveTnx$.subscribe(data => {
      if(data) {
        if (this.form && this.commonService.isNonEmptyField('removeLabel', this.form)) {
          this.form.get('removeLabel')[this.params]['rendered'] = false;
        }
        if(this.form && this.commonService.isNonEmptyField('removeLabelTemplate', this.form)) {
          this.form.get('removeLabelTemplate')[this.params]['rendered'] = false;
        }
      }
    });
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === FccGlobalConstant.TEMPLATE
        && this.mode !== FccGlobalConstant.DRAFT_OPTION && !this.form.get(FccGlobalConstant.TEMPLATE_NAME).value) {
      this.commonService.generateTemplateName(FccGlobalConstant.PRODUCT_BK).subscribe( res => {
        const jsonContent = res.body as string[];
        const templateName = jsonContent[FccGlobalConstant.TEMPLATE_NAME];
        this.form.get(FccGlobalConstant.TEMPLATE_NAME).setValue(templateName);
      });
    }

    this.eventEmitterService.childContainerParams$.subscribe((res) => {
      if(res) {
        this.onAddEditFTTransactions(true);
      }
    });

    this.eventEmitterService.removeChildView$.subscribe((res)=>{
      if(res) {
        this.onAddEditFTTransactions(false);
     }
    });

    this.eventEmitterService.editChildContainerEvent$.subscribe((data) => {
      if(data) {
       this.onAddEditFTTransactions(true);
      }
    });
    if(this.form.get('bkProductGroup').value.value === FccGlobalConstant.BULK_PAYRL){
      this.form.get('bkPayrollType')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('bkPayrollType')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = true;
    }
  }
  
  initializeFormGroup() {
    const sectionName = FccConstants.BK_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.patchValueControl(this.form.get(FccGlobalConstant.BULK_CHILD_PRODUCT_CODE),'FT',this.form);
    this.hideNavigation();
    this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.BK_ENTITY, FccGlobalConstant.BK_BANK);
    this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.BK_BANK, FccGlobalConstant.BK_ENTITY, false);
    this.form.updateValueAndValidity();
    if(this.commonService.isnonEMptyString(this.category)){
      this.bulkMappingService.getDropdownValues(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
        this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*', this.category);
    }
    this.form.get('applicationDate').setValue(new Date(this.commonService.getServerDate()));
    if(this.mode !== FccGlobalConstant.DRAFT_OPTION){
      this.templPrevValue = this.form.get(FccGlobalConstant.TEMPLATE_NAME).value;
    }
    if(this.commonService.isnonEMptyString(this.form.get('parentRef').value)) {
      this.form.get('parentRef')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    }
    if(this.form.get(FccGlobalConstant.BK_BULK_DETAILS) &&
       this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.BK_BULK_DETAILS).value)){
        this.form.get(FccGlobalConstant.BK_BULK_DETAILS)[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
        this.form.get(FccGlobalConstant.BK_BULK_DETAILS).value.length;
    }
  }

  onChangebkEntity(event: any) {
    this.resetFields(this.form,
      ['bkProductGroup', 'bkProductType', 'bkTransferFrom', 'bkTransferDate']);
    this.setRenderOnlyFields(this.form,
      ['bulkType', 'bkPayrollType'],
    false);
    this.resetOptions(this.form, ['bkProductGroup', 'bkProductType', 'bkPayrollType']);
    this.doReadOnlyFields(this.form,
      ['bkProductGroup', 'bkProductType', 'bkTransferDate'], false);
    this.form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    if (event?.value) {
      this.form.get(FccGlobalConstant.BK_ENTITY).setValue(event.value);
      this.form.get(FccGlobalConstant.BK_BANK)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
      this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.BK_BANK, FccGlobalConstant.BK_ENTITY, false);
      this.form.updateValueAndValidity();
      this.taskService.setTaskEntity(event.value);
      this.bulkMappingService.getDropdownValues(this.form, this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName);
    }
  }

  onChangeBank(event: any){
    this.resetFields(this.form,
      ['bkProductGroup', 'bkProductType', 'bkTransferFrom', 'bkTransferDate']);
    this.setRenderOnlyFields(this.form,
      ['bulkType', 'bkPayrollType'],
    false);
    this.resetOptions(this.form, ['bkProductGroup', 'bkProductType', 'bkPayrollType']);
    this.doReadOnlyFields(this.form,
      ['bkProductGroup', 'bkProductType', 'bkTransferDate'], false);
    this.form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    if (event?.value) {
      this.bulkMappingService.getDropdownValuesOnBankSelect(this.form, 
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
        this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*',
        event.value.shortName,this.category);
    }
  }

  onChangebkProductGroup(event: any){
    this.resetFields(this.form, ['bkProductType', 'bkPayrollType']);
    this.resetOptions(this.form, ['bkProductType', 'bkPayrollType']);
    this.setRenderOnlyFields(this.form,
      ['bulkType'],
    false);
    this.form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    if (event?.value && event.value.code !== 'PAYRL') {
      this.setRenderOnlyFields(this.form,
        ['bkPayrollType'],
        false);
      this.resetFields(this.form, ['bkTransferFrom', 'bkTransferDate']);
      this.bulkMappingService.getSubProductCode(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
        this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*',
        this.form.get('bkProductGroup').value);
    } else {
      this.setRenderOnlyFields(this.form,
        ['bkPayrollType'],
        true);
        this.resetFields(this.form, ['bkTransferFrom', 'bkTransferDate']);
        this.bulkMappingService.getPayrollType(this.form,
          this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
          this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*',
          this.form.get('bkProductGroup').value);
    }
  }

  onChangebkPayrollType(event: any){
    if (event?.value) {
      this.bulkMappingService.getPayrollSubProductCode(this.form,
        this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value) ?
        this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName : '*',
        this.form.get('bkProductGroup').value, this.form.get('bkPayrollType').value);
    }
  }

  onChangebkProductType(event: any){
    if (event?.value) {
      this.setRenderOnlyFields(this.form,
        ['bulkType'],
      true);
      this.form.get('bulkType').setValue(event.value.description);
      this.resetFields(this.form,
        ['bkTransferFrom', 'bkTransferDate']);
      this.form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      const bkProductType = this.dropdownAPIService.getDropDownFilterValueObj(
        this.form.get(FccGlobalConstant.BULK_PRODUCT_TYPE)['options'],
        FccGlobalConstant.BULK_PRODUCT_TYPE,this.form);
      this.patchValueControl(this.form.get(FccGlobalConstant.BULK_SUB_PRODUCT_CODE),bkProductType.value.subProductCode,
      this.form);
    } else {
      this.setRenderOnlyFields(this.form,
        ['bulkType'],
      false);
    }
  }

  onClickBkTransferFromIcons(_event: any) {
    this.cashCommonDataService.getBulkTransferFromLookup(this.form, FccGlobalConstant.BK_ENTITY,
      FccGlobalConstant.BK_BANK, this.form.get('bkProductType').value.subProductCode);
      this.commonService.setSubProductCode(this.form.get('bkProductType').value.subProductCode);
  }

  onKeyupBkTransferFromIcons(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs == FccGlobalConstant.LENGTH_13) {
      this.cashCommonDataService.getBulkTransferFromLookup(this.form, FccGlobalConstant.BK_ENTITY,
        FccGlobalConstant.BK_BANK, this.form.get('bkProductType').value.subProductCode);
    }
  }

  setRenderOnlyFields(form, ids: string[], flag) {
    ids.forEach((id) => {
      if(!flag){
        form.controls[id].setValue(null);
        form.controls[id].setErrors(null);
        form.controls[id].updateValueAndValidity();
      }
      this.patchFieldParameters(form.controls[id], { rendered: flag });
    });
  }                                                                                                  

  hideNavigation() {
    setTimeout(() => {
      const ele = document.getElementById('next');
      if(ele && this.isCreateFrom && this.commonService.isNonEmptyValue(this.commonService.referenceId)){
        this.commonService.announceMission('no');
      } else if (ele && !this.form.valid) {
        this.commonService.announceMission('yes');
      } else if(this.form.get('bkProductGroup')[FccConstants.OPTIONS].length === 0){
        this.commonService.announceMission('yes');
      } else if(this.blnAddEditFTTransactions){
        this.commonService.announceMission('yes');
      }else if (ele && this.form.valid) {
        this.commonService.announceMission('no');
      } else {
        this.hideNavigation();
      }
    }, FccGlobalConstant.LENGTH_500);
  }

  resetFields(form, ids: string[]){
    ids.forEach((id) => {
        form.controls[id].setValue(null);
        form.controls[id].setErrors(null);
        form.controls[id].updateValueAndValidity();
    });
  }

  resetOptions(form, ids: string[]){
    ids.forEach((id) => {
      this.patchFieldParameters(form.controls[id], { options: [] });
    });
  }

  doReadOnlyFields(form, ids: string[], flag){
    ids.forEach((id) => {
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = flag;
    });
  }

  disableFields(form, ids: string[], flag){
    ids.forEach((id) => {  
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = flag;
      form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = flag;
    });
  }

  fetchBankHolidays(){
    let currCode = null, bankAbbvName = null;
   
    if(this.form.get(FccGlobalConstant.BK_CUR_CODE) && 
    this.form.get(FccGlobalConstant.BK_CUR_CODE).value){
      currCode = this.form.get(FccGlobalConstant.BK_CUR_CODE).value;
    }

    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BK_ENTITY).value.label)){
      bankAbbvName = this.form.get(FccGlobalConstant.BK_BANK).value?.label;
    }
    const subProductCode = this.form.get(FccGlobalConstant.BULK_SUB_PRODUCT_CODE)?.value;
    this.holidayCalendarService.prepareHolidayList(this.productCode, subProductCode,currCode,null,bankAbbvName);
    this.setHolidayList(FccGlobalConstant.BK_TRANSFER_DATE);
    // this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).markAsDirty();
    // this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).markAsTouched();
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).updateValueAndValidity();
    // this.setHolidayList(FccGlobalConstant.FT_START_DATE);
    // this.form.get(FccGlobalConstant.FT_START_DATE).updateValueAndValidity();
  }

  setHolidayList(element: string) {
    const today = new Date();
    if(this.form.get(element)) {
      this.form.get(element)[FccGlobalConstant.PARAMS]['holidayList']
      = this.holidayCalendarService.holidayList;
      this.form.get(element)[FccGlobalConstant.PARAMS]['holidayTitleList']
      = this.holidayCalendarService.dateTooltipList;
      if(this.commonService.isNonEmptyValue(this.holidayCalendarService.timeperiod)) {
      this.form.get(element)[FccGlobalConstant.PARAMS]['maxDate']
      = new Date(new Date().setDate(today.getDate() + Number(this.holidayCalendarService.timeperiod)));
      }
    }
  }

  onOpenBkTransferDate(){
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).setErrors(null);
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).clearValidators();
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).updateValueAndValidity();
    this.fetchBankHolidays();
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.BK_TRANSFER_DATE);
  }
  
  onBlurBkTransferDate(){
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).setErrors(null);
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).clearValidators();
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).updateValueAndValidity();
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.BK_TRANSFER_DATE);
    if(this.dateError){
      this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).setErrors(this.dateError);
      this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).markAsTouched();
      this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).markAsDirty();
    }
  }

  onClickBkTransferDate(){
    if(this.dateError){
      this.dateError = null;
    }
    this.onBlurBkTransferDate();
    this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).updateValueAndValidity();
  }

  addFccValidation(validationError, validationField:string){
    if(this.commonService.isNonEmptyValue(validationError)){
      this.form.get(validationField).clearValidators();
      this.form.addFCCValidators(validationField, Validators.compose([() => validationError]), 0);
      this.form.get(validationField).updateValueAndValidity();
      this.form.get(validationField).markAsTouched();
      this.form.get(validationField).markAsDirty();
    }
  }

  ngAfterViewInit(): void {
    if (this.form && (this.dateError !== null || this.dateError !== undefined)) {
      const error = this.form.get(FccGlobalConstant.BK_TRANSFER_DATE)?.errors ?? {};
      if(this.dateError && JSON.stringify(error) === '{}'){
        this.form.get(FccGlobalConstant.BK_TRANSFER_DATE)?.setErrors(this.dateError);
      }
      if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE) 
        === FccGlobalConstant.DRAFT_OPTION){
        this.form.get(FccGlobalConstant.BK_TRANSFER_DATE)?.markAsTouched();
        this.form.get(FccGlobalConstant.BK_TRANSFER_DATE)?.markAsDirty();
      }
    }
  }

  ngOnDestroy(): void {
    if(this.subscriptions && this.subscriptions.length > 0) {
      this.subscriptions.forEach(sub => {
        if (sub) {
          sub.unsubscribe();
        }
      });
      this.dateError = null;
    }
    if(this.commonService.isNonEmptyValue(this.bkNotifySubscription)){
      this.bkNotifySubscription.unsubscribe();
    }
    if (this.form && this.form.get(FccGlobalConstant.BULK_PAB)) {
      this.commonService.setPABDetails(this.form.get(FccGlobalConstant.BULK_PAB)?.value 
      === FccGlobalConstant.CODE_Y);
    }
    this.eventEmitterService.editChildContainerEvent$.next(null);
    this.eventEmitterService.childContainerParams$.next(null);
    this.eventEmitterService.removeChildView$.next(null);
    this.commonService.setSubProductCode(null);
  }

  onClickBkCreateFromOptions(data: any){
    this.bulkMappingService.getDropdownValues(this.form, this.form.get(FccGlobalConstant.BK_ENTITY).value.shortName);
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    const params: any = {
      productCode: this.productCode,
      category: this.category,
      sectionName: FccConstants.BK_GENERAL_DETAILS
    }; 
    if(data.value === FccGlobalConstant.COPYFROM_BK) {
      params.value = data.value;
      params.title = FccGlobalConstant.EXISTING_BK_LIST;
      params.subProductCode = this.subProductCode;
      this.onClickCreateOptionButton(params);
    }else{
    params.value = data.value;
    params.title = FccGlobalConstant.TEMPLATE_BK_LIST;
    params.subProductCode = 'SUB';
    this.onClickCreateOptionButton(params);
    }
  }

  onClickCreateOptionButton(params) {
    const header = `${this.translateService.instant(params.title)}`;
    const obj = {};
    obj[FccConstants.PRODUCT_CODE] = this.productCode;
    obj[FccGlobalConstant.OPTION] = params.value;
    obj[FccGlobalConstant.SUB_PRODUCT_CODE] = params.subProductCode;
    obj[FccGlobalConstant.BUTTONS] = false;
    obj[FccGlobalConstant.CATEGORY] = this.category;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.DEFAULT_CRITERIA] = params.defaultFilterParams;
    this.resolverService.getSearchData(header, obj);
    this.form.get(FccGlobalConstant.BK_CREATE_FROM_OPTIONS).setValue('');
    this.bkCashResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response !== null) {
        this.resetFieldsForCopyFromTemplate();
        this.searchLayoutService.searchLayoutDataSubject.next(null);
        this.isCreateFrom = true;
        this.form.get(FccGlobalConstant.BK_TRANSFER_DATE).reset();
        this.form.get(FccGlobalConstant.BK_CUST_REFERENCE).reset();
        this.form.get(FccGlobalConstant.BK_BULK_DETAILS).reset();
        if(params.value === 'bkCopyFrom') { 
          params.referenceid = response.responseData['REF_ID'];
          params.tnxid = response.responseData['TNX_ID'];
          params.option = response.responseData['TNX_STAT_CODE'] === FccGlobalConstant.N005_ACCEPTED?
          FccGlobalConstant.REJECTED_STATUS :FccGlobalConstant.EXISTING;
          params.tnxtype = FccGlobalConstant.TNX_TYPE_CODE_01;
          params.productcode = FccGlobalConstant.PRODUCT_BK;
          params.eventID = response.responseData['TNX_ID'];
          params.isTemplate = false;
          this.enableDisableCreateFromOptions(params.value,true);
          this.commonService.getCopiedBulkData(params).subscribe(res => {
            this.commonService.putQueryParameters(FccGlobalConstant.TNXID,res.body[FccGlobalConstant.INST_TNX_ID]);
            this.commonService.putQueryParameters(FccGlobalConstant.REF_ID,res.body[FccGlobalConstant.CHANNELREF]);
            this.commonService.putQueryParameters(FccGlobalConstant.FORM_MODE,FccGlobalConstant.DRAFT_OPTION);
            this.ftCommonService.mapBKFormValues(params, res.body[FccGlobalConstant.INST_TNX_ID], response, this.form, res);
            this.form.updateValueAndValidity();
          },(error: HttpErrorResponse) => {
            this.enableDisableCreateFromOptions(params.value,false);
          });
          
        } else {
          params.productcode = FccGlobalConstant.PRODUCT_BK;
          params['subproductcode'] = response.responseData['SUB_PRODUCT_CODE'];
          params.templateid = response.responseData['TEMPLATE_ID'];
          params.option = params.value.toUpperCase();
          params.tnxtype = FccGlobalConstant.TNX_TYPE_CODE_01;
          params.eventID = response.responseData['TEMPLATE_ID'];
          params.isTemplate = true;
          this.enableDisableCreateFromOptions(params.value,true);
          this.commonService.getBkTemplateData(params).subscribe(res => {
            this.commonService.putQueryParameters(FccGlobalConstant.TNXID,res.body[FccGlobalConstant.INST_TNX_ID]);
            this.commonService.putQueryParameters(FccGlobalConstant.REF_ID,res.body[FccGlobalConstant.CHANNELREF]);
            this.commonService.putQueryParameters(FccGlobalConstant.FORM_MODE,FccGlobalConstant.DRAFT_OPTION);
            this.ftCommonService.mapBKFormValues(params, res.body[FccGlobalConstant.INST_TNX_ID], response, this.form,res);
            this.form.updateValueAndValidity();
          },(error: HttpErrorResponse) => {
            this.enableDisableCreateFromOptions(params.value,false);
          });
        }
      }
  });
  }

  enableDisableCreateFromOptions(optionValue,blnValue){
    if(this.option !== FccGlobalConstant.TEMPLATE){
      const opts = this.form?.get(FccGlobalConstant.BK_CREATE_FROM_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
      if( opts && opts.length > 0){
        opts.forEach(element => {
            if(element.value != optionValue){
              element.disabled = blnValue;
            }
        });
      }
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BK_CREATE_FROM_OPTIONS), { options: opts });
    }
  }

  onFocusRemoveLabelTemplate(){
    this.templateKey = FccGlobalConstant.TEMPLATEFROM_KEY;
    this.onClickRemoveLabel();
  }

  onClickRemoveLabel() {
    this.commonService.setParentReference(null);
    const dir = localStorage.getItem('langDir');
    const obj = {};
    const locaKey = 'locaKey';
    if (this.templateKey) {
      obj[locaKey] = this.templateKey;
      obj['headerField'] = `${this.translateService.instant('removeSelectedTemplate')}`;
    } else {
      obj[locaKey] = FccGlobalConstant.COPYFROM_BK_KEY;
      obj['headerField'] = `${this.translateService.instant('removeSelectedTransaction')}`;
    }
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      data: obj,
      header: obj['headerField'],
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir },
      dismissableMask: false,
      baseZIndex: 9000,
      autoZIndex: true,
      closeOnEscape: true
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'yes') {
        this.isCreateFrom = false;
        if (this.templateKey) {
          this.resetRemoveLabelTemplate();
        } else {
          this.resetFieldsForCopyFromTemplate();
        }
      }
      this.templateKey = null;
    });
  }

  resetRemoveLabelTemplate() {
    if(this.templateResponse){
      this.templateResponse.unsubscribe();
    }
    this.form.get('bkCreateFromOptions').setValue('');
    this.productStateService.clearState();
    this.formModelService.getFormModel(FccGlobalConstant.PRODUCT_BK).subscribe(modelJson => {
      this.productStateService.initializeProductModel(modelJson);
      this.productStateService.initializeState(FccGlobalConstant.PRODUCT_BK);
      this.productStateService.populateAllEmptySectionsInState();

      this.form = this.stateService.getSectionData(FccGlobalConstant.BK_GENERAL_DETAILS);
      if(this.option !== FccGlobalConstant.TEMPLATE){
        this.form.get('bkCreateFromOptions')[this.params]['rendered'] = true;
      }
      this.form.get('templateSelection')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabel')[this.params]['rendered'] = false;
      this.form.get('fetchedTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabelTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('fetchedTemplate').setValue('');
      this.form.get('bkCustomerReference').setValue('');
      this.form.get('bkBulkDetails').setValue('');
      this.form.get('bkCreateFromOptions').setValue('');
    });
    this.initializeFormGroup();
  }
  
  resetFieldsForCopyFromTemplate(): void {
    if(this.bkCashResponse) {
      this.bkCashResponse.unsubscribe();
    }
    this.productStateService.clearState();
    this.formModelService.getFormModel(FccGlobalConstant.PRODUCT_BK).subscribe(modelJson => {
      this.productStateService.initializeProductModel(modelJson);
      this.productStateService.initializeState(FccGlobalConstant.PRODUCT_BK);
      this.productStateService.populateAllEmptySectionsInState();
      this.form = this.stateService.getSectionData(FccGlobalConstant.BK_GENERAL_DETAILS);
      if(this.option !== FccGlobalConstant.TEMPLATE){
        this.form.get('bkCreateFromOptions')[this.params]['rendered'] = true;
      }
      this.form.get('referenceSelected')[this.params]['rendered'] = false;
      this.form.get('fetchedRefValue')[this.params]['rendered'] = false;
      this.form.get('removeLabel')[this.params]['rendered'] = false;
      this.form.get('fetchedRefValue').setValue('');
      this.form.get('bkCustomerReference').setValue('');
      this.form.get('bkBulkDetails').setValue('');
      this.form.get('bkCreateFromOptions').setValue('');
    });
    this.initializeFormGroup();
    this.form.valueChanges.subscribe(change => {
      if(this.form.valid && this.form.get('bkProductGroup')[FccConstants.OPTIONS].length > 0){
        this.commonService.announceMission('no');
      } else {
        this.hideNavigation();
      }
    });
  }

  onBlurTemplateName() {
    if (!this.form.get('templateName')[this.params][FccGlobalConstant.READONLY]) {
      const templateName = this.form.get('templateName').value;
      this.form.get('templateName').setValue(templateName.trim());
      this.commonService.isTemplateNameExists(templateName, FccGlobalConstant.PRODUCT_BK).subscribe( res => {
        const jsonContent = res.body as string[];
        const isTemplateIdExists = jsonContent[`isTemplateIdExists`];
        if (isTemplateIdExists && this.templPrevValue !== this.form.get('templateName').value) {
          this.form.get('templateName').setErrors({ duplicateTemplateName: { templateName } });
          this.hideNavigation();
        } else {
          if (this.commonService.isEmptyValue(this.form.get('templateName')?.errors)) {
            this.form.get('templateName').setErrors(null);
          }
          this.commonService.announceMission('no');
        }
      });
    }
  }


  onAddEditFTTransactions(blnValue){
    this.blnAddEditFTTransactions = blnValue;
    this.hideNavigation();
  }
}
