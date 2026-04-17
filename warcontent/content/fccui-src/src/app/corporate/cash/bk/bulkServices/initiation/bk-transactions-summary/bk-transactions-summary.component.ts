import { BulkGeneralDetails } from './../../../../../../common/model/params-model';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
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
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { TransactionDetailService } from '../../../../../../common/services/transactionDetail.service';
import { ProductMappingService } from '../../../../../../common/services/productMapping.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FCCFormControl, FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { DashboardService } from '../../../../../../common/services/dashboard.service';
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { BkProductService } from '../../services/bk-product.service';
import { BkProductComponent } from '../bk-product/bk-product.component';
import { BulkMappingService } from '../../../../../../common/services/bulk-mapping.service';
import { ChildProductDetails } from '../../../../../../common/model/params-model';
import { Subscription } from 'rxjs';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import moment from 'moment';
import { ListDefService } from '../../../../../../common/services/listdef.service';
import { DatePipe } from '@angular/common';
import {
  ConfirmationDialogComponent
} from '../../../../../../../app/corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';


@Component({
  selector: 'app-bk-transactions-summary',
  templateUrl: './bk-transactions-summary.component.html',
  styleUrls: ['./bk-transactions-summary.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting : BkTransactionsSummaryComponent }]
})
export class BkTransactionsSummaryComponent extends BkProductComponent implements OnInit, OnDestroy {

  form: FCCFormGroup;
  module = `${this.translateService.instant('transactionsSummary')}`;
  contextPath: any;
  useOnChange = true;
  bulkRefId: string;
  bulktnxId: string;
  mode: string;
  tnxTypeCode: string;
  category : string;
  addTransactionPermission: any;
  refreshCardDetails$: Subscription;
  bankDetails: any;
  productCode: string;
  subProductCode: string;
  listdefName: string;
  selectedFtToMove: any = [];
  rowCount: number = 0;
  appliedFilters: number = 0;
  appliedFilters$: Subscription;
  @Output()
  childFormEventParams: EventEmitter<ChildProductDetails> = new EventEmitter<ChildProductDetails>();
  bkCashResponse: Subscription;
  selectedRowsFromTable$ : Subscription;
  moveToExistingBulkBln = false;
  checkboxPermissionBln = false;
  tableFilterChanges$ : Subscription;
  flag: boolean = false;
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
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
    protected corporateCommonService: CorporateCommonService,
    protected listService: ListDefService,protected datePipe: DatePipe) {

  super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
  searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, bkProductService );

}

  ngOnInit(flag?:boolean): void {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE) ? 
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE): '';
    this.commonService.referenceIdChange.subscribe((value) => {
      if (value) {
        this.initializeFormGroup(flag);
      }
    });

    this.refreshCardDetails$ = this.commonService.refreshBKCardDetails.subscribe((val) => {
      if(val) {
        setTimeout(() => {
          this.commonService.clearResponse();
          this.initializeFormGroup(flag);
          this.commonService.refreshBKCardDetails.next(false);
        });   
      }
    });
    this.selectedRowsFromTable$ = this.commonService.selectedRowsFromTable.subscribe((value) => {
      if(this.form && !this.commonService.moveToExistingBulk
          && this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE) {
        if (value !== null && value.length > 0){
          this.selectedFtToMove = value;
          this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = false;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = false;
        } else {
          this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
        }
        this.form.updateValueAndValidity();
      }
    });    

    this.tableFilterChanges$ = this.commonService.listdefCount.subscribe((value) => {
      if(value !== null && value == FccGlobalConstant.LENGTH_0 && 
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE){
        this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
      }
    });
  }

  initializeFormGroup(flag?: boolean) {
    const sectionName = FccConstants.BK_TRANSACTIONS_SUMMARY;
    this.form = this.stateService.getSectionData(sectionName);
    this.commonService.setSubProductCode(this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
      FccGlobalConstant.BK_PRODUCT_TYPE, false).subProductCode);
    this.bulktnxId = this.commonService.eventId ? this.commonService.eventId :
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID) ?
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID) :
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID); 
    const obj = {};
    obj[FccGlobalConstant.BULK_REF_ID] = this.commonService.referenceId;
    obj['bulk_tnx_id'] = this.bulktnxId;
    this.form.get(FccGlobalConstant.TRANSACTION_TABLE)[this.params]['listdefParams'].filterParams = obj;
    const productCode = FccGlobalConstant.PRODUCT_FT;
    this.mode = this.commonService.getQueryParametersFromKey('mode');
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey('tnxTypeCode');
    this.category = this.commonService.getQueryParametersFromKey('category');
    this.bulkRefId = this.commonService.referenceId;
   
    this.hideBannerDetails();
    if (!flag) {
      this.getTransactionDetails();
    }
    this.checkboxPermissionBln = this.getCheckboxPermission();
    if(this.transactionDetailService.bkSummarySub$){
      this.transactionDetailService.bkSummarySub$.unsubscribe();
    }
    this.transactionDetailService.bkSummarySub$ = 
    this.transactionDetailService.getBulkTransactionSummary(this.bulkRefId,this.bulktnxId,productCode).subscribe(responseData => {
      const responseObj = responseData.body;
      this.commonService.totalRecordInBulk.next(responseObj.totalFTRecordsView);
      const ftCardControl = this.form.get(FccConstants.BK_TRANSACTION_SUMMARY_DETAILS) as FCCFormControl;
      const cardData = this.productMappingService.getDetailsOfCardData(responseObj, ftCardControl,true);
      this.form.get(FccConstants.BK_TRANSACTION_SUMMARY_DETAILS)[this.params][this.options] = cardData;
      this.form.get(FccConstants.BK_TRANSACTION_SUMMARY_DETAILS)[this.params]['className'] = 'bk-ft-labelStyle';

      this.patchValueControl(this.form.get(FccConstants.TOTAL_FT_RECORDS), responseObj[FccConstants.TOTAL_FT_RECORDS_VIEW], this.form);
      this.patchValueControl(this.form.get(FccConstants.BK_TOTAL_AMT_CUR_CODE),
        responseObj[FccConstants.BK_TOTAL_AMT_CUR_CODE_VIEW], this.form);
      this.patchValueControl(this.form.get(FccConstants.BK_TOTAL_AMT),
        this.commonService.removeAmountFormatting(responseObj[FccConstants.BK_TOTAL_AMT_VIEW]), this.form);
      this.patchValueControl(this.form.get(FccConstants.BK_HIGHEST_AMT_CUR_CODE),
        responseObj[FccConstants.BK_HIGHEST_AMT_CUR_CODE_VIEW], this.form);
      this.patchValueControl(this.form.get(FccConstants.BK_HIGHEST_AMT),
        this.commonService.removeAmountFormatting(responseObj[FccConstants.BK_HIGHEST_AMT_VIEW]), this.form);

      const generalForm = this.stateService.getSectionData(FccConstants.BK_GENERAL_DETAILS);
      const subProductCode = generalForm.get(FccGlobalConstant.BK_PRODUCT_TYPE).value.subProductCode.toLowerCase();
      const productGrp = generalForm.get(FccGlobalConstant.BK_PRODUCT_GRP).value.code;
      const productCode = this.commonService.getQueryParametersFromKey('productCode').toLowerCase();


      if (productGrp == FccGlobalConstant.BULK_PAYRL){
        const emplPermission = this.commonService.getUserPermissionFlag('bk_payrl_txnlist_access_empl');
        const amtPermission = this.commonService.getUserPermissionFlag('bk_payrl_amount_access_exec');
        const execPermission = this.commonService.getUserPermissionFlag('bk_payrl_txnlist_access_exec');
        if (!(emplPermission && amtPermission && execPermission)) {
          this.form.get('addTransaction')[this.params][FccGlobalConstant.RENDERED] = false;
        }
      } else {
        const aPermission = this.commonService.getUserPermissionFlag(productCode+'_access');
        const bPermission = this.commonService.getUserPermissionFlag(productCode+'_'+subProductCode+'_access');
        if (!(aPermission && bPermission)) {
          this.form.get('addTransaction')[this.params][FccGlobalConstant.RENDERED] = false;
        }
      }
      const childSubProductCode = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_PRODUCT_TYPE, false).code;
     const applicantActNo = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_TRANSFER_FROM_ACT_NUMBER, false);
     const bkType = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_PRODUCT_GRP, false).code;
      const valueDate = moment(this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_TRANSFER_DATE, false)).format('DD-MMM-YY')?.toUpperCase();
      const bkEntity = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
          FccGlobalConstant.BK_ENTITY, false).shortName;
      if(this.transactionDetailService.eligibleSub$){
        this.transactionDetailService.eligibleSub$.unsubscribe();
      }
      this.transactionDetailService.eligibleSub$ = 
      this.transactionDetailService.getEligibleBulks(childSubProductCode, applicantActNo, bkType,
        bkEntity ? bkEntity : '', valueDate, this.bulkRefId).subscribe(responseData => {
        this.moveToExistingBulkBln = responseData?.body;
        this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = this.moveToExistingBulkBln;
          if (!responseData.body) {
            this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED]
             = this.moveToExistingBulkBln;
            this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params]['btndisable'] = true;
          } else if (this.checkboxPermissionBln) {
                if(this.form.get(FccConstants.TOTAL_FT_RECORDS).value > 0) {
                  this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] 
                  = this.moveToExistingBulkBln;
                  this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params]['btndisable'] = true;
                  this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params]['btndisable'] = true;
                } else {
                  this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
                }
          }else if(!this.checkboxPermissionBln){
              this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
              this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
            }
          this.form.updateValueAndValidity();
        });
      
      this.corporateCommonService.getValues(this.fccGlobalConstantService.corporateBanks).subscribe(response => {
        if(response.status === 200) {
          this.bankDetails = response.body;
            if(this.form && this.form.value && this.form.value[FccConstants.BK_TOTAL_AMT] 
              && this.form.value[FccConstants.BK_TOTAL_AMT_CUR_CODE] && response.body.shortName) {
              let amount;
              if(this.commonService.isnonEMptyString(this.form.get(FccConstants.BK_TOTAL_AMT).value)){
                amount = this.form.get(FccConstants.BK_TOTAL_AMT).value;
                amount = amount.replace(/,/g,'');
                amount = parseInt(amount).toString();
              }
              if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE){
                this.getCutoffTime(subProductCode,this.form.value[FccConstants.BK_TOTAL_AMT_CUR_CODE],amount, 
                  response.body.shortName);
              }
            }else{
              this.form.get(FccGlobalConstant.BK_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              this.form.get(FccGlobalConstant.BK_NOTE).setValue(null);
            }
          
        }
      });
    });
    this.commonService.checkBoxPermission.subscribe((val) => {
      if(!val && !this.commonService.moveToExistingBulk && this.checkboxPermissionBln &&
       this.form.get(FccConstants.TOTAL_FT_RECORDS).value > 0 &&
       this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE) {
        this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = this.moveToExistingBulkBln;
        this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params][FccGlobalConstant.RENDERED] = true;
      } else if(this.checkboxPermissionBln &&
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE){
        if(this.form.get(FccConstants.TOTAL_FT_RECORDS).value > 0) {
          this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = this.moveToExistingBulkBln;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params][FccGlobalConstant.RENDERED] = true;
        } else {
          this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
        }
      }
      this.form.updateValueAndValidity();
    });

    if (!this.checkboxPermissionBln) {
        this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
        this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[this.params][FccGlobalConstant.RENDERED] = false;
    }
    this.form.updateValueAndValidity();

    // Condition to check if no FT records added and if save completed
    // this.invokeChildFTComponent();

    this.commonService.totalRecordInBulk.subscribe((count) => {
      if(count) {
        this.form.get('transactionHeader')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      } else {
        this.form.get('transactionHeader')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
      this.form.updateValueAndValidity();
    });

    this.appliedFilters$ = this.commonService.advanceFilterArr.subscribe((val) => {
      this.appliedFilters = val && val.length ? val.length : 0;
    });
  }

  getCheckboxPermission(){
    if(this.form.get(FccGlobalConstant.TRANSACTION_TABLE)[this.params]['listdefParams'].checkBoxPermissionStatus &&
    this.commonService.getUserPermissionFlag(
    this.form.get(FccGlobalConstant.TRANSACTION_TABLE)[this.params]['listdefParams'].checkBoxPermissionNameStatus)){
      return true;
    }
    return false;
  }

  hideBannerDetails() {
    this.form.get('warnignBanner')[FccGlobalConstant.PARAMS]['message'] = '';
    this.form.get('warnignBanner')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('transactionTable')[FccGlobalConstant.PARAMS]['listdefParamsPreview']['errorRecord'] = false;
    this.form.get('warnignBanner').updateValueAndValidity();
  }

  getTransactionDetails() {
    if(this.bulktnxId && this.productCode) {
      const subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE) ? 
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE): this.subProductCode;
      const key = `${this.bulktnxId}_${this.productCode}_${subProductCode}`;
      if (!this.flag && !this.commonService.getResponse(key)) {
        this.flag = true;
        this.transactionDetailService.fetchTransactionDetails(this.bulktnxId, this.productCode,
          false, subProductCode, false, FccGlobalConstant.CODE_N, true).subscribe({
        next: (response) => {
          this.handleTransactionResponse(response);
          this.flag = false;
        },
        error: () => {
          this.flag = false;
        }
        });
      } else {
        const response = this.commonService.getResponse(key);
        if (!this.commonService.isEmptyValue(response)) {
          this.handleTransactionResponse(response);
        }
      }
    }
  }

  handleTransactionResponse(response: any) {
    const warningBanner = this.form.get('warnignBanner')[FccGlobalConstant.PARAMS];
    const transactionTable = this.form.get('transactionTable')[FccGlobalConstant.PARAMS]['listdefParamsPreview'];
    if (response?.body?.serverMessage) {
      warningBanner[FccGlobalConstant.RENDERED] = true;
      transactionTable['errorRecord'] = true;
      warningBanner['message'] = 'bkWarningBanner';
    } else {
      warningBanner['message'] = '';
      warningBanner[FccGlobalConstant.RENDERED] = false;
      transactionTable['errorRecord'] = false;
    }
    this.form.updateValueAndValidity();
  }

  invokeChildFTComponent(): void {
    this.onClickAddTransaction();
  }

  // This should trigger the FT child form
  // Child FT form params need to be passed as context to FT product component
  onClickAddTransaction(): void {

    const childProductCode = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                            FccGlobalConstant.BULK_CHILD_PRODUCT_CODE, false) as string;
    let childSubProductCode = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                              FccGlobalConstant.BULK_PRODUCT_TYPE, false);
    const bkSubProductCode = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                                FccGlobalConstant.BULK_SUB_PRODUCT_CODE, false);
    childSubProductCode = childSubProductCode.code as string;
    const bkEntity = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                      FccGlobalConstant.BK_ENTITY, false);
    const bkBank = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                      FccGlobalConstant.BK_BANK, false);
    const transferFrom = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                         FccGlobalConstant.BK_TRANSFER_FROM, false);
    const applicantActPAB = this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
                         FccGlobalConstant.BULK_PRE_APPROVED, false);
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
      applicantActPAB: applicantActPAB,
      bk_cur_code: transferFromCur,
      bkTransferFromActCurrency: transferFromActCur,
      bkTransferFromActNumber: transferFromActNum,
      bkTransferDate: bkTransferDate
    };
    this.bulkRefId = this.commonService.referenceId;
    this.bulktnxId = this.commonService.eventId;
    this.commonService.clearResponse();
    const auditPayload = {
      productCode: FccGlobalConstant.PRODUCT_BK,
      subProductCode: bkSubProductCode,
      operation: '',
      tnxtype: this.tnxTypeCode,
      mode: FccGlobalConstant.BULK_OPTION,
      listDefName: '',
      referenceId: this.bulkRefId,
      tnxId: this.bulktnxId,
      option: 'SCRATCH',
      action: 'InitBulkFTFromScratch'
    };
    this.auditCall(auditPayload);
    const childContainerParams : ChildProductDetails = {
    bulkRefId: this.bulkRefId,
    bulktnxId: this.bulktnxId,
    childProductCode: childProductCode,
    childSubProductCode: childSubProductCode,
    bkSubProductCode: bkSubProductCode,
    componentType: FccGlobalConstant.FT_PRODUCT_COMPONENT,
    mode: this.mode,
    tnxTypeCode: this.tnxTypeCode,
    category: this.category,
    parentComponent: FccGlobalConstant.BK_TRANSACTION_SUMMARY,
    action: FccGlobalConstant.ADD_BULK_OPERATION,
    bulkGeneralDetails: bkGeneralDetailsInfo
  };
    this.eventEmitterService.childContainerParams$.next(childContainerParams);
    this.commonService.setRemoveChildAttachmentsFlag(true);
  }

  auditCall(requestPayload: any) {
    this.commonService.audit(requestPayload).subscribe(() => {
      //eslint : no-empty-function
    });
  }

  ngOnDestroy(): void {
    if(this.commonService.isNonEmptyValue(this.refreshCardDetails$)){
      this.refreshCardDetails$.unsubscribe();
    }
    if(this.commonService.isNonEmptyValue(this.selectedRowsFromTable$)){
      this.selectedRowsFromTable$.unsubscribe();
    }
    if(this.commonService.isNonEmptyValue(this.tableFilterChanges$)){
      this.tableFilterChanges$.unsubscribe();
    }
    this.refreshCardDetails$.unsubscribe();
    if(this.appliedFilters$) {
      this.appliedFilters$.unsubscribe();
    }
    this.commonService.clearResponse();
    this.commonService.setSubProductCode(null);
  }

  getCutoffTime(subProductCode,currCode, amount, bankAbbvName) {
    const bulkrefId = 'bulkRefId';
    this.cashCommonDataService.getHolidayCutoff(currCode,amount,this.productCode, subProductCode?.toUpperCase(),bankAbbvName,
      this.bankDetails.timezone).subscribe((response)=>{
      let cutOffTime;
      if (response && response.time) {
        const timeZone = this.bankDetails.bankTimezone? this.bankDetails.bankTimezone : this.bankDetails.timezone;
        cutOffTime = response.time.split(':')
        .map((item) => item.length == 1 ? FccGlobalConstant.ZERO_STRING+item : item).join(':');
        this.form.get(FccGlobalConstant.BK_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get(FccGlobalConstant.BK_NOTE).setValue(`${this.translateService.instant(FccGlobalConstant.BK_NOTE,
        { cutOffTime:`${moment().tz(timeZone).
          format(FccGlobalConstant.DATE_FORMAT_1.toUpperCase())} ${cutOffTime}
          ${ moment().tz(timeZone).format('z') }` })}`);
      } else {
        this.form.get(FccGlobalConstant.BK_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get(FccGlobalConstant.BK_NOTE).setValue(null);
      }
      this.form.updateValueAndValidity();
    });
  }

  onClickMoveToNewBulk(event: any) {
    const dir = localStorage.getItem('langDir');
     const obj = {};
     const locaKey = 'locaKey';
     obj[locaKey] = FccGlobalConstant.BK_MOVE_TO_NEW;
     obj['headerField'] = `${this.translateService.instant('confirmation')}`;
   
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
       const mergeFts = [];
       this.selectedFtToMove.forEach(item => {
         mergeFts.push(item['ref_id']);
       });
       const requestObj = {};
       const common = 'common';
       const transaction = 'transaction';
       const commonRequestObj = {
         list_keys: mergeFts.join(','),
         merge_fts: mergeFts.join(','),
         destination_bulk_ref_id: '',
         destination_bulk_tnx_id: '',
         referenceid: this.bulkRefId,
         tnxid: this.bulktnxId,
         mode: FccGlobalConstant.DRAFT_OPTION,
         option: FccGlobalConstant.DEMERGE,
         operation: FccGlobalConstant.NEW,
         tnxtype: this.tnxTypeCode,
         screen: this.stateService.getScreenName(),
         category: FccGlobalConstant.CATEGORY_CASH
       };
       requestObj[common] = commonRequestObj;
       requestObj[transaction] = { "product_code": "BK" };
       this.commonService.persistFormDetails(requestObj).subscribe(res => {
         this.commonService.refreshBKCardDetails.next(true);
         this.commonService.refrehFTBulkTable.next(true);
         this.form.get(FccGlobalConstant.MOVE_TO_EXISITNG_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
          this.form.get(FccGlobalConstant.MOVE_TO_NEW_BULK)[FccGlobalConstant.PARAMS]['btndisable'] = true;
         this.commonService.showToasterMessage({
           life: 5000,
           key: 'tc',
           severity: 'success',
           summary: `${this.translateService.instant('success')}`,
           detail: `${this.translateService.instant(FccGlobalConstant.MOVE_BK_TOASTER,{ bkRefId: res.body.ref_id })}`
         });
       }, _err => {
         this.commonService.showToasterMessage({
           life: 20000,
           key: 'tc',
           severity: 'error',
           summary: this.translateService.instant('error'),
           detail: _err.error.message
         });
       });
    
     }
   });
   }
  onClickMoveToExistingBulk(data){
    const mergeFts = [];
      this.selectedFtToMove.forEach(item => {
        mergeFts.push(" "+item['ref_id']+" ");
      });
    const defaultFilterParams = {
      "bk_type" : this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_PRODUCT_GRP, false).code,
      "child_sub_product_code" :  this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_PRODUCT_TYPE, false).code,
      "applicant_act_no" : this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_TRANSFER_FROM_ACT_NUMBER, false),
      "current_bulk_ref_id" : this.bulkRefId,
      "value_date" : this.datePipe.transform(this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_TRANSFER_DATE, false),FccGlobalConstant.DATE_FORMAT_YYYY_MM_DD).toUpperCase(),
      "entity" : this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BK_ENTITY, false).shortName
    };
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    const header = `${this.translateService.instant(FccGlobalConstant.BK_LIST_ELIGIBLE_BULKS)}`;
    const transaction = 'transaction';
    const obj = {};
    const requestObj = {};
    const common = 'common';
    obj[FccConstants.PRODUCT_CODE] = this.productCode;
    obj[FccGlobalConstant.OPTION] = FccGlobalConstant.MOVE_TO_EXISITNG_BULK;
    obj[FccGlobalConstant.CATEGORY] = this.category;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.SELECTED_FT_LIST] = mergeFts;
    obj[FccGlobalConstant.DEFAULT_CRITERIA] = defaultFilterParams;
    obj[FccGlobalConstant.SHOW_CONFIRMATION_OVERLAY] = false;
    obj[FccGlobalConstant.MOVE_EXISTING_BULK] = true;
    this.commonService.moveToExistingBulk = true;
    const auditPayload = {
      productCode: FccGlobalConstant.PRODUCT_BK,
      subProductCode: this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS ,
        FccGlobalConstant.BULK_SUB_PRODUCT_CODE, false),
      operation: '',
      tnxtype: this.tnxTypeCode,
      mode: FccGlobalConstant.DRAFT_OPTION,
      listDefName: '',
      referenceId: this.bulkRefId,
      tnxId: this.bulktnxId,
      option: 'DE-MERGE',
      action: 'ListEligibleBKList'
    };
    this.auditCall(auditPayload);
    this.resolverService.getSearchData(header, obj);
    this.bkCashResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if(response){
        const commonRequestObj = {
          list_keys: mergeFts.join(','),
          merge_fts: mergeFts.join(','),
          destination_bulk_ref_id: response.responseData.destination_bulk_ref_id,
          destination_bulk_tnx_id: response.responseData.destination_bulk_tnx_id,
          tnxtype: FccGlobalConstant.TNX_TYPE_CODE_01,
          option: FccGlobalConstant.DEMERGE,
          mode: FccGlobalConstant.DRAFT_OPTION,
          operation: FccGlobalConstant.SAVE,
          referenceid: this.bulkRefId,
          tnxid: this.bulktnxId,          
          screen: this.stateService.getScreenName(),
          category: FccGlobalConstant.CATEGORY_CASH
        };
        const tnxObj = {
          [FccGlobalConstant.PRODUCTCODE]: FccGlobalConstant.PRODUCT_BK
        };
        requestObj[common] = commonRequestObj;
        requestObj[transaction] = tnxObj;
        this.commonService.persistFormDetails(requestObj).subscribe(res => {
          this.selectedFtToMove = [];
          this.commonService.refreshBKCardDetails.next(true);
          this.commonService.refrehFTBulkTable.next(true);
          this.commonService.showToasterMessage({
            life: 5000,
            key: 'tc',
            severity: 'success',
            summary: `${this.translateService.instant('success')}`,
            detail: `${this.translateService.instant(FccGlobalConstant.MOVE_EXISTING_BK_TOASTER,{ bkRefId: res.body.ref_id })}`
          });
        }, _err => {
          this.commonService.showToasterMessage({
            life: 20000,
            key: 'tc',
            severity: 'error',
            summary: this.translateService.instant('error'),
            detail: _err.error.message
          });
        });
      }
      
      
     });
  }

  
}

