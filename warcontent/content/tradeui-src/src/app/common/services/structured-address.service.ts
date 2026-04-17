import { Injectable } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { validateSwiftCharSet, validateLEICode } from '../validators/common-validator';
import { Constants } from '../constants';
import { CommonService } from './common.service';

@Injectable({
  providedIn: 'root'
})
export class StructuredAddressService {

  constructor(public fb: UntypedFormBuilder, public commonService: CommonService) { }
  SNAForm: UntypedFormGroup;
  mandatorySNAFields: string[];
  LEIValidationRegex: string;
  newAddressFields = ['department', 'subDepartment', 'streetName', 'buildingNumber',
    'buildingName', 'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocation',
    'districtName', 'countrySubDiv', 'Country'];
  SNAFields = ['department', 'subDepartment', 'streetName', 'buildingNumber', 'buildingName',
    'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocationName', 'districtName', 'countrySubDivision'];


  addSNAControls(formGroup: UntypedFormGroup, prefix: string) {
    formGroup.addControl(prefix+'department', this.fb.control(''));
    formGroup.addControl(prefix+'subDepartment', this.fb.control(''));
    formGroup.addControl(prefix+'streetName', this.fb.control(''));
    formGroup.addControl(prefix+'buildingNumber', this.fb.control(''));
    formGroup.addControl(prefix+'buildingName', this.fb.control(''));
    formGroup.addControl(prefix+'floor', this.fb.control(''));
    formGroup.addControl(prefix+'postBox', this.fb.control(''));
    formGroup.addControl(prefix+'room', this.fb.control(''));
    formGroup.addControl(prefix+'postCode', this.fb.control(''));
    formGroup.addControl(prefix+'townName', this.fb.control(''));
    formGroup.addControl(prefix+'townLocation', this.fb.control(''));
    formGroup.addControl(prefix+'districtName', this.fb.control(''));
    formGroup.addControl(prefix+'countrySubDiv', this.fb.control(''));
    formGroup.addControl(prefix+'Country', this.fb.control(''));

    this.addValidators(formGroup, prefix);
    this.clearAddrline1Validators(formGroup, prefix);
  }


  addLEIControl(formGroup, prefix) {
    this.LEIValidationRegex = this.commonService.getLeiCodeRegexValue();
    formGroup.addControl(prefix+'LEI', this.fb.control('', [Validators.maxLength(Constants.LENGTH_20),
      validateLEICode(this.LEIValidationRegex)]));
  }

   clearAddrline1Validators(formGroup: UntypedFormGroup, prefix: string) {
    if(formGroup.get(prefix+'AddressLine1')) {
      formGroup.get(prefix+'AddressLine1').clearValidators();
      formGroup.get(prefix+'AddressLine1').setErrors(null);
      formGroup.get(prefix+'AddressLine1').updateValueAndValidity();
    }
  }

  clearSNAFieldValidators(formGroup: UntypedFormGroup, prefix: string) {
    for(const addrField of this.newAddressFields) {
      const controlName = prefix.concat(addrField);
      if(formGroup.get(controlName)) {
        formGroup.get(controlName).clearValidators();
        formGroup.get(controlName).setErrors(null);
        formGroup.get(controlName).updateValueAndValidity();
      }
    }
  }


  /**
    * to set mandatory SNA fields based on property(structured.address.mandatory.fields.list)
 */
  setMandatoryFields(formGroup: UntypedFormGroup, prefix: string) {
    this.mandatorySNAFields = this.commonService.getMandatorySNAFields();
    if(this.mandatorySNAFields && this.mandatorySNAFields.length > 0) {
      this.mandatorySNAFields.forEach(field => {
        if(field && field.trim() === 'country') {
          field = 'Country';
        }
        formGroup.get(prefix.concat(field.trim()))?.addValidators(Validators.required);
        formGroup.get(prefix.concat(field.trim()))?.updateValueAndValidity();
      });
    }
  }


  disableSNAFields(formGroup: UntypedFormGroup, prefix) {
    for(const addrField of this.newAddressFields) {
      const controlName = prefix.concat(addrField);
      if(formGroup.get(controlName)) {
        formGroup.get(controlName).disable();
        formGroup.get(controlName).updateValueAndValidity();
      }
    }
  }

  clearSNAFieldValues(formGroup: UntypedFormGroup, prefix) {
    for(const addrField of this.newAddressFields) {
      const controlName = prefix.concat(addrField);
      if(formGroup.get(controlName)) {
        formGroup.get(controlName).setValue('');
        formGroup.get(controlName).updateValueAndValidity();
      }
    }
  }


  enableSNAFields(formGroup: UntypedFormGroup, prefix) {
    for(const addrField of this.newAddressFields) {
      const controlName = prefix.concat(addrField);
      if(formGroup.get(controlName)) {
        formGroup.get(controlName).enable();
        formGroup.get(controlName).updateValueAndValidity();
      }
    }
  }

  /**
    * this is to display old address or SNA address when SNA is ON called from respective components
    * checks if any of the SNA fields has data, returns true.
    * else returns false
  */
  checkIfSNADataPresent(jsonContent, field) {
    if (jsonContent[field] && jsonContent[field] != null && jsonContent[field] !== '') {
      for(const addrField of this.SNAFields) {
        if(jsonContent[field][addrField] && jsonContent[field][addrField] !== null && jsonContent[field][addrField] !== '') {
          return true;
        }
      }
    }
    return false;
  }

  populateBankSNAFieldValues(formGroup: UntypedFormGroup, prefix: string, bank: any) {
    formGroup.get(`${prefix}department`).setValue(bank.DEPARTMENT);
    formGroup.get(`${prefix}subDepartment`).setValue(bank.SUBDEPARTMENT);
    formGroup.get(`${prefix}streetName`).setValue(bank.STREETNAME);
    formGroup.get(`${prefix}buildingNumber`).setValue(bank.BUILDINGNUMBER);
    formGroup.get(`${prefix}buildingName`).setValue(bank.BUILDINGNAME);
    formGroup.get(`${prefix}floor`).setValue(bank.FLOOR);
    formGroup.get(`${prefix}postBox`).setValue(bank.POSTBOX);
    formGroup.get(`${prefix}room`).setValue(bank.ROOM);
    formGroup.get(`${prefix}postCode`).setValue(bank.POSTCODE);
    formGroup.get(`${prefix}townName`).setValue(bank.TOWNNAME);
    formGroup.get(`${prefix}townLocation`).setValue(bank.TOWNLOCATIONNAME);
    formGroup.get(`${prefix}districtName`).setValue(bank.DISTRICTNAME);
    formGroup.get(`${prefix}countrySubDiv`).setValue(bank.COUNTRYSUBDIVISION);
    formGroup.get(`${prefix}Country`).setValue(bank.COUNTRY);
  }

  addValidators(formGroup: UntypedFormGroup, prefix: string) {
    formGroup.get(prefix+'department').setValidators([Validators.maxLength(Constants.LENGTH_70), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'subDepartment').setValidators([Validators.maxLength(Constants.LENGTH_70), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'streetName').setValidators([Validators.maxLength(Constants.LENGTH_70), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'buildingNumber').setValidators([Validators.maxLength(Constants.LENGTH_16), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'buildingName').setValidators([Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'floor').setValidators([Validators.maxLength(Constants.LENGTH_70), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'postBox').setValidators([Validators.maxLength(Constants.LENGTH_16), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'room').setValidators([Validators.maxLength(Constants.LENGTH_70), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'postCode').setValidators([Validators.maxLength(Constants.LENGTH_16), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'townName').setValidators([Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'townLocation').setValidators([Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'districtName').setValidators([Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
    formGroup.get(prefix+'countrySubDiv').setValidators([Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
  }

}
