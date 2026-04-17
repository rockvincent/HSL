import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { TranslateTestingModule } from "ngx-translate-testing";
import { isDevMode } from "@angular/core";
import { CurrencyConversionService } from "../currency-conversion.service";
import { CurrencyConversionRequest } from "../../model/currency-conversion-request";
import { UserData } from "../../model/user-data";


describe ('CurrencyConversionService', () => {

    let conversionService: CurrencyConversionService;
    let httpTestingController: HttpTestingController;
    const contextPath = isDevMode() ? '' : window['CONTEXT_PATH'];
    const servletName = isDevMode() ? '/portal' : window['SERVLET_NAME'];
    const restServletName = isDevMode() ? '/restportal': window['RESTPORTAL_NAME'];
    const baseUrl: string = contextPath+ restServletName + '/';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [CurrencyConversionService]
        });

        conversionService = TestBed.inject(CurrencyConversionService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should give converted amount', () => {
        const url = baseUrl + 'convertCurrency';

        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const curConvReq = new CurrencyConversionRequest();
        curConvReq.fromCurrency = 'USD';
        curConvReq.toCurrency = 'INR';
        curConvReq.fromCurrencyAmount = '1';
        curConvReq.userData = userData;

        const expectedResponse = { 
            "fromCurrency": "USD",
            "fromCurrencyPrincipalCountry": "US",
            "toCurrency": "INR",
            "toCurrencyPrincipalCountry": "IN",
            "toCurrencyAmount": "83.00",
            "response": "REST_API_SUCCESS",
            "errorMessage": null
        };

        conversionService.getConversion(url, curConvReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

    it('It should fail with empty toCurrencyAmount Field.', () => {
        const url = baseUrl + 'convertCurrency';

        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const curConvReq = new CurrencyConversionRequest();
        curConvReq.fromCurrency = 'USD';
        curConvReq.toCurrency = 'INR';
        curConvReq.fromCurrencyAmount = '';
        curConvReq.userData = userData;

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "toCurrencyAmount": null,
            "response": "REST_API_FAILED",
            "errorMessage": "INVALID_INPUT_FORMAT"
        };

        conversionService.getConversion(url, curConvReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

    it('It should fail with empty fromCurrency Field', () => {
        const url = baseUrl + 'convertCurrency';

        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const curConvReq = new CurrencyConversionRequest();
        curConvReq.fromCurrency = '';
        curConvReq.toCurrency = 'INR';
        curConvReq.fromCurrencyAmount = '1';
        curConvReq.userData = userData;

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "toCurrencyAmount": null,
            "response": "REST_API_FAILED",
            "errorMessage": "CURRENCY_NOT_FOUND"
        };

        conversionService.getConversion(url, curConvReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });
   
    it('It should fail with all empty fields', () => {
        const url = baseUrl + 'convertCurrency';

        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const curConvReq = new CurrencyConversionRequest();
        curConvReq.fromCurrency = '';
        curConvReq.toCurrency = '';
        curConvReq.fromCurrencyAmount = '';
        curConvReq.userData = userData;

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "toCurrencyAmount": null,
            "response": "REST_API_FAILED",
            "errorMessage": "CURRENCY_NOT_FOUND"
        };

        conversionService.getConversion(url, curConvReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

});