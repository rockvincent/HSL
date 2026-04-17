import { FccTradeFieldConstants } from './../../fcc-trade-field-constants';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DialogService, DynamicDialogRef } from 'primeng';
import { BehaviorSubject } from 'rxjs';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';

import { FCCBase } from '../../../../../base/model/fcc-base';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../common/services/common.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { FileMap } from '../../../lc/initiation/services/mfile';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { CurrencyConverterPipe } from './../../../lc/initiation/pipes/currency-converter.pipe';
import { UntypedFormControl, Validators } from '@angular/forms';
import { validateAmountLength } from '../../../ui/common/validators/ui-validators';
import { ELMT700FileMap } from '../../../lc/initiation/services/elMT700mfile';
import { ChildProductDetails } from './../../../../../common/model/params-model';

import { compareExpiryDateToCurrentDate, compareTransportDocDateEqualToCurrentDate } from '../../../../trade/lc/initiation/validator/ValidateDates';
import { StructuredAddressService } from './../../../../common/services/structured-address.service';
import { FileHandlingService } from './../../../../../common/services/file-handling.service';
import { ConfirmationDialogComponent } from '../../../lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
export class TransactionComponent extends FCCBase {

  params = FccGlobalConstant.PARAMS;
  label = FccGlobalConstant.LABEL;
  fileUploadError = 'fileUploadError';
  contextPath = window[FccGlobalConstant.CONTEXT_PATH];
  isValidSize;
  isUploadEnable = true;
  form = this[FccGlobalConstant.FORM];
  fileModel;
  validFileExtensions;
  errorMsgFileExtensions;
  sizeOfFileRegex;
  erroreMsgMaxFile;
  titleErrMsg = 'invalid-character found in the name of the uploaded file';
  ORIGINAL_VALUE = 'originalValue';
  options = FccGlobalConstant.OPTIONS;

  PRODUCT_CODE;
  LICENSE_DETAILS;
  lcResponse;
  responseArray;
  formModelArray;
  columnsHeader;
  currency;
  tnxAmount;
  columnsHeaderData;
  statuses;
  allowOverDraw;
  fileTitleRegex;
  licenseOutStandingAmt;
  errorMsg;
  beneficiary;
  expiryDate;
  applicant;
  convertedAmountConstant;
  operation;
  fileUploadMaxSize;
  fileUploadRegex;
  fileNameMaxLength: any;
  isFileNameValid;
  numberOfFilesRegex = 0;
  decimalDigits = 2;
  nonNumericCurrencyValidator: any = false;
  currencyDecimalplacesThree: any;
  currencyDecimalplacesZero: any;
  maxFilesAllowed: number;
  showRemoveActionForDraftMode = true;
  amtKeys = ['ft_amt','totalAmount','total_amount','threshold_amt', 'amount', 'beneficiaryThresholdAmount'];
  fileUploadSectionName = FccGlobalConstant.FILE_UPLOAD;
  recurringFields = ['recurringftFrequency','recurringftEndDate','recurringftNoOfTransactions'];

  constructor(protected translateService: TranslateService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected searchLayoutService: SearchLayoutService,
              protected commonService: CommonService, protected utilityService: UtilityService, protected resolverService: ResolverService,
              protected stateService: ProductStateService, protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected structuredAddressService?: StructuredAddressService,
              protected fileHandlingService?: FileHandlingService, protected dialogService?: DialogService) {
    super();
    const language = localStorage.getItem('language');
    this.translateService.use(language ? language : 'en');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    this.translateService.get('corporatechannels').subscribe((translated: string) => {
         // eslint-disable-next-line no-console
        console.log('to ensure that the translations are loaded via making this sequential call');
    });
    // Load the default values
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.numberOfFilesRegex = response.FileUploadMaxLimit; 
        this.showRemoveActionForDraftMode = response.showRemoveActionForDraftMode;
        if(this.commonService.corporateDetails && this.commonService.corporateDetails.attachmentMaxUploadSize){
          this.sizeOfFileRegex = this.commonService.corporateDetails.attachmentMaxUploadSize;
          this.fileUploadMaxSize = this.commonService.corporateDetails.attachmentMaxUploadSize;
        } else {
          this.sizeOfFileRegex = response.FileUploadMaxSize;
          this.fileUploadMaxSize = response.FileUploadMaxSize;
        }
        this.fileTitleRegex = response.attachmentTitleRegex;
        this.nonNumericCurrencyValidator = response.nonNumericCurrencyValidator;
        this.currencyDecimalplacesThree = response.currencyDecimalplacesThree;
        this.currencyDecimalplacesZero = response.currencyDecimalplacesZero;
        if (this.structuredAddressService) {
          this.structuredAddressService.enableStructuredAddress = response.enableStructuredAddress;
        }
        this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
        this.validFileExtensions = [];
        if (localStorage.getItem(FccGlobalConstant.MT700_UPLOAD) === FccGlobalConstant.OTHER){
          const allFileExtensions = response.MT700AllowedFileExtensions.split(',');
          allFileExtensions.forEach(element => {
            //eslint-disable-next-line no-useless-escape
            if (this.validFileExtensions.indexOf(element.replace(/[\[\]"]/g, '').toUpperCase()) === -1) {
              //eslint-disable-next-line no-useless-escape
              this.validFileExtensions.push(element.replace(/[\[\]"]/g, '').toUpperCase());
            }
          });
        } else {
          const allFileExtensions = response.validFileExtensions.split(',');
          allFileExtensions.forEach(element => {
            //eslint-disable-next-line no-useless-escape
            if (this.validFileExtensions.indexOf(element.replace(/[\[\]"]/g, '').toUpperCase()) === -1) {
              //eslint-disable-next-line no-useless-escape
              this.validFileExtensions.push(element.replace(/[\[\]"]/g, '').toUpperCase());
            }
          });
        }
      }
    });

    this.commonService.resetOriginalAmountValue.subscribe((res) => {
      if (res) {
        this.form.get(res)[this.params][this.ORIGINAL_VALUE] = '';
        this.commonService.resetOriginalAmountValue.next(false);
      }
    });
  }

  getPaymentsParams(prodCode, event, option) {
    this.commonService.getParameterConfiguredValues(null,FccGlobalConstant.PARAMETER_P810, prodCode)
      .subscribe(resp => {
        if (resp.paramDataList && resp.paramDataList.length > FccGlobalConstant.LENGTH_0) {
          const paramData = resp.paramDataList[FccGlobalConstant.ZERO];
          this.fileUploadMaxSize = paramData.data_2;
          this.fileNameMaxLength = paramData.data_4;
          this.maxFilesAllowed = Number(paramData.data_3);
          this.validFileExtensions = [];
          this.errorMsgFileExtensions = [];
          paramData.data_1?.split(',').forEach(element => {
            if (this.validFileExtensions.indexOf(element.replace(/\s|\[|\]/g, '')) === -1) {
              this.validFileExtensions.push(element.replace(/\s|\[|\]/g, ''));
              this.errorMsgFileExtensions.push(element.replace(/\s|\[|\]/g, ' ').toUpperCase());
            }
          });
          this.checkFileSize(event, this.fileUploadMaxSize);
          this.checkValidFileNameLength(event);
          const fileLimitExceeded = this.checkMaxFilesExceeded(this.maxFilesAllowed);
          this.form.get('fileUploadTitle').setValue(event.files[0].name.split('.')[0].substring(0,35));
          if (this.isFileNameValid && this.isValidSize && !fileLimitExceeded &&
          this.checkTitle() && this.checkValidFileExtension(event)) {
            this.fileModel.title = this.form.get('fileUploadTitle').value;
              this.commonService.uploadAttachmentsForBeneAndPayments(this.fileModel.file, this.fileModel.title,
                '', option, prodCode).subscribe(
                response => {
                  this.showProgressBar(false);
                  this.setDocId(response);
                  this.process();
                  let noOfAttachments: number;
                  if (this.commonService.isnonEMptyString(this.stateService.isStateSectionSet(this.fileUploadSectionName, false))) {
                    noOfAttachments = Number(this.stateService.getValue(this.fileUploadSectionName, 'noOfAttachments'));
                    if (noOfAttachments === null || isNaN(noOfAttachments)) {
                      noOfAttachments = 0;
                    }
                    this.stateService.setValue(this.fileUploadSectionName, 'noOfAttachments', ++noOfAttachments);
                  }
                },
                (error: HttpErrorResponse) => {
                  this.showProgressBar(false);
                  if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
                    if (error.error && error.error.detail) {
                      if (error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1) {
                        return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
                      } else {
                        const arr = error.error.detail.split(':');
                        let message = '';
                        if (arr.length > 1) {
                          message = arr[1].trim();
                        } else {
                          message = arr[0];
                        }
                        this.erroreMsgMaxFile = message;
                        this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
                        this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
                        this.form.updateValueAndValidity();
                      }
                    }
                  }
                },
                () => this.showUploadedFiles());
          } else if (!this.isValidSize) {
            this.showProgressBar(false);
            this.erroreMsgMaxFile =event.files[0].size === 0 ?
            `${this.translateService.instant('fileEmptyError')}`
            :`${this.translateService.instant('fileMaxLengthError')} ${this.fileUploadMaxSize} ${this.translateService.instant('MB')}`;
            this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
            this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
            this.form.updateValueAndValidity();
          } else if(!this.isFileNameValid){
            this.showProgressBar(false);
            this.erroreMsgMaxFile =
              `${this.translateService.instant('fileTitleLengthError', { maxLen: this.fileNameMaxLength })}`;
            this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
            this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
          } else if (fileLimitExceeded) {
            this.showProgressBar(false);
            this.erroreMsgMaxFile =
              `${this.translateService.instant('fileLimitExceeded')}`;
            this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
            this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
          }else {
            this.showProgressBar(false);
            this.form.get('fileUploadTitle').markAsTouched();
          }
        }
      });
  }

    // file Upload dialog Generic methods

  onChangeFilebrowseButton(event) {
    const mt700Upload = localStorage.getItem('mt700Upload');
    this.commonService.fileUploadHandlerService.onChangeFilebrowseButton(event, this.form, this.fileModel,
      this.fileUploadMaxSize, this.sizeOfFileRegex, mt700Upload, this.validFileExtensions,
      this.errorMsgFileExtensions, this.getFileExt(event.files[0].name), this.fileUploadRegex);
    if (mt700Upload === FccGlobalConstant.OTHER) {
      this.fileModel = new ELMT700FileMap(event.files[0], event.files[0].name,
        this.form.get(FccTradeFieldConstants.FILE_UPLOAD_TITLE).value,
        this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
        this.getFileSize(event.files[0].size), null, null, null, null, null);
    } else {
    this.fileModel = new FileMap(event.files[0], event.files[0].name, this.form.get(FccTradeFieldConstants.FILE_UPLOAD_TITLE).value,
      this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
      this.getFileSize(event.files[0].size), null, null, null, null, null, event.files[0].type);
    }
    this.commonService.setIsMT700Upload(null);
  }

  checkTitle(): boolean {
    return this.commonService.fileUploadHandlerService.checkTitle(this.form);
  }

  onUploadHandler(event) {
    let referenceId = this.commonService.referenceId;
    let eventId = this.commonService.eventId ? this.commonService.eventId : this.commonService.eventIdValue;
    if (this.commonService.isEmptyValue(referenceId)) {
      referenceId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
    }
    if (this.commonService.isEmptyValue(eventId)) {
      eventId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
    }
    this.checkFileSize(event);
     this.isFileNameValid = this.checkValidFileNameLength(event);
    this.checkValidFileNameLength(event);
    let checkMT700File;
    if (localStorage.getItem('mt700Upload') === FccGlobalConstant.OTHER) {
      checkMT700File = FccGlobalConstant.OTHER;
    } else {
      checkMT700File = null;
    }
    if (this.isUploadEnable && this.isValidSize && this.isFileNameValid && this.checkTitle()
    && this.checkValidFileExtension(event) && this.checkValidFileNameRegex(event)) {
      this.isUploadEnable = false;
      this.fileModel.title = this.form.get('fileUploadTitle').value;
      this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
      { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
      this.commonService.uploadAttachments(this.fileModel.file, this.fileModel.title, referenceId, eventId, checkMT700File).subscribe(
        response => {
          this.isUploadEnable = true;
          this.setDocId(response);
          this.process();
        },
        (error: HttpErrorResponse) => {
          this.isUploadEnable = true;
          if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST
             || error.status === FccGlobalConstant.HTTP_RESPONSE_SUCCESS) {
            if (error.error && error.error.causes && error.error.causes.length){
              this.erroreMsgMaxFile = error.error.causes[0].title;
            } else if (error.error && (error.error.detail && error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1)
                || (error.error.text && error.error.text.indexOf(FccGlobalConstant.MALICIOUS) > -1)
                || (error.error.text && error.error.text.indexOf('message') > -1)){
              return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
            }
            const arr = error.error.detail.split(':');
            if (arr.length > 1) {
              this.erroreMsgMaxFile = arr[1].trim();
            } else {
              this.erroreMsgMaxFile = arr[0];
            }
            if (error.error.detail.indexOf(this.titleErrMsg) > -1) {
              this.erroreMsgMaxFile = '';
            }
            this.form.addValidators(FccGlobalConstant.FILE_UPLOAD_TITLE,
              Validators.compose([Validators.required, Validators.pattern(this.fileTitleRegex)]), 0);
            this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
            this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
            this.form.updateValueAndValidity();
          }
        },
        () => this.dialogRef.close(this.fileModel)
        );
      } else if (!this.isValidSize) {
        if (event.files[0].size === 0){
          this.erroreMsgMaxFile = `${this.translateService.instant('fileEmptyError')}`;
        } else if (event.files[0].size > this.fileUploadMaxSize) {
          this.erroreMsgMaxFile =
        `${this.translateService.instant('fileMaxLengthError')} ${this.fileUploadMaxSize} ${this.translateService.instant('_MB_each')}`;
        }
        this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
        this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
        this.form.updateValueAndValidity();
    } else {
      this.form.get('fileUploadTitle').markAsTouched();
    }
  }

  showProgressBar(flag) {
    this.form.get('fileUploadProgressBar')[this.params]['rendered'] = flag;
    this.form.get('fileUploadProgressBar').updateValueAndValidity();
  }

  onUpdatedUploadHandler(event) {
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY) === FccGlobalConstant.FCM.toLocaleUpperCase()) {
      this.showProgressBar(true);
      const flag = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) ===
      FccGlobalConstant.BENEFICIARY_FILE_UPLOAD_MC;
      const prodCode = flag ? 'BB' : 'PB';
      const option = flag ? FccGlobalConstant.BENE_BULK_FCM_ATTACHMENT : FccGlobalConstant.PAYMENTS_BULK_FCM_ATTACHMENT;
      this.getPaymentsParams(prodCode, event, option);
    } else {
      this.showProgressBar(true);
      const referenceId = this.commonService.referenceId;
      const eventId = this.commonService.eventId;
      this.checkFileSize(event, this.fileUploadMaxSize);
      this.checkValidFileNameLength(event);
      if (this.isValidSize && this.isFileNameValid && this.checkTitle() && this.checkValidFileExtension(event)) {
        this.fileModel.title = this.form.get('fileUploadTitle').value;
        this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
        { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
        this.commonService.uploadAttachments(this.fileModel.file, this.fileModel.title, referenceId, eventId).subscribe(
          response => {
            this.showProgressBar(false);
            this.setDocId(response);
            this.process();
            let noOfAttachments: any;
            if (this.commonService.isnonEMptyString(this.stateService.isStateSectionSet(this.fileUploadSectionName, false))) {
            noOfAttachments = this.stateService.getValue(this.fileUploadSectionName, 'noOfAttachments');
            if (noOfAttachments === null || noOfAttachments === '') {
              noOfAttachments = 0;
            }
            this.stateService.setValue(this.fileUploadSectionName, 'noOfAttachments', ++noOfAttachments);
          }
          },
          (error: HttpErrorResponse) => {
            this.showProgressBar(false);
            let message = '';
            if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
              if (error.error && error.error.detail) {
                if (error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
                  return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
                } else if (error?.error?.causes.length > 0) {
                  const cause = error.error.causes[0].title;
                  message = error.error.causes[0].title.indexOf('max upload reached') > -1 ?
                  `${this.translateService.instant('fileLimitExceeded')}` : cause;
                } else {
                  const arr = error.error.detail.split(':');
                  message = '';
                  if (arr.length > 1) {
                    message = arr[1].trim();
                  } else {
                    message = arr[0];
                  }
                }
                  this.erroreMsgMaxFile = message;
                  this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
                  this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
                  this.form.updateValueAndValidity();
                }
            }
          },
          () => {
            this.showUploadedFiles();
          });
      } else if (!this.isValidSize) {
        this.showProgressBar(false);
        this.erroreMsgMaxFile =
        `${this.translateService.instant('fileMaxLengthError')} ${this.fileUploadMaxSize} ${this.translateService.instant('_MB_each')}`;
        this.form.get('fileUploadError')[this.params][this.label] = this.erroreMsgMaxFile;
        this.form.get('fileUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
        this.form.updateValueAndValidity();
      } else {
        this.showProgressBar(false);
        this.form.get('fileUploadTitle').markAsTouched();
      }
    }
  }

  process() {
    if (localStorage.getItem('mt700Upload') === FccGlobalConstant.OTHER) {
      this.fileArray.pushELMT700File(this.fileModel);
    } else {
      this.fileArray.pushFile(this.fileModel);
    }
    this.dialogRef.close(this.fileModel);
    localStorage.removeItem('mt700Upload');
  }

  checkFileSize(event, fileUploadMaxSize?: any) {
    this.isValidSize =
    this.commonService.fileUploadHandlerService.checkFileSize(event, this.form,
      fileUploadMaxSize ? fileUploadMaxSize : this.fileUploadMaxSize);
  }

  validateOtherSectionDates(sectionNames, timezoneString) {
    if (sectionNames && sectionNames.length > 0) {
      sectionNames.forEach(function(section) {
        const formControls = Object.entries(this.stateService.getSectionData(section).controls);
        formControls.forEach(function(data) {
          const control = data[1];
          if(data[1] && data[1]['controls']) {
            const formControlData = Object.entries(data[1]['controls']);
            // console.log('form control data',formControlData);
            formControlData.forEach(rec => {
              const dateControl = rec[1];
              this.validateDateInnerControl(dateControl, data[0], section, timezoneString);
            });
          } else {
            this.validateDateControl(control, section, timezoneString);
          }

        }, this);
      }, this);
    }
  }

  validateDateControl(control, section, timezoneString) {
    if(control['type'] === 'input-date'){
      const fieldName = control['params']['key'];
      control['params']['minDate'] = new Date(new Date(new Date().toLocaleString("en-US", {
        timeZone: timezoneString
      })).setHours(0, 0, 0, 0));
      if(control && control['value'] && control['params']['minDate']
      && control['params']['minDate'] > control['value']
      ) {
        this.stateService.getSectionData(section).get(fieldName)?.setErrors([compareExpiryDateToCurrentDate]);
      } else {
        this.stateService.getSectionData(section).get(fieldName)?.setErrors(null);
        this.stateService.getSectionData(section).get(fieldName)?.clearValidators();
      }
    } else if(control['type'] === 'input-backdate'){
      const fieldName = control['params']['key'];
      control['params']['maxDate'] = new Date(new Date(new Date().toLocaleString("en-US", {
        timeZone: timezoneString
      })).setHours(0, 0, 0, 0));
      if(control && control['value'] && control['params']['maxDate']
      && control['value'] > control['params']['maxDate']
      ) {
        this.stateService.getSectionData(section).get(fieldName)?.setErrors([compareTransportDocDateEqualToCurrentDate]);
      } else {
        this.stateService.getSectionData(section).get(fieldName)?.setErrors(null);
        this.stateService.getSectionData(section).get(fieldName)?.clearValidators();
      }
    }
  }

  validateDateInnerControl(control, innerSection, section, timezoneString) {
    if(control['type'] === 'input-date'){
      const fieldName = control['params']['key'];
      control['params']['minDate'] = new Date(new Date(new Date().toLocaleString("en-US", {
        timeZone: timezoneString
      })).setHours(0, 0, 0, 0));
      if(control && control['value'] && control['params']['minDate']
      && control['params']['minDate'] > control['value']
      ) {
        this.stateService.getSectionData(section).get(innerSection).get(fieldName).setErrors([compareExpiryDateToCurrentDate]);
        this.stateService.getSectionData(section).get(innerSection).get(fieldName).markAsDirty();
        this.stateService.getSectionData(section).get(innerSection).get(fieldName).markAsTouched();
      } else {
        // alert('1');
        this.stateService.getSectionData(section).get(innerSection).get(fieldName)?.setErrors(null);
        this.stateService.getSectionData(section).get(innerSection).get(fieldName)?.clearValidators();
      }
    }
  }

  checkValidFileNameLength(event) {
    this.isFileNameValid =
    this.commonService.fileUploadHandlerService.checkValidFileNameLength(event, this.form);
  }

  isTheFileNameLengthValid(event): boolean {
    this.isFileNameValid = this.commonService.fileUploadHandlerService.checkValidFileNameLength(event, this.form);
    return this.isFileNameValid;
  }

  checkValidFileName(event, length: any){
    this.isFileNameValid = this.commonService.fileUploadHandlerService.checkValidFileName(event, length);
  }
  checkValidFileExtension(event): boolean {
    return this.commonService.fileUploadHandlerService.checkValidFileExtension(this.form, this.validFileExtensions,
      this.errorMsgFileExtensions, this.getFileExt(event.files[0].name));
  }
  checkMaxFilesExceeded(limit: number) {
    return this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA]?.length >= limit;
  }
  checkValidFileExtensionForSystemFeature(event, validFileExtensions, errorFileExtensions): boolean {
    return this.commonService.fileUploadHandlerService.checkValidFileExtension(this.form, validFileExtensions,
      errorFileExtensions, this.getFileExt(event.files[0].name));
  }

  getFileExtPath(fileName: string) {
    return this.commonService.getFileExtPath(fileName);
  }

  onClearHandler() {
    this.commonService.fileUploadHandlerService.onClickCancel(this.form);
    this.patchFieldParameters(this.form.get('fileUploadError'), { label: '' });
    this.patchFieldParameters(this.form.get('fileUploadError'), { rendered: false });
  }

  getFileSize(fileSize: any) {
    return this.commonService.fileUploadHandlerService.getFileSize(fileSize);
  }

  setDocId(response) {
    this.fileModel.attachmentId = response.docId;
  }

  getData() {
    return this.fileModel;
  }
  getFileExt(fileName: string) {
    return this.commonService.fileUploadHandlerService.getFileExt(fileName);
  }

  // License Details Generic Methods

  ValidateMultipleLicense() {
    this.commonService.licenseDetailsHandlerService.ValidateMultipleLicense(this.form, this.currency, this.tnxAmount);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onEventClickTrashLicense(ele, a, b) {
    const sessionArr = this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS];
    for (let i = 0; i < sessionArr.length; i++) {
      if (ele.REF_ID === sessionArr[i].REF_ID) {
        sessionArr.splice(i, 1);
        this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS] = sessionArr;
        this.form.updateValueAndValidity();
        this.stateService.setStateSection(this.LICENSE_DETAILS, this.form);
      }
    }
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS] = sessionArr;
    this.stateService.setStateSection(this.LICENSE_DETAILS, this.form);
    this.form.updateValueAndValidity();
    this.stateService.setStateSection(this.LICENSE_DETAILS, this.form);
    if (sessionArr.length === 0) {
      const data = 'data';
      this.lcResponse = '';
      this.responseArray = [];
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS] = [];
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][data] = [];
      this.form.updateValueAndValidity();
      this.stateService.setStateSection(this.LICENSE_DETAILS, this.form);
    }
  }

  formateResult() {
    for (let i = 0; i < this.formModelArray.length; i++) {
      let key: any;
      key = Object.keys(this.formModelArray[i]);
      key = key[0];
      this.columnsHeader.push(key);
      const headerdata = this.translateService.instant(key);
      this.columnsHeaderData.push(headerdata);
    }
    this.responseArray = this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS];
    for (let i = 0; i < this.responseArray.length; i++) {
      for (let j = 0; j < this.columnsHeader.length; j++) {
        Object.defineProperty(this.responseArray[i], this.columnsHeader[j],
          { value: this.getValue(this.responseArray[i][this.columnsHeader[j]]), writable: true });
        Object.defineProperty(this.responseArray[i], this.columnsHeader[j] + 'Type',
          { value: this.getType(this.columnsHeader[j], this.responseArray[i]), writable: false });
        Object.defineProperty(this.responseArray[i], this.columnsHeader[j] + 'Status',
          { value: this.getEditStatus(this.columnsHeader[j], this.responseArray[i]), writable: false });
      }
    }
  }

  getValue(val: any) {
    return this.commonService.licenseDetailsHandlerService.getValue(val);
  }

  getType(key, typeVal) {
    return this.commonService.licenseDetailsHandlerService.getType(key, typeVal, this.formModelArray);
  }

  getEditStatus(key, status) {
    return this.commonService.licenseDetailsHandlerService.getEditStatus(key, status, this.formModelArray);
  }

  onBlurLicense(event: any, key: any) {
    this.commonService.licenseDetailsHandlerService.onBlurLicense(event, key, this.form, this.currency);
    this.updateDataArray();
    this.ValidateMultipleLicense();
  }

  updateDataArray() {
    this.commonService.licenseDetailsHandlerService.updateDataArray(this.form, this.operation, this.currency);
  }

  onkeyUpTextField(event, key, product) {
    const arr = [];
    const valArr = product.amount.split();
    const OverDrawStatus = 'OverDrawStatus';
    const tnsAmountStatus = 'tnsAmountStatus';
    for (let i = 0; i < valArr.length; i++) {
      const amount = this.commonService.replaceCurrency(valArr[i]);
      if (isNaN(amount)) {
        valArr[i] = '';
      } else {
        arr.push(amount);
      }
    }
    this.getLicenseList();
    product.amount = arr.toString();
    const overdra = product[FccGlobalConstant.ALLOW_OVERDRAW];
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][OverDrawStatus] = false;
    if (overdra === 'N') {
      if (parseInt(product.amount, 10) > parseInt(this.licenseOutStandingAmt, 10)) {
        this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][OverDrawStatus] = true;
      }
    } else {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][OverDrawStatus] = false;
    }
    let check = product.amount;
    check = check.trim();
    check = check.length;

    if (check === 0) {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][tnsAmountStatus] = false;
    } else {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][tnsAmountStatus] = true;
    }
    this.ValidateMultipleLicense();
    this.form.updateValueAndValidity();
    this.updateDataArray();
  }

  getLicenseList() {
    this.lcResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {

      if (response) {
        this.columnsHeader = [];
        this.columnsHeaderData = [];
        this.responseArray = response.responseData;
        this.handleLicenseGrid(response);
      }
    });
  }

  onClickLinkLicense() {
    if (this.beneficiary !== undefined && this.currency !== undefined && this.applicant !== undefined && this.expiryDate !== undefined
      && this.expiryDate !== '' && this.expiryDate !== null) {
      if (this.lcResponse !== undefined) {
        this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
        this.lcResponse = null;
        this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
      }
      const header = `${this.translateService.instant('licenseList')}`;
      const obj = {};
      this.commonService.defaultLicenseFilter = true;
      const subProduct = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
      obj[FccGlobalConstant.PRODUCT] = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      obj[FccGlobalConstant.SUB_PRODUCT_CODE] = (subProduct !== undefined && subProduct !== null) ? subProduct : '';
      obj[FccGlobalConstant.OPTION] = '';
      obj[FccGlobalConstant.BUTTONS] = false;
      obj[FccGlobalConstant.SAVED_LIST] = false;
      obj[FccGlobalConstant.EXPIRY_DATE_FIELD] = this.utilityService.transformDateFormat(this.expiryDate);
      obj[FccGlobalConstant.CURRENCY] = this.currency;
      obj[FccGlobalConstant.BENEFICIARY_NAME] = this.beneficiary;
      obj[FccGlobalConstant.HEADER_DISPLAY] = false;
      obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
      obj[FccGlobalConstant.LISTDEF] = FccGlobalConstant.LIST_LICENSE_SCREEN;
      obj[FccGlobalConstant.DEFAULT_LICENSE_FILTER] = true;
      const urlOption = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
      if (urlOption === FccGlobalConstant.TEMPLATE) {
        const templateCreation = 'templateCreation';
        obj[templateCreation] = true;
      }
      this.resolverService.getSearchData(header, obj);
      this.getLicenseList();
    } else {
      this.errorMsg = `${this.translateService.instant('lcLicenseUploadError')}`;
      this.form.get(FccGlobalConstant.LICENSE_UPLOAD_ERROR)[FccGlobalConstant.PARAMS][FccGlobalConstant.LABEL] = this.errorMsg;
      this.form.get(FccGlobalConstant.LICENSE_UPLOAD_ERROR)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.updateValueAndValidity();
    }
  }

  handleLicenseGrid(response: any, master?: boolean) {
    this.operation = this.commonService.getQueryParametersFromKey('operation');
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    let existingArr = [];
    this.allowOverDraw = response.responseData[0]['LICENSEDEFINITION@ALLOW_OVERDRAW'];
    this.licenseOutStandingAmt = response.responseData[0][this.convertedAmountConstant];
    existingArr = this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS];
    if (existingArr?.length > 0) {
      for (let i = 0; i < response.responseData.length; i++) {
        for (let j = 0; j < existingArr.length; j++) {
          if (response.responseData[i].REF_ID === existingArr[j].REF_ID) {
            if (mode === FccGlobalConstant.DRAFT_OPTION && response.responseData[i].amount !== existingArr[j].amount) {
              existingArr[j].amount = response.responseData[i].amount;
            }
            break;
          } else if (j === existingArr.length - 1) {
            existingArr.push(response.responseData[i]);
          }
        }
      }

      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS] = existingArr;
      this.stateService.setStateSection(this.LICENSE_DETAILS, this.form, master);
      this.form.updateValueAndValidity();
    } else {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS] = response.responseData;
      this.stateService.setStateSection(this.LICENSE_DETAILS, this.form, master);
      this.form.updateValueAndValidity();
    }

    this.stateService.getSectionData(this.LICENSE_DETAILS);
    this.statuses = [{ label: 'In Stock', value: 'INSTOCK' },
    { label: 'Low Stock', value: 'LOWSTOCK' }, { label: 'Out of Stock', value: 'OUTOFSTOCK' }];
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = this.statuses;
    this.formModelArray = this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SUBCONTROLSDETAILS];
    this.columnsHeader = [];
    this.columnsHeaderData = [];
    this.formateResult();
    this.patchFieldParameters(this.form.get(FccGlobalConstant.LICENSE), { columns: this.columnsHeader });
    this.patchFieldParameters(this.form.get(FccGlobalConstant.LICENSE), { columnsHeaderData: this.columnsHeaderData });
    if (this.operation !== 'LIST_INQUIRY') {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = this.responseArray;
    }
    this.updateDataArray();
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.MESSAGE1] =
      `${this.translateService.instant('Allocatedamountexceed')}`;
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.MESSAGE2] =
      `${this.translateService.instant('SumofAllocatedLicenseamount')}`;
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.TRASH_ACTION] = 'pi-trash';
    this.form.updateValueAndValidity();
    this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    const sessionArr = this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.SESSIONCOLS];
    if (sessionArr.length === 0) {
      this.form.get(FccGlobalConstant.LICENSE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
  }

  public handleSubTnxTypecode(form: FCCFormGroup, tnxTypeCode, subTnxTypeSection) {
    if (tnxTypeCode && tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      if (form && form.get(FccGlobalConstant.INCREASE_AMT) && form.get(FccGlobalConstant.INCREASE_AMT).value !== '' &&
        form.get(FccGlobalConstant.INCREASE_AMT).value !== undefined && form.get(FccGlobalConstant.INCREASE_AMT).value !== null) {
        this.stateService.getSectionData(subTnxTypeSection).get(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE).
          patchValue(FccGlobalConstant.AMEND_INC);
      } else if (form && form.get(FccGlobalConstant.DECREASE_AMT) && form.get(FccGlobalConstant.DECREASE_AMT).value !== '' &&
        form.get(FccGlobalConstant.DECREASE_AMT).value !== undefined && form.get(FccGlobalConstant.DECREASE_AMT).value !== null) {
        this.stateService.getSectionData(subTnxTypeSection).get(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE).
          patchValue(FccGlobalConstant.AMEND_DEC);
      } else {
        this.stateService.getSectionData(subTnxTypeSection).get(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE).
          patchValue(FccGlobalConstant.AMEND_TERM);
      }
    }
  }

  // unSelectButton Handler
  unSelectButton(isEvent: boolean, buttonfieldName: string, presentValue: string, previousValue: string,
                 hideFieldsArray?: string[], setDefaultFieldArray?: string[]) {
    if (this.isUnSelectButton(isEvent, presentValue, previousValue)) {
      // Hide all fields
      this.hideFieldsUnSelectButton(hideFieldsArray);
      // Reset fields
      this.resetDefaultValuesUnSelectButton(setDefaultFieldArray);
      // Remove Validation
      this.removeValidationUnSelectButton();
      // Unselect Control
      this.form.get(buttonfieldName).setValue(null);
    }
  }

  hideFieldsUnSelectButton(hideFieldsArray?: string[]) {
    if (hideFieldsArray) {
      this.toggleControls(this.form, hideFieldsArray, false);
    }
  }

  resetDefaultValuesUnSelectButton(setDefaultFieldArray?: string[]) {
    if (setDefaultFieldArray) {
      this.resetDefaultValues(this.form, setDefaultFieldArray);
    }
  }

  removeValidationUnSelectButton() {
    // Override for custom implementation
  }

  isUnSelectButton(isEvent: boolean, presentValue, previousValue): boolean {
    return isEvent && (presentValue === previousValue);
  }

  isChipEvent(event, previousValue): boolean {
    return event && event[FccGlobalConstant.SOURCE][FccGlobalConstant.VALUE] && previousValue;
  }

  setCurrencyAndAmountField(amtControl, currencyControl, amountValueControl) {
    const amount = this.form.get(amtControl);
    const curCode = this.form.get(currencyControl);
    if (amount && this.commonService.isnonEMptyString(amount.value) &&
      curCode && this.commonService.isnonEMptyString(curCode.value)) {
      this.form.get(amountValueControl)[this.params][FccGlobalConstant.RENDERED] = true;
      const amountValue = curCode.value.concat(FccGlobalConstant.BLANK_SPACE_STRING).concat(amount.value);
      this.form.get(amountValueControl).setValue(amountValue);
    }
}
  getBoReleaseDateValue(){
    if(this.form.get('boReleaseDate') && this.commonService.isnonEMptyString(this.form.get('boReleaseDate').value)) {
      const dateVal = new Date((this.form.get('boReleaseDate').value).slice(0,-3));
      this.form.get('boReleaseDateValue')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('boReleaseDateValue').setValue(this.utilityService.transformDateFormat(dateVal));
    }
  }

  setAttachmentIds(fileList, form) {
    const docIds = [];
    const files = fileList;
    for (const index in files) {
      if (files[index]) {
        docIds.push(files[index][FccGlobalConstant.ATTACHMENT_ID]);
      }
    }
    const attachments = { docId: docIds };

      form.get(FccGlobalConstant.ATTACHMENTS).setValue(attachments);
      form.get(FccGlobalConstant.ATTACHMENTS).updateValueAndValidity();

    if (this.PRODUCT_CODE === undefined || this.PRODUCT_CODE === null || this.PRODUCT_CODE === ''){
      this.PRODUCT_CODE = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    }
    this.fileArray.setAttachmentValidations(fileList, form, this.PRODUCT_CODE);
    form.updateValueAndValidity();
  }

  markFieldTouchedandDirty(sectionForm, fieldNames: string[]) {
    fieldNames.forEach(fieldName => {
      sectionForm.get(fieldName).markAsDirty();
      sectionForm.get(fieldName).markAsTouched();
      sectionForm.get(fieldName).updateValueAndValidity();
    });
  }

  OnClickAmtFieldHandler(controlName: string) {
    if (this.getAmountOriginalValue(controlName)) {
      this.form.get(controlName).setValue(this.getAmountOriginalValue(controlName));
      this.form.get(controlName).updateValueAndValidity();
      this.form.updateValueAndValidity();
    }
  }

  OnClickAmountFieldHandler(controlName: string) {
    const iso = this.commonService.getISO(controlName, this.form);
    if(this.nonNumericCurrencyValidator){
      let amountVal = this.form.get(controlName).value;
      if(this.commonService.isnonEMptyString(amountVal)){
        const fieldType = this.form.get(controlName)[this.params][FccGlobalConstant.FIELD_TYPE];
        if(this.commonService.isNonEmptyValue(fieldType) && fieldType === FccGlobalConstant.AMOUNT_FIELD 
        && this.commonService.isNonEmptyValue(this.form.get(controlName).errors)){
          return;
        }
        const seprator = `${this.translateService.instant('groupSeprator')}`;
        amountVal = amountVal.split(seprator).join('');
        if(this.commonService.isNonEmptyValue(amountVal.match(this.commonService.getRegexBasedOnlanguage()))){
          this.form.get(controlName).setValue(amountVal);
          this.form.get(controlName).updateValueAndValidity();
          this.form.updateValueAndValidity();
        } else {
          if (this.getAmountOriginalValue(controlName)) {
            this.form.get(controlName).setValue(this.getAmountOriginalValue(controlName));
            this.form.get(controlName).updateValueAndValidity();
            this.form.updateValueAndValidity();
          }
        }
        if(!this.commonService.isValidAmountValue(this.form, controlName, amountVal, iso,
          this.currencyDecimalplacesZero,
          this.currencyDecimalplacesThree)){
          return;
        }
      }
    }
    if (this.getAmountOriginalValue(controlName)) {
      const amount = this.getAmountOriginalValue(controlName);
      if(amount !== null && amount !== undefined && amount !== ''){
        const valueUpdated = this.currencyConverterPipe.transform(amount.toString(), iso);
        if (this.amtKeys.includes(controlName)) {
          this.form.get(controlName).setValue(valueUpdated);
          this.form.get(controlName).updateValueAndValidity();
          this.form.updateValueAndValidity();
        }
      }
    }
  }

  setAmountOriginalValue(controlName: string) {
    if (this.form.get(controlName)) {
      this.form.get(controlName)[this.params][this.ORIGINAL_VALUE] = this.commonService.replaceCurrency(this.form.get(controlName).value);
    }
  }

  getAmountOriginalValue(controlName: string): string{
    return this.form.get(controlName)[this.params][this.ORIGINAL_VALUE];
  }

  setAmountLengthValidatorList(controlNames: string[]) {
    controlNames.forEach(controlName => {
      if (this.form.get(controlName) && this.form.get(controlName)[this.params][FccGlobalConstant.RENDERED] === true) {
        this.setAmountLengthValidator(controlName);
      }
    });
  }

  setAmountLengthValidator(controlName: string) {
    this.setAmountValidator(controlName);
  }

  setAmountValidator(controlName: string) {
    this.setAmountOriginalValue(controlName);
    let amountValue = this.getAmountOriginalValue(controlName);
    const amountMaxLength = this.form.get(controlName)[this.params][FccGlobalConstant.MAXLENGTH];
    if (amountValue.split('.')[1] === FccGlobalConstant.EMPTY_DECIMAL ||
    amountValue.split('.')[1] === FccGlobalConstant.EMPTY_DECIMAL_ZERO) {
      amountValue = amountValue.split('.')[0];
    }
    this.form.addFCCValidators(controlName, Validators.compose([validateAmountLength(amountValue, amountMaxLength)]), 0);
    this.form.get(controlName).updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onClickSummary() {
    const tnxId = '';
    const tnxTypeCode = '';
    const eventTnxStatCode = '';
    const subTnxTypeCode = '';
    let parentTnxObj;
    let parentRefID = '';
    let parentProductCode = '';
    let subProductCode = '';
    this.commonService.getParentTnxInformation().subscribe(
      (parentTnx: string) => {
        parentTnxObj = parentTnx;
      }
    );
    if (parentTnxObj) {
      parentProductCode = parentTnxObj[FccGlobalConstant.PRODUCTCODE];
      parentRefID = parentTnxObj[FccGlobalConstant.CHANNELREF];
      subProductCode = parentTnxObj[FccGlobalConstant.subProductCode] == null ? '' : parentTnxObj[FccGlobalConstant.subProductCode];
    } else {
      this.commonService.getParentReferenceAsObservable().subscribe(
        (parentRef: string) => {
          parentRefID = parentRef;
        }
      );
    }
    this.commonService.openParentTransactionPopUp(parentProductCode, parentRefID, subProductCode,
      tnxId, tnxTypeCode, eventTnxStatCode, subTnxTypeCode);
  }

  // TODO :: Move these to a common file upload component - START
  showUploadedFiles() {
    const noOfFiles = this.fileArray.numberOfFiles;
    this.renderBrowseButton(noOfFiles);
    if (noOfFiles !== 0) {
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { columns: this.getColumns() });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { data: this.getFileList() });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { hasData: true });
      this.form.updateValueAndValidity();
      this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE).updateValueAndValidity();
      this.setAttachmentIds(this.getFileList(), this.form);
    } else {
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { hasData: false });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { data: this.getFileList() });
      this.form.updateValueAndValidity();
      this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE).updateValueAndValidity();
      this.setAttachmentIds(this.getFileList(), this.form);
    }
}

renderBrowseButton(numberOfFiles) {
  if (numberOfFiles < this.numberOfFilesRegex) {
    this.form.get('browseButton')[this.params]['btndisable'] = false;
  }
}

onDownloadFileUploadTable(index, element) {
  const id = element['attachmentId'];
  const fileName = element['fileName'];
  this.fileHandlingService.downloadFile(id, fileName);
}
  protected getFileList() {
    return this.fileArray.getList();
  }

  getColumns() {
    const tableColumns = [
      {
        field: 'typePath',
        header: `${this.translateService.instant('fileType')}`,
        width: '10%'
      },
      {
        field: 'title',
        header: `${this.translateService.instant('title')}`,
        width: '30%'
      },
      {
        field: 'fileName',
        header: `${this.translateService.instant('fileName')}`,
        width: '30%'
      },
      {
        field: 'fileSize',
        header: `${this.translateService.instant('fileSize')}`,
        width: '10%'
      }];
    return tableColumns;
  }

  checkValidFileNameRegex(event) {
    return this.commonService.fileUploadHandlerService.checkAllowedCharInFileName(event, this.form, this.fileUploadRegex);
  }

  updateAmountLenghtValidation(event, controlName){
    const amountBox = this.form.get(controlName);
    if (event.key === FccGlobalConstant.DOT || event.key === FccGlobalConstant.COMMA) {
      if(!this.isDecimalNumber(amountBox.value)){
        amountBox[this.params][FccGlobalConstant.MAXLENGTH] = amountBox.value.length + (this.decimalDigits + 1);
        this.setAmountLengthValidator(controlName);
        if(event.key === FccGlobalConstant.DOT){
          amountBox.setValue(amountBox.value + FccGlobalConstant.DOT);
        } else if(event.key === FccGlobalConstant.COMMA){
          amountBox.setValue(amountBox.value + FccGlobalConstant.COMMA);
        }
      } else if(amountBox.value.length <= amountBox[this.params][FccGlobalConstant.MAXLENGTH]){
        amountBox[this.params][FccGlobalConstant.MAXLENGTH] = amountBox.value.length + this.decimalDigits;
        this.setAmountLengthValidator(controlName);
      }
    } else if (event.key === FccGlobalConstant.BACKSPACE){
      if(!this.isDecimalNumber(amountBox.value)){
        amountBox[this.params][FccGlobalConstant.MAXLENGTH] = amountBox[this.params][FccGlobalConstant.ORIGNAL_MAX_LENGTH];
        this.setAmountLengthValidator(controlName);
      } else if(this.isDecimalNumber(this.commonService.replaceCurrency(amountBox.value))){
        if(amountBox.value.length >= (amountBox[this.params][FccGlobalConstant.ORIGNAL_MAX_LENGTH] + this.decimalDigits + 1)){
          amountBox[this.params][FccGlobalConstant.MAXLENGTH] = amountBox.value.length;
        }
      }
    }
  }

  isDecimalNumber(value){
    return (value.indexOf(FccGlobalConstant.DOT) > -1 || value.indexOf(FccGlobalConstant.COMMA) > -1);
  }

  updateOriginalAmountMaxLength(controlName){
    const controlParams = this.form.get(controlName)[this.params];
    controlParams[FccGlobalConstant.ORIGNAL_MAX_LENGTH] = controlParams[FccGlobalConstant.MAXLENGTH];
  }

  onClickOptionalAddressCheckBox(event, control: any) {
    let renderValue = false;
    if (control && control.value === FccGlobalConstant.CODE_Y) {
      renderValue = true;
    } else if(control && control.value === FccGlobalConstant.CODE_N) {
      this.structuredAddressService?.clearAdditonalFieldsData(this.form, control[this.params].prefix, true);
    }
    this.structuredAddressService?.toggleAdditionalFields(this.form, control[this.params].prefix, renderValue);
  }

  updateAmountControlLength(controlName){
    const amountBox = this.form.get(controlName);
    if(this.isDecimalNumber(this.commonService.replaceCurrency(amountBox.value))){
      if(amountBox.value.length >= (amountBox[this.params][FccGlobalConstant.ORIGNAL_MAX_LENGTH] + this.decimalDigits + 1)){
        amountBox[this.params][FccGlobalConstant.MAXLENGTH] = amountBox.value.length;
      }
    }
  }
  // TODO ::  Move these to a common file upload component - END

    /**
     *
     * @param childComponentParams
     *  WheN child FT submitted in bulk mode these fields need to be patched to API or render false
     */
    updateBulkFieldsForPayment(childComponentParams: ChildProductDetails): void{
      this.patchValueControl(this.form.get('bulkRefId'),childComponentParams['bulkRefId'], this.form);
      this.patchValueControl(this.form.get('bulktnxId'),childComponentParams['bulktnxId'], this.form);
      this.patchValueControl(this.form.get('ftType'),FccGlobalConstant.N029_PAYMENT, this.form);
      this.patchValueControl(this.form.get('productType'),childComponentParams['childSubProductCode'], this.form);
      this.patchValueControl(this.form.get('bkSubProductCode'),childComponentParams['bkSubProductCode'], this.form);
      this.form.get('createFrom')[this.params]['rendered'] = false;
      this.form.get('createFromOptions')[this.params]['rendered'] = false;
      this.form.get('ftTransferFrom')[this.params]['rendered'] = false;
      this.form.get('ftTransferFromIcons')[this.params]['rendered'] = false;
      this.form.get('ftEntity')[this.params]['rendered'] = false;
      this.form.get('ftTransferDate')[this.params]['rendered'] = false;
      this.form.get('Bank')[this.params]['rendered'] = false;
      this.form.get('ftRecurringTransferToggle')[this.params]['rendered'] = false;
      this.resetFormFieldValidators(this.recurringFields);   
      this.form.get('fiveSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('sixSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.patchValueControl(this.form.get('ftEntity'),childComponentParams['bulkGeneralDetails']['entity'],
      this.form);
       this.patchValueControl(this.form.get('Bank'),childComponentParams['bulkGeneralDetails']['bank'],
                             this.form);
      this.patchValueControl(this.form.get('ftTransferFrom'),childComponentParams['bulkGeneralDetails']['bkTransferFrom'],
                             this.form);
      this.patchValueControl(this.form.get('ftTransferDate'),childComponentParams['bulkGeneralDetails']['bkTransferDate'],
                             this.form);
      this.patchValueControl(this.form.get('ftTransferFromActCurrency'),
      childComponentParams['bulkGeneralDetails']['bkTransferFromActCurrency'],this.form);
      this.patchValueControl(this.form.get('ftTransferFromActNumber'),childComponentParams['bulkGeneralDetails']['bkTransferFromActNumber'],
                             this.form);
     }

     resetFormFieldValidators(fields : string[]){
      fields.forEach(field => {
        if (this.form.get(field) && this.params) {
          this.form.get(field)[this.params]['required'] = false;
          this.form.get(field).setErrors(null);
          this.form.get(field).clearValidators();
          this.form.updateValueAndValidity();
        }
      });
    }

    onViewFileUploadTable(index: number, element: any) {
      const docId = element['attachmentId'];
      const fileName = element['fileName'];
      this.fileHandlingService.viewFile(docId, fileName);
     }

     /**
      * 
      * @param index - Index entry from the table.
      * @param element - the selected element to be deleted.
      */
     onDiscardFileUploadTable(index: number, element: any) {
      const dir = localStorage.getItem('langDir');
      const attachmentId = element['attachmentId'];
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('deleteFile')}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: FccGlobalConstant.DELETE_ATTACHMENT_CONFIRMATION_MSG }
      });
      dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() === 'yes') {
          this.commonService.deleteAttachments(attachmentId).subscribe();
          this.removeSelectedRow(attachmentId);
          this.form.controls.attachments.value.docId.splice(0);
          if (this.form.get('noOfAttachments') === null || this.form.get('noOfAttachments') === undefined) {
            this.form.addControl('noOfAttachments', new UntypedFormControl (this.fileArray.fileMap.length));
          }
          let noOfAttachments = this.form.get('noOfAttachments').value;
          this.form.get('noOfAttachments').setValue(--noOfAttachments);
          this.form.get('noOfAttachments').updateValueAndValidity();
          const numberOfFiles = this.fileArray.numberOfFiles;
          if (numberOfFiles < this.numberOfFilesRegex ) {
            this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { hasError: false });
            this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { message: '' });
            this.form.updateValueAndValidity();
          }
        }
      });
    }
  
    removeSelectedRow(deleteID: string) {
      let attids = null;
      let removeIndex = null;
      for (let i = 0; i < this.fileArray.fileMap.length; ++i) {
        if (this.fileArray.fileMap[i].attachmentId !== deleteID) {
            if (attids === null) {
                attids = this.fileArray.fileMap[i].attachmentId;
            } else {
              attids = `${attids} | ${this.fileArray.fileMap[i].attachmentId}`;
            }
          } else {
            removeIndex = i;
          }
        }
      if (removeIndex !== null) {
        this.fileArray.fileMap.splice(removeIndex, 1);
      }
      if (this.fileArray.fileMap.length === 0) {
        this.patchFieldParameters(this.form.get(FccGlobalConstant.FILE_UPLOAD_TABLE), { hasData: false });
      }
      this.renderBrowseButton(this.fileArray.numberOfFiles);
      this.showUploadedFiles();
    }

    beforeSaveValidation(): boolean {
      return true;
    }
  
    beforeSubmitValidation(): boolean {
      return true;
    }

}
