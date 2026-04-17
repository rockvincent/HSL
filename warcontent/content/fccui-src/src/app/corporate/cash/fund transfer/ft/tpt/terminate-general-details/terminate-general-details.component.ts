import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FCCFormGroup } from './../../../../../../base/model/fcc-control.model';
import { CommonService } from './../../../../../../common/services/common.service';
import { DashboardService } from './../../../../../../common/services/dashboard.service';
import { DropDownAPIService } from './../../../../../../common/services/dropdownAPI.service';
import { FormModelService } from './../../../../../../common/services/form-model.service';
import { SearchLayoutService } from './../../../../../../common/services/search-layout.service';
import { LeftSectionService } from './../../../../../../corporate/common/services/leftSection.service';
import { SaveDraftService } from './../../../../../../corporate/trade/lc/common/services/save-draft.service';
import { FormControlService } from './../../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { PrevNextService } from './../../../../../../corporate/trade/lc/initiation/services/prev-next.service';
import { UtilityService } from './../../../../../../corporate/trade/lc/initiation/services/utility.service';
import { FtTptProductService } from '../../services/ft-tpt-product.service';
import { CurrencyConverterPipe } from './../../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from './../../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FccTaskService } from './../../../../../../common/services/fcc-task.service';
import { MultiBankService } from './../../../../../../common/services/multi-bank.service';
import { FilelistService } from './../../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { ResolverService } from './../../../../../../common/services/resolver.service';
import { ProductMappingService } from './../../../../../../common/services/productMapping.service';
import { ProductStateService } from './../../../../../../corporate/trade/lc/common/services/product-state.service';
import { EventEmitterService } from './../../../../../../common/services/event-emitter-service';
import { TransactionDetailService } from './../../../../../../common/services/transactionDetail.service';
import { ConfirmationService } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FccGlobalConstantService } from './../../../../../../common/core/fcc-global-constant.service';
import { FccConstants } from './../../../../../../common/core/fcc-constants';
import { TptProductComponent } from '../tpt-product/tpt-product.component';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccGlobalConstant } from './../../../../../../common/core/fcc-global-constants';
import { PhrasesService } from './../../../../../../common/services/phrases.service';

@Component({
  selector: 'app-terminate-general-details',
  templateUrl: './terminate-general-details.component.html',
  styleUrls: ['./terminate-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: TerminateGeneralDetailsComponent }]
})
export class TerminateGeneralDetailsComponent extends TptProductComponent implements OnInit, OnDestroy {
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant('ftgeneralDetails')}`;
  contextPath: any;
  subProductCode: any;
  progressivebar: number;
  barLength: any;
  mode: any;
  tnxTypeCode: any;
  option: any;
  subTnxTypeCodeForTerminate = '61';
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService, protected phrasesService: PhrasesService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected ftTptProductService: FtTptProductService,
    protected multiBankService: MultiBankService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService,
    protected dashboardService: DashboardService) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
}
  ngOnDestroy(): void {
    this.stateService.setStateSection(FccConstants.FT_TPT_TERMINATE_GENERAL_DETAILS, this.form);
  }
  ngOnInit(): void {
    super.ngOnInit();
    this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.initializeFormGroup();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_TPT_TERMINATE_GENERAL_DETAILS);
    this.stateService.setStateSection(FccConstants.FT_TPT_TERMINATE_GENERAL_DETAILS, this.form);
    this.leftSectionService.progressBarData.subscribe(
    data => {
    this.progressivebar = data;
    }
    );
  }
  initializeFormGroup() {
    const sectionName = FccConstants.FT_TPT_TERMINATE_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    if(this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.FT_ENTITY)?.value)) {
      this.showField(FccGlobalConstant.FT_ENTITY, false);
    }
    this.multiBankService.getCustomerBankDetailsAPI(FccGlobalConstant.PRODUCT_FT,
      FccGlobalConstant.FT_TPT,
      FccGlobalConstant.REQUEST_INTERNAL).subscribe((result) => {
        if (result?.items?.length > 0) {
          result.items.forEach((item) => {
            if (item.entityShortName === this.form.get(FccGlobalConstant.FT_ENTITY)?.value && item.banks.length < 2) {
              this.showField(FccGlobalConstant.FT_BANK, false);
            }
          });
        }
    });
    if (this.subProductCode === FccGlobalConstant.FT_DOM) {
      this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    }
    this.form.get('recurringrecuronOptionsDummy')?.setValue(this.translateService.instant('recurringrecuronOptions_' +
    this.form.get('recurringrecuronOptions')?.value));
    if ((this.form.get('recurringftFrequency')?.value === FccGlobalConstant.MONTHLY ||
    this.form.get('recurringftFrequency')?.value === FccGlobalConstant.QUARTERLY)) {
      this.showField('recurringrecuronOptionsDummy', true);
    }
    this.form.get('transferTypeDummy')?.setValue(this.translateService.instant(this.form.get('transferType').value));
    this.form.get('subTransactionType')?.setValue(this.subTnxTypeCodeForTerminate);
    this.form.get('tnxAmt')?.setValue(this.form.get('ftAmt').value);
    if(this.form.get('remarks') && 
        this.commonService.isNonEmptyValue(this.form.get('remarks').value)) {
          this.form.get('remarks')[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
          this.form.get('remarks').value.length;
    }
    this.form.updateValueAndValidity();
  }

  showField(field: string, flag: boolean) {
    if (this.form.get(field)) {
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = flag;
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = flag;
      this.form.get(field)[FccGlobalConstant.PARAMS]['hidden'] = !flag;
    }
  }

  onClickPhraseIcon(_event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_FT, key, '', true);
  }
}
