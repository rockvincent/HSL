import { CountryList } from './../../../../../../common/model/countryList';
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
import { Mt103ProductComponent } from './../mt103-product/mt103-product.component';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccGlobalConstant } from './../../../../../../common/core/fcc-global-constants';
import { PhrasesService } from './../../../../../../common/services/phrases.service';
import { StructuredAddressService } from '../../../../../common/services/structured-address.service';

@Component({
  selector: 'app-mt103-terminate-general-details',
  templateUrl: './mt103-terminate-general-details.component.html',
  styleUrls: ['./mt103-terminate-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: Mt103TerminateGeneralDetailsComponent }]
})
export class Mt103TerminateGeneralDetailsComponent extends Mt103ProductComponent implements OnInit, OnDestroy {
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant('ftmt103generalDetails')}`;
  contextPath: any;
  progressivebar: number;
  barLength: any;
  mode: any;
  rendered = FccGlobalConstant.RENDERED;
  params = FccGlobalConstant.PARAMS;
  tnxTypeCode: any;
  option: any;
  subTnxTypeCodeForTerminate = '61';
  beneregex: any;
  beneIdValidationRegex: any;
  isLEIEnabled: any;
  LEIValidationRegex: any;
  notifyBeneMaxEmailCount: any;
  isAttachmentVisible: any;
  isInterBankVisible: any;
  isChargeAccVisible: any;
  productCode: string;
  configLoaded: boolean = false;
  isStructuredAddressEnabled: any;
  applicantFullAddressValue: string;
  applicantBankFullAddressValue: string;
  countryList: CountryList;
  // countryList: any;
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
    protected dashboardService: DashboardService,
    protected structuredAddressService: StructuredAddressService,
    ) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
}

  ngOnDestroy(): void {
    this.stateService.setStateSection(FccConstants.FT_MT103_TERMINATE_GENERAL_DETAILS, this.form);
    this.structuredAddressService.enableStructuredAddress = null;
  }
  ngOnInit(): void {
    super.ngOnInit();
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.structuredAddressService.enableStructuredAddress = response.enableStructuredAddressCash;
        this.isLEIEnabled = response.enableLei;
        this.notifyBeneMaxEmailCount = response.notifyBeneMaxEmailCount;
        this.isAttachmentVisible = response.isCashAttachmentVisible;
        this.isInterBankVisible = response.mt103InterBankDisplay;
        this.isChargeAccVisible = response.mt103ChargeAccShow;
      }
    });
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.initializeFormGroup();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_MT103_TERMINATE_GENERAL_DETAILS);
    this.leftSectionService.progressBarData.subscribe(
    data => {
    this.progressivebar = data;
    }
    );
  }

  initializeFormGroup() {
    const sectionName = FccConstants.FT_MT103_TERMINATE_GENERAL_DETAILS;
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.form = this.stateService.getSectionData(sectionName);

    if(this.structuredAddressService.enableStructuredAddress) {
      this.structuredAddressService.hideClubbedAddress(this.form, FccGlobalConstant.FT_BENEFICIARY);
      this.structuredAddressService.hideClubbedAddress(this.form, FccGlobalConstant.FT_Beneficiary_BANK);
      this.getFullAddressFields();
    } else {
      this.getClubbedFields();
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.FT_BENEFICIARY);
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.FT_Beneficiary_BANK);
    }
    this.clubAmount();
    FccGlobalConstant.TERMINATE_FIELDS.forEach(fieldName => {
      const control = this.form.get(fieldName);
      if (control && this.commonService.isEmptyValue(control.value)) {
        control[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
    });
    if(this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.FT_ENTITY)?.value)) {
      this.showField(FccGlobalConstant.FT_ENTITY, false);
    }
    this.handleChargeOptions();
    this.multiBankService.getCustomerBankDetailsAPI(FccGlobalConstant.PRODUCT_FT,
      FccGlobalConstant.FT_MT103,
      FccGlobalConstant.REQUEST_INTERNAL).subscribe((result) => {
        if (result?.items?.length > 0) {
          result.items.forEach((item) => {
            if (item.entityShortName === this.form.get(FccGlobalConstant.FT_ENTITY)?.value && item.banks.length < 2) {
              this.showField(FccGlobalConstant.FT_BANK, false);
            }
          });
        }
    });

    if(this.form.get(FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE)?.value === 'Y'){
      this.handleRecurringFields();
      }
      else{
        this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[this.params][FccGlobalConstant.LABEL]
        = this.translateService.instant('processingDate');
        this.form.get(FccGlobalConstant.RECURRING_TRANSFER)[this.params][this.rendered] = false;
      }
    if(this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE)?.value === 'Y'){
      this.form.get(FccGlobalConstant.BENE_EMAIL_1)[this.params][this.rendered] = true;
      }
      else{
        this.form.get(FccGlobalConstant.BENE_EMAIL_1)[this.params][this.rendered] = false;
      }

    this.form.updateValueAndValidity();
    window.scroll(0,0);
    if(this.form.get(FccGlobalConstant.RECURRING_FREQUENCY)?.value){
      this.form.get(FccGlobalConstant.RECURRING_FREQUENCY).setValue(this.getTitleCaseFrequency());
    }
    this.form.get(FccGlobalConstant.RECURRING_OPTIONS_DUMMY)?.setValue(this.translateService.instant('recurringrecuronOptions_' +
    this.form.get(FccGlobalConstant.RECURRING_OPTIONS)?.value));
    if ((this.form.get(FccGlobalConstant.RECURRING_FREQUENCY)?.value === FccGlobalConstant.MONTHLY ||
    this.form.get(FccGlobalConstant.RECURRING_FREQUENCY)?.value === FccGlobalConstant.QUARTERLY)) {
      this.showField(FccGlobalConstant.RECURRING_OPTIONS_DUMMY, true);
    }
    this.form.get(FccGlobalConstant.TRANSFER_TYPE_DUMMY)?.setValue(
      this.translateService.instant(this.form.get(FccGlobalConstant.TRANSFER_TYPE).value));
    this.form.get(FccGlobalConstant.SUB_TRANSACTOIN_TYPE)?.setValue(this.subTnxTypeCodeForTerminate);
    this.form.get(FccGlobalConstant.TNX_AMT)?.setValue(this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value);
    if(this.form.get(FccGlobalConstant.REMARKS) &&
        this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.REMARKS).value)) {
          this.form.get(FccGlobalConstant.REMARKS)[FccGlobalConstant.PARAMS][FccGlobalConstant.ENTERED_CRAR_COUNT] =
          this.form.get(FccGlobalConstant.REMARKS).value.length;
    }
    this.form.updateValueAndValidity();
  }

  handleChargeOptions(){
    if(this.form.get(FccGlobalConstant.FT_CHARGE_OPTION)?.value === FccGlobalConstant.CHARGE_SHA){
      this.form.get(FccGlobalConstant.FT_CHARGE_OPTION).setValue(this.translateService.instant('chargeOptions_01'));
    }
    else if(this.form.get(FccGlobalConstant.FT_CHARGE_OPTION)?.value === FccGlobalConstant.CHARGE_OUR){
      this.form.get(FccGlobalConstant.FT_CHARGE_OPTION).setValue(this.translateService.instant('chargeOptions_02'));
    }
    else if(this.form.get(FccGlobalConstant.FT_CHARGE_OPTION)?.value === FccGlobalConstant.CHARGE_BEN){
      this.form.get(FccGlobalConstant.FT_CHARGE_OPTION).setValue(this.translateService.instant('chargeOptions_03'));
    }
  }

  getTitleCaseFrequency(){
    const val = this.form.get(FccGlobalConstant.RECURRING_FREQUENCY).value;
    return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
  }

  handleRecurringFields(){
    this.form.get(FccGlobalConstant.TRANSFER_DATE)[this.params][this.rendered] = false;
  }

  clubAmount(){
    const amtDelimiter = ' ';
    if(this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value.indexOf(amtDelimiter) === -1){
    const val = this.form.get(FccGlobalConstant.FT_CURRCODE).value + amtDelimiter + this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
    this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setValue(val);
    }
  }

  showField(field: string, flag: boolean) {
    if (this.form.get(field)) {
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = flag;
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = flag;
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.HIDDEN] = !flag;
    }
  }

  onClickPhraseIcon(_event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_FT, key, '', true);
  }

  handleCountryCode(prefix, address) {
    this.commonService.getCountries().subscribe(data => {
      this.countryList = data;
      let val = '';
      address.forEach(ele => {
        if(ele){
        if(this.commonService.isNonEmptyField(prefix.concat(ele), this.form)) {
          if(ele == FccGlobalConstant.COUNTRY){
            val = this.form.get(prefix.concat(ele)).value;
            if (this.countryList) {
              const country = this.countryList.countries.find(task => task.alpha2code === val);
              if (country) {
                val = country.name;
                this.form.get(prefix.concat(ele)).setValue(val);
              }
            }
          }
        }
      }
    });
    });
  }

  getClubbedFields(){
      this.form.get(FccGlobalConstant.BENEFICIARY_FULL_ADD)[this.params][this.rendered] = false;
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_FULL_ADD)[this.params][this.rendered] = false;
      this.form.get(FccGlobalConstant.INTERMEDIARY_BANK_FULL_ADD)[this.params][this.rendered] = false;
      this.handleCountryCode(FccGlobalConstant.FT_BENEFICIARY, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.handleCountryCode(FccGlobalConstant.FT_Beneficiary_BANK, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.handleCountryCode(FccGlobalConstant.FT_INTERMEDIARY_BANK, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.applicantFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_BENEFICIARY, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_CLUBBED_ADD).setValue(this.applicantFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_Beneficiary_BANK, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_CLUBBED_ADD).setValue(this.applicantBankFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_INTERMEDIARY_BANK, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.INTERMEDIARY_BANK_CLUBBED_ADD).setValue(this.applicantBankFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.BENEFICIARY_BANK_BRANCH, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_BRANCH_ADD).setValue(this.applicantBankFullAddressValue);
  }
  getFullAddressFields(){
      this.form.get(FccGlobalConstant.INTERMEDIARY_BANK_CLUBBED_ADD)[this.params][this.rendered] = false;
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_CLUBBED_ADD)[this.params][this.rendered] = false;
      this.form.get(FccGlobalConstant.BENEFICIARY_CLUBBED_ADD)[this.params][this.rendered] = false;
      this.handleCountryCode(FccGlobalConstant.FT_BENEFICIARY, FccGlobalConstant.STRUCTURED_ADD_FIELDS);
      this.handleCountryCode(FccGlobalConstant.FT_Beneficiary_BANK, FccGlobalConstant.STRUCTURED_ADD_FIELDS);
      this.handleCountryCode(FccGlobalConstant.FT_INTERMEDIARY_BANK, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.applicantFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_BENEFICIARY, FccGlobalConstant.STRUCTURED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_FULL_ADD).setValue(this.applicantFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_Beneficiary_BANK, FccGlobalConstant.STRUCTURED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_FULL_ADD).setValue(this.applicantBankFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.FT_INTERMEDIARY_BANK, FccGlobalConstant.STRUCTURED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.INTERMEDIARY_BANK_FULL_ADD).setValue(this.applicantBankFullAddressValue);
      this.applicantBankFullAddressValue =
      this.structuredAddressService.getClubbedFieldData(
        this.form, FccGlobalConstant.BENEFICIARY_BANK_BRANCH, FccGlobalConstant.CLUBBED_ADD_FIELDS);
      this.form.get(FccGlobalConstant.BENEFICIARY_BANK_BRANCH_ADD).setValue(this.applicantBankFullAddressValue);
  }

}
