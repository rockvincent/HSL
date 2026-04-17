import { AbstractControl } from '@angular/forms';

export function compareStartDateWithEndDate(control: AbstractControl) {
      return {
        compareStartDateWithEndDate: {
        parsedDomain: control.value
      }
    };
}

export function compareEndDateWithStartDate(control: AbstractControl) {
  return {
    compareEndDateWithStartDate: {
    parsedDomain: control.value
  }
};
}

export function validateRepeatOnDayofMonth(control: AbstractControl) {
    return {
        validateRepeatOnDayofMonth: {
      parsedDomain: control.value
    }
  };
}

export function validateRepeatOnDayOfWeek(control: AbstractControl) {
  return {
    validateRepeatOnDayOfWeek: {
    parsedDomain: control.value
  }
};
}