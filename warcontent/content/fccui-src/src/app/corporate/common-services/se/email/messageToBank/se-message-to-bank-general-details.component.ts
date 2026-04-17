import { Component, ElementRef, EventEmitter, OnInit, Output } from "@angular/core";
import { SeProductComponent } from "../initiation/se-product/se-product.component";
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { CommonService } from '../../../../../common/services/common.service';
import { EventEmitterService } from '../../../../../common/services/event-emitter-service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { TranslateService } from "@ngx-translate/core";
import { FilelistService } from './../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { PhrasesService } from '../../../../../common/services/phrases.service';
import { FccGlobalConstantService } from "../../../../../common/core/fcc-global-constant.service";
import { SearchLayoutService } from "../../../../../common/services/search-layout.service";
import { TransactionDetailService } from "../../../../../common/services/transactionDetail.service";
import { FormModelService } from "../../../../../common/services/form-model.service";
import { DialogService, DynamicDialogRef } from "primeng/dynamicdialog";
import { ProductMappingService } from "../../../../../common/services/productMapping.service";
import { ResolverService } from "../../../../../common/services/resolver.service";
import { ConfirmationService } from "primeng";
import { CustomCommasInCurrenciesPipe } from "../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe";
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CurrencyConverterPipe } from "../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe";
import { SeProductService } from "../services/se-product.service";
import { FileHandlingService } from "../../../../../common/services/file-handling.service";
import { MultiBankService } from "../../../../../common/services/multi-bank.service";
import { DropDownAPIService } from "../../../../../common/services/dropdownAPI.service";
import { CorporateCommonService } from '../../../../../corporate/common/services/common.service';
import { FccTaskService } from "../../../../../common/services/fcc-task.service";
import { CodeDataService } from "../../../../../common/services/code-data.service";
import { FccGlobalConstant } from "../../../../../common/core/fcc-global-constants"; 
import { Validators } from "@angular/forms";
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';

@Component({
    selector: 'app-se-message-to-bank-general-details',
  templateUrl: './se-message-to-bank-general-details.component.html',
  styleUrls: ['./se-message-to-bank-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: SeMessageTopBankGeneralDetailsComponent }]
})
export class SeMessageTopBankGeneralDetailsComponent extends SeProductComponent implements OnInit {
    @Output() messageToEmit = new EventEmitter<string>();

    form: FCCFormGroup;
    module = `${this.translateService.instant('seMessageToBankGeneralDetails')}`;
    refId: any;
    tnxId: any;
    option: any;
    subTnxTypeCode: any;
    actReqCode : any;
    productCode: any;
    subProductCode: any;
    tnxTypeCode: any;
    actionReqCode: any;
    custRefLength: any;
    customerInstructionText = 'customerInstructionText';
    enteredCharCounts = 'enteredCharCount';
    sectionName = 'seMessageToBankGeneralDetails';
    transactionData: any;
    
    constructor(protected commonService: CommonService, protected stateService: ProductStateService,
        protected eventEmitterService: EventEmitterService, protected translateService: TranslateService,
        public uploadFile: FilelistService, protected phrasesService: PhrasesService,
        public fccGlobalConstantService: FccGlobalConstantService, protected elementRef: ElementRef,
        protected searchLayoutService: SearchLayoutService, protected transactionDetailService: TransactionDetailService,
        protected formModelService: FormModelService,
        protected dialogService: DialogService, protected productMappingService: ProductMappingService,
        protected resolverService: ResolverService, protected confirmationService: ConfirmationService,
        protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
        protected dialogRef: DynamicDialogRef, protected currencyConverterPipe: CurrencyConverterPipe,
        protected seProductService: SeProductService, protected fileHandlingService: FileHandlingService,
        protected multiBankService: MultiBankService, protected dropdownAPIService: DropDownAPIService,
        protected taskService: FccTaskService, protected corporateCommonService: CorporateCommonService,
        protected codeDataService: CodeDataService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
        searchLayoutService, utilityService, resolverService, uploadFile, dialogRef, currencyConverterPipe, seProductService);
}

    ngOnInit(): void {
        super.ngOnInit();
        this.contextPath = this.fccGlobalConstantService.contextPath;
        this.refId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
        this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
        this.tnxId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.tnxId);
        this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
        this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
        this.subTnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE);
        this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
        this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
        
        if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
            this.actionReqCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.ACTION_REQUIRED_CODE);
        }

        this.initializeFormGroup();
        this.commonService.loadDefaultConfiguration().subscribe(response => {
            if (response) {
                this.custRefLength = response.customerReferenceTradeLength;
                this.form.addFCCValidators('customerReference', Validators.maxLength(this.custRefLength), 0);
                this.form.addFCCValidators('beneficiaryReference', Validators.maxLength(this.custRefLength), 0);
            }
        });

        if (this.commonService.referenceId === undefined) {
            sessionStorage.removeItem(FccGlobalConstant.idempotencyKey);
        }
    }

    initializeFormGroup() {
        const sectionName = this.sectionName;
        this.form = this.stateService.getSectionData(sectionName);
        this.commonService.formatForm(this.form);
        this.form.get('applicantName')[this.params]['rendered'] = false;
        
        if(this.commonService.isEmptyValue(this.form.get('applicantEntity').value)) {
            this.form.get('applicantName')[this.params]['rendered'] = true;
            this.form.get('applicantEntity')[this.params]['rendered'] = false;
        }

        if(this.commonService.isEmptyValue(this.form.get('subTopic').value)) {
            this.form.get('subTopic')[this.params]['rendered'] = false;
        }
        
        this.setCustomerInstructionState();
    }
    
    onBlurCustomerInstructionText() {
      this.updateNarrativeCount();
      this.commonService.validateCustomerInstructionTextAreaCount(this.form);
    }
    
    onKeyupCustomerInstructionText() {
      this.onBlurCustomerInstructionText();
    }
    
    onFocusCustomerInstructionText() {
      this.onBlurCustomerInstructionText();
    }

    setCustomerInstructionState() {
        if (this.tnxId) {
            this.transactionDetailService.fetchTransactionDetails(
              this.getTnxId(), this.productCode, false, this.subProductCode).subscribe(response => {
                const responseObj = response.body;
                if (responseObj) {
                  this.transactionData = responseObj;
                  this.updateCustomerInstructions();
                  this.updateNarrativeCount();
                }
              });
          } else {
            this.form.get(this.customerInstructionText).setValue('');
          }
    }

    updateCustomerInstructions() {
        if (this.transactionData && this.transactionData.free_format_text) {
          if (this.mode === FccGlobalConstant.DRAFT_OPTION || this.commonService.isnewEventSaved) {
            this.form.get(this.customerInstructionText).setValue(this.transactionData.free_format_text.text);
          } else if (!this.commonService.isnewEventSaved) {
            this.form.get(this.customerInstructionText).setValue('');
          }
        }
      }

    getTnxId() {
        let fetchTnxID = this.tnxId;
        if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
          return fetchTnxID;
        }
        if (this.commonService.isnewEventSaved && this.commonService.eventId) {
          fetchTnxID = this.commonService.eventId;
        } else if (!this.commonService.isnewEventSaved) {
          fetchTnxID = this.tnxId;
        }
        return fetchTnxID;
      }

    updateNarrativeCount() {
        if (this.form.get(this.customerInstructionText) && this.form.get(this.customerInstructionText).value) {
          const count = this.commonService.counterOfPopulatedData(this.form.get(this.customerInstructionText).value);
          this.form.get(this.customerInstructionText)[this.params][this.enteredCharCounts] = count;
        }
      }

    saveFormOject() {
        this.stateService.setStateSection('seMessageToBankGeneralDetails', this.form);
    }

    onClickPhraseIcon(event: any, key: any) {
        this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_SE, key);
    }
}