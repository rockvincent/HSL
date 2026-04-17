import { Component, EventEmitter, Input } from '@angular/core';
import { FccConstants } from './../../../../common/core/fcc-constants';
import { Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, FileUpload } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonService } from './../../../../common/services/common.service';
import { FormModelService } from './../../../../common/services/form-model.service';
import { SearchLayoutService } from './../../../../common/services/search-layout.service';
import { LeftSectionService } from './../../../common/services/leftSection.service';
import { ProductStateService } from './../../../trade/lc/common/services/product-state.service';
import { SaveDraftService } from './../../../trade/lc/common/services/save-draft.service';
import { FormControlService } from './../../../trade/lc/initiation/services/form-control.service';
import { PrevNextService } from './../../../trade/lc/initiation/services/prev-next.service';
import { UtilityService } from './../../../trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from './../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { EventEmitterService } from './../../../../common/services/event-emitter-service';
import { FccGlobalConstantService } from './../../../../common/core/fcc-global-constant.service';
import { FilelistService } from './../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from './../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from './../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { TransactionDetailService } from './../../../../common/services/transactionDetail.service';
import { ProductMappingService } from './../../../../common/services/productMapping.service';
import { CustomCommasInCurrenciesPipe }
 from './../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FCCFormGroup, FCCMVFormControl } from './../../../../base/model/fcc-control.model';
import { MultiBankService } from './../../../../common/services/multi-bank.service';
import { DropDownAPIService } from './../../../../common/services/dropdownAPI.service';
import { FccTaskService } from './../../../../common/services/fcc-task.service';
import { DashboardService } from './../../../../common/services/dashboard.service';
import { FccGlobalConstant } from './../../../../common/core/fcc-global-constants';
import { CashCommonDataService } from './../../services/cash-common-data.service';
import { SessionValidateService } from './../../../../common/services/session-validate-service';
import { HolidayCalendarService } from './../../../../common/services/holiday-calendar.service';
import { UntypedFormControl, Validators } from '@angular/forms';
import { CorporateCommonService } from './../../../../corporate/common/services/common.service';
import { AttachmentDetailsService } from './../attachment-details.service';
import {
  ConfirmationDialogComponent,
} from './../../../trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FileMap } from './../../../trade/lc/initiation/services/mfile';
import { FileHandlingService } from './../../../../common/services/file-handling.service';
import { HideShowDeleteWidgetsService } from './../../../../common/services/hide-show-delete-widgets.service';
import { LcTemplateService } from './../../../../common/services/lc-template.service';
import { FileUploadDialogComponent } from './../file-upload-dialog/file-upload-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';
import { AttachmentComponent } from './../attachment/attachment.component';
import { IDataEmittterModel, IUpdateFccBase } from './../../../../shared/FCCform/form-controls/form-control-resolver/form-control-resolver.model';
import { Subscription } from 'rxjs';
import { EnumMapping } from './../../../../base/model/enum-mapping';

@Component({
  selector: 'app-attachment-details-component',
  templateUrl: './attachment-details-component.component.html',
  styleUrls: ['./attachment-details-component.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AttachmentDetailsComponent }]
})
export class AttachmentDetailsComponent extends AttachmentComponent implements IUpdateFccBase {
  @Input() form!: FCCFormGroup;
  module: string;
  numberOfFilesRegex = 0;
  sizeOfFileRegex;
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
  subProductCode : string;
  attachmentFields = ['attachmentDetails','fileMaxLimits','fileExtnText','fileUploadDragDrop','browseButton'];
  option : string;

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
    protected renderer: Renderer2, public attachmentDetailsService: AttachmentDetailsService,
    public uploadFile: FilelistService, protected fileHandlingService: FileHandlingService,
     protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
    protected lcTemplateService: LcTemplateService) {
    super(eventEmitterService, stateService, commonService, translateService,
       confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileListt, dialogRef, 
      currencyConverterPipe, attachmentDetailsService);
    this.module = this.translateService.instant(FccConstants.ATTACHMENT_DETAILS);
  }
  controlDataEmitter: EventEmitter<IDataEmittterModel>;
  control: FCCMVFormControl;

  ngOnInit() {
    super.ngOnInit();
    // this.initializeFormGroup();
    this.form.get(FccConstants.ATTACHEMENT_HIDDEN)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    if (this.operation !== FccGlobalConstant.LIST_INQUIRY && this.operation !== FccGlobalConstant.PREVIEW) {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response) {
          this.numberOfFilesRegex = response.FileUploadMaxLimit;
          if(this.commonService.corporateDetails && this.commonService.corporateDetails.attachmentMaxUploadSize){
            this.fileUploadMaxSize = this.commonService.corporateDetails.attachmentMaxUploadSize;
            this.sizeOfFileRegex = this.commonService.corporateDetails.attachmentMaxUploadSize;
          } else {
            this.sizeOfFileRegex = response.FileUploadMaxSize;
            this.fileUploadMaxSize = response.FileUploadMaxSize;
          }
          this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
          this.form.get(FccConstants.FILE_MAX_LIMITS)[this.params][this.label] = 
          `${this.translateService.instant('FileUploadLimitMsg', 
            { noOfFiles : this.numberOfFilesRegex , fileSize : this.fileUploadMaxSize } ) }`;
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
          if(this.option !== FccGlobalConstant.TEMPLATE){
            this.showUploadedFiles();
          } else if(this.option === FccGlobalConstant.TEMPLATE && this.form.get(FccConstants.FILE_UPLOAD)){
            this.form.get(FccConstants.FILE_UPLOAD)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = false;
            this.form.get(FccConstants.FILE_UPLOAD)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          }
        }
      });
    }
    const numberOfFiles = this.uploadFile.numberOfFiles;
    if (this.form.get(FccConstants.ATTACHMENTS).value[FccGlobalConstant.DOC_ID]) {
      this.renderBrowseButton(this.form
        .get(FccConstants.ATTACHMENTS).value[FccGlobalConstant.DOC_ID].length);
    }
    if (numberOfFiles <= this.numberOfFilesRegex) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasError: false });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { message: '' });
      this.form.updateValueAndValidity();
    }
    this.addEventsForDragDropArea();
    this.checkAttachments();
    this.unsubscribeAttachmentSubscriptions();
    this.attachmentDetailsService.attachmentSubscriptions.set(FccGlobalConstant.BROWSE_BUTTON_SUB,
      this.attachmentDetailsService.onBrowseButtonClick.subscribe( response => {
        this.onClickBrowseButton();
      })
    );
    this.attachmentDetailsService.attachmentSubscriptions.set(FccGlobalConstant.ON_AUTO_UPLOAD_SUB,
        this.attachmentDetailsService.onAutoUploadHandler.subscribe( response => {
          if(response){
            this.onAutoUploadHandler(response.event, response.uploader);
          }
        })
      );
    this.attachmentDetailsService.attachmentSubscriptions.set(FccGlobalConstant.ON_DOWNLOAD_SUB,
      this.attachmentDetailsService.onDownloadIconClick.subscribe( response => {
        this.onClickDownloadIcon(response.event, response.key, response.index);
      })
    );
    this.attachmentDetailsService.attachmentSubscriptions.set(FccGlobalConstant.ON_DELETE_SUB,
      this.attachmentDetailsService.onTrashIconClick.subscribe( response => {
        this.onClickTrashIcon(response.event, response.key, response.index);
      })
    );
      if(this.stateService.getStateType() === EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE
          && this.commonService.getRemoveChildAttachmentsFlag()){
            this.removeAttachmentComponent();
      }
  }

  getColumns() {
    this.tableColumns = [
      {
        field: 'typePath',
        header: `${this.translateService.instant('fileType')}`,
        width: '10%',
        align : 'left',
        minCellWidth : 50
      },
      {
        field: 'title',
        header: `${this.translateService.instant('title')}`,
        width: '30%',
        align : 'left',
        minCellWidth : 150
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
        align : 'left',
        minCellWidth : 50
      }];
    return this.tableColumns;
  }


  // initializeFormGroup() {
  //   const sectionName = FccConstants.ATTACHMENT_DETAILS;
  //   this.form = this.stateService.getSectionData(sectionName);
  // }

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
    const yPosition = window.scrollY;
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
    if(this.commonService.getOpenDialog() === 0){
      this.commonService.setOpenDialog(1);
      const dialogRef = this.dialogService.open(FileUploadDialogComponent, {
        header: `${this.translateService.instant('fileDetails')}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir }
      });
      dialogRef.onClose.subscribe(() => {
        this.commonService.setOpenDialog(0);
        this.showUploadedFiles();
      });
      dialogRef.onDestroy.subscribe(() => {
        this.commonService.setOpenDialog(0);
        window.scrollTo(0,yPosition);
      });
    }
  }

  showUploadedFiles() {
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(((mode === FccGlobalConstant.DRAFT_OPTION || mode === FccGlobalConstant.VIEW) ||
        this.stateService.getStateType() === EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE)
        && this.uploadFile.fileMap?.length === 0 
        && this.uploadFile.getRetrievedFileMap() !== undefined && this.uploadFile.getRetrievedFileMap().length > 0){
      this.uploadFile.fileMap = this.uploadFile.getRetrievedFileMap();
      this.uploadFile.setFileIdList(this.uploadFile.getRetrievedFileIdMap());
    }
    this.noOfFiles = this.uploadFile.numberOfFiles;
    this.renderBrowseButton(this.noOfFiles);
    if (this.noOfFiles > 0 && this.noOfFiles < this.numberOfFilesRegex) {
      if(mode !== FccGlobalConstant.VIEW){
        this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
        FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON], true);
      }
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { columns: this.getColumns() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { data: this.fileList() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasData: true });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { rendered: true });
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
    } else if (this.noOfFiles == this.numberOfFilesRegex) {
      if(mode !== FccGlobalConstant.VIEW){
        this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
        FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON], true);
      }
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { columns: this.getColumns() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { data: this.fileList() });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasData: true });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { rendered: true });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { btndisable: true });
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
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
      // this.form.get(FccConstants.BROWSE_BUTTON)[this.params][FccGlobalConstant.RENDERED] = true;
    } else {
      this.form.get(FccConstants.BROWSE_BUTTON)[this.params][this.btndisable] = true;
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
    let dialogRef;
    if(this.commonService.getOpenDialog() === 0){
      this.commonService.setOpenDialog(1);
        dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('deleteFile')}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: FccGlobalConstant.DELETE_ATTACHMENT_CONFIRMATION_MSG }
      });
    
      dialogRef.onClose.subscribe((result: any) => {
        this.commonService.setOpenDialog(0);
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
          this.messageSet.clear();
        }
      });
    }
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
        message: `${this.translateService.instant('fileMaxSizeError')}` +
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
    else if (this.messageSet.has(FccGlobalConstant.LENGTH_7)) {
      let errorMessage = `${this.translateService.instant(FccGlobalConstant.FILE_NAME_INVALID_CHAR_ERROR)} `;
      errorMessage += this.fileUploadRegex + `${this.translateService.instant('.')}`;
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), {
        message: errorMessage,
      });
    }
    if (this.messageSet.size !== 0) {
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { hasError: true });
      this.patchFieldParameters(this.form.get(FccConstants.FILE_UPLOAD), { rendered: true });
      this.form.updateValueAndValidity();
    }
  }

  checkAttachments() {
      this.form.get(FccConstants.ATTACHEMENT_HIDDEN).setValue(this.noOfFiles);
      this.form.updateValueAndValidity();
  }

  
  async onAutoUploadHandler(event, uploader: FileUpload) {
    this.messageSet.clear();
    this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: false });
    if (this.uploadFile.numberOfFiles >= this.numberOfFilesRegex) {
      uploader.clear();
      this.messageSet.add(0);
      this.showMessage();
      return;
    }
    const filesLength = event.files.length;
    const filesArray = event.files;
    uploader.clear();
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    let refId;
    let eventId;
    if(this.stateService.getStateType() === EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE){
      if (this.commonService.isnonEMptyString(this.commonService.childQueryParameters.get('childrefId')) ){
        refId = this.commonService.childQueryParameters.get('childrefId');
        eventId = this.commonService.childQueryParameters.get('childtnxId');
      } else if(this.commonService.isnonEMptyString(this.commonService.childReferenceId)){
        refId = this.commonService.childReferenceId;
        eventId = this.commonService.childEventId;
      } 
    } else {
      refId = this.commonService.referenceId;
      eventId = this.commonService.eventId;
    }
    if (!(this.commonService.isNonEmptyValue(refId) && refId === '')
    && mode === FccGlobalConstant.DRAFT_OPTION && this.stateService.getStateType() !== EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE) {
      refId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
    }
    if (!(this.commonService.isNonEmptyValue(eventId) && eventId === '')
    && mode === FccGlobalConstant.DRAFT_OPTION && this.stateService.getStateType() !== EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE) {
      eventId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
    }
    if (refId === undefined || refId === null || refId === ''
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
            refId, eventId,null,null,this.subProductCode)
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
          this.messageSet.add(FccGlobalConstant.LENGTH_7);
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

  removeAttachmentComponent(){
    this.showAttachmentFields(false);
    this.uploadFile.resetList();
    this.uploadFile.resetRetrievedFileMap();
    this.showUploadedFiles();
  }

  showAttachmentFields(showAttachmentSection){
    this.attachmentFields.forEach(ele => {
      this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = showAttachmentSection;
    });
    this.form.updateValueAndValidity();
  }

  unsubscribeAttachmentSubscriptions(){
    this.attachmentDetailsService.attachmentSubscriptions.forEach((ele, key) => {
      if(ele !== null){
        ele.unsubscribe();
      }
      this.attachmentDetailsService.attachmentSubscriptions.delete(key);
    });
  }

  ngOnDestroy() {
    this.checkAttachments();
    this.unsubscribeAttachmentSubscriptions();
  }

}
