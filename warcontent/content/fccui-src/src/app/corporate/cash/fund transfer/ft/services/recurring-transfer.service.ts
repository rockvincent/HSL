import { Injectable } from '@angular/core';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { UtilityService } from '../../../../trade/lc/initiation/services/utility.service';
import { FormControlService } from '../../../../trade/lc/initiation/services/form-control.service';
import { ConfirmationService, DialogService, DynamicDialogRef } from 'primeng';
import { FCCBase } from '../../../../../base/model/fcc-base';
import { DropDownAPIService } from './../../../../../common/services/dropdownAPI.service';
import { recurrEndDateLessThanStartDate, startDateGreaterThanMaxDate, startDateLessThanMinDate, transferDateLessThanCurrentDate } from '../../../../trade/lc/initiation/validator/ValidateDates';
import { DatePipe } from '@angular/common';
import { Validators } from '@angular/forms';
import { ConfirmationDialogComponent } from '../../../../../../app/corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FccConstants } from '../../../../../common/core/fcc-constants';

interface IRecurOnModel {
  exactDay: boolean;
  lastDayOfMonth: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RecurringTransferService extends FCCBase{

  children = ['ftTransferDate','recurringftStartDate','recurringftNoOfTransactions'
  ,'recurringftFrequency','recurringrecuron', 'recurringrecuronOptions', 'recurringftEndDate','fiveSpace01' ,'sixSpace01','sevenSpace01'];
  bankName: string;
  private readonly VALUE = 'value';
  frequencyOptions= [];
  recurOnValidationMap = new Map<string, IRecurOnModel>();
  form: FCCFormGroup;
  minOffset: number;
  maxOffset: number;
  subProductCode: string;
  endDate;
  bothFields;
  recurringInitialStartDate;
  recurringFreqModeVal;
  initialDisabledFields = ['recurringftNoOfTransactions','recurringftFrequency', 'recurringftEndDate'];
  recurrEndDateSelectedVal = '';
  isRecurrValueLoaded: boolean = false;
  option: string;

  constructor(
    protected commonService: CommonService,
    protected translateService: TranslateService,
    protected utilityService: UtilityService,
    protected formModelService: FormModelService,
    protected formControlService: FormControlService,
    protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService,
    protected dialogService: DialogService,
    protected dropdownAPIService: DropDownAPIService,
    protected datepipe: DatePipe
    ){
      super();
      this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);

    }

  recurringServiceFtRecurringTransferToggle(form: any,event: any) {
    this.enableDisableRecurrFields(form);
    const checked = form.get('ftRecurringTransferToggle').value;
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(event?.checked || checked === 'Y') {
      this.children.forEach((key) =>{
        form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= !(key === 'ftTransferDate');
        if(this.option != FccGlobalConstant.TEMPLATE && form.get(key).status === FccConstants.STATUS_VALID) {
          form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= !(key === 'ftTransferDate');
        }
        const frequencyVal = typeof(form.get('recurringftFrequency').value) === 'object'?
        form.get('recurringftFrequency').value?.value : form.get('recurringftFrequency').value;
        
        if(!(form.get('recurringftFrequency') && form.get('recurringftFrequency').value &&
        (frequencyVal === FccGlobalConstant.MONTHLY || frequencyVal === FccGlobalConstant.QUARTERLY))) {
         form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
         form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
         form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }

        if (key === this.children[0]) {
          form.get(key).clearValidators();
        }
        if(this.commonService.referenceId) {
          this.isRecurrValueLoaded = false;
        }
        if(mode !== 'view' && this.isRecurrValueLoaded){
          form.get(key).reset();
        }
      });
    }
    else {
      this.confirmationTogglePopup(form, mode, event);
    }
    form.updateValueAndValidity();
  }

  initialize(form: any, productCode: string, subProductCode: string,recurringSwitch) {
    this.isRecurringEnabled(form, productCode, subProductCode,recurringSwitch);
    if(form.get(recurringSwitch).value === 'Y') {
    this.recurringftFrequency(form);

    }

    else {
      this.children.forEach((key) => {
        form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= (key === 'ftTransferDate');
        form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]= (key === 'ftTransferDate');
        form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.updateValueAndValidity();
        if (key !== this.children[0]) {
         form.get(key).clearValidators();
        }
      });
      form.updateValueAndValidity();
    }
  }

  isRecurringEnabled(form: any, productCode: string, subProductCode: string,recurringSwitch: string) {
    let isrecur = false;
    if(form.get('Bank') && form.get('Bank').value && form.get('Bank').value.shortName) {
      this.bankName =form.get('Bank').value.shortName;
    }
    this.commonService.getBankDetails().subscribe((bankRes) => {
      if(!this.commonService.isnonEMptyString(this.bankName)) {
        this.bankName = bankRes.shortName;
      }
      this.commonService
        .getParameterConfiguredValues(
          this.bankName, FccGlobalConstant.PARAMETER_P659, productCode, subProductCode
        )
        .subscribe((responseData) => {
          if (responseData && responseData.paramDataList && responseData.paramDataList.length) {
            if (responseData.paramDataList[0][FccGlobalConstant.DATA_1] === 'Y'){
           form.get(recurringSwitch)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
           form.updateValueAndValidity();
           this.recurringftFrequency(form);
           isrecur = true;
           return isrecur;
          }
        }
          else
          {
            form.get(recurringSwitch)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.updateValueAndValidity();
          }
  });
});
return isrecur;
}


recurringftFrequency(form: any) {
  if(form.get('Bank') && form.get('Bank').value && form.get('Bank').value.shortName) {
    this.bankName =form.get('Bank').value.shortName;
  }
  this.commonService.getBankDetails().subscribe((bankRes) => {
    if(!this.commonService.isnonEMptyString(this.bankName)) {
      this.bankName = bankRes.shortName;
    }
    this.commonService
      .getParameterConfiguredValues(
        this.bankName,
        FccGlobalConstant.PARAMETER_P660
      )
      .subscribe((responseData) => {
        if ( this.commonService.isNonEmptyValue(responseData) && this.commonService.isNonEmptyValue(responseData.paramDataList) ) {
          if (responseData.paramDataList && responseData.paramDataList.length) {
            this.frequencyOptions = [];
            const frequencyOption = responseData.paramDataList;

            frequencyOption.forEach((element) => {
              const format: { label: string, value: any } = {
                 label: this.translateService.instant(
                  element[FccGlobalConstant.KEY_2]),
                  value: {
                    label:  element[FccGlobalConstant.KEY_2],
                  value : element[FccGlobalConstant.KEY_2],
                  shortName : element[FccGlobalConstant.KEY_2],
                  id: element[FccGlobalConstant.KEY_2].toString().toLowerCase(),
                  DATA_1 : element[FccGlobalConstant.DATA_1],
                  DATA_2: element[FccGlobalConstant.DATA_2],
                  Limit: element[FccGlobalConstant.DATA_3]

                  }
              };
              this.frequencyOptions.push(format);
              this.recurOnValidationMap.set(element[FccGlobalConstant.KEY_2],{
                  exactDay: this.convertYandNtoBoolean(element[FccGlobalConstant.DATA_1]),
                  lastDayOfMonth: this.convertYandNtoBoolean(element[FccGlobalConstant.DATA_2]),
                }
              );
            });
                      this.patchFieldParameters(
                        form.get('recurringftFrequency'),
                        { options: this.frequencyOptions });
                        form.updateValueAndValidity();

                    const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.frequencyOptions,
                      'recurringftFrequency', form);
                    if (valObj && valObj[this.VALUE])
                    {
                       form.get('recurringftFrequency').patchValue(valObj[this.VALUE]);
                    }
                    }
                    return form;

        }
      });
  });
  return form;
}

    onclickfrequencyDropdown(event: any, form: any) {
      const count = this.checkStartDateNfrequency(form);
      let frequencyVal;
      this.recurrEndDateSelectedVal = '';

      const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
      if(mode !== 'view'){
        form.get('recurringftEndDate').reset();
      }
      if(form.get('recurringftFrequency')?.value){
        frequencyVal = form.get('recurringftFrequency').value;
      }
      if (event?.value || this.commonService.isnonEMptyString(frequencyVal)) {
        if(mode !== 'view'){
          form.get('recurringftFrequency').setValue(event.value);
          form.get('recurringftFrequency').updateValueAndValidity();
          if (event?.value?.value === 'MONTHLY' || event?.value?.value === 'QUARTERLY'){
            form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            this.dateValidationRecurringEndDate(form,form.get('recurringftStartDate').value);
            form.updateValueAndValidity();
          }
          else
          {
            form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.updateValueAndValidity();
          }
        } else {
          if (typeof(frequencyVal) === 'object') {
            frequencyVal = frequencyVal.value;
          }
          if ((frequencyVal && frequencyVal.toUpperCase() === 'MONTHLY' || frequencyVal.toUpperCase() === 'QUARTERLY') ||
           (frequencyVal.value &&(
                    frequencyVal.value.toUpperCase() === 'MONTHLY' || frequencyVal.value.toUpperCase === 'QUARTERLY'))){
            form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.updateValueAndValidity();
          } else {
            form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.updateValueAndValidity();
          }
        }
      }
      if(mode !== 'view' && count > 0 && this.isRecurrValueLoaded){
        form.get('recurringftFrequency').setValue(null);
        form.get('recurringftFrequency').updateValueAndValidity();
      }
      return form;
    }

 resetFieldValues(form: any){
    form.get('ftTransferDate').setValue('');
    form.get('ftTransferDate').setErrors(null);
    form.get('recurringftStartDate').setValue('');
    form.get('recurringftNoOfTransactions').setValue('');
    form.get('recurringftFrequency').setValue('');
    form.get('recurringrecuron').setValue('');
    form.get('recurringftEndDate').setValue('');
}

/**
 * Show reurring fields for master
 * @param key
 * @returns
 */
  showRecurringFieldsForMaster(isMaster: boolean, form: FCCFormGroup, isEventTab: boolean): void {
    if(isMaster || isEventTab){
      if(form && form.get('ftRecurringTransferToggle') &&
          form.get('ftRecurringTransferToggle').value === 'Y'){
          this.recurringServiceFtRecurringTransferToggle(form,'');
          this.validateStartDate(form,FccGlobalConstant.FT_START_DATE);
          this.showEndDate(form);
          this.onclickfrequencyDropdown(event,form);
          this.ValidateNoOfTransactions(form);
          this.cleardFieldValueOnstartdateChange(form);
          this.recurringFreqModeVal = form.get('recurringftFrequency')?.value?.value;
          this.enableDisableRecurrFields(form);

      }
    }
  }


    convertYandNtoBoolean(key: string): boolean {
      if (key === 'Y') {
        return true;
      }
      return false;
    }

    getstartDateForRecurring(form: any, productCode: any, subProductCode: any) {
      if(form.get('Bank') && form.get('Bank').value && form.get('Bank').value.shortName) {
        this.bankName =form.get('Bank').value.shortName;
      }
      this.commonService.getBankDetails().subscribe((bankRes) => {
        if(!this.commonService.isnonEMptyString(this.bankName)) {
          this.bankName = bankRes.shortName;
        }


        this.commonService
          .getParameterConfiguredValues(
            this.bankName,
            FccGlobalConstant.PARAMETER_P658,
            FccGlobalConstant.PRODUCT_FT,
            subProductCode
          )
          .subscribe((responseData) => {
            if (
              this.commonService.isNonEmptyValue(responseData) &&
              this.commonService.isNonEmptyValue(responseData.paramDataList && responseData.paramDataList[0])
            ) {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const currentDate = new Date();
              this.minOffset = parseInt(
                responseData.paramDataList[0][FccGlobalConstant.DATA_1],
                10
              );
              this.maxOffset = parseInt(
                responseData.paramDataList[0][FccGlobalConstant.DATA_2],
                10
              );
             form.get(FccGlobalConstant.FT_START_DATE)[FccGlobalConstant.PARAMS][
                FccGlobalConstant.MIN_START_DATE
              ] = this.utilityService.formatDate(this.utilityService.getDateWithOffset(this.minOffset),
              FccGlobalConstant.DATE_FORMAT_YYYY_MM_DD);

              form.get(FccGlobalConstant.FT_START_DATE)[FccGlobalConstant.PARAMS][
                FccGlobalConstant.MAX_START_DATE
              ] = this.utilityService.formatDate(this.utilityService.getDateWithOffset(this.maxOffset),
              FccGlobalConstant.DATE_FORMAT_YYYY_MM_DD);
            }
          });
      });
    }

    validateStartDate(form: FCCFormGroup, element:any) {
      if(form.get(element)) {
       const convertedDate = this.datepipe.transform(form.get(element).value,FccGlobalConstant.DATE_FORMAT_YYYY_MM_DD);
       form.get(element)['params']['displayMinStartDate'] =
       this.datepipe.transform(form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.MIN_START_DATE],
       this.utilityService.dateFormat[localStorage.getItem('language')]);
       form.get(element)['params']['displayMaxStartDate'] =
       this.datepipe.transform(form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.MAX_START_DATE],
       this.utilityService.dateFormat[localStorage.getItem('language')]);
       const currentDate = this.datepipe.transform(new Date(),FccGlobalConstant.DATE_FORMAT_YYYY_MM_DD);
       if(convertedDate && convertedDate < currentDate) {
        form.get(element).setValidators([transferDateLessThanCurrentDate]);
        form.get(element).markAsDirty();
        form.get(element).updateValueAndValidity();
       }
      else if(convertedDate < form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.MIN_START_DATE]) {

           form.get(element).setValidators([startDateLessThanMinDate]);
           form.get(element).markAsDirty();
           form.get(element).updateValueAndValidity();
         }
        else if(convertedDate > form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.MAX_START_DATE]) {


             form.get(element).setValidators([startDateGreaterThanMaxDate]);
             form.get(element).markAsDirty();
             form.get(element).updateValueAndValidity();
           }
           else if(!(form.get(element).errors && (form.get(element).errors['transferDateIsHoliday'] ||
           form.get(element).errors['transferDateIsExceedingFutureDate'] ||form.get(element).errors['invalidDate']))) {
             form.get(element).clearValidators();
             if(form.get(element)['params']['rendered'] == true) {
              if(this.option != FccGlobalConstant.TEMPLATE) {
                form.get(element).setValidators(Validators.required);
              }
            }
           }
           form.get(element).updateValueAndValidity();
      }
     }

  showEndDate(form: FCCFormGroup){
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.endDate = response.RecurringPaymentEndDate;
        this.bothFields = response.RecurringPaymentBothFields;
        if (this.endDate){
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          form.get('recurringftNote')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringftNoteEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('recurringftNoteEndDate').setValue(this.translateService.instant('recurringFTEndDateNote'));

        }
        else{
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          if(form.get('recurringftNoOfTransactions').status === FccConstants.STATUS_VALID) {
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          }
          form.get('recurringftNote')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringftNoteEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }

        if (this.bothFields){
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          if(form.get('recurringftNoOfTransactions').status === FccConstants.STATUS_VALID) {
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          }
          form.get('recurringftNote')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('recurringftNote').setValue(this.translateService.instant('recurringFTBothFieldsNote'));
          form.get('recurringftNoteEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          form.get('recurringftNoteEndDate').setValue(this.translateService.instant('recurringFTEndDateNote'));
        }
      }
    });
  }


  ValidateNoOfTransactions(form: any)
{
  if (form && form.get('recurringftNoOfTransactions') && form.get('recurringftNoOfTransactions')['params']['rendered']){
    if (parseInt(form.get('recurringftNoOfTransactions').value) === 0)
     {
       const invalidNumber = FccGlobalConstant.INVALID_NUMBER;
       form.get('recurringftNoOfTransactions').setErrors({ NumberVal: { invalidNumber } });
           form.get('recurringftNoOfTransactions').markAsTouched();
     }
    else if (form.get('recurringftFrequency') && form.get('recurringftFrequency').value &&
    form.get('recurringftFrequency').value?.value === FccGlobalConstant.DAILY)
     {

      form.get('recurringftNoOfTransactions').setErrors(null);
      form.get('recurringftNoOfTransactions').updateValueAndValidity();

      if ((parseInt(form.get('recurringftNoOfTransactions').value)) >
      parseInt(form.get('recurringftFrequency').value.Limit))
      {

        form.get('recurringftNoOfTransactions').setErrors(
          ({ DailyLimit: { Limit:
            form.get('recurringftFrequency').value.Limit } }));
        form.get('recurringftNoOfTransactions').markAsTouched();
      }
      else
      {
        form.get('recurringftNoOfTransactions').clearValidators();
      }
     }
     else if (form.get('recurringftFrequency') && form.get('recurringftFrequency').value &&
      form.get('recurringftFrequency').value?.value === FccGlobalConstant.MONTHLY)
     {

      form.get('recurringftNoOfTransactions').setErrors(null);
      form.get('recurringftNoOfTransactions').updateValueAndValidity();
      if (parseInt(form.get('recurringftNoOfTransactions').value) >
       parseInt(form.get('recurringftFrequency').value.Limit))
      {

        form.get('recurringftNoOfTransactions').setErrors(
          ({ DailyLimit: { Limit:
            form.get('recurringftFrequency').value.Limit } }));
            form.get('recurringftNoOfTransactions').markAsTouched();
      }
      else{
        form.get('recurringftNoOfTransactions').clearValidators();
      }
     }
     else if (form.get('recurringftFrequency') && form.get('recurringftFrequency').value &&
      form.get('recurringftFrequency').value?.value === FccGlobalConstant.WEEKLY)
     {

      form.get('recurringftNoOfTransactions').setErrors(null);
      form.get('recurringftNoOfTransactions').updateValueAndValidity();
      if (parseInt(form.get('recurringftNoOfTransactions').value) >
       parseInt(form.get('recurringftFrequency').value.Limit))
      {

        form.get('recurringftNoOfTransactions').setErrors(
          ({ DailyLimit: { Limit:
            form.get('recurringftFrequency').value.Limit } }));
            form.get('recurringftNoOfTransactions').markAsTouched();
      }
      else{
      form.get('recurringftNoOfTransactions').clearValidators();
      }
     }
     else if (form.get('recurringftFrequency').value &&
      form.get('recurringftFrequency').value?.value === FccGlobalConstant.QUARTERLY)
     {

      form.get('recurringftNoOfTransactions').setErrors(null);
      form.get('recurringftNoOfTransactions').updateValueAndValidity();
      if (parseInt(form.get('recurringftNoOfTransactions').value) >
       parseInt(form.get('recurringftFrequency').value.Limit))
      {

        form.get('recurringftNoOfTransactions').setErrors(
          ({ DailyLimit: { Limit:
            form.get('recurringftFrequency').value.Limit } }));
            form.get('recurringftNoOfTransactions').markAsTouched();
      }
      else{
        form.get('recurringftNoOfTransactions').clearValidators();
        }
     }
     else if (form.get('recurringftFrequency') && form.get('recurringftFrequency').value &&
      form.get('recurringftFrequency').value?.value === FccGlobalConstant.YEARLY)
     {

      form.get('recurringftNoOfTransactions').setErrors(null);
      form.get('recurringftNoOfTransactions').updateValueAndValidity();
      if (parseInt(form.get('recurringftNoOfTransactions').value) >
       parseInt(form.get('recurringftFrequency').value.Limit))
      {

        form.get('recurringftNoOfTransactions').setErrors(
          ({ DailyLimit: { Limit:
            form.get('recurringftFrequency').value.Limit } }));
            form.get('recurringftNoOfTransactions').markAsTouched();
      }
      else{
        form.get('recurringftNoOfTransactions').clearValidators();
        }
     }

     if(this.option === FccGlobalConstant.TEMPLATE) {
      form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
     }

     form.addFCCValidators(
      'recurringftNoOfTransactions',
      Validators.pattern(FccGlobalConstant.NUMBER_REGEX),
      0
    );
     }
      return form;
    }

  dateValidationRecurringEndDate(form, dateString: any) {
    const date = new Date(dateString);
    const exactDate = date.getDate();
    if (31 === exactDate) {
      form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
      form.get('recurringrecuronOptions').setValue('02');
    } else {
      form.get('recurringrecuronOptions').setValue('01');
      form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    }
    if (28 < exactDate && form.get('recurringrecuronOptions').value !== '02') {
      this.openConfirmationPopup(form, exactDate, true);
    }
  }

  isLastDayOfMonth(date: Date): boolean {
    const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return date.getDate() === lastDayOfMonth;
  }

  openConfirmationPopup(form, exactDate, openPopupFlag?: boolean) {
    if (28 < exactDate && (form.get('recurringrecuronOptions').value === '01' || openPopupFlag)) {
      const headerField = `${this.translateService.instant('recurringFTfrequencyHeader')}`;
      const message = `${this.translateService.instant('recurringFTfrequencyBodyMsg')}`;
      //const direction = 'direction';
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: headerField,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: {
          locaKey: message,
          showNoButton: false,
          showYesButton: false,
          showOkButtonPrimary: true
        }
      });
    }
  }

  confirmationTogglePopup(form, mode, event) {
    if (this.commonService.isnonEMptyString(form.get('recurringftStartDate').value)) {
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('recurringFTtoggleHeader')}`,
        width: '40em',
        styleClass: 'fileUploadClass',
        style: { direction: localStorage.getItem('langDir') },
        modal: true,
        closeOnEscape: true,
        data: {
          locaKey: `${this.translateService.instant('recurringFTtoggleBodyMsg')}`
        },
        baseZIndex: 9999,
        autoZIndex: true
      });
      let toggleEvent = false;
      dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() === 'yes') {
          toggleEvent = true;
          form.get('recurringftNote')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          form.get('recurringftNoteEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.children.forEach((key) => {
            form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = (key === 'ftTransferDate');
            if(this.option !== FccGlobalConstant.TEMPLATE) {
              form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = (key === 'ftTransferDate');
            }
            if (key !== this.children[0]) {
              form.get(key).clearValidators();
            }
            form.get(key).reset();
          });
          if (mode !== 'view' && event !== '' && this.isRecurrValueLoaded) {
            this.resetFieldValues(form);
          }
          form.get('recurringftEndDate')[FccGlobalConstant.PARAMS]['minDate'] = new Date();
          form.updateValueAndValidity();
        } else {
          toggleEvent = false;
          form.get('ftRecurringTransferToggle').setValue('Y');
          return;
        }
      });
      dialogRef.onDestroy.subscribe( () => {
        if(!toggleEvent){
          form.get('ftRecurringTransferToggle').setValue('Y');
        }
      });

    } else {
      if (mode !== 'view' && event !== '' && this.isRecurrValueLoaded) {
        this.resetFieldValues(form);
      }
      if(form.get('recurringftNote')){
        form.get('recurringftNote')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        form.get('recurringftNoteEndDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
      this.children.forEach((key) => {
        form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = (key === 'ftTransferDate');
        form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = (key === 'ftTransferDate');
        if (key !== this.children[0]) {
          form.get(key).clearValidators();
          form.get(key).reset();
        }
      });
    }
  }

  checkStartDateNfrequency(form) {
    let count = 0;
    if (this.commonService.isEmptyValue(form.get('recurringftStartDate').value)) {
      form.get('recurringftStartDate').setErrors({ required: true });
      form.get('recurringftStartDate').markAsDirty();
      form.get('recurringftStartDate').markAsTouched();
      form.updateValueAndValidity();
      count++;
    }
    if (this.commonService.isEmptyValue(form.get('recurringftFrequency').value?.value)) {
      form.get('recurringftFrequency').setErrors({ required: true });
      form.get('recurringftFrequency').markAsDirty();
      form.get('recurringftFrequency').markAsTouched();
      form.updateValueAndValidity();
      count++;
    }
    if (count === 0) {
      form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    }
    return count;
  }

  cleardFieldValueOnstartdateChange(form) {
    const rd = new Date(this.recurringInitialStartDate);
    const sd = new Date(form.get('recurringftStartDate').value);
    if (this.commonService.isNonEmptyValue(this.recurringInitialStartDate)
      && rd.getTime() !== sd.getTime()) {
      form.get('recurringftFrequency').setValue('');
      form.get('recurringftEndDate').setValue('');
      form.get('recurringftFrequency').reset();
      form.get('recurringftFrequency').setErrors(null);
      form.get('recurringftEndDate').setErrors(null);
      form.get('recurringftNoOfTransactions').setValue('');
      form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
    //During creation, the recurFtFrequencyVal is picked from .value.value, but during details->events, its picked from .value
    const recurFtFrequencyVal = form.get('recurringftFrequency')?.value?.value ?? form.get('recurringftFrequency')?.value;
    if (this.commonService.isNonEmptyValue(this.recurringFreqModeVal) &&
      this.recurringFreqModeVal !== recurFtFrequencyVal) {
      form.get('recurringftEndDate').setValue('');
      form.get('recurringftEndDate').setErrors(null);
      form.get('recurringftNoOfTransactions').setValue('');
      if (recurFtFrequencyVal === 'MONTHLY' ||
          recurFtFrequencyVal === 'QUARTERLY') {
        form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      }
      else {
        form.get('recurringrecuron')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        form.get('recurringrecuronOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
    }
    form.updateValueAndValidity();
  }

  calculateRecurringNoOfTransfers(startDate, endDate, tnxFrequency, exactDay: boolean = false) {

    if (this.commonService.isEmptyValue(startDate) || this.commonService.isEmptyValue(endDate)) {
      return;
    }
    if(endDate < startDate){
      return '';
    }
    let lesserEndDay = false;
    let finalNoOfTransfers = 0;
    if (startDate > endDate) {
      lesserEndDay = true;
    }
    const diffInDays = this.calculateDateDifference(startDate, endDate);
    switch (tnxFrequency?.toUpperCase()) {
      case "DAILY":
        finalNoOfTransfers = diffInDays;
        break;
      case "WEEKLY":
        finalNoOfTransfers = Math.floor(diffInDays / 7);
        break;
      case "MONTHLY":
        finalNoOfTransfers = Math.floor(diffInDays / 30);
        if (lesserEndDay && exactDay && finalNoOfTransfers != 0) {
          finalNoOfTransfers -= 1;
        }
        break;
      case "QUARTERLY":
        finalNoOfTransfers = Math.floor(diffInDays / 90);
        if (lesserEndDay && exactDay && finalNoOfTransfers != 0) {
          finalNoOfTransfers -= 1;
        }
        break;
      case "YEARLY":
        finalNoOfTransfers = Math.floor(diffInDays / 360);
        if (lesserEndDay && exactDay && finalNoOfTransfers != 0) {
          finalNoOfTransfers -= 1;
        }
        break;
    }
    return finalNoOfTransfers + 1;

  }

  calculateRecurringEndDate(startDate, tnxFrequency, noOftransfers, recurrOnVal?) {
    if (this.commonService.isEmptyValue(noOftransfers)) {
      return this.recurrEndDateSelectedVal;
    }
    const transfers = noOftransfers - 1;
    const tnxStartDate = new Date(startDate);
    let finalEndDate = new Date(startDate);
    switch (tnxFrequency?.toUpperCase()) {
      case "DAILY":
        finalEndDate.setDate(tnxStartDate.getDate() + transfers);
        break;
      case "WEEKLY":
        finalEndDate.setDate(tnxStartDate.getDate() + transfers * 7);
        break;
      case "MONTHLY":
        if(recurrOnVal === '02'){
          finalEndDate = new Date(tnxStartDate.getFullYear(), tnxStartDate.getMonth() + transfers+1, 0);
        } else {
          finalEndDate = new Date(tnxStartDate.getFullYear(), tnxStartDate.getMonth() + transfers, tnxStartDate.getDate());
        }
        break;
      case "QUARTERLY":
        if(recurrOnVal === '02'){
          finalEndDate = new Date(tnxStartDate.getFullYear(), tnxStartDate.getMonth() + (transfers * 3) + 1, 0);
        } else {
          finalEndDate = new Date(tnxStartDate.getFullYear(), tnxStartDate.getMonth() + (transfers * 3), tnxStartDate.getDate());
        }
        break;
      case "YEARLY":
        finalEndDate = new Date(tnxStartDate.getFullYear() + transfers, tnxStartDate.getMonth(), tnxStartDate.getDate());
        break;
    }
    return finalEndDate;
  }

  calculateDateDifference(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const diffInDays = Math.floor(timeDiff / (1000 * 3600 * 24));
    return diffInDays;
  }

  enableDisableRecurrFields(form){
    if(this.commonService.isnonEMptyString(form.get('recurringftStartDate').value)){
      form.get('recurringftFrequency').enable();
      if(form.get('recurringftFrequency').status === FccConstants.STATUS_VALID) {
        form.get('recurringftFrequency')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      }
      if (this.commonService.isnonEMptyString(form.get('recurringftFrequency').value)){
        form.get('recurringftEndDate').enable();
        form.get('recurringftNoOfTransactions').enable();
        if(form.get('recurringftNoOfTransactions').status === FccConstants.STATUS_VALID) {
          form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        }
      } else{
        this.disableFormField(form, null, ['recurringftEndDate', 'recurringftNoOfTransactions']);
      }
    } else {
      this.disableFormField(form, null, this.initialDisabledFields);
    }
    form.updateValueAndValidity();
  }
  disableFormField(form, control, controlArr?){
    if(controlArr.length){
      controlArr.forEach(ele => {
        form.get(ele).disable();
      });
    } else {
      form.get(control).disable();
    }
  }

  validateRecurrEndDate(form, startDate, endDate, element){
    form.get(element)?.clearValidators();
    if(endDate < startDate){
      form.get(element).setValidators([recurrEndDateLessThanStartDate]);
    }
    form.get(element)?.updateValueAndValidity();
  }
  }





