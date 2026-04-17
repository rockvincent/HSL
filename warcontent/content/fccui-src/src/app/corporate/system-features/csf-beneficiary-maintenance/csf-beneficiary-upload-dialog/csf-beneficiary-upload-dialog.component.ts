import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from '../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../common/services/common.service';
import { EventEmitterService } from '../../../../common/services/event-emitter-service';
import { FormModelService } from '../../../../common/services/form-model.service';
import { ResolverService } from '../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../common/services/search-layout.service';
import { SessionValidateService } from '../../../../common/services/session-validate-service';
import { LeftSectionService } from '../../../../corporate/common/services/leftSection.service';
import { ProductStateService } from '../../../../corporate/trade/lc/common/services/product-state.service';
import { SaveDraftService } from '../../../../corporate/trade/lc/common/services/save-draft.service';
import { CurrencyConverterPipe } from '../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../corporate/trade/lc/initiation/services/filelist.service';
import { FormControlService } from '../../../../corporate/trade/lc/initiation/services/form-control.service';
import { FileMap } from '../../../../corporate/trade/lc/initiation/services/mfile';
import { UtilityService } from '../../../../corporate/trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from '../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { CsfBeneficiaryProductComponent } from '../csf-beneficiary-product/csf-beneficiary-product.component';
import { AdminCommonService } from '../../../../corporate/cash/services/admin-common.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Validators } from '@angular/forms';
import { SystemFeaturesAttachmentService } from '../../../../corporate/cash/services/system-features-attachment.service';
import { FccTradeFieldConstants } from '../../../../corporate/trade/common/fcc-trade-field-constants';

@Component({
  selector: 'app-csf-beneficiary-upload-dialog',
  templateUrl: './csf-beneficiary-upload-dialog.component.html',
  styleUrls: ['./csf-beneficiary-upload-dialog.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: CsfBeneficiaryUploadDialogComponent }]
})
export class CsfBeneficiaryUploadDialogComponent extends CsfBeneficiaryProductComponent implements OnInit {

  form: FCCFormGroup;
  isValidSize = false;
  isValidFile = false;
  fileModel: FileMap;
  title: any;
  module: string;
  @Input() table: Table;
  @Input() newRow: any;
  fileUploadRequest: any;
  response: any;
  sizeOfFileRegex: any;
  params = FccGlobalConstant.PARAMS;
  label = FccGlobalConstant.LABEL;
  contextPath: any;
  erroreMsgMaxFile: any;
  isEmptyFile: boolean = false;
  attachmentId: any;

  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
    protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
    public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
    public uploadFile: CommonService, public lcDetails: SaveDraftService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
    protected stateService: ProductStateService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService, protected utilityService: UtilityService,
    protected resolverService: ResolverService, protected currencyConverterPipe: CurrencyConverterPipe,
    protected adminService: AdminCommonService, protected attachmentService: SystemFeaturesAttachmentService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, adminService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    window.scroll(0, 0);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.attachmentService.allFileExtensions = response.BulkUploadFileExtensionsAllowed.split(',');
        this.attachmentService.sizeOfFileRegex = response.FileUploadMaxSize;
        this.attachmentService.validFileExtensions = [];
        this.attachmentService.errorMsgFileExtensions = [];
        this.attachmentService.allFileExtensions.forEach(element => {
          //eslint-disable-next-line no-useless-escape
          const extension = element.replace(/[\[\]"]/g, '');
          if (this.attachmentService.validFileExtensions.indexOf(extension) === -1 && extension.trim().toUpperCase() !== 'XLS') {
            this.attachmentService.validFileExtensions.push(extension.replace(/ /g, ''));
            this.attachmentService.errorMsgFileExtensions.push(extension.toUpperCase());
          }
        });
      }
    });
    this.initializeFormGroup();
  }

  initializeFormGroup() {
    const dialogmodel = JSON.parse(JSON.stringify(this.formModelService.getSubSectionModel()[FccGlobalConstant.FILE_DIALOG_MODEL]));
    this.form = this.formControlService.getFormControls(dialogmodel);
  }
  
  onChangeFilebrowseButton(event) {
    const mt700Upload = localStorage.getItem('mt700Upload');
    this.commonService.fileUploadHandlerService.onChangeFilebrowseButton(event, this.form, this.fileModel,
      this.fileUploadMaxSize, this.sizeOfFileRegex, mt700Upload, this.attachmentService.validFileExtensions,
      this.attachmentService.errorMsgFileExtensions, this.getFileExt(event.files[0].name), this.fileUploadRegex);
    this.fileModel = new FileMap(event.files[0], event.files[0].name, this.form.get(FccTradeFieldConstants.FILE_UPLOAD_TITLE).value,
      this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
      this.getFileSize(event.files[0].size), null, null, null, null, null, event.files[0].type);

    this.commonService.setIsMT700Upload(null);
  }

  onUploadHandler(event) {
    const validExtension = this.checkValidFileExtensionForSystemFeature(event,
      this.attachmentService.validFileExtensions, this.attachmentService.errorMsgFileExtensions);
    if(validExtension){
      this.checkValidFileNameLength(event);
      this.checkFileSize(event, this.fileUploadMaxSize);
      if (this.isUploadEnable && this.isValidSize && this.isFileNameValid && this.checkTitle()
      && validExtension) {
        this.fileModel = new FileMap(event.files[0], event.files[0].name, event.files[0].name,
          this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
          this.getFileSize(event.files[0].size), null, null, null, null, null);
        this.isUploadEnable = false;
        this.fileModel.title = this.form.get('fileUploadTitle').value;
        this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
        { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
        this.fileList.resetList();
        this.commonService.uploadAttachmentsForSystemFeature(this.fileModel.file, this.fileModel.title).subscribe(
          response => {
            this.isUploadEnable = true;
            this.attachmentId= response.docId;
            this.setDocId(response);
            this.process();
            this.attachmentService.hideBrowseButton.next(true);
            this.attachmentService.saveState.next(true);
            this.commonService.checkSubmitButton.next(true);
          },
          (error: HttpErrorResponse) => {
            this.isUploadEnable = true;
            this.commonService.checkSubmitButton.next(false);
            if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
              if (error.error && error.error.detail) {
                if (error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
                  return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
                } else {
                  this.form.addFCCValidators(FccGlobalConstant.FILE_UPLOAD_TITLE, 
                    Validators.compose([Validators.required, Validators.pattern(this.fileTitleRegex)]), 0);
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
          () => this.dialogRef.close(this.fileModel));
      } 
      else if (!this.isValidSize) {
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
  }

}
