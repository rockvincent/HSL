import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from './../../../common/services/common.service';
import { CsfBeneficiaryUploadDialogComponent } from '../../system-features/csf-beneficiary-maintenance/csf-beneficiary-upload-dialog/csf-beneficiary-upload-dialog.component';
import { FilelistService } from '../../trade/lc/initiation/services/filelist.service';
import { DialogService } from 'primeng/dynamicdialog';
import { FccGlobalConstant } from './../../../common/core/fcc-global-constants';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SystemFeaturesAttachmentService {

  messageSet: Set<number> = new Set<number>();
  numberOfFile: number;
  numberOfFilesRegex: any;
  PRODUCT_CODE: any;
  sizeOfFileRegex: any;
  fileUploadMaxSize: any;
  fileUploadRegex: string;
  allFileExtensions: any;
  validFileExtensions = [];
  hideBrowseButton = new BehaviorSubject(false);
  saveState = new BehaviorSubject(false);
  errorMsgFileExtensions = [];

  constructor(protected translateService: TranslateService, protected commonService: CommonService,
    protected dialogService: DialogService, public uploadFile: FilelistService) { }

    browseButtonAction(form) {
      this.messageSet.clear();
      this.numberOfFile = this.uploadFile.numberOfFiles;
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasError: false });
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(CsfBeneficiaryUploadDialogComponent, {
        header: `${this.translateService.instant('fileDetails')}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir }
      });
      dialogRef.onClose.subscribe(() => {
        this.showUploadedFiles(form);
      });
    }

    showUploadedFiles(form) {
      const noOfFiles = this.uploadFile.numberOfFiles;
      this.renderBrowseButton(form, noOfFiles);
      if (noOfFiles !== 0) {
        this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { columns: this.getColumns() });
        this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { data: this.getFileList() });
        this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasData: true });
        form.updateValueAndValidity();
        form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE).updateValueAndValidity();
        this.setAttachmentIds(this.getFileList(), form);
      } else {
        this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasData: false });
        this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { data: this.getFileList() });
        form.updateValueAndValidity();
        form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE).updateValueAndValidity();
        this.setAttachmentIds(this.getFileList(), form);
      }
  }

  patchFieldParameters(control: any, params: object) {
    if (control == null || control === undefined) {
      return;
    }
    control.params = Object.assign(control.params, params);
    Object.keys(params).forEach(element => {
      if ('updateOptions' in control && element === 'options') {
        control.updateOptions();
      }
    });
  }

  renderBrowseButton(form, numberOfFiles) {
    if (numberOfFiles < this.numberOfFilesRegex) {
      form.get('browseButton')['params']['btndisable'] = false;
    }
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

  getFileList() {
    return this.uploadFile.getList();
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
    this.uploadFile.setAttachmentValidations(fileList, form, this.PRODUCT_CODE);
    form.updateValueAndValidity();
  }

  showMessage(form) {
    if (this.messageSet.has(0)) {
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), 
      { message: `${this.translateService.instant('MaxFileReached')}` });
    } else if (this.messageSet.has(1)) {
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), {
        message: `${this.translateService.instant('fileAttachmentFailed')}` +
          this.sizeOfFileRegex + ` MB.`
      });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_2)) {
      const errorMsg = `${this.translateService.instant('fileValidExtnError')} `
        + this.validFileExtensions + `${this.translateService.instant('.')}`;
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { message: errorMsg });
      form.updateValueAndValidity();
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_3)) {
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), 
      { message: `${this.translateService.instant('entityNotSelected')}` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_4)) {
      let errorMessage = `${this.translateService.instant('fileNameInvalidCharError')} `;
      errorMessage += this.fileUploadRegex + `${this.translateService.instant('.')}`;
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), {
        message: errorMessage,
      });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_5)) {
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE),
       { message: `${this.translateService.instant('maliciousContentError')}` });
    }
    if (this.messageSet.size !== 0) {
      this.patchFieldParameters(form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasError: true });
    }
  }

  checkValidFileSize(inputFileSize: number): boolean {
    const maxFileSize = FccGlobalConstant.FILEUPLOAD_MB_BYTE * this.sizeOfFileRegex;
    if (inputFileSize === 0) {
        return false;
    } else if (inputFileSize > maxFileSize) {
        return false;
    }
    return true;
  }

  getFileExt(fileName: string) {
    if (this.commonService.isnonEMptyString(fileName)) {
      return fileName.split('.').pop();
    }
    return FccGlobalConstant.EMPTY_STRING;
  }

  checkFileExt(file: any) {
    return this.checkValidFileExt(this.getFileExt(file?.name));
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
    if (file?.name?.length > 35) {
      return false;
    }
    return true;
  }

  checkValidFileNameRegex(event, form) {
    return this.checkAllowedCharInFileName(event, form, this.fileUploadRegex);
  }

  checkAllowedCharInFileName(event, form, validFileNameRegex): boolean {
    const fileName = event.files[0].name;
    if (fileName.match(validFileNameRegex)) {
      return true;
    }
    return false;
  }
}
