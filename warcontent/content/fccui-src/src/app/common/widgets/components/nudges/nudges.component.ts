import { FccConstants } from './../../../core/fcc-constants';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from '../../../../common/services/common.service';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { FccGlobalConstantService } from '../../../../common/core/fcc-global-constant.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
@Component({
  selector: 'app-nudges',
  templateUrl: './nudges.component.html',
  styleUrls: ['./nudges.component.scss']
})
export class NudgesComponent implements OnInit {
  currentNudge: any;
  displayDialog = false;
  dir = localStorage.getItem('langDir');
  @Input() nudges: any[];
  constructor(protected router: Router, public commonService: CommonService,
              protected fccGlobalConstantService: FccGlobalConstantService,
              protected http: HttpClient) { }

  ngOnInit(): void {
    //eslint : no-empty-function
  }

  navigateToLink(item) {
    const instrumentVerifyFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_VERIFY_INSTRUMENT_PAYMENTS_PERMISSION);
    const approvalFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_APPROVE_INSTRUMENT_PAYMENTS_PERMISSION);
    const modificationRequiredFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_SAVE_PAYMENTS_INSTRUMENT);
    if (item.httpMethod?.toUpperCase() === FccConstants.POST){
      this.commonService.generateToken().subscribe(response => {
        if (response) {
          const ssoToken = response.SSOTOKEN;
          const queryParameter = item.queryParameter;
          const headerType = item.headerParameters as string;
          if (headerType.toUpperCase() === FccConstants.HEADER && queryParameter){
              const headerObject = {
                [queryParameter] : ssoToken
              };
              const headers = new HttpHeaders(headerObject);
              return this.http.post<any>(item.url, item.bodyParameters, { headers });
          } else if (item.headerParameters === 'url' && queryParameter){
            const url = item.url + '?' + queryParameter + '=' + ssoToken;
            return this.http.post<any>(url, item.bodyParameters);
          }
        }
    });
   } else if (item.urlType === FccGlobalConstant.INTERNAL && this.commonService.isNonEmptyValue(item.urlScreenType)
    && item.urlScreenType !== '') {
      const urlScreenType = item.urlScreenType as string;
      if (urlScreenType.toUpperCase() === FccGlobalConstant.ANGULAR_UPPER_CASE) {
        if (item.urlKey === 'pay_listing') {
          this.commonService.getConfiguredValues('LIST_URL,ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1,ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2,' 
        + 'ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3')
        .subscribe(resp => {
          if(resp && resp?.LIST_URL && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1
            && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2 && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3) {
              let activeTab = 0;
              if (instrumentVerifyFlag && modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3;
              } else if (instrumentVerifyFlag || modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2;
              } else {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1;
              }
            this.router.navigateByUrl(resp.LIST_URL+'?option=PAYMENTS&category=FCM&activeTab='
            +activeTab);
            }});
        } else if (item.urlKey === 'pay_listing_send') {
          this.commonService.getConfiguredValues('LIST_URL,ACTIVE_TAB_PENDING_SENDING_INDEX1,ACTIVE_TAB_PENDING_SENDING_INDEX2,'
        + 'ACTIVE_TAB_PENDING_SENDING_INDEX3,ACTIVE_TAB_PENDING_SENDING_INDEX4')
        .subscribe(resp => {
          if(resp && resp?.LIST_URL && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX1 && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX2 
            && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX3 && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX4) {
              let activeTab = 0;
              if (instrumentVerifyFlag && approvalFlag && modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX4;
              } else if ((instrumentVerifyFlag && approvalFlag) || (approvalFlag && modificationRequiredFlag) || 
              (instrumentVerifyFlag && modificationRequiredFlag)) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX3;
              } else if (instrumentVerifyFlag || approvalFlag || modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX2;
              } else {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX1;
              }
            this.router.navigateByUrl(resp.LIST_URL+'?option=PAYMENTS&category=FCM&activeTab='
            +activeTab);
          }});
        }else {
          this.commonService.redirectToLink(item.url);
        }
      } else {
        const urlContext = this.commonService.getContextPath();
        const dojoUrl = urlContext + this.fccGlobalConstantService.servletName + item.url;
        this.router.navigate([]).then(() => {
          window.open(dojoUrl, FccGlobalConstant.SELF);
        });
      }
    } else if (item.urlType === FccGlobalConstant.EXTERNAL) {
      if (item.securityType === FccGlobalConstant.SSO) {
        this.commonService.generateToken().subscribe(response => {
          if (response) {
            const ssoToken = response.SSOTOKEN;
            const queryParameter = item.queryParameter;
            const headerObject = {
              [queryParameter] : ssoToken
            };
            const headers = new HttpHeaders(headerObject);
            this.http.get<any>(item.url, { headers }).subscribe( () => {
              window.open(item.url, FccGlobalConstant.BLANK);
            },
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            (error) => {
              window.open(item.url, FccGlobalConstant.BLANK);
            }
            );
          }
        });
      }else {
        this.displayDialog = true;
        this.currentNudge = item;
      }
    } else if (item.urlType === FccGlobalConstant.IFRAME) {
      if (item.securityType === FccGlobalConstant.SSO) {
        this.commonService.iframeURL = item.url;
        this.commonService.deepLinkingQueryParameter = item.queryParameter;
        this.router.navigate(['/sso-deeplink-url']);
      } else{
        this.commonService.iframeURL = item.url;
        this.router.navigate(['/iframe']);
      }
    }
  }

  navigateToExternalUrl() {
    this.displayDialog = false;
    window.open(this.currentNudge.url, FccGlobalConstant.BLANK);
  }

  nudgeLength(nudges){
      const styles = {
    'justify-content': nudges?.length === 1 ? 'flex-start' : 'space-around'
    };
      return styles;
  }
}
