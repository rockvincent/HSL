import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { isDevMode } from "@angular/core";
import { CurrencyConversionService } from "../currency-conversion.service";
import { CurrencyConversionRequest } from "../../model/currency-conversion-request";
import { UserData } from "../../model/user-data";
import { ExchangeRateService } from "../exchange-rate.service";
import { ExchangeRateRequest } from "../../model/xch-rate-request";

describe ('CurrencyConversionService', () => {

    let exchangeRateRequestMock: ExchangeRateService;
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

        exchangeRateRequestMock = TestBed.inject(ExchangeRateService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should send post request', () => {
        const url = baseUrl + 'exchangeRates';
        
        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const exchangeReq = new ExchangeRateRequest();
        exchangeReq.fromCurrency = 'USD';
        exchangeReq.toCurrency = 'INR';

        const expectedResponse = { response: 'REST_API_SUCCESS', exchangeRatesResponseData: { buyTtRate: '23', 'sellTtRate': '25' } };

        exchangeRateRequestMock.getExchangeRate(url, exchangeReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

    it('It should fail with empty from currency field', () => {
        const url = baseUrl + 'exchangeRates';
        
        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const exchangeReq = new ExchangeRateRequest();
        exchangeReq.fromCurrency = '';
        exchangeReq.toCurrency = 'INR';

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "response": "REST_API_FAILED",
            "errorMessage": "CURRENCY_NOT_FOUND"
        };

        exchangeRateRequestMock.getExchangeRate(url, exchangeReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

    it('It should fail with empty to currency field', () => {
        const url = baseUrl + 'exchangeRates';
        
        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const exchangeReq = new ExchangeRateRequest();
        exchangeReq.fromCurrency = 'USD';
        exchangeReq.toCurrency = '';

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "response": "REST_API_FAILED",
            "errorMessage": "CURRENCY_NOT_FOUND"
        };

        exchangeRateRequestMock.getExchangeRate(url, exchangeReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

    it('It should fail with all empty fields', () => {
        const url = baseUrl + 'exchangeRates';
        
        const userData = new UserData();
        userData.username = 'ABC';
        userData.company = 'ORACLE';
        userData.userSelectedLanguage = 'en';

        const exchangeReq = new ExchangeRateRequest();
        exchangeReq.fromCurrency = '';
        exchangeReq.toCurrency = '';

        const expectedResponse = {
            "fromCurrency": null,
            "fromCurrencyPrincipalCountry": null,
            "toCurrency": null,
            "toCurrencyPrincipalCountry": null,
            "response": "REST_API_FAILED",
            "errorMessage": "CURRENCY_NOT_FOUND"
        };

        exchangeRateRequestMock.getExchangeRate(url, exchangeReq).subscribe(response => {
            expect(response).toEqual(expectedResponse);
        });

        const req = httpTestingController.expectOne(url);
        expect(req.request.method).toBe('POST');
        req.flush(expectedResponse);
    });

});