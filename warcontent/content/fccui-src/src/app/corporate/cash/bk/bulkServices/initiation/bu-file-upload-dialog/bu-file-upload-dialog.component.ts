import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { HOST_COMPONENT } from '../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../../common/services/common.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FormModelService } from '../../../../../../common/services/form-model.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../../../trade/lc/common/services/product-state.service';
import { SaveDraftService } from '../../../../../trade/lc/common/services/save-draft.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { FormControlService } from '../../../../../trade/lc/initiation/services/form-control.service';
import { FileMap } from '../../../../../trade/lc/initiation/services/mfile';
import { UtilityService } from '../../../../../trade/lc/initiation/services/utility.service';
import { HttpErrorResponse } from '@angular/common/http';
import { BkProductComponent } from '../bk-product/bk-product.component';
import { BkProductService } from '../../services/bk-product.service';
import { FccConstants } from '../../../../../../common/core/fcc-constants';

@Component({
  selector: 'app-bu-file-upload-dialog',
  templateUrl: './bu-file-upload-dialog.component.html',
  styleUrls: ['./bu-file-upload-dialog.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: BuFileUploadDialogComponent }]
})
export class BuFileUploadDialogComponent extends BkProductComponent implements OnInit {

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
  isEmptyFile: boolean = false;

  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
    protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
    public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
    public uploadFile: CommonService, public lcDetails: SaveDraftService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
    protected stateService: ProductStateService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService, protected utilityService: UtilityService,
    protected resolverService: ResolverService, protected currencyConverterPipe: CurrencyConverterPipe,
    protected BkProductService: BkProductService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, BkProductService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    window.scroll(0, 0);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.allFileExtensions = response.BulkUploadFileExtensionsAllowed.split(',');
        this.sizeOfFileRegex = response.FileUploadMaxSize;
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
  }
  onUploadHandler(event) {
    const referenceId = this.commonService.referenceId;
    const eventId = this.commonService.eventId;
    this.isEmptyFile = event.files[0].size === 0? true : false;
    this.checkFileSize(event, this.fileUploadMaxSize);
    if (this.isValidSize && this.checkTitle() && this.checkValidFileExtension(event)) {
      this.fileModel.title = this.form.get('fileUploadTitle').value;
      this.commonService.uploadAttachments(this.fileModel.file, this.fileModel.title, referenceId,
         eventId, null, null,FccGlobalConstant.SUB_PRODUCT_CODE_BK_UPL).subscribe(
        response => {
          this.setDocId(response);
          this.process();
          let noOfAttachments: any;
          if (this.commonService.isnonEMptyString(this.stateService
            .isStateSectionSet(FccConstants.BU_ATTACHMENT_DETAILS, false))) {
            noOfAttachments = this.stateService.getValue(FccConstants.BU_ATTACHMENT_DETAILS, 'noOfAttachments');
            if (noOfAttachments === null || noOfAttachments === '') {
              noOfAttachments = 0;
            }
            this.stateService.setValue(FccConstants.BU_ATTACHMENT_DETAILS, 'noOfAttachments', ++noOfAttachments);
          }
        },
        (error: HttpErrorResponse) => {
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
        () => this.dialogRef.close(this.fileModel));
    } else if (!this.isValidSize) {
      if(this.isEmptyFile){
        this.erroreMsgMaxFile =
        `${this.translateService.instant('fileEmptyError')}`;
      } else {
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
