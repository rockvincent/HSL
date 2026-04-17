import { MockBuilder, MockInstance, MockProvider, MockRender, ngMocks } from 'ng-mocks';
import { Interceptor } from './Interceptor';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule, HttpEvent, HttpHandler, HttpHeaders, HttpRequest, HttpResponse } from '@angular/common/http';
import { CommonService } from './common/services/common.service';
import { Observable, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('Interceptor', () => {
    let commonService: CommonService;
    let http: HttpClient;
    let httpMock: HttpTestingController;
    beforeEach(() => MockBuilder(Interceptor).mock(HttpClientModule)); 
    MockInstance(CommonService, () => ({ interceptorRetry: 0 }));

    let interceptor: Interceptor; 
    beforeEach(() => { 
        interceptor = MockRender(Interceptor).point.componentInstance;
        
        commonService = TestBed.inject(CommonService);
        // http = TestBed.inject(HttpClient);
        // httpMock = TestBed.inject(HttpTestingController);
        interceptor = TestBed.inject(Interceptor);
    });

    afterEach(() => {
        MockInstance.restore();
      });

     
        //Header object with properties.
        const obj = {};
        obj['Content-Type'] = 'application/json';
        obj['cache-request'] = 'false';
        obj['normalizedNames'] = '{}';
        obj['lazyUpdate'] = '{}';
        const headers = new HttpHeaders(obj);

        const request = ngMocks.stub(HttpRequest.prototype, { url: '/test', method:'GET',body: { captcha: 'test' },headers });
        const handler = ngMocks.stub(HttpHandler.prototype, 
        { handle: () => of(new HttpResponse({ status: 200,url: '/test',statusText: 'OK',headers })) });

        it('should reset the interceptorRetry value if the request body has captcha', () => {      
            //changing interceptorRetry value
            commonService.interceptorRetry = 1;
            //call intercept handler with mocked request and responce handler 
            interceptor.intercept(request, handler).subscribe((res)=>{
                //console.log("responce",res);
            });
            //validating the interceptorRetry value.
            expect(commonService.interceptorRetry).toBe(0); 
        }); 
        
        it('Should be valid GET request', () => {
            let responce:Observable<HttpEvent<any>> ;
            //call intercept handler with mocked request and responce handler 
            interceptor.intercept(request, handler).subscribe((res)=>{
                 // @ts-expect-error: - responce
                responce = res.status;
            });
            //validating the get responce status value.
            expect(responce).toBe(200); 
        });

        it('Set cache-request to GET request', () => {
            obj['cache-request'] = 'true';
            const headers = new HttpHeaders(obj);
            const request = ngMocks.stub(HttpRequest.prototype, { url: '/test/Caching', method:'GET',body: { captcha: 'test' },headers });
            const handler = ngMocks.stub(HttpHandler.prototype, 
            { handle: () => of(new HttpResponse({ status: 200,url: '/test/Caching',statusText: 'OK',headers })) });

            let responce:Observable<HttpEvent<any>> ;
            //call intercept handler with mocked request and responce handler 
            interceptor.intercept(request, handler);
            // interceptor.intercept(request, handler).subscribe((res)=>{
            //      // @ts-ignore - responce
            //     responce = res.status;
            // });
            //validating the get responce status value.
            //expect(responce).toBe(200); 
        });


        it('Post request should be valid', () => {
          const headers = new HttpHeaders(obj);
          const request = ngMocks.stub(HttpRequest.prototype, { url: '/test/Caching', method:'POST',body: { "user":'FCC' },headers });
          const handler = ngMocks.stub(HttpHandler.prototype, 
          { handle: () => of(new HttpResponse({ status: 200,url: '/test/Caching',statusText: 'OK',headers })) });

          let responce:Observable<HttpEvent<any>> ;
          //call intercept handler with mocked request and responce handler 
          interceptor.intercept(request, handler).subscribe((res)=>{
               // @ts-expect-error: - responce
              responce = res.status;
          });
          //validating the POST responce status value.
          expect(responce).toBe(200); 
      });
        
        
});