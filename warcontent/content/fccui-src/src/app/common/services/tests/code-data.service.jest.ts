import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { CodeDataService } from "../code-data.service";
import { TranslateCompiler, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { FCCFormGroup } from "../../../base/model/fcc-control.model";
import { DropdownFormControl } from "../../../base/model/form-controls.model";
import { FccGlobalConstant } from "../../core/fcc-global-constants";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { HttpClient, HttpClientModule } from "@angular/common/http";
import { TranslateHttpLoader } from "@ngx-translate/http-loader";
import { TranslateTestingModule } from "ngx-translate-testing";
import { TranslateModule, TranslateFakeCompiler } from '@ngx-translate/core';
import { FccGlobalConstantService } from "../../core/fcc-global-constant.service";
import { from, of } from "rxjs";
import { CommonService } from "../common.service";
import { isDevMode } from "@angular/core";

export function createTranslateLoader(http: HttpClient) {
    return new TranslateHttpLoader(http, '../../../../assets/i18n/', '.json');
}

describe ('CodeDataService', () => {
    let codeDataService: CodeDataService;
    let mockFormWithNoOption: any;
    let translateService: TranslateService;
    let fakeCommonService: any;

    const contextPath = isDevMode() ? '' : window['CONTEXT_PATH'];
    const servletName = isDevMode() ? '/portal' : window['SERVLET_NAME'];
    const restServletName = isDevMode() ? '/restportal': window['RESTPORTAL_NAME'];
    const baseUrl: string = contextPath+ restServletName + '/';
  

    beforeEach(async () => {
        // Mock Service
      fakeCommonService = {
        getCodeDataDetails: jest.fn(),
        getPackagesValues: jest.fn()

      };

      await TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule, 
                HttpClientModule,
                TranslateTestingModule.withTranslations('en', { topic: 'Topic' }),
                TranslateModule.forRoot({
                    loader: {
                        provide: TranslateLoader,
                        useFactory: createTranslateLoader,
                        deps: [HttpClient] },
                    compiler: {
                    provide: TranslateCompiler,
                    useClass: TranslateFakeCompiler }
                })
            ],
            providers: [
                FccGlobalConstantService,
                CodeDataService,
                TranslateService,
                { provide: CommonService, useValue: fakeCommonService }
            ],
       }).compileComponents();
       
       translateService = TestBed.inject(TranslateService);
       codeDataService = TestBed.inject(CodeDataService);
    });

    afterEach(() => {
        // Clear the local storage
        localStorage.clear();
    });

    it('it should read data from DB when control option length is 0', () => {
        const codeID = 'P321';
        const productCode = 'SE';
        const subProductCode = '*';
        const elementID = 'topic';

        mockFormWithNoOption = new FCCFormGroup({
            topic: new DropdownFormControl('topic', '', translateService, {
                label: 'topic',
                options: [],
                key: 'topic',
                styleClass: ['fcc-ui-dropdown'],
                rendered: true,
                layoutClass: 'p-col-7 accountNoLayout',
              })
           });
        
        localStorage.setItem('language', 'en');
        const expectedResp = [{ "label": "Token Request", "value": "5", "id": "topic_5" },
                              { "label": "Requests for Document", "value": "3", "id": "topic_3" },
                              { "label": "Customer Technical Support", "value": "2", "id": "topic_2" },
                              { "label": "Customer Service Enquiry", "value": "1", "id": "topic_1" },
                              { "label": "Change of Address", "value": "4", "id": "topic_4" }];

        const fakeGetCodeDetailsResp = getMockCodeDataDetailsResponse();
        fakeCommonService.getCodeDataDetails.mockImplementation(() => of(fakeGetCodeDetailsResp));

        fakeCommonService.isNonEmptyValue = function isNonEmptyValue() {
            return true;
        };
        
        const resp = codeDataService.getCodeData(codeID, productCode, subProductCode, mockFormWithNoOption, elementID);
        expect(resp).toEqual(expectedResp);
    });

    it('it shoud give data by from control option when option array length is non zero', () => {
        const codeID = 'P812';
        const productCode = 'SE';
        const subProductCode = '*';
        const elementID = 'subTopic';
        
        const mockForm = new FCCFormGroup({
            subTopic: new DropdownFormControl('subTopic', '', translateService, {
                label: 'subTopic',
                options: [
                    { "label": "Product Information", "value": "1", "id": "P812" },
                    { "label": "Product Information", "value": "2", "id": "P812" },
                    { "label": "Product Information", "value": "3", "id": "P812" },
                    { "label": "Product Information", "value": "4", "id": "P812" },
                    { "label": "Product Information", "value": "5", "id": "P812" },
                    { "label": "Product Information", "value": "6", "id": "P812" },
                    { "label": "Product Information", "value": "7", "id": "P812" },
                    { "label": "Product Information", "value": "8", "id": "P812" },
                    { "label": "Product Information", "value": "9", "id": "P812" },
                    { "label": "Product Information", "value": "10", "id": "P812" },
                    { "label": "Product Information", "value": "11", "id": "P812" },
                    { "label": "Product Information", "value": "12", "id": "P812" },
                    { "label": "Product Information", "value": "13", "id": "P812" },
                    { "label": "Product Information", "value": "14", "id": "P812" },
                    { "label": "Product Information", "value": "15", "id": "P812" },                    
                ],
                key: 'subTopic',
                styleClass: ['fcc-ui-dropdown'],
                rendered: true,
                layoutClass: 'p-col-7 accountNoLayout',
              })
           });

           const expectedValue = [
                                    { "label": "Product Information", "value": "1", "id": "P812" },
                                    { "label": "Product Information", "value": "2", "id": "P812" },
                                    { "label": "Product Information", "value": "3", "id": "P812" },
                                    { "label": "Product Information", "value": "4", "id": "P812" },
                                    { "label": "Product Information", "value": "5", "id": "P812" },
                                    { "label": "Product Information", "value": "6", "id": "P812" },
                                    { "label": "Product Information", "value": "7", "id": "P812" },
                                    { "label": "Product Information", "value": "8", "id": "P812" },
                                    { "label": "Product Information", "value": "9", "id": "P812" },
                                    { "label": "Product Information", "value": "10", "id": "P812" },
                                    { "label": "Product Information", "value": "11", "id": "P812" },
                                    { "label": "Product Information", "value": "12", "id": "P812" },
                                    { "label": "Product Information", "value": "13", "id": "P812" },
                                    { "label": "Product Information", "value": "14", "id": "P812" },
                                    { "label": "Product Information", "value": "15", "id": "P812" }
                                 ];

        const response = codeDataService.getCodeData(codeID, productCode, subProductCode, mockForm, elementID);
        expect(expectedValue).toEqual(response);
    });

    // Test Case for code data service getCodeDataWithEmptyVal method
    it('should should give event data array with empty value', () => {
        const codeID = 'C012';
        const productCode = '*';
        const subProductCode = '*';
        const elementID = 'applicableRulesOptions';

        const mockForm = new FCCFormGroup({
            applicableRulesOptions: new DropdownFormControl('applicableRulesOptions', '', translateService, {
                label: 'applicableRulesOptions',
                options: [],
                key: 'applicableRulesOptions',
                styleClass: ['fcc-ui-dropdown'],
                rendered: true,
                layoutClass: 'p-col-7 accountNoLayout',
              })
           });
        
        localStorage.setItem('language', 'en');
        const fakeGetCodeDetailsResp = getFakeCodeDataResponseForGetCodeWithEmptyValue();
        fakeCommonService.getCodeDataDetails.mockImplementation(() => of(fakeGetCodeDetailsResp));
       
        const expectedReponse = [
            { "label": "", "value": "", "id": "" },
            { "label": "URDG", "value": "06", "id": "applicableRulesOptions_06" },
            { "label": "UCPURR LATEST VERSION", "value": "05", "id": "applicableRulesOptions_05" },
            { "label": "UCP LATEST VERSION", "value": "04", "id": "applicableRulesOptions_04" },
            { "label": "OTHER", "value": "99", "id": "applicableRulesOptions_99" },
            { "label": "NONE", "value": "09", "id": "applicableRulesOptions_09" },
            { "label": "ISPR", "value": "07", "id": "applicableRulesOptions_07" },
            { "label": "ISP LATEST VERSION", "value": "03", "id": "applicableRulesOptions_03" },
            { "label": "EUCPURR LATEST VERSION", "value": "02", "id": "applicableRulesOptions_02" },
            { "label": "EUCP LATEST VERSION", "value": "01", "id": "applicableRulesOptions_01" }
        ];

        const response = codeDataService.getCodeDataWithEmptyVal(codeID, productCode, subProductCode, mockForm, elementID);
        expect(expectedReponse).toMatchObject(response);
    });

    it('it should give data from form control options with empty value', () => {
        const codeID = 'C012';
        const productCode = '*';
        const subProductCode = '*';
        const elementID = 'applicableRulesOptions';

        const expectedResp = [
            { "label": "URDG", "value": "06", "id": "applicableRulesOptions_06" },
            { "label": "UCPURR LATEST VERSION", "value": "05", "id": "applicableRulesOptions_05" },
            { "label": "UCP LATEST VERSION", "value": "04", "id": "applicableRulesOptions_04" },
            { "label": "OTHER", "value": "99", "id": "applicableRulesOptions_99" },
            { "label": "NONE", "value": "09", "id": "applicableRulesOptions_09" },
            { "label": "ISPR", "value": "07", "id": "applicableRulesOptions_07" },
            { "label": "ISP LATEST VERSION", "value": "03", "id": "applicableRulesOptions_03" },
            { "label": "EUCPURR LATEST VERSION", "value": "02", "id": "applicableRulesOptions_02" },
            { "label": "EUCP LATEST VERSION", "value": "01", "id": "applicableRulesOptions_01" }
        ];

        const mockForm = new FCCFormGroup({
            applicableRulesOptions: new DropdownFormControl('applicableRulesOptions', '', translateService, {
                label: 'applicableRulesOptions',
                options: [ 
                        { "label": "URDG", "value": "06", "id": "applicableRulesOptions_06" },
                        { "label": "UCPURR LATEST VERSION", "value": "05", "id": "applicableRulesOptions_05" },
                        { "label": "UCP LATEST VERSION", "value": "04", "id": "applicableRulesOptions_04" },
                        { "label": "OTHER", "value": "99", "id": "applicableRulesOptions_99" },
                        { "label": "NONE", "value": "09", "id": "applicableRulesOptions_09" },
                        { "label": "ISPR", "value": "07", "id": "applicableRulesOptions_07" },
                        { "label": "ISP LATEST VERSION", "value": "03", "id": "applicableRulesOptions_03" },
                        { "label": "EUCPURR LATEST VERSION", "value": "02", "id": "applicableRulesOptions_02" },
                        { "label": "EUCP LATEST VERSION", "value": "01", "id": "applicableRulesOptions_01" }
                ],
                key: 'applicableRulesOptions',
                styleClass: ['fcc-ui-dropdown'],
                rendered: true,
                layoutClass: 'p-col-7 accountNoLayout',
              })
           });
        
        const response = codeDataService.getCodeDataWithEmptyVal(codeID, productCode, subProductCode, mockForm, elementID);
        expect(response).toMatchObject(expectedResp);
    });

    // Test Case for code data service getPackages method

    /**
     * IMPORTANT
     *  Backend API not found for common service getPackagesValues method
     *  to reach 100% code coverage added below test case with sample response
     *  
    */
    it('confusion on this', () => {
        const fakeGetPackageValueResponse = { "body": [ { "mypdescription": "Test Desc","mypproduct": "Test product" } ] };
       
        fakeCommonService.getPackagesValues.mockImplementation(() => of(fakeGetPackageValueResponse));
       
        const expectedResponse = [ 
            { "label": "Test Desc", 
              "id": "Test product", 
              "value": { "label": "Test Desc","shortName": "Test Desc" } } ];
        const response = codeDataService.getPackages(true);
        expect(response).toMatchObject(expectedResponse);
    });
    

    /**
     * Fake respponse for common service getCodeDataDetails method
     * 
    */
    function getMockCodeDataDetailsResponse() {
        const t = {
            "headers": {
                "normalizedNames": {},
                "lazyUpdate": null
            },
            "status": 200,
            "statusText": "OK",
            "url": `${baseUrl}/restportal/codedata?CodeId=P321&ProductCode=SE&SubProductCode=*&Language=en`,
            "ok": true,
            "type": 4,
            "body": {
                "items": [
                    {
                        "value": "4",
                        "shortDesc": "change_of_address",
                        "longDesc": "Change of Address",
                        "productCode": "SE",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "P321",
                        "order": 0
                    },
                    {
                        "value": "1",
                        "shortDesc": "customer_service_enquiry",
                        "longDesc": "Customer Service Enquiry",
                        "productCode": "SE",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "P321",
                        "order": 0
                    },
                    {
                        "value": "2",
                        "shortDesc": "customer_technical_support",
                        "longDesc": "Customer Technical Support",
                        "productCode": "SE",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "P321",
                        "order": 0
                    },
                    {
                        "value": "3",
                        "shortDesc": "requests_for_document",
                        "longDesc": "Requests for Document",
                        "productCode": "SE",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "P321",
                        "order": 0
                    },
                    {
                        "value": "5",
                        "shortDesc": "token_request",
                        "longDesc": "Token Request",
                        "productCode": "SE",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "P321",
                        "order": 0
                    }
                ]
            }
        };

        return t;
    }

    /**
     * Fake response for Common Service getCodeDataDetails method
     * 
    */
    function getFakeCodeDataResponseForGetCodeWithEmptyValue() {
        const obj = {
            "headers": {
                "normalizedNames": {},
                "lazyUpdate": null
            },
            "status": 200,
            "statusText": "OK",
            "url": `${baseUrl}/restportal/codedata?CodeId=C012&ProductCode=*&SubProductCode=*&Language=en`,
            "ok": true,
            "type": 4,
            "body": {
                "items": [
                    {
                        "value": "01",
                        "shortDesc": "01",
                        "longDesc": "EUCP LATEST VERSION",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "02",
                        "shortDesc": "02",
                        "longDesc": "EUCPURR LATEST VERSION",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "03",
                        "shortDesc": "03",
                        "longDesc": "ISP LATEST VERSION",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "07",
                        "shortDesc": "07",
                        "longDesc": "ISPR",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "09",
                        "shortDesc": "09",
                        "longDesc": "NONE",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "99",
                        "shortDesc": "99",
                        "longDesc": "OTHER",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "04",
                        "shortDesc": "04",
                        "longDesc": "UCP LATEST VERSION",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "05",
                        "shortDesc": "05",
                        "longDesc": "UCPURR LATEST VERSION",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    },
                    {
                        "value": "06",
                        "shortDesc": "06",
                        "longDesc": "URDG",
                        "productCode": "*",
                        "subProductCode": "*",
                        "language": "en",
                        "codeId": "C012",
                        "order": 0
                    }
                ]
            }
        };

        return obj;
    }
});
