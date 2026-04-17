/* eslint-disable @typescript-eslint/no-unused-vars */
import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FileUpload } from 'primeng/fileupload';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';

import { DropdownOptions } from '../../../../../../app/base/model/DropdownOptions';
import { DialogWindowControl } from '../../../../../../app/base/model/form-controls.model';
import { CodeData } from '../../../../../../app/common/model/codeData';
import { FileHandlingService } from '../../../../../../app/common/services/file-handling.service';
import { HideShowDeleteWidgetsService } from '../../../../../../app/common/services/hide-show-delete-widgets.service';
import { LcTemplateService } from '../../../../../../app/common/services/lc-template.service';
import { SessionValidateService } from '../../../../../../app/common/services/session-validate-service';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { LcConstant } from '../../../lc/common/model/constant';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { SaveDraftService } from '../../../lc/common/services/save-draft.service';
import {
  ConfirmationDialogComponent,
} from '../../../lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { DocumentDetailsMap } from '../../../lc/initiation/services/documentmdetails';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { FileMap } from '../../../lc/initiation/services/mfile';
import { PrevNextService } from '../../../lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { EcProductService } from '../../services/ec-product.service';
import { EcDocumentDialogComponent } from '../ec-document-dialog/ec-document-dialog.component';
import { FCCFormGroup } from './../../../../../base/model/fcc-control.model';
import { CommonService } from './../../../../../common/services/common.service';
import { EventEmitterService } from './../../../../../common/services/event-emitter-service';
import { LeftSectionService } from './../../../../common/services/leftSection.service';
import { EcProductComponent } from './../ec-product/ec-product.component';
import { HttpErrorResponse } from '@angular/common/http';
import { TransactionDetailService } from './../../../../../common/services/transactionDetail.service';
import { AmendCommonService } from './../../../../../corporate/common/services/amend-common.service';
import { Subscription } from 'rxjs';
import { FccTradeFieldConstants } from '../../../../trade/common/fcc-trade-field-constants';

@Component({
  selector: 'app-ec-document-details',
  templateUrl: './ec-document-details.component.html',
  styleUrls: ['./ec-document-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: EcDocumentDetailsComponent }]
})
export class EcDocumentDetailsComponent extends EcProductComponent implements OnInit, OnDestroy , AfterViewInit {
  confirmMsg: string;
  resultOfConfirmation: string;
  maxNoOfFiles: number;
  maxSizeOfFile: number;
  imagePath: string;
  hideUploadButton: boolean;
  headerMessage: string;
  module: string;
  numberOfFilesRegex = 0;
  sizeOfFileRegex: any;
  ele: any;
  form: FCCFormGroup;
  public data: FileMap[] = [];
  noOfFiles: number;
  blob: Blob;
  validFileExtensions: any = [];
  lcConstant = new LcConstant();
  totalSections = 11;
  headerEnableOrDisable: any;
  params = 'params';
  btndisable = 'btndisable';
  label = 'label';
  isValidFile = false;
  isFileSizeValid = false;
  isFileExtValid = false;
  fileModel: FileMap;
  allFileExtensions: any;
  processingFiles: any = [];
  messageSet: Set<number> = new Set<number>();
  contextPath: any;
  modeValue: any;
  productCodeValue = FccGlobalConstant.PRODUCT_EC;
  index: any;
  tableColumns = [];
  tnxTypeCode: any;
  numberOfFile: any;
  public documentCodesObj: DropdownOptions[] = [];
  columnsHeader = [];
  columnsHeaderData = [];
  formModelArray = [];
  responseArray = [];
  documentFieldsList = [];
  documentColumnList = [];
  documentFieldsStatus = [];
  isGridFieldValid: boolean;
  codeData = new CodeData();
  documentDetails: any;
  mode: any;
  operation: any;
  name = 'name';
  type = 'type';
  required = 'required';
  maxlength = 'maxlength';
  disabled = 'disabled';
  docId = [];
  dataParam = 'data';
  attachmentId = 'attachmentId';
  documentModel: DocumentDetailsMap;
  documentFormValid = true;
  validationErrorFlag = false;
  dir = localStorage.getItem('langDir');
  btnFlag = false;
  option: string;
  showDatePickerInAddDocuments = true;
  showDatePicker = 'showDatePicker';
  originalCopyRequired: any;
  photoCopyRequired: any;
  documentAllowedSize: any;
  collectionDocumentMandatory: any;
  isFileNameValid = false;
  isFileNameLengthValid = false;
  attachmentFileTitleRegex: any;
  fileUploadRegex: any;
  isFileNameCharValid: boolean;
  editEle: any;
  errorHeader = `${this.translateService.instant('errorTitle')}`;
  documentTable;
  editRecordIndex;
  subscriptions: Subscription[] = [];
  editIndex: any;
  deleteIndex: any;
  attachmentDeleted: boolean;
  isValidNoOfOriginals: boolean;
  isValidNoOfPhotocopies: boolean;
  validatedoctype: boolean;
  btnDisabled:string = 'btndisable';
  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
              public dialogService: DialogService, public uploadFile: FilelistService, public deleteFile: CommonService,
              public downloadFile: CommonService, protected prevNextService: PrevNextService, protected utilityService: UtilityService,
              protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService, protected searchLayoutService: SearchLayoutService,
              public autoUploadFile: CommonService, protected fileListSvc: FilelistService,
              protected lcTemplateService: LcTemplateService, protected formModelService: FormModelService,
              protected formControlService: FormControlService, protected fccGlobalConstantService: FccGlobalConstantService,
              protected emitterService: EventEmitterService, protected stateService: ProductStateService,
              protected fileHandlingService: FileHandlingService, protected saveDraftService: SaveDraftService,
              protected dialogRef: DynamicDialogRef, protected resolverService: ResolverService,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected currencyConverterPipe: CurrencyConverterPipe, protected datepipe: DatePipe,
              protected ecProductService: EcProductService, protected route: ActivatedRoute,
              protected transactionDetailService: TransactionDetailService,protected amendCommonService: AmendCommonService,
            ) {
    super(emitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, uploadFile, dialogRef, currencyConverterPipe, ecProductService);
    this.module = this.translateService.instant('ecDocumentDetails');
  }

  ngOnInit() {
    super.ngOnInit();
    this.route.queryParamMap.subscribe((params: Params) => {
      this.option = params.get(`${FccGlobalConstant.OPTION}`);
    });
    this.initializeFormGroup();
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.hideShowDeleteWidgetsService.customiseSubject.subscribe(data => {
      this.headerEnableOrDisable = data;
    });
    window.scroll(0, 0);
    const operation = this.commonService.getQueryParametersFromKey('operation');
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.numberOfFilesRegex = response.FileUploadMaxLimit;
        this.sizeOfFileRegex = response.FileUploadMaxSize;
        this.fileUploadMaxSize = response.FileUploadMaxSize;
        this.showDatePickerInAddDocuments = response.showDatePickerInAddDocuments;
        this.attachmentFileTitleRegex = response.attachmentFileTitleRegex;
        this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);

        this.form.get('fileMaxLimits')[this.params][this.label] = `${this.translateService.instant('Maximum_')}` + this.numberOfFilesRegex
                                                            + `${this.translateService.instant('_files_and_')}` + this.sizeOfFileRegex
                                                            + `${this.translateService.instant('_MB_each')}`;
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[this.params][this.showDatePicker]
        = response.showDatePickerInAddDocuments;
        this.allFileExtensions = response.validFileExtensions.split(',');
        this.validFileExtensions = [];
        this.allFileExtensions.forEach(element => {
          if (this.validFileExtensions.indexOf(element.replace(/[\\[\]"]/g, '').toUpperCase()) === -1) {
            this.validFileExtensions.push(element.replace(/[\\[\]"]/g, '').toUpperCase());
          }
        });
        this.patchFieldParameters(this.form.get('fileExtnText'), { label: `${this.translateService.instant('fileUploadExtn')}` +
            `${this.validFileExtensions}` + `.` });
      }
      this.documentAllowedSize = response.documentAllowedSize;
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.originalCopyRequired = response.originalCopyRequired;
        this.photoCopyRequired = response.photoCopyRequired;
        this.collectionDocumentMandatory = response.collectionDocumentMandatory;
      }

    });
    this.checkDocumentsMandatoryfields();
    this.onDocsDate();
    this.documentMandatory();
    this.numberAllowedSize();
    setTimeout(() => {
      if(this.mode !== FccGlobalConstant.VIEW) {
        this.showUploadedFiles();
      }
    }, FccGlobalConstant.LENGTH_4000);
    this.addEventsForDragDropArea();
    const createFromOptions = this.stateService.getSectionData(FccGlobalConstant.EC_GENERAL_DETAILS)
    .get(FccGlobalConstant.CREATE_FROM_OPERATIONS);
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.setDocumentDetailsTable();
    }
    if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND &&
      operation === FccGlobalConstant.LIST_INQUIRY && this.mode === FccGlobalConstant.VIEW_MODE) {
      this.setDocumentTableFromTransactionDetails();
    }
    if (this.mode === FccGlobalConstant.DRAFT_OPTION && this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      this.amendCommonService.compareTransactionAndMasterForAmend(productCode);
      this.form.get('docInstBank')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
    }
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.form.get('attachNotAllowed')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('docInstBank')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      }
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.hasActions] = true;
      if((this.collectionDocumentMandatory === true &&
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0)
        || (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.mode === 'DRAFT')
        || this.collectionDocumentMandatory === false)
        {

        this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).clearValidators();
        this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).setErrors(null);

        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).clearValidators();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).setErrors(null);

        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).clearValidators();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).setErrors(null);
    }
    if(this.collectionDocumentMandatory === true
      && this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0
      && this.validatedoctype){
      this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).setErrors( { "required":true } );
    }
    this.dropdownType();
    if (this.option == FccGlobalConstant.TEMPLATE) {
      this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)?.clearValidators();
    }
    }

  amendFormFields() {
    this.amendCommonService.setValueFromMasterToPrevious('ecDocumentDetails');
  }
  setDocumentDetailsTable() {
    if (sessionStorage.getItem('ecDocumentDetails') && sessionStorage.getItem('ecDocumentDetails') !== '' &&
      sessionStorage.getItem('ecDocumentDetails') !== null && sessionStorage.getItem('ecDocumentDetails') !== undefined) {
      this.fileListSvc.resetDocumentList();
      this.mappingData(JSON.parse(sessionStorage.getItem('ecDocumentDetails')));
      sessionStorage.removeItem('ecDocumentDetails');
      this.form.updateValueAndValidity();
    }
  }
  setDocumentTableFromTransactionDetails() {
    const tnxId = this.commonService.getQueryParametersFromKey('tnxid');
    this.transactionDetailService.fetchTransactionDetails(tnxId, FccGlobalConstant.PRODUCT_EC, false).subscribe(responseData => {
      const responseObj = responseData.body;
      if (typeof responseObj['documents'] !== 'undefined') {
        const documentObjectKeys = Object.keys(responseObj.documents);
        let document = [];
        if (typeof responseObj.documents.document['length'] !== 'undefined') {
          document = responseObj.documents.document;
        }
        else {
          for (let i = 0; i < documentObjectKeys.length; i++) {
            document.push(responseObj.documents[documentObjectKeys[i]]);
          }
        }
        this.documentTable = JSON.stringify(document);
        this.fileListSvc.resetDocumentList();
        this.mappingData(JSON.parse(this.documentTable));
        sessionStorage.removeItem('ecDocumentDetails');
        this.form.updateValueAndValidity();
      }
    });
  }
  mappingData(documentsJSON) {
    documentsJSON.forEach(element => {
      const selectedJson: {
        fileName: any; attachmentId: any, documentType: any, numOfOriginals: any,
        numOfPhotocopies: any, documentDate: any, documentName: any, total: any, documentNumber: any
      } = {
        fileName: element.mapped_attachment_name,
        attachmentId: element.mapped_attachment_id,
        documentType: element.code,
        numOfOriginals: element.first_mail,
        numOfPhotocopies: element.second_mail,
        documentDate: (element.doc_date != undefined && element.doc_date != undefined 
          ? this.commonService.decodeHtml(element.doc_date) : undefined),
        documentName: element.name,
        total: element.total,
        documentNumber: element.doc_no
      };
      this.documentModel = new DocumentDetailsMap(selectedJson[FccGlobalConstant.FILE_NAME],
        selectedJson[FccGlobalConstant.ATTACHMENT_ID], selectedJson[FccGlobalConstant.DOCUMENT_TYPE],
        selectedJson[FccGlobalConstant.NUM_OF_ORIGINALS], selectedJson[FccGlobalConstant.NUM_OF_PHOTOCOPIES],
        selectedJson[FccGlobalConstant.DOCUMENT_DATE], selectedJson[FccGlobalConstant.DOCUMENT_NAME],
        selectedJson[FccGlobalConstant.TOTAL_NO_OF_DOCUMENTS], selectedJson[FccGlobalConstant.DOCUMENT_NUMBER],
        false, 0);
      this.fileListSvc.pushDocumentDetailsMap(this.documentModel);
    });
  }
  ngAfterViewInit(): void {
    this.ecProductService.stepperSelected = true;
    this.validatedoctype=true;
    this.validateOriginalsNum();
    this.validatePhotocopiesNum();
  }
    initializeFormGroup() {
      const sectionName = 'ecDocumentDetails';
      this.form = this.stateService.getSectionData(sectionName);
      if(this.form.get('documents').value === null || this.form.get('documents').value === undefined){
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = [];
      }
      this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
      this.operation = this.commonService.getQueryParametersFromKey('operation');
      this.documentColumnList = FccTradeFieldConstants.DOCUMENT_TABLE_COLUMNS;
      this.documentFieldsList = FccTradeFieldConstants.DOCUMENT_TABLE_FIELDS;
      this.documentFieldsStatus = FccTradeFieldConstants.DOCUMENT_FIELD_STATUS;
      this.attachmentDeleted = true;
      if (this.operation !== FccGlobalConstant.LIST_INQUIRY && this.operation !== FccGlobalConstant.PREVIEW) {
        this.patchFieldParameters(this.form.get('fileUploadTable'), { data: this.fileList() });
        let tnxid = this.commonService.eventId ? this.commonService.eventId : this.commonService.getQueryParametersFromKey('tnxid');
        tnxid = this.commonService.isNonEmptyValue(tnxid) ? tnxid :
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.TRANSACTION_ID);
        this.fileHandlingService.getFileAttachment(tnxid, this.form);
      }
      const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
      if (mode === FccGlobalConstant.DRAFT_OPTION && this.fileList() && this.fileList().length > 0) {
        this.setAttachmentIds(this.fileList(), this.form);
      }
      const createFromOptions = this.stateService.getSectionData(FccGlobalConstant.EC_GENERAL_DETAILS)
      .get(FccGlobalConstant.CREATE_FROM_OPERATIONS);
      if (((this.mode !== FccGlobalConstant.INITIATE )
      || (this.mode === FccGlobalConstant.INITIATE
        && createFromOptions && createFromOptions.value)) && this.mode !== undefined
        && !this.commonService.formDocumentGrid && this.fileListSvc.numberOfDocuments === 0) {
          this.setDocuments();
        }
    }

    setRenderOnlyFields(form, ids: string[], flag) {
      ids.forEach((id) => this.setRenderOnly(form, id, flag));
    }
    setRenderOnly(form, id, flag) {
      this.patchFieldParameters(form.controls[id], { rendered: flag });
      if (!flag) {
        this.setRequiredOnly(form, id, false);
      }
    }
    resetRenderOnly(form, id) {
      this.resetValue(form, id, null);
      form.get(id).markAsUntouched();
      form.get(id).markAsPristine();
    }
    resetRenderOnlyFields(form, ids: string[]) {
      ids.forEach((id) => this.resetRenderOnly(form, id));
    }
    retainRenderedOnlyField(form, ids: string[], rowdata) {
      for (const [key, value] of Object.entries(rowdata)) {
        if (ids.includes(key)) {
        this.patchFieldValueAndParameters(form.controls[key], value, {});
        }
      }
    }
    setRequiredOnly(form, id, flag) {
      this.patchFieldParameters(form.controls[id], { required: flag });
    }
    setDocuments() {
      if (this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.DOCUMENTS).value)) {
        this.documentDetails = this.form.get(FccGlobalConstant.DOCUMENTS).value;
        this.commonService.formDocumentGrid = true;
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = [];
        if (this.documentDetails) {
          const documentsJSON = JSON.parse(this.documentDetails);
          if (documentsJSON.document.length > 0) {
            documentsJSON.document.forEach(element => {
              const selectedJson: { fileName: any; attachmentId: any, documentType: any, numOfOriginals: any,
              numOfPhotocopies: any, documentDate: any, documentName: any, total: any, documentNumber: any } = {
                fileName: element.mapped_attachment_name,
                attachmentId: element.mapped_attachment_id,
                documentType: element.code !== undefined ? element.code : element.doc_code,
                numOfOriginals: element.first_mail,
                numOfPhotocopies: element.second_mail,
                documentDate: element.doc_date,
                documentName: element.name,
                total: element.total,
                documentNumber: element.doc_no
              };
              this.documentModel = new DocumentDetailsMap(selectedJson[FccGlobalConstant.FILE_NAME],
                selectedJson[FccGlobalConstant.ATTACHMENT_ID], selectedJson[FccGlobalConstant.DOCUMENT_TYPE],
                selectedJson[FccGlobalConstant.NUM_OF_ORIGINALS], selectedJson[FccGlobalConstant.NUM_OF_PHOTOCOPIES],
                selectedJson[FccGlobalConstant.DOCUMENT_DATE], selectedJson[FccGlobalConstant.DOCUMENT_NAME],
                selectedJson[FccGlobalConstant.TOTAL_NO_OF_DOCUMENTS], selectedJson[FccGlobalConstant.DOCUMENT_NUMBER],
                false, 0);
              this.fileListSvc.pushDocumentDetailsMap(this.documentModel);
            });
            this.updateGridEditAmend();
            this.form.updateValueAndValidity();
          } else if (Object.keys(documentsJSON[FccGlobalConstant.DOCUMENT]).length > 0 && documentsJSON.constructor === Object) {
            const selectedJson: { fileName: any; attachmentId: any, documentType: any, numOfOriginals: any,
            numOfPhotocopies: any, documentDate: any, documentName: any, total: any, documentNumber: any } = {
            fileName: documentsJSON.document[FccGlobalConstant.MAPPED_ATTACHMENT_NAME],
            attachmentId: documentsJSON.document[FccGlobalConstant.MAPPED_ATTACHMENT_ID],
            documentType: documentsJSON.document[FccGlobalConstant.CODE],
            numOfOriginals: documentsJSON.document[FccGlobalConstant.FIRST_MAIL],
            numOfPhotocopies: documentsJSON.document[FccGlobalConstant.SECOND_MAIL],
            documentDate: documentsJSON.document[FccGlobalConstant.DOC_DATE],
            documentName: documentsJSON.document[FccGlobalConstant.NAME],
            total: documentsJSON.document[FccGlobalConstant.TOTAL_NO_OF_DOCUMENTS],
            documentNumber: documentsJSON.document[FccGlobalConstant.DOC_NO]
          };
            this.documentModel = new DocumentDetailsMap(selectedJson[FccGlobalConstant.FILE_NAME],
              selectedJson[FccGlobalConstant.ATTACHMENT_ID], selectedJson[FccGlobalConstant.DOCUMENT_TYPE],
              selectedJson[FccGlobalConstant.NUM_OF_ORIGINALS], selectedJson[FccGlobalConstant.NUM_OF_PHOTOCOPIES],
              selectedJson[FccGlobalConstant.DOCUMENT_DATE], selectedJson[FccGlobalConstant.DOCUMENT_NAME],
              selectedJson[FccGlobalConstant.TOTAL_NO_OF_DOCUMENTS], selectedJson[FccGlobalConstant.DOCUMENT_NUMBER],
              false, 0);
            this.fileListSvc.pushDocumentDetailsMap(this.documentModel);
            this.updateGridEditAmend();
            this.form.updateValueAndValidity();
          }
        }

      }
    }
    dropdownType(){
      this.codeData.codeId = FccGlobalConstant.CODEDATA_DOCUMENT_CODES_C064;
        this.codeData.productCode = this.productCodeValue;
        this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
        this.codeData.language = localStorage.getItem(FccGlobalConstant.LANGUAGE) !== null ?
        localStorage.getItem(FccGlobalConstant.LANGUAGE) : '';
        const eventDataArray = [];
        this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
          response.body.items.forEach(responseValue => {
              const eventData: { label: string; value: any } = {
                label: responseValue.longDesc,
                value: {
                  label: responseValue.longDesc,
                  shortName: responseValue.longDesc,
                  codeValue: responseValue.value
                }
              };
              eventDataArray.push(eventData);
            });
            if(this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)) {
              this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = eventDataArray;
              this.form.get(FccTradeFieldConstants.DOCS_TYPE_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = eventDataArray;
            }
          });

        }
        updateGridEditAmend(){
        this.dropdownType();
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.LIST_DATA
        ] = true;
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.COLUMNS
        ] = this.documentColumnList;

        for( let i = 0; i < this.fileListSvc.documentDetailsMap.length; i++ ){
        let linkTo: any ;
        let docsTypeName : any;
        let linkToAttachment : any;
        const gridObj = { linkTo , docsTypeName, linkToAttachment };
        for (const item in this.fileListSvc.documentDetailsMap[i]) {
          if (this.documentFieldsList.includes(item)) {
            gridObj[item] = this.fileListSvc.documentDetailsMap[i][item];
          }
        }
        gridObj[FccTradeFieldConstants.DOCUMENT_COL_DATE] = gridObj[FccTradeFieldConstants.DOCS_DATE];
        let docTypeFieldName;
        if (gridObj[FccTradeFieldConstants.DOCUMENT_TYPES] && gridObj[FccTradeFieldConstants.DOCUMENT_TYPES] != undefined) {
          docTypeFieldName = FccTradeFieldConstants.DOCUMENT_TYPES;
        } else if (gridObj[FccTradeFieldConstants.DOCUMENT_TYPE] && gridObj[FccTradeFieldConstants.DOCUMENT_TYPE] != undefined) {
          docTypeFieldName = FccTradeFieldConstants.DOCUMENT_TYPE;
        }
        const optionType = this.form.get(FccTradeFieldConstants.DOCS_TYPE_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
        if(optionType.length > 0){
          for( let i = 0; i < optionType.length; i++ ){
            if (optionType[i]['value']['codeValue'] === gridObj[docTypeFieldName]){
              if (gridObj[docTypeFieldName] !== '99'){
                gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = optionType[i].value.shortName;
              }
              else{
                gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = gridObj[FccTradeFieldConstants.DOCS_NAME];
              }
              gridObj[FccTradeFieldConstants.DOCUMENT_TYPES] = optionType[i].value;
            }
      }} else {
        if(gridObj[docTypeFieldName] != undefined && gridObj[docTypeFieldName]!= '99') {
          const type = gridObj[docTypeFieldName];
        const key = this.translateService.instant(FccGlobalConstant.CODEDATA_DOCUMENT_CODES_C064.concat('_').
        concat(type).concat('_EC_*'));

        gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] =key;
          gridObj[docTypeFieldName] = {
                label: key,
                shortName: key,
                codeValue: type
              };
        } else if(gridObj[docTypeFieldName] != undefined && gridObj[docTypeFieldName] == '99'){
          const key = this.translateService.instant(FccGlobalConstant.CODEDATA_DOCUMENT_CODES_C064.concat('_')
          .concat(FccGlobalConstant.DOCUMENT_DEFAULT_CODE_VALUE).concat('_EC_*'));
        const type = gridObj[docTypeFieldName];
          gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] =gridObj[FccTradeFieldConstants.DOCS_NAME];
          gridObj[docTypeFieldName] = {
                label: key,
                shortName: key,
                codeValue: type
              };

        }

      }
      if(gridObj['fileName'] != undefined) {
        gridObj[FccTradeFieldConstants.LINK_TO_ATTACHMENT] = gridObj['fileName'];
        gridObj[FccTradeFieldConstants.LINK_TO_ATTACH] = {
        label: gridObj['fileName'],
        value: gridObj['attachmentId']
        };
      }
      this.addAdditionalAttributesInTableObject(gridObj);
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
      FccGlobalConstant.DATA].push(gridObj);
      this.form.updateValueAndValidity();
      }
      }

    addAdditionalAttributesInTableObject(gridObj) {
      gridObj['updateFlag'] = true;
    }

    dataArrayUpdate() {
      const finalArr = [];
      const documentArr = this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
      for (let i = 0; i < documentArr.length; i++) {
        const obj = {};
        obj[FccGlobalConstant.MAPPED_ATTACHMENT_ID] = (documentArr[i].attachmentId !== null) ? documentArr[i].attachmentId : '';
        if (documentArr[i].linkToAttachment){
          obj[FccGlobalConstant.MAPPED_ATTACHMENT_NAME] = (documentArr[i].linkToAttachment !== null) ? documentArr[i].linkToAttachment : '';
        } else if (documentArr[i].fileName){
          obj[FccGlobalConstant.MAPPED_ATTACHMENT_NAME] = (documentArr[i].fileName !== null) ? documentArr[i].fileName : '';
        } else {
          obj[FccGlobalConstant.MAPPED_ATTACHMENT_NAME] = '';
        }
        obj[FccGlobalConstant.FIRST_MAIL] = (documentArr[i].numberOfOriginals !== null) ? documentArr[i].numberOfOriginals : '';
        obj[FccGlobalConstant.SECOND_MAIL] = (documentArr[i].numberOfPhotocopies !== null) ? documentArr[i].numberOfPhotocopies : '';
        let numOfOriginals = parseInt(documentArr[i].numberOfOriginals, 10);
        let numOfPhotocopies = parseInt(documentArr[i].numberOfPhotocopies, 10);
        if (isNaN(numOfOriginals) || isNaN(numOfPhotocopies)) {
          if (isNaN(numOfOriginals)) {
            numOfOriginals = 0;
          }
          if (isNaN(numOfPhotocopies)) {
            numOfPhotocopies = 0;
          }
        }
        const total = numOfOriginals + numOfPhotocopies;
        const totalvalue = ( total === 0 ? '' : total);
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)['params']['data'][i][FccTradeFieldConstants.TOTAL_PHOTOCOPIES]
        = totalvalue;
        obj['total'] = totalvalue.toString();
        const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
        if(this.option !== FccGlobalConstant.TEMPLATE ||
          (this.option == FccGlobalConstant.TEMPLATE && productCode == FccGlobalConstant.PRODUCT_EC)){
          obj[FccGlobalConstant.DOC_NO] = documentArr[i].docsNumber !== null ? documentArr[i].docsNumber : '';
        }
        if(documentArr[i].documentColDate !== null && documentArr[i].documentColDate !== undefined
          && (this.option !== FccGlobalConstant.TEMPLATE ||
            (this.option == FccGlobalConstant.TEMPLATE && productCode == FccGlobalConstant.PRODUCT_EC))){
          obj[FccGlobalConstant.DOC_DATE] = documentArr[i].documentColDate;
        }
        obj[FccGlobalConstant.DOC_CODE] = (typeof documentArr[i].documentTypes?.codeValue !== 'undefined') ?
        documentArr[i]?.documentTypes.codeValue : '';
        obj[FccGlobalConstant.NAME] = (documentArr[i].docsName !== null) ? documentArr[i].docsName : '';
        obj[FccGlobalConstant.DOCUMENT_ID] = (typeof documentArr[i].docsName !== 'undefined') ? documentArr[i].docId : '';
        finalArr.push(obj);
      }
      let obj2 = {};
      obj2[FccGlobalConstant.DOCUMENT] = finalArr;
      obj2 = JSON.stringify(obj2);
      this.form.get(FccGlobalConstant.DOCUMENTS).setValue(obj2);
      if(this.attachmentDeleted === true){
        this.setRenderOnlyFields(
        this.form,
        this.documentFieldsList,
        false
        );
      }
      this.form.updateValueAndValidity();
    }

    onClickPencilIcon(event, key, index, rowData) {
      this.checkDocumentsMandatoryfields();
      this.editRecordIndex = index;
      this.editIndex = index;
      this.form.get(FccTradeFieldConstants.LINK_TO_ATTACH)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = this.getLinkOptions();
      sessionStorage.setItem('editRecordIndex', this.editRecordIndex);
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED] = true;
        this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = false;
          this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.RENDERED] = true;
          this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.RENDERED] = false;
            this.isDocDateMandatory();
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        true
      );
      if( rowData.documentTypes != undefined && rowData.documentTypes.codeValue === '99'){
        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = true;
        }
        else{
          this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.RENDERED] = false;
        }
      const optionType = this.form.get(FccTradeFieldConstants.DOCS_TYPE_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
          if(optionType.length > 0){
            for( let i = 0; i < optionType.length; i++ ){
              if ((rowData.documentTypes && optionType[i]['value']['codeValue'] === rowData.documentTypes.codeValue )||
                (rowData.documentType && optionType[i]['value']['codeValue'] === rowData.documentType.codeValue)
              ){
                rowData[FccTradeFieldConstants.DOCUMENT_TYPES] = optionType[i].value;
              }
        }
        }
        let docDateVal = rowData[FccTradeFieldConstants.DOCUMENT_COL_DATE];
        if(docDateVal !== null && docDateVal !== undefined){
        docDateVal = docDateVal.replace(/[.-]/g, '/');
        rowData[FccTradeFieldConstants.DOCS_DATE] = this.utilityService.transformddMMyyyytoDate(docDateVal);
        }
        if(this.commonService.isEmptyValue(rowData[FccTradeFieldConstants.DOCS_NUMBER])){
          this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].required = false;
        }
        else{
          this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].required = true;
        }
    if(rowData['linkToAttachment'] != undefined && rowData['attachmentId'] != undefined){
      rowData[FccTradeFieldConstants.LINK_TO_ATTACH] = {
        label: rowData['linkToAttachment'],
        value: rowData['attachmentId']
      };
    }
      this.retainRenderedOnlyField(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        rowData
      );
      this.disableDocumentSaveBtn();
      this.enableDocumentSaveBtn();
    }

    onClickUpdateDocumentButton() {
      this.checkDocumentsMandatoryfields();
      this.highlightMandatoryFields();
      this.editRecordIndex = parseInt(sessionStorage.getItem('editRecordIndex'));
      const retainedRecord = this.form
        .get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].filter(
          (item, i) => i !== this.editRecordIndex
        );
      const gridObj = {};
      for (const item in this.form.value) {
        if (this.documentFieldsList.includes(item)) {
          gridObj[item] = this.form.value[item];
        }
      }
      const date = this.datepipe.transform(gridObj[FccTradeFieldConstants.DOCS_DATE], 'dd/MM/yyyy');
       gridObj[FccTradeFieldConstants.DOCUMENT_COL_DATE] = date;
      if(gridObj[FccTradeFieldConstants.LINK_TO_ATTACH] !== null && gridObj[FccTradeFieldConstants.LINK_TO_ATTACH] !== undefined){
      gridObj['attachmentId'] = gridObj[FccTradeFieldConstants.LINK_TO_ATTACH].value;
          gridObj['linkToAttachment'] = gridObj[FccTradeFieldConstants.LINK_TO_ATTACH].label;
      }
      if(gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].codeValue === '99'){
        gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = gridObj[FccTradeFieldConstants.DOCS_NAME];

      }
      else if(!(gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].codeValue === '99')){
        gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].shortName;
      }
      this.addAdditionalAttributesInTableObject(gridObj);
      this.documentFieldStatus();
      if(this.isGridFieldValid){
        retainedRecord.splice(this.editRecordIndex, 0, gridObj);
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.DATA
        ] = [...retainedRecord];
        this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED
        ] = false;
        this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = true;
        this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = false;
        this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED
        ] = false;
        this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED
        ] = false;
        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.setRenderOnlyFields(
          this.form,
          this.documentFieldsList,
          false
        );
        this.dataArrayUpdate();
        sessionStorage.removeItem('editRecordIndex');
      }
    }
    highlightMandatoryFields() {
      this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).markAsTouched();
      if (this.originalCopyRequired) {
        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsDirty();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsTouched();
      }
      if (this.photoCopyRequired) {
        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsDirty();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsTouched();
      }
    }
    checkDocumentsMandatoryfields() {
      if(this.originalCopyRequired){
        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        // this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsDirty();
        // this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsTouched();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).updateValueAndValidity();
      }
      if(this.photoCopyRequired){
        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        // this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsDirty();
        // this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsTouched();
        this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).updateValueAndValidity();
      }
      if(this.collectionDocumentMandatory === true &&
      !(this.tnxTypeCode === FccGlobalConstant.N002_AMEND) && this.option !== FccGlobalConstant.TEMPLATE){
          this.form.get('docInstBank')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      }
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      }
      if(this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)
        && this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).value?.codeValue === FccGlobalConstant.DOCUMENT_TYPE_OTHER
        && this.option != FccGlobalConstant.TEMPLATE){
        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS].required = true;
      }
      else{
        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS].required = false;
      }
    }

    numberAllowedSize(){
      this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES)[FccGlobalConstant.PARAMS][FccGlobalConstant.MAXLENGTH]
      = this.documentAllowedSize;
      this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS)[FccGlobalConstant.PARAMS][FccGlobalConstant.MAXLENGTH]
      = this.documentAllowedSize;
    }

    validateOriginalsNum() {
      const Originals = this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).value;
      this.isValidNoOfOriginals = true;
      if (Originals !== '' && this.commonService.isNonEmptyValue(Originals))
      {
        const isOriginalFieldValid =
        (Originals).match(FccGlobalConstant.NUMBER_REGEX);
        const numberOfOriginals = parseFloat(Originals);
        if (!isOriginalFieldValid || (numberOfOriginals < FccGlobalConstant.ZERO))
        {
          this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).setErrors( { invalid: true } );
          this.documentFormValid = false;
          this.isValidNoOfOriginals = false;
        }
      }
    }

    validatePhotocopiesNum() {
      const Originals = this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).value;
      this.isValidNoOfPhotocopies = true;
      if (Originals !== '' && this.commonService.isNonEmptyValue(Originals))
      {
        const isOriginalFieldValid =
        (Originals).match(FccGlobalConstant.NUMBER_REGEX);
        const numberOfOriginals = parseFloat(Originals);
        if (!isOriginalFieldValid || (numberOfOriginals < FccGlobalConstant.ZERO))
        {
          this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).setErrors( { invalid: true } );
          this.documentFormValid = false;
          this.isValidNoOfPhotocopies = false;
        }
      }
    }

    onChangeNumberOfOriginals(){
      this.validateOriginalsNum();
    }

    onKeyupNumberOfOriginals(){
      this.onChangeNumberOfOriginals();
      this.onBlurNumberOfOriginals();
    }

    onChangeNumberOfPhotocopies(){
      this.validatePhotocopiesNum();
    }

    onKeyupNumberOfPhotocopies(){
      this.onChangeNumberOfPhotocopies();
      this.onBlurNumberOfPhotocopies();
    }

    getSpinnerStyle() {
      const langDir = localStorage.getItem('langDir');
      if (langDir === 'rtl') {
        return 'spinnerRightStyle';
      } else {
        return 'spinnerLeftStyle';
      }
    }

    documentList() {
      return this.uploadFile.getDocumentList();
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

  startProcessing() {
    this.form.addControl('dialogWindow',
      new DialogWindowControl('dialogWindow', '', this.translateService, {
        label: `${this.translateService.instant('uploading')}`,
        displayPosition: true,
        rendered: true,
        columns: [
          {
            field: 'fileName',
            header: 'FILE NAME'
          }],
        data: this.getProcessingFiles(),
        showSpinner: true,
        positionLeft: 0,
        positionTop: 0,
        styleClass: 'dialogStyle',
        SpinnerStyle: this.getSpinnerStyle(),
        dialogStyleClass: 'dialogStyleClass'
      }),
    );
    this.form.updateValueAndValidity();
  }
  endProcessing() {
    this.form.removeControl('dialogWindow');
    this.showUploadedFiles();
  }

  getProcessingFiles() {
    return this.processingFiles;
  }

  addFilesToDialog(filesArray) {
    this.processingFiles = [];
    filesArray.forEach(element => {
      const file = { fileName: element.name };
      this.processingFiles.push(file);
    });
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
    this.addFilesToDialog(filesArray);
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
        this.isFileNameLengthValid = this.checkValidFileNameLength(filesArray[i]);
        this.isFileNameValid = this.checkValidFileName(filesArray[i], this.attachmentFileTitleRegex);
        this.isFileNameCharValid = this.checkValidFileNameRegex(event);
        this.fileModel = new FileMap(filesArray[i], filesArray[i].name, this.commonService.getFileTitle(filesArray[i].name),
          this.getFileExt(filesArray[i].name), this.getFileExtPath(filesArray[i].name), this.getFileSize(filesArray[i].size),
          null, null, null, null, null);
        if (this.isFileSizeValid && this.isFileExtValid && this.isFileNameValid) {
          if(!this.isFileNameLengthValid && this.fileModel.title !== null && this.fileModel.title !== " " ) {
            this.fileModel.title = this.fileModel.title.substring(0,35);
          }
          this.fileModel.file = new File([this.fileModel.file], encodeURIComponent(this.fileModel.fileName),
          { type: this.fileModel.file.type, lastModified: this.fileModel.file.lastModified });
          await this.autoUploadFile.uploadAttachments(this.fileModel.file,this.fileModel.title, lcNumber, eventId).toPromise().then(
            response => {
              this.fileModel.attachmentId = response.docId;
              this.fileListSvc.pushFile(this.fileModel);
            },
            (error: HttpErrorResponse) => {
              if (error.status === FccGlobalConstant.HTTP_RESPONSE_BAD_REQUEST) {
                if (error.error && error.error.detail) {
                  if (error.error.detail.indexOf(FccGlobalConstant.MALICIOUS) > -1){
                    return this.commonService.fileUploadHandlerService.antiVirusCheck(true, this.form);
                  } else {
                    const arr = error.error.detail.split(':');
                    let message = '';
                    if (arr.length > 1) {
                      message = arr[1].trim();
                    } else {
                      message = arr[0];
                    }
                    if (!this.isFileNameValid) {
                      this.messageSet.add(FccGlobalConstant.LENGTH_5);
                    }
                    this.erroreMsgMaxFile = message;
                    this.form.get('fileUploadTable')[this.params][this.label] = this.erroreMsgMaxFile;
                    this.form.get('fileUploadTable')[this.params][FccGlobalConstant.RENDERED] = true;
                    this.form.updateValueAndValidity();
                  }
                }
              }
            }
          );
          } else if (!this.isFileSizeValid) {
            if (event.files[0].size === 0){
              this.messageSet.add(FccGlobalConstant.LENGTH_6);
            } else {
              this.messageSet.add(1);
            }
          } else if (!this.isFileExtValid) {
            this.messageSet.add(FccGlobalConstant.LENGTH_2);
          } else if (!this.isFileNameLengthValid) {
            this.messageSet.add(FccGlobalConstant.LENGTH_4);
          } else if (!this.isFileNameValid) {
            this.messageSet.add(FccGlobalConstant.LENGTH_5);
          }
      } else {
        this.messageSet.add(0);
        break;
      }
    }
    this.endProcessing();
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

  checkValidFileNameLength(file: any) {
    if (file.name.length > 35) {
      return false;
    }
    return true;
  }

  checkValidFileName(file: any, regex: any) {
    if (!file.name.match(regex)) {
      return false;
    }
    return true;
  }

  onClickBrowseButton() {
    this.messageSet.clear();
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    let lcNumber = this.commonService.referenceId;
    let eventId = this.commonService.eventId;
    let entityDetails = null;
    if (this.option === FccGlobalConstant.TEMPLATE) {
      entityDetails = this.stateService.getControl('drawerDraweeDetails', 'draweeEntity');
    }
    // checking if option === 'TEMPLATE' && entity has been selected
    if (!(entityDetails && Object.values(entityDetails).length && this.option === FccGlobalConstant.TEMPLATE))
    {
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
  }
    this.numberOfFile = this.uploadFile.numberOfFiles;
    if (this.numberOfFile >= this.numberOfFilesRegex) {
      this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: true });
      this.patchFieldParameters(this.form.get('fileUploadTable'), { message: `${this.translateService.instant('MaxFileReached')}` });
      this.form.updateValueAndValidity();
      return;
    } else {
    this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: false });
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(EcDocumentDialogComponent, {
      header: `${this.translateService.instant('fileDetails')}`,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir }
    });
    dialogRef.onClose.subscribe(() => {
      this.hideShowDeleteWidgetsService.customiseSubject.next(false);
      this.showUploadedFiles();
    });
  }
  }
  getLinkOptions() {
    const options = [];
    if (this.uploadFile.fileMap.length > 0) {
      let link : any;
      link = {
        label : null,
        value: {
          label: null,
          value: null
        }
      };
      options.push(link);
      this.uploadFile.fileMap.forEach(file => {
          link = {
          label : file.fileName,
          value: {
            label: file.fileName,
            value: file.attachmentId
          }
        };
        options.push(link);
      });
    }


    return options;
  }

  onDocsDate(){
    if(this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].minDate === null
    && this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction !== undefined
      && this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction !== null
      && this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction !== '' ) {
        this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].minDate =
        this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction;
    }
    this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction =
    this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].minDate;
    this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].maxDate =
    this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].dateRestriction;
    this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].minDate = null;
  }

  fieldsLoad(){
    this.codeData.codeId = FccGlobalConstant.CODEDATA_DOCUMENT_CODES_C064;
    this.codeData.productCode = this.productCodeValue;
    this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    this.codeData.language = localStorage.getItem(FccGlobalConstant.LANGUAGE) !== null ?
    localStorage.getItem(FccGlobalConstant.LANGUAGE) : '';
    const eventDataArray = [];
    this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
      response.body.items.forEach(responseValue => {
          const eventData: { label: string; value: any } = {
            label: responseValue.longDesc,
            value: {
              label: responseValue.longDesc,
              shortName: responseValue.longDesc,
              codeValue: responseValue.value
            }
          };
          eventDataArray.push(eventData);
        });
      });

    this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = eventDataArray;
    this.form.get(FccTradeFieldConstants.DOCS_TYPE_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = eventDataArray;
    this.patchFieldParameters(this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES), { options: eventDataArray });
    if( this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).value?.codeValue === '99'){

        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS].required = true;

    }
    else{
      this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS].required = false;
    }
  }

  documentFieldStatus(){
    this.isGridFieldValid = true;
    for (let i=0; i< this.documentFieldsStatus.length; i++) {
      if (this.form.get(this.documentFieldsStatus[i]).status === 'INVALID') {
        this.isGridFieldValid = false;
      } else if(this.documentFieldsStatus[i] === FccTradeFieldConstants.NUMBER_OF_ORIGINALS) {
          this.validateOriginalsNum();
          if(!this.isValidNoOfOriginals) {
            this.isGridFieldValid = false;
          }
      } else if(this.documentFieldsStatus[i] === FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES) {
        this.validatePhotocopiesNum();
        if(!this.isValidNoOfPhotocopies) {
          this.isGridFieldValid = false;
        }
      }
    }
    if (this.form.get('documentTypes') && this.form.get('documentTypes').value.codeValue == '99'
    && this.form.get('docsName').status === 'INVALID') {
        this.isGridFieldValid = false;
    }
  }

  onClickSaveDocumentButton() {
    this.checkDocumentsMandatoryfields();
    this.highlightMandatoryFields();
    this.documentFieldStatus();
    if(this.isGridFieldValid){
      // Should rendered if valid data
    this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.LIST_DATA] = true;
    this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.COLUMNS]
    = this.documentColumnList;
    const gridObj = {};
    for (const item in this.form.value) {
      if (this.documentFieldsList.includes(item)) {
        gridObj[item] = this.form.value[item];
      }
    }
    const date = this.datepipe.transform(gridObj[FccTradeFieldConstants.DOCS_DATE], 'dd/MM/yyyy');
    gridObj[FccTradeFieldConstants.DOCUMENT_COL_DATE] = date;
    this.addAdditionalAttributesInTableObject(gridObj);

    if(this.commonService.isNonEmptyValue(gridObj[FccTradeFieldConstants.DOCUMENT_TYPES])
      && gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].codeValue === '99'){
    gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = gridObj[FccTradeFieldConstants.DOCS_NAME];
    }
    else if(this.commonService.isNonEmptyValue(gridObj[FccTradeFieldConstants.DOCUMENT_TYPES])
        && !(gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].codeValue === '99')){
      gridObj[FccTradeFieldConstants.DOCS_TYPE_NAME] = gridObj[FccTradeFieldConstants.DOCUMENT_TYPES].shortName;
    }
    if(gridObj[FccTradeFieldConstants.LINK_TO_ATTACH] !== null && gridObj[FccTradeFieldConstants.LINK_TO_ATTACH] !== undefined){
      gridObj['attachmentId'] = gridObj[FccTradeFieldConstants.LINK_TO_ATTACH].value;
      gridObj['linkToAttachment'] = gridObj[FccTradeFieldConstants.LINK_TO_ATTACH].label;
    }
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.DATA].push(gridObj);
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.DATA] = [...this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
              FccGlobalConstant.DATA]];
          this.dataArrayUpdate();
        this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED
      ] = false;
      this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED
      ] = false;
      this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][
      FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED] = false;
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        false
      );
    }

    this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsTouched();
    this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsTouched();
    this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).markAsTouched();
    this.form.get(FccTradeFieldConstants.DOCS_DATE).markAsTouched();
    this.disableDocumentSaveBtn();
    this.form.updateValueAndValidity();
}

 onBlurNumberOfOriginals() {
    if(this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).status === FccGlobalConstant.FORM_INVALID) {
      this.disableDocumentSaveBtn();
    }else {
      this.enableDocumentSaveBtn();
    }
 }

 onBlurNumberOfPhotocopies() {
  if(this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).status === FccGlobalConstant.FORM_INVALID) {
    this.disableDocumentSaveBtn();
  }else {
    this.enableDocumentSaveBtn();
  }
 }

 onClickDocsDate() {
  if(this.form.get(FccTradeFieldConstants.DOCS_DATE).status === FccGlobalConstant.FORM_INVALID) {
    this.disableDocumentSaveBtn();
  }else {
    this.enableDocumentSaveBtn();
  }
 }

 disableDocumentSaveBtn() {
  if(this.form.status === FccGlobalConstant.FORM_INVALID && this.option !== FccGlobalConstant.TEMPLATE) {
    // this.markAddDocumentControlsTouched();
    this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][this.btnDisabled] = true;
    this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][this.btnDisabled] = true;
    this.form.updateValueAndValidity();
  }
 }

 enableDocumentSaveBtn() {
  if(this.form.status !== FccGlobalConstant.FORM_INVALID && this.option !== FccGlobalConstant.TEMPLATE) {
    this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][this.btnDisabled] = false;
    this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][this.btnDisabled] = false;
    this.form.updateValueAndValidity();
  }
 }

//  markAddDocumentControlsTouched() {
//     this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).markAsTouched();
//     this.form.get(FccTradeFieldConstants.DOCS_DATE).markAsTouched();
//     this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).markAsTouched();
//     this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).markAsTouched();
//  }

  onClickCancelDocumentButton() {
    this.setRenderOnlyFields(
      this.form,
      FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
      false
    );
  this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][this.btnDisabled]=false;
  this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
    FccGlobalConstant.RENDERED
  ] = false;
    this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
      FccGlobalConstant.RENDERED
    ] = false;
    this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][
      FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][
        FccGlobalConstant.RENDERED] = false;
    this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
      FccGlobalConstant.RENDERED
    ] = false;
  }

  documentMandatory() {
    if(this.collectionDocumentMandatory === true
      && !(this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0) &&
      !(this.tnxTypeCode === FccGlobalConstant.N002_AMEND)) {
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        true
      );
      this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    } else {
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        false
      );
      this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
  }

  onClickDocumentTypes(){
    this.fieldsLoad();
    this.disableDocumentSaveBtn();
    this.enableDocumentSaveBtn();
  }

  onClickLinkTo(){
    this.form.get(FccTradeFieldConstants.LINK_TO_ATTACH)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = this.getLinkOptions();
  }

  onBlurDocsNumber(){
    if(this.option !== FccGlobalConstant.TEMPLATE){
      this.isDocDateMandatory();
    }
  }

  isDocDateMandatory() {
    if(this.form.get(FccTradeFieldConstants.DOCS_NUMBER).value === '' ||
    this.form.get(FccTradeFieldConstants.DOCS_NUMBER).value === null ||
    this.form.get(FccTradeFieldConstants.DOCS_NUMBER).value === undefined) {
      this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].required = false;
    }
    else {
      this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.PARAMS].required = true;
      this.form.get(FccTradeFieldConstants.DOCS_DATE).markAsDirty();
      if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.collectionDocumentMandatory === true) {
        this.form.get(FccTradeFieldConstants.DOCS_DATE).markAsTouched();
        this.form.get(FccTradeFieldConstants.DOCS_DATE)[FccGlobalConstant.STATUS] = FccGlobalConstant.FORM_INVALID;
        this.form.get(FccTradeFieldConstants.DOCS_DATE).updateValueAndValidity();
        this.form.updateValueAndValidity();
        this.onClickDocsDate();    
      }
    }
  }

  onClickAddDocumentsBtn(){
    this.resetRenderOnlyFields(this.form, FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS);
    this.checkDocumentsMandatoryfields();
    this.setRenderOnlyFields(
      this.form,
      FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
      true
    );
    this.form.get(FccTradeFieldConstants.DOCS_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    if(this.collectionDocumentMandatory === false ||
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0 ||
      this.option === FccGlobalConstant.TEMPLATE || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    }
  }

  showUploadedFiles() {
      this.noOfFiles = this.uploadFile.numberOfFiles;
      this.renderBrowseButton(this.noOfFiles);
      if (this.noOfFiles !== 0) {
        this.patchFieldParameters(this.form.get('fileUploadTable'), { data: this.fileList() });
        this.patchFieldParameters(this.form.get('fileUploadTable'), { hasData: true });
        this.form.updateValueAndValidity();
        this.form.get('fileUploadTable').updateValueAndValidity();
        this.setAttachmentIds(this.fileList(), this.form);
      } else {
          this.patchFieldParameters(this.form.get('fileUploadTable'), { hasData: false });
          this.patchFieldParameters(this.form.get('fileUploadTable'), { data: this.fileList() });
          this.form.updateValueAndValidity();
          this.form.get('fileUploadTable').updateValueAndValidity();
          this.setAttachmentIds(this.fileList(), this.form);
      }
    }

  renderBrowseButton(numberOfFiles) {
    if (numberOfFiles < this.numberOfFilesRegex) {
      this.form.get('browseButton')[this.params][this.btndisable] = false;
    }
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.form.get('browseButton')[this.params][this.btndisable] = true;
    } else {
      if (numberOfFiles >= this.numberOfFilesRegex || this.option === FccGlobalConstant.TEMPLATE) {
        this.form.get('browseButton')[this.params][this.btndisable] = true;
      } else {
        this.form.get('browseButton')[this.params][this.btndisable] = false;
      }
    }
  }

  onClickDownloadIcon(event: any, key: any, index: any) {
    const id = this.fileList()[index].attachmentId;
    const fileName = this.fileList()[index].fileName;
    this.downloadFile.downloadAttachments(id).subscribe(
      response => {
        let fileType;
        if (response.type) {
          fileType = response.type;
        } else {
          fileType = 'application/octet-stream';
        }
        const newBlob = new Blob([response.body], { type: fileType });

        // IE doesn't allow using a blob object directly as link href
        // instead it is necessary to use msSaveOrOpenBlob
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveOrOpenBlob(newBlob, fileName);
            return;
        }

        const data = window.URL.createObjectURL(newBlob);
        const link = document.createElement('a');
        link.href = data;
        link.download = fileName;
        // this is necessary as link.click() does not work on the latest firefox
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

        window.URL.revokeObjectURL(data);
        link.remove();
    });
  }

  deletedAttchmentRow(deleteID: string){
    if(this.form.
      get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0){
        this.attachmentDeleted = false;
      for(let i = 0; i < this.form.
        get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length; i++){
        if(this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA][i].attachmentId
        === deleteID){
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA][i].attachmentId
          = '';
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA][i].linkToAttachment
          = '';
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA][i].fileName = '';
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA][i].linkTo = '';
        }
      }
    this.dataArrayUpdate();
    this.attachmentDeleted = true;
    this.form.updateValueAndValidity();
    }
    if(this.form.get(FccTradeFieldConstants.LINK_TO_ATTACH).value.value === deleteID){
      this.form.get(FccTradeFieldConstants.LINK_TO_ATTACH)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = this.getLinkOptions();
      this.form.get(FccTradeFieldConstants.LINK_TO_ATTACH).setValue(null);
    }
  }

  onClickTrashIcon(event: any, key: any, index: any) {
    if (key.docsTypeName != null && key.docsTypeName !=undefined) {
    this.onClickMinusDocument(event, key, index);
   } else {
    const fName = this.fileList()[index].fileName;
    let locaKeyValue = this.translateService.instant('deleteConfirmationMsg');
    this.uploadFile.documentDetailsMap.forEach(doc => {
      if (doc.fileName === fName) {
        locaKeyValue = this.translateService.instant('deleteLinkDocConfirmationMsg');
      }});
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('deleteFile')}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: locaKeyValue }
      });
    dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() === 'yes') {
          const a = this.fileList()[index].attachmentId;
          this.deleteFile.deleteAttachments(a).subscribe();
          this.removeSelectedRow(a);
          this.uploadFile.documentDetailsMap.forEach(doc => {
            if (doc.attachmentId === a) {
              doc.attachmentId = '';
             doc.fileName = '';
            }});
            this.deletedAttchmentRow(a);
          const numberOfFiles = this.uploadFile.numberOfFiles;
          if (numberOfFiles < this.numberOfFilesRegex ) {
            this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: false });
            this.patchFieldParameters(this.form.get('fileUploadTable'), { message: '' });
            this.form.updateValueAndValidity();
          }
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
      this.patchFieldParameters(this.form.get('fileUploadTable'), { hasData: false });
    }
    this.renderBrowseButton(this.uploadFile.numberOfFiles);
    this.showUploadedFiles();
  }

  getFileExtPath(fileName: string) {
    const fileExtn = fileName.split('.').pop().toLowerCase();
    const path = `${this.contextPath}`;
    const imgSrcStartTag = '<img src="';
    const endTag = '"/>';
    const pdfFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.PDF_IMG_PATH).concat(endTag);
    const docFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.DOC_IMG_PATH).concat(endTag);
    const xlsFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.XLS_IMG_PATH).concat(endTag);
    const xlsxFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.XLSX_IMG_PATH).concat(endTag);
    const pngFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.PNG_IMG_PATH).concat(endTag);
    const jpgFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.JPG_IMG_PATH).concat(endTag);
    const txtFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.TXT_IMG_PATH).concat(endTag);
    const zipFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.ZIP_IMG_PATH).concat(endTag);
    const rtgFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.RTF_IMG_PATH).concat(endTag);
    const csvFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.CSV_IMG_PATH).concat(endTag);
    const rarFilePath = imgSrcStartTag.concat(path).concat(FccGlobalConstant.RAR_IMG_PATH).concat(endTag);
    switch (fileExtn) {
      case 'pdf':
        return pdfFilePath;
      case 'docx':
      case 'doc':
        return docFilePath;
      case 'xls':
        return xlsFilePath;
      case 'xlsx':
        return xlsxFilePath;
      case 'png':
        return pngFilePath;
      case 'jpg':
        return jpgFilePath;
      case 'jpeg':
        return jpgFilePath;
      case 'txt':
        return txtFilePath;
      case 'zip':
        return zipFilePath;
      case 'rtf':
        return rtgFilePath;
      case 'csv':
        return csvFilePath;
      case 'rar':
        return rarFilePath;
      default:
        return fileExtn;
    }
  }

  showMessage() {
    if (this.messageSet.has(0)) {
      this.patchFieldParameters(this.form.get('fileUploadTable'), { message: `${this.translateService.instant('MaxFileReached')}` });
    } else if (this.messageSet.has(1)) {
      this.patchFieldParameters(this.form.get('fileUploadTable'),
      { message: `${this.translateService.instant('fileAttachmentFailed')}` +
          this.sizeOfFileRegex + ` MB.` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_2)) {
      const errorMsg = `${this.translateService.instant('fileValidExtnError')} `
                                                            + this.validFileExtensions + `${this.translateService.instant('.')}`;
      this.patchFieldParameters(this.form.get('fileUploadTable'), { message: errorMsg });
      this.form.updateValueAndValidity();
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_3)) {
      this.patchFieldParameters(this.form.get('fileUploadTable'),
      { message: `${this.translateService.instant('entityNotSelected')}` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_4)) {
      this.patchFieldParameters(this.form.get('fileUploadTable'),
      { message: `${this.translateService.instant('fileTitleLengthExceeded')}` });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_5)) {
      this.patchFieldParameters(this.form.get("fileUploadTable"), {
        message: `${this.translateService.instant("fileTitleInvalidError")}` + this.fileModel.fileName,
      });
    } else if (this.messageSet.has(FccGlobalConstant.LENGTH_6)) {
      this.patchFieldParameters(this.form.get('fileUploadTable'),
      { message: `${this.translateService.instant('fileEmptyError')}` });
    }
    if (this.messageSet.size !== 0) {
      this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: true });
      setTimeout(() => {
        this.patchFieldParameters(this.form.get('fileUploadTable'), { hasError: false });
        this.patchFieldParameters(this.form.get('fileUploadTable'), { message: '' });
     }, FccGlobalConstant.LENGTH_5000);
    }
  }

  saveFormObject() {
    this.stateService.setStateSection(
      FccGlobalConstant.EC_DOCUMENT_DETAILS,
      this.form
    );
  }

  errorClear(){
    this.form.get(FccTradeFieldConstants.DOCUMENT_TYPES).setErrors(null);
    this.form.get(FccTradeFieldConstants.DOCS_DATE).setErrors(null);
    this.form.get(FccTradeFieldConstants.NUMBER_OF_ORIGINALS).setErrors(null);
    this.form.get(FccTradeFieldConstants.NUMBER_OF_PHOTOCOPIES).setErrors(null);
  }

  renderingButton(){
    this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
  }

  documentError(){
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        false
      );
      this.renderingButton();
      this.errorClear();
    }
    else if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND){
      this.setRenderOnlyFields(
        this.form,
        FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
        false
      );
      this.resetRenderOnlyFields(this.form, FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS);
      this.renderingButton();
      if(this.collectionDocumentMandatory === true
        && this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length !== 0) {
          this.errorClear();
        }
    }
    else if(this.collectionDocumentMandatory === false &&
      (this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true ||
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true) &&
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true) {
        this.setRenderOnlyFields(
          this.form,
          FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
          false
        );
        this.renderingButton();
        this.errorClear();
      }
    else if(this.collectionDocumentMandatory === false &&
      (this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length >= 0 )){
        this.errorClear();
    }
    else if(this.collectionDocumentMandatory === true
      && (this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length === 0 )&&
      this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true &&
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === false) {
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE).setErrors( { invalid: true } );
      }
    else if(this.collectionDocumentMandatory === true
      && (this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0 )&&
      (this.form.get(FccTradeFieldConstants.SAVE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true ||
      this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true) &&
      this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true){
        this.setRenderOnlyFields(
          this.form,
          FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
          false
        );
        this.renderingButton();
        this.errorClear();
    }
    else if(this.collectionDocumentMandatory === true
      && (this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0)) {
        this.errorClear();
      }
  }

  ngOnDestroy() {
    if(!this.ecProductService.stepperSelected){
      this.validatedoctype=false;
    }
    if (this.form) {
      // this.displayMandatoryDocsNote();
      // if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.mode === 'DRAFT') {
      //   this.setDocuments();
      // }
      if (this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length === 0) {
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      } else {
        this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      }
      this.documentError();
      if (this.form.get('fileUploadTable') && this.form.get('attachments')) {
        this.docId = [];
        const files = this.form.get('fileUploadTable')[this.params][this.dataParam];
        for (const index in files) {
          if (files[index]) {
            this.docId.push(files[index][this.attachmentId]);
          }
        }
        this.updateDataArray();
        // this.setValidations();
        if (this.form.get('fileUploadTable') && this.form.get('attachments')) {
          this.docId = [];
          const files = this.form.get('fileUploadTable')[this.params][this.dataParam];
          for (const index in files) {
            if (files[index]) {
              this.docId.push(files[index][this.attachmentId]);
            }
          }
          const attachments = { docId: this.docId };
          this.form.get('attachments').setValue(attachments);
        }
        this.stateService.setStateSection('ecDocumentDetails', this.form);
      }
      this.commonService.formDocumentGrid = false;
      this.form.updateValueAndValidity();
    }
    this.commonService.formDocumentGrid = false;
    this.form.updateValueAndValidity();
  }


  onClickCancel() {
  this.lcTemplateService.getConfirmaton();
  }

  onClickNext() {
    this.saveFormObject();
    if (!CommonService.isTemplateCreation) {
      this.leftSectionService.addSummarySection();
      this.saveDraftService.changeSaveStatus(FccGlobalConstant.EC_DOCUMENT_DETAILS,
        this.stateService.getSectionData(FccGlobalConstant.EC_DOCUMENT_DETAILS));
    }
    if (this.form.valid && !CommonService.isTemplateCreation) {
      this.leftSectionService.addSummarySection();
    }
    if (this.form.invalid) {
      this.leftSectionService.removeSummarySection();
    }
  }

  onClickPrevious() {
    this.saveFormObject();
    if (!CommonService.isTemplateCreation) {
      this.leftSectionService.addSummarySection();
      this.saveDraftService.changeSaveStatus(FccGlobalConstant.EC_DOCUMENT_DETAILS,
        this.stateService.getSectionData(FccGlobalConstant.EC_DOCUMENT_DETAILS));
    }
    if (this.form.valid && !CommonService.isTemplateCreation) {
      this.leftSectionService.addSummarySection();
    }
    if (this.form.invalid) {
      this.leftSectionService.removeSummarySection();
    }
  }

  buttonRender(){
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.renderingButton();
    }
    else if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND &&
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length === 0){
      this.renderingButton();
    }
    else if(this.collectionDocumentMandatory === false &&
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length === 0){
      this.renderingButton();
    }
  }

  onClickMinusDocument(event: any, key: any, index: any){
    const headerField = `${this.translateService.instant('deleteDocument')}`;
    this.deleteIndex = index;
    const message = `${this.translateService.instant(
      'deleteDocumentConfirmationMsg'
    )}`;
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      header: headerField,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir },
      data: { locaKey: message },
      baseZIndex: 9999,
      autoZIndex: true
    });
    this.subscriptions.push(dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === FccGlobalConstant.CONFIRMATION_YES) {
        if (
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.DATA
          ].length === 1
        ) {
            this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.DATA
          ] = [];
          this.dataArrayUpdate();
          this.resetRenderOnlyFields(this.form, FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS);
         this.documentMandatory();
         this.buttonRender();
         this.checkDocumentsMandatoryfields();

        } else {
          const retainedItem = this.form
          .get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].filter(
            (item, i) => i !== index
          );
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.DATA
          ] = [];
          this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.DATA
          ] = [...retainedItem];
          this.dataArrayUpdate();
          this.deleteDocRow();
        }
      }
    }));
  }

  deleteDocRow(){
    if(this.editIndex === this.deleteIndex && this.editIndex !== null && this.deleteIndex !== null &&
      this.form.get(FccTradeFieldConstants.DOCUMENTS_LIST_TABLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA].length > 0)
      {
        this.setRenderOnlyFields(
          this.form,
          FccTradeFieldConstants.DISPLAY_DOCUMENT_FIELDS,
          false
        );
        this.form.get(FccTradeFieldConstants.CANCEL_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = false;
        this.form.get(FccTradeFieldConstants.UPDATE_DOCUMENT_BUTTON)[FccGlobalConstant.PARAMS][
          FccGlobalConstant.RENDERED] = false;
          this.form.get(FccTradeFieldConstants.ADD_DOCUMENT_BTN)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.RENDERED] = true;
          this.form.get(FccTradeFieldConstants.DOC_SAVE_MSG)[FccGlobalConstant.PARAMS][
            FccGlobalConstant.RENDERED] = false;
      }
      this.deleteIndex = null;
      this.editIndex = null;
  }

  checkValidFileNameRegex(event): boolean {
    const fileName = event.files[0].name;
    if (!fileName.match(this.fileUploadRegex)) {
      return false;
    }
    return true;
  }
}
