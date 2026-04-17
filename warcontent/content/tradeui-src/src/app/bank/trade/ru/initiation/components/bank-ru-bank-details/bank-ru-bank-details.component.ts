import { DialogService } from 'primeng';
import { BankDialogComponent } from './../../../../../../common/components/bank-dialog/bank-dialog.component';
import { TranslateService } from '@ngx-translate/core';
import { validateSwiftCharSet } from './../../../../../../common/validators/common-validator';
import { Constants } from './../../../../../../common/constants';
import { CommonDataService } from './../../../../../../common/services/common-data.service';
import { IUCommonDataService } from './../../../../../../trade/iu/common/service/iuCommonData.service';
import { ValidationService } from './../../../../../../common/validators/validation.service';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { Bank } from './../../../../../../common/model/bank.model';
import { StructuredAddressService } from './../../../../../../common/services/structured-address.service';
import { CommonService } from './../../../../../../common/services/common.service';
import { CountryValidationService } from './../../../../../../common/services/countryValidation.service';
import { CountryDialogComponent } from './../../../../../../common/components/country-dialog/country-dialog.component';

@Component({
  selector: 'fcc-ru-bank-details',
  templateUrl: './bank-ru-bank-details.component.html',
  styleUrls: ['./bank-ru-bank-details.component.scss']
})

export class BankRuBankDetailsComponent implements OnInit {
  ruBankDetailsSection: UntypedFormGroup;
  tabBankType: string;
  modalBankDialogTitle: string;
  viewMode = false;
  index = 0;
  isMandatory: string;
  @Input() public brRecord;
  @Output() formReady = new EventEmitter<UntypedFormGroup>();
  isConfirmingBankMandatory = false;
  isSNAEnabled: boolean;
  mandatorySNAFields: string[];
  modalDialogTitle: string;
  isSNADataPresent = false;

  constructor(public fb: UntypedFormBuilder, public validationService: ValidationService,
              public iuCommonDataService: IUCommonDataService, public commonData: CommonDataService,
              public translate: TranslateService, public dialogService: DialogService,
              public structuredAddressService: StructuredAddressService,
              public commonService: CommonService, public countryValidationService: CountryValidationService) { }

  ngOnInit() {
    this.isSNAEnabled = this.commonService.getSNAEnabled();
    this.mandatorySNAFields = this.commonService.getMandatorySNAFields();
    this.ruBankDetailsSection = this.fb.group({
      issuingBankSwiftCode: ['', Validators.pattern(Constants.REGEX_BIC_CODE)],
      issuingBankName: ['', [Validators.required, Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      issuingBankAddressLine1: ['', [Validators.required, Validators.maxLength(Constants.LENGTH_35),
                                    validateSwiftCharSet(Constants.X_CHAR)]],
      issuingBankAddressLine2: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      issuingBankDom: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      issuingBankAddressLine4: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      confirmingBankSwiftCode: ['', [Validators.pattern(Constants.REGEX_BIC_CODE)]],
      confirmingBankName: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      confirmingBankAddressLine1: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      confirmingBankAddressLine2: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      confirmingBankDom: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      confirmingBankAddressLine4: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      adviseThruBankSwiftCode: ['', Validators.pattern(Constants.REGEX_BIC_CODE)],
      adviseThruBankName: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      adviseThruBankAddressLine1: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      adviseThruBankAddressLine2: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      adviseThruBankDom: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
      adviseThruBankAddressLine4: ['', [Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]],
    });
    if(this.isSNAEnabled) {
      this.structuredAddressService.addSNAControls(this.ruBankDetailsSection, 'issuingBank');
      this.structuredAddressService.setMandatoryFields(this.ruBankDetailsSection, 'issuingBank');
      this.structuredAddressService.addSNAControls(this.ruBankDetailsSection, 'confirmingBank');
      this.structuredAddressService.setMandatoryFields(this.ruBankDetailsSection, 'confirmingBank');
      this.structuredAddressService.addSNAControls(this.ruBankDetailsSection, 'adviseThruBank');
    }

    if (this.commonData.getDisplayMode() === Constants.MODE_VIEW) {
      this.viewMode = true;
    } else {
      this.viewMode = false;
    }
    this.checkConfirmingBankMandatory(this.brRecord.cfmInstCode);
    if (this.iuCommonDataService.getMode() === Constants.MODE_DRAFT || this.commonData.getOption() === Constants.OPTION_EXISTING) {
     this.initFieldValues();
    }

  // Emit the form group to the parent
    this.formReady.emit(this.ruBankDetailsSection);
  }

  initFieldValues() {
    this.ruBankDetailsSection.patchValue({
      issuingBankTypeCode: this.brRecord.issuingBankTypeCode,
      issuingBankSwiftCode: this.brRecord.issuingBank.isoCode,
      issuingBankName: this.brRecord.issuingBank.name,
      issuingBankAddressLine1: this.brRecord.issuingBank.addressLine1 ,
      issuingBankAddressLine2: this.brRecord.issuingBank.addressLine2 ,
      issuingBankDom: this.brRecord.issuingBank.dom,
      issuingBankAddressLine4: this.brRecord.issuingBank.addressLine4 ,
      advisingSwiftCode: this.brRecord.advisingBank.isoCode,
      advisingBankName: this.brRecord.advisingBank.name,
      advisingBankAddressLine1: this.brRecord.advisingBank.addressLine1,
      advisingBankAddressLine2: this.brRecord.advisingBank.addressLine2,
      advisingBankDom:  this.brRecord.advisingBank.dom,
      advisingBankAddressLine4:  this.brRecord.advisingBank.addressLine4,
      adviseThruBankSwiftCode: this.brRecord.adviseThruBank.isoCode,
      adviseThruBankName: this.brRecord.adviseThruBank.name,
      adviseThruBankAddressLine1: this.brRecord.adviseThruBank.addressLine1,
      adviseThruBankAddressLine2: this.brRecord.adviseThruBank.addressLine2,
      adviseThruBankDom: this.brRecord.adviseThruBank.dom ,
      adviseThruBankAddressLine4: this.brRecord.adviseThruBank.addressLine4,
      confirmingBankSwiftCode: this.brRecord.confirmingBank.isoCode,
      confirmingBankName: this.brRecord.confirmingBank.name,
      confirmingBankAddressLine1: this.brRecord.confirmingBank.addressLine1,
      confirmingBankAddressLine2: this.brRecord.confirmingBank.addressLine2,
      confirmingBankDom: this.brRecord.confirmingBank.dom,
      confirmingBankAddressLine4: this.brRecord.confirmingBank.addressLine4
    });
    if(this.isSNAEnabled) {
      this.initIssuingSNAFieldValues();
      this.initAdvisingThruSNAFieldValues();
      this.initConfirmingSNAFieldValues();
    }
  }

  initIssuingSNAFieldValues() {
    this.ruBankDetailsSection.patchValue({
      issuingBankdepartment: this.brRecord.issuingBank.department,
      issuingBanksubDepartment: this.brRecord.issuingBank.subDepartment,
      issuingBankstreetName: this.brRecord.issuingBank.streetName,
      issuingBankbuildingNumber: this.brRecord.issuingBank.buildingNumber,
      issuingBankbuildingName: this.brRecord.issuingBank.buildingName,
      issuingBankfloor: this.brRecord.issuingBank.floor,
      issuingBankpostBox: this.brRecord.issuingBank.postBox,
      issuingBankroom: this.brRecord.issuingBank.room,
      issuingBankpostCode: this.brRecord.issuingBank.postCode,
      issuingBanktownName: this.brRecord.issuingBank.townName,
      issuingBanktownLocation: this.brRecord.issuingBank.townLocationName,
      issuingBankdistrictName: this.brRecord.issuingBank.districtName,
      issuingBankcountrySubDiv: this.brRecord.issuingBank.countrySubDivision,
      issuingBankCountry: this.brRecord.issuingBank.country,

    });
  }

  initAdvisingThruSNAFieldValues() {
    this.ruBankDetailsSection.patchValue({
      adviseThruBankdepartment: this.brRecord.adviseThruBank.department,
      adviseThruBanksubDepartment: this.brRecord.adviseThruBank.subDepartment,
      adviseThruBankstreetName: this.brRecord.adviseThruBank.streetName,
      adviseThruBankbuildingNumber: this.brRecord.adviseThruBank.buildingNumber,
      adviseThruBankbuildingName: this.brRecord.adviseThruBank.buildingName,
      adviseThruBankfloor: this.brRecord.adviseThruBank.floor,
      adviseThruBankpostBox: this.brRecord.adviseThruBank.postBox,
      adviseThruBankroom: this.brRecord.adviseThruBank.room,
      adviseThruBankpostCode: this.brRecord.adviseThruBank.postCode,
      adviseThruBanktownName: this.brRecord.adviseThruBank.townName,
      adviseThruBanktownLocation: this.brRecord.adviseThruBank.townLocationName,
      adviseThruBankdistrictName: this.brRecord.adviseThruBank.districtName,
      adviseThruBankcountrySubDiv: this.brRecord.adviseThruBank.countrySubDivision,
      adviseThruBankCountry: this.brRecord.adviseThruBank.country,

    });
  }

  initConfirmingSNAFieldValues() {
    this.ruBankDetailsSection.patchValue({
      confirmingBankdepartment: this.brRecord.confirmingBank.department,
      confirmingBanksubDepartment: this.brRecord.confirmingBank.subDepartment,
      confirmingBankstreetName: this.brRecord.confirmingBank.streetName,
      confirmingBankbuildingNumber: this.brRecord.confirmingBank.buildingNumber,
      confirmingBankbuildingName: this.brRecord.confirmingBank.buildingName,
      confirmingBankfloor: this.brRecord.confirmingBank.floor,
      confirmingBankpostBox: this.brRecord.confirmingBank.postBox,
      confirmingBankroom: this.brRecord.confirmingBank.room,
      confirmingBankpostCode: this.brRecord.confirmingBank.postCode,
      confirmingBanktownName: this.brRecord.confirmingBank.townName,
      confirmingBanktownLocation: this.brRecord.confirmingBank.townLocationName,
      confirmingBankdistrictName: this.brRecord.confirmingBank.districtName,
      confirmingBankcountrySubDiv: this.brRecord.confirmingBank.countrySubDivision,
      confirmingBankCountry: this.brRecord.confirmingBank.country,

    });
  }

  openBankDialog(tabBankType: string) {
    this.tabBankType = tabBankType;
    this.translate.get('TABLE_SUMMARY_BANKS_LIST').subscribe((res: string) => {
      this.modalBankDialogTitle = res;
    });
    const ref = this.dialogService.open(BankDialogComponent, {
      data: {
        id: 'bank'
      },
        header: this.modalBankDialogTitle,
        width: '65vw',
        height: '77vh',
        contentStyle: {overflow: 'auto', height: '77vh'}
      });
    ref.onClose.subscribe((bank) => {
      if (bank) {
        this.setBanksDetails(bank);
      }
    });
  }

  openCountryDialog(type) {
    this.translate.get('TABLE_SUMMARY_COUNTRY_LIST').subscribe((res: string) => {
      this.modalDialogTitle =  res;
    });
    const ref = this.dialogService.open(CountryDialogComponent, {
        header: this.modalDialogTitle,
        width: '30vw',
        height: '65vh',
        contentStyle: {overflow: 'auto', height: '65vh'}
      });
    ref.onClose.subscribe((event) => {
      if (event) {
        this.ruBankDetailsSection.get(`${type}Country`).setValue(event);
      }
    });
  }

  setBanksDetails(bank: Bank) {
        this.ruBankDetailsSection.get(`${this.tabBankType}BankSwiftCode`).setValue(bank.BICCODE);
        this.ruBankDetailsSection.get(`${this.tabBankType}BankName`).setValue(bank.NAME);
        if(this.isSNAEnabled) {
          this.ruBankDetailsSection.get(`${this.tabBankType}Bankdepartment`).setValue(bank.DEPARTMENT);
          this.ruBankDetailsSection.get(`${this.tabBankType}BanksubDepartment`).setValue(bank.SUBDEPARTMENT);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankstreetName`).setValue(bank.STREETNAME);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankbuildingNumber`).setValue(bank.BUILDINGNUMBER);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankbuildingName`).setValue(bank.BUILDINGNAME);
          this.ruBankDetailsSection.get(`${this.tabBankType}Bankfloor`).setValue(bank.FLOOR);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankpostBox`).setValue(bank.POSTBOX);
          this.ruBankDetailsSection.get(`${this.tabBankType}Bankroom`).setValue(bank.ROOM);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankpostCode`).setValue(bank.POSTCODE);
          this.ruBankDetailsSection.get(`${this.tabBankType}BanktownName`).setValue(bank.TOWNNAME);
          this.ruBankDetailsSection.get(`${this.tabBankType}BanktownLocation`).setValue(bank.TOWNLOCATIONNAME);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankdistrictName`).setValue(bank.DISTRICTNAME);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankcountrySubDiv`).setValue(bank.COUNTRYSUBDIVISION);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankCountry`).setValue(bank.COUNTRY);
        } else {
          this.ruBankDetailsSection.get(`${this.tabBankType}BankAddressLine1`).setValue(bank.ADDRESSLINE1);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankAddressLine2`).setValue(bank.ADDRESSLINE2);
          this.ruBankDetailsSection.get(`${this.tabBankType}BankDom`).setValue(bank.DOMICILE);
        }
  }

  // Confirming Bank Mandatory Validation: when confirmation Instructions is 01(Confirm) and 02(May Add), Confirming Bank is Mandatory
checkConfirmingBankMandatory(confValue) {
  if ((this.iuCommonDataService.getSubProdCode() === 'STBY' || this.brRecord.subProductCode === 'STBY') &&
  confValue !== '' && confValue !== '03') {
    this.enableConfirmingBankDetails();
  } else {
    this.disableConfirmingBankDetails();
  }
}

enableConfirmingBankDetails() {
      this.isMandatory = '*';
      this.isConfirmingBankMandatory = true;
      if (!(this.commonData.disableTnx)) {
      this.ruBankDetailsSection.get('confirmingBankSwiftCode').enable();
      this.ruBankDetailsSection.get('confirmingBankName').clearValidators();
      this.ruBankDetailsSection.get('confirmingBankName').setValidators([Validators.required,
                 Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
      this.ruBankDetailsSection.get('confirmingBankName').enable();
      if(!this.isSNAEnabled) {
        this.ruBankDetailsSection.get('confirmingBankAddressLine1').clearValidators();
        this.ruBankDetailsSection.get('confirmingBankAddressLine1').setValidators([Validators.required,
                 Validators.maxLength(Constants.LENGTH_35), validateSwiftCharSet(Constants.X_CHAR)]);
        this.ruBankDetailsSection.get('confirmingBankAddressLine1').enable();
        this.ruBankDetailsSection.get('confirmingBankAddressLine2').enable();
        this.ruBankDetailsSection.get('confirmingBankDom').enable();
        this.ruBankDetailsSection.get('confirmingBankAddressLine4').enable();
      } else {
        this.structuredAddressService.enableSNAFields(this.ruBankDetailsSection, 'confirmingBank');
        this.structuredAddressService.addValidators(this.ruBankDetailsSection, 'confirmingBank');
        this.structuredAddressService.setMandatoryFields(this.ruBankDetailsSection, 'confirmingBank');
      }
      this.ruBankDetailsSection.updateValueAndValidity();
      }
}

disableConfirmingBankDetails() {
  this.isMandatory = '';
  this.isConfirmingBankMandatory = false;
  this.ruBankDetailsSection.get('confirmingBankSwiftCode').setValue('');
  this.ruBankDetailsSection.get('confirmingBankSwiftCode').disable();
  this.ruBankDetailsSection.get('confirmingBankName').clearValidators();
  this.ruBankDetailsSection.get('confirmingBankName').setErrors(null);
  this.ruBankDetailsSection.get('confirmingBankAddressLine1').clearValidators();
  this.ruBankDetailsSection.get('confirmingBankAddressLine1').setErrors(null);
  this.ruBankDetailsSection.get('confirmingBankName').setValue('');
  this.ruBankDetailsSection.get('confirmingBankName').disable();
  this.ruBankDetailsSection.get('confirmingBankAddressLine1').setValue('');
  this.ruBankDetailsSection.get('confirmingBankAddressLine1').disable();
  this.ruBankDetailsSection.get('confirmingBankAddressLine2').setValue('');
  this.ruBankDetailsSection.get('confirmingBankAddressLine2').disable();
  this.ruBankDetailsSection.get('confirmingBankDom').setValue('');
  this.ruBankDetailsSection.get('confirmingBankDom').disable();
  this.ruBankDetailsSection.get('confirmingBankAddressLine4').setValue('');
  this.ruBankDetailsSection.get('confirmingBankAddressLine4').disable();
  if(this.isSNAEnabled) {
    this.structuredAddressService.disableSNAFields(this.ruBankDetailsSection, 'confirmingBank');
    this.structuredAddressService.clearSNAFieldValues(this.ruBankDetailsSection, 'confirmingBank');
    this.structuredAddressService.clearSNAFieldValidators(this.ruBankDetailsSection, 'confirmingBank');
  }
  this.ruBankDetailsSection.updateValueAndValidity();
}
generatePdf(generatePdfService) {
  generatePdfService.setSectionHeader('BANK_DETAILS_LABEL', true);
  generatePdfService.setSectionDetails('BANKDETAILS_ISSUING_BANK_DETAILS', true, true, 'issuingBankDetails');
  generatePdfService.setSectionDetails('BANKDETAILS_TAB_CONFIRMING_BANK', true, true, 'confirmingBankDetails');
  generatePdfService.setSectionDetails('BANKDETAILS_TAB_ADVISE_THRU_BANK', true, true, 'advisingThruBankDetails');
 }

 changeActiveIndex(indexNo) {
  this.index = indexNo;
  }
  handleChange(e) {
    this.index = e.index;
  }
  checkIfBankAvailable(bankType): boolean {
    if (bankType && bankType !== null && this.brRecord[bankType].name) {
      return (Object.values(this.brRecord[bankType]).some(bankField => {
        return bankField !== '';
      }));
    } else {
      return false;
    }
  }

  checkIfDataPresent(jsonContent, field) {
    this.isSNADataPresent = this.structuredAddressService.checkIfSNADataPresent(jsonContent, field);
    return this.isSNADataPresent;
  }
}
