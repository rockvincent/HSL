import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { FccGlobalConstantService } from '../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../common/services/common.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StaticDataService {

  contentType = 'Content-Type';
  protected submitPayload: any;
  protected submitUrl: string;

  closeDialogBox$ = new BehaviorSubject(false);

   
  constructor(protected commonService: CommonService, protected fccGlobalConstantService: FccGlobalConstantService,
    protected http: HttpClient,
    protected router: Router, ) { }

  redirectToDashBorad() {
   if (!this.commonService.getEnableUxAddOn()) {
            const dontShowRouter = 'dontShowRouter';
            let homeDojoUrl = '';
            if (!this.commonService.getEnableUxAddOn() && window[dontShowRouter] && window[dontShowRouter] === true) {
              homeDojoUrl = this.fccGlobalConstantService.contextPath;
              homeDojoUrl = homeDojoUrl + this.fccGlobalConstantService.servletName;
              homeDojoUrl = homeDojoUrl + '/screen?classicUXHome=true';
              window.open(homeDojoUrl, '_self');
            }
          } else {
            this.commonService.getDashboardUrl();
            this.router.navigate([this.commonService.globalDashboardUrl]);
          }
  }

  closeDialogBox() {
    this.closeDialogBox$.next(true);
  }

  isParamValid(param: any) {
    let isParamValid = false;
    if (param !== undefined && param !== null && param !== '') {
      isParamValid = true;
    }
    return isParamValid;
  }

  getHeader(option: string, operation: string) :string {
    let headerName: string;
    if (option) {
      headerName = option.concat((operation ? operation : ''));
    }
    return headerName;
  }

  handleSubmit(requestObject: any, option: any, operation: any)
  {
    this.submitPayload = requestObject;
    this.submitUrl = this.getSubmitUrlFromParams(option,operation);
    this.commonService.openStaticDataConfDilog$.next(true);
  }

  getSubmitUrlFromParams(option: any, operation: any): string {
    let submitUrlKey = '';
    let submitUrl = '';
    if(option) {
      submitUrlKey = option;
      if(operation)
      {
        submitUrlKey = submitUrlKey + "_" + operation;
      }
    }
    switch(submitUrlKey) {
      case 'calendarEvents_CREATE': 
                 submitUrl = 'calendarEvents/saveEvent';
    }
    return submitUrl;
  }

  submitForm() {
    this.dynamicAPiCall().subscribe(response => {
      this.closeDialogBox();
      if(response){
        response[FccGlobalConstant.CATEGORY] = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
        response[FccGlobalConstant.OPTION] = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
        this.router.navigate(['/submit'], { skipLocationChange: false, state: { response: JSON.stringify(response) } });
      }
    });
  }



  dynamicAPiCall() {
    const headerObj = {};
    headerObj[this.contentType] = FccGlobalConstant.APP_JSON;
    const headers = new HttpHeaders(headerObj);
    const completePath = this.fccGlobalConstantService.baseUrl + this.submitUrl;
    return this.http.post<any>(completePath, this.submitPayload, { headers });
  }


}
