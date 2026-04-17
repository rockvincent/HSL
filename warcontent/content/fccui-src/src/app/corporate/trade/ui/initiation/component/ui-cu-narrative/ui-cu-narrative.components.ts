import { FccGlobalConstant } from './../../../../../../common/core/fcc-global-constants';
import { TranslateService } from '@ngx-translate/core';
import { FCCFormGroup } from './../../../../../../base/model/fcc-control.model';
import { Component, Input, OnInit } from '@angular/core';
import { UiProductComponent } from '../ui-product/ui-product.component';
import { CommonService } from '../../../../../../common/services/common.service';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { ProductStateService } from '../../../../../../corporate/trade/lc/common/services/product-state.service';
import { Validators } from '@angular/forms';
import { FccBusinessConstantsService } from './../../../../../../common/core/fcc-business-constants.service';
import { LcConstant } from '../../../../../../corporate/trade/lc/common/model/constant';
import { PhrasesService } from '../../../../../../common/services/phrases.service';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { UtilityService } from '../../../../lc/initiation/services/utility.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { CurrencyConverterPipe } from './../../../../lc/initiation/pipes/currency-converter.pipe';
import { UiProductService } from '../../../services/ui-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { NarrativeService } from './../../../../lc/initiation/services/narrative.service';

@Component({
  selector: 'app-ui-cu-narrative',
  templateUrl: './ui-cu-narrative.components.html',
  styleUrls: ['./ui-cu-narrative.components.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: UiCuNarrativeComponent }]
})
export class UiCuNarrativeComponent extends UiProductComponent implements OnInit {

  module = ``;
  form: FCCFormGroup;
  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  constant = new LcConstant();
  params = this.constant.params;
  allowedCharCount = this.constant.allowedCharCount;
  enteredCharCounts = this.constant.enteredCharCounts;
  maxlength = this.constant.maximumlength;
  enteredCharCount = 'enteredCharCount';
  modeOfTransmission;
  swiftZChar;
  option: any;
  count: any;
  constructor(protected translateService: TranslateService, protected eventEmitterService: EventEmitterService,
              protected stateService: ProductStateService, protected commonService: CommonService,
              protected phrasesService: PhrasesService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
              protected searchLayoutService: SearchLayoutService, protected resolverService: ResolverService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected uiProductService: UiProductService,
              protected narrativeService: NarrativeService) {
              super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
                searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, uiProductService);
}

  ngOnInit(): void {
    this.initializeFormGroup();
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, ['cuNarrativeUndertakingTermsAndConditions', 'cuNarrativeUnderlyingTransactionDetails'], false);
      this.form.get('cuNarrativeUndertakingTermsAndConditions').clearValidators();
      this.form.get('cuNarrativeUnderlyingTransactionDetails').clearValidators();
      this.form.updateValueAndValidity();
    }
  }

  initializeFormGroup() {
    const form = this.parentForm.controls[this.controlName];
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swiftZChar = response.swiftZChar;
      }
    });
    if (form !== null) {
      this.form = form as FCCFormGroup;
    }
    this.modeOfTransmission = this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired)
    .get('advSendMode').value;
    if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
      this.form.get('cuNarrativeUndertakingTermsAndConditions').clearValidators();
      this.form.get('cuNarrativeUnderlyingTransactionDetails').clearValidators();
      this.form.get('cuNarrativePresentationInstructions').clearValidators();
      if (this.modeOfTransmission !== FccBusinessConstantsService.SWIFT) {
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.allowedCharCount] = '9750';
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.maxlength] = '9750';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.allowedCharCount] = '3250';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.maxlength] = '3250';
        this.form.get('cuNarrativePresentationInstructions')[this.params][this.allowedCharCount] = '6500';
        this.form.get('cuNarrativePresentationInstructions')[this.params][this.maxlength] = '6500';
        this.form.get('cuNarrativeUndertakingTermsAndConditions').clearValidators();
        this.form.get('cuNarrativeUnderlyingTransactionDetails').clearValidators();
        this.form.get('cuNarrativePresentationInstructions').clearValidators();
      } else {
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.allowedCharCount] = '9750';
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.maxlength] = '9750';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.allowedCharCount] = '3250';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.maxlength] = '3250';
        this.form.get('cuNarrativePresentationInstructions')[this.params][this.allowedCharCount] = '6500';
        this.form.get('cuNarrativePresentationInstructions')[this.params][this.maxlength] = '6500';
        this.form.addFCCValidators('cuNarrativeUndertakingTermsAndConditions', Validators.pattern(this.swiftZChar), 0);
        this.form.addFCCValidators('cuNarrativeUnderlyingTransactionDetails', Validators.pattern(this.swiftZChar), 0);
        this.form.addFCCValidators('cuNarrativePresentationInstructions', Validators.pattern(this.swiftZChar), 0);
      }
    }
  }

  onClickPhraseIcon(event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_BG, key, '', true);
  }

  onBlurCuNarrativeUndertakingTermsAndConditions() {
    this.onFocusCuNarrativeUndertakingTermsAndConditions();
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryField(this.form, 'cuNarrativeUndertakingTermsAndConditions', false);
      this.form.get('cuNarrativeUndertakingTermsAndConditions').clearValidators();
      if (this.modeOfTransmission !== FccBusinessConstantsService.SWIFT) {
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.allowedCharCount] = '9750';
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.maxlength] = '9750';
      }
      else {
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.allowedCharCount] = '9750';
        this.form.get('cuNarrativeUndertakingTermsAndConditions')[this.params][this.maxlength] = '9750';
        this.form.addFCCValidators('cuNarrativeUndertakingTermsAndConditions', Validators.pattern(this.swiftZChar), 0);
      }
      this.form.get('cuNarrativeUndertakingTermsAndConditions').updateValueAndValidity();
    }
  }

  onKeyupCuNarrativeUndertakingTermsAndConditions() {
    this.onFocusCuNarrativeUndertakingTermsAndConditions();
  }

  onFocusCuNarrativeUndertakingTermsAndConditions() {
    if(this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS)) {
      this.updateCuNarrativeUndertakingTermsAndConditions();
    }
    if (this.modeOfTransmission === FccBusinessConstantsService.SWIFT) {
      this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS,
         Validators.pattern(this.swiftZChar), 0);
      this.form.controls.cuNarrativeUndertakingTermsAndConditions?.markAsDirty();
      this.form.controls.cuNarrativeUndertakingTermsAndConditions?.markAsTouched();
      this.form.controls.cuNarrativeUndertakingTermsAndConditions?.updateValueAndValidity();
      }
  }

  updateCuNarrativeUndertakingTermsAndConditions() {
    if (this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS).value) {
      const text = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS).value;
      const cols = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS)[this.params]['cols'];
      this.count = this.commonService.counterOfPopulatedData(text, cols);
      this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS)[this.params][this.enteredCharCounts] = this.count;
    }
    this.validateCuNarrativeUndertakingTermsAndConditionsAreaCount();
  }

  validateCuNarrativeUndertakingTermsAndConditionsAreaCount() {
    const count = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS)[this.params][this.enteredCharCounts];
    const length = this.narrativeService.getNarrativeTextUndertakingAreaCount();
    if(count > length) {
      const validationError = {	maxlength: { actualLength: count, requiredLength: length } };
      this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS,
         Validators.compose([() =>validationError]), 0);
      this.form.controls.cuNarrativeUndertakingTermsAndConditions.setErrors({ maxlength: true });
      this.form.controls.cuNarrativeUndertakingTermsAndConditions.markAsDirty();
      this.form.controls.cuNarrativeUndertakingTermsAndConditions.markAsTouched();
      this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS).updateValueAndValidity();
    } else {
      this.form.controls.cuNarrativeUndertakingTermsAndConditions.setErrors(null);
      this.form.controls.cuNarrativeUndertakingTermsAndConditions.clearValidators();
    }

    this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERTAKING_TERMS_AND_CONDITIONS).updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onBlurCuNarrativeUnderlyingTransactionDetails() {
    this.onFocusCuNarrativeUnderlyingTransactionDetails();
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryField(this.form, 'cuNarrativeUnderlyingTransactionDetails', false);
      this.form.get('cuNarrativeUnderlyingTransactionDetails').clearValidators();
      if (this.modeOfTransmission !== FccBusinessConstantsService.SWIFT) {
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.allowedCharCount] = '3250';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.maxlength] = '3250';
      }
      else {
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.allowedCharCount] = '3250';
        this.form.get('cuNarrativeUnderlyingTransactionDetails')[this.params][this.maxlength] = '3250';
        this.form.addFCCValidators('cuNarrativeUnderlyingTransactionDetails', Validators.pattern(this.swiftZChar), 0);
      }
      this.form.get('cuNarrativeUnderlyingTransactionDetails').updateValueAndValidity();
    }
  }

  onKeyupCuNarrativeUnderlyingTransactionDetails() {
    this.onFocusCuNarrativeUnderlyingTransactionDetails();
  }

  onFocusCuNarrativeUnderlyingTransactionDetails() {
    if(this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS)) {
      this.updateCuNarrativeUnderlyingTransactionDetails();
    }
    if (this.modeOfTransmission === FccBusinessConstantsService.SWIFT) {
    this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS, Validators.pattern(this.swiftZChar), 0);
    this.form.controls.cuNarrativeUnderlyingTransactionDetails?.markAsDirty();
    this.form.controls.cuNarrativeUnderlyingTransactionDetails?.markAsTouched();
    this.form.controls.cuNarrativeUnderlyingTransactionDetails?.updateValueAndValidity();
    }
  }

  updateCuNarrativeUnderlyingTransactionDetails() {
    if (this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS).value) {
      const text = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS).value;
      const cols = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS)[this.params]['cols'];
      this.count = this.commonService.counterOfPopulatedData(text, cols);
      this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS)[this.params][this.enteredCharCounts] = this.count;
    }
    this.validateCuNarrativeUnderlyingTransactionDetailsAreaCount();
  }

  validateCuNarrativeUnderlyingTransactionDetailsAreaCount() {
    const count = this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS)[this.params][this.enteredCharCounts];
    const length = this.narrativeService.getNarrativeUnderlyingTransactionDetailsAreaCount();
    if(count > length) {
      const validationError = {	maxlength: { actualLength: count, requiredLength: length } };
      this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS,
         Validators.compose([() =>validationError]), 0);
      this.form.controls.cuNarrativeUnderlyingTransactionDetails.setErrors({ maxlength: true });
      this.form.controls.cuNarrativeUnderlyingTransactionDetails.markAsDirty();
      this.form.controls.cuNarrativeUnderlyingTransactionDetails.markAsTouched();
    } else {
      this.form.controls.cuNarrativeUnderlyingTransactionDetails.setErrors(null);
      this.form.controls.cuNarrativeUnderlyingTransactionDetails.clearValidators();
    }

    this.form.get(FccGlobalConstant.CU_NARRATIVE_UNDERLYING_TRANSACTION_DETAILS).updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onBlurCuNarrativePresentationInstructions() {
    this.onFocusCuNarrativePresentationInstructions();
  }

  onKeyupCuNarrativePresentationInstructions() {
    this.onFocusCuNarrativePresentationInstructions();
  }

  onFocusCuNarrativePresentationInstructions() {
    if(this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS)) {
      this.updateCuNarrativePresentationInstructions();
    }
    if (this.modeOfTransmission === FccBusinessConstantsService.SWIFT) {
      this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS, Validators.pattern(this.swiftZChar), 0);
      this.form.controls.cuNarrativePresentationInstructions?.markAsDirty();
      this.form.controls.cuNarrativePresentationInstructions?.markAsTouched();
      this.form.controls.cuNarrativePresentationInstructions?.updateValueAndValidity();
      }
  }

  updateCuNarrativePresentationInstructions() {
    if (this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS).value) {
      const text = this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS).value;
      const cols = this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS)[this.params]['cols'];
      this.count = this.commonService.counterOfPopulatedData(text, cols);
      this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS)[this.params][this.enteredCharCounts] = this.count;
    }
    this.validateCuNarrativePresentationInstructionsAreaCount();
  }

  validateCuNarrativePresentationInstructionsAreaCount() {
    const count = this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS)[this.params][this.enteredCharCounts];
    const length = this.narrativeService.getNarrativePresentationInstructionsAreaCount();
    if(count > length) {
      const validationError = {	maxlength: { actualLength: count, requiredLength: length } };
      this.form.addFCCValidators(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS,
         Validators.compose([() =>validationError]), 0);
      this.form.controls.cuNarrativePresentationInstructions.setErrors({ maxlength: true });
      this.form.controls.cuNarrativePresentationInstructions.markAsDirty();
      this.form.controls.cuNarrativePresentationInstructions.markAsTouched();
    } else {
      this.form.controls.cuNarrativePresentationInstructions.setErrors(null);
      this.form.controls.cuNarrativePresentationInstructions.clearValidators();
    }
    this.form.get(FccGlobalConstant.CU_NARRATIVE_PRESENTATION_INSTRUCTIONS).updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  ngAfterViewInit() {
    this.onFocusCuNarrativeUndertakingTermsAndConditions();
    this.onFocusCuNarrativeUnderlyingTransactionDetails();
    this.onFocusCuNarrativePresentationInstructions();
  }

  ngOnDestroy() {
    this.parentForm.controls[this.controlName] = this.form;
  }

}
