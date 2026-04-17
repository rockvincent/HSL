import { Component } from '@angular/core';
import { BkProductComponent } from '../bk-product/bk-product.component';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, FileUpload } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from '../../../../../../common/services/common.service';
import { FormModelService } from '../../../../../../common/services/form-model.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../../../trade/lc/common/services/product-state.service';
import { SaveDraftService } from '../../../../../trade/lc/common/services/save-draft.service';
import { FormControlService } from '../../../../../trade/lc/initiation/services/form-control.service';
import { PrevNextService } from '../../../../../trade/lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../../../trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from '../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { TransactionDetailService } from '../../../../../../common/services/transactionDetail.service';
import { ProductMappingService } from '../../../../../../common/services/productMapping.service';
import { CustomCommasInCurrenciesPipe }
 from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { DashboardService } from '../../../../../../common/services/dashboard.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { UntypedFormControl, Validators } from '@angular/forms';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { BkProductService } from '../../services/bk-product.service';
import {
  ConfirmationDialogComponent,
} from '../../../../../trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FileMap } from '../../../../../trade/lc/initiation/services/mfile';
import { FileHandlingService } from '../../../../../../common/services/file-handling.service';
import { HideShowDeleteWidgetsService } from '../../../../../../common/services/hide-show-delete-widgets.service';
import { LcTemplateService } from '../../../../../../common/services/lc-template.service';
import { BuFileUploadDialogComponent } from '../bu-file-upload-dialog/bu-file-upload-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ViewUploadTemplateFieldsDialogComponent } from './../../../../../../corporate/trade/lc/initiation/component/view-upload-template-fields-dialog/view-upload-template-fields-dialog.component';
import { AdminCommonService } from '../../../../services/admin-common.service';
@Component({
  selector: 'app-bu-attachment-details',
  templateUrl: './bu-attachment-details.component.html',
  styleUrls: ['./bu-attachment-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: BuAttachmentDetailsComponent }]
})
export class BuAttachmentDetailsComponent extends BkProductComponent {
  module: string;
  numberOfFilesRegex = 0;
  sizeOfFileRegex;
  form: FCCFormGroup;
  public data: FileMap[] = [];
  noOfFiles: number;
  blob: Blob;
  validFileExtensions: any = [];
  params = 'params';
  btndisable = 'btndisable';
  rendered = 'rendered';
  label = 'label';
  allFileExtensions: any;
  messageSet: Set<number> = new Set<number>();
  contextPath: any;
  tableColumns = [];
  docId = [];
  attachmentId = 'attachmentId';
  numberOfFile: any;
  tnxTypeCode: any;
  operation: string;
  fileUploadRegex: any;
  noOfAttachments: any;
  attachmentList: any;
  localizedErrorMessage: any;
  isFileSizeValid = false;
  isFileExtValid = false;
  isFileNameCharValid: boolean;
  constructor(protected commonService: CommonService, 
    protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, 
    protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService,
    protected translate: TranslateService,
    public fccGlobalConstantService: FccGlobalConstantService, 
    protected productMappingService: ProductMappingService,
    protected fileListt: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, 
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected multiBankService: MultiBankService,
    protected corporateCommonService: CorporateCommonService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected renderer: Renderer2, public bkProductService: BkProductService,
    public uploadFile: FilelistService, protected fileHandlingService: FileHandlingService,
     protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
    protected lcTemplateService: LcTemplateService,
    protected adminService : AdminCommonService) {
    super(eventEmitterService, stateService, commonService, translateService,
       confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileListt, dialogRef, 
      currencyConverterPipe, bkProductService);
    this.module = this.translateService.instant(FccConstants.BU_ATTACHMENT_DETAILS);
  }

  ngOnInit() {
    super.ngOnInit();
    this.initializeFormGroup();
    this.form.get(FccConstants.ATTACHEMENT_HIDDEN)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.contextPath = this.fccGlobalConstantService.contextPath;
    window.scroll(0, 0);
    if (this.operation !== FccGlobalConstant.LIST_INQUIRY && this.operation !== FccGlobalConstant.PREVIEW) {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response) {
          this.numberOfFilesRegex = 1;
          this.sizeOfFileRegex = response.FileUploadMaxSize;
          this.fileUploadMaxSize = response.FileUploadMaxSize;
          this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
          this.form.get(FccConstants.FILE_MAX_LIMITS)[this.params][this.label] = 
          `${this.translateService.instant('BulkFileUploadLimitMsg')}`;
          this.allFileExtensions = response.BulkUploadFileExtensionsAllowed?.split(',');
          this.validFileExtensions = [];
          this.allFileExtensions.forEach(element => {
            //eslint-disable-next-line no-useless-escape
            if (this.validFileExtensions.indexOf(element.replace(/[\[\]"]/g, '').toUpperCase()) === -1) {
            //eslint-disable-next-line no-useless-escape
              this.validFileExtensions.push(element.replace(/[\[\]"]/g, '').toUpperCase());
            }
          });
          this.patchFieldParameters(this.form.get(FccConstants.FILE_EXTN_TEXT), {
            label: `${this.translateService.instant('fileUploadExtn')}` +
              `${this.validFileExtensions}` + `.`
          });
          this.showUploadedFiles();
        }
      });
    }
    const numberOfFiles = this.uploadFile.numberOfFiles;
    if (this.stateService.getSectionData(FccConstants.BU_ATTACHMENT_DETAILS)
      .get(FccConstants.BK_FILE_ATTACHMENTS).value[FccGlobalConstant.DOC_ID]) {
      this.renderBrowseButton(this.stateService.getSectionData(FccConstants.BU_ATTACHMENT_DETAILS)
        .get(FccConstants.BK_FILE_ATTACHMENTS).value[FccGlobalConstant.DOC_ID].length);
    }
    if (numberOfFiles <= this.numberOfFilesRegex) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasError: false });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { message: '' });
      this.form.updateValueAndValidity();
    }
    this.renderBulkUploadTemplateField();
    this.commonService.uploadTemplateList.subscribe(res=>{
      if(res){
        if(this.commonService.bulkUploadFileFormat == FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT){
          this.resetValues(this.form,[FccGlobalConstant.BULK_UPLOAD_TEMPLATE]);
          this.patchFieldParameters(this.form.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE), { options: res });
        }
      }
    });
    this.addEventsForDragDropArea();
    this.checkAttachments();
  }

  renderBulkUploadTemplateField(){
    if(this.commonService.bulkUploadFileFormat != FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT){
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.BULK_UPLOAD_TEMPLATE,FccGlobalConstant.BU_VIEW_ICON] , false);
      this.toggleRequired(false,this.form, [FccGlobalConstant.BULK_UPLOAD_TEMPLATE]);
      this.form.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE).setErrors(null);
      this.form.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE).markAsUntouched();
      this.form.updateValueAndValidity();
    }
    if(this.commonService.bulkUploadFileFormat == FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT){
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE), 
      { options: this.commonService.bulkUploadTemplateList });
    }
  }

  getColumns() {
    this.tableColumns = [
      {
        field: 'typePath',
        header: `${this.translateService.instant('fileType')}`,
        width: '10%',
        align : 'left'
      },
      {
        field: 'title',
        header: `${this.translateService.instant('title')}`,
        width: '30%',
        align : 'left'
      },
      {
        field: 'fileName',
        header: `${this.translateService.instant('fileName')}`,
        width: '30%',
        align : 'left'
      },
      {
        field: 'fileSize',
        header: `${this.translateService.instant('fileSize')}`,
        width: '10%',
        align : 'left'
      }];
    return this.tableColumns;
  }


  initializeFormGroup() {
    const sectionName = FccConstants.BU_ATTACHMENT_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
  }

  fileList() {
    return this.uploadFile.getList();
  }

  addEventsForDragDropArea() {
    setTimeout(() => {
      const doc = document.getElementsByClassName('ui-fileupload-content')[0] as HTMLElement;
      const innerDoc = document.getElementsByClassName('dragDropInner')[0] as HTMLElement;
      if (doc === undefined || doc === null) {
        return;
      }
      doc.addEventListener('drop', () => {
        doc.style.borderColor = FccGlobalConstant.FILEUPLOAD_DEFAULT_COLOR;
        innerDoc.style.opacity = '1';
      });
      doc.addEventListener('dragover', () => {
        doc.style.borderColor = FccGlobalConstant.FILEUPLOAD_HIGHLIGTED_COLOR;
        innerDoc.style.opacity = FccGlobalConstant.FILEUPLOAD_STYLE_OPACITY;
      });
      doc.addEventListener('dragleave', () => {
        doc.style.borderColor = FccGlobalConstant.FILEUPLOAD_DEFAULT_COLOR;
        innerDoc.style.opacity = '1';
      });
    }, FccGlobalConstant.LENGTH_2000);
  }

  setRenderOnlyFields(form, ids: string[], flag) {
    ids.forEach((id) => {
      if (!flag) {
        form.controls[id].setValue(null);
        form.controls[id].setErrors(null);
        form.controls[id].updateValueAndValidity();
      }
      this.patchFieldParameters(form.controls[id], { rendered: flag });
    });
  }

  onClickBrowseButton() {
    this.messageSet.clear();
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    let lcNumber = this.commonService.referenceId;
    let eventId = this.commonService.eventId;
    if (!(this.commonService.isNonEmptyValue(lcNumber) && lcNumber === '')
      && mode === FccGlobalConstant.DRAFT_OPTION) {
      lcNumber = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
    }
    if (!(this.commonService.isNonEmptyValue(eventId) && eventId === '')
      && mode === FccGlobalConstant.DRAFT_OPTION) {
      eventId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
    }
    if (lcNumber === undefined || lcNumber === null || lcNumber === ''
      || eventId === undefined || eventId === null || eventId === '') {
      this.messageSet.add(FccGlobalConstant.LENGTH_3);
      this.showMessage();
      return;
    }
    this.numberOfFile = this.uploadFile.numberOfFiles;
    this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasError: false });
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(BuFileUploadDialogComponent, {
      header: `${this.translateService.instant('fileDetails')}`,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir }
    });
    dialogRef.onClose.subscribe(() => {
      this.showUploadedFiles();
    });
  }

  onKeyupViewIcon(event: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickViewIcon();
    }
  }

  onClickViewIcon(){
    const dir = localStorage.getItem('langDir');
     const obj = {};
     obj['headerField'] = `${this.translateService.instant('listOfFields')}`;
     this.adminService.fetchAdminDetails(this.form.get('bulkUploadTemplate').value?.value).subscribe(res=>{
      if(res){
        obj['field_details'] = res.body['field_details'];
        const dialogWidth = (obj['field_details']['headerFields'] && obj['field_details']['headerFields'].length > 0) ? '60em' : '40em';
        const dialogRef = this.dialogService.open(ViewUploadTemplateFieldsDialogComponent, {
          data: obj,
          header: obj['headerField'],
          width: dialogWidth,
          styleClass: 'fileUploadClass',
          style: { direction: dir },
          dismissableMask: false,
          baseZIndex: 9000,
          autoZIndex: true,
          closeOnEscape: true
        });
      }
     });

   
  }

  showUploadedFiles() {
    this.noOfFiles = this.uploadFile.numberOfFiles;
    this.renderBrowseButton(this.noOfFiles);
    if (this.noOfFiles == 1) {
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
      FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON], false);
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { columns: this.getColumns() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { data: this.fileList() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasData: true });
    } else {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasData: false });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { columns: this.getColumns() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { data: this.fileList() });
    }
    this.form.get(FccConstants.FILE_UPLOAD).updateValueAndValidity();
    this.checkAttachments();
    this.setAttachmentIds(this.fileList(), this.form);
  }

  renderBrowseButton(numberOfFiles) {
    if (numberOfFiles < this.numberOfFilesRegex) {
      this.form.get(FccConstants.BROWSE_BUTTON)[this.params][this.btndisable] = false;
    }
  }

  onClickDownloadIcon(event, key, index) {
    const id = this.fileList()[index].attachmentId;
    const fileName = this.fileList()[index].fileName;
    this.commonService.downloadAttachments(id).subscribe(
      response => {
        let fileType;
        if (response.type) {
          fileType = response.type;
        } else {
          fileType = FccConstants.FILE_TYPE;
        }
        const newBlob = new Blob([response.body], { type: fileType });
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
          window.navigator.msSaveOrOpenBlob(newBlob, fileName);
          return;
        }
        const data = window.URL.createObjectURL(newBlob);
        const link = document.createElement('a');
        link.href = data;
        link.download = fileName;
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        window.URL.revokeObjectURL(data);
        link.remove();
      });
  }

  onClickTrashIcon(event, key, index) {
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      header: `${this.translateService.instant('deleteFile')}`,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir },
      data: { locaKey: FccGlobalConstant.DELETE_ATTACHMENT_CONFIRMATION_MSG }
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'yes') {
        const a = this.fileList()[index].attachmentId;
        this.commonService.deleteAttachments(a).subscribe();
        this.removeSelectedRow(a);
        this.form.controls.attachments.value.docId.splice(0);
        if (this.form.get(FccConstants.NO_OF_ATTACHMENTS) === null || 
        this.form.get(FccConstants.NO_OF_ATTACHMENTS) === undefined) {
          this.form.addControl(FccConstants.NO_OF_ATTACHMENTS, new UntypedFormControl(this.fileListSvc.fileMap.length));
        }
        this.noOfAttachments = this.form.get(FccConstants.NO_OF_ATTACHMENTS).value;
        this.form.get(FccConstants.NO_OF_ATTACHMENTS).setValue(--this.noOfAttachments);
        this.form.get(FccConstants.NO_OF_ATTACHMENTS).updateValueAndValidity();
        this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
        FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON], true);
      }
    });
  }

  removeSelectedRow(deleteID: string) {
    let attids = null;
    let removeIndex = null;
    for (let i = 0; i < this.uploadFile.fileMap.length; ++i) {
      if (this.uploadFile.fileMap[i].attachmentId !== deleteID) {
        if (attids === null) {
          attids = this.uploadFile.fileMap[i].attachmentId;
        } else {
          attids = `${attids} | ${this.uploadFile.fileMap[i].attachmentId}`;
        }
      } else {
        removeIndex = i;
      }
    }
    if (removeIndex !== null) {
      this.uploadFile.fileMap.splice(removeIndex, 1);
    }
    if (this.uploadFile.fileMap.length === 0) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasData: false });
    }
    this.renderBrowseButton(this.uploadFile.numberOfFiles);
    this.showUploadedFiles();
  }

  showMessage() {
    if (this.messageSet.has(0)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), 
      { message: `${this.translateService.instant('MaxFileReached')}` });
    } else if (this.messageSet.has(1)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), {
        message: `${this.translateService.instant('fileAttachmentFailed')}` +
          this.sizeOfFileRegex + ` MB.`
      });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_2)) {
      const errorMsg = `${this.translateService.instant('fileValidExtnError')} `
        + this.validFileExtensions + `${this.translateService.instant('.')}`;
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { message: errorMsg });
      this.form.updateValueAndValidity();
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_3)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), 
      { message: `${this.translateService.instant('entityNotSelected')}` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_4)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), {
        message: `${this.translateService.instant("fileTitleLengthExceeded")}`,
      });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_5)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD),
       { message: `${this.translateService.instant('maliciousContentError')}` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_6)) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), {
        message: `${this.localizedErrorMessage}`
      });
    }
    if (this.messageSet.size !== 0) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasError: true });
    }
  }

  checkAttachments() {
    if ((this.noOfFiles === FccGlobalConstant.ZERO || this.noOfFiles === null)) {
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).setValidators([Validators.required]);
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).setErrors({ required: true });
      this.form.setErrors({ invalid: true });
      this.form.updateValueAndValidity();
    }
    else {
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).setValue(this.noOfFiles);
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).setErrors(null);
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).clearValidators();
      this.form.updateValueAndValidity();
    }
  }

  
  async onAutoUploadHandler(event, uploader: FileUpload) {
    this.messageSet.clear();
    this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: false });
    if (event?.files?.length > this.numberOfFilesRegex) {
      uploader.clear();
      this.messageSet.add(0);
      this.showMessage();
      return;
    }
    const filesLength = event.files.length;
    const filesArray = event.files;
    uploader.clear();
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    let lcNumber = this.commonService.referenceId;
    let eventId = this.commonService.eventId;
    if (!(this.commonService.isNonEmptyValue(lcNumber) && lcNumber === '')
    && mode === FccGlobalConstant.DRAFT_OPTION) {
      lcNumber = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
    }
    if (!(this.commonService.isNonEmptyValue(eventId) && eventId === '')
    && mode === FccGlobalConstant.DRAFT_OPTION) {
      eventId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
    }
    if (lcNumber === undefined || lcNumber === null || lcNumber === ''
        || eventId === undefined || eventId === null || eventId === '') {
          this.messageSet.add(FccGlobalConstant.LENGTH_3);
          this.showMessage();
          return;
    }
    for (let i = 0; i < filesLength; i++) {
      if (this.uploadFile.numberOfFiles < this.numberOfFilesRegex) {
        this.isFileSizeValid = this.checkValidFile(filesArray[i]);
        this.isFileExtValid = this.checkFileExt(filesArray[i]);
        this.isFileNameValid = this.checkValidFileName(filesArray[i]);
        this.isFileNameCharValid = this.checkValidFileNameRegex(event);
        this.fileModel = new FileMap(filesArray[i], filesArray[i].name, filesArray[i].name, 
          this.getFileExt(filesArray[i].name),
          this.getFileExtPath(filesArray[i].name), this.getFileSize(filesArray[i].size), null, null, null, null, null);
            if (this.isFileSizeValid && this.isFileExtValid && this.checkValidFileNameRegex(event)) {
              if(!this.isFileNameValid && this.fileModel.title !== null && this.fileModel.title !== " " ) {
                this.fileModel.title = this.fileModel.title.substring(0,35);
              }
              this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
              { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
          await this.commonService.uploadAttachments(this.fileModel.file, this.fileModel.title, 
            lcNumber, eventId,null,null,FccGlobalConstant.SUB_PRODUCT_CODE_BK_UPL)
          .toPromise().then(
            response => {
              this.process();
              this.setDocId(response);
              this.fileModel.attachmentId = response.docId;
              this.fileListSvc.pushFile(this.fileModel);
              this.noOfFiles = this.uploadFile.numberOfFiles;
              this.showUploadedFiles();
            }, (error: HttpErrorResponse) => {
              if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST
                  || error.status === FccGlobalConstant.HTTP_RESPONSE_SUCCESS) {
                if (error.error && (error.error.detail && error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1)
                    || (error.error.text && error.error.text.indexOf(FccGlobalConstant.MALICIOUS) > -1)
                    || (error.error.text && error.error.text.indexOf('message') > -1)){
                    this.messageSet.add(FccGlobalConstant.LENGTH_5);
                  } else {
                    const arr = error.error.detail.split(':');
                    let message = '';
                    if (arr.length > 1) {
                      message = arr[1].trim();
                    } else {
                      message = arr[0];
                    }
                    this.localizedErrorMessage = message;
                    this.messageSet.add(FccGlobalConstant.LENGTH_6);
                  }
              }
            });
        } else if (!this.isFileSizeValid) {
          this.messageSet.add(1);
        } else if (!this.isFileExtValid) {
          this.messageSet.add(FccGlobalConstant.LENGTH_2);
        } else if (!this.isFileNameValid) {
          this.messageSet.add(FccGlobalConstant.LENGTH_4);
        } else if (!this.isFileNameCharValid) {
          this.messageSet.add(FccGlobalConstant.LENGTH_5);
        }
      } else {
        this.messageSet.add(0);
        break;
      }
    }
    this.showMessage();
  }

  
  getFileExt(fileName: string) {
    return fileName.split('.').pop();
  }

  checkValidFile(file) {
    const maxFileSize = FccGlobalConstant.FILEUPLOAD_MB_BYTE * this.sizeOfFileRegex;
    if (file.size === 0) {
        return false;
    } else if (file.size > maxFileSize) {
        return false;
    }
    return true;
  }

  checkFileExt(file: any) {
    return this.checkValidFileExt(this.getFileExt(file.name));
  }

  checkValidFileExt(fileExt): boolean {
    for (let i = 0; i < this.validFileExtensions.length; i++) {
      const ext: string = this.validFileExtensions[i].toLowerCase();
      if (ext.trim() === fileExt.toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  checkValidFileName(file: any) {
    if (file.name.length > 35) {
      return false;
    }
    return true;
  }

  checkTemplateNameFIeld(){
    if(this.commonService.bulkUploadFileFormat != FccGlobalConstant.BU_CUSTOM_BULK_UPLOAD_FRMT){
      this.setRenderOnlyFields(this.form, [FccGlobalConstant.BULK_UPLOAD_TEMPLATE,FccGlobalConstant.BU_VIEW_ICON] , false);
      this.toggleRequired(false,this.form, [FccGlobalConstant.BULK_UPLOAD_TEMPLATE]);
      this.form?.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE).setErrors(null);
      this.form?.get(FccGlobalConstant.BULK_UPLOAD_TEMPLATE).markAsUntouched();
      this.form?.updateValueAndValidity();
    }
  }


  ngOnDestroy() {
    this.checkTemplateNameFIeld();
    this.checkAttachments();
    this.stateService.setStateSection(FccConstants.BU_ATTACHMENT_DETAILS, this.form);
  }

}
