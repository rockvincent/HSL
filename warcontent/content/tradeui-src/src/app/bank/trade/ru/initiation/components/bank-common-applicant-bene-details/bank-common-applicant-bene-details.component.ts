import { IUCommonAltApplicantDetailsComponent } from './../../../../../../trade/iu/common/components/alt-applicant-details-form/alt-applicant-details-form.component';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { BeneficiaryDialogComponent } from './../../../../../../common/components/beneficiary-dialog/beneficiary-dialog.component';
import { EntityDialogComponent } from './../../../../../../common/components/entity-dialog/entity-dialog.component';
import { Constants } from './../../../../../../common/constants';
import { CommonDataService } from './../../../../../../common/services/common-data.service';
import { Entity } from './../../../../../../common/model/entity.model';
import { IUCommonDataService } from './../../../../../../trade/iu/common/service/iuCommonData.service';
import { ValidationService } from './../../../../../../common/validators/validation.service';
import { DialogService, DynamicDialogRef } from 'primeng';
import { CountryDialogComponent } from './../../../../../../common/components/country-dialog/country-dialog.component';
import { CountryValidationService } from './../../../../../../common/services/countryValidation.service';
import { CommonService } from './../../../../../../common/services/common.service';
import { StructuredAddressService } from './../../../../../../common/services/structured-address.service';

@Component({
  selector: 'fcc-ru-bank-common-applicant-bene-details',
  templateUrl: './bank-common-applicant-bene-details.component.html',
  styleUrls: ['./bank-common-applicant-bene-details.component.scss']
})
export class BankCommonApplicantBeneDetailsComponent implements OnInit {

  @ViewChild(IUCommonAltApplicantDetailsComponent) altApplicantDetails: IUCommonAltApplicantDetailsComponent;

  @Input() type;
  @Input() public jsonContent;
  @Input() ruCommonApplicantBeneDetailsForm: UntypedFormGroup;
  modalDialogTitle: string;
  modalCountryDialogTitle: string;
  viewMode = false;
  applicantType: string;
  header: string;
  isExistingDraftMenu: boolean;
  SNAEnabled: boolean;
  LEIEnabled: boolean;
  Applicant = 'applicant';
  mandatorySNAFields: string[];
  @Output() formReady = new EventEmitter<UntypedFormGroup>();
  isDataPresent = false;

  constructor(public dialogService: DialogService, public translate: TranslateService,
              public commonDataService: CommonDataService, public iuCommonDataService: IUCommonDataService,
              public ref: DynamicDialogRef, public validationService: ValidationService,
              public countryValidationService: CountryValidationService, public commonService: CommonService,
              public structuredAddressService: StructuredAddressService ) { }

  ngOnInit() {
    this.SNAEnabled = this.commonService.getSNAEnabled();
    this.LEIEnabled = this.commonService.getLEIEnabled();
    this.mandatorySNAFields = this.commonService.getMandatorySNAFields();
    if (this.commonDataService.getDisplayMode() === Constants.MODE_VIEW) {
      this.viewMode = true;
    } else {
        this.viewMode = false;
    }
    this.isExistingDraftMenu = (this.jsonContent.tnxTypeCode === Constants.TYPE_REPORTING
      && this.commonDataService.getMode() === Constants.MODE_DRAFT);
    if (this.type === 'applicant') {
      this.header = 'HEADER_APPLICANT_DETAILS';
    } else {
      this.header = 'HEADER_BENEFICIARY_DETAILS';
    }
    if (this.iuCommonDataService.getMode() === Constants.MODE_DRAFT || this.commonDataService.getOption() === Constants.OPTION_EXISTING) {
      this.initFieldValues();
    }
  }
  initFieldValues() {
    this.ruCommonApplicantBeneDetailsForm.patchValue({
      entity: this.jsonContent.entity,
      beneficiaryAbbvName: this.jsonContent.beneficiaryAbbvName,
      beneficiaryName: this.jsonContent.beneficiaryName,
      beneficiaryAddressLine1: this.jsonContent.beneficiaryAddressLine1,
      beneficiaryAddressLine2: this.jsonContent.beneficiaryAddressLine2,
      beneficiaryDom: this.jsonContent.beneficiaryDom,
      beneficiaryAddressLine4: this.jsonContent.beneficiaryAddressLine4,
      beneficiaryCountry: this.jsonContent.beneficiaryCountry,
      beneficiaryReference: this.jsonContent.beneficiaryReference
    });
    this.commonDataService.setEntity(this.jsonContent.entity);
    if(this.SNAEnabled) {
      this.ruCommonApplicantBeneDetailsForm.patchValue({
        beneficiarydepartment: this.jsonContent.beneficiaryAddress.department,
        beneficiarysubDepartment: this.jsonContent.beneficiaryAddress.subDepartment,
        beneficiarystreetName: this.jsonContent.beneficiaryAddress.streetName,
        beneficiarybuildingNumber: this.jsonContent.beneficiaryAddress.buildingNumber,
        beneficiarybuildingName: this.jsonContent.beneficiaryAddress.buildingName,
        beneficiaryfloor: this.jsonContent.beneficiaryAddress.floor,
        beneficiarypostBox: this.jsonContent.beneficiaryAddress.postBox,
        beneficiaryroom: this.jsonContent.beneficiaryAddress.room,
        beneficiarypostCode: this.jsonContent.beneficiaryAddress.postCode,
        beneficiarytownName: this.jsonContent.beneficiaryAddress.townName,
        beneficiarytownLocation: this.jsonContent.beneficiaryAddress.townLocationName,
        beneficiarydistrictName: this.jsonContent.beneficiaryAddress.districtName,
        beneficiarycountrySubDiv: this.jsonContent.beneficiaryAddress.countrySubDivision,
        beneficiaryCountry: this.jsonContent.beneficiaryAddress.country,
      });
    }
    if(this.LEIEnabled) {
      this.ruCommonApplicantBeneDetailsForm.patchValue({
        beneficiaryLEI: this.jsonContent.beneficiaryLEI
      });
    }
  }

  addToForm(name: string, form: UntypedFormGroup) {
    this.ruCommonApplicantBeneDetailsForm.setControl(name, form);
  }
  openEntityDialog(): void {
    this.translate.get('TABLE_SUMMARY_ENTITIES_LIST').subscribe((res: string) => {
      this.modalDialogTitle = res;
    });
    const entityRef = this.dialogService.open(EntityDialogComponent, {
        data: {id: 'entities', form: this.ruCommonApplicantBeneDetailsForm},
        header: this.modalDialogTitle,
        width: '70vw',
        height: '70vh',
        contentStyle: {overflow: 'auto', height: '70vh' }
      });
    entityRef.onClose.subscribe((entity: Entity) => {
        if (entity) {
          if (this.commonDataService.getProductCode() === 'BG') {
            this.applicantType = 'applicant';
          } else {
            this.applicantType = 'beneficiary';
          }
          this.commonDataService.setEntity(entity.ENTITY);
          this.commonDataService.setApplicant(entity.ABBVNAME);
          if (entity.ENTITY != null && entity.ENTITY !== '') {
            this.ruCommonApplicantBeneDetailsForm.get('entity').setValue(entity.ENTITY);
          } else {
            this.ruCommonApplicantBeneDetailsForm.get('entity').setValue('');
          }
          this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}AbbvName`).setValue(entity.ABBVNAME);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}Name`).setValue(entity.NAME);
          if(this.SNAEnabled) {
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}department`).setValue(entity.DEPARTMENT);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}subDepartment`).setValue(entity.SUB_DEPARTMENT);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}streetName`).setValue(entity.STREETNAME);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}buildingNumber`).setValue(entity.BUILDING_NUMBER);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}buildingName`).setValue(entity.BUILDING_NAME);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}floor`).setValue(entity.FLOOR);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}postBox`).setValue(entity.POST_BOX);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}room`).setValue(entity.ROOM);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}postCode`).setValue(entity.POSTCODE);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}townName`).setValue(entity.TOWNNAME);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}townLocation`).setValue(entity.TOWN_LOCATION_NAME);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}districtName`).setValue(entity.DISTRICT_NAME);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}countrySubDiv`).setValue(entity.COUNTRY_SUB_DIV);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}Country`).setValue(entity.COUNTRY);
          } else {
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}AddressLine1`).setValue(entity.ADDRESSLINE1);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}AddressLine2`).setValue(entity.ADDRESSLINE2);
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}Dom`).setValue(entity.DOMICILE);
            if (entity.ADDRESSLINE4 && entity.ADDRESSLINE4 != null) {
              this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}AddressLine4`).setValue(entity.ADDRESSLINE4);
            }
          }
          if(this.LEIEnabled) {
            this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}LEI`).setValue(entity.LEI_CODE);
          }
          this.ruCommonApplicantBeneDetailsForm.get(`${this.applicantType}Reference`)?.setValue(entity.REFERENCE);
          entityRef.close();
        }
    });

  }

  public openBeneficiaryDialog(): void {
    this.translate.get('TABLE_SUMMARY_COUNTERPARTIES_LIST').subscribe((res: string) => {
      this.modalDialogTitle =  res;
    });
    const ref = this.dialogService.open(BeneficiaryDialogComponent, {
      data: {
        id: 'beneficiary'
      },
        header: this.modalDialogTitle,
        width: '70vw',
        height: '70vh',
        contentStyle: {overflow: 'auto', height: '70vh' }
      });
    ref.onClose.subscribe((bene) => {
      if (bene) {
        this.ruCommonApplicantBeneDetailsForm.get('applicantName').setValue(bene.name);
        if(this.SNAEnabled) {
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}department`).setValue(bene.department);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}subDepartment`).setValue(bene.subDepartment);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}streetName`).setValue(bene.streetName);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}buildingNumber`).setValue(bene.buildingNumber);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}buildingName`).setValue(bene.buildingName);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}floor`).setValue(bene.floor);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}postBox`).setValue(bene.postBox);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}room`).setValue(bene.room);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}postCode`).setValue(bene.postCode);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}townName`).setValue(bene.townName);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}townLocation`).setValue(bene.townLocation);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}districtName`).setValue(bene.districtName);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}countrySubDiv`).setValue(bene.countrySubDivision);
          this.ruCommonApplicantBeneDetailsForm.get(`${this.Applicant}Country`).setValue(bene.country);
        } else {
          this.ruCommonApplicantBeneDetailsForm.get('applicantAddressLine1').setValue(bene.addressLine1);
          this.ruCommonApplicantBeneDetailsForm.get('applicantAddressLine2').setValue(bene.addressLine2);
          this.ruCommonApplicantBeneDetailsForm.get('applicantDom').setValue(bene.dom);
          this.ruCommonApplicantBeneDetailsForm.get('applicantAddressLine4').setValue(bene.country);
        }
        if(this.LEIEnabled) {
          this.ruCommonApplicantBeneDetailsForm.get('applicantLEI').setValue(bene.leiCode);
        }
        this.ruCommonApplicantBeneDetailsForm.get('applicantReference').setValue(bene.bei);
        this.ruCommonApplicantBeneDetailsForm.get('beneficiaryId').setValue(bene.beneficiaryId);
        this.iuCommonDataService.setBeneficiary(bene.name);
      }
    });
  }

  openCountryDialog(type) {
    this.translate.get('TABLE_SUMMARY_COUNTRY_LIST').subscribe((res: string) => {
      this.modalCountryDialogTitle =  res;
    });
    const ref = this.dialogService.open(CountryDialogComponent, {
        header: this.modalCountryDialogTitle,
        width: '30vw',
        height: '65vh',
        contentStyle: {overflow: 'auto', height: '65vh'}
      });
    ref.onClose.subscribe((event) => {
      if (event) {
        this.ruCommonApplicantBeneDetailsForm.get(`${type}Country`).setValue(event);
      }
    });
  }

  transformLEIValue(type) {
    const LEIValue: string = this.ruCommonApplicantBeneDetailsForm.get(`${type}LEI`)?.value;
    if(LEIValue) {
      this.ruCommonApplicantBeneDetailsForm.get(`${type}LEI`).setValue(LEIValue.toUpperCase());
    }
  }
  generatePdf(generatePdfService) {
    if (this.commonDataService.getProductCode() === Constants.PRODUCT_CODE_IU) {
    generatePdfService.setSectionDetails('HEADER_APPLICANT_DETAILS', true, false, 'applicantDetails');
    if (this.altApplicantDetails) {
      this.altApplicantDetails.generatePdf(generatePdfService);
    }
    generatePdfService.setSectionDetails('HEADER_BENEFICIARY_DETAILS', true, false, 'beneficiaryDetails');
  } else if (this.commonDataService.getProductCode() === Constants.PRODUCT_CODE_RU) {
    generatePdfService.setSectionDetails('HEADER_BENEFICIARY_DETAILS', true, false, 'beneficiaryDetails');
    generatePdfService.setSectionDetails('HEADER_APPLICANT_DETAILS', true, false, 'applicantDetails');
    if (this.altApplicantDetails) {
      this.altApplicantDetails.generatePdf(generatePdfService);
    }
  }
    generatePdfService.setSectionDetails('', true, false, 'contactDetails');
  }

  checkIfDataPresent(jsonContent, field) {
    this.isDataPresent = this.structuredAddressService.checkIfSNADataPresent(jsonContent, field);
    return this.isDataPresent;
  }
}
