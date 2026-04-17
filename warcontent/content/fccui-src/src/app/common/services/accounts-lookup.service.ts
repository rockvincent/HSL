import { FccGlobalConstant } from '../core/fcc-global-constants';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from './common.service';
import { SearchLayoutService } from './search-layout.service';
import { NarrativeService } from '../../corporate/trade/lc/initiation/services/narrative.service';
import { ProductMappingService } from './productMapping.service';
import { ResolverService } from './resolver.service';
import { FCCBase } from '../../base/model/fcc-base';
import { DialogService } from 'primeng';
import { DropDownAPIService } from './dropdownAPI.service';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { FccConstants } from '../core/fcc-constants';
import { FtMT103ProductService } from '../../corporate/cash/fund transfer/ft/services/ft-mt103-product.service';

@Injectable({
  providedIn: 'root'
})
export class AccountLookupService extends FCCBase {

  isPAB: any;
  transferFrom : any;
  fetchedAccountDetails = new BehaviorSubject('');
  accountLookupPopup = new BehaviorSubject(false);

  constructor(protected commonService: CommonService, protected translateService: TranslateService,
    protected searchLayoutService: SearchLayoutService, protected narrativeService: NarrativeService,
    protected productMappingService: ProductMappingService, protected resolverService: ResolverService,
    protected dialogService: DialogService,protected dropdownAPIService: DropDownAPIService,
    protected ftMT103ProductService: FtMT103ProductService) {
    super();
  }

  fetchAccountDetails(form: any, productCode: string, subProductCode: any, entityName: any, bankName: any, option: any,
    childContext = false, requestType?: any) {
    const header = `${this.translateService.instant('listOfAccounts')}`;
    const obj = {};
    obj[FccGlobalConstant.PRODUCT] = productCode;
    obj[FccGlobalConstant.BUTTONS] = false;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.FILTER_PARAMS_REQUIRED] = true;
    obj[FccGlobalConstant.OPTION] = option;
    obj[FccGlobalConstant.CHILD_CONTEXT] = childContext;

    const productCodeValue = {};
    if (productCode !== undefined && productCode !== null && productCode !== '') {
      productCodeValue[FccGlobalConstant.PRODUCT] = productCode;
    }
    if (productCode !== undefined && productCode !== null && productCode !== '') {
      productCodeValue[FccGlobalConstant.PRODUCT_TYPES] = productCode.concat(':' + subProductCode);
    }
    if (entityName !== undefined && entityName !== null && entityName !== '') {
      productCodeValue[FccGlobalConstant.ENTITY] = entityName['shortName'];
    }
    if (bankName !== undefined && bankName !== null && bankName !== '') {
      productCodeValue[FccGlobalConstant.BANK_ABBV_NAME] = bankName['shortName'];
    }

    productCodeValue[FccGlobalConstant.OPTION] = option;
    productCodeValue[FccGlobalConstant.DEBIT_CREDIT] = FccGlobalConstant.DEBIT;
    productCodeValue[FccGlobalConstant.ACTION] = FccGlobalConstant.STATIC_DATA_ACTION;
    if(form?.get(FccGlobalConstant.FT_TRANSFER_TO) && form?.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER)
    && requestType === FccGlobalConstant.FT_TRANSFER_TO){
      productCodeValue['excluded-value'] = form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER).value;
    }
    obj[FccGlobalConstant.FILTER_PARAMS] = productCodeValue;

    this.accountLookupPopup.next(true);
    this.commonService.setftFilterParams(obj[FccGlobalConstant.FILTER_PARAMS]);

    this.resolverService.getSearchData(header, obj);

    //patch value
    this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response) {
        const selectedAcc = response.responseData[FccGlobalConstant.ACCT_NAME];
        this.transferFrom = response.responseData[FccGlobalConstant.BENE_ACC_NO];
        this.isPAB = response.responseData[FccGlobalConstant.PAB];
        this.accountLookupPopup.next(false);

        if (form.get(FccGlobalConstant.TRANSFER_ACCOUNT_PAB_STATUS)) {
          form.get(FccGlobalConstant.TRANSFER_ACCOUNT_PAB_STATUS).setValue(this.isPAB);
        }

        if(this.commonService.isNonEmptyValue(requestType) && requestType === FccGlobalConstant.FT_DEBIT_ACC){
          form.get(FccGlobalConstant.FT_DEBIT_ACC)?.setValue(selectedAcc);
          form.get(FccGlobalConstant.FT_DEBIT_ACC_NO)?.setValue(this.transferFrom);
          this.commonService.changeIconColor(true);
        } else {
          if(productCode === FccGlobalConstant.PRODUCT_BK){
            form.get(FccGlobalConstant.BK_TRANSFER_FROM).setValue(selectedAcc);
            form.get(FccGlobalConstant.BK_CUR_CODE).setValue(response.responseData[FccGlobalConstant.CURCODE]);
            form.get(FccGlobalConstant.BK_TRANSFER_FROM_ACT_CURRENCY).setValue(response.responseData[FccGlobalConstant.CURCODE]);
            form.get(FccGlobalConstant.BK_TRANSFER_FROM_ACT_NUMBER).setValue(response.responseData[FccGlobalConstant.BENE_ACC_NO]);
            if(this.isPAB === FccGlobalConstant.YES) {
              this.commonService.getAccPAB = true;
              form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              form.get(FccGlobalConstant.BULK_PAB).setValue(FccGlobalConstant.CODE_Y);
              form.get(FccGlobalConstant.BULK_PRE_APPROVED).setValue(FccGlobalConstant.CODE_Y);
            } else {
              form.get(FccGlobalConstant.BULK_PAB).setValue(FccGlobalConstant.CODE_N);
              form.get(FccGlobalConstant.BULK_PRE_APPROVED).setValue(FccGlobalConstant.CODE_N);
              form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
              const prodSubProdCode = productCode+subProductCode;
              if (sessionStorage.getItem(FccConstants.HIDE_PAB_PRODUCTS).indexOf(prodSubProdCode) > -1) {
               form.get(FccGlobalConstant.BULK_PAB)[FccGlobalConstant.PARAMS]['rendered'] = false;
               form.get(FccGlobalConstant.BULK_PAB).updateValueAndValidity();
              }
            }
            form.updateValueAndValidity();
            this.fetchedAccountDetails.next(response);
          } else {

            form?.get('bene_email_1')?.reset();
            form?.get('bene_email_2')?.reset();
            form?.get('ftEmailAddressText')?.reset();
            if(this.commonService.isnonEMptyString(form) &&
            this.commonService.isnonEMptyString(form.get('ftNotifyBeneficiaryToggle'))){
            this.patchFieldParameters(form.get('ftEmailAddressChips'), { options: [] });
            this.commonService.beneDefaultEmailId.next(null);
            form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
            const children = [
              'ftNotifyBeneficiaryEmailOptions',
              'ftEmailAddressText',
              'ftEmailAddressAddButton',
              'ftEmailAddressChips'
            ];
            children.forEach((key) => {
              form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
              form.get(key).updateValueAndValidity();
            });
            form.get('ftEmailAddressText').setValue(null);
            form.get('ftNotifyBeneficiaryToggle').setValue('N');
            }
            form.get(FccGlobalConstant.FT_BENE_NAME)?.setErrors(null);
            form.get(FccGlobalConstant.FT_BENE_NAME)?.setValue(null);
            form.get(FccGlobalConstant.FT_BENE_ACC)?.setValue(null);
            form.get(FccGlobalConstant.FT_TRANSFER_TO)?.setValue(null);
            form.get(FccGlobalConstant.FT_TRANSFER_TO)?.setErrors(null);
            if(form.get('ftbankName')) {
              form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              form.get('ftbankName').setValue(null);
              form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              form.get('ftbranchName').setValue(null);
              form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
              form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
              form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
              form.get('ftBankBranchCode').setValue(null);
            }
            if (form.get(FccGlobalConstant.FT_NOTE)) {
              form.get(FccGlobalConstant.FT_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            }
            if(form.get(FccGlobalConstant.FT_BENE_NAME)){
              form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
              = FccGlobalConstant.EMPTY_STRING;
            }
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?.setValue(null);
            if(subProductCode != 'BILLP') {
              form.get(FccGlobalConstant.FT_CURRCODE)?.setValue(null);
            }
            if(subProductCode === FccGlobalConstant.FT_MT103) {
              this.ftMT103ProductService.clearMT103Fields(form);
              form.get(FccGlobalConstant.FT_CURRCODE)?.setValue(null);
            }
            form.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.setValue(null);
            if(this.commonService.isEmptyValue(requestType) || requestType === FccGlobalConstant.FT_TRANSFER_FROM){
              form.get(FccGlobalConstant.FT_TRANSFER_FROM)?.setValue(selectedAcc);
              form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_CURRENCY)?.setValue(response.responseData[FccGlobalConstant.CURCODE]);
              form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER)?.setValue(response.responseData[FccGlobalConstant.BENE_ACC_NO]);
              form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_DESC)?.setValue(response.responseData[FccGlobalConstant.ACT_DESCRIPTION]);
              form.get(FccGlobalConstant.FT_TRANSFER_FROM_REFERNCE)?.setValue(
                response.responseData[FccGlobalConstant.FT_TRANSFER_FROM_REF]);
            }
            if(this.commonService.isNonEmptyValue(requestType) && requestType === FccGlobalConstant.FT_TRANSFER_TO){
              form.get(FccGlobalConstant.FT_TRANSFER_TO)?.setValue(selectedAcc);
              form.get(FccGlobalConstant.FT_BENE_ACC).setValue(response.responseData[FccGlobalConstant.BENE_ACC_NO]);
              form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(response.responseData[FccGlobalConstant.CURCODE]);
            }
          }
          if(this.isPAB === FccGlobalConstant.YES) {
            form.get(FccGlobalConstant.FT_BENE_ACC)?
            form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input':null;
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = true:false;
            form.get(FccGlobalConstant.FT_BENE_NAME)?
            form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = true:false;
            form.get(FccGlobalConstant.FT_BENE_ACC)?
            form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = true:false;
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = true:false;
            if(subProductCode === FccGlobalConstant.FT_MT103) {
              const readOnly = true;
              this.ftMT103ProductService.markBeneFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
              this.ftMT103ProductService.markBeneBankFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);

            }
          } else {
            form.get(FccGlobalConstant.FT_BENE_ACC)?
            form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '': null;
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = false : true;
            form.get(FccGlobalConstant.FT_BENE_NAME)?
            form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = false : true;
            form.get(FccGlobalConstant.FT_BENE_NAME)?
            form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '' : null;
            form.get(FccGlobalConstant.FT_BENE_ACC)?
            form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false : true;
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)?
            form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = false : true;
            if(subProductCode === FccGlobalConstant.FT_MT103) {
              let readOnly = false;
              if(this.ftMT103ProductService.ftRegularBeneficiaryAccess) {
                this.ftMT103ProductService.markBeneFieldsReadOnly(form, readOnly, FccGlobalConstant.EMPTY_STRING);
                this.ftMT103ProductService.markBeneBankFieldsReadOnly(form, readOnly, FccGlobalConstant.EMPTY_STRING);
                this.ftMT103ProductService.markBranchAddressFieldsReadOnly(form, readOnly, FccGlobalConstant.EMPTY_STRING);
                this.ftMT103ProductService.markInterBankFieldsReadOnly(form, readOnly, FccGlobalConstant.EMPTY_STRING);
              } else {
                readOnly = true;
                this.ftMT103ProductService.markBeneFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
                this.ftMT103ProductService.markBeneBankFieldsReadOnly(form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
              }
            }
          }
          if (requestType === FccGlobalConstant.FT_TRANSFER_TO &&
            this.commonService.isnonEMptyString(form.get(FccGlobalConstant.FT_BENE_CUR_CODE).value)) {
            this.updateCurrency(form);
          } else if (requestType !== FccGlobalConstant.FT_TRANSFER_TO) {
            this.commonService.resetCurrency.next({ reset: true, requestType: requestType });
          }
        }
      }
    });
  }


  updateCurrency(form) {
    const curList = [FccGlobalConstant.FT_TRANSFER_FROM_ACT_CURRENCY, FccGlobalConstant.FT_BENE_CUR_CODE];
    const valList = [];
    const options = this.commonService.getCurrencyDetails() ? this.commonService.getCurrencyDetails() :
    form.get(FccGlobalConstant.FT_CURRCODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    curList.forEach((val) => {
      const curVal = form.get(val)?.value;
      if (this.commonService.isnonEMptyString(curVal) && typeof(curVal) !== 'object') {
        valList.push(curVal);
      } else if (this.commonService.isnonEMptyString(curVal) && typeof(curVal) === 'object'){
        valList.push(curVal.label);
      }
    });
    const filteredValue = options.filter((o) => valList.indexOf(o.label) > -1);
    this.patchFieldParameters(form.get(FccGlobalConstant.FT_CURRCODE), { options: filteredValue });
    if (valList.length === 2 && valList[0] === valList[1]) {
      form.get(FccGlobalConstant.FT_CURRCODE).setValue(filteredValue[0].value);
    }
    form.updateValueAndValidity();
  }

  fetchBranchBankCode(form, productCode, subProductCode, category) {
    const header = `${this.translateService.instant('listOfBankBranch')}`;
    const obj = {};
    obj[FccGlobalConstant.PRODUCT] = productCode;
    obj[FccGlobalConstant.SUB_PRODUCT_CODE] = subProductCode;
    obj[FccGlobalConstant.BUTTONS] = false;
    obj[FccGlobalConstant.CATEGORY] = category;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.FILTER_PARAMS_REQUIRED] = true;
    obj[FccGlobalConstant.OPTION] = 'bank_branch_code';

    const productCodeValue = {};
    productCodeValue[FccGlobalConstant.ACTION] = FccGlobalConstant.STATIC_DATA_ACTION;
    productCodeValue['internal'] = 'N';
    productCodeValue['branchindicators'] = '';
    productCodeValue['parameter'] = '';
    obj[FccGlobalConstant.FILTER_PARAMS] = productCodeValue;

    this.accountLookupPopup.next(true);
    this.commonService.setftFilterParams(obj[FccGlobalConstant.FILTER_PARAMS]);

    this.resolverService.getSearchData(header, obj);

    this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response) {
        this.accountLookupPopup.next(false);
        form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        form.get('ftbankName').setValue(response.responseData['BANK_NAME']);
        form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        form.get('ftbranchName').setValue(response.responseData['NAME']);
        if(form.get(FccGlobalConstant.APPLICANT_ACT_PAB).value == FccGlobalConstant.CODE_Y){
          form.get(FccGlobalConstant.FT_BANK_BRANCH_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
          form.get(FccGlobalConstant.FT_BANK_BRANCH_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS]
          = FccGlobalConstant.READONLY_INPUT_CLASS;
        }else{
          form.get(FccGlobalConstant.FT_BANK_BRANCH_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
          form.get(FccGlobalConstant.FT_BANK_BRANCH_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS]
           = FccGlobalConstant.EMPTY_STRING;
        }
        form.get('ftBankCode').setValue(response.responseData['BANK_CODE']);
        form.get('ftBranchCode').setValue(response.responseData['BRANCH']);
        form.get('ftBankBranchCode').
          setValue(`${response.responseData['BANK_CODE']}/${response.responseData['BRANCH']}`);
        form.updateValueAndValidity();
      }
    });
  }

  fetchSwiftBankDetails(form, prefix: string) {
    const header = `${this.translateService.instant('listOfBanks')}`;
    const productCode = 'productCode';
    const subProductCode = 'subProductCode';
    const headerDisplay = 'headerDisplay';
    const buttons = 'buttons';
    const savedList = 'savedList';
    const option = 'option';
    const downloadIconEnabled = 'downloadIconEnabled';
    const obj = {};
    obj[productCode] = '';
    obj[option] = 'swiftBanks';
    obj[subProductCode] = '';
    obj[buttons] = false;
    obj[savedList] = false;
    obj[headerDisplay] = false;
    obj[downloadIconEnabled] = false;
    this.resolverService.getSearchData(header, obj);
    this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if(response && response !== null && response.responseData && response.responseData !== null) {
        this.ftMT103ProductService.handleMT103Banks(form, response, prefix);
      }
    });
  }

  fetchBeneficiaryDetails(form: any, productCode: string, subProductCode: any, entityName: any, bankName: any, option: any,
    childContext = false) {
    const header = `${this.translateService.instant('listOfBeneficiary')}`;
    const obj = {};
    obj[FccGlobalConstant.PRODUCT] = productCode;
    obj[FccGlobalConstant.SUB_PRODUCT_CODE] = subProductCode;
    obj[FccGlobalConstant.BUTTONS] = false;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.FILTER_PARAMS_REQUIRED] = true;
    obj[FccGlobalConstant.OPTION] = option;
    obj[FccGlobalConstant.CHILD_CONTEXT] = childContext;

    const productCodeValue = {};
    if (productCode !== undefined && productCode !== null && productCode !== '') {
      productCodeValue[FccGlobalConstant.PRODUCT] = subProductCode;
    }
    if (productCode !== undefined && productCode !== null && productCode !== '') {
      productCodeValue[FccGlobalConstant.PRODUCT_TYPES] = subProductCode;
    }
    if (entityName !== undefined && entityName !== null && entityName !== '') {
      productCodeValue[FccGlobalConstant.ENTITYNAME] = entityName[FccGlobalConstant.SHORT_NAME];
    } else {
      productCodeValue[FccGlobalConstant.ENTITYNAME] = '';
    }
    if (bankName !== undefined && bankName !== null && bankName !== '') {
      productCodeValue[FccGlobalConstant.BANK_ABBV_NAME] = bankName[FccGlobalConstant.SHORT_NAME];
    }
    if (form.get(FccGlobalConstant.FT_TRANSFER_FROM).value !== undefined && form.get(FccGlobalConstant.FT_TRANSFER_FROM).value !== null) {
      if(form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER) && form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER).value) {
        productCodeValue[FccGlobalConstant.DEBIT_ACC_NO] = form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER).value;
      } else {
        productCodeValue[FccGlobalConstant.DEBIT_ACC_NO] = this.transferFrom;
      }
    }
    productCodeValue[FccGlobalConstant.OPTION] = option;
    productCodeValue[FccGlobalConstant.DEBIT_CREDIT] = FccGlobalConstant.CREDIT;

    productCodeValue[FccGlobalConstant.PAB_STAT] = (this.isPAB ===
    FccGlobalConstant.YES || this.commonService.getPABDetails()) ? FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N;

    productCodeValue[FccGlobalConstant.ACTION] = FccGlobalConstant.STATIC_DATA_ACTION;

    obj[FccGlobalConstant.FILTER_PARAMS] = productCodeValue;
    this.accountLookupPopup.next(true);
    this.commonService.setftFilterParams(obj[FccGlobalConstant.FILTER_PARAMS]);


    this.resolverService.getSearchData(header, obj);

    //patch value
    this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response) {
        this.accountLookupPopup.next(false);
        if(subProductCode === FccGlobalConstant.FT_MT103) {
          this.ftMT103ProductService.isPAB = this.isPAB;
          this.ftMT103ProductService.populateFieldValues(form, response);
        } else {
          if(response.responseData && response.responseData[FccGlobalConstant.BANKNAME]) {
            form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('ftbankName').setValue(response.responseData[FccGlobalConstant.BANKNAME]);
            form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
            form.get('ftbranchName').setValue(response.responseData[FccGlobalConstant.BRANCHNAME]);
            form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
            form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
            form.get('ftBankCode').setValue(response.responseData[FccGlobalConstant.BANKCODE]);
            form.get('ftBranchCode').setValue(response.responseData[FccGlobalConstant.BRANCHCODE]);
            form.get('ftBankBranchCode').
            setValue(`${response.responseData[FccGlobalConstant.BANKCODE]}/${response.responseData[FccGlobalConstant.BRANCHCODE]}`);
        }
          form.get(FccGlobalConstant.FT_BENE_ACT_ID).setValue(response.responseData[FccGlobalConstant.beneActID]);
          form.get(FccGlobalConstant.FT_BENE_ACT_PAB).setValue(
            response.responseData[FccGlobalConstant.beneActPab].toLowerCase() === FccGlobalConstant.CONFIRMATION_YES ?
              FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N);
          if (form.get(FccGlobalConstant.APPLICANT_ACT_PAB)) {
            form.get(FccGlobalConstant.APPLICANT_ACT_PAB).setValue(
              response.responseData[FccGlobalConstant.beneActPab].toLowerCase() === FccGlobalConstant.CONFIRMATION_YES ?
                FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N);
          }
          form.get(FccGlobalConstant.FT_BENE_NAME).setValue(response.responseData[FccGlobalConstant.HEADER_BENE_NAME]);

          const defaultBeneEmail = this.commonService.isnonEMptyString(response.responseData[FccGlobalConstant.BENE_EMAIL_ID]) ?
          response.responseData[FccGlobalConstant.BENE_EMAIL_ID] : response.responseData[FccGlobalConstant.BENE_EMAIL_ID2];
          form.get('bene_email_1').setValue(response.responseData[FccGlobalConstant.BENE_EMAIL_ID]);
          form.get('bene_email_2').setValue(response.responseData[FccGlobalConstant.BENE_EMAIL_ID2]);
          form.get('ftEmailAddressText').reset();
          this.patchFieldParameters(form.get('ftEmailAddressChips'), { options: [] });
          form.get('ftEmailAddressText').updateValueAndValidity();
          this.commonService.beneDefaultEmailId.next(defaultBeneEmail);

          form.get(FccGlobalConstant.FT_CURRCODE).reset();
          form.get(FccGlobalConstant.FT_AMOUNT_FIELD).reset();
          form.get(FccGlobalConstant.FT_BENE_ACC).setValue(response.responseData[FccGlobalConstant.BENE_ACC]);

          //if debit and credit = PAB
          if (response.responseData.HEADER_BENEFICIARY_PRE_APPROVED === FccGlobalConstant.YES && this.isPAB === FccGlobalConstant.YES) {
            form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
            = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
            this.setReadOnlyFields(form,[FccGlobalConstant.FT_BENE_CUR_CODE,
              FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_NAME],true);
            this.setReadonlyClass(form,[FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_NAME],
              FccGlobalConstant.READONLY_INPUT_CLASS);
          }

          //if debit = NonPAB, credit = PAB
          if (response.responseData.HEADER_BENEFICIARY_PRE_APPROVED === FccGlobalConstant.YES && this.isPAB === FccGlobalConstant.NO) {
            this.setReadOnlyFields(form,[FccGlobalConstant.FT_BENE_CUR_CODE,FccGlobalConstant.FT_BENE_ACC,
              FccGlobalConstant.FT_BENE_NAME,FccGlobalConstant.FT_BANK_BRANCH_CODE],false);
            this.setReadonlyClass(form,[FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_NAME,
              FccGlobalConstant.FT_BANK_BRANCH_CODE],FccGlobalConstant.EMPTY_STRING);
            this.toggleControl(form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,true);
            form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
            = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
          }

          //if debit, credit NonPAB
          if (response.responseData.HEADER_BENEFICIARY_PRE_APPROVED === FccGlobalConstant.NO && this.isPAB === FccGlobalConstant.NO) {
            this.setReadOnlyFields(form,[FccGlobalConstant.FT_BENE_CUR_CODE,FccGlobalConstant.FT_BENE_ACC,
              FccGlobalConstant.FT_BENE_NAME,FccGlobalConstant.FT_BANK_BRANCH_CODE],false);
            this.setReadonlyClass(form,[FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_NAME,
              FccGlobalConstant.FT_BANK_BRANCH_CODE],FccGlobalConstant.EMPTY_STRING);
            this.toggleControl(form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,true);
            form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
            = FccGlobalConstant.EMPTY_STRING;
          }
          form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(response.responseData[FccGlobalConstant.BENE_CUR_CODE]);
          this.patchDropdownValue(FccGlobalConstant.FT_BENE_CUR_CODE,form);
          if(form.get('ftCurCode')[FccConstants.PARAMS]['optionsRestrictionRequired'] === true){
            this.updateCurrency(form);
          }
        }
          form.updateValueAndValidity();
      }
    });
    return false;
  }

  patchDropdownValue(key,form) {
    if (form.get(key).value !== FccGlobalConstant.EMPTY_STRING) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(form.controls[key]['options'], key,form);
      if (valObj) {
        form.get(key).patchValue(valObj[`value`]);
      }
    }
  }

}
