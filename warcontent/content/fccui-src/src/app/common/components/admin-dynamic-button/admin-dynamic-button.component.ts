import { AfterViewInit, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonService } from '../../../common/services/common.service';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { FormModelService } from '../../services/form-model.service';
import { ReviewScreenService } from '../../services/review-screen.service';
import { TransactionDetailService } from '../../services/transactionDetail.service';
import { FCCFormGroup } from './../../../base/model/fcc-control.model';
import { EnquiryService } from './../../../corporate/trade/lc/initiation/services/enquiry.service';
import { FormControlService } from './../../../corporate/trade/lc/initiation/services/form-control.service';
import { FCCBase } from '../../../base/model/fcc-base';
import { HOST_COMPONENT } from './../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AdminCommonService } from './../../../corporate/cash/services/admin-common.service';
import { MessageService } from 'primeng/api';
import { ReauthService } from '../../services/reauth.service';
import { CorporateCommonService } from './../../../corporate/common/services/common.service';

@Component({
  selector: 'app-admin-dynamic-button',
  templateUrl: './admin-dynamic-button.component.html',
  styleUrls: ['./admin-dynamic-button.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AdminDynamicButtonComponent }]
})
export class AdminDynamicButtonComponent extends FCCBase implements OnInit,OnDestroy, OnChanges, AfterViewInit {

  mode: any;
  user: any;
  status: any;
  items: any;
  widgets: any;
  productCode;
  subProductCode;
  tnxTypeCode;
  tnxStatCode;
  sectionName: any;
  buttons: any;
  header: any;
  componentDetails: any;
  form: FCCFormGroup;
  module = '';
  enquiryButton: any;
  @Input() inputParams: any = [];
  comment: any;
  returnComment: any;
  responseDetails: any;
  action: string;
  itemIdTnx: string;
  eTagVersion: string;
  subTnxStatCode: string;
  category: string;
  btndisable = 'btndisable';
  params = 'params';
  errorTransaction$: Subscription;
  templateResponse: any;
  accountId: any;
  reauthExcludedProduct = [FccGlobalConstant.PRODUCT_UT];
  submitPayload: any;

  constructor(protected commonService: CommonService,
    protected translateService: TranslateService,
    protected formModelService: FormModelService,
    protected formControlService: FormControlService,
    protected router: Router,
    public fccGlobalConstantService: FccGlobalConstantService,
    protected enquiryService: EnquiryService,
    protected reviewScreenService: ReviewScreenService,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected transactionDetailService: TransactionDetailService,
    protected adminCommonService: AdminCommonService,
    protected reauthService: ReauthService,
    protected corporateCommonService: CorporateCommonService) {
    super();
  }

  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngOnChanges(changes: SimpleChanges): void {
    this.ngOnInit();
  }

  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(params => {
      this.action = params[FccGlobalConstant.ACTION];
      this.subProductCode = params[FccGlobalConstant.SUB_PRODUCT_CODE];
      this.subTnxStatCode = params[FccGlobalConstant.SUB_TRANSACTION_STAT_CODE];
      this.tnxTypeCode = params[FccGlobalConstant.TNX_TYPE_CODE];
      // check action in inputParams if route action param not present
      if(!params[FccGlobalConstant.ACTION] && this.inputParams[FccGlobalConstant.ACTION]){
        this.action = this.inputParams[FccGlobalConstant.ACTION];
        //Reset the sub tnx status which is coming from the query param(for details page).
        //as the sub tnx status doesnt actually belongs to the transaction which we want to approve/return 
        this.subTnxStatCode = null;
      }
      this.category = params[FccGlobalConstant.CATEGORY];
      this.accountId = params['accountId'];
      this.getCommentSection(this.inputParams.fieldData, this.inputParams.pdtCode);
    });
    this.commonService.isApproveAllowed.subscribe(
      data => {
        if (data) {
          this.form.get('approve')[this.params][this.btndisable] = false;
          if (this.form.get('reject')) {
            this.form.get('reject')[this.params][this.btndisable] = false;
          }
        }
      }
    );
    this.errorTransaction$ = this.commonService.isErrorTransactionPresent.subscribe((val) => {
      if(val) {
        this.form.get('approve')[this.params][this.btndisable] = true;
        if (this.form.get('reject')) {
          this.form.get('reject')[this.params][this.btndisable] = true;
        }
      }
    });
  }

  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngAfterViewInit(): void {
    this.removeEmptyDiv(); 
  }

  removeEmptyDiv(){
    const mainContainer = document.querySelector('.section-fixed');
    const mainDiv = mainContainer.getElementsByTagName('app-form-rendrer');
    const subDiv = mainDiv[0].getElementsByTagName('div')[1];
    
    if(typeof subDiv != 'undefined' && subDiv.className.indexOf('removeEmptyDiv') < 0 
    && (subDiv.innerText === '\n\n' || subDiv.innerText === '')){
        subDiv.classList.add('removeEmptyDiv');
    }
  }

  setStickySection(){
     const btnSection = document.querySelector('.sticky');
     if(btnSection){
      btnSection.classList.add('section-fixed');
     }
     const footerSection = document.querySelector('#footerMain');
     if(footerSection){
     footerSection.setAttribute('id','sectionFixedFooter');
     }
  }

  getReturnComment() {
    if (this.inputParams.pdtCode && this.inputParams.pdtCode !== null && this.inputParams.pdtCode !== '') {
      if(FccGlobalConstant.subProdCode_for_actionCode.indexOf(this.subProductCode)>-1){
        this.adminCommonService.fetchAdminDetailsData(this.inputParams.tnxId, this.inputParams.pdtCode,
           false, this.subProductCode, false, FccGlobalConstant.CODE_N,this.category,this.accountId).subscribe(data => {
            this.templateResponse = data.body;
            this.templateResponse['product_code'] = this.inputParams.pdtCode;
            this.templateResponse['category'] = this.category;
            this.handleReturnComments(data.body, this.inputParams.pdtCode);
        });
      }else{
        this.adminCommonService.fetchAdminDetailsData(this.inputParams.tnxId, this.inputParams.pdtCode, false, '',
        false, FccGlobalConstant.CODE_N,this.category,this.accountId).subscribe(data => {
          this.templateResponse = data.body;
          this.templateResponse['product_code'] = this.inputParams.pdtCode;
          this.templateResponse['category'] = this.category;
          this.handleReturnComments(data.body, this.inputParams.pdtCode);
        });
    }
    }
  }

  protected handleReturnComments(data: any, productCodeValue: any) {
    if (data.return_comments && data.return_comments.text) {
      this.returnComment = data.return_comments.text;
      if (this.form.get(FccGlobalConstant.RETURN_COMMENTS)) {
        this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.RETURN_COMMENTS), this.returnComment,
          { readonly: false });
      }
    }
    this.populateResponseDetails(data, productCodeValue);
    this.eTagVersion = data.version ? data.version : FccGlobalConstant.DEFAULT_VERSION;
  }

  getCommentSection(fields, productCode) {
    this.header = 'adminEnquiryButtonComponent';
    this.buttons = FccGlobalConstant.COMMENT_BUTTONS;
    this.widgets = fields ? fields : '';
    this.productCode = productCode;
    for (const tnxDetails of this.widgets) {
      this.itemIdTnx = tnxDetails[FccGlobalConstant.TRANSACTION_DETAILS] !== undefined ?
                        FccGlobalConstant.TRANSACTION_DETAILS : FccGlobalConstant.DEPOSIT_DETAILS;
      if (tnxDetails[this.itemIdTnx] !== undefined) {
        this.enquiryButton = tnxDetails[this.itemIdTnx][this.header];
        for (const buttonDetails of this.enquiryButton) {
          if (buttonDetails[this.buttons] !== undefined) {
            this.sectionName = buttonDetails[this.buttons];
            break;
          }
        }
      }
    }
    let permission = '';
    let userType;
    userType = '';
    // this.category = '';
    if (this.action === FccGlobalConstant.APPROVE && this.sectionName?.approveButton?.buttonPermission) {
      permission = this.sectionName.approveButton.buttonPermission;
    }
    userType = FccGlobalConstant.APPROVER;
    this.commonService.getUserPermission(permission).subscribe(result => {
      if (result) {
        this.user = userType;
        this.initializeFormGroup();
      }
    });
  }

  initializeFormGroup() {
      this.form = this.formControlService.getFormControls(this.sectionName);
      if ((this.user === FccGlobalConstant.APPROVER || this.user === FccGlobalConstant.VERIFIER ||
        this.user === FccGlobalConstant.SENDER) && ( this.action === FccGlobalConstant.APPROVE ||
        this.action === FccGlobalConstant.RETURN)) {
        this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('return')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        
        if(this.user === FccGlobalConstant.APPROVER && this.category === FccGlobalConstant.CATEGORY_CASH){
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.LABEL] = `${this.translateService.instant('approve')}`;
        } else if(this.user === FccGlobalConstant.VERIFIER && this.category === FccGlobalConstant.CATEGORY_CASH){
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.LABEL] = `${this.translateService.instant('verify')}`;
        } else if(this.user === FccGlobalConstant.SENDER && this.category === FccGlobalConstant.CATEGORY_CASH){
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.LABEL] = `${this.translateService.instant('send')}`;
        } else if(this.user === FccGlobalConstant.APPROVER && this.category !== FccGlobalConstant.CATEGORY_CASH) {
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('approve')[FccGlobalConstant.PARAMS][FccGlobalConstant.LABEL] = `${this.translateService.instant('approve')}`;
        }
        if(this.commonService.showReviewErrorSection && this.category === FccGlobalConstant.CATEGORY_CASH){
          this.form.get('approve')[FccGlobalConstant.PARAMS]['btndisable'] = true;
        } else if(!this.commonService.showReviewErrorSection && this.category === FccGlobalConstant.CATEGORY_CASH) {
          this.form.get('approve')[FccGlobalConstant.PARAMS]['btndisable'] = false;
        }
        if (this.form.get('reject')) {
          const permission = this.form.get('reject')[FccGlobalConstant.PARAMS]['buttonPermission'];
          this.commonService.getUserPermission(permission).subscribe(result => {
            if (result) {
              this.form.get('reject')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            }
          });
        }
        if (this.form.get('return')) {
          this.checkReturnButtonPermission();
        }
        this.setStickySection();
        this.getReturnComment();
      }
  }
  
  checkReturnButtonPermission() {
    const permission = this.form.get('return')[FccGlobalConstant.PARAMS]['buttonPermission'];
    this.commonService.getUserPermission(permission).subscribe(result => {
      if (!result || this.tnxTypeCode === FccGlobalConstant.N002_DELETE) {
        this.form.get('return')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = "summaryHidden";
      }
    });
  }
  
  onClickReturn(e) {
    this.comment = this.form.get('comments').value;
    const commentSection = document.getElementById('comments');
    if(commentSection && this.comment.length == 0 && this.comment.trim().length == 0) {
      commentSection.focus();
      this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
    }
    if (this.formValid()) {

      if (this.comment !== null && this.comment.length !== 0 && this.comment.trim().length !== 0) {
        this.return(e, this.inputParams.tnxId, this.comment, this.responseDetails, this.eTagVersion, this.category);
        this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = false;
        this.form.get('comments')[FccGlobalConstant.PARAMS]['required'] = false;
    } 
    else {
      this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = true;
      this.form.get('comments')[FccGlobalConstant.PARAMS]['required'] = true;
      }
    }
  }

  onClickReject(e) {
    this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = false;
    if(this.form && this.form.get('reject')){
      this.form.get('reject')[this.params][this.btndisable] = true;
     }
    this.reject(e, this.inputParams.tnxId, this.responseDetails, this.eTagVersion, this.category);
  }

  reject(e: any, tnxId: any, responseDetails: any, eTag?: string, category?: string) {
    let reauthData: any;
    switch (responseDetails.productCode) {
      case FccGlobalConstant.PRODUCT_BM:
        reauthData = {
          action: FccGlobalConstant.REJECT,
          tnxNumber: tnxId,
          entity: responseDetails.entity,
          id: responseDetails.channelId,
          accountId: responseDetails.accountId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          companyName: responseDetails.companyName,
          category: responseDetails.category,
          etag: eTag
        };
        break;
      case FccGlobalConstant.PRODUCT_BU:
        reauthData = {
          action: FccGlobalConstant.REJECT,
          tnxNumber: tnxId,
          entity: responseDetails.entity,
          id: responseDetails.channelId,
          accountId: responseDetails.beneUploadId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          companyName: responseDetails.companyName,
          category: responseDetails.category,
          etag: eTag
        };
        break;
      default: 
        reauthData = {};
        break;
    }
    reauthData.eTag = eTag;
    this.submitPayload = reauthData;
    this.reauthService.submitPayload = reauthData;
    this.reauthService.handleReAuthCustomerSystemFeatures(this.templateResponse);
  }

  onBlurComments() {
    this.onChangeComments();
  }

  onFocusComments() {
    this.onChangeComments();
  }

  onChangeComments() {
    this.comment = this.form.get('comments').value;
    //On changing the content of comment and comment is not empty , setting the HINT_TEXT_CONTROL to false
    if (this.comment !== null && this.comment.length !== 0 && this.comment.trim().length !== 0) {
    this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = false;
      this.form.get('comments')[FccGlobalConstant.PARAMS]['required'] = false;
    }
    this.form.updateValueAndValidity();
  }

  onClickComments() {
    this.comment = this.form.get('comments').value;
    //On clicking the comment and comment is empty , setting the HINT_TEXT_CONTROL to false
    if (this.comment.length === 0 && this.comment.trim().length === 0) {
      this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = false;
      this.form.get('comments')[FccGlobalConstant.PARAMS]['required'] = false;
    }
    this.form.updateValueAndValidity();
  }

  onClickVerify(e){
    this.onClickApprove(e);
  }

  onClickSend(e){
    this.onClickApprove(e);
  }

  onClickApprove(e) {
    this.commonService.onLegalTextClose.subscribe( response => {
      if(response && this.form && this.form.get('approve')){
       this.form.get('approve')[this.params][this.btndisable] = false;
      }
    });
    this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.form.get('comments')[FccGlobalConstant.PARAMS][FccGlobalConstant.HINT_TEXT_CONTROL] = false;
    this.form.get('approve')[this.params][this.btndisable] = true;
    this.approve(e, this.inputParams.tnxId, this.responseDetails, this.eTagVersion, this.category);
  }

  formValid() {
    return this.form.valid;
  }

  return(e: any, tnxId: any, comment: any, responseDetails: any, eTag?: string, category?: string) {
    let reauthData: any;
    switch (responseDetails.productCode) {
      case FccGlobalConstant.PRODUCT_UT:
        reauthData = {
          action: FccGlobalConstant.RETURN,
          requestPayload: {
            comments: {
              rejectComments: comment
            }
          },
          tnxNumber: tnxId,
          entity: responseDetails.entity,
          id: responseDetails.channelId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          companyName: responseDetails.companyName,
          category: responseDetails.category,
          rejectComment: comment
        };
        break;
      case FccGlobalConstant.PRODUCT_BM:
        reauthData = {
          action: FccGlobalConstant.RETURN,
          requestPayload: {
            comments: {
              rejectComments: comment
            }
          },
          tnxNumber: tnxId,
          entity: responseDetails.entity,
          id: responseDetails.channelId,
          accountId: responseDetails.accountId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          companyName: responseDetails.companyName,
          category: responseDetails.category,
          etag: eTag
        };
        break;
      case FccGlobalConstant.PRODUCT_BU:
        reauthData = {
          action: FccGlobalConstant.RETURN,
          requestPayload: {
            comments: {
              rejectComments: comment
            }
          },
          tnxNumber: tnxId,
          id: responseDetails.beneUploadId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          category: responseDetails.category,
          etag: eTag
        };
        break;
      default: 
        reauthData = {};
        break;
    }
    reauthData.eTag = eTag;
    this.submitPayload = reauthData;
    this.reauthService.submitPayload = reauthData;
    this.reauthService.handleReAuthCustomerSystemFeatures(this.templateResponse);
  }
  approve(e, tnxId, responseDetails, eTagVersion, category?: any) {
    let reauthData: any;
    switch (responseDetails.productCode) {
      case FccGlobalConstant.PRODUCT_UT:
        reauthData = {
          action: FccGlobalConstant.APPROVE,
          tnxNumber: tnxId,
          entity: responseDetails.entity,
          id: responseDetails.channelId,
          tnxType: responseDetails.tnxType,
          productCode: responseDetails.productCode,
          companyName: responseDetails.companyName,
          category: responseDetails.category
        };
        break;
        case FccGlobalConstant.PRODUCT_BM:
          reauthData = {
            action: FccGlobalConstant.APPROVE,
            tnxNumber: tnxId,
            entity: responseDetails.entity,
            id: responseDetails.channelId,
            accountId: responseDetails.accountId,
            tnxType: responseDetails.tnxType,
            productCode: responseDetails.productCode,
            companyName: responseDetails.companyName,
            category: responseDetails.category,
            etag: eTagVersion
          };
          break;
        case FccGlobalConstant.PRODUCT_BU:
          reauthData = {
            action: FccGlobalConstant.APPROVE,
            tnxNumber: tnxId,
            entity: responseDetails.entity,
            id: responseDetails.channelId,
            beneUploadId: responseDetails.beneUploadId,
            tnxType: responseDetails.tnxType,
            productCode: responseDetails.productCode,
            companyName: responseDetails.companyName,
            category: responseDetails.category,
            etag: eTagVersion
          };
          break;
      default: 
        reauthData = {};
        break;
    }
    reauthData.eTag = eTagVersion;
    this.submitPayload = reauthData;
    this.reauthService.submitPayload = reauthData;
    this.reauthService.handleReAuthCustomerSystemFeatures(this.templateResponse);
  }

  


  populateResponseDetails(data: any, productCodeValue: any) {
    switch (productCodeValue) {
      case FccGlobalConstant.PRODUCT_UT:
        this.responseDetails = {
          channelId: data.template_id,
          templateId: data.template_id,
          bankAbbvName: data.bank_abbv_name,
          bulkType: data.bk_Type,
          entity: data.entity,
          fieldDetails: data.field_details,
          tnxType: data.tnx_type_code,
          productCode: productCodeValue,
          companyName: data.company_abbv_name,
          makerId: data.maker_id,
          returnComment: data.return_comments,
          templateDescription: data.template_description,
          templateName: data.template_name,
          childProductCode: data.template_product_code,
          childSubProductCode: data.template_sub_product_code,
          tnxId: data.tnx_id,
          tnxStatCode: data.tnx_stat_code,
          uploadFormat: data.upload_format,
          category: data.category
        };
        break;
      case FccGlobalConstant.PRODUCT_BM:
        this.responseDetails = {
          channelId: data.account_id,
          accountId: data.account_id,
          entity: data.entity,
          tnxType: data.tnx_type_code,
          productCode: productCodeValue,
          counterpartyName: data.counterparty_name,
          productType: data.product_type,
          preApproved: data.pre_approved,
          makerId: data.maker_id,
          returnComment: data.return_comments,
          tnxId: data.tnx_id,
          tnxStatCode: data.tnx_stat_code,
          category: this.category
        };
        break;
      case FccGlobalConstant.PRODUCT_BU:
        this.responseDetails = {
          channelId: data.bene_upload_id,
          attachmentId: data.attachment_id,
          beneUploadId: data.bene_upload_id,
          tnxType: data.tnx_type_code,
          productCode: data.product_code,
          productType: data.product_type,
          makerId: data.maker_id,
          returnComment: data.return_comments,
          tnxId: data.tnx_id,
          tnxStatCode: data.tnx_stat_code,
          category: this.category
        };
        break;
      default:
        this.responseDetails = {};
        break;
    }
  }

ngOnDestroy() {
  if(this.errorTransaction$) {
    this.errorTransaction$.unsubscribe();
  }
  const footerSection = document.querySelector('#sectionFixedFooter');
  if(footerSection){
    footerSection.setAttribute('id','footerMain');
  }
}
}
