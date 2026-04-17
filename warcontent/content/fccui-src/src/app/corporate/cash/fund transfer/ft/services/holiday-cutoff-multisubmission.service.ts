import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CommonService } from '../../../../../common/services/common.service';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationDialogComponent } from '../../../../../corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { ReauthService } from '../../../../../common/services/reauth.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class HolidayCutoffMultisubmissionService {
  displayAutoForwardPopUp: boolean;

  constructor(protected http: HttpClient, protected fccGlobalConstantService: FccGlobalConstantService,
    protected commonService: CommonService,protected dialogService: DialogService,
    protected translateService: TranslateService, protected reauthService: ReauthService) { }

  validateHolidayCutoffMultisubmission(subRequest, token) {
    const listKeys = [];
    Object.keys(subRequest.listKeys).forEach(key => {
      const item = subRequest.listKeys[key].toString().split('_');
      const amount = item[FccGlobalConstant.LENGTH_6];
      if(this.commonService.isnonEMptyString(amount) && amount.indexOf(',') > 0){
        item[FccGlobalConstant.LENGTH_6] = this.commonService.removeAmountFormatting(amount);
      } else {
        item[FccGlobalConstant.LENGTH_6] = amount;
      }
      listKeys.push(item.join('_'));
    });
    const requestPayload = {
      userData: this.commonService.getLoggedInUserData(),
      requestData: { 
        token : token,
        list_keys : listKeys.join(',').toString() }
    };
    
    const obj = {};
    const headers = new HttpHeaders(obj);
    const url = this.fccGlobalConstantService.baseUrl + 'issuedate/validate/';
    return this.http.post<any>(url, requestPayload, { headers , observe: 'response' });
  }

  autoforwardTransaction(subRequest, token){
    const requestPayload = {
      userData: this.commonService.getLoggedInUserData(),
      requestData: {
        autoForward : 'Y',
        token : token,
        reauthOtpResponse : token,
        listKeys : subRequest.listKeys.join(',').toString() }
    };
    
    const obj = {};
    const headers = new HttpHeaders(obj);
    const url = this.fccGlobalConstantService.baseUrl + '/pendingtransaction/submit/';
    return this.http.post<any>(url, requestPayload, { headers , observe: 'response' });
  }

  handleHolidayCutoffMultisubmission(subRequest,reauthData, token){
    this.validateHolidayCutoffMultisubmission(subRequest,token).subscribe((response) => {
      const showReturnButton = true;
      const resp = response;
      const autoForwardResponse = resp.body.autoForwardTransactionDetails;
      if ((response.body.isValid === 'false') && this.commonService.getOpenDialog() === 0) {
        if (response.body.autoForwardEnabled === 'true') {
          this.commonService.setOpenDialog(1);
          const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
            header: `${this.translateService.instant('Confirmation')}`,
            width: '40em',
            styleClass: 'fileUploadClass',
            style: { direction: localStorage.getItem('langDir') },
            modal: true,
            closeOnEscape: true,
            data: { 
              locaKey: this.showHolidayCutoffError(resp),
              showAutoForwardButton: true,
              showReturnButton: false,
              showCancelButton: false,
              showYesButton: false,
              showNoButton: false,
              showCloseButton: true
             },
            baseZIndex: 9999,
            autoZIndex: true
          });
          dialogRef.onDestroy.subscribe(() => {
            this.commonService.isCommentSectionBtnEnabled.next(true);
          });
          dialogRef.onClose.subscribe((result: any) => {
            this.commonService.isApproveAllowed.next(true);
            if (result === FccGlobalConstant.AUTOFORWARD) {
              this.displayAutoForwardPopUp = true;
              dialogRef.destroy();
              this.commonService.setOpenDialog(0);
              if (this.displayAutoForwardPopUp) {
                this.commonService.setOpenDialog(1);
                const autoForwardDialogRef = this.dialogService.open(ConfirmationDialogComponent, {
                  header: `${this.translateService.instant('Confirmation')}`,
                  width: '40em',
                  styleClass: 'fileUploadClass',
                  style: { direction: localStorage.getItem('langDir') },
                  data: { 
                    locaKey: `${this.translateService.instant('autoForwardConfirmationMessage')}`,
                    showOkButton: true,
                    showCancelButton: true,
                    showYesButton: false,
                    showNoButton: false
                   },
                  baseZIndex: 9999,
                  autoZIndex: true
                });
                autoForwardDialogRef.onDestroy.subscribe(() => {
                  this.commonService.isCommentSectionBtnEnabled.next(true);
                });
                autoForwardDialogRef.onClose.subscribe((result: any) => {
                  this.commonService.isCommentSectionBtnEnabled.next(true);
                  if (result.toLowerCase() === FccGlobalConstant.CONFIRMATION_YES) {
                    this.commonService.setOpenDialog(0);
                    this.autoforwardTransaction(subRequest, token).subscribe((res) => {
                      let messageText = '';
                      if(res['body'].status !== 'true'){
                        messageText = 'message.api.submitmultiple.client.ko';
                      } else {
                        messageText = 'AUTO_FORWARD_DONE';
                      }
                      this.commonService.responseMap.clear();
                      this.commonService.responseMap.set(`${this.translateService.instant(messageText)}`, []);
                      const responseDetailsArr: {refId: string, eventId: string}[] = 
                            this.commonService.responseMap.get(`${this.translateService.instant(messageText)}`);

                      const multiSubPayload = reauthData.request.multiTransactionSubmissionPayload;
                      multiSubPayload.filter(payloadRes => 
                        autoForwardResponse.some(element => {
                          if(element.length > 0){
                            return element.some(ele => ele.split(" ")[0] === payloadRes.id);
                          }
                        })
                      ).forEach(filterRes => {
                        const responseObj: { refId: string, eventId: string } = {
                          refId: filterRes.id,
                          eventId: filterRes.eventId
                        };
                        responseDetailsArr.push(responseObj);
                      });
                      this.commonService.isResponse.next(true);
                    });
                 
                } else if (result.toLowerCase() === FccGlobalConstant.CANCEL) {
                    // set error in the form and preview
                    this.commonService.setOpenDialog(0);
                  }
                });
              }
            } else if (result.toLowerCase() === FccGlobalConstant.CLOSE) {
              this.commonService.setOpenDialog(0);
              // set error in the form and preview
            } else if (result.toLowerCase() === FccGlobalConstant.RETURN) {
              this.commonService.setOpenDialog(0);
              document.getElementById(FccGlobalConstant.multiCommentsTextArea).focus();
            }
          });
        } else {
          // auto forwarding not enabled scenario
          this.commonService.setOpenDialog(1);
          const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
            header: `${this.translateService.instant('Confirmation')}`,
            width: '40em',
            styleClass: 'fileUploadClass',
            style: { direction: localStorage.getItem('langDir') },
            data: { 
              locaKey: this.showHolidayCutoffError(resp),
              showAutoForwardButton: false,
              showCancelButton: false,
              showYesButton: false,
              showNoButton: false,
              showReturnButton: false,
              showSpacer: true,
              showCloseButton: true
             },
            baseZIndex: 9999,
            autoZIndex: true
          });
          dialogRef.onDestroy.subscribe(() => {
            this.commonService.isCommentSectionBtnEnabled.next(true);
          });
          dialogRef.onClose.subscribe((result: any) => {
            this.commonService.isCommentSectionBtnEnabled.next(true);
            this.commonService.isApproveAllowed.next(true);
            if (result.toLowerCase() === FccGlobalConstant.CLOSE) {
              // dialogRef.destroy();
              // set error in preview and form
              this.commonService.isubmitClicked.next(false);
              this.commonService.setOpenDialog(0);
              
            } else if (result.toLowerCase() === FccGlobalConstant.RETURN) {
              document.getElementById(FccGlobalConstant.multiCommentsTextArea).focus();
              this.commonService.setOpenDialog(0);
            }
          });
        }
      } else {
        this.reauthService.reauthenticate(reauthData, FccGlobalConstant.reAuthComponentKey);
      }
    });
  }

  showHolidayCutoffError(response){
    let errorMessage = '';
    const objectData = response.body.objectData;
    const failedTnxMsgArr=[];
    const failedTnxHoldayMsgArr = [];
    const currCodeConfigFlag = localStorage.getItem('currencySymbolEnabled') === 'y';
    objectData.failedTransactionDetailsCutOff.forEach(ele =>{
      const cur = this.commonService.getCurrSymbolConfig(ele.split(";")[1].trim(), currCodeConfigFlag);
      failedTnxMsgArr.push(ele.split(";")[0].replace(FccGlobalConstant.CURRENCY_CODE, cur));
    });

    objectData.failedTransactionDetailsHolidays.forEach(ele =>{
      const cur = this.commonService.getCurrSymbolConfig(ele.split(";")[1].trim(), currCodeConfigFlag);
      failedTnxHoldayMsgArr.push(ele.split(";")[0].replace(FccGlobalConstant.CURRENCY_CODE, cur));
    });
    
    if(objectData.failedTransactionDetailsCutOff.length > 0){
      errorMessage = errorMessage + `${this.translateService.instant('failedTransactionDetailsCutOff', 
                                      { transaction : failedTnxMsgArr.join('<br>') })}`;
    } 
    if(objectData.failedTransactionDetailsHolidays.length > 0){
      errorMessage = errorMessage + `${this.translateService.instant('failedTransactionDetailsHolidays', 
                                      { transaction : failedTnxHoldayMsgArr.join('<br>') })}`;
    }
    if(response.body.autoForwardEnabled === 'true'){
      errorMessage = errorMessage + `${this.translateService.instant('AUTO_FORWARD_MESSAGE')}`;
    }
    return errorMessage;
  }

}
