import { Component, OnInit } from '@angular/core';
import { HOST_COMPONENT } from '../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { CsfBeneficiaryProductComponent } from '../csf-beneficiary-product/csf-beneficiary-product.component';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { ProductStateService } from '../../../../corporate/trade/lc/common/services/product-state.service';
import { TranslateService } from '@ngx-translate/core';
import { MultiBankService } from '../../../../common/services/multi-bank.service';
import { CommonService } from '../../../../common/services/common.service';
import { AdminCommonService } from '../../../../corporate/cash/services/admin-common.service';
import { DropDownAPIService } from '../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from '../../../../common/services/event-emitter-service';
import { ConfirmationService, FileUpload } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog'; 
import { CustomCommasInCurrenciesPipe } from '../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { SearchLayoutService } from '../../../../common/services/search-layout.service';
import { FtCashProductService } from '../../../../corporate/cash/ft/cash-fund-transfer/services/ft-cash-product.service';
import { UtilityService } from '../../../../corporate/trade/lc/initiation/services/utility.service';
import { ResolverService } from '../../../../common/services/resolver.service';
import { FilelistService } from '../../../../corporate/trade/lc/initiation/services/filelist.service';
import { CurrencyConverterPipe } from '../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { ActivatedRoute } from '@angular/router';
import { ListDefService } from '../../../../common/services/listdef.service';
import { FccConstants } from '../../../../common/core/fcc-constants';
import { ConfirmationDialogComponent } from '../../../../corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { SystemFeaturesAttachmentService } from '../../../../corporate/cash/services/system-features-attachment.service';
import { FileMap } from '../../../../corporate/trade/lc/initiation/services/mfile';
import { HttpErrorResponse } from '@angular/common/http';
import { Validators } from '@angular/forms';
import { BeneConstants } from '../../beneficiary-maintenance/beneficiary-general-detail/beneficiary-general-details.constants';

@Component({
  selector: 'app-csf-beneficiary-upload-general-details',
  templateUrl: './csf-beneficiary-upload-general-details.component.html',
  styleUrls: ['./csf-beneficiary-upload-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: CsfBeneficiaryUploadGeneralDetailsComponent }]
})
export class CsfBeneficiaryUploadGeneralDetailsComponent extends CsfBeneficiaryProductComponent implements OnInit {
  form: FCCFormGroup;
  module = `${this.translateService.instant('CSFBeneficiaryUploadGeneralDetail')}`;
  mode: any;
  productType: any;
  isFileExtValid: boolean;
  isFileSizeValid: boolean;
  isFileNameCharValid: boolean;
  attachmentId: any;
  isUploadCanceled: boolean = false;
  isFileUploaded: boolean = false;
  constructor(public stateService: ProductStateService,
    protected translateService: TranslateService,
    protected attachmentService: SystemFeaturesAttachmentService,
    protected multiBankService: MultiBankService, protected commonService: CommonService,
    protected dropdownAPIService: DropDownAPIService, protected adminService: AdminCommonService,
    protected eventEmitterService: EventEmitterService,
    protected productStateService: ProductStateService,
    protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService,
    protected cashFtService: FtCashProductService,
    protected dialogService: DialogService,
    protected utilityService: UtilityService,
    protected resolverService: ResolverService,
    public uploadFile: FilelistService,
    protected dialogRef: DynamicDialogRef,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected route: ActivatedRoute,
    protected listService: ListDefService
  ) {
    super(eventEmitterService,
      productStateService,
      commonService,
      translateService,
      confirmationService,
      customCommasInCurrenciesPipe,
      searchLayoutService,
      utilityService,
      resolverService,
      uploadFile,
      dialogRef,
      currencyConverterPipe,
      adminService);
  }

  ngOnInit() {
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.productType = this.commonService.getQueryParametersFromKey('otherId');
    this.initialiseFormGroup();
    if (this.operation !== FccGlobalConstant.LIST_INQUIRY && this.operation !== FccGlobalConstant.PREVIEW) {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response) {
          this.attachmentService.numberOfFilesRegex = 1;
          this.attachmentService.sizeOfFileRegex = response.FileUploadMaxSize;
          this.attachmentService.fileUploadMaxSize = response.FileUploadMaxSize;
          this.attachmentService.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
          this.form.get(FccConstants.FILE_MAX_LIMITS)[this.params][this.label] = 
          `${this.translateService.instant('BulkFileUploadLimitMsg')}`;
          this.attachmentService.allFileExtensions = response.BulkUploadFileExtensionsAllowed?.split(',');
          this.attachmentService.validFileExtensions = [];
          this.attachmentService.allFileExtensions.forEach(element => {
            //eslint-disable-next-line no-useless-escape
            const extension = element.replace(/[\[\]"]/g, '').toUpperCase();
            if (this.attachmentService.validFileExtensions.indexOf(extension) === -1 && extension.trim() !== 'XLS') {
              this.attachmentService.validFileExtensions.push(extension.toUpperCase());
              this.attachmentService.errorMsgFileExtensions.push(extension.toUpperCase());
            }
          });
          this.patchFieldParameters(this.form.get(FccConstants.FILE_EXTN_TEXT), {
            label: `${this.translateService.instant('fileUploadExtn')}` +
              `${this.attachmentService.validFileExtensions}` + `.`
          });
          if(this.mode !== FccGlobalConstant.DRAFT_OPTION) {
           this.attachmentService.showUploadedFiles(this.form);
          }
        }
      });
    }
    this.attachmentService.hideBrowseButton.subscribe((flag) => {
      if (flag) {
        this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
          FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON,'beneUploadAttachment'], !flag);
        this.showHidePreviousAttachmentFields(false);
        // to remove previous attachment
        this.form.controls.attachments.value.docId.splice(0);
        this.form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE).reset();
      }
    });
    this.attachmentService.saveState.subscribe((flag) => {
      if(flag) {
        this.stateService.setStateSection('CSFBeneficiaryUploadGeneralDetail', this.form);
      }
    });
  }
  initialiseFormGroup() {
    const sectionName = 'CSFBeneficiaryUploadGeneralDetail';
    this.form = this.stateService.getSectionData(sectionName);
    if ([FccGlobalConstant.N047_PICO, FccGlobalConstant.N047_PIDD].includes(this.productType)) {
      this.productType = BeneConstants.PROD_DD;
    }
    this.form.get('productType').setValue(this.productType);

    if (this.mode === FccGlobalConstant.INITIATE) {
      this.updateFormModelInInitiateMode();
    }

    if(this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.updateFormModelInDraftMode();
    }
    this.adminService.otherId = this.productType;
    this.adminService.category = this.commonService.getQueryParametersFromKey('category');
  }

  updateFormModelInInitiateMode() {
    this.form.get('productType')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('makerName')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('buDesc')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('fileUploadDate')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('previousAttachementNote')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('noOfBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('newBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('failedBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('modifiedBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('beneUploadAttachment')[this.params][FccGlobalConstant.RENDERED] = true;
    this.form.get('tnxStatus')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.updateValueAndValidity();
  }

  updateFormModelInDraftMode() {
    if (this.form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE)[this.params]['data'].length !==0 ) {
      this.form.controls.attachments.value.docId = [];
      this.form.controls.attachments.value.docId.push(
        this.form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE)[this.params]['data'][0].attachmentId);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasError: false });
    }
    this.form.get('productType')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('makerName')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('buDesc')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('fileUploadDate')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('noOfBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('newBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('failedBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('modifiedBeneficiaries')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('tnxStatus')[this.params][FccGlobalConstant.RENDERED] = false;

    this.form.get('beneUploadAttachment')[this.params][FccGlobalConstant.RENDERED] = true;
    this.showHidePreviousAttachmentFields(true);
    this.form.updateValueAndValidity();
  }

  showHidePreviousAttachmentFields(val: boolean) {
    this.form.get('beneUploadPreviousAttachment')[this.params][FccGlobalConstant.RENDERED] = val;
    this.form.get('uploadedFileName')[this.params][FccGlobalConstant.RENDERED] = val;
    this.form.get('beneUploadAttachment')[this.params][FccGlobalConstant.RENDERED] = val;
    this.form.get('previousAttachementNote')[this.params][FccGlobalConstant.RENDERED] = val;
  }

  onClickBrowseButton() {
    if (this.mode === FccGlobalConstant.DRAFT_OPTION && this.form.controls.attachments.value.docId.length !== 0 ) {
      this.editConfirmation();
    } else {
      this.attachmentService.browseButtonAction(this.form);
      this.attachmentService.saveState.next(true);
    }
    
  }

  editConfirmation(event?, uploader?: FileUpload) {
  
    const headerField = `${this.translateService.instant('WARNINGTEXT')}`;
    const message = this.translateService.instant('editConfirmationMsgForBeneficiaryUpload');
  
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      header: headerField,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir },
      data: { locaKey: message,
        showNoButton: false,
        showYesButton: false,
        showCancelButtonTertiary: true,
        showContinueButtonPrimary: true
       }
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'cancel') {
        this.isUploadCanceled = true;
        uploader?.clear();
        return;
      }
    });
    dialogRef.onDestroy.subscribe((result: any) => {
      if(this.commonService.getOpenDialog() === 0 && !this.isUploadCanceled && this.commonService.isconfirmationPopupClosed ){
        this.commonService.setOpenDialog(1);
        if(this.isFileUploaded){
          this.dragDrop(event, uploader);
        } else {
          this.attachmentService.browseButtonAction(this.form);
          this.attachmentService.saveState.next(true);
        }
      }
      uploader?.clear();
      this.isFileUploaded = false;
      this.isUploadCanceled = false;
      this.commonService.isconfirmationPopupClosed = false;
    });
  }
  

  fileList() {
    return this.uploadFile.getList();
  }

  onClickDownloadIcon(event, key, index) {
    const file = this.fileList()?.[index];
    const id = file?.attachmentId || this?.form?.controls?.attachments?.value?.docId[index];
    const fileName = file?.fileName || this.form.get('uploadedFileName')?.value;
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
        this.setRenderOnlyFields(this.form, [FccGlobalConstant.FILE_MAX_LIMITS, FccGlobalConstant.FILE_EXTN_TEXT,
        FccGlobalConstant.FILE_DRAG_DROP, FccGlobalConstant.BROWSE_BUTTON,'beneUploadAttachment'], true);
        this.commonService.checkSubmitButton.next(false);
      }
    });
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
    this.attachmentService.showUploadedFiles(this.form);
  }

  async onAutoUploadHandler(event, uploader: FileUpload) {
   
   if (this.mode === FccGlobalConstant.DRAFT_OPTION && this.form.controls.attachments.value.docId.length !== 0) {
      this.isFileUploaded = true;
      const tempUploader = uploader;
      uploader.clear();
      this.editConfirmation(event, tempUploader);
    } else {
      this.dragDrop(event, uploader);
    }
  }

  async dragDrop(event, uploader: FileUpload) {
    this.attachmentService.messageSet.clear();
    this.patchFieldParameters(this.form.get(FccGlobalConstant.BU_FILE_UPLOAD_TABLE), { hasError: false });
    if (event?.files?.length > this.attachmentService.numberOfFilesRegex) {
      uploader.clear();
      this.attachmentService.messageSet.add(0);
      this.attachmentService.showMessage(this.form);
      return;
    }
    const filesLength = event.files.length;
    const filesArray = event.files;
    uploader.clear();
    
    for (let i = 0; i < filesLength; i++) {
      if (this.uploadFile.numberOfFiles < this.attachmentService.numberOfFilesRegex) {
        this.isFileSizeValid = this.attachmentService.checkValidFileSize(filesArray[i].size);
        this.isFileExtValid = this.attachmentService.checkFileExt(filesArray[i]);
        this.isFileNameValid = this.attachmentService.checkValidFileName(filesArray[i]);
        this.isFileNameCharValid = this.attachmentService.checkValidFileNameRegex(event, this.form);
        this.fileModel = new FileMap(filesArray[i], filesArray[i].name, filesArray[i].name, 
          this.getFileExt(filesArray[i].name),this.getFileExtPath(filesArray[i].name),
          this.getFileSize(filesArray[i].size), null, null, null, null, null);
        if (this.isFileSizeValid && this.isFileExtValid && this.attachmentService.checkValidFileNameRegex(event, this.form)) {
          if(this.fileModel.title !== null && this.fileModel.title !== " ") {
                this.fileModel.title = this.fileModel.title.substring(0,35);
          }
          this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
          { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
          await this.commonService.uploadAttachmentsForSystemFeature(this.fileModel.file, this.fileModel.title).toPromise().then(
            response => {
              this.isUploadEnable = true;
              this.attachmentId = response.docId;
              this.setDocId(response);
              this.process();
              this.attachmentService.hideBrowseButton.next(true);
              this.commonService.checkSubmitButton.next(true);
              this.attachmentService.showUploadedFiles(this.form);
              this.attachmentService.saveState.next(true);
            },
            (error: HttpErrorResponse) => {
              this.isUploadEnable = true;
              this.commonService.checkSubmitButton.next(false);
              if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
                if (error.error && error.error.detail) {
                  if (error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
                    this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
                    this.attachmentService.messageSet.add(FccGlobalConstant.LENGTH_5);
                    this.attachmentService.showMessage(this.form);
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
            });
        } else if (!this.isFileSizeValid) {
          this.attachmentService.messageSet.add(1);
        } else if (!this.isFileExtValid) {
          this.attachmentService.messageSet.add(FccGlobalConstant.LENGTH_2);
        } else if (!this.isFileNameValid) {
          this.attachmentService.messageSet.add(FccGlobalConstant.LENGTH_4);
        } else if (!this.isFileNameCharValid) {
          this.attachmentService.messageSet.add(FccGlobalConstant.LENGTH_4);
        }
        this.attachmentService.showMessage(this.form);
        break;
      } else {
          this.attachmentService.messageSet.add(0);
          this.attachmentService.showMessage(this.form);
          break;
      }
    }
  }

  /**Request Object Creation Part */
  /**API MAPPING MODEL */
  buildApiModelReqObject(){
    const apiModelReqObject = {
      "productCode" : FccGlobalConstant.PRODUCT_BU,
      "subProductCode" : "",
      "tnxType" : "",
      "mode" : "",
      "subTnxTypeCode" : "",
      "option" : FccGlobalConstant.BENEFICIARY_FILE_UPLOAD_MC,
      "category" : FccGlobalConstant.CUSTOMER_CSF
    };
    return apiModelReqObject;
  }

  buildRequestObject(mappingModel , actionType,option,mode,refId,referenceId,eventId,tnxId,tnxType,moduleName){
    const requestObj = this.adminService.buildRequestObject(mappingModel,actionType,
      FccGlobalConstant.BENEFICIARY_FILE_UPLOAD_MC,mode,refId,referenceId,eventId,tnxId,
      tnxType,moduleName,FccGlobalConstant.PRODUCT_BU);
    return requestObj;
  }

  ngOnDestroy() {
    // Reset the BehaviorSubject to its initial value
    this.attachmentService.hideBrowseButton.next(false);
    this.commonService.checkSubmitButton.next(false);
  }
}
