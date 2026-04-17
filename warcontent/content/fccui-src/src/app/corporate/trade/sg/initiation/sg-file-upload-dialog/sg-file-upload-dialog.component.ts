import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';

import { FccGlobalConstantService } from '../../../../../../app/common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../app/common/core/fcc-global-constants';
import { CommonService } from '../../../../../../app/common/services/common.service';
import { SessionValidateService } from '../../../../../../app/common/services/session-validate-service';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { EventEmitterService } from '../../../../../common/services/event-emitter-service';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { SaveDraftService } from '../../../lc/common/services/save-draft.service';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { FormControlService } from '../../../lc/initiation/services/form-control.service';
import { FileMap } from '../../../lc/initiation/services/mfile';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { SgProductService } from '../../services/sg-product.service';
import { SgProductComponent } from '../../sg-product/sg-product.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-sg-file-upload-dialog',
  templateUrl: './sg-file-upload-dialog.component.html',
  styleUrls: ['./sg-file-upload-dialog.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: SgFileUploadDialogComponent }]
})
export class SgFileUploadDialogComponent extends SgProductComponent implements OnInit {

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
  allFileExtensions: any;
  validFileExtensions: any = [];
  errorMsgFileExtensions: any = [];
  sizeOfFileRegex: any;
  params = FccGlobalConstant.PARAMS;
  label = FccGlobalConstant.LABEL;
  contextPath: any;
  erroreMsgMaxFile: any;
  fileUploadTitleRegex: any;

  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
              public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
              public uploadFile: CommonService, public lcDetails: SaveDraftService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
              protected stateService: ProductStateService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected searchLayoutService: SearchLayoutService, protected utilityService: UtilityService,
              protected resolverService: ResolverService, protected currencyConverterPipe: CurrencyConverterPipe,
              protected sgProductService: SgProductService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, sgProductService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    window.scroll(0, 0);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.allFileExtensions = response.validFileExtensions.split(',');
        this.sizeOfFileRegex = response.FileUploadMaxSize;
        this.fileUploadTitleRegex = response.FileUploadRegex;
        this.validFileExtensions = [];
        this.allFileExtensions.forEach(element => {
          //eslint-disable-next-line no-useless-escape
          this.validFileExtensions.push(element.replace(/[\[\]"]/g, '').replace(/ /g, ''));
          //eslint-disable-next-line no-useless-escape
          this.errorMsgFileExtensions.push(element.replace(/[\[\]"]/g, '').toUpperCase());
        });
      }
    });
    this.initializeFormGroup();
  }

  initializeFormGroup() {
    const dialogmodel = JSON.parse(JSON.stringify(this.formModelService.getSubSectionModel()[FccGlobalConstant.FILE_DIALOG_MODEL]));
    this.form = this.formControlService.getFormControls(dialogmodel);
    this.form.addFCCValidators('fileUploadTitle', Validators.pattern(this.fileUploadTitleRegex), 0);
  }

  onUploadHandler(event) {
    const referenceId = this.commonService.referenceId;
    const eventId = this.commonService.eventId;
    const filesLength = event.files.length;
    this.checkFileSize(event, this.fileUploadMaxSize);
    if (this.isValidSize && this.checkTitle() && this.checkValidFileExtension(event)) {
      this.fileModel.title = this.form.get('fileUploadTitle').value;
      
      this.commonService.uploadAttachments(this.fileModel.file, this.fileModel.title, referenceId, eventId).subscribe(
        response => {
          this.setDocId(response);
          this.process();
          let noOfAttachments: any;
          if (this.commonService.isnonEMptyString(this.stateService.isStateSectionSet('fileUploadDetails', false))) {
          noOfAttachments = this.stateService.getValue('fileUploadDetails', 'noOfAttachments');
          if (noOfAttachments === null || noOfAttachments === '') {
            noOfAttachments = 0;
          }
          this.stateService.setValue('fileUploadDetails', 'noOfAttachments', ++noOfAttachments);
        }
        },
        (error: HttpErrorResponse) => {
          if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
            if (error.error && error.error.detail && 
              error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) <= -1) {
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
          // eslint-disable-next-line no-dupe-else-if
          } else if (error.error && error.error.detail && error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
            return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
          }
        }
        },
        () => this.dialogRef.close(this.fileModel));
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
}
