import { BaseRequest } from './../../../../common/model/BaseRequest.model';
import { AbstractControl } from '@angular/forms';
import { PartyDetails } from '../../../iu/common/model/PartyDetails';
import { VariationDetails } from '../../../../common/model/variationDetails';
import { Variation } from '../../../iu/common/model/Variation.model';
import { LinkedLicenses } from '../../../iu/common/model/linkedLicenses';
import { IUCommonDataService } from '../../../iu/common/service/iuCommonData.service';
import { Bank } from '../../../../model/bank.model';
import { Charges } from './../../../../../app/common/model/charges.model';
import { Constants } from '../../../../common/constants';


export class ReceivedUndertakingRequest extends BaseRequest {
  leadBankFlag: string;
  issuingBankTypeCode: BigInteger;
  advBankConfReq: string;
  issuingBank: Bank;
  confirmingBank: Bank;
  adviseThruBank: Bank;
  advisingBank: Bank;
  tnxId: string;
  applicantReference: string;
  applDate: string;
  tnxTypeCode: string;
  tnxStatCode: string;
  purpose: string;
  expDateTypeCode: string;
  advSendMode: string;
  reductionClause: string;
  delivery_to: string;
  delv_org_undertaking: string;
  send_attachments_by: string;
  bgRenewForPeriod: string;
  bgRenewOnCode: string;
  bgRollingRenewForPeriod: string;
  bgRollingRenewOnCode: string;
  refId: string;
  reductionAuthorised: string;
  bgRenewFlag: string;
  bgRollingRenewalFlag: string;
  bgAdviseRenewalFlag: string;
  contractReference: string;
  customerIdentifier: string;
  customerIdentifierOther: string;
  cancellation_req_flag: string;
  cust_ref_id: string;
  additional_cust_ref: string;
  issDateTypeCode: string;
  subProductCode: string;
  amd_details_lu: string;
  subTnxTypeCode: string;
  amdNo: string;
  linkedLicenses: LinkedLicenses;
  expDate: string;
  boRefId: string;
  claim_present_date: string;
  claim_reference: string;
  tnxCurCode: string;
  tnxAmt: string;
  bgFeeActNo: string;
  bgPrincipalActNo: string;
  issDate: string;
  adviseDate: string;
  prodStatCode: string;
  freeFormatText: string;
  release_amt: string;
  bgAmdDetails: string;
  bgReleaseFlag: string;
  bgAmdDate: string;
  reason_reduction_release: string;
  bgTextLanguage: string;
  attids: string;
  reauthPerform: string;
  clientSideEncryption: string;
  reauthPassword: string;
  provisional_status: string;
  returnComments: string;
  bgAmt: string;
  bgCurCode: string;
  parentTnxId: string;
  charges: Charges;
  brchCode: string;
  bgVariation: Variation;
  bgCrAvlByCode: string;
  bgCreditAvailableWithBank: Bank;
  productCode: string;
  maturityDate: string;
  latestResponseDate: string;
  actionReqCode: string;
  todoListId: string;

  public constructor() {
    super();
  }

  public merge(init: Partial<ReceivedUndertakingRequest>) {
    Object.assign(this, init);
  }
  public mergeBankDetailsSection(form: AbstractControl, iUCommonDataService: IUCommonDataService) {
    const isSNAEnabled = iUCommonDataService?.commonService?.getSNAEnabled();
    // Advise Thru bank
    this.adviseThruBank = new Bank();
    this.adviseThruBank.isoCode = form[`adviseThruBankSwiftCode`];
    this.adviseThruBank.name = form[`adviseThruBankName`];
    this.adviseThruBank.addressLine1 = form[`adviseThruBankAddressLine1`];
    this.adviseThruBank.addressLine2 = form[`adviseThruBankAddressLine2`];
    this.adviseThruBank.dom = form[`adviseThruBankDom`];
    this.adviseThruBank.addressLine4 = form[`adviseThruBankAddressLine4`];
    if(isSNAEnabled) {
      this.adviseThruBank.department = form[`adviseThruBankdepartment`];
      this.adviseThruBank.subDepartment = form[`adviseThruBanksubDepartment`];
      this.adviseThruBank.streetName = form[`adviseThruBankstreetName`];
      this.adviseThruBank.buildingNumber = form[`adviseThruBankbuildingNumber`];
      this.adviseThruBank.buildingName = form[`adviseThruBankbuildingName`];
      this.adviseThruBank.floor = form[`adviseThruBankfloor`];
      this.adviseThruBank.postBox = form[`adviseThruBankpostBox`];
      this.adviseThruBank.room = form[`adviseThruBankroom`];
      this.adviseThruBank.postCode = form[`adviseThruBankpostCode`];
      this.adviseThruBank.townName = form[`adviseThruBanktownName`];
      this.adviseThruBank.townLocationName = form[`adviseThruBanktownLocation`];
      this.adviseThruBank.districtName = form[`adviseThruBankdistrictName`];
      this.adviseThruBank.countrySubDivision = form[`adviseThruBankcountrySubDiv`];
      this.adviseThruBank.country = form[`adviseThruBankCountry`];
    }
    this.adviseThruBank.brchCode = `00001`;
    this.adviseThruBank.tnxId = this.tnxId;
    // issuing bank tab
    this.issuingBank = new Bank();
    this.issuingBank.isoCode = form[`issuingBankSwiftCode`];
    this.issuingBank.name = form[`issuingBankName`];
    this.issuingBank.addressLine1 = form[`issuingBankAddressLine1`];
    this.issuingBank.addressLine2 = form[`issuingBankAddressLine2`];
    this.issuingBank.dom = form[`issuingBankDom`];
    this.issuingBank.addressLine4 = form[`issuingBankAddressLine4`];
    if(isSNAEnabled) {
      this.issuingBank.department = form[`issuingBankdepartment`];
      this.issuingBank.subDepartment = form[`issuingBanksubDepartment`];
      this.issuingBank.streetName = form[`issuingBankstreetName`];
      this.issuingBank.buildingNumber = form[`issuingBankbuildingNumber`];
      this.issuingBank.buildingName = form[`issuingBankbuildingName`];
      this.issuingBank.floor = form[`issuingBankfloor`];
      this.issuingBank.postBox = form[`issuingBankpostBox`];
      this.issuingBank.room = form[`issuingBankroom`];
      this.issuingBank.postCode = form[`issuingBankpostCode`];
      this.issuingBank.townName = form[`issuingBanktownName`];
      this.issuingBank.townLocationName = form[`issuingBanktownLocation`];
      this.issuingBank.districtName = form[`issuingBankdistrictName`];
      this.issuingBank.countrySubDivision = form[`issuingBankcountrySubDiv`];
      this.issuingBank.country = form[`issuingBankCountry`];
    }
    this.issuingBank.brchCode = `00001`;
    this.issuingBank.tnxId = this.tnxId;

    // Confirming bank tab
    this.confirmingBank = new Bank();
    this.confirmingBank.isoCode = form[`confirmingBankSwiftCode`];
    this.confirmingBank.name = form[`confirmingBankName`];
    this.confirmingBank.addressLine1 = form[`confirmingBankAddressLine1`];
    this.confirmingBank.addressLine2 = form[`confirmingBankAddressLine2`];
    this.confirmingBank.dom = form[`confirmingBankDom`];
    this.confirmingBank.addressLine4 = form[`confirmingBankAddressLine4`];
    if(isSNAEnabled) {
      this.confirmingBank.department = form[`confirmingBankdepartment`];
      this.confirmingBank.subDepartment = form[`confirmingBanksubDepartment`];
      this.confirmingBank.streetName = form[`confirmingBankstreetName`];
      this.confirmingBank.buildingNumber = form[`confirmingBankbuildingNumber`];
      this.confirmingBank.buildingName = form[`confirmingBankbuildingName`];
      this.confirmingBank.floor = form[`confirmingBankfloor`];
      this.confirmingBank.postBox = form[`confirmingBankpostBox`];
      this.confirmingBank.room = form[`confirmingBankroom`];
      this.confirmingBank.postCode = form[`confirmingBankpostCode`];
      this.confirmingBank.townName = form[`confirmingBanktownName`];
      this.confirmingBank.townLocationName = form[`confirmingBanktownLocation`];
      this.confirmingBank.districtName = form[`confirmingBankdistrictName`];
      this.confirmingBank.countrySubDivision = form[`confirmingBankcountrySubDiv`];
      this.confirmingBank.country = form[`confirmingBankCountry`];
    }
    this.confirmingBank.brchCode = '00001';
    this.confirmingBank.tnxId = this.tnxId;

    this.advisingBank = new Bank();


  }

  public mergeVariationDetails(redIncrForm: AbstractControl, iuCommonDataService: IUCommonDataService) {
    if (redIncrForm[`bgVariationType`] === '01' ||
      (redIncrForm[`bgVariationType`] === '02' && redIncrForm[`bgVariationsLists`].length === 0)) {
      const regularMap: VariationDetails[] = [];
      regularMap.push(new VariationDetails(redIncrForm[`bgOperationType`],
        redIncrForm[`bgVariationFirstDate`],
        redIncrForm[`bgVariationPct`],
        redIncrForm[`bgVariationAmt`],
        redIncrForm[`bgVariationCurCode`], '01',
        redIncrForm[`bgVariationType`], redIncrForm[`bgAdviseEventFlag`],
        redIncrForm[`bgAdviseDaysPriorNb`], redIncrForm[`bgMaximumNbVariation`],
        redIncrForm[`bgVariationFrequency`], redIncrForm[`bgVariationPeriod`],
        redIncrForm[`bgVariationDayInMonth`], '01'));
      redIncrForm[`bgVariationsLists`] = regularMap;
    }
    for (const variation of redIncrForm[`bgVariationsLists`]) {
      variation.adviseFlag = iuCommonDataService.getCheckboxFlagValues(redIncrForm[`bgAdviseEventFlag`]);
      variation.adviseReductionDays = redIncrForm[`bgAdviseDaysPriorNb`];
    }
    if (redIncrForm[`bgVariationsLists`] !== '') {
      this.bgVariation = new Variation();
      this.bgVariation.variationLineItem = redIncrForm[`bgVariationsLists`];
    }
  }

  public mergeLicensesSection(form: AbstractControl) {
    this.linkedLicenses = new LinkedLicenses();
    this.linkedLicenses.license = [];
    this.linkedLicenses.license = form[`listOfLicenses`];
  }
  public mergeCreditAvlWithBankDetails(form: AbstractControl, undertakingType: string, iUCommonDataService: IUCommonDataService) {
    const isSNAEnabled = iUCommonDataService?.commonService?.getSNAEnabled();
    if (undertakingType === 'br') {
      this.bgCreditAvailableWithBank = new Bank();
      this.bgCreditAvailableWithBank.isoCode = '';
      if (form[`bgCreditAvailableWithBank`] === Constants.NUMERIC_STRING_NINTY_NINE) {
        this.bgCreditAvailableWithBank.name = form[`bgAnyBankName`];
        this.bgCreditAvailableWithBank.addressLine1 = form[`bgAnyBankAddressLine1`];
        this.bgCreditAvailableWithBank.addressLine2 = form[`bgAnyBankAddressLine2`];
        this.bgCreditAvailableWithBank.dom = form[`bgAnyBankDom`];
        this.bgCreditAvailableWithBank.addressLine4 = form[`bgAnyBankAddressLine4`];
        this.bgCreditAvailableWithBank.type = form[`bgCreditAvailableWithBank`];
        if(isSNAEnabled) {
          this.bgCreditAvailableWithBank.department = form[`bgAnyBankdepartment`];
          this.bgCreditAvailableWithBank.subDepartment = form[`bgAnyBanksubDepartment`];
          this.bgCreditAvailableWithBank.streetName = form[`bgAnyBankstreetName`];
          this.bgCreditAvailableWithBank.buildingNumber = form[`bgAnyBankbuildingNumber`];
          this.bgCreditAvailableWithBank.buildingName = form[`bgAnyBankbuildingName`];
          this.bgCreditAvailableWithBank.floor = form[`bgAnyBankfloor`];
          this.bgCreditAvailableWithBank.postBox = form[`bgAnyBankpostBox`];
          this.bgCreditAvailableWithBank.room = form[`bgAnyBankroom`];
          this.bgCreditAvailableWithBank.postCode = form[`bgAnyBankpostCode`];
          this.bgCreditAvailableWithBank.townName = form[`bgAnyBanktownName`];
          this.bgCreditAvailableWithBank.townLocationName = form[`bgAnyBanktownLocation`];
          this.bgCreditAvailableWithBank.districtName = form[`bgAnyBankdistrictName`];
          this.bgCreditAvailableWithBank.countrySubDivision = form[`bgAnyBankcountrySubDiv`];
          this.bgCreditAvailableWithBank.country = form[`bgAnyBankCountry`];
        }
      } else {
      this.bgCreditAvailableWithBank.name = iUCommonDataService.getCrAvailByBankName(form[`bgCreditAvailableWithBank`]);
      this.bgCreditAvailableWithBank.addressLine1 = '';
      this.bgCreditAvailableWithBank.addressLine2 = '';
      this.bgCreditAvailableWithBank.dom = '';
      this.bgCreditAvailableWithBank.addressLine4 = '';
      this.bgCreditAvailableWithBank.type = form[`bgCreditAvailableWithBank`];
      }
      this.bgCreditAvailableWithBank.brchCode = '00001';
      this.bgCreditAvailableWithBank.tnxId = this.tnxId;
    }
  }
  public mergeChargesSection(form: AbstractControl) {
    this.charges = new Charges();
    this.charges.charge = [];
    this.charges.charge = form[`listOfCharges`];
  }
}
