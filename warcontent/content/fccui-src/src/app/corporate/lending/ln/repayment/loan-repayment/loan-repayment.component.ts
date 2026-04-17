import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DialogService, DynamicDialogRef } from 'primeng';
import { ConfirmationService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { InterestDetailsPopupComponent } from '../../../bk/initiation/interest-details-popup/interest-details-popup.component';
import { RepaymentSchedulePopupComponent } from '../../../bk/initiation/repayment-schedule-popup/repayment-schedule-popup.component';
import { FCCFormGroup } from './../../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from './../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from './../../../../../common/core/fcc-global-constants';
import { CodeDataService } from './../../../../../common/services/code-data.service';
import { CommonService } from './../../../../../common/services/common.service';
import { DropDownAPIService } from './../../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from './../../../../../common/services/event-emitter-service';
import { MultiBankService } from './../../../../../common/services/multi-bank.service';
import { ResolverService } from './../../../../../common/services/resolver.service';
import { SearchLayoutService } from './../../../../../common/services/search-layout.service';
import { SessionValidateService } from './../../../../../common/services/session-validate-service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { LnProductComponent } from './../../../../lending/ln/initiation/ln-product/ln-product.component';
import { ProductStateService } from './../../../../trade/lc/common/services/product-state.service';
import { CurrencyConverterPipe } from './../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from './../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from './../../../../trade/lc/initiation/services/filelist.service';
import { UtilityService } from './../../../../trade/lc/initiation/services/utility.service';
import { LendingCommonDataService } from './../../../common/service/lending-common-data-service';
import { FacilityDetailsService } from './../../initiation/services/facility-details.service';
import {
  ConfirmationDialogComponent
} from './../../../../trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';


@Component({
  selector: 'app-loan-repayment',
  templateUrl: './loan-repayment.component.html',
  styleUrls: ['./loan-repayment.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: LoanRepaymentComponent }]
})
export class LoanRepaymentComponent extends LnProductComponent implements OnInit, AfterViewInit {


  form: FCCFormGroup;
  module = `${this.translateService.instant('loanRepayment')}`;
  applDate: any;
  intialOutstandingAmt: any;
  iso: any;
  maturityDate: any;
  dateFormat: any;
  repricingDate: any;
  dateRequestParams: any = {};
  subscriptionArray: Subscription[] = [];
  facilityID: any;
  lnRefID: any;
  corporateReferenceValueList: any;
  interestDueAmount: any;
  val: any;
  amountErrors: any;
  isInterestAmtValid: boolean;
  isPrincipalAmtValid: boolean;
  showspinner: boolean;
  bankServerDate: any;
  bankServerDateObj: Date;
  isPartialPaymentSelected : boolean = false;
  tnxId: any;
  facilityDetailsObj:any;
  editModes = [FccGlobalConstant.VIEW, FccGlobalConstant.DRAFT_OPTION];
  isAdhocPaymentAllowed: any;
  tableColumns = [];
  repaymentTypeCode = '';
  selectedDueDate: any;
  hasIntertest: any;
  unPaidInterest: any;
  unPaidPrincipal: any;
  selectedTnx: any;
  hasRepaymentData: boolean;
  allAllowedRemittance = [];
  interpolateParams = 'interpolateParams';
  hasUnscheduledPayment: boolean;
  currency: any;
   //Type of payment for RI use
   TYPE_PRINCIPAL = 'PRIN';
   TYPE_INTEREST = 'INT';
   TYPE_BOTH ='BOTH';
 
   currentRemittanceType: any;
  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected stateService: ProductStateService, protected translateService: TranslateService,
              protected eventEmitterService: EventEmitterService, protected dropdownAPIService: DropDownAPIService,
              public fccGlobalConstantService: FccGlobalConstantService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService, protected resolverService: ResolverService,
              protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              public datePipe: DatePipe, protected multiBankService: MultiBankService,
              protected facilityDetailsService: FacilityDetailsService, protected currencyConverterPipe: CurrencyConverterPipe,
              protected codeDataService: CodeDataService, protected lendingCommonDataService: LendingCommonDataService,
              public dialogService: DialogService
    ) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService,
customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
dialogRef, currencyConverterPipe);
}

  ngOnInit(): void {
    super.ngOnInit();
    window.scroll(0, 0);
    this.showspinner = true;
    this.dateFormat = 'dd/MM/yyyy';
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.tnxId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.tnxId);
    this.subscriptionArray.push(this.commonService.applDateService.subscribe(res => {
      this.applDate = res;
      this.initializeFormGroup();
      this.setSubTnxTypeCode();
      const generaDetailsSection = this.stateService.getSectionData(FccGlobalConstant.LN_GENERAL_DETAILS);
      this.facilityID = generaDetailsSection.get('facilityID').value;
      if (this.stateService.getSectionData(
        'lnGeneralDetails', undefined, true, 'MASTERSTATE') && this.stateService.getSectionData(
          'lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding')) {
        this.intialOutstandingAmt = this.stateService
          .getSectionData('lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding').value;
      } else {
        this.intialOutstandingAmt = this.form.get('lnLiabAmt').value;
      }
      this.iso = this.form.get('lnPmtCurrency').value;
      this.applDate = this.form.get('loanApplDate').value ? this.form.get('loanApplDate').value : this.applDate;
      this.maturityDate = this.form.get('loanMaturityDate').value;
      this.repricingDate = this.form.get('repricingDate').value;
      this.corporateReferenceValueList = this.form.get('loanDetailsReference').value;
      this.patchFieldValueAndParameters(this.form.get('loanApplDate'), this.applDate, {});
      this.patchFieldValueAndParameters(this.form.get('paymentBalanceOutstanding'),
      this.currencyConverterPipe.transform(this.commonService.replaceCurrency(this.form.get('paymentBalanceOutstanding').value),
        this.iso), {});
      if(this.form.get('schedulePayment').value){
        if(this.form.get('schedulePayment').value === FccGlobalConstant.CODE_Y){
          this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_N);
        } else if (this.form.get('schedulePayment').value === FccGlobalConstant.CODE_N){
          this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_Y);
        }
        this.onClickAdhocPaymentAllowed(false);
      }
      this.form.get('viewRepaymentSchedule')[this.interpolateParams] = {};
      this.form.updateValueAndValidity();
      if (this.lendingCommonDataService.isChangePaymentDate === false){
          this.patchFieldValueAndParameters(this.form.get('loanEffectiveDate'), this.bankServerDateObj, {});
      }
      if (this.form.get('repaymentDate') && !(this.form.get('repaymentDate').value)) {
        this.patchFieldValueAndParameters(this.form.get('repaymentDate'), new Date(), {});
      }
      this.form.get('paymentBalanceOutstanding').disable();
      this.form.get('paymentBalanceOutstanding').updateValueAndValidity();
      this.updateUserEntities();
    }));
  }


     initializeFormGroup() {
      const sectionName = FccGlobalConstant.LN_REPAYMENT;
      this.form = this.stateService.getSectionData(sectionName);
      this.setBankServerDate();
      this.currency = this.form.get('lnPaymentCurrency').value;
      if (
        this.form &&
        this.form.controls &&
        this.form.controls.loanEffectiveDate &&
        this.bankServerDateObj &&
        this.mode !== FccGlobalConstant.VIEW &&
        this.utilityService.compareDateFields(
          this.bankServerDateObj,
          this.form.controls.loanEffectiveDate.value
        )
      ) {
        this.patchFieldValueAndParameters(
          this.form.get('loanEffectiveDate'),
          this.bankServerDateObj,
          {}
        );
      }
      this.handleRemittanceInst();
    }
setBankServerDate() {
  this.commonService.globalBankDate$.subscribe(
  date => {
          this.bankServerDateObj = date;
          this.bankServerDate = this.utilityService.transformDateFormat(this.bankServerDateObj);
          this.form.get('loanEffectiveDate')[this.params][FccGlobalConstant.MIN_DATE] = this.bankServerDateObj;
        }
      );
  }

    onChangeLnPaymentAmount(){
      this.clearValidationAmt();
      let paymentAmount = this.form.get('lnPaymentAmount').value;
      if (this.validatePrincipalAmount(paymentAmount)){
        paymentAmount = parseFloat(this.commonService.replaceCurrency(paymentAmount));
        let outstandingAmt;
        if (this.stateService.getSectionData(
          'lnGeneralDetails', undefined, true, 'MASTERSTATE') && this.stateService.getSectionData(
            'lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding')) {
              outstandingAmt = this.stateService
            .getSectionData('lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding').value;
        } else {
          outstandingAmt = this.form.get('lnLiabAmt').value;
        }
        outstandingAmt = parseFloat(this.commonService.replaceCurrency(outstandingAmt));
        this.patchFieldValueAndParameters(this.form.get('paymentBalanceOutstanding'),
              this.currencyConverterPipe.transform(
               Number(outstandingAmt - paymentAmount).toString(), this.iso), {});
        this.patchFieldValueAndParameters(this.form.get('lnPaymentAmount'),
               this.currencyConverterPipe.transform(
                 Number(paymentAmount).toString(), this.iso), {});
      } 
      this.updateRemittanceInstructions();
    }

    setTotalAmount(){
      let isValidPrincipalAmt = true;
      if(this.form.get('lnPaymentAmount')?.[this.params]?.[FccGlobalConstant.RENDERED]){
        isValidPrincipalAmt = this.validatePrincipalAmount(this.form.get('lnPaymentAmount').value);
      }
      if(this.form.get('lnInterestAmt')?.[this.params]?.[FccGlobalConstant.RENDERED]){
        this.val = this.form.get('lnInterestAmt')?.value;
      }
      this.validateLoanInterestAmount();
      if(this.isInterestAmtValid && isValidPrincipalAmt) {
        let totalAmount = 0;
        if(this.form.get('lnPaymentAmount')?.[this.params]?.[FccGlobalConstant.RENDERED] && 
        !isNaN(parseFloat(this.commonService.replaceCurrency(this.form.get('lnPaymentAmount').value)))){ 
          totalAmount = totalAmount + parseFloat(this.commonService.replaceCurrency(this.form.get('lnPaymentAmount').value));
        }
        if(this.form.get('lnInterestAmt')?.[this.params]?.[FccGlobalConstant.RENDERED] && 
        !isNaN(parseFloat(this.commonService.replaceCurrency(this.form.get('lnInterestAmt').value)))){ 
          totalAmount = totalAmount + parseFloat(this.commonService.replaceCurrency(this.form.get('lnInterestAmt').value));
        }
        this.patchFieldValueAndParameters(this.form.get('totalAmount'),totalAmount,{});
      }
    }

    onBlurLnPaymentAmount(){
      const lnPaymentAmount = this.form.get('lnPaymentAmount').value;
      const isAmtValid = this.validatePrincipalAmount(lnPaymentAmount);
      if (this.form.get('lnPaymentAmount').value && this.form.get('lnPaymentAmount').value !== null &&
        this.form.get('lnPaymentAmount').value !== '') {
        this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS].required = false;
        this.form.get('lnInterestAmt').clearValidators();
      }
      if(isAmtValid && this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
      && this.form.get('lnInterestAmt').errors &&(this.form.get('lnInterestAmt').errors.amountNotNull 
      || this.form.get('lnPaymentAmount').errors?.zeroamount)){
        this.form.get('lnInterestAmt').setErrors(null);
        this.form.get('lnInterestAmt').clearValidators();
      }
      this.setTotalAmount();
      this.updateRemittanceInstructions();
    }

    validatePrincipalAmount(amount: any){
      this.clearValidationAmt();
      if (amount === undefined || amount === null || amount === ''){
        if(!(this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
        && this.form.get('lnInterestAmt').value && this.form.get('lnInterestAmt').errors === null) ){
          this.setOriginalAmt();
          this.form.get('lnPaymentAmount').setErrors({ amountNotNull: true });
          this.form.controls.lnPaymentAmount.markAsDirty();
          this.form.controls.lnPaymentAmount.markAsTouched();
          this.form.updateValueAndValidity();
          this.isPrincipalAmtValid = false;
          return false;
        } else{
          this.form.get('lnPaymentAmount').setValue(null);
          this.isPrincipalAmtValid = true;
          return true;
        }
      } else if (amount && amount !== '' && amount !== null && parseFloat(amount) === 0){
        if(!(this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
        && this.form.get('lnInterestAmt').value && this.form.get('lnInterestAmt').errors === null) ){
          this.setOriginalAmt();
          this.form.get('lnPaymentAmount').setErrors({ zeroamount: true });
          this.form.updateValueAndValidity();
          this.isPrincipalAmtValid = false;
          return false;
        } else{
          this.form.get('lnPaymentAmount').setValue(null);
          this.isPrincipalAmtValid = true;
          return true;
        }
      } else if (amount && amount !== '' && amount !== null && amount < 0){
        this.setOriginalAmt();
        this.form.get('lnPaymentAmount').setErrors({ invalidAmt: true });
        this.form.updateValueAndValidity();
        this.isPrincipalAmtValid = false;
        return false;
      } else if (amount && amount !== '' && amount !== null && isNaN(parseFloat(amount))){
        this.setOriginalAmt();
        this.form.updateValueAndValidity();
        this.form.controls.lnPaymentAmount.setValue('');
        this.isPrincipalAmtValid = false;
        return false;
      } else if ((amount && amount !== '' && amount !== null && parseFloat(this.commonService.replaceCurrency(this.intialOutstandingAmt)) -
                 parseFloat(this.commonService.replaceCurrency(amount))) < 0){
        this.setOriginalAmt();
        this.form.get('lnPaymentAmount').markAsDirty();
        this.form.get('lnPaymentAmount').markAsTouched();
        this.form.updateValueAndValidity();
        if (this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N && this.hasRepaymentData) {
          this.form.get('lnPaymentAmount').setErrors(
            { loanPmtamtvalidation: true });
        } else {
          this.form.get('lnPaymentAmount').setErrors(
            { loanPaymentamountvalidation: true });
        }
        this.form.updateValueAndValidity();
        this.isPrincipalAmtValid = false;
        return false;
      }
      this.isPrincipalAmtValid = true;
      return true;
    }

    clearValidationAmt(){
      this.form.get('lnPaymentAmount').clearValidators();
      this.form.updateValueAndValidity();
    }

    setOriginalAmt(){
      this.patchFieldValueAndParameters(this.form.get('paymentBalanceOutstanding'),
      this.currencyConverterPipe.transform(
        Number(this.commonService.replaceCurrency(this.intialOutstandingAmt)).toString(), this.iso), {});
    }

    onClickLoanEffectiveDate(){
      this.form.get('loanEffectiveDate').clearValidators();
      this.form.get('loanEffectiveDate').setErrors(null);
      this.form.updateValueAndValidity();
      this.setEffectiveDateAsPerTheBusinessDayRule();
      this.setAmendMentDate();
      this.lendingCommonDataService.isChangePaymentDate = true;
    }

    fieldIconClick() {
      const generalDetails = this.stateService.getSectionData(FccGlobalConstant.LN_GENERAL_DETAILS).controls;
      const header = this.translateService.instant('interestDetails').concat(' | ').concat(generalDetails.bankReferenceView.value);
      const data = {
        boRefId: generalDetails.bankReferenceView.value,
        loanCCY: this.form.get('lnPmtCurrency').value
      };

      const dir = localStorage.getItem('langDir');
      this.dialogService.open(InterestDetailsPopupComponent, {
        header,
        data,
        width: '75vw',
        contentStyle: {
          height: '65vh',
          overflow: 'auto',
          backgroundColor: '#fff'
        },
        styleClass: 'interestDetailsPopup',
        showHeader: true,
        baseZIndex: 9999,
        autoZIndex: true,
        dismissableMask: false,
        closeOnEscape: true,
        style: { direction: dir }
      });
    }

    viewScheduleIconClick() {
      const generalDetails = this.stateService.getSectionData(FccGlobalConstant.LN_GENERAL_DETAILS).controls;
      const header = this.translateService.instant('repaymentSchedule').concat(' | ').concat(generalDetails.bankReferenceView.value);
      const data = {
        boRefId: generalDetails.bankReferenceView.value,
        loanCCY: this.form.get('lnPmtCurrency').value
      };

      const dir = localStorage.getItem('langDir');
      this.dialogService.open(RepaymentSchedulePopupComponent, {
        header,
        data,
        width: '75vw',
        contentStyle: {
          height: '65vh',
          overflow: 'auto',
          backgroundColor: '#fff'
        },
        styleClass: 'interestDetailsPopup',
        showHeader: true,
        baseZIndex: 9999,
        autoZIndex: true,
        dismissableMask: false,
        closeOnEscape: true,
        style: { direction: dir }
      });
    }

  onOpenLoanEffectiveDate() {
    (document.querySelector('.cdk-overlay-container') as HTMLElement).style.zIndex = '10000';
  }


    ngAfterViewInit(){
      const lnPaymentAmount = this.form.get('lnPaymentAmount').value;
      if (this.lendingCommonDataService.paymentAmtrrorsCheck) {
        this.validatePrincipalAmount(lnPaymentAmount);
      }
      this.onClickLoanEffectiveDate();
    }

    checkErrors(){
      if (this.form.get('lnPaymentAmount').hasError('amountNotNull') ||
        this.form.get('lnPaymentAmount').hasError('zeroamount') ||
        this.form.get('lnPaymentAmount').hasError('invalidAmt') ||
        this.form.get('lnPaymentAmount').hasError('loanPaymentamountvalidation') ||
        this.form.get('lnPaymentAmount').hasError('loanPmtamtvalidation')

      ) {
        this.lendingCommonDataService.paymentAmtrrorsCheck = true;
      } else {
        this.lendingCommonDataService.paymentAmtrrorsCheck = false;
      }
      if ( this.form.get('lnInterestAmt') && !this.form.get('lnInterestAmt')[this.params][FccGlobalConstant.RENDERED])
      {
        this.form.get('lnInterestAmt').clearValidators();
        this.form.get('lnInterestAmt').setErrors(null);
      }
      if(this.form.get('paymentRemittanceFlag') && this.form.get('paymentRemittanceFlag').value === "mandatory" 
      && this.form.get('paymentRemInstDescription') && !this.form.get('paymentRemInstDescription').value 
      && this.form.get('paymentRemittanceInst')[this.params].data?.length > 0){
        this.form.get('paymentRemittanceInst').setValidators([Validators.required]);
        this.form.get('paymentRemittanceInst').setErrors({ selectRemittanceInstructionError: true });
        this.form.get('paymentRemittanceInst').markAsDirty();
      } else {
        this.form.get('paymentRemittanceInst').setValidators([]);
        this.form.get('paymentRemittanceInst').setErrors(null);
      }
      this.form.get('paymentRemittanceInst').updateValueAndValidity();
      if(this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.RENDERED] && this.form.get('lnPaymentAmount').value === "" 
      && this.form.get('lnInterestAmt')[this.params][FccGlobalConstant.RENDERED] && this.form.get('lnInterestAmt').value === "" ){
        this.form.get('lnPaymentAmount').setErrors({ amountNotNull: true });
        this.form.get('lnInterestAmt').setErrors({ amountNotNull: true });
      }
      this.setTotalAmount();
    }

    setEffectiveDateAsPerTheBusinessDayRule() {
      this.form.get('loanEffectiveDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.WARNING] = '';
      let convertedEffectiveDate = this.form.get('loanEffectiveDate').value;
      if (convertedEffectiveDate !== '' && convertedEffectiveDate !== null && convertedEffectiveDate !== undefined) {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        convertedEffectiveDate.setHours(0, 0, 0, 0);
        if (currentDate > convertedEffectiveDate){
          convertedEffectiveDate = this.form.get('loanEffectiveDate').value;
          this.form.get('loanEffectiveDate').markAsDirty();
          this.form.get('loanEffectiveDate').markAsTouched();
          this.form.get('loanEffectiveDate').setErrors({ effectiveDateGreaterThanSystemDate: {
            date : this.utilityService.transformDateFormat(convertedEffectiveDate)
          } });
          this.form.updateValueAndValidity();
          return;
        }
        convertedEffectiveDate = this.utilityService.transformDateFormat(
          convertedEffectiveDate);
      }else{
        this.form.get('loanEffectiveDate').markAsDirty();
        this.form.get('loanEffectiveDate').markAsTouched();
        this.form.get('loanEffectiveDate').setErrors({ required: true });
        this.form.updateValueAndValidity();
        return;
      }
      let effectiveDate = convertedEffectiveDate ? convertedEffectiveDate : this.applDate;
      if (effectiveDate &&
        this.utilityService.compareDateFields(this.bankServerDateObj, this.utilityService.transformddMMyyyytoDate(effectiveDate))) {
        effectiveDate = this.utilityService.transformDateFormat(this.bankServerDateObj);
      }
      if (this.form.get('pricingOptions').value !== '' && effectiveDate !== '' && this.form.get('lnPmtCurrency').value !== '' ) {
        this.dateRequestParams = {};
        this.dateRequestParams.dateToValidate = effectiveDate;
        this.dateRequestParams.isRepricingDate = 'Y';
        this.dateRequestParams.boFacilityId = this.facilityID;
        this.dateRequestParams.currency = this.form.get('lnPmtCurrency').value;
        this.dateRequestParams.pricingOptionName = this.form.get('pricingOptions').value;
        this.dateRequestParams.dealId = this.stateService.getSectionData(
          FccGlobalConstant.LN_GENERAL_DETAILS).get('dealID').value;
        this.dateRequestParams.operation = '';
        this.dateRequestParams.borrowerId = this.lnRefID;
        this.subscriptionArray.push(this.commonService.getValidateBusinessDate(this.dateRequestParams).subscribe((res) => {
          if (res) {
            let formattedDate = this.form.get('loanEffectiveDate').value;
            formattedDate = this.utilityService.transformDateFormat(formattedDate);
            if (formattedDate.toString() !== res.adjustedLocalizedDate.toString()) {
                  this.populateBusinessDateForEffectiveDateField(res.adjustedDate);
            }
          }
          const increaseeffectivedate = this.form.get('loanEffectiveDate').value;
          this.setAmendMentDate();
          if (this.applDate && increaseeffectivedate && (new Date(increaseeffectivedate).getTime() > new Date().getTime())
                    && new Date(increaseeffectivedate).getTime() <
                    new Date(this.utilityService.transformddMMyyyytoDate(this.applDate)).getTime()
              ){
                this.form.get('loanEffectiveDate'). setErrors({ loanIncreaseEffectiveDateValidation:
                   { effectiveDate: this.utilityService.transformDateFormat(increaseeffectivedate) } });
                this.form.updateValueAndValidity();
          } else if (this.maturityDate && increaseeffectivedate && new Date(increaseeffectivedate) >=
              this.utilityService.transformddMMyyyytoDate(this.maturityDate)){
              this.form.get('loanEffectiveDate').setErrors({ loanEffectiviedateWithMaturityDate:
                { effectiveDate: this.utilityService.transformDateFormat(increaseeffectivedate),
                  maturityDate: this.maturityDate } });
              this.form.updateValueAndValidity();
          }
        }));
      }
    }

    populateBusinessDateForEffectiveDateField(response) {
      if (response) {
        const dateParts = response.toString().split('/');
        const dateObject = new Date(dateParts[FccGlobalConstant.LENGTH_2],
        dateParts[FccGlobalConstant.LENGTH_1] - FccGlobalConstant.LENGTH_1, dateParts[FccGlobalConstant.LENGTH_0]);
        const effectiveDateField = this.form.get('loanEffectiveDate').value;
        if (effectiveDateField) {
            const formattedDate = this.utilityService.transformDateFormat(dateObject);
            this.form.get('loanEffectiveDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.WARNING]
              = `${this.translateService.instant('effectiveDateBusinessDayValidationErrorMsg', {
                date: formattedDate
              })}`;
          }
        this.patchFieldValueAndParameters(this.form.get('loanEffectiveDate'), dateObject, {});
      }
    }

    initializeBorrowerRefID(){
      const internalReferenceList = this.multiBankService.getBorrowerReferenceInternalList();
      internalReferenceList.forEach(reference => {
        if (this.corporateReferenceValueList === reference.value) {
          this.lnRefID = reference.id;
        }
      });
    }

    updateUserEntities(){
      this.subscriptionArray.push(
        this.multiBankService.getCustomerBankDetailsAPI(FccGlobalConstant.PRODUCT_LN, '', FccGlobalConstant.REQUEST_INTERNAL).subscribe(
          res => {
            if (res){
              this.showspinner = true;
              this.getRepaymentScheduleDetails();
              this.multiBankService.initializeLendingProcess(res);
              this.initializeBorrowerRefID();
              this.setEffectiveDateAsPerTheBusinessDayRule();
            }
        }));
      }

  setAmendMentDate(){
    const increaseeffectivedate = this.form.get('loanEffectiveDate').value;
    this.patchFieldValueAndParameters(this.form.get('amdDate'), this.utilityService.transformDateFormat(increaseeffectivedate), {});
    this.form.updateValueAndValidity();
  }

  setSubTnxTypeCode(){
    this.patchFieldValueAndParameters(this.form.get('subTnxTypeCode'), FccGlobalConstant.N003_PAYMENT, {});
    this.form.updateValueAndValidity();
   }

   onKeydownLoanEffectiveDate(){
    this.onClickLoanEffectiveDate();
  }

  getInterestDetails() {
    const generalDetails = this.stateService.getSectionData(FccGlobalConstant.LN_GENERAL_DETAILS).controls;
    this.form.get('interestDue')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.subscriptionArray.push(
      this.lendingCommonDataService.getInterestDetails(generalDetails.bankReferenceView.value, this.form.get('lnPmtCurrency').value)
        .subscribe(interestDetails => {
          if(interestDetails){
            this.showspinner = false;
            const tempData = interestDetails.map((element) => element.index);
            if (tempData && tempData[0]) {
              tempData[0].map((element) => {
                if (element.name === FccGlobalConstant.TOTALINTRESTAMOUNT) {
                  const currentDate = this.utilityService.transformDateFormat(this.bankServerDateObj);
                  this.form.get('interestDue')[this.interpolateParams] = {
                    key : this.translateService.instant('asPer', { date : currentDate })
                  };
                  this.patchFieldValueAndParameters(this.form.get('interestDueAmtHidden'), element.value, {});
                  this.patchFieldValueAndParameters(this.form.get('interestDue'), 
                  `${this.form.get('lnPmtCurrency').value} ${element.value}`, {});
                  this.stateService.getSectionData(FccGlobalConstant.LN_REPAYMENT).updateValueAndValidity();
                  const interestAmountHidden = parseFloat(this.form.controls.interestDueAmtHidden.value);
                  if (interestAmountHidden === FccGlobalConstant.LENGTH_0 ) {
                    this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false; 
                    this.form.get('lnInterestAmt').setValue(null);
                    this.form.get('lnInterestAmountCurrency')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
                    this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS].required = false;
                    this.form.get('lnInterestAmt').clearValidators();
                    this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.REQUIRED] = true;
                    this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_PRINCIPAL);
                  }
                  else if (interestAmountHidden !== FccGlobalConstant.LENGTH_0) {
                    this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS].required = false;
                    this.form.get('lnPaymentAmount').clearValidators();
                    this.form.get('principlePmtOrinterestPmtErrToBeFilled')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
                    this.updateRemittanceInstructions();
                  }
                }
            });
          }
    }}));
  }

  onBlurLnInterestAmt() {
    this.val = this.form.get('lnInterestAmt').value;
    this.validateLoanInterestAmount();
    if (this.isInterestAmtValid && this.iso !== '') {
      const amt = this.commonService.replaceCurrency(this.form.get('lnInterestAmt').value);
      const valueupdated = this.currencyConverterPipe.transform(amt, this.iso);
      this.form.get('lnInterestAmt').setValue(valueupdated);
      this.setTotalAmount();
      this.form.get('lnInterestAmt').updateValueAndValidity();
    }
    if ( this.form.get('lnInterestAmt').value &&
      this.form.get('lnInterestAmt').value !== '') {
      this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS].required = false;
      if( this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] && this.form.get('lnPaymentAmount').errors
      && (this.form.get('lnPaymentAmount').errors.amountNotNull || this.form.get('lnPaymentAmount').errors.zeroamount)){
        this.form.get('lnPaymentAmount').setErrors(null);
        this.form.get('lnPaymentAmount').clearValidators();
      }
    }
    this.amountErrors = this.form.get('lnInterestAmt').errors;
    this.updateRemittanceInstructions();
  }
  validateLoanInterestAmount() {
    if (this.form.get('lnInterestAmt')) {
      this.isInterestAmtValid = true;
      const currencyVal = this.form.get('lnPmtCurrency').value;
      const value = parseFloat(this.commonService.replaceCurrency(this.val));
      const interestDueAmt = parseFloat(this.commonService.replaceCurrencyWithNegative(this.form.get('interestDueAmtHidden').value));
      if (currencyVal && currencyVal !== '') {
        if (this.val === null || this.val === undefined || this.val === '') {
          if(!(this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
          && this.form.get('lnPaymentAmount').value && this.form.get('lnPaymentAmount').errors === null)){
            this.form.get('lnInterestAmt').setErrors({ amountNotNull: true });
            this.amountErrors = this.form.get('lnInterestAmt').errors;
            this.isInterestAmtValid = false;
          } else{
            this.form.get('lnInterestAmt').setValue(null);
            this.isInterestAmtValid = true;
          }
        }
        if (this.val && this.val !== null && this.val !== '' && this.val <= 0) {
          if(!(this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] 
          && this.form.get('lnPaymentAmount').value && this.form.get('lnPaymentAmount').errors === null)){
            this.form.get('lnInterestAmt').setErrors({ amountCanNotBeZero: true });
            this.amountErrors = this.form.get('lnInterestAmt').errors;
            this.isInterestAmtValid = false;
          } else{
            this.form.get('lnInterestAmt').setValue(null);
            this.isInterestAmtValid = true;
          }
        }
        if (this.val && this.val !== null && value > interestDueAmt) {
          if (this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N && this.hasRepaymentData) {
            this.form.get('lnInterestAmt').setErrors(
              { amountCanNotBeGreaterThanUnpaidInterest: true });
          } else {
            this.form.get('lnInterestAmt').setErrors(
              { amountCanNotBeGreaterThanInterestDue: true });
          }
          this.amountErrors = this.form.get('lnInterestAmt').errors;
          this.isInterestAmtValid = false;
        }
      }
      return this.isInterestAmtValid;
    }
  }

  handlePaymentAmountFieldErrors()
  {
    if (this.form.get('lnPaymentAmount') && this.form.get('lnPaymentAmount').hasError('amountNotNull') &&
        !this.form.get('lnPaymentAmount')[this.params].required){
          this.form.get('lnPaymentAmount').clearValidators();
          this.form.get('lnPaymentAmount').setErrors(null);
          this.form.get("repaymentAmountBalanceheader")[FccGlobalConstant.PARAMS].previewScreen = false;
    }
    else if(
      (this.form.get('lnPaymentAmount').value === '' || this.form.get('lnPaymentAmount').value === null)){
      this.form.get('lnPaymentAmount').errors === null ? this.form.get('lnPaymentAmount').setErrors({ amountNotNull: true }) : true;
      this.form.get("repaymentAmountBalanceheader")[FccGlobalConstant.PARAMS].previewScreen = true;
    } 
    
  }

  handleRemittanceInst(){
    if(this.lendingCommonDataService.remittanceInstForRepayment){
      this.form.get('paymentRemittanceFlag').setValue(this.lendingCommonDataService.remittanceInstForRepayment);
    if (this.lendingCommonDataService.remittanceInstForRepayment === 'false'){
      this.form.get('paymentRemittanceInst')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    } else{
      this.setupRemittanceInstructions();
      this.setupRemittanceSelectedRow();
      if(this.lendingCommonDataService.remittanceInstForRepayment === 'mandatory'){
        this.form.get('paymentRemittanceInst')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true; 
      }
    }
    }
  }

  setupRemittanceSelectedRow(){
    if(this.editModes.includes(this.mode)){
      if (this.form.get('paymentRemittanceInst')) {
        const event = {
          description: (this.form.get('paymentRemInstDescription') && this.form.get('paymentRemInstDescription').value) ?
            this.form.get('paymentRemInstDescription').value : null,
          currency: (this.form.get('lnPaymentCurrency') && this.form.get('lnPaymentCurrency').value) ?
            this.form.get('lnPaymentCurrency').value : null,
          accountNumber: (this.form.get('paymentRemInstAccountNo') && this.form.get('paymentRemInstAccountNo').value) ?
            this.form.get('paymentRemInstAccountNo').value : "",
          riMethod: (this.form.get('paymentRemPaymentMethod') && this.form.get('paymentRemPaymentMethod').value) ?
            this.form.get('paymentRemPaymentMethod').value : null,
          imtMessage: (this.form.get('paymentRemImtMessages') && this.form.get('paymentRemImtMessages').value) ?
            this.form.get('paymentRemImtMessages').value : ""
        };
        this.form.get('paymentRemittanceInst')[FccGlobalConstant.PARAMS][FccGlobalConstant.SELECTED_ROW] = event;
      }
    }
  }

  /**
   * Method to setup all default remittance based on flag 'incomingTransferIndicator'(true)
   * incomingTransferIndicator (direction indicator %FROM CUST%)
   */
  setupRemittanceInstructions() {
    const remittanceInstData = [];
    this.facilityDetailsObj = this.facilityDetailsService.getFacilityDetailsObj();
    if(this.facilityDetailsObj){
      for (const remittanceInstructions of this.facilityDetailsObj.remittanceInstructions) {
        if (this.form.get('lnPaymentCurrency').value &&
          (remittanceInstructions.currency === this.form.get('lnPaymentCurrency').value)  
          && remittanceInstructions.incomingTransferIndicator) {
          this.allAllowedRemittance.push(remittanceInstructions);
          const accountNumber = this.commonService.decodeHtml(remittanceInstructions.accountNo);
          const currency = this.commonService.decodeHtml(remittanceInstructions.currency);
          const description = this.commonService.decodeHtml(remittanceInstructions.description);
          const riMethod = this.commonService.decodeHtml(remittanceInstructions.paymentMethod);
          const imtMessage = this.commonService.decodeHtml(remittanceInstructions.imtMessage);

          const attachmentResultObj: {
          'riMethod': string,
          'accountNumber': string,
          'imtMessage': string,
          'currency': string,
          'description': string
        } = {
          riMethod,
          accountNumber,
          imtMessage,
          currency,
          description
        };
          remittanceInstData.push(attachmentResultObj);
        }
      }
      const filteredRecords = remittanceInstData.filter(
        (value, index, array) =>
          array.findIndex((data) => data.description === value.description) === index);
      this.patchFieldParameters(this.form.get('paymentRemittanceInst'), { columns: this.facilityDetailsService.getColumns() });
      this.patchFieldParameters(this.form.get('paymentRemittanceInst'), { data: filteredRecords });
      this.patchFieldParameters(this.form.get('paymentRemittanceInst'), { datakey: 'description' });
      this.currentRemittanceType = 'ALL';
    }
  }

  /**
   * Method to update the remittance, on changes of Pricipal/Interest
   * amount feidls
   */
  updateRemittanceInstructions(){
    if( this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.RENDERED] 
    && this.form.get('lnInterestAmt')[this.params][FccGlobalConstant.RENDERED]){
      if(this.isInterestAmtValid && this.form.get('lnInterestAmt').value && this.form.get('lnInterestAmt').value !== '' &&
      (!this.form.get('lnPaymentAmount').value || this.form.get('lnPaymentAmount').value === '')){
        this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_INTEREST);
      }
      else if(this.isPrincipalAmtValid && this.form.get('lnPaymentAmount').value && this.form.get('lnPaymentAmount').value !== '' &&
      (!this.form.get('lnInterestAmt').value || this.form.get('lnInterestAmt').value === '')){
        this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_PRINCIPAL);
      }
      else{
        this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_BOTH);
      }
    } else if(this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.RENDERED]){
      this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_PRINCIPAL);
    } else{
      this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_INTEREST);
    }
  }

  /**
   * Method to setup remittance bassed on the type of payments
   * @param type possible values PRIN/INT/BOTH
   */
  setupRemittanceInstructionsBasedOnPmtType(type: string) {
    const updatedRemittanceInstData = [];
    const filteredRemittance= [];
    if(this.currentRemittanceType !== type && this.mode !== FccGlobalConstant.VIEW){
      this.form.get('paymentRemittanceInst')[this.params][FccGlobalConstant.DATA] = '';
      switch(type) {
        case this.TYPE_PRINCIPAL:
          for(const remittance of this.allAllowedRemittance){
            if(remittance.principalIndicator){
              filteredRemittance.push(remittance);
            }
          }
          this.currentRemittanceType = this.TYPE_PRINCIPAL;
          break;
        case this.TYPE_INTEREST:
          for(const remittance of this.allAllowedRemittance){
            if(remittance.interestIndicator){
              filteredRemittance.push(remittance);
            }
          }
          this.currentRemittanceType = this.TYPE_INTEREST;
          break;
        case this.TYPE_BOTH:
          for(const remittance of this.allAllowedRemittance){
            if(remittance.interestIndicator && remittance.principalIndicator){
              filteredRemittance.push(remittance);
            }
          }
          this.currentRemittanceType = this.TYPE_BOTH;
          break;
        default:
      }
      const allDescription = [];
      filteredRemittance.forEach((remittance) =>{
        const accountNumber = this.commonService.decodeHtml(remittance.accountNo);
        const currency = this.commonService.decodeHtml(remittance.currency);
        const description = this.commonService.decodeHtml(remittance.description);
        const riMethod = this.commonService.decodeHtml(remittance.paymentMethod);
        const imtMessage = this.commonService.decodeHtml(remittance.imtMessage);
        allDescription.push(description);
        const attachmentResultObj: {
          'riMethod': string,
          'accountNumber': string,
          'imtMessage': string,
          'currency': string,
          'description': string
        } = {
          riMethod,
          accountNumber,
          imtMessage,
          currency,
          description
        };
        updatedRemittanceInstData.push(attachmentResultObj);
      });
      const finalRemittanceList = updatedRemittanceInstData.filter(
        (value, index, array) =>
          array.findIndex((data) => data.description === value.description) === index);
      this.patchFieldParameters(this.form.get('paymentRemittanceInst'), { data: finalRemittanceList });
      if(this.form.get('paymentRemittanceInst')[FccGlobalConstant.PARAMS][FccGlobalConstant.SELECTED_ROW]){
        const selectedRI = this.form.get('paymentRemittanceInst')[FccGlobalConstant.PARAMS][FccGlobalConstant.SELECTED_ROW].description;
        if(!allDescription.includes(selectedRI)){
          this.clearRemittanceInst();
        }
      } else{
        this.clearRemittanceInst();
      }
    }
  }

  /**
   * this method is to be used to remove the RI related feild's values
   * @param isTnxidNotPresent is a optional parameter 
   * needs to be passed in case only feild's values need to be removed and validation error is not needed
   */
  clearRemittanceInst(isTnxidNotPresent? : boolean){
    this.patchFieldValueAndParameters(this.form.get('paymentRemInstDescription'), '', {});
    this.patchFieldValueAndParameters(this.form.get('paymentRemInstLocationCode'), '', {});
    this.patchFieldValueAndParameters(this.form.get('paymentRemInstServicingGroupAlias'), '', {});
    this.patchFieldValueAndParameters(this.form.get('paymentRemInstAccountNo'), '', {});
    this.patchFieldValueAndParameters(this.form.get('paymentRemImtMessages'), '', {});
    this.patchFieldValueAndParameters(this.form.get('paymentRemPaymentMethod'), '', {});
    if(!isTnxidNotPresent){
      if ((this.lendingCommonDataService.remittanceInstForRepayment === 'mandatory')
        && this.form.get('paymentRemInstDescription') && !this.form.get('paymentRemInstDescription').value 
        && this.form.get('paymentRemittanceInst')[this.params].data?.length > 0) {
        this.form.get('paymentRemittanceInst').setValidators([Validators.required]);
        this.form.get('paymentRemittanceInst').setErrors({ selectRemittanceInstructionError: true });
        this.form.get('paymentRemittanceInst').markAsDirty();
      } else {
        this.form.get('paymentRemittanceInst').setValidators([]);
        this.form.get('paymentRemittanceInst').setErrors(null);
      }
      this.form.get('paymentRemittanceInst').updateValueAndValidity();
    }
  }

  onPanelTableRowSelect(event: any) {
    if (event && event.data) {
      this.patchFieldValueAndParameters(this.form.get('paymentRemInstDescription'), event.data.description, {});
      this.patchFieldValueAndParameters(this.form.get('paymentRemInstAccountNo'), event.data.accountNumber, {});
      this.patchFieldValueAndParameters(this.form.get('paymentRemImtMessages'), event.data.imtMessage, {});
      this.patchFieldValueAndParameters(this.form.get('paymentRemPaymentMethod'), event.data.riMethod, {});
      this.facilityDetailsObj.remittanceInstructions.forEach(element => {
        if (element.description === event.data.description && element.accountNo === event.data.accountNumber) {
          this.patchFieldValueAndParameters(this.form.get('paymentRemInstLocationCode'), element.locationCode, {});
          this.patchFieldValueAndParameters(this.form.get('paymentRemInstServicingGroupAlias'), element.servicingGroupAlias, {});
        }
      });
      this.form.get('paymentRemittanceInst').setValidators([]);
      this.form.get('paymentRemittanceInst').setErrors(null);
      this.form.get('paymentRemittanceInst').updateValueAndValidity();
    }
  }

  onPanelTableRowUnSelect(event: any) {
    if (event && event.data) {
      // utilizing common method
      this.clearRemittanceInst();
    }
  }
  
  toCamelCase(str: string) {
    return str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  }

  onClickAdhocPaymentAllowed(isAdhocClicked) {
    if (this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_Y) {
      if (this.stateService.getSectionData(
        'lnGeneralDetails', undefined, true, 'MASTERSTATE') && this.stateService.getSectionData(
          'lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding')) {
        this.intialOutstandingAmt = this.stateService
          .getSectionData('lnGeneralDetails', undefined, true, 'MASTERSTATE').get('balanceOutstanding').value;
      } else {
        this.intialOutstandingAmt = this.form.get('lnLiabAmt').value;
      }
      const dir = localStorage.getItem('langDir');
      const headerField = `${this.translateService.instant('confirmation')}`;
      const obj = {};
      const locaKey = 'locaKey';
      let confirmResult = false;
      obj[locaKey] = 'schedulePaymentModificationMsg';
      if(isAdhocClicked ){
        const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
          data: obj,
          header: headerField,
          width: '35em',
          styleClass: 'fileUploadClass',
          style: { direction: dir }
        });
        dialogRef.onClose.subscribe((result: any) => {
          if (result.toLowerCase() === 'yes') {
            this.clearFieldData();
          }
          this.onSelectingToggle(result);
          confirmResult = true;
        });
        dialogRef.onDestroy.subscribe((result: any) => {
          if (!confirmResult) {
              this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_N);
          }
        });
      } else {
        this.onSelectingToggle('yes');
      }

    } else if(this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N){
      const dir = localStorage.getItem('langDir');
      const headerField = `${this.translateService.instant('confirmation')}`;
      const obj = {};
      const locaKey = 'locaKey';
      let isOptionSelected = false;
      obj[locaKey] = 'schedulePaymentModificationMsg';
      if(isAdhocClicked ){
        const dialogDeselectRef = this.dialogService.open(ConfirmationDialogComponent, {
          data: obj,
          header: headerField,
          width: '35em',
          styleClass: 'fileUploadClass',
          style: { direction: dir }
        });
        dialogDeselectRef.onClose.subscribe((result: any) => {
          this.onDeselectingToggle(result);
          isOptionSelected = true;
        });
        dialogDeselectRef.onDestroy.subscribe((result: any) => {
          if (!isOptionSelected) {
            this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_Y);
          }
        });
      } 
      else {
        this.onDeselectingToggle('yes');
      }
    }
    if(this.mode !== FccGlobalConstant.VIEW){
      this.setTotalAmount();
    }
  }
  onDeselectingToggle(result){
    if (result.toLowerCase() === 'yes') {
      this.intialOutstandingAmt = this.selectedTnx?.unpaidPrincipleAmt;
      this.form.get('scheduleTable')[this.params][FccGlobalConstant.RENDERED] = true;
      if(this.mode != FccGlobalConstant.VIEW){
        this.form.get('scheduleTable')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = true;
      }
      this.form.get('viewRepaymentSchedule')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.form.get('lnInterestAmountCurrency')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('lnPmtCurrency')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('freeFormatText').setValue(null);
      this.form.get('freeFormatText')[this.params][FccGlobalConstant.RENDERED] = false;
      if (this.mode !== FccGlobalConstant.VIEW) {
        this.patchFieldValueAndParameters(this.form.get('repaymentScheduleDate'), this.selectedDueDate, {});
        this.patchFieldValueAndParameters(this.form.get('repaymentOrgPrinAmt'), this.unPaidPrincipal, {});
        this.patchFieldValueAndParameters(this.form.get('repaymentOrgIntAmt'), this.unPaidInterest, {});
      }
      if(this.hasRepaymentData){
        this.patchFieldValueAndParameters(this.form.get('schedulePayment'),FccGlobalConstant.CODE_Y, {});
      }
      if (this.selectedTnx) {
        this.populateValueToFields(this.selectedTnx);
      }
      else {
        this.disableFields();
      }
    } else {
      this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_Y);
    }
  }

  onSelectingToggle(result){
    if (result.toLowerCase() === 'yes') {
      this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get('lnPmtCurrency')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('scheduleTable')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('scheduleTable')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
      this.form.get('paymentFirstCycle')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('freeFormatText')[this.params][FccGlobalConstant.RENDERED] = true;
      this.enableFields();
      if (this.mode !== FccGlobalConstant.VIEW) {
        this.patchFieldValueAndParameters(this.form.get('schedulePayment'),FccGlobalConstant.CODE_N, {});
        this.patchFieldValueAndParameters(this.form.get('repaymentScheduleDate'), null, {});
        this.patchFieldValueAndParameters(this.form.get('repaymentOrgPrinAmt'), null, {});
        this.patchFieldValueAndParameters(this.form.get('repaymentOrgIntAmt'), null, {});
        this.patchFieldValueAndParameters(this.form.get('scheduleType'), this.repaymentTypeCode, {});
      }
      this.hideInterestFields();
      this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_PRINCIPAL);
      } else {
        this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_N);
      }
  }


  formatResult(result: any) {
    const tempTableData = result.rowDetails;
    const data = [];
    // const currentDate = 
    if (tempTableData) {
      tempTableData.forEach(element => {
        const obj = {};
        element.index.forEach(ele => {
          const formattedName = (ele.name.indexOf('_') > -1) ? this.toCamelCase(ele.name) : ele.name;
          let value = ele.value;
          if(formattedName === 'hasPendingTransaction'){
            value = (value === 'true') ? this.translateService.instant('N801_02') : 
            this.translateService.instant('unPaid');
          }
          obj[formattedName] = value;
        });

        data.push(obj);
      });
   }
    return data;
}
populateValueToFields(tnx){
  if(tnx){
    if(parseFloat(this.commonService.replaceCurrency(tnx.unpaidInterestAmt)) === 0){
      this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false; 
      this.form.get('lnInterestAmt').setValue(null);
      this.form.get('lnInterestAmountCurrency')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_PRINCIPAL); 
    }
    this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.form.get('lnInterestAmt').clearValidators();
    this.patchFieldValueAndParameters(this.form.get('interestDueAmtHidden'), tnx.unpaidInterestAmt, {});
    if(!this.form.get('lnInterestAmt').value){
      this.patchFieldValueAndParameters(this.form.get('lnInterestAmt'), tnx.unpaidInterestAmt, {});
    }
    if(parseFloat(this.commonService.replaceCurrency(tnx.unpaidInterestAmt)) <
    parseFloat(this.commonService.replaceCurrency(this.form.get('lnInterestAmt').value))){
      this.patchFieldValueAndParameters(this.form.get('lnInterestAmt'), tnx.unpaidInterestAmt, {});
    }
    if(parseFloat(this.commonService.replaceCurrency(tnx.unpaidPrincipleAmt)) === 0 
    && this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N){
      this.form.get('lnPaymentAmount')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('lnPaymentAmount').setValue(null);
      this.form.get('lnPmtCurrency')[this.params][FccGlobalConstant.RENDERED] = false;
      if(this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]){
        this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        this.setupRemittanceInstructionsBasedOnPmtType(this.TYPE_INTEREST);
      }
    }else{
      if(this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N){
        if(!this.form.get('lnPaymentAmount').value){
          this.patchFieldValueAndParameters(this.form.get('lnPaymentAmount'), tnx.unpaidPrincipleAmt, {});
          this.onChangeLnPaymentAmount();
        }
        else if(parseFloat(this.commonService.replaceCurrency(tnx.unpaidPrincipleAmt)) <
        parseFloat(this.commonService.replaceCurrency(this.form.get('lnPaymentAmount').value))){
          this.patchFieldValueAndParameters(this.form.get('lnPaymentAmount'), tnx.unpaidPrincipleAmt, {});
          this.onChangeLnPaymentAmount();
        }
      }
      this.form.get('lnPmtCurrency')[this.params][FccGlobalConstant.RENDERED] = true;
    }
   }
}
  getRepaymentScheduleDetails() {
    if (this.mode !== FccGlobalConstant.VIEW) {
      this.form.get('repaymentOrgPrinAmt')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('repaymentOrgIntAmt')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('repaymentScheduleDate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('repaymentOrgPrinCurrency')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('repaymentOrgIntCurrency')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('scheduleDetails')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('schedulePayment')[this.params][FccGlobalConstant.RENDERED] = false;
      const generalDetails = this.stateService.getSectionData(FccGlobalConstant.LN_GENERAL_DETAILS).controls;
      const boRefId = generalDetails.bankReferenceView.value;
      this.subscriptionArray.push(this.lendingCommonDataService.getRepaymentScheduleData(boRefId)
        .subscribe(data => {
          const dataValue = data.rowDetails;
          if (data && dataValue && dataValue.length > 0) {
            this.form.get('interestDue')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            this.showspinner = false;
            this.hasRepaymentData = true;
            const filteredResponse = [];
            const tableResponse = this.formatResult(data);
            if (tableResponse && tableResponse.length > 0) {
              for (const ele of tableResponse) {
                if (ele.repaymentTypeCode === 'PRINB' || this.utilityService.compareDateFields(
                  this.utilityService.transformddMMyyyytoDate(this.commonService.decodeHtml(ele.cycleDueDate)),
                  this.utilityService.transformddMMyyyytoDate(this.commonService.decodeHtml(ele.dueDate)))) {
                  filteredResponse.push(ele);
                } else {
                  break;
                }
              }
              for (const rec of filteredResponse) {
                if (rec.hasPendingTransaction === this.translateService.instant('unPaid')
                  && ((rec.unpaidPrincipleAmt &&
                    parseFloat(this.commonService.replaceCurrency(rec.unpaidPrincipleAmt)) > 0) 
                    || (rec.unpaidInterestAmt &&
                      parseFloat(this.commonService.replaceCurrency(rec.unpaidInterestAmt)) > 0))) {
                  rec.selected = true;
                  // this.clearFieldData();
                  break;
                }
              }
            }
            this.hasUnscheduledPayment = false;
            if(tableResponse && tableResponse.length > 0){
              // These data are common, no need of selected txn.
              this.hasUnscheduledPayment = tableResponse[0].hasUnscheduledItems === 'true' ? true : false;
              this.repaymentTypeCode = tableResponse[0].repaymentTypeCode;
              this.hasIntertest = tableResponse[0].hasInterest === 'true' ? true : false;
            }
            this.selectedTnx = filteredResponse.filter(data => data.selected) ? filteredResponse.filter(data => data.selected)[0] : null;
            if (filteredResponse && filteredResponse.length === 0 || !this.selectedTnx) {
              this.form.get('noScheduleAvailableMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            } else {
              this.form.get('noScheduleAvailableMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            }
            this.selectedDueDate = this.selectedTnx?.dueDate;
            this.unPaidInterest = this.selectedTnx?.unpaidInterestAmt;
            this.unPaidPrincipal = this.selectedTnx?.unpaidPrincipleAmt;
            this.patchFieldValueAndParameters(this.form.get('repaymentScheduleDate'),this.selectedDueDate, {});
            this.patchFieldValueAndParameters(this.form.get('repaymentOrgPrinAmt'), this.unPaidPrincipal, {});
            this.patchFieldValueAndParameters(this.form.get('repaymentOrgIntAmt'),this.unPaidInterest, {});
            this.patchFieldValueAndParameters(this.form.get('scheduleType'), this.repaymentTypeCode, {});
            this.intialOutstandingAmt = this.selectedTnx?.unpaidPrincipleAmt;
            if (filteredResponse) {
              this.form.get('scheduleTable')[this.params][FccGlobalConstant.RENDERED] = true;
              if(this.mode != FccGlobalConstant.VIEW){
                this.form.get('scheduleTable')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = true;
              }
              this.patchFieldParameters(this.form.get('scheduleTable'), { columns: this.getTableColumns() });
              this.form.get('scheduleTable')[FccGlobalConstant.PARAMS].hideActionColumn = true;
              this.patchFieldParameters(this.form.get('scheduleTable'), { data: filteredResponse });
              this.patchFieldParameters(this.form.get('scheduleTable'), { hasData: true });
              if(this.selectedTnx){
                this.form.get('paymentFirstCycle')[this.params][FccGlobalConstant.RENDERED] = true;
                this.patchFieldParameters(this.form.get('scheduleTable'), { selectedRow:  [this.selectedTnx] });
              }
              this.form.updateValueAndValidity();
              this.form.get('scheduleTable').updateValueAndValidity();
            }          
            this.form.get('adhocPaymentAllowed')[this.params][FccGlobalConstant.RENDERED] = true;
            this.form.get('adhocPaymentAllowed')[this.params][FccGlobalConstant.FULL_WIDTH_VIEW] = true;
            this.patchFieldValueAndParameters(this.form.get('schedulePayment'),FccGlobalConstant.CODE_Y, {});
            if (this.lendingCommonDataService.allowedPaymentForReschedule.includes(this.repaymentTypeCode)) {
              this.isAdhocPaymentAllowed = true;
              if (!this.selectedTnx || this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_Y) {
                this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_Y);
                if(!this.selectedTnx){
                  this.form.get('adhocPaymentAllowed')[this.params][FccGlobalConstant.DISABLED] = true;
                }
              }
              if (this.hasUnscheduledPayment) {
                this.form.get('adhocPaymentAllowed').setValue(FccGlobalConstant.CODE_N);
                if (!this.selectedTnx || this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_Y) {
                  this.hideNavigation();
                }
                this.form.get('adhocPaymentAllowed')[this.params][FccGlobalConstant.DISABLED] = true;
                this.form.get('unScheduleAvailableMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
              } else {
                this.onClickAdhocPaymentAllowed(false);
              }
            }
            else {
              if (!this.selectedTnx) {
                this.hideNavigation();
              }
              this.form.get('adhocPaymentAllowed')[this.params].hidden = true;
              this.form.get('adhocPaymentAllowed')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
              this.patchFieldValueAndParameters(this.form.get('schedulePayment'),FccGlobalConstant.CODE_Y, {});
            }
            if(!this.hasIntertest){
                this.hideInterestFields();
                if(this.unPaidPrincipal > 0 && this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.RENDERED]){
                  this.form.get('lnPaymentAmount')[this.params][FccGlobalConstant.REQUIRED] = true;
                }
              }
            this.hideOutstandingFields();
            if(this.form.get('adhocPaymentAllowed').value === FccGlobalConstant.CODE_N){
              this.populateValueToFields(this.selectedTnx);
              this.form.get('freeFormatText')[this.params][FccGlobalConstant.RENDERED] = false;
            }
            this.updateRemittanceInstructions();
          } else if(data && dataValue && dataValue.length === 0){
            this.patchFieldValueAndParameters(this.form.get('schedulePayment'),null, {});
            this.getInterestDetails();
            this.hasRepaymentData = false;
            this.form.get('viewRepaymentSchedule')[this.params][FccGlobalConstant.RENDERED] = false;
          }
        }));
    }
  }
  clearFieldData() {
    this.form.get('lnInterestAmt').setValue(null);
    this.form.get('lnPaymentAmount').setValue(null);
    this.form.get('freeFormatText').setValue(null);
    this.patchFieldValueAndParameters(this.form.get('repaymentScheduleDate'),null, {});
    this.patchFieldValueAndParameters(this.form.get('repaymentOrgPrinAmt'), null, {});
    this.patchFieldValueAndParameters(this.form.get('repaymentOrgIntAmt'),null, {});
  }
  hideOutstandingFields(){
    this.form.get('paymentBalanceOutstanding')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('lnPaymentCurrency')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
  }

  hideInterestFields(){
    this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('lnInterestAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.form.get('lnInterestAmountCurrency')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('principlePmtOrinterestPmtErrToBeFilled')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('lnInterestAmt').clearValidators();
    this.form.get('lnInterestAmt').setValue(null);
    this.form.get('paymentBalanceOutstanding').updateValueAndValidity();
  }

  hideNavigation() {
    setTimeout(() => {
      const ele = document.getElementById('next');
      if (ele) {
        this.commonService.announceMission('yes');
        this.commonService.resetSelectedStepper.next([1,2,3]);
        this.disableFields();
      } else {
        this.hideNavigation();
      }
    }, FccGlobalConstant.LENGTH_500);
  }
  
  disableFields() {
    if (this.hasRepaymentData && !this.selectedTnx) {
      const fieldArray = ['lnPmtCurrency', 'lnPaymentAmount', 'loanEffectiveDate',
        'freeFormatText', 'lnInterestAmt', 'lnInterestAmountCurrency','paymentRemittanceInst'];
      fieldArray.forEach(field => {
        this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      });
    }
  }

  enableFields() {
    if(this.hasRepaymentData && !this.selectedTnx){
      const fieldArray = ['lnPmtCurrency','lnPaymentAmount','loanEffectiveDate','freeFormatText'];
      fieldArray.forEach(field=>{
        this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      });
    }
  }
  

  getTableColumns() {
    this.tableColumns = [];
    this.tableColumns = [
      {
        field: 'itemNo',
        header: `${this.translateService.instant('itemNo')}`,
        width: '6%'
      }, {
        field: 'dueDate',
        header: `${this.translateService.instant('dueDate')}`,
        width: '9%'
      },
      {
        field: 'paymentAmt',
        header: `${this.translateService.instant('paymentAmt')}`,
        width: '10%',
        direction: 'right'
      }];
    if (this.hasIntertest) {
      this.tableColumns.push(
        {
          field: 'interestAmt',
          header: `${this.translateService.instant('interestAmt')}`,
          width: '10%',
          direction: 'right'
        });
    }
    this.tableColumns.push({
      field: 'principleAmt',
      header: `${this.translateService.instant('principleAmt')}`,
      width: '10%',
      direction: 'right'
    });
    if (this.hasIntertest) {
      this.tableColumns.push(
        {
          field: 'unpaidInterestAmt',
          header: `${this.translateService.instant('unpaidInterestAmt')}`,
          width: '10%',
          direction: 'right'
        });
    }
    this.tableColumns.push({
      field: 'unpaidPrincipleAmt',
      header: `${this.translateService.instant('unpaidPrincipleAmt')}`,
      width: '10%',
      direction: 'right'
    },{
      field: 'remainingAmt',
      header: `${this.translateService.instant('remainingAmt')}`,
      width: '10%',
      direction: 'right'
    }, {
      field: 'hasPendingTransaction',
      header: `${this.translateService.instant('Status')}`,
      width: '10%',
      direction: 'left'
    });
    return this.tableColumns;
  }
  
  ngOnDestroy() {
    this.checkErrors();
    if (this.subscriptionArray && this.subscriptionArray.length > 0){
      this.subscriptionArray.forEach(sub => {
        sub.unsubscribe();
      });
    }
    this.stateService.setStateSection(FccGlobalConstant.LN_REPAYMENT, this.form);
  }
}
