import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';

import { FccGlobalConstantService } from '../../../../core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../core/fcc-global-constants';
import { ResolverService } from '../../../../services/resolver.service';
import { SearchLayoutService } from '../../../../services/search-layout.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { FileMap } from '../../../../../corporate/trade/lc/initiation/services/mfile';
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CommonService } from '../../../../services/common.service';
import { SessionValidateService } from '../../../../services/session-validate-service';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { EventEmitterService } from '../../../../services/event-emitter-service';
import { FormModelService } from '../../../../services/form-model.service';
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertDetailsComponent } from '../alert-details/alert-details.component';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { LeftSectionService } from '../../../../../corporate/common/services/leftSection.service';
import { AlertDetailsService } from '../../services/alert-details.service';
import { ELMT700FileMap } from '../../../../../corporate/trade/lc/initiation/services/elMT700mfile';
import { Validators } from '@angular/forms';

@Component({
  selector: 'alerts-file-upload-dialog',
  templateUrl: './alerts-file-upload-dialog.component.html',
  styleUrls: ['./alerts-file-upload-dialog.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AlertsFileUploadDialogComponent }]
})
export class AlertsFileUploadDialogComponent extends AlertDetailsComponent implements OnInit {

  form: FCCFormGroup;
  isValidSize = false;
  isValidFile = false;
  isUploadEnable = true;
  fileModel: FileMap;
  title: any;
  module: string;
  @Input() table: Table;
  @Input() newRow: any;
  fileUploadRequest: any;
  response: any;
  allFileExtensions: any;
  validFileExtensions: any = [];
  errorMsgFileExtensions: any = [];
  sizeOfFileRegex: any;
  fileUploadMaxSize: any;
  params = FccGlobalConstant.PARAMS;
  label = FccGlobalConstant.LABEL;
  contextPath: any;
  erroreMsgMaxFile: any;
  attachmentId: any;
  width:any;
  height: any;
  validResolution = false;


  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
              public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
              public uploadFile: CommonService, protected formModelService: FormModelService,
              protected formControlService: FormControlService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
              protected stateService: ProductStateService, protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService, protected resolverService: ResolverService,
              protected currencyConverterPipe: CurrencyConverterPipe, protected alertDetailsService: AlertDetailsService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, alertDetailsService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    window.scroll(0, 0);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.allFileExtensions = response.validFileExtensions.split(',');
        this.sizeOfFileRegex = response.FileUploadMaxSize;
        this.fileUploadMaxSize = response.FileUploadMaxSize;
        this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
        this.validFileExtensions = response.uploadServiceImgExtensionsAllowed;
       
      }
    });
    this.initializeFormGroup();
  }

  initializeFormGroup() {
    const dialogmodel = JSON.parse(JSON.stringify(this.formModelService.getSubSectionModel()[FccGlobalConstant.FILE_DIALOG_MODEL]));
    this.form = this.formControlService.getFormControls(dialogmodel);
  }

  onUploadHandler(event) {
    const errorFileExtensions = ['png', 'jpg', 'gif'];
    const validExtension = this.checkValidFileExtensionForSystemFeature(event, this.validFileExtensions, errorFileExtensions);
    if(validExtension){
      this.checkValidFileNameLength(event);
      this.checkFileSize(event, this.fileUploadMaxSize);
      if (this.isUploadEnable && this.isValidSize && this.isFileNameValid && this.checkTitle()
      && validExtension) {
        this.fileModel = new FileMap(event.files[0], event.files[0].name, event.files[0].name,
          this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name), null, null, null, null, null, null);
        this.isUploadEnable = false;
        this.fileModel.title = this.form.get('fileUploadTitle').value;
        this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
        { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
        this.commonService.uploadAttachmentsForSystemFeature(this.fileModel.file, this.fileModel.title).subscribe(
          response => {
            this.isUploadEnable = true;
            this.attachmentId= response.docId;
            this.setDocId(response);
            this.process();
          
          },
          (error: HttpErrorResponse) => {
            this.isUploadEnable = true;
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
            // else if (error.error && error.error.detail && error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
            //   return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
            // }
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

  onChangeFilebrowseButton(event) {
    if(this.validFileExtensions.includes(this.getFileExt(event.files[0].name))){
      const img = new Image();
      if (img.complete) {
        this.width = img.naturalWidth;
        this.height = img.naturalHeight;
      }
    }
    const emailForm = this.form.controls['email'];
    this.commonService.fileUploadHandlerService.onChangeFilebrowseButton(event, emailForm, this.fileModel,
    this.fileUploadMaxSize, this.sizeOfFileRegex, null, this.validFileExtensions,
    this.errorMsgFileExtensions, this.getFileExt(event.files[0].name), this.fileUploadRegex);
    this.fileModel = new FileMap(event.files[0], event.files[0].name, event.files[0].name,
    this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
    this.getFileSize(event.files[0].size), null, null, null, null, null, event.files[0].type);
  }

  checkResolution(height, width){
    if(this.height<= height || this.width<= width){
      this.validResolution = true;
    }
  }
  

}
