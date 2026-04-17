import { TestBed } from "@angular/core/testing";
import { TranslateCompiler, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { FCCFormControl, FCCFormGroup } from "../../../base/model/fcc-control.model";
import { InputTextControl, MatCheckboxFormControl, ViewModeControl } from "../../../base/model/form-controls.model";
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { HttpClient, HttpClientModule } from "@angular/common/http";
import { TranslateHttpLoader } from "@ngx-translate/http-loader";
import { TranslateTestingModule } from "ngx-translate-testing";
import { TranslateModule, TranslateFakeCompiler } from '@ngx-translate/core';
import { of } from "rxjs";
import { CommonService } from '../common.service';
import { StructuredAddressService } from "../../../corporate/common/services/structured-address.service";

export function createTranslateLoader(http: HttpClient) {
    return new TranslateHttpLoader(http, '../../../../assets/i18n/', '.json');
}

describe ('---Structured Address Service---', () => {
    let structuredAddressService: StructuredAddressService;
    let mockFormWithNoOption: any;
    let translateService: TranslateService;
    let fakeCommonService: any;
    const params = 'params';
    const rendered = 'rendered';
    const required = 'required';
    let control: FCCFormControl;

    beforeEach(async () => {
        // Mock Service
      fakeCommonService = {
        isnonBlankString: jest.fn(),
        isNonEmptyField: jest.fn(),
        isnonEMptyString: jest.fn(),
        decodeHtml: jest.fn(),
        isNonEmptyValue: jest.fn(),
        replacePhraseText: jest.fn(),
        loadDefaultConfiguration: jest.fn(),
        getQueryParametersFromKey: jest.fn(),
        validateProduct: jest.fn(),
        setMandatoryField: jest.fn()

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
                 StructuredAddressService,
                { provide: CommonService, useValue: fakeCommonService }
            ],
       }).compileComponents();

      translateService = TestBed.inject(TranslateService);
      structuredAddressService = TestBed.inject(StructuredAddressService);
      structuredAddressService.operation = '';
      structuredAddressService.newAddressFields = ['department', 'subDepartment', 'streetName', 'buildingNumber',
        'buildingName', 'floor', 'postBox', 'room', 'postCode', 'townName', 'townLocation',
        'districtName', 'countrySubDiv'];

      structuredAddressService.oldAddressFields = ['FirstAddress', 'SecondAddress', 'ThirdAddress', 'FourthAddress'];
      control = new InputTextControl('applicantclubbedAddress', null, translateService, {
        fixedHiddenFields: ["applicantFirstAddress", "applicantSecondAddress", "applicantThirdAddress", "applicantFourthAddress"],
        clubbedList: ['applicantFirstAddress', 'applicantSecondAddress', 'applicantThirdAddress', 'applicantFourthAddress'],
        prefix: "applicant"
      });
      fakeCommonService.isnonEMptyString = jest.fn().mockImplementation((fieldValue) =>
        fieldValue !== undefined && fieldValue !== null && fieldValue !== '');
      fakeCommonService.isnonBlankString = jest.fn().mockImplementation((fieldValue) => {
        if(typeof fieldValue === 'string' || fieldValue instanceof String) {
          return (fieldValue !== undefined && fieldValue !== null && fieldValue.trim() !== '');
        } else {
          return false;
        }
      });
       InitializeOptionalFieldMap();
    });

    afterEach(() => {
        jest.clearAllMocks();
        mockFormWithNoOption = undefined;
        structuredAddressService.isBank = false;
    });

/**
 * START: ---------------Test Case For enableOptionalCheckbox ---------------------
 *
 * ** */

    it("Test Case: Enable optional check box (Optional Fields Having value should set Value as 'Y')", () => {
        mockFormWithNoOption = new FCCFormGroup({
            applicantdepartment: new InputTextControl('applicantdepartment', 'department', translateService, {
                label: 'Department'
              }),
              applicantsubDepartment: new InputTextControl('applicantsubDepartment', '', translateService, {
                label: 'Sub Departmemnt'
              }),
              applicantbuildingNumber: new InputTextControl('applicantbuildingNumber', '', translateService, {
                label: 'Building Number'
              }),
              applicantbuildingName: new InputTextControl('applicantbuildingName', 'building name', translateService, {
                label: 'Building Name'
              }),
              applicantfloor: new InputTextControl('applicantfloor', 'floor', translateService, {
                label: 'Floor'
              }),
              applicantpostBox: new InputTextControl('applicantpostBox', '123456', translateService, {
                label: 'Post Box'
              }),
              applicantroom: new InputTextControl('applicantroom', '1234', translateService, {
                label: 'Room'
              }),
              applicanttownLocation: new InputTextControl('applicanttownLocation', 'Bengaluru', translateService, {
                label: 'Town Name'
              }),
              applicantoptionalCheckbox: new MatCheckboxFormControl('applicantoptionalCheckbox', 'N', translateService, {
                label: 'applicantoptionalCheckbox'
              })
           });

        // Mock Value
        fakeCommonService.isnonBlankString = jest.fn().mockReturnValue(true);

        structuredAddressService.enableOptionalCheckbox(mockFormWithNoOption, 'applicant');
        expect(mockFormWithNoOption.get('applicantoptionalCheckbox').value).toEqual('Y');

    });


    it("Test Case: Enable optional check box (Optional Fields donesn't having value should set Value as N)", () => {
        mockFormWithNoOption = new FCCFormGroup({
            applicantdepartment: new InputTextControl('applicantdepartment', '', translateService, {
                label: 'Department'
              }),
              applicantsubDepartment: new InputTextControl('applicantsubDepartment', '', translateService, {
                label: 'Sub Departmemnt'
              }),
              applicantbuildingNumber: new InputTextControl('applicantbuildingNumber', '', translateService, {
                label: 'Building Number'
              }),
              applicantbuildingName: new InputTextControl('applicantbuildingName', '', translateService, {
                label: 'Building Name'
              }),
              applicantfloor: new InputTextControl('applicantfloor', '', translateService, {
                label: 'Floor'
              }),
              applicantpostBox: new InputTextControl('applicantpostBox', '', translateService, {
                label: 'Post Box'
              }),
              applicantroom: new InputTextControl('applicantroom', '', translateService, {
                label: 'Room'
              }),
              applicanttownLocation: new InputTextControl('applicanttownLocation', '', translateService, {
                label: 'Town Name'
              }),
              applicantoptionalCheckbox: new MatCheckboxFormControl('applicantoptionalCheckbox', 'N', translateService, {
                label: 'applicantoptionalCheckbox'
              })
           });

           fakeCommonService.isnonBlankString = jest.fn().mockReturnValue(false);

        structuredAddressService.enableOptionalCheckbox(mockFormWithNoOption, 'applicant');
        expect(mockFormWithNoOption.get('applicantoptionalCheckbox').value).toEqual('N');
    });

/**
 * END: ---------------Test Case For enableOptionalCheckbox ---------------------
 *
 * ** */

/**
 * Start: -------------Test Case for method setFieldValue ------------------------
 *
 * **/

it('It should update field value', () => {
  mockFormWithNoOption = new FCCFormGroup({
    applicantdepartment: new InputTextControl('applicantdepartment', 'Department', translateService, {
        label: 'Department'
      }),
      applicantsubDepartment: new InputTextControl('applicantsubDepartment', 'Sub deot', translateService, {
        label: 'Sub Departmemnt'
      }),
      applicantbuildingNumber: new InputTextControl('applicantbuildingNumber', 'Building Number', translateService, {
        label: 'Building Number'
      }),
      applicantbuildingName: new InputTextControl('applicantbuildingName', 'Building Name', translateService, {
        label: 'Building Name'
      }),
      applicantfloor: new InputTextControl('applicantfloor', '', translateService, {
        label: 'Floor'
      }),
      applicantpostBox: new InputTextControl('applicantpostBox', '', translateService, {
        label: 'Post Box'
      }),
      applicantroom: new InputTextControl('applicantroom', '', translateService, {
        label: 'Room'
      }),
      applicanttownLocation: new InputTextControl('applicanttownLocation', 'Town Location', translateService, {
        label: 'Town Name'
      }),
      applicantoptionalCheckbox: new MatCheckboxFormControl('applicantoptionalCheckbox', 'N', translateService, {
        label: 'applicantoptionalCheckbox'
      })
   });

   const key = 'department';
   const addressJSON = {
      department: "department updated",
   };

   structuredAddressService.isBank = false;
   fakeCommonService.isNonEmptyField = jest.fn().mockReturnValue(true);
   fakeCommonService.isnonEMptyString = jest.fn().mockReturnValue(true);
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department updated');
   fakeCommonService.isNonEmptyValue = jest.fn().mockReturnValue(true);


   structuredAddressService.setFieldValue('applicantdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('applicantdepartment').value).toEqual('department updated');
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department updated');
});


it('It should replace phrase text for Bank selection', () => {
  mockFormWithNoOption = new FCCFormGroup({
    advisingBankdepartment: new InputTextControl('advisingBankdepartment', 'Department', translateService, {
        label: 'Department'
      }),
      advisingBanksubDepartment: new InputTextControl('advisingBanksubDepartment', 'Sub deot', translateService, {
        label: 'Sub Departmemnt'
      }),
      advisingBankbuildingNumber: new InputTextControl('advisingBankbuildingNumber', 'Building Number', translateService, {
        label: 'Building Number'
      }),
      advisingBankbuildingName: new InputTextControl('advisingBankbuildingName', 'Building Name', translateService, {
        label: 'Building Name'
      }),
      advisingBankfloor: new InputTextControl('advisingBankfloor', '', translateService, {
        label: 'Floor'
      }),
      advisingBankpostBox: new InputTextControl('advisingBankpostBox', '', translateService, {
        label: 'Post Box'
      }),
      advisingBankroom: new InputTextControl('advisingBankroom', '', translateService, {
        label: 'Room'
      }),
      advisingBanktownLocation: new InputTextControl('advisingBanktownLocation', 'Town Location', translateService, {
        label: 'Town Name'
      }),
      advisingBankoptionalCheckbox: new MatCheckboxFormControl('advisingBankoptionalCheckbox', 'N', translateService, {
        label: 'applicantoptionalCheckbox'
      })
   });

   const key = 'department';
   const addressJSON = {
      department: "department updated \\n",
   };

   structuredAddressService.isBank = true;
   fakeCommonService.isNonEmptyField = jest.fn().mockReturnValue(true);
   fakeCommonService.isnonEMptyString = jest.fn().mockReturnValue(true);
   fakeCommonService.isNonEmptyValue = jest.fn().mockReturnValue(true);
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department updated &#10;');
   fakeCommonService.replacePhraseText = jest.fn().mockReturnValue("department updated &#10;");


   structuredAddressService.setFieldValue('advisingBankdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('advisingBankdepartment').value).toEqual('department updated &#10;');

   addressJSON.department = 'department\\\\\\\\';
   fakeCommonService.decodeHtml.mockClear();
   fakeCommonService.replacePhraseText.mockClear();
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department\\');
   fakeCommonService.replacePhraseText = jest.fn().mockReturnValue("department\\");


   structuredAddressService.setFieldValue('advisingBankdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('advisingBankdepartment').value).toEqual('department\\');

   addressJSON.department = 'department' + "'\\'" + '\\\\';
   fakeCommonService.decodeHtml.mockClear();
   fakeCommonService.replacePhraseText.mockClear();
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue("department''\\");
   fakeCommonService.replacePhraseText = jest.fn().mockReturnValue("department''\\");

   structuredAddressService.setFieldValue('advisingBankdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('advisingBankdepartment').value).toEqual("department''\\");

   // without phrase text
   addressJSON.department = 'department updated';
   fakeCommonService.decodeHtml.mockClear();
   fakeCommonService.replacePhraseText.mockClear();
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department updated');
   fakeCommonService.replacePhraseText = jest.fn().mockReturnValue('department updated');

   structuredAddressService.setFieldValue('advisingBankdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('advisingBankdepartment').value).toEqual('department updated');
});

// Negative Test Cases:
it('Should not do anything when field is not present', () => {
  mockFormWithNoOption = new FCCFormGroup({
    advisingBankdepartment: new InputTextControl('advisingBankdepartment', 'Department', translateService, {
        label: 'Department'
      })
   });

   const key = 'departmentTest';
   const addressJSON = {
      department: "department updated",
   };

   structuredAddressService.isBank = true;
   fakeCommonService.isNonEmptyField = jest.fn().mockReturnValue(false);
   fakeCommonService.isnonEMptyString = jest.fn().mockReturnValue(true);
   fakeCommonService.isNonEmptyValue = jest.fn().mockReturnValue(true);
   fakeCommonService.decodeHtml = jest.fn().mockReturnValue('department updated');
   fakeCommonService.replacePhraseText = jest.fn().mockReturnValue("department updated");


   structuredAddressService.setFieldValue('advisingBankdepartment', mockFormWithNoOption, key, addressJSON);
   expect(mockFormWithNoOption.get('advisingBankdepartment').value).toEqual('Department');
});

/**
 * END: -----------------Test Case for method setFieldValue ------------------------
 *
 * **/

/**
 * Start : -----------------Test Case for method handleMTMXAddressfields ------------------------
 *
 * **/

it('It should Hide Non-Mx fields, addValidators, add mandatory flag to fields as per configuration and display additional fields', () => {

  mockFormWithNoOption = new FCCFormGroup({
    advisingBankdepartment: new InputTextControl('advisingBankdepartment', 'Department', translateService, {
        label: 'Department',
        rendered: false,
        required: false,
        applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBanksubDepartment: new InputTextControl('advisingBanksubDepartment', 'Sub deot', translateService, {
        label: 'Sub Departmemnt',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankbuildingNumber: new InputTextControl('advisingBankbuildingNumber', 'Building Number', translateService, {
        label: 'Building Number',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankbuildingName: new InputTextControl('advisingBankbuildingName', 'Building Name', translateService, {
        label: 'Building Name',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankfloor: new InputTextControl('advisingBankfloor', '', translateService, {
        label: 'Floor',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankpostBox: new InputTextControl('advisingBankpostBox', '', translateService, {
        label: 'Post Box',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankroom: new InputTextControl('advisingBankroom', '', translateService, {
        label: 'Room',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBanktownLocation: new InputTextControl('advisingBanktownLocation', 'Town Location', translateService, {
        label: 'Town Name',
        rendered: false,
        required: false,
         applicableValidation: [
                {
                    "characterValidation": "Swift_X",
                    "messageKey": "invalidSwiftRegex",
                    "applicableProducts": [
                        "LC",
                        "SI",
                        "BG",
                        "FT",
                        "EL",
                        "SG"
                    ]
                }
            ]
      }),
      advisingBankoptionalCheckbox: new MatCheckboxFormControl('advisingBankoptionalCheckbox', 'Y', translateService, {
        label: 'applicantoptionalCheckbox'
      }),
      advisingBankFirstAddress: new InputTextControl('advisingBankFirstAddress', 'First Address', translateService, {
        label: 'First Name',
        required: true,
        rendered: true,
      }),
      advisingBankSecondAddress: new InputTextControl('advisingBankSecondAddress', 'Second Address', translateService, {
        label: 'Second Name',
        required: true,
        rendered: true
      }),
      advisingBankThirdAddress: new InputTextControl('advisingBankThirdAddress', 'Third Address', translateService, {
        label: 'Third Name',
        required: true,
        rendered: true
      }),
      advisingBankFourthAddress: new InputTextControl('advisingBankFourthAddress', 'Fourth Address', translateService, {
        label: 'Fourth Name',
        required: true,
        rendered: true
      }),
      advisingBankclubbedAddress: new InputTextControl('advisingBankclubbedAddress', 'Clubbed Address', translateService, {
        label: 'Fourth Name',
        required: true,
        rendered: true
      }),
      advisingBankcountry: new InputTextControl('advisingBankcountry', 'Country', translateService, {
        label: 'Country',
        rendered: true
      })

    });

    const prefix = 'advisingBank';
    const fakeGetCodeDetailsResp = getFakeConfiguration();
    fakeCommonService.loadDefaultConfiguration.mockImplementation(() => of(fakeGetCodeDetailsResp));
    // Query Parameters moxk implementation
    fakeCommonService.getQueryParametersFromKey.mockImplementation((arg) => {
      if (arg === 'option') {
        return '';
      } else if (arg === 'tnxTypeCode') {
        return '01';
      }
    });

    fakeCommonService.setMandatoryField = jest.fn();
    fakeCommonService.validateProduct = jest.fn().mockReturnValue(true);
    fakeCommonService.isnonBlankString = jest.fn().mockReturnValue(true);
    structuredAddressService.handleMTMXAddressfields(mockFormWithNoOption, prefix, 'LC', '01');

    // old Addresses should be hidden
    const firstAddressRequiredParam = mockFormWithNoOption.get('advisingBankFirstAddress')[params][required];
    const firstAddressRenderedParam = mockFormWithNoOption.get('advisingBankFirstAddress')[params][rendered];

    const secondAddressRequiredParam = mockFormWithNoOption.get('advisingBankSecondAddress')[params][required];
    const secondAddressRenderedParam = mockFormWithNoOption.get('advisingBankSecondAddress')[params][rendered];

    const thirdAddressRequiredParam = mockFormWithNoOption.get('advisingBankThirdAddress')[params][required];
    const thirdAddressRenderedParam = mockFormWithNoOption.get('advisingBankThirdAddress')[params][rendered];

    const fourthAddressRequiredParam = mockFormWithNoOption.get('advisingBankFourthAddress')[params][required];
    const fourthAddressRenderedParam = mockFormWithNoOption.get('advisingBankFourthAddress')[params][rendered];

    expect(firstAddressRequiredParam).toEqual(false);
    expect(firstAddressRenderedParam).toEqual(false);
    expect(secondAddressRequiredParam).toEqual(false);
    expect(secondAddressRenderedParam).toEqual(false);
    expect(thirdAddressRequiredParam).toEqual(false);
    expect(thirdAddressRenderedParam).toEqual(false);
    expect(fourthAddressRequiredParam).toEqual(false);
    expect(fourthAddressRenderedParam).toEqual(false);

    // TODO: Validator check
    // Toggle Default SNA Fields should be off
    expect(mockFormWithNoOption.get('advisingBankdepartment')[params][rendered]).toEqual(true);
    expect(mockFormWithNoOption.get('advisingBanksubDepartment')[params][rendered]).toEqual(true);
    expect(mockFormWithNoOption.get('advisingBankbuildingNumber')[params][rendered]).toEqual(true);
    expect(mockFormWithNoOption.get('advisingBankbuildingName')[params][rendered]).toEqual(true);

    // handleMandatoryFields
    expect(mockFormWithNoOption.get('advisingBankdepartment')[params][required]).toEqual(true);
    expect(mockFormWithNoOption.get('advisingBanksubDepartment')[params][required]).toEqual(true);


     // handle Additional Fields
     expect(mockFormWithNoOption.get('advisingBankfloor')[params][rendered]).toEqual(true);
     expect(mockFormWithNoOption.get('advisingBankpostBox')[params][rendered]).toEqual(true);
     expect(mockFormWithNoOption.get('advisingBankroom')[params][rendered]).toEqual(true);
     expect(mockFormWithNoOption.get('advisingBanktownLocation')[params][rendered]).toEqual(true);
});

 /**
 * End : -----------------Test Case for method handleMTMXAddressfields ------------------------
 *
 * **/


  describe('---getConditionToCheckIfDataPresent()---', () => {
    const control: FCCFormControl = new InputTextControl('advisingBankdepartment', 'IT', translateService, {
      label: 'Department',
      required: true,
      rendered: true
    });
    const viewControl = new ViewModeControl('advisingBankdepartment', 'IT', translateService, {
      label: 'Department',
      required: true,
      rendered: true
    });

    it('should return true if operation is PREVIEW', () => {
      structuredAddressService.operation = FccGlobalConstant.PREVIEW;
      const result = structuredAddressService.getConditionToCheckIfDataPresent(control, false);
      expect(result).toBe(true);
    });

    it('should return true if operation is LIST_INQUIRY', () => {
      structuredAddressService.operation = FccGlobalConstant.LIST_INQUIRY;
      const result = structuredAddressService.getConditionToCheckIfDataPresent(control, false);
      expect(result).toBe(true);
    });

    it('should return true if control is view-mode type', () => {
      const result = structuredAddressService.getConditionToCheckIfDataPresent(viewControl, false);
      expect(result).toBe(true);
    });

    it('should return true if it is master view', () => {
      const masterView = true;
      const result = structuredAddressService.getConditionToCheckIfDataPresent(control, masterView);
      expect(result).toBe(true);
    });

    it('should return false if operation is not PREVIEW, LIST_INQUIRY; not view-mode control and not master view', () => {
      const masterView = false;
      const result = structuredAddressService.getConditionToCheckIfDataPresent(control, masterView);
      expect(result).toBe(false);
    });
  });



  describe('---updateFixedHiddenFields()---', () => {
    let oldAddrPrefixedFields = [];
    let newAddrPrefixedFields = [];

    it('should update fixedHiddenFields with newAddressFields if hasData is false', () => {
      const hasData = false;
      newAddrPrefixedFields = structuredAddressService.newAddressFields.map(field => control[params].prefix + field);
      structuredAddressService.updateFixedHiddenFields(control, hasData);
      expect(control[params][FccGlobalConstant.FIXED_HIDDEN_FIELDS]).toEqual(newAddrPrefixedFields);

    });

    it('should update fixedHiddenFields with oldAddressFields if hasData is true', () => {
      const hasData = true;
      oldAddrPrefixedFields = structuredAddressService.oldAddressFields.map(field => control[params].prefix + field);
      structuredAddressService.updateFixedHiddenFields(control, hasData);
      expect(control[params][FccGlobalConstant.FIXED_HIDDEN_FIELDS]).toEqual(oldAddrPrefixedFields);
    });

    it('should not update fixedHiddenFields when prefix is empty', () => {
      const hasData = false;
      const control = new InputTextControl('applicantclubbedAddress', null, translateService, {
        fixedHiddenFields: ['applicantFirstAddress', 'applicantSecondAddress', 'applicantThirdAddress', 'applicantFourthAddress'],
        prefix: ''
      });
      newAddrPrefixedFields = structuredAddressService.newAddressFields.map(field => control[params].prefix + field);
      const currFixedHiddenFields = control[params][FccGlobalConstant.FIXED_HIDDEN_FIELDS];
      structuredAddressService.updateFixedHiddenFields(control, hasData);
      expect(control[params][FccGlobalConstant.FIXED_HIDDEN_FIELDS]).toEqual(currFixedHiddenFields);
    });
  });


  describe('---updateFieldsToBeHidden() & isNewAddressDataAvailable() & isNewAddressDataAvlForPDF()---', () => {
    const fieldsControl = {
      applicantdepartment : new InputTextControl('applicantdepartment', '', translateService, {}),
      applicantsubDepartment : new InputTextControl('applicantsubDepartment', null, translateService, {}),
      applicantbuildingNumber : new InputTextControl('applicantbuildingNumber', null, translateService, {}),
      applicantbuildingName : new InputTextControl('applicantbuildingName', '', translateService, {}),
      applicantfloor : new InputTextControl('applicantfloor', '5th', translateService, {}),
      applicantpostBox : new InputTextControl('applicantpostBox', null, translateService, {}),
      applicantroom : new InputTextControl('applicantroom', null, translateService, {}),
      applicanttownLocation : new InputTextControl('applicanttownLocation', null, translateService, {}),
    };

    const fieldsControlNoData = {
      applicantdepartment : new InputTextControl('applicantdepartment', '', translateService, {}),
      applicantsubDepartment : new InputTextControl('applicantsubDepartment', null, translateService, {}),
      applicantbuildingNumber : new InputTextControl('applicantbuildingNumber', null, translateService, {}),
      applicantbuildingName : new InputTextControl('applicantbuildingName', '', translateService, {}),
      applicantfloor : new InputTextControl('applicantfloor', '', translateService, {}),
      applicantpostBox : new InputTextControl('applicantpostBox', null, translateService, {}),
      applicantroom : new InputTextControl('applicantroom', null, translateService, {}),
      applicanttownLocation : new InputTextControl('applicanttownLocation', null, translateService, {}),
    };

    const fieldsControlMap = new Map([
      ['applicantdepartment', new InputTextControl('applicantdepartment', '', translateService, {})],
      ['applicantsubDepartment', new InputTextControl('applicantsubDepartment', '', translateService, {})],
      ['applicantbuildingNumber', new InputTextControl('applicantbuildingNumber', '123456', translateService, {})],
      ['applicantbuildingName', new InputTextControl('applicantbuildingName', '', translateService, {})],
      ['applicantfloor', new InputTextControl('applicantfloor', '', translateService, {})],
      ['applicantpostBox', new InputTextControl('applicantpostBox', '', translateService, {})],
      ['applicantroom', new InputTextControl('applicantroom', '', translateService, {})],
    ]);

    const fieldsControlMapNoData = new Map([
      ['applicantdepartment', new InputTextControl('applicantdepartment', null, translateService, {})],
      ['applicantsubDepartment', new InputTextControl('applicantsubDepartment', '', translateService, {})],
      ['applicantbuildingNumber', new InputTextControl('applicantbuildingNumber', '', translateService, {})],
      ['applicantbuildingName', new InputTextControl('applicantbuildingName', null, translateService, {})],
      ['applicantfloor', new InputTextControl('applicantfloor', '', translateService, {})],
      ['applicantpostBox', new InputTextControl('applicantpostBox', null, translateService, {})],
      ['applicantroom', new InputTextControl('applicantroom', null, translateService, {})],
    ]);

    it('should return false if prefix is empty', () => {
      const control = new InputTextControl('applicantclubbedAddress', null, translateService, {
        fixedHiddenFields: ['applicantFirstAddress', 'applicantSecondAddress', 'applicantThirdAddress', 'applicantFourthAddress'],
        prefix: ''
      });
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControl, false, false);
      expect(result).toBe(false);
    });

    it('should return true if any of the new address fields has value', () => {
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControl, false, false);
      expect(result).toBe(true);
    });

    it('should return false if none of the new address fields has value', () => {
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControlNoData, false, false);
      expect(result).toBe(false);
    });

    it('should return true if any of the new address fields has value for tabSectionControls', () => {
      const tabSectionControl = true;
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControlMap, tabSectionControl, false);
      expect(result).toBe(true);
    });

    it('should return true if any of the new address fields has value for accordionControls', () => {
      const accordianControl = true;
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControlMap, false, accordianControl);
      expect(result).toBe(true);
    });

    it('should return false if none of the new address fields has value for tabSectionControls', () => {
      const tabSectionControl = true;
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControlMapNoData, tabSectionControl, false);
      expect(result).toBe(false);
    });

    it('should return false if none of the new address fields has value for accordionControls', () => {
      const accordianControl = true;
      const result = structuredAddressService.isNewAddressDataAvailable(control, fieldsControlMapNoData, false, accordianControl);
      expect(result).toBe(false);
    });

    it('should return false if prefix is empty for PDF', () => {
      const control = new InputTextControl('applicantclubbedAddress', null, translateService, {
        fixedHiddenFields: ['applicantFirstAddress', 'applicantSecondAddress', 'applicantThirdAddress', 'applicantFourthAddress'],
        prefix: ''
      });
      const result = structuredAddressService.isNewAddressDataAvlForPDF(control, fieldsControlMap);
      expect(result).toBe(false);
    });

    it('should return false if fieldControlsMap is empty for PDF', () => {
      const emptyFieldsControlMap = new Map();
      const result = structuredAddressService.isNewAddressDataAvlForPDF(control, emptyFieldsControlMap);
      expect(result).toBe(false);
    });

    it('should return true if any of the new address fields has value for PDF', () => {
      const result = structuredAddressService.isNewAddressDataAvlForPDF(control, fieldsControlMap);
      expect(result).toBe(true);
    });

    it('should return false if none of the new address fields has value for PDF', () => {
      const result = structuredAddressService.isNewAddressDataAvlForPDF(control, fieldsControlMapNoData);
      expect(result).toBe(false);
    });

    it('should call isNewAddressDataAvlForPDF() and updateFixedHiddenFields() when isPdf is true', () => {
      const isPdf = true;
      const isNewAddressDataAvlForPDFSpy = jest.spyOn(structuredAddressService, 'isNewAddressDataAvlForPDF');
      const updateFixedHiddenFieldsSpy = jest.spyOn(structuredAddressService, 'updateFixedHiddenFields');
      structuredAddressService.updateFieldsToBeHidden(control, null, false, false, false, isPdf, fieldsControlMap);
      expect(isNewAddressDataAvlForPDFSpy).toHaveBeenCalledWith(control, fieldsControlMap);
      expect(updateFixedHiddenFieldsSpy).toHaveBeenCalled();
    });

    it('should call getConditionToCheckIfDataPresent when isPdf is false', () => {
      const isPdf = false;
      const getConditionToCheckIfDataPresentSpy = jest.spyOn(structuredAddressService, 'getConditionToCheckIfDataPresent');
      structuredAddressService.updateFieldsToBeHidden(control, fieldsControlMap, true, false, false, isPdf, null);
      expect(getConditionToCheckIfDataPresentSpy).toHaveBeenCalledWith(control, true);
    });

    it('should call isNewAddressDataAvailable and updateFixedHiddenFields ' +
    'when isPdf is false and getConditionToCheckIfDataPresent is true', () => {
      const isPdf = false;
      const isMasterView = false;
      const isTabSectionControl = true;
      const isAccordianlControl = false;
      jest.spyOn(structuredAddressService, 'getConditionToCheckIfDataPresent').mockReturnValue(true);
      const isNewAddressDataAvlSpy = jest.spyOn(structuredAddressService, 'isNewAddressDataAvailable');
      const updateFixedHiddenFieldsSpy = jest.spyOn(structuredAddressService, 'updateFixedHiddenFields');
      structuredAddressService.updateFieldsToBeHidden(control, fieldsControlMap,
        isMasterView, isTabSectionControl, isAccordianlControl, isPdf, null);
      expect(isNewAddressDataAvlSpy).toHaveBeenCalledWith(control, fieldsControlMap, isTabSectionControl, isAccordianlControl);
      expect(updateFixedHiddenFieldsSpy).toHaveBeenCalled();
    });

    it('should not call isNewAddressDataAvailable or updateFixedHiddenFields ' +
    'when isPdf is false and getConditionToCheckIfDataPresent is false', () => {
      const isPdf = false;
      const isMasterView = false;
      const isTabSectionControl = true;
      const isAccordianlControl = false;
      jest.spyOn(structuredAddressService, 'getConditionToCheckIfDataPresent').mockReturnValue(false);
      const isNewAddressDataAvlSpy = jest.spyOn(structuredAddressService, 'isNewAddressDataAvailable');
      const updateFixedHiddenFieldsSpy = jest.spyOn(structuredAddressService, 'updateFixedHiddenFields');
      structuredAddressService.updateFieldsToBeHidden(control, fieldsControlMap,
        isMasterView, isTabSectionControl, isAccordianlControl, isPdf, null);
      expect(isNewAddressDataAvlSpy).not.toHaveBeenCalled();
      expect(updateFixedHiddenFieldsSpy).not.toHaveBeenCalled();
    });

    it('should call markControlAsInvalidIfClubbedFieldisInvalid', () => {
      const isPdf = false;
      const isMasterView = false;
      const isTabSectionControl = true;
      const isAccordianlControl = false;
      const markControlAsInvalidIfClubbedFieldisInvalidSpy =
        jest.spyOn(structuredAddressService, 'markControlAsInvalidIfClubbedFieldisInvalid');
      structuredAddressService.updateFieldsToBeHidden(control, fieldsControlMap,
        isMasterView, isTabSectionControl, isAccordianlControl, isPdf, null);
      expect(markControlAsInvalidIfClubbedFieldisInvalidSpy).toHaveBeenCalled();
    });
  });


 /**
  *
  * START: --------------------- Test Case getClubbedData ------------------------------------
  *
 */
  it('It Shoudl give clubbed Address value', () => {
    mockFormWithNoOption = new FCCFormGroup({
      advisingBankdepartment: new InputTextControl('advisingBankdepartment', 'Department', translateService, {
          label: 'Department',
          rendered: false,
          required: false,
          applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBanksubDepartment: new InputTextControl('advisingBanksubDepartment', 'Sub dept', translateService, {
          label: 'Sub Departmemnt',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankbuildingNumber: new InputTextControl('advisingBankbuildingNumber', 'Building Number', translateService, {
          label: 'Building Number',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankbuildingName: new InputTextControl('advisingBankbuildingName', 'Building Name', translateService, {
          label: 'Building Name',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankfloor: new InputTextControl('advisingBankfloor', 'floor', translateService, {
          label: 'Floor',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankpostBox: new InputTextControl('advisingBankpostBox', 'post box', translateService, {
          label: 'Post Box',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankroom: new InputTextControl('advisingBankroom', '', translateService, {
          label: 'Room',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBanktownLocation: new InputTextControl('advisingBanktownLocation', 'Town Location', translateService, {
          label: 'Town Name',
          rendered: false,
          required: false,
           applicableValidation: [
                  {
                      "characterValidation": "Swift_X",
                      "messageKey": "invalidSwiftRegex",
                      "applicableProducts": [
                          "LC",
                          "SI",
                          "BG",
                          "FT",
                          "EL",
                          "SG"
                      ]
                  }
              ]
        }),
        advisingBankoptionalCheckbox: new MatCheckboxFormControl('advisingBankoptionalCheckbox', 'Y', translateService, {
          label: 'applicantoptionalCheckbox'
        })
      });

      fakeCommonService.isNonEmptyField.mockImplementation((arg) => {
        if (arg === 'advisingBankdepartment') {
          return true;
         } else if (arg === 'advisingBanksubDepartment') {
          return true;
        } else if (arg === 'advisingBankbuildingNumber') {
          return true;
        } else if (arg === 'advisingBankbuildingName') {
          return true;
        } else if (arg === 'advisingBankfloor') {
          return true;
        } else if (arg === 'advisingBankroom') {
          return false;
        } else if (arg === 'advisingBanktownLocation') {
          return true;
        }
      });

     const resp = structuredAddressService.getClubbedData(mockFormWithNoOption, 'advisingBank');
      expect(resp).toEqual("Department, Sub dept, Building Number, Building Name, floor, Town Location");

  });

  /**
 * End : -----------------Test Case for method getClubbedData ------------------------
 *
 * **/

    function InitializeOptionalFieldMap() {
        const optianlFieldMap = new Map();
        const defaultFieldsMap = new Map();
        const mandatoryFieldsMap = new Map();

        optianlFieldMap.set('applicant', [
			"department",
			"subDepartment",
			"buildingNumber",
			"buildingName",
			"floor",
			"postBox",
			"room",
			"townLocation"
		]);

        optianlFieldMap.set('altApplicant', [
			"department",
			"subDepartment",
			"buildingNumber",
			"buildingName",
			"floor",
			"postBox",
			"room",
			"townLocation"
		]);

        optianlFieldMap.set('beneficiary', [
			"department",
			"subDepartment",
			"buildingNumber",
			"buildingName",
			"floor",
			"postBox",
			"room",
			"townLocation"
		]);

    optianlFieldMap.set('advisingBank', [
			"floor",
			"postBox",
			"room",
			"townLocation"
		]);

    defaultFieldsMap.set("advisingBank", [
      "department",
			"subDepartment",
			"buildingNumber",
			"buildingName"
    ]);

    mandatoryFieldsMap.set("advisingBank", [
			"department",
			"subDepartment"
    ]);

         structuredAddressService.optionalFieldsMap = optianlFieldMap;
         structuredAddressService.defaultFieldsMap = defaultFieldsMap;
         structuredAddressService.mandatoryFieldsMap = mandatoryFieldsMap;
    }

    function getFakeConfiguration() {
      return {
        "invalidSessionLandingPages": [
            "/login",
            "/logout",
            "/change-password",
            "/terms-and-condition",
            "/login-mfa"
        ],
        "enableUxAddOn": true,
        "enableLogoutRating": true,
        "MT700AllowedFileExtensions": "[\"txt\"]",
        "dateFormat": {
            "ar": "dd/MM/yyyy",
            "en": "dd/MM/yyyy",
            "fr": "dd/MM/yyyy",
            "us": "MM/dd/yyyy"
        },
        "timezoneDateTimeFormat": {
            "ar": "dd/MM/yyyy HH:mm:ss (z)",
            "en": "dd/MM/yyyy HH:mm:ss (z)",
            "fr": "dd/MM/yyyy HH:mm:s (z)",
            "us": "yyyy/MM/dd HH:mm:ss (z)"
        },
        "accountStatementPdfLimit": 500,
        "favrouiteAccountTypes": [
            "03",
            "01",
            "04",
            "05"
        ],
        "currencyDecimalplacesThree": [
            "BHD",
            "IRR",
            "JOD",
            "KWD",
            "LYD",
            "OMR",
            "TND"
        ],
        "invalidateSessionAfterPwdChange": true,
        "subdomainloginallowed": false,
        "enableForgotPasswordRecaptcha": false,
        "beneAddValidationRegex": "^[A-Za-z0-9 #,''().?/\\\\+-:]*$",
        "accountStatementDeleteFrequency": "2",
        "EventListPageOptions": [
            "5",
            "10",
            "20",
            "50"
        ],
        "AdvancedFilter": "false",
        "captchaversion": 3,
        "fcmUpcomingPaymentsDurationInDays": 7,
        "externalLoginUrl": "",
        "pdfImagePath": "/content/js-src/misys/themes/demobank/images/logo.png",
        "collectionDocumentMandatory": true,
        "headerSelectorTag": "fcc-common-header",
        "rowsInReportWidgetDefault": 5,
        "nameLengthSNA": 140,
        "RecurringPaymentEndDate": false,
        "sgCurrencyModification": false,
        "pdfDateFormat": "dd/MM/yyyy",
        "angularProducts": [
            "LC",
            "EL",
            "IC",
            "SG",
            "TF",
            "EC",
            "IR",
            "FT",
            "BG",
            "BR",
            "LN",
            "BK",
            "SI",
            "SR",
            "LI",
            "TD",
            "SE",
            "accSummary",
            "accountDetails",
            "accountStatement",
            "accountsummary",
            "AL",
            "UT"
        ],
        "breadcrumbModulesWithNoParams": [
            "MOUDLE_CHEQUE_SERVICES"
        ],
        "BeneficiaryNameLength": "35",
        "enableUxaddon": true,
        "descOfGoodsMandatory": true,
        "tradeGoodsDescFieldLength": 222,
        "showLimitColumns": [
            "LimitName",
            "OmnibusName",
            "LimitCurrency",
            "LimitAmount",
            "Utilisation",
            "AvailableLimit",
            "IslamicFlag",
            "LimitNo",
            "ProductCode"
        ],
        "address2TradeLength": "35",
        "selectedLayout": [
            "Dashboard1",
            "Dashboard2",
            "Dashboard3"
        ],
        "beneMaxFavLimit": 10,
        "Minimonth": "4",
        "weekStartDay": "SUNDAY",
        "MT700FileUploadMaxLimit": "1",
        "angularAccountScreens": [
            "ALL_ACCOUNTS",
            "DEPOSITACCOUNTS",
            "LOANACCOUNTS"
        ],
        "chooseBankTheme": "FCC",
        "address4TradeLength": "35",
        "viewBanksPreviousComments": false,
        "captchaprovider": "recaptcha",
        "pdfFontFilePath": "/content/FCCUI/assets/fonts/",
        "noTopBene": 30,
        "LEIValidationRegex": "^[A-Z0-9]{18,18}[0-9]{2,2}$",
        "lnPrincipalePaymentMandatory": false,
        "swiftNarrativeFilterValue": "[ ]",
        "listClientSideFieldsEncryption": [
            "FilterValues$$applicant_act_no",
            "FilterValues$$account_no"
        ],
        "enableRecaptchaForLogin": false,
        "swiftZChar": "^[a-zA-Z0-9 :,/'?.+()\\r\\n=@#{!\"%&*;<>_-]*$",
        "listDataDownloadOptionsIncludeMT940": [
            "PDF",
            "Excel",
            "CSV",
            "MT940"
        ],
        "forgotpasswordShow": true,
        "accstmtSearchPeriod": "60",
        "tradeAmendRestricted": false,
        "enableGlobalRoleCheck": true,
        "pdfWatermarkImagePath": "/content/js-src/misys/themes/demobank/images/pdfwatermark.jpg",
        "BulkUploadFileFormat": "com.misys.portal.interfaces.services.bulk.upload.BulkUploadCSVFlexiMode",
        "navigateToExternalUrl": false,
        "originalCopyRequired": true,
        "currencyExchangeratewidgetDisplay": [
            "USD",
            "EUR",
            "GBP",
            "JPY",
            "CNY"
        ],
        "duplicateBeneAccValidation": true,
        "RecurringPaymentBothFields": false,
        "tradeStaticAccounts": true,
        "placementAccountEnabled": false,
        "starRatingSize": 5,
        "isApplicableRulesMandatory": true,
        "nonSwiftAddrLength": "1024",
        "customerReferenceTradeRegex": "^[a-zA-Z0-9 \\-:,/'?.+)(_]*$",
        "listdefActionIconsDisplay": false,
        "externalLogoutUrl": "",
        "beneValidationAccNoRegex": "^[a-zA-Z0-9 ]{0,35}$",
        "viewAllScreens": [
            "pendingApproval",
            "transactionInProgress",
            "transactionNotification",
            "transactionSearch",
            "actionRequired",
            "tradePaymentWidget",
            "limitdownload"
        ],
        "domTradeLength": "35",
        "ContactPersonPhoneNumber": "false",
        "confChargesEnabled": false,
        "trustedTypeEnable": false,
        "ShipmentPeriodConfig": "true",
        "listDataExcelDateFormat": "dd/MM/yyyy",
        "customerReferenceTradeLength": "20",
        "collectorNameMaxLength": "35",
        "namedregex": "^[a-zA-Z0-9]*$'",
        "dateRangeFormat": "MM/DD/YYYY",
        "cookiePolicy": "https://www.finastra.com/cookie-policy",
        "equivalentCurrencyList": [
            "USD",
            "GBP",
            "SGD",
            "INR"
        ],
        "showAvailableAmount": true,
        "globalDashboardUrl": "/dashboard/global",
        "TradeIssuingBankNameOrAbbvName": "name",
        "BeneficiaryAbbvNameRegex": "^[a-zA-Z0-9 :()'-/?.,+_ÀàÂâÆæÇçÈèÉéÊêËëÎîÏïÔôŒœÙùÛûÜüŒœŸÿ]*$",
        "statementsFromPastNDays": 10,
        "attachmentFileTitleRegex": "^[a-zA-Z0-9؀-ۻ][a-zA-Z0-9-+('.&#;,@$*) _:\\\\%؀-ۻ]{0,254}$",
        "FileUploadMaxLimit": "5",
        "undertakingShowSpecialTerms": false,
        "namedmaxLength": "30",
        "iBANAccoutNumberRegex": "^[a-zA-Z0-9]*$",
        "groupAccountTypes": [
            "01",
            "03"
        ],
        "showListdefSearch": true,
        "uploadServiceImgExtensionsAllowed": [
            "png",
            "jpg",
            "ico",
            "gif",
            "jpeg"
        ],
        "showLandingPage": false,
        "deepLinkUrl": "true",
        "nonNumericCurrencyValidator": true,
        "currencyDecimalplacesZero": [
            "ADP",
            "AFN",
            "ALL",
            "AMD",
            "BIF",
            "BYR",
            "CLF",
            "CLP",
            "COP",
            "CRC",
            "DJF",
            "ESP",
            "GNF",
            "GYD",
            "HUF",
            "IDR",
            "IQD",
            "ISK",
            "ITL",
            "JPY",
            "KMF",
            "KPW",
            "KRW",
            "LAK",
            "LBP",
            "LUF",
            "MGAMGF",
            "MMK",
            "MNT",
            "MRO",
            "MUR",
            "PYG",
            "RWF",
            "SLL",
            "SOS",
            "STD",
            "SYP",
            "TMM",
            "TRL",
            "TZS",
            "UGX",
            "UZS",
            "VND",
            "VUV",
            "XAF",
            "XOF",
            "XPF",
            "YER",
            "ZMK",
            "ZWD"
        ],
        "photoCopyRequired": true,
        "showDialogBoxAfterPwdChange": true,
        "minUserAccounts": "5",
        "maxNumberOfGroups": "20",
        "displayConfirmationDialog": true,
        "duplicateBeneNameValidation": true,
        "companySearchCaseSensitiveEnable": false,
        "docReqMandatory": true,
        "loginImageFilePath": "/content/js-src/misys/themes/demobank/images/g-pic.jpg",
        "homeUrl": "https://www.finastra.com",
        "displayInactiveAccounts": false,
        "sessionIdleTimeout": "1500",
        "alertChannelEmailBodyLength": "65000",
        "listDataMaxRecordsDownload": 100,
        "MiniCount": "5",
        "isCashAttachmentVisible": true,
        "alertChannelEmailSubjectLength": "256",
        "accountStatementShowDetails": "04,05",
        "notifyBeneMaxEmailCount": 5,
        "hidePABColumnForProducts": [
            "FTINT",
            "BKMPINT"
        ],
        "showStepper": "true",
        "enableCounterSection": true,
        "listDataDownloadOptions": [
            "PDF",
            "Excel",
            "CSV"
        ],
        "BeneficiaryNameRegex": "^[A-Za-z][A-Za-z0-9 ]*$",
        "swiftXChar": "^[a-zA-Z0-9 :,/'?.+()\\r\\n-]*$",
        "FileUploadMaxSize": "1",
        "isIBANAccountNumberValidationEnabled": true,
        "termsConditions": "https://www.finastra.com/terms-conditions",
        "lnAllowPartialInterestPayment": true,
        "privacyPolicy": "https://www.finastra.com/privacy-policy",
        "listDataPDFMaxColForPortraitMode": 6,
        "collectorIdMaxLength": "20",
        "clientSideSensitiveFieldsEncryption": false,
        "enableSettlementAmount": true,
        "docViewerMimeType": [
            "application/pdf"
        ],
        "alertChannelSMSBodyLength": "160",
        "ministatementCreditImage": "/content/FCCUI/assets/images/ministmnt_credit.svg",
        "purchaseOrderReference": "true",
        "dhlTrackingURL": "http://mrt2.ap.dhl.com/",
        "importFinanceDefaultCurrency": "BILL",
        "enabledBeneficiaryContactDetails": false,
        "passwordMaxLength": 24,
        "ministatementImageFilePath": "/content/FCCUI/assets/images/images.png",
        "swiftExtendedNarrativeEnable": false,
        "amendChargesDefault": "Applicant",
        "courierTrackingFeatureEnabled": false,
        "DisplayIssuerRefName": false,
        "ssoEnabled": false,
        "enableCustomizeColumn": true,
        "customerReferenceRegex": "^.{0,16}$",
        "chequeNumberLength": "6",
        "contactUs": "https://www.finastra.com/contact/sales",
        "beneNameValidationRegex": "^[A-Za-z][A-Za-z0-9 ]*$",
        "dashboardBG": "/content/js-src/misys/themes/demobank/images/dashboard.png",
        "loginPageSupportUs": "https://www.finastra.com/services/support",
        "beneIBANIncludedProducts": [
            "MT103,MT101"
        ],
        "purchaseOrderAssistanceEnable": false,
        "angularCategories": [
            "FCM",
            "SYSTEM",
            "CSF",
            "BSF",
            "CUSTOMER",
            "CASH"
        ],
        "currencyList": [
            "AED",
            "ADP",
            "AFN",
            "ALL",
            "AMD",
            "ANG",
            "AOA",
            "ARS",
            "AUD",
            "AWG",
            "AZN",
            "BAM",
            "BBD",
            "BDT",
            "BGN",
            "BHD",
            "BIF",
            "BMD",
            "BND",
            "BOB",
            "BRL",
            "BSD",
            "BTC",
            "BTN",
            "BWP",
            "BYN",
            "BZD",
            "CAD",
            "CDF",
            "CHF",
            "CLF",
            "CLP",
            "CNH",
            "CNY",
            "COP",
            "CRC",
            "CUC",
            "CUP",
            "CVE",
            "CZK",
            "DJF",
            "DKK",
            "DOP",
            "DZD",
            "EGP",
            "ERN",
            "ETB",
            "EUR",
            "FJD",
            "FKP",
            "GBP",
            "GEL",
            "GGP",
            "GHS",
            "GIP",
            "GMD",
            "GNF",
            "GTQ",
            "GYD",
            "HKD",
            "HNL",
            "HRK",
            "HTG",
            "HUF",
            "IDR",
            "ILS",
            "IMP",
            "INR",
            "IQD",
            "IRR",
            "ISK",
            "JEP",
            "JMD",
            "JOD",
            "JPY",
            "KES",
            "KGS",
            "KHR",
            "KMF",
            "KPW",
            "KRW",
            "KWD",
            "KYD",
            "KZT",
            "LAK",
            "LBP",
            "LKR",
            "LRD",
            "LSL",
            "LYD",
            "MAD",
            "MDL",
            "MGA",
            "MKD",
            "MMK",
            "MNT",
            "MOP",
            "MRU",
            "MUR",
            "MVR",
            "MWK",
            "MXN",
            "MYR",
            "MZN",
            "NAD",
            "NGN",
            "NIO",
            "NOK",
            "NPR",
            "NZD",
            "OMR",
            "PAB",
            "PEN",
            "PGK",
            "PHP",
            "PKR",
            "PLN",
            "PYG",
            "QAR",
            "RON",
            "RSD",
            "RUB",
            "RWF",
            "SAR",
            "SBD",
            "SCR",
            "SDG",
            "SEK",
            "SGD",
            "SHP",
            "SLL",
            "SOS",
            "SRD",
            "SSP",
            "STD",
            "STN",
            "SVC",
            "SYP",
            "SZL",
            "THB",
            "TJS",
            "TMT",
            "TND",
            "TOP",
            "TRY",
            "TTD",
            "TWD",
            "TZS",
            "UAH",
            "UGX",
            "USD",
            "UYU",
            "UZS",
            "VEF",
            "VES",
            "VND",
            "VUV",
            "WST",
            "XAF",
            "XAG",
            "XAU",
            "XCD",
            "XDR",
            "XOF",
            "XPD",
            "XPF",
            "XPT",
            "YER",
            "ZAR",
            "ZMW",
            "ZWL"
        ],
        "blacklistSpecialcharRegex": "^[^%<>^]*$",
        "customerReferenceLength": "16",
        "minGroupAccounts": "2",
        "swiftXCharacterSet": "^[a-zA-Z0-9 :,/'?.+()\\r\\n-]*$",
        "shipmentNamedPlaceLength": "60",
        "isSplitChargeEnabled": false,
        "topBeneRecodslimit": 10,
        "bigSwiftCode": "^[A-Z0-9]{4,4}[A-Z]{2,2}[A-Z0-9][A-Z2-9]([A-Z0-9]{3,3}){0,1}$",
        "address1TradeLength": "35",
        "freezeColumnMaxLimit": 4,
        "clientSideEncryptionKeyTimeOut": 120000,
        "productCardsRoutingEnable": [
            "cash",
            "trade",
            "global",
            "loan"
        ],
        "aboutUs": "https://www.finastra.com/about/our-story",
        "MT701FileUploadMaxLimit": "7",
        "nameTradeLength": "35",
        "displayLocalizationKeys": false,
        "landingFooterBG": "/content/js-src/misys/themes/demobank/images/landingpageBg.png",
        "BulkUploadFileExtensionsAllowed": "[\"txt\", \"csv\", \"xls\"]",
        "ministatementDebitImage": "/content/FCCUI/assets/images/ministmnt_debit.svg",
        "interestRateUrl": "/content/html/term_deposit_interest_link.html",
        "feedbackCharLength": 6500,
        "emailRegex": "^([!#-'*+\\-\\/-9=?A-Z^-~]+[.])*[!#-'*+\\-\\/-9=?A-Z^-~]+@[a-zA-Z0-9.-]+[.][a-zA-Z]+$",
        "showDatePickerInAddDocuments": true,
        "isBillReferenceEnabled": true,
        "enableLei": false,
        "documentAllowedSize": 2,
        "showLicenseSection": true,
        "logoFilePath": "/content/js-src/misys/themes/demobank/images/logo.png",
        "rowDisplayLimit": 10,
        "namedminLength": "3",
        "BeneficiaryAddressRegex": "^[A-Za-z0-9 #,''().?/\\\\+-:]*$",
        "enableStructuredAddress": true,
        "passwordMinLength": 8,
        "FileUploadRegex": "^[a-zA-Z0-9؀-ۻ][a-zA-Z0-9-+('.&#;,@$*) _:\\\\%؀-ۻ]{0,254}$",
        "swiftVersion": 2023,
        "response": "REST_API_SUCCESS",
        "useMidRate": false,
        "showCustomHeader": false,
        "enableFccui": true,
        "userSearchCaseSensitiveEnable": false,
        "angularSubProducts": [
            "LCSTD",
            "TTPT",
            "TINT",
            "EDIEC",
            "EOTHF",
            "EBEXP",
            "IBCLC",
            "ILNIC",
            "ITRPT",
            "OTHER",
            "ECRBP",
            "STBY",
            "DEPU",
            "DGAR",
            "LNDR",
            "SWG",
            "LNRPN",
            "IOTHF",
            "CSTD",
            "COCQS",
            "CQBKR",
            "LNFP",
            "LNCDS",
            "BLFP",
            "EDILC",
            "ULOAD",
            "SEEML",
            "ADVNO",
            "CTCHP"
        ],
        "exportFinanceDefaultCurrency": "USER"
    };
    }
});
