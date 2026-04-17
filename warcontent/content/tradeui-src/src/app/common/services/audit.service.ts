import { Observable } from 'rxjs';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CommonService } from './common.service';
import { URLConstants } from './../urlConstants';

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  contextPath:any;
  path:any;
  constructor(public http: HttpClient, public commonService: CommonService) { 
    this.contextPath = this.commonService.getContextPath();
    this.path = this.contextPath + URLConstants.AUDIT;
  }

  audit(): Observable<any> {
    const headers = new HttpHeaders({'Content-Type': 'application/json'});
    const requestPayload = {};
    return this.http.post<any>(this.path, requestPayload, {headers});
  }
}
