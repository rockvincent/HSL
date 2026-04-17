import { Injectable } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { HttpHeaders, HttpClient, HttpParams } from '@angular/common/http';
import { FccGlobalConstantService } from '../core/fcc-global-constant.service';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { debounceTime, shareReplay, switchMap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class TransactionDetailService {

  bkSummarySub$: Subscription;
  eligibleSub$: Subscription;
  constructor(protected http: HttpClient, public fccGlobalConstantService: FccGlobalConstantService) {}

    public fetchTransactionDetails(id: string, productCode?: string, isTemplate = false, 
      subProductCode?: string, isRefId = false, auditRequired = 'Y', isDuplicateCheck = false): Observable<any> {
      let headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      if (isDuplicateCheck) {
        headers = headers.append('duplicate-call', 'true');
      } else {
        headers = headers.append('duplicate-call', 'false');
      }
      let reqUrl: string;
      const url = this.fccGlobalConstantService.getTransactionDetails;
      const typeOfId = isTemplate ? 'templateId' : 'eventId';
      if (isTemplate) {
        id = btoa(id);
      }
      if (productCode && subProductCode && !isRefId) {
        reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
      } else if (productCode && !isRefId) {
        reqUrl = `${url}?${typeOfId}=${id}&productCode=${productCode}`; }
         else if (id === null){
          return;
      } else if (productCode && subProductCode && isRefId) {
        reqUrl = `${url}?refId=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
      } else {
        reqUrl = `${url}?refId=${id}`;
      }
      reqUrl = `${reqUrl}&auditRequired=${auditRequired}`;
      if (isDuplicateCheck) {
        return of(null).pipe(
          switchMap(() => this.http.get<any>(reqUrl, { headers, observe: 'response' }))
        );
      }
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
      }

      public fetchBatchTransactionDetails(ids: any, productCode?: string, subProductCode?: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
        const params = new HttpParams().append('eventIds', ids);
        const url = this.fccGlobalConstantService.getBatchTransactionDetails;
        let reqUrl = `${url}?productCode=${productCode}`;
        if(subProductCode){
          reqUrl += `&subProductCode=${subProductCode}`;
        }
        return this.http.get<any>(reqUrl, { headers, params , observe: 'response' });
        }

    public getExcludedFieldsNdSections(productCode?: string, subProductCode?: string) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON, 'cache-request': 'true' });
      let reqUrl: string;
      const url = this.fccGlobalConstantService.getExcludedFieldsNdSections;
      if (productCode && subProductCode) {
        reqUrl = `${url}?productCode=${productCode}&SubProductCode=${subProductCode}`;
      } else if (productCode) {
        reqUrl = `${url}?productCode=${productCode}`;
      }
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }

    public fetchBankTemplateDetails(productCode: string, requestParams: any) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      let featureId: any;
      if (productCode === 'BG') {
        featureId = btoa(requestParams.FEATUREID);
      } else {
        featureId = requestParams.FEATUREID;
      }
      const reqUrl = `${this.fccGlobalConstantService.getBankTemplateDetails}?productCode=${productCode}`+
      `&featureid=${featureId}&companyid=${requestParams.COMPANYID}`;
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }
    public downloadEditor(params) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      return this.http.post(this.fccGlobalConstantService.downloadSpecimenEditor, params, {
        headers,
        responseType: "blob",
        observe: "response",
      });
    }
    public downloadUndertakingSpecimenEditor(params): Observable<any> {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON, 'Access-Control-Allow-Origin': '*' });
      return this.http.post(this.fccGlobalConstantService.downloadUndertakingSpecimenEditor, params,
        { headers, responseType: 'blob', observe: 'response' });
    }

    public getBulkTransactionSummary(bulkRefId: string, bulkTnxId: any, productCode: string) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      const url = this.fccGlobalConstantService.getBulkTransactionSummary;
      const reqUrl = `${url}?bulkRefId=${bulkRefId}&bulkTnxId=${bulkTnxId}&productCode=${productCode}`;

      return this.http.get<any>(reqUrl, { headers, observe: 'response' }).pipe(
        shareReplay({ refCount: true, bufferSize: FccGlobalConstant.CACHE_BUFFER_SIZE })
      );
    }

    public getEligibleBulks(childSubProductCode, bkType, applicantAccNo, entity, valueDate,bkRefId) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      const url = this.fccGlobalConstantService.getEligibleBulks;
      const reqUrl = `${url}?childSubProductCode=${childSubProductCode}&bkType=${bkType}&applicantAccNo=${applicantAccNo}`+
      `&entity=${entity}&valueDate=${valueDate}&bkRefId=${bkRefId}`;
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }

    public getFileUploadBulkDetails(refId, tnxId, status) {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      const url = this.fccGlobalConstantService.getFileUploadBulkDetails;
      const reqUrl = `${url}?refId=${refId}&tnxId=${tnxId}&status=${status}`;
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
    }

    public fetchMetrolineDetails(id: string, productCode?: string, subProductCode?: string): Observable<any> {
      const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
      let reqUrl: string;
      const url = this.fccGlobalConstantService.getMetrolineDetails;
      if (productCode && subProductCode) {
        reqUrl = `${url}?refId=${id}&productCode=${productCode}&subProductCode=${subProductCode}`;
      } else if (productCode) {
        reqUrl = `${url}?refId=${id}&productCode=${productCode}`; 
      } else {
        reqUrl = `${url}?refId=${id}`;
      }
      return this.http.get<any>(reqUrl, { headers, observe: 'response' });
      }

}
