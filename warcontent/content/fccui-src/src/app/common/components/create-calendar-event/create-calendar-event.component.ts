import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormModelService } from '../../services/form-model.service';
import { FormControlService } from '../../../corporate/trade/lc/initiation/services/form-control.service';
import { FCCFormGroup } from '../../../base/model/fcc-control.model';
import { FCCBase } from '../../../base/model/fcc-base';
import { HOST_COMPONENT } from '../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { TranslateService } from '@ngx-translate/core';
import { StaticDataStateService } from '../../../corporate/staticData/common/services/static-data-state.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { CommonService } from '../../services/common.service';
import { PhrasesService } from '../../services/phrases.service';
import { FccBusinessConstantsService } from '../../core/fcc-business-constants.service';
import { LcConstant } from '../../../corporate/trade/lc/common/model/constant';
import { compareEndDateWithStartDate, compareStartDateWithEndDate, validateRepeatOnDayOfWeek, validateRepeatOnDayofMonth } from '../../../corporate/trade/lc/initiation/validator/validateCalendarEvents';
import { UtilityService } from '../../../corporate/trade/lc/initiation/services/utility.service';
import { Validators } from '@angular/forms';

@Component({
  selector: 'fcc-create-calendar-event',
  templateUrl: './create-calendar-event.component.html',
  styleUrls: ['./create-calendar-event.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: CreateCalendarEventComponent }]
})
export class CreateCalendarEventComponent extends FCCBase implements OnInit , OnDestroy{
 
  constructor(protected formModelService: FormModelService,
    protected formControlService: FormControlService,
    protected stateService: StaticDataStateService, protected translateService: TranslateService,
    protected commonService: CommonService, protected phraseService: PhrasesService,
    protected utilityService: UtilityService
    ) {
    super();
  }


    form: FCCFormGroup;
    sectionName = 'createCalendarEventDetails';
     module = `${this.translateService.instant(this.sectionName)}`;
     formStatusSubscription: any;
     TYPE_PRIVATE = '02';
     EVENT_TYPE = 'eventType';
     descriptionNarrative = 'descriptionOfEvent';
     enteredCharCounts = 'enteredCharCount';
     cols = 'cols';
     lcConstant = new LcConstant();
     params = this.lcConstant.params;
     rendered = this.lcConstant.rendered;
     defautValue = 'defautValue';
     RECURRING_EVENT_VALUE = 'R';
     ONE_TIME_EVENT_VALUE = 'F';
     RECURRING_TYPE_DEFAULT_VALUE = '03';
     RECURRING_TYPE_WEEK = '02';
     numberOfSpacesRecurring = 5;
     numberOfSpacesOneTime = 2;
     spaceRecurring = 'spaceRecurring';
     spaceOneTime = 'spaceOneTime';


  ngOnInit(): void {
   this.initializeFormGroup();
    this.formStatusSubscription = this.form.statusChanges.subscribe(result => {
       this.emitStatusResult(result);
   });
  }


  initializeFormGroup() {
      this.form = this.stateService.getSectionData(this.sectionName);
      this.setDefaultValueForEventType(this.TYPE_PRIVATE);
      const recurringEventToggleValue = this.form.get(FccGlobalConstant.RECURRING_EVENT_TOGGLE).value;
      if (recurringEventToggleValue !== FccBusinessConstantsService.YES) {
        this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.addspaceAlignment(true, this.numberOfSpacesOneTime, this.spaceOneTime);
      }
      this.form.updateValueAndValidity();
  }
  
  setDefaultValueForEventType(defaultValue: string) {
    const eventTypeOptions = this.form.get(this.EVENT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    eventTypeOptions.forEach((element) => {
      if (element.value === defaultValue) {
        element[FccGlobalConstant.CHECKED] = true;
      } else {
        element[FccGlobalConstant.CHECKED] = false;
      }
    });
  }

  emitStatusResult(result: string) {
    if(result === 'VALID') {
      this.commonService.staticDataFormStatus$.next(true);
    }
    else {
      this.commonService.staticDataFormStatus$.next(false);
    }
  }

  updateDescriptionOfEventCount() {
    if (this.form.get(this.descriptionNarrative) && this.form.get(this.descriptionNarrative).value) {
      const columnLength = this.form.get(this.descriptionNarrative)[FccGlobalConstant.PARAMS][this.cols];
      const count = this.commonService.counterOfPopulatedData(this.form.get(this.descriptionNarrative).value, columnLength);
      this.form.get(this.descriptionNarrative)[FccGlobalConstant.PARAMS][this.enteredCharCounts] = count;
    }
  }

  onBlurDescriptionOfEvent() {
    this.updateDescriptionOfEventCount();
    this.commonService.validateNarrativeTextAreaCount(this.form, this.descriptionNarrative);
  }

  onKeyupDescriptionOfEvent() {
    this.onBlurDescriptionOfEvent();
  }
  
  onFocusDescriptionOfEvent() {
    this.onBlurDescriptionOfEvent();
  }

  onClickPhraseIcon(event: any, key: any) {
    this.phraseService.getPhrasesDetails(this.form, 'ALL', key);
  }

  onClickRecurringType() {
    this.toggleRepeatOnfields(true);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE)[this.params][this.rendered] = false;
  }

  onClickEffectiveFromDate() {
    this.validateEffectiveFromField();
    this.checkAndClearValidatorForDateRange(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE);
    this.validateRepeatOn();
  }

  onClickEndsOnDate() {
    this.validateEndsOnDate();
    this.checkAndClearValidatorForDateRange(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE);
    this.validateRepeatOn();
  }

  checkAndClearValidatorForDateRange(dateField: string) {
    const effectiveFromDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value;
    const endsOnDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value;
    if (effectiveFromDate && endsOnDate && (effectiveFromDate < endsOnDate)) {
      this.form.get(dateField).clearValidators();
      this.form.get(dateField).updateValueAndValidity();
    }
  }

  onClickRepeatOnDayOfMonth() {
    const repeatOnDayOfMonth = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).value;
    if (repeatOnDayOfMonth) {
      this.validateRepeatOnDayOfMonth();
      if (repeatOnDayOfMonth >= FccGlobalConstant.DATE_29) {
        this.showNoteForDayofMonth(repeatOnDayOfMonth, true);
      }
      else {
        this.showNoteForDayofMonth(repeatOnDayOfMonth, false);
      }
    }
   
  }
  showNoteForDayofMonth(repeatOnDayofMonth: any, render: boolean) {
    if (render) {
      this.patchFieldParameters(this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE), {
        label: `${this.translateService.instant(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE, { fieldValue: repeatOnDayofMonth })}`
      });
      this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE)[this.params][this.rendered] = true;
    }
    else {
      this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE)[this.params][this.rendered] = false;
    }
    
  }

  onClickRepeatOnDayOfWeek() {
    const repeatOnDayOfWeekValue = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).value;
    if (repeatOnDayOfWeekValue) {
      this.validateRepeatOnDayOfWeek();
    }
  }

  validateRepeatOn() {
    const recurringType = this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE).value;
    const repeatOnDayOfMonth = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).value;
    const repeatOnDayofWeek = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).value;
    if (recurringType === this.RECURRING_TYPE_DEFAULT_VALUE && repeatOnDayOfMonth) {
      this.validateRepeatOnDayOfMonth();
    }
    else if (recurringType === this.RECURRING_TYPE_WEEK && repeatOnDayofWeek) {
      this.validateRepeatOnDayOfWeek();
    }

  }
  
  validateRepeatOnDayOfMonth() {
    const startDateString = this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value;
    const endDateString = this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value;
    if (startDateString && endDateString) {
    const startDate = new Date(this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value);
    const endDate = new Date(this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value);
    const repeatOnDayOfMonth = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).value;
    // Create a new date based on the start date and set the day to repeatOn
    const recurringDate = new Date(startDate.getFullYear(), startDate.getMonth(), repeatOnDayOfMonth);
    // If recurringDate is before startDate, move it to next month
    if (recurringDate < startDate) {
       recurringDate.setMonth(recurringDate.getMonth() + 1);
    }
    // If recurringDate is after endDate, set error
    if (recurringDate > endDate) {
      this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setValidators([validateRepeatOnDayofMonth]);
    }
    else {
      this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).clearValidators();
    }
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).updateValueAndValidity();
   }
  }

  validateRepeatOnDayOfWeek() {
    const startDateString = this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value;
    const endDateString = this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value;
    if (startDateString && endDateString) {
    const startDate = new Date(this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value);
    const endDate = new Date(this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value);
    const repeatOnDayOfWeek = this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).value;
    // Create a new date based on the start date
    const recurringDate = new Date(startDate.getTime());
    // Adjust the day of the week to match JavaScript's getDay() method
    const adjustedDayOfWeek = repeatOnDayOfWeek - 1;
    // Move the recurringDate to the desired day of the week
    while (recurringDate.getDay() !== adjustedDayOfWeek) {
        recurringDate.setDate(recurringDate.getDate() + 1);
    }
    // If recurringDate is after endDate, set error
    if (recurringDate > endDate) {
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setValidators([validateRepeatOnDayOfWeek]);
    }
    else {
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).clearValidators();
    }
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).updateValueAndValidity();
  }
}

  validateEndsOnDate() {
    const effectiveFromDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value;
    const endsOnDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value;
    if (effectiveFromDate && endsOnDate && (effectiveFromDate > endsOnDate) ) {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setValidators([compareEndDateWithStartDate]);
    }
    else
    {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).clearValidators();
      if (this.commonService.isEmptyValue(endsOnDate)) {
        this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setValidators([Validators.required]);
        this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setErrors({ required : true });
      }
    }  
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).updateValueAndValidity();
  }

  validateEffectiveFromField() {
    const effectiveFromDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).value;
    const endsOnDate = this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).value;
    if (effectiveFromDate && endsOnDate && (effectiveFromDate > endsOnDate) ) {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setValidators([compareStartDateWithEndDate]);
    }
    else {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).clearValidators();
      if (this.commonService.isEmptyValue(effectiveFromDate)) {
        this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setValidators([Validators.required]);
        this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setErrors({ required : true });
      }
    }
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).updateValueAndValidity();
  }

  onClickRecurringEventToggle() {
    const recurringEventToggleValue = this.form.get(FccGlobalConstant.RECURRING_EVENT_TOGGLE).value;
    if (recurringEventToggleValue === FccBusinessConstantsService.YES) {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_API_FIELD).setValue(this.RECURRING_EVENT_VALUE);
      this.setDefaultValueForRecurringEventType(this.RECURRING_TYPE_DEFAULT_VALUE);
      this.toggleRecurringEventFields(true);
      this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setErrors({ required : true });
      this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setErrors({ required : true });
      this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE).setErrors(null);
      this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE).setValue(null);
      this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE).clearValidators();
      this.toggleRepeatOnfields(true);
    }
    else {
      this.form.get(FccGlobalConstant.RECURRING_EVENT_API_FIELD).setValue(this.ONE_TIME_EVENT_VALUE);
      this.toggleRecurringEventFields(false);
      this.toggleRepeatOnfields(false);
      this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH_NOTE)[this.params][this.rendered] = false;
      this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE)[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE).setErrors({ required : true });
      this.resetRecurringFieldErrors();
    }

  }

  toggleRepeatOnfields(renderValue: boolean) {
    if (renderValue) {
      //in case of recurring event
      const recurringType = this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE).value;
      if (recurringType === this.RECURRING_TYPE_DEFAULT_VALUE) {
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setErrors({ required : true });
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setErrors(null);
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setValue(null);
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).clearValidators();
        this.form.get('spaceRepeatOnStart')[this.params][this.rendered] = true;
        this.form.get('spaceRepeatOnend')[this.params][this.rendered] = true;
        this.form.get('spaceRecurDescription')[this.params][this.rendered] = false;
        this.patchFieldParameters(this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH), { options: this.getOptionsForDayOfMonth() } );
      }
      else if (recurringType === this.RECURRING_TYPE_WEEK)
      {
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setErrors({ required : true });
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setErrors(null);
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setValue(null);
        this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).clearValidators();
        this.form.get('spaceRepeatOnStart')[this.params][this.rendered] = true;
        this.form.get('spaceRepeatOnend')[this.params][this.rendered] = true;
        this.form.get('spaceRecurDescription')[this.params][this.rendered] = true;
      }
      else {
        // in case of daily
        this.resetRepeatOnFields();
      }
      
    }
    else {
      //in case of one time event
      this.resetRepeatOnFields();
    }
  }

  resetRepeatOnFields() {
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH)[this.params][this.rendered] = false;
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setErrors(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setValue(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).clearValidators();
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK)[this.params][this.rendered] = false;
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setErrors(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setValue(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).clearValidators();
    this.form.get('spaceRepeatOnStart')[this.params][this.rendered] = false;
    this.form.get('spaceRepeatOnend')[this.params][this.rendered] = false;
    this.form.get('spaceRecurDescription')[this.params][this.rendered] = false;
  }

  getOptionsForDayOfMonth(): any[] {
    const listOfOptions = [];
    for(let i = 1; i <= FccGlobalConstant.MAX_DAYS_PER_MONTH; i++) {
      listOfOptions.push({ label: i.toString(), value: i.toString() });
    }
    return listOfOptions;
    }

  resetRecurringFieldErrors() {
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setErrors(null);
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setErrors(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setErrors(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setErrors(null);
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).setValue(null);
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).setValue(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).setValue(null);
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).setValue(null);
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE).clearValidators();
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE).clearValidators();
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_MONTH).clearValidators();
    this.form.get(FccGlobalConstant.REPEAT_ON_DAY_OF_WEEK).clearValidators();
  }

  setDefaultValueForRecurringEventType(defaultValue: string) {
    this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE).setValue(defaultValue);
  const recurringTypeOptions = this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
  if (recurringTypeOptions) {
    recurringTypeOptions.forEach((element) => {
      if (element.value === defaultValue) {
        element[FccGlobalConstant.CHECKED] = true;
      } else {
        element[FccGlobalConstant.CHECKED] = false;
      }
    });
  }
  }

  toggleRecurringEventFields(renderValue: boolean) {
    //toggle recurring event fields
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE)[this.params][this.rendered] = renderValue;
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE)[this.params][this.rendered] = renderValue;
    this.form.get(FccGlobalConstant.RECURRING_EVENT_EFFECTIVE_FROM_DATE)[this.params][FccGlobalConstant.REQUIRED] = renderValue;
    this.form.get(FccGlobalConstant.RECURRING_EVENT_ENDS_ON_DATE)[this.params][FccGlobalConstant.REQUIRED] = renderValue;
    this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE_LABEL)[this.params][this.rendered] = renderValue;
    this.form.get(FccGlobalConstant.RECURRING_EVENT_TYPE)[this.params][this.rendered] = renderValue;
    this.addspaceAlignment(renderValue, this.numberOfSpacesRecurring, this.spaceRecurring);
    // toggle one time event fields
    this.form.get(FccGlobalConstant.ONE_TIME_EVENT_DATE)[this.params][this.rendered] = !renderValue;
    this.addspaceAlignment(!renderValue, this.numberOfSpacesOneTime, this.spaceOneTime);
  }

  addspaceAlignment(render: boolean, numberOfSpace: number, spaceFieldPrefix: string) {
    for (let i = 1;i <= numberOfSpace; i++) {
      const spaceField = spaceFieldPrefix+i;
      if (this.form.get(spaceField)) {
        this.form.get(spaceField)[this.params][this.rendered] = render;
      }
    }

  }

  ngOnDestroy(): void {
    if (this.formStatusSubscription)
    {
      this.formStatusSubscription.unsubscribe();
    }
   }

}
