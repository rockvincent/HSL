import { HttpClientTestingModule } from "@angular/common/http/testing";
import { CollectionPaymentService } from "../collection-payment.service";
import { CommonService } from "../../../../../common/services/common.service";
import { TestBed } from "@angular/core/testing";
import { FccGlobalConstant } from "../../../../../common/core/fcc-global-constants";
import { FccTradeFieldConstants } from '../../fcc-trade-field-constants';
import { PreviewService } from "../../../lc/initiation/services/preview.service";
import { TranslateService } from "@ngx-translate/core";
import { ProductStateService } from "../../../lc/common/services/product-state.service";
import { FCCFormGroup } from "../../../../../base/model/fcc-control.model";
import { DropdownFormControl, InputDateControl, InputSwitchControl, InputTextControl, RadioCheckFormControl, TableControl } from "../../../../../base/model/form-controls.model";

describe('Collection Payment Service', () => {

    let fakeCommonService: any; let fakePreviewService: any; let fakeTranslateService: any; let fakestateService: any;
    let collectionPaymentService: CollectionPaymentService;
    let form: FCCFormGroup;

    beforeEach(() => {
        fakeCommonService = {
            loadDefaultConfiguration: jest.fn(),
            getContextPath: jest.fn(),
            isNonEmptyField: jest.fn(),
            isNonEmptyValue: jest.fn()
        };
        fakePreviewService = {
            getPersistenceValue: jest.fn()
        };
        fakeTranslateService = {
        };
        fakestateService = {
            getSectionData: jest.fn()
        };



        form = new FCCFormGroup({});

        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [CollectionPaymentService,
                {
                    provide: CommonService, useValue: fakeCommonService
                },
                {
                    provide: PreviewService, useValue: fakePreviewService
                },
                {
                    provide: TranslateService, useValue: fakeTranslateService
                },
                {
                    provide: ProductStateService, useValue: fakestateService
                }
            ]

        }).compileComponents();
        collectionPaymentService = TestBed.inject(CollectionPaymentService);
    });

    it('should be created', () => {
        expect(collectionPaymentService).toBeTruthy();
    });

    it('should set EC_PAYMENT_DRAFT_OPTIONS to 02 if the conditions are met', () => {
        // Set up your form and services to meet the conditions of the if statement
        const inputValnum = new InputTextControl('inputValNum', '12', fakeTranslateService, {
            label: 'inputValNum',
            required: true,
            rendered: true
        });
        const paymentdraftoptions = new InputTextControl(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS, '', fakeTranslateService, {
            label: FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS,
            required: true,
            rendered: true
        });
        form.addControl(FccTradeFieldConstants.INPUT_VAL_NUM, inputValnum);
        form.addControl(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS, paymentdraftoptions);

        collectionPaymentService.initPaymentDraftOptions(form);

        expect(form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).value).toEqual('02');
    });

    it('should set EC_PAYMENT_DRAFT_OPTIONS to FIXED_MATURITY_DATE_VALUE if the conditions are met', () => {
        // Set up your form and services to meet the conditions of the else if statement
        const maturitydate = new InputDateControl('maturitydate', '02/12/2024', fakeTranslateService, {
            label: 'maturitydate',
            required: true,
            rendered: true
        });
        const paymentdraftoptions = new InputTextControl(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS, '', fakeTranslateService, {
            label: FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS,
            required: true,
            rendered: true
        });
        form.addControl(FccGlobalConstant.EC_MATURITY_DATE, maturitydate);
        form.addControl(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS, paymentdraftoptions);
        jest.spyOn(fakeCommonService, 'isNonEmptyField').mockImplementation(() => true);
        jest.spyOn(fakeCommonService, 'isNonEmptyValue').mockImplementation(() => true);

        collectionPaymentService.initPaymentDraftOptions(form);

        expect(form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).value).toEqual(FccGlobalConstant.FIXED_MATURITY_DATE_VALUE);
    });

    it('should not set EC_PAYMENT_DRAFT_OPTIONS if none of the specified fields have a value', () => {
        collectionPaymentService.initPaymentDraftOptions(form);
        expect(form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS)).toBeNull();
    });


    it('should add validators if conditions are met', () => {
        // Set up form
        const exampleControl = new InputTextControl(FccTradeFieldConstants.INPUT_VAL_NUM, '', fakeTranslateService, {
            label: FccTradeFieldConstants.INPUT_VAL_NUM,
            required: true,
            rendered: true
        });
        form.get = jest.fn(() => exampleControl);
        form.addFCCValidators = jest.fn();

        // Call method
        collectionPaymentService.addInputValNumValidator(form, FccGlobalConstant.DRAFT_OPTION);

        // Assert that validators were added
        expect(form.addFCCValidators).toHaveBeenCalledWith(
            FccTradeFieldConstants.INPUT_VAL_NUM,
            expect.anything(),
            0
        );

    });

    it('should not add validators if conditions are not met', () => {
        // Set up form
        form.get = jest.fn(() => null);
        form.addFCCValidators = jest.fn();

        // Call method
        collectionPaymentService.addInputValNumValidator(form, FccGlobalConstant.DRAFT_OPTION);

        // Assert that validators were not added
        expect(form.addFCCValidators).not.toHaveBeenCalled();
    });


    it('should set previewScreen to false if conditions are met', () => {
        // Set up form
        const ecMaturityDate = new InputDateControl('ecMaturityDate', '', fakeTranslateService, {
            label: 'ecMaturityDate',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const inputValNum = new InputTextControl(FccTradeFieldConstants.INPUT_VAL_NUM, '1', fakeTranslateService, {
            label: FccTradeFieldConstants.INPUT_VAL_NUM,
            required: true,
            rendered: true
        });
        form.addControl(FccGlobalConstant.EC_MATURITY_DATE, ecMaturityDate);
        form.addControl(FccTradeFieldConstants.INPUT_VAL_NUM, inputValNum);

        // Call method
        collectionPaymentService.renderMaturityDate(form, FccGlobalConstant.VIEW);

        // Assert that previewScreen was set to false
        expect(form.get('ecMaturityDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN]).toEqual(false);
    });

    it('should not set previewScreen to false if conditions are not met', () => {
        // Set up form
        const ecMaturityDate = new InputDateControl('ecMaturityDate', '02/12/2025', fakeTranslateService, {
            label: 'ecMaturityDate',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const inputValNum = new InputTextControl(FccTradeFieldConstants.INPUT_VAL_NUM, null, fakeTranslateService, {
            label: FccTradeFieldConstants.INPUT_VAL_NUM,
            required: true,
            rendered: true
        });
        form.addControl(FccGlobalConstant.EC_MATURITY_DATE, ecMaturityDate);
        form.addControl(FccTradeFieldConstants.INPUT_VAL_NUM, inputValNum);

        // Call method
        collectionPaymentService.renderMaturityDate(form, FccGlobalConstant.VIEW);

        // Assert that previewScreen was not set to false
        expect(form.get('ecMaturityDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN]).toEqual(true);
    });


    it('should populate paymentTenors data if ecMultiplePayment is "N"', () => {
        // Set up form
        const ecMultiplePayment = new InputSwitchControl('ecMultiplePayment', 'N', fakeTranslateService, {
            label: 'ecMultiplePayment',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const paymentTenors = new TableControl('paymentTenors', null, fakeTranslateService, {
            label: 'paymentTenors',
            required: true,
            rendered: true,
            [FccGlobalConstant.DATA]: []
        });
        const draftText = new InputTextControl(FccTradeFieldConstants.EC_DRAFT_TEXT, "DRAFTTEXT", fakeTranslateService, {
            label: FccTradeFieldConstants.EC_DRAFT_TEXT,
            required: true,
            rendered: true
        });
        const paymentReference = new InputTextControl(FccTradeFieldConstants.EC_PAYMENT_REFERENCE, "PAYMENTREF", fakeTranslateService, {
            label: FccTradeFieldConstants.EC_PAYMENT_REFERENCE,
            required: true,
            rendered: true
        });
        form.addControl('ecMultiplePayment', ecMultiplePayment);
        form.addControl('paymentTenors', paymentTenors);
        form.addControl(FccTradeFieldConstants.EC_DRAFT_TEXT, draftText);
        form.addControl(FccTradeFieldConstants.EC_PAYMENT_REFERENCE, paymentReference);
        form.updateValueAndValidity = jest.fn();
        jest.spyOn(fakePreviewService, 'getPersistenceValue').mockImplementation((params:any) => {
            if (params && params.key === FccTradeFieldConstants.EC_DRAFT_TEXT){
                return "DRAFTTEXT";
            } else if (params && params.key === FccTradeFieldConstants.EC_PAYMENT_REFERENCE){
                return "PAYMENTREF";
            }
            return "text";
        });

        // Call method
        collectionPaymentService.getSinglePaymentData(form);

        // Assert that paymentTenors data was populated
        const singlePayData = form.get('paymentTenors')[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
        expect(singlePayData[0][FccTradeFieldConstants.EC_DRAFT_TEXT]).toEqual("DRAFTTEXT");
        expect(singlePayData[0][FccTradeFieldConstants.EC_PAYMENT_REFERENCE]).toEqual("PAYMENTREF");
        expect(form.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should not populate paymentTenors data if ecMultiplePayment is not "N"', () => {
        // Set up form
        const ecMultiplePayment = new InputSwitchControl('ecMultiplePayment', 'Y', fakeTranslateService, {
            label: 'ecMultiplePayment',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const paymentTenors = new TableControl('paymentTenors', null, fakeTranslateService, {
            label: 'paymentTenors',
            required: true,
            rendered: true,
            [FccGlobalConstant.DATA]: []
        });
        form.addControl('ecMultiplePayment', ecMultiplePayment);
        form.addControl('paymentTenors', paymentTenors);
        form.updateValueAndValidity = jest.fn();

        // Call method
        collectionPaymentService.getSinglePaymentData(form);

        // Assert that paymentTenors data was not populated
        expect(form.get('paymentTenors')[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA]).toEqual([]);
        expect(form.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should update ecTenor and ecTenorOtherDetails based on ecTermCode and ecTenorType', () => {
        // Arrange
        const ecTermCode = new RadioCheckFormControl('ecTermCode', FccGlobalConstant.EC_TERM_CODE_OTHER, fakeTranslateService, {
            label: 'ecTermCode',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const ecTenorType = new DropdownFormControl('ecTenorType', '01', fakeTranslateService, {
            label: 'ecTenorType',
            required: true,
            rendered: true
        });
        const ecTenor = new DropdownFormControl('ecTenor', '', fakeTranslateService, {
            label: 'ecTenor',
            required: false,
            rendered: false
        });
        const ecTenorOtherDetails = new InputTextControl('ecTenorOtherDetails', '', fakeTranslateService, {
            label: 'ecTenorOtherDetails',
            required: false,
            rendered: false
        });
        form.addControl('ecTermCode', ecTermCode);
        form.addControl('ecTenorType', ecTenorType);
        form.addControl('ecTenor', ecTenor);
        form.addControl('ecTenorOtherDetails', ecTenorOtherDetails);

        // Act
        collectionPaymentService.updateEcTenor(form);

        // Assert
        expect(form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]).toBe(true);
        expect(form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]).toBe(true);
        expect(form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]).toBe(false);
        expect(form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS].required).toBe(false);
    });

    it('should update ecTenor and ecTenorOtherDetails based on ecTermCode and ecTenorType', () => {
        // Arrange
        const ecTermCode = new RadioCheckFormControl('ecTermCode', FccGlobalConstant.EC_TERM_CODE_POUR_AVAL, fakeTranslateService, {
            label: 'ecTermCode',
            required: true,
            rendered: true,
            previewScreen: true
        });
        const ecTenorType = new DropdownFormControl('ecTenorType', '01', fakeTranslateService, {
            label: 'ecTenorType',
            required: true,
            rendered: true
        });
        const ecTenor = new DropdownFormControl('ecTenor', '', fakeTranslateService, {
            label: 'ecTenor',
            required: true,
            rendered: true
        });
        const ecTenorOtherDetails = new InputTextControl('ecTenorOtherDetails', '', fakeTranslateService, {
            label: 'ecTenorOtherDetails',
            required: true,
            rendered: true
        });
        form.addControl('ecTermCode', ecTermCode);
        form.addControl('ecTenorType', ecTenorType);
        form.addControl('ecTenor', ecTenor);
        form.addControl('ecTenorOtherDetails', ecTenorOtherDetails);

        // Act
        collectionPaymentService.updateEcTenor(form);

        // Assert
        expect(form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]).toBe(false);
        expect(form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]).toBe(false);
        expect(form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]).toBe(false);
        expect(form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS].required).toBe(false);
    });
});