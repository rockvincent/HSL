import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, ElementRef, ViewContainerRef } from '@angular/core';
import { MatTabGroup } from '@angular/material/tabs';
import { MatDrawer } from '@angular/material/sidenav';
import { HideShowDeleteWidgetsService } from '../../../../services/hide-show-delete-widgets.service';
import { SetEntityComponent } from '../../../set-entity/set-entity.component';
import { SetEntitySidenavComponent } from '../../../set-entity-sidenav/set-entity-sidenav.component';
import { CommonService } from '../../../../services/common.service';
import { DashboardService } from '../../../../services/dashboard.service';
import { ProductMappingService } from '../../../../services/productMapping.service';
import { BehaviorSubject, Subject, Subscription, merge } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../../../../core/fcc-global-constants';
import { ActivatedRoute, Router } from '@angular/router';
import { FCCFormControl, FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from '../../../../core/fcc-global-constant.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { LcConstant } from '../../../../../corporate/trade/lc/common/model/constant';
import { AlertDetailsComponent } from '../alert-details/alert-details.component';
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { EventEmitterService } from '../../../../services/event-emitter-service';
import { ResolverService } from '../../../../services/resolver.service';
import { SearchLayoutService } from '../../../../services/search-layout.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { AlertDetailsService } from '../../services/alert-details.service';
import { FilelistService } from '../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { PhrasesService } from '../../../../services/phrases.service';
import { FormModelService } from '../../../../services/form-model.service';
import { DialogService } from 'primeng/dynamicdialog';
import { DropDownAPIService } from '../../../../services/dropdownAPI.service';
import { FccTaskService } from '../../../../services/fcc-task.service';
import { CodeDataService } from '../../../../services/code-data.service';
import { EmailComponent } from '../email/email.component';
import { SmsComponent } from '../sms/sms.component';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { CurrencyRequest } from '../../../../model/currency-request';
import { UserData } from '../../../../model/user-data';
import { ExchangeRateRequest } from '../../../../model/xch-rate-request';
import { SessionValidateService } from '../../../../services/session-validate-service';
import { SelectItem } from 'primeng/api/selectitem';
import { FccGlobalConfiguration } from '../../../../core/fcc-global-configuration';
import { startWith, tap } from 'rxjs/operators';
import { ListDefService } from '../../../../services/listdef.service';
import { FormService } from '../../../../services/listdef-form-service';
import { CodeData } from '../../../../model/codeData';
import { Input } from '@angular/core';
import { MultiBankService } from '../../../../services/multi-bank.service';
import { Alerts } from '../../../../model/Alerts';
import { AlertsCorporateDetail } from '../../../../model/AlertsCorporateDetail';
import { invalid } from 'moment';
import { AlertsFileUploadDialogComponent } from '../alerts-file-upload-dialog/alerts-file-upload-dialog.component';
import { AlertSelectTemplateDialogComponent } from '../alert-select-template-dialog/alert-select-template-dialog.component';
import { ELMT700FileMap } from '../../../../../corporate/trade/lc/initiation/services/elMT700mfile';
import { FileMap } from '../../../../../corporate/trade/lc/initiation/services/mfile';
import { ChildProductDetails } from './../../../../../common/model/params-model';
import { HttpErrorResponse } from '@angular/common/http';
import { FccConstants } from './../../../../../common/core/fcc-constants';
import { AlertTemplateDataService }from '../../services/alert-template-data.service';
import { amountCanNotBeZero, invalidAmount } from '../../../../../corporate/trade/lc/initiation/validator/ValidateAmt';
import {
  ConfirmationDialogComponent
} from '../../../../../corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { isUndefined } from 'lodash';
@Component({
  selector: 'app-alert-general-details',
  templateUrl: './alert-general-details.component.html',
  styleUrls: ['./alert-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AlertGeneralDetailsComponent }]

})

export class AlertGeneralDetailsComponent extends AlertDetailsComponent implements OnInit, OnDestroy {
  form: FCCFormGroup;
  alertParentForm : FCCFormGroup;
  @ViewChild('tabs') public tabs: MatTabGroup;
  @ViewChild(EmailComponent, { read: EmailComponent }) public emailComponent: EmailComponent;
  @ViewChild(SmsComponent, { read: SmsComponent }) public smsComponent: SmsComponent;
  @Input() inputJson: any[] = [];
  lcConstant = new LcConstant();
  module = `${this.translateService.instant('alertMaintenanceGeneralDetails')}`;//;
  params = this.lcConstant.params;
  styleClass = this.lcConstant.styleClass;
  showToolbar = 'showToolbar';
  rendered = FccGlobalConstant.RENDERED;
  showLabel = FccGlobalConstant.SHOWLABEL;
  previewScreen = FccGlobalConstant.PREVIEW_SCREEN;
  xchRequest: ExchangeRateRequest = new ExchangeRateRequest();
  curRequest: CurrencyRequest = new CurrencyRequest();
  currency: SelectItem[] = [];
  readonly = this.lcConstant.readonly;
  mode: any;
  maxLength;
  alertTemplateId;
  option;
  allowedCharCount;
  flagDecimalPlaces;
  fetching = true;
  entityDataArray = [];
  iso;
  keysNotFoundList: any[] = [];
  configuredKeysList = 'AVAILABLE_LANGUAGES,LANGUAGE';
  language: SelectItem[] = [];
  options = 'options';
  activePreference:any;
  products: SelectItem[] = [];
  productCodes: any[] = [];
  alertRecipients: any[] = [];
  productCode: string;
  codeData = new CodeData();
  codeIDAlertType: any;
  alertTypeValues: any;
  codeID: any;
  dropdownValues: any;
  corporateResponse: any;
  entities = [];
  isEntityDataLoaded = false;
  companyDataArray =[];
  corporateCompanyID: any;
  companyName: any;
  addField: any[] = [];
  innerHTMLBodyOfEmail: any;
  innerHTMLSubjectOfEmail: any;
  innerHTMLBodyOfSMS: any;
  htmlContentBodyOfEmail: any;
  htmlContentSubjectOfEmail: any;
  htmlContentBodyOfSMS: any;
  smsHolder: any;
  emailHolder: any;
  alertTypes: Alerts[] = [];
  ntfctnAlertTypes: Alerts[] = [];
  types: any[] = [];
  requiredFieldNames: any[];
  emailBodyLength: any;
  smsBodylength: any;
  emailSubjectlength: any;
  validFileExtensions;
  fileModel: FileMap;
  attachmentId: any;
  fileName: any;
  imageUrl: any;
  fileUploadSuccessDiv: any;
  companyDetails: any[] = [];
  loggedInUserDetails;
  dir: string = localStorage.getItem('langDir');
  subscriptions: Subscription[] = [];
  alertDescriptionRegex;
  alertCustomRecipients = [];
  alertChannelsList = [];
  allowedDecimals = -1;
  enteredCharCount = this.lcConstant.enteredCharCounts;
  sortProductCodeList = new BehaviorSubject(null);
  companyAlertId;
  langValue: { name: string; code: any; };
  companyEmailAddress;
  companyPhone;
  companyType;
  loggedInUserCompanyId: any;
  editTypeOfAlertValid = false;
  alertPrevValue:any;
  alertTemplatePrevValue:any;
  alertData: any;
  corporateDetails: any;
  alertMultiLanguageTemplates: Map<string, any> = new Map<string, any>();
  alertMultiLanguageTemplateDetails: Map<string, any> = new Map<string, any>();
  langCodes: any[] = [];
  langEditFormValues: Map<string, string> = new Map<string, string>();
  selectedCorporateLength: any;
  corporateDetailsLength: any;
  previousChannelSelection: any[] = [];
  emailFormInvalid = false;
  smsFormInvalid = false;
  submissionMandatoryFields = ['subProductCode','eventType','productStatus','transactionSubStatus'];
  submissionAlertField = ['subProductCode','eventType','productStatus','transactionSubStatus',
    'amountRangeValue','amountheader', 'ccy' ,'amount','amountRange' ];
  calendarAlertField = ['calendarDateType','offsetheader','nbDays','offsetTypeValue','offsetType' ];
  calendarMandatoryFields = ['calendarDateType'];
  entityDisableClass = 'dropdown-filter-disabled';
  entityEnableClass = 'applicant_bene_entity_class';
  multiEntityObj = { label: '*', value: {
    label: '*',
    name: '*',
    value: '*',
  }, };

  constructor(protected commonService: CommonService, protected stateService: ProductStateService,
    protected eventEmitterService: EventEmitterService, protected translateService: TranslateService,
    public uploadFile: FilelistService, protected phrasesService: PhrasesService,
    public fccGlobalConstantService: FccGlobalConstantService, protected elementRef: ElementRef,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService,
    protected dialogService: DialogService, protected productMappingService: ProductMappingService,
    protected resolverService: ResolverService, protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
    protected dialogRef: DynamicDialogRef, protected currencyConverterPipe: CurrencyConverterPipe,
    protected alertDetailsService: AlertDetailsService, protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService,protected viewContainerRef: ViewContainerRef,
    protected codeDataService: CodeDataService, protected sessionValidation: SessionValidateService,
    protected fccGlobalConfiguration: FccGlobalConfiguration,
    protected listService: ListDefService, protected formService: FormService,
    protected multiBankService: MultiBankService, protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
    protected dataService: AlertTemplateDataService, protected dashboardService: DashboardService,
    protected formBuilder: UntypedFormBuilder,) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, uploadFile, dialogRef, currencyConverterPipe, alertDetailsService);
}
  ngOnInit(): void {
    window.scroll(0, 0);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.alertTemplateId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.ALERT_TEMPLATE_ID);
    this.companyAlertId = this.commonService.getQueryParametersFromKey('companyAlertId');
    this.alertParentForm = this.formBuilder.group({}) as FCCFormGroup;

    this.initializeFormGroup();
    if(this.option === FccGlobalConstant.TEMPLATE) {
    this.templateChanges();
    } else {
    this.createAlertChange();
    }
    this.xchRequest.userData = new UserData();
    this.xchRequest.userData.userSelectedLanguage = FccGlobalConstant.LANGUAGE_EN;
    this.curRequest.userData = this.xchRequest.userData;
    
    if(this.mode !== 'view'){
      this.getLanguageDetail();
    }
    this.onClickAlertToOptions();
    this.handleUserDetails();
    if (this.option === FccGlobalConstant.TEMPLATE) {
    this.commonService.checkSubmitButton.next(false);
    }
    // if (this.mode && this.mode !== undefined && this.mode === FccGlobalConstant.INITIATE){
    // this.form.get('createAlertLanguages')['params']['disabled'] = true;
    // this.form.get('createAlertLanguages')['params']['readonly'] = true;
    // this.form.get('createAlertLanguages').updateValueAndValidity();
    // }
    this.subscriptions.push(
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        //if (response && response.showStepper !== FccConstants.STRING_TRUE) {
          this.commonService.isStepperDisabled = true;
        //}
      })
    );

    if (this.commonService.isNonEmptyValue(this.alertTemplateId) && this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.editModeDataPopulate();
      //typeOfAlert should be disabled in edit mode..
      this.form.get("typeOfAlert").disable();
    }

    if (this.commonService.isNonEmptyValue(this.companyAlertId) && this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.editModeDataPopulateForAlert();
      //typeOfAlert should be disabled in edit mode..
      this.form.get("typeOfAlert").disable();
    }
    this.getAlertTypeAndChannels();
    if(this.mode === 'view' && this.option === 'TEMPLATE'){
      if(this.form.get('alertChannels').value){
        const val = this.form.get('alertChannels').value;
        if(val !== undefined && val !== null && val !== '' && val.length > 0){
          val.forEach(value =>{
            if(value === '01'){
              this.form.get('email')[this.rendered] = true;
            }else if(value === '02'){
              this.form.get('sms')[this.rendered] = true;
            }
          });

        }
        if((this.form.get('alertCorporate')?.value) != '*') {
          this.form.get('includeAllCorporates').setValue("N");
        }
      }

      if(this.form.get('alertToOptions').value && this.form.get('alertToOptions').value === '02'){
        this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.RENDERED] = true;
      }
      this.stateService.setStateSection('alertGeneralDetails', this.form, false, 'TNXSTATE');
    }
    if(this.mode === 'view' && this.option === 'ALERT'){
      this.enableViewDisplayAlert();
    }
    if (this.mode && this.mode !== undefined && this.mode === FccGlobalConstant.INITIATE){
    this.disableLanguage();
    }

    this.commonService.addFieldSelectEvent.subscribe(
      (response) => {
        if (response && response.event) {
          this.onClickAddField(response.event , response.key, response.parentKey, response.component);
        }
      }
    );

    merge(
      this.form.get('alertCustomerEntity').valueChanges,
      this.form.get('productCodes').valueChanges,
      this.form.get('subProductCode').valueChanges,
      this.form.get('eventType').valueChanges,
      this.form.get('productStatus').valueChanges,
      this.form.get('transactionSubStatus').valueChanges,
      this.form.get('calendarDateType').valueChanges,
      this.form.get('nbDays').valueChanges,
      this.form.get('amountRange').valueChanges,
      this.form.get('ccy').valueChanges,
      this.form.get('amount').valueChanges
      ).subscribe(value => {
        if(this.form.get('alertTemplateId').value && 
        this.mode === FccGlobalConstant.DRAFT_OPTION){
          this.showWarningOnDetectValueChange();          
        }else{
          this.form.get('templateOverrideError')[this.params][this.rendered] = false;
        }
      });
      if(this.option === 'ALERT' 
        && this.companyType != null 
        && this.companyType !== FccGlobalConstant.N010_CUSTOMER && this.mode !== 'view'){
        this.form.get('includeAllCorporates')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        if(this.form.get('includeAllCorporates').value){
          const event = { checked: this.form.get('includeAllCorporates').value };
          this.onClickIncludeAllCorporates(event);
        }
       
      }
      if(this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] ||
      this.form.get('alertCorporate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]){
        this.initCorporateValues();
      }
  }

  showWarningOnDetectValueChange(){
    if(this.alertData && this.commonService.isnonEMptyString(this.form.get('productStatus').value) 
      && (this.form.get('productStatus').value !== this.alertData.product_status ||
      this.form.get('alertCustomerEntity').value?.value !== this.alertData.entityId ||
      this.form.get('productCodes').value !== this.alertData.productCode_list ||
      this.form.get('subProductCode').value !== this.alertData.subProductCode ||
      this.form.get('eventType').value !== this.alertData.eventType ||
      this.form.get('transactionSubStatus').value !== this.alertData.transaction_sub_status ||
      this.form.get('calendarDateType').value !== this.alertData.date_type ||
      this.form.get('nbDays').value !== this.alertData.offset_value ||
      this.form.get('amountRange').value !== this.alertData.amtSign ||
      this.form.get('ccy').value !== this.alertData.amtCurcode ||
      this.form.get('amount').value !== this.alertData.amt 
    )){
      this.form.get('templateOverrideError')[this.params][this.rendered] = true;
    }
    else{
      this.form.get('templateOverrideError')[this.params][this.rendered] = false;
    }
  }

  enableViewDisplayAlert() {
    if(this.form.get('alertRecipients').value){
      const val = this.form.get('alertRecipients').value;
      if(val.includes('04')){
        this.form.get('alertChannelsText')[this.params][this.rendered] = true;
        this.form.get('createAlertLanguages')[this.params][this.rendered] = true;
        this.getLanguageDetail();
          if(this.form.get('alertChannels').value){
            const channelVal = this.form.get('alertChannels').value;
            if(channelVal.includes('01')) {
              this.form.get('emailAddressText')[this.params][this.rendered] = true;
              this.form.get('emailAddressText')[this.params][this.previewScreen] = true;
              this.form.get('customRecipientEmail')[this.params][this.previewScreen] = true;
              this.form.get('customRecipientEmail')[this.params][this.rendered] = true;
            } if(channelVal.includes('02')){
              this.form.get('phoneNumbersInputBox')[this.params][this.rendered] = true;
              this.form.get('phoneNumbersInputBox')[this.params][this.previewScreen] = true;              
              this.form.get('customRecipientSMS')[this.params][this.previewScreen] = true;
              this.form.get('customRecipientSMS')[this.params][this.rendered] = true;           
          }
        }
      }
    }
    
    this.form.get('alertChannels')[this.params][this.rendered] = true;
      this.form.get('alertCustomerEntity')[this.params][this.rendered] = true;
      this.form.get('alertCustomerEntity')[this.params]['showValue'] = true;
      if(this.form.get('typeOfAlert').value === 'P200' && this.form.get('amountRange').value !== '03') {
        this.form.get('amountHeaderText')[this.params][this.rendered] = true;
      }
      this.form.get('alertRecipients')[this.params][this.rendered] = true;
      //this.form.get('createAlertLanguages')[this.params][this.rendered] = true;
      this.form.get('alertTemplateId')[this.params][this.rendered] = true;
      this.form.get('alertTemplateId')[this.params][this.previewScreen] = true;
      this.form.get('nbDays')[this.params][this.rendered] = false;
      this.form.get('nbDays')[this.params][this.previewScreen] = false;

      if(this.form.get('typeOfAlert').value === 'P201') {
        this.form.get('calendarDateType')[this.params][this.rendered] = true;
        this.form.get('offSetHeaderText')[this.params][this.rendered] = true;
      }
  }

  protected handleUserDetails() {
    this.dashboardService.getUserDetails().subscribe(
      data => {


        this.companyType = data.companyType;
        const companyID = data.companyId;
        this.commonService.alertCompanyType.next(this.companyType);
        if(companyID) {
          this.loggedInUserCompanyId = companyID;
          this.form.get('alertCustomerComp').setValue(this.loggedInUserCompanyId);
        }
        this.getCompanyDetails(companyID);
        if(this.companyType != null && this.companyType === FccGlobalConstant.N010_CUSTOMER){
          this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          this.form.get('alertCustomerIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.populateEntityForCustomer(companyID);
        }else{
             // Find the index of the option with value "04"
             const index = this.form.get('alertRecipients')['options'].findIndex(option => option.value === "05");
             if(this.option === FccGlobalConstant.ALERT) {
              this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
            }
        // If the option is found, remove it from the array
        if(index !== -1) {
          this.form.get('alertRecipients')['options'].splice(index, 1);
        }
        }
      },
      () => {
        //eslint : no-empty-function
      }
    );
  }

  getCompanyDetails(companyId) {
    this.commonService
      .getCompanyDetails(
        companyId
      )
      .subscribe((res) => {
          this.companyEmailAddress = res.email;
          this.companyPhone = res.phone;
        });
      }
  

  disableLanguage() {
    this.form.get('createAlertLanguages')?.disable();
    this.form.updateValueAndValidity();
  }


  createAlertChange() {
    this.form.get('alertTo')[this.params][this.rendered] = false;
    this.form.get('alertToOptions')[this.params][this.rendered] = false;
    this.alertDescriptionRegex = FccGlobalConstant.SPACE_REGEX;
    if (this.mode && this.mode !== undefined && this.mode === FccGlobalConstant.INITIATE
      || this.mode && this.mode !== undefined && this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.corporateAndEntityRenderChange(false);
      this.form.get('createAlertLanguages')[this.params][this.rendered] = true;
      this.form.addFCCValidators('alertName',
        Validators.compose([Validators.pattern(FccGlobalConstant.TEMPLATE_NAME_VALIDATION)]), 0);
        this.onClickAmountRange();
        //this.disableLanguage();
        //this.onClickAlertRecipients();

    }
    if (this.mode !== FccGlobalConstant.DRAFT_OPTION && !this.form.get('alertId').value) {
      this.commonService.generateAlertId().subscribe( res => {
        const jsonContent = res as string[];
        const alertId = jsonContent[`alertId`];
        this.form.get('alertId').setValue(alertId);
        this.form.updateValueAndValidity();
      });
    }
    this.onClickTypeOfAlert();
   //this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.DISABLED] = true;
   this.form.get('alertRecipients')[this.params][FccGlobalConstant.REQUIRED] = true;
    this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.READONLY] = true;
    if(this.mode !== FccGlobalConstant.DRAFT_OPTION){
      this.alertPrevValue = this.form.get('alertName').value;
    }
    this.form.updateValueAndValidity();
  }


  ngAfterViewInit() {
    //
    if (this.option !== FccGlobalConstant.TEMPLATE) {
    if(this.mode !== FccGlobalConstant.DRAFT_OPTION){
      this.setAlertChannelsError();
    }
    this.validateEnableSave(this.form);
  }
  if(this.option === FccGlobalConstant.TEMPLATE){
    this.eventEmitterService.onEmailFormStatusChange.subscribe((isInvalid) => {
      this.emailFormInvalid = isInvalid;
      this.updateParentFormValidity();
    });

    this.eventEmitterService.onSmsFormStatusChange.subscribe((isInvalid) => {
      this.smsFormInvalid = isInvalid;
      this.updateParentFormValidity();
    });
  }
  }

  updateParentFormValidity() {
    if ((this.alertParentForm.contains('multiLanguageEmail') && this.emailFormInvalid) 
      || (this.alertParentForm.contains('multiLanguageSMS') && this.smsFormInvalid)) {
      this.alertParentForm.setErrors({ invalid: true });
    } else {
      this.alertParentForm.setErrors(null);
    }
    this.validateEnableSave(this.form);
  }

  templateChanges() {
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.form.get('templateName')[this.params][this.rendered] = true;
      this.form.get('templateName')[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.REQUIRED] = false;
      this.form.addFCCValidators(FccGlobalConstant.TEMPLATE_NAME,
        Validators.compose([Validators.pattern(FccGlobalConstant.TEMPLATE_NAME_VALIDATION)]), 0);
        this.form.get('alertTemplateDescription')[this.params][this.rendered] = true;
        this.form.get('alertTo')[this.params][this.rendered] = true;
        //  this.form.get('bankAlert')[this.params][this.rendered] = true;
        //  this.form.get('corporateAlert')[this.params][this.rendered] = true;
        // this.form.get('emailAddressText')[this.params][this.rendered] = false;
        // this.form.get('phoneNumbersInputBox')[this.params][this.rendered] = false;
        // this.form.get('alertCustomer')[this.params][this.rendered] = true;
        // this.form.get('alertCustomerEntity')[this.params][this.rendered] = true;
        if(this.form.get('corporateAlert') && this.form.get('corporateAlert').value === 'Y'){
          this.corporateAndEntityRenderChange(true);
        }
        const hiddenFields = ['alertName', 'alertDescription', 'alertCustomer','alertCustomerIcons', 'alertCustomerEntity',
        'alertCustomerEntityIcons', 'subProductCode', 'eventType', 'productStatus', 'transactionSubStatus', 'amountRange', 'ccy',
        'amount', 'actionsText', 'alertRecipients', 'language', 'alertChannelsText', 'alertChannelsNoteMessage', 'emailAddress',
        'emailAddress1', 'emailAddressAddButton', 'emailAddressChips', 'PhoneNumbers', 'phoneNumbers', 'phoneNumberAddButton',
        'phoneNumberChips', 'addTemplateText', 'chooseTemplateButton', 'emailAddressText', 'phoneNumbersInputBox',
        'calendarDateType','offsetheader','nbDays','offsetTypeValue','emailAddressTextDummy','phoneNumbersDummy','offsetType',
        'createAlertLanguages' ];
    hiddenFields.forEach(field => {
      if (this.form.get(field)) {
        this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        if(this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED]){
          this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        }
        this.form.get(field).clearValidators();
        this.form.get(field).markAsTouched();
        this.form.get(field).updateValueAndValidity();
      }
    });
        this.form.get('alertChannelsAndLanguageText')[this.params][this.rendered] = true;
        this.form.get('alertChannels')[this.params][this.rendered] = true;
        this.form.get('alertLanguages')[this.params][this.rendered] = true;
        this.form.get('activeFlag')[this.params][this.rendered] = true;

        this.form.get('alertChannels')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        this.form.get('alertLanguages')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;

      if (this.mode !== FccGlobalConstant.DRAFT_OPTION && !this.form.get('templateName').value) {
        this.commonService.generateTemplateNameSystemFeature(FccGlobalConstant.PRODUCT_AL).subscribe( res => {
          const jsonContent = res.body as string[];
          const templateName = jsonContent[`templateName`];
          this.form.get('templateName').setValue(templateName.trim());
          this.commonService.putQueryParameters('templateName', this.form.get('templateName').value);
          this.form.get('templateId').setValue(templateName.trim());
        });
      }
      this.commonService.putQueryParameters('templateName', this.form.get('templateName').value);
      if ( this.alertTemplateId !== undefined && this.alertTemplateId !== null && this.mode === FccGlobalConstant.DRAFT_OPTION) {
          this.form.get('templateName')[this.params][this.readonly] = true;
      }
      if(this.mode !== FccGlobalConstant.DRAFT_OPTION){
        this.alertTemplatePrevValue = this.form.get('templateName').value;
      }

     this.requiredFieldNames = [FccGlobalConstant.TEMPLATE_NAME, FccGlobalConstant.ALERT_TYPE];
    }
  }

  ngOnDestroy() {
    if (this.form !== undefined && this.form.get(FccGlobalConstant.REMOVE_LABEL)) {
      this.form.get(FccGlobalConstant.REMOVE_LABEL)[this.params][this.rendered] = false;
    }
    this.commonService.addFieldUpdateOptionsEvent.next(null);
  }

  initializeFormGroup() {
    const sectionName = 'alertGeneralDetails';
    this.form = this.stateService.getSectionData(sectionName);
    this.commonService.formatForm(this.form);
    this.form.updateValueAndValidity();
    // this.onClickProduct();
    this.getCurrencyDetail();
    this.initiationofdata();
     this.populateDropdownOptionsForProduct('productCodes');
     this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.form.updateValueAndValidity();
        this.numberOfFilesRegex = response.FileUploadMaxLimit;
        this.sizeOfFileRegex = response.FileUploadMaxSize;
        this.fileUploadMaxSize = response.FileUploadMaxSize;
        this.fileUploadRegex = this.commonService.decodeHtml(response.FileUploadRegex);
        this.validFileExtensions = response.uploadServiceImgExtensionsAllowed;
          // allFileExtensions.forEach(element => {
          //   //eslint-disable-next-line no-useless-escape
          //   if (this.validFileExtensions.indexOf(element.toUpperCase()) === -1) {
          //     //eslint-disable-next-line no-useless-escape
          //     this.validFileExtensions.push(element.toUpperCase());
          //   }
          // });
      }
    });


    //this.form.addFCCValidators(FccTradeFieldConstants.PHRASE_CONTENT_STATIC,
    //Validators.compose([Validators.pattern(this.contentRegex)]), 0);
    //this.loggedInUserDetails = this.commonService.getLoggedInUserData();
   // const currentDate =this.utilityService.transformDateToSpecificFormat(new Date(),'dd/MM/yyyy HH:mm:ss');
   const padL = (nr, len = 2, chr = `0`) => `${nr}`.padStart(2, chr);
   const d=new Date,
    dformat = [padL(d.getDate()),
      padL(d.getMonth()+1),
               d.getFullYear()].join('/')+' '+
              [padL(d.getHours()),
                padL(d.getMinutes()),
                padL(d.getSeconds())].join(':');
    //const currentDate=new Date();
    this.form.get('createdTimestamp').setValue(dformat);
    this.form.get('updatedTimestamp').setValue(dformat);
    // this.form.get('owner').setValue(this.loggedInUserDetails.id);
    // this.form.get('createdBy').setValue(this.loggedInUserDetails.userId);
    // this.form.get('updatedBy').setValue(this.loggedInUserDetails.userId);
    this.form.get('createdTimestamp').updateValueAndValidity();
    this.form.get('updatedTimestamp').updateValueAndValidity();
    // this.form.get('owner').updateValueAndValidity();
    // this.form.get('createdBy').updateValueAndValidity();
    // this.form.get('updatedBy').updateValueAndValidity();

  }

  initiationofdata() {
    this.flagDecimalPlaces = -1;
    this.iso = this.commonService.masterDataMap.get('currency');
  }
  toTitleCase(value) {
    return value.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  onKeyupEmailAddressAddButton(event: any) {
    const input = event.target.value;
    this.form.addFCCValidators(
      'emailAddressText',Validators.compose([ Validators.pattern(FccGlobalConstant.EMAIL_VALIDATION)]),0);
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickEmailAddressAddButton(event);
      this.form.get('emailAddressText').clearValidators();
    }
  }

  onClickEmailAddressAddButton(_event: any) {
    this.onKeyupEmailAddressAddButton(_event);
    if (this.commonService.isnonEMptyString(this.form.get('emailAddressText').value)) {
      const opts = this.form.get('emailAddressChips')[FccGlobalConstant.PARAMS]['options'];
      if (opts?.length) {
        opts.push({
          label: this.form.get('emailAddressText').value,
          value: this.form.get('emailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: opts });
        this.setEmailAddress(opts);
        this.form.get('emailAddressText').reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: [] });
        opts.push({
          label: this.form.get('emailAddressText').value,
          value: this.form.get('emailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: opts });
        this.form.get('emailAddressText').reset();
        this.form.updateValueAndValidity();
      }
    }
    this.validateEmailAddressChips();
    this.createCustomRecipientList(this.form.get('emailAddressChips'), FccGlobalConstant.EMAIL, 'add');
  }


  setEmailAddress(opts: any[]) {
    let emailAddress = '';
    opts.forEach((opt, i) => {
      if (i === 0) {
        emailAddress = emailAddress.concat(opt.label);
      } else {
        emailAddress = emailAddress.concat(';').concat(opt.label);
      }
    });
    this.form.get('emailAddressTextDummy').setValue(emailAddress);
  }

  // onKeypressCancelIcon(event: any, value: any) {
  //   if (event.keyCode === FccGlobalConstant.LENGTH_13){
  //     this.onClickCancelIcon(event, value);
  //   }
  // }
  // onClickCancelIcon(_event: any, value: any) {
  //   let opts = this.form.get('emailAddressChips')[FccGlobalConstant.PARAMS]['options'];
  //   opts = opts.filter((obj) => opts.findIndex(() => obj.label === value));
  //   this.setEmailAddress(opts);
  //   this.patchFieldParameters(this.form.get('emailAddressChips'), { options: [...opts] });
  //   this.form.get('emailAddressText').reset();
  //   this.form.updateValueAndValidity();
  // }



  //phone number for sms chips
  onKeyupPhoneNumberAddButton(event: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickPhoneNumberAddButton(event);
    }
  }

  onClickPhoneNumberAddButton(_event: any) {
    this.onKeyupPhoneNumbersInputBox(_event);
    if (this.commonService.isnonEMptyString(this.form.get('phoneNumbersInputBox').value)) {
      const opts = this.form.get('phoneNumberChips')[FccGlobalConstant.PARAMS]['options'];
      if (opts?.length) {
        opts.push({
          label: this.form.get('phoneNumbersInputBox').value,
          value: this.form.get('phoneNumbersInputBox').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: opts });
        this.setEmailAddress(opts);
        this.form.get('phoneNumbersInputBox').reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [] });
        opts.push({
          label: this.form.get('phoneNumbersInputBox').value,
          value: this.form.get('phoneNumbersInputBox').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: opts });
        this.form.get('phoneNumbersInputBox').reset();
        this.form.updateValueAndValidity();
      }
    }
    this.validatePhoneNumberChips();
    this.createCustomRecipientList(this.form.get('phoneNumberChips'), FccGlobalConstant.SMS, 'add');
  }

  setphoneNumbers(opts: any[]) {
    let phoneNumber = '';
    opts.forEach((opt, i) => {
      if (i === 0) {
        phoneNumber = phoneNumber.concat(opt.label);
      } else {
        phoneNumber = phoneNumber.concat(';').concat(opt.label);
      }
    });
    this.form.get('phoneNumbersDummy').setValue(phoneNumber);
  }

  onKeypressCancelIcon(event: any, value: any, control) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickCancelIcon(event, value, control);
    }
  }

  onClickCancelIcon(_event: any, value: any, control) {
    const chipstype = control.key;
    const textControlName = chipstype === 'emailAddressChips' ? 'emailAddressText' :
    chipstype === 'phoneNumberChips' ? 'phoneNumbersInputBox':'';
    let opts = this.form.get(chipstype)[FccGlobalConstant.PARAMS]['options'];
    opts = opts.filter((obj) => opts.findIndex(() => obj.label.trim() === value.trim()));
    this.setField(opts, chipstype);
    this.patchFieldParameters(this.form.get(chipstype), { options: [...opts] });
    if(textControlName!==''){
      this.form.get(textControlName).reset();
      if(textControlName === 'emailAddressText') {
        this.createCustomRecipientList(this.form.get('emailAddressChips'), FccGlobalConstant.EMAIL, 'cancel');
    }
      if(textControlName === 'phoneNumbersInputBox'){
        this.createCustomRecipientList(this.form.get('phoneNumberChips'), FccGlobalConstant.SMS, 'cancel');
      }
    }
    this.validateEmailAddressChips();
    this.validatePhoneNumberChips();
    this.form.updateValueAndValidity();
  }

  setField(opts: any, type: string) {
    if (type === 'emailAddressChips') {
      this.setEmailAddress(opts);
    } else if (type === 'phoneNumberChips'){
      this.setphoneNumbers(opts);
    }
  }

  onKeyupPhoneNumbersInputBox(event: any) {
    const input = event.target.value;
    this.form.addFCCValidators('phoneNumbersInputBox', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_10),
      Validators.pattern('^[0-9]+$')]), 0);
    if(this.form.controls.phoneNumbersInputBox.status === 'INVALID'){
      this.form.get('phoneNumberAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }else{
      this.form.get('phoneNumberAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    }
    this.validatePhoneNumberChips();
  }

  onKeyupEmailAddressText(event: any) {
    const input = event.target.value;
    const regex = new RegExp(FccGlobalConstant.EMAIL_VALIDATION);
    const isValid = regex.test(input);
     if (!isValid) {
       this.form.get('emailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
     } else {
       this.form.get('emailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
       this.form.get('emailAddressText').clearValidators();
     }
  }

  onBlurEmailAddressText(event: any) {
    const input = event.target.value;
   const regex = new RegExp(FccGlobalConstant.ALERT_EMAIL_REGEX);
   const isValid = regex.test(input);
    if (!isValid) {
      this.form.get('emailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('emailAddressText').markAsDirty();
      this.form.get('emailAddressText').markAsTouched();
      this.form.get('emailAddressText').setErrors({ validEmail: true });
    } else {
      this.form.get('emailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('emailAddressText').clearValidators();
    }
    this.form.updateValueAndValidity();
    this.validateEmailAddressChips();
  }

  validateEmailAddressChips(){
    const opts = this.form.get('emailAddressChips')[FccGlobalConstant.PARAMS]['options'];
    if(this.form.get('emailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true) {
    if(opts?.length == 0){
      this.form.get('emailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      if(this.commonService.isEmptyValue(this.form.get('emailAddressText')?.errors)){
      if(this.commonService.isnonEMptyString(this.form.get('emailAddressText').value)){
        this.form.get('emailAddressText').setErrors({ emptyEmailPhoneChips: true });
      }else{
        this.form.get('emailAddressText').setErrors({ required: true });
      }
    }
    }else{
      this.form.get('emailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    }
    this.validateEnableSave(this.form);
  }
  }

  
  validatePhoneNumberChips(){
    const opts = this.form.get('phoneNumberChips')[FccGlobalConstant.PARAMS]['options'];
    if(this.form.get('phoneNumbersInputBox')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] === true) {
    if(opts?.length == 0){
      this.form.get('phoneNumbersInputBox')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      if(this.commonService.isEmptyValue(this.form.get('phoneNumbersInputBox')?.errors)){
        if(this.commonService.isnonEMptyString(this.form.get('phoneNumbersInputBox').value)){
          this.form.get('phoneNumbersInputBox').setErrors({ emptyEmailPhoneChips: true });
        }else{
          this.form.get('phoneNumbersInputBox').setErrors({ required: true });
        }
      }
    }else{
      this.form.get('phoneNumbersInputBox')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    }
    this.validateEnableSave(this.form);
  }
  }

  // onKeypressCancelPhoneNumberIcon(event: any, value: any) {
  //   if (event.keyCode === FccGlobalConstant.LENGTH_13){
  //     this.onClickCancelPhoneNumberIcon(event, value);
  //   }
  // }
  // onClickCancelPhoneNumberIcon(_event: any, value: any) {
  //   let opts = this.form.get('phoneNumberChips')[FccGlobalConstant.PARAMS]['options'];
  //   opts = opts.filter((obj) => opts.findIndex(() => obj.label === value));
  //   this.setEmailAddress(opts);
  //   this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [...opts] });
  //   this.form.get('phoneNumbersInputBox').reset();
  //   this.form.updateValueAndValidity();
  // }

  // onKeypressCancelIcon1(event: any, value: any) {
  //   if (event.keyCode === FccGlobalConstant.LENGTH_13){
  //     this.onClickPhoneNumberCancelIcon(event, value);
  //   }
  // }

  // onClickPhoneNumberCancelIcon(_event: any, value: any) {
  //   let opts = this.form.get('phoneNumberChips')[FccGlobalConstant.PARAMS]['options'];
  //   opts = opts.filter((obj) => opts.findIndex(() => obj.label === value));
  //   this.setEmailAddress(opts);
  //   this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [...opts] });
  //   this.form.get('phoneNumberChips').reset();
  //   this.form.updateValueAndValidity();
  // }


  handleOnChange() {
    // if (this.emailComponent) {
    //   this.emailComponent.ngOnDestroy();
    // }
    // if (this.smsComponent) {
    //   this.smsComponent.ngOnDestroy();
    // }
    this.createTemplateDetail();
  }

  onMatSectionChange(event, tabs){
    if(this.langCodes && this.langCodes.length === 0){
      this.langCodes = this.form.get('alertLanguages').value;
    }
    this.commonService.addMultiLanguageAlert.next([this.langCodes, this.langEditFormValues]);
    if(event && event === 1){
     const elements=document.getElementsByClassName('tabStyle');
     if(elements && elements[0]){
      elements[0].classList.add("alertTabGroup");
     }
    }else{
      const elements=document.getElementsByClassName('alertTabGroup');
     if(elements && elements[0]){
      elements[0].classList.remove("alertTabGroup");
     }
    }
  }

  // onClickAlertCustomerIcons(){
  //   //call api for customer details here
  // }

  onClickBankAlert(){
    if(this.form.get('bankAlert') && this.form.get('bankAlert').value === 'Y'){
      this.corporateAndEntityRenderChange(false);
    }
    this.form.updateValueAndValidity();
  }

  onClickCorporateAlert(){
    if(this.form.get('corporateAlert') && this.form.get('corporateAlert').value === 'Y'){
      this.corporateAndEntityRenderChange(true);
    }
    else if(this.form.get('corporateAlert').value === 'N'){
      this.corporateAndEntityRenderChange(false);
    }
    this.form.updateValueAndValidity();
  }

  corporateAndEntityRenderChange(status){
    const corporateFields = ['alertCorporate', 'alertCorporateEntity'];
    if(status === false){
    corporateFields.forEach(field => {
      if (this.form.get(field)) {
        this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        this.form.get(field).clearValidators();
        this.form.get(field).markAsTouched();
      }
      });
    }else{
      corporateFields.forEach(field => {
        if (this.form.get(field)) {
          this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        }
        });
    }
      this.form.get('alertCorporateIcons')[this.params][this.rendered] = status;
     // this.form.get('alertCorporateEntityIcons')[this.params][this.rendered] = status;
      this.form.updateValueAndValidity();
  }

  onClickAlertChannels(event?){
    this.updateAlertMapBasedOnLanguageValues(this.form.get('alertLanguages').value);
    this.createTemplateDetail();
    this.form.get('alertChannels').updateValueAndValidity();
    this.onBlurTemplateName();
    this.showTemplateDetails();
    this.checkTabs();
    if(event){
      const currentSelection = event.value;
      if(this.previousChannelSelection){
        const unselectedOptions = this.previousChannelSelection.filter(option => !currentSelection.includes(option));
        if(unselectedOptions && unselectedOptions.length>0){
          this.handleUnselectedControlsValue(unselectedOptions);
        }
        if(currentSelection){
          const selectedOptions = currentSelection.filter(option => !this.previousChannelSelection.includes(option));
          if(selectedOptions && selectedOptions.length>0){
            this.checkCurrentSelection(selectedOptions);
          }
        }
      }
      this.previousChannelSelection = currentSelection;
    }
  }
  
  checkCurrentSelection(currentSelection: any) {
    if(this.commonService.isnonEMptyString(currentSelection) && currentSelection.length > 0){
      currentSelection.forEach(value =>{
        if(value === '01'){
          this.eventEmitterService.onEmailFormStatusChange.next(true);
        }else if(value === '02'){
          this.eventEmitterService.onSmsFormStatusChange.next(true);
        }
      });
    }
  }

  handleUnselectedControlsValue(unselectedOptions){
    if(unselectedOptions.includes('01')){
      this.clearUnselectedControlsValue('Email');
    }
    if(unselectedOptions.includes('02')){
      this.clearUnselectedControlsValue('SMS');
    }
  }

  clearUnselectedControlsValue(unSelectedKey){
    this.langEditFormValues.forEach((value: string, key: string) => {
      if (key.includes(unSelectedKey)) {
        this.langEditFormValues.set(key,'');
      }
    });
  }

  checkTabs(){
    const channelVal = this.form.get('alertChannels').value;
    if(this.commonService.isnonEMptyString(channelVal) && channelVal.length > 0){
            if(channelVal.includes('01')){
              this.alertParentForm.addControl('multiLanguageEmail', this.form.get('email').get('multiLanguageEmail'));
              this.commonService.validateAlertEditorcontrols.next(true);
            }else{
              if(this.alertParentForm.contains('multiLanguageEmail')){
                this.alertParentForm.removeControl('multiLanguageEmail');
                this.eventEmitterService.onEmailFormStatusChange.next(false);
              }
            }
            if(channelVal.includes('02')){
              this.alertParentForm.addControl('multiLanguageSMS', this.form.get('sms').get('multiLanguageSMS'));
              this.commonService.validateAlertEditorcontrols.next(true);
            }else{
              if(this.alertParentForm.contains('multiLanguageSMS')){
                this.alertParentForm.removeControl('multiLanguageSMS');
                this.eventEmitterService.onSmsFormStatusChange.next(false);
              }
            }
          }
  }

  showTemplateDetails(){
    if(this.form.get('templateDetailsTab')['params'].tabs && this.form.get('templateDetailsTab')['params'].tabs.length == 2){
      this.smsHolder = this.form.get('templateDetailsTab')['params'].tabs[1];
      this.emailHolder = this.form.get('templateDetailsTab')['params'].tabs[0];
    }
    if(this.form.get('alertChannels') && this.form.get('alertChannels').value !== null && this.form.get('alertLanguages') 
    && this.form.get('alertLanguages').value !== null){
      this.form.get('templateDetailsTab')[this.params][this.rendered] = true;
      if(this.form.get('alertChannels').value.includes('01') && this.form.get('alertChannels').value.includes('02')){
        this.commonService.checkSubmitButton.next(false);
        if(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.emailHolder) === -1){
          this.form.get('templateDetailsTab')['params'].tabs.unshift(this.emailHolder);
          this.showUploadedFiles();
        }
        if(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.smsHolder) === -1){
          this.form.get('templateDetailsTab')['params'].tabs.push(this.smsHolder);
        }
        if(this.commonService.isNonEmptyValue(this.form.get('alertLanguages').value) && this.form.get('alertLanguages').value.name){
          this.form.get('email').get('languageLabel').setValue(this.form.get('alertLanguages').value.name);
          this.form.get('email').get('languageLabel').updateValueAndValidity();
          this.form.get('sms').get('languageLabel').setValue(this.form.get('alertLanguages').value.name);
          this.form.get('sms').get('languageLabel').updateValueAndValidity();
        }
      }
      else if(this.form.get('alertChannels').value.includes('01') && this.form.get('alertLanguages') 
      && this.form.get('alertLanguages').value !== null){
         //show only email tab
        this.commonService.checkSubmitButton.next(false);
        this.form.get('templateDetailsTab')['params'].tabs
        .splice(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.smsHolder), 1);
        if(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.emailHolder) === -1){
           this.form.get('templateDetailsTab')['params'].tabs.unshift(this.emailHolder);
          this.showUploadedFiles();
        }
        if(this.commonService.isNonEmptyValue(this.form.get('alertLanguages').value) && this.form.get('alertLanguages').value.name){
          this.form.get('email').get('languageLabel').setValue(this.form.get('alertLanguages').value.name);
          this.form.get('email').get('languageLabel').updateValueAndValidity();
        }
      }else if(this.form.get('alertChannels').value.includes('02') && this.form.get('alertLanguages') 
      && this.form.get('alertLanguages').value !== null){
        //show only sms
        this.commonService.checkSubmitButton.next(false);
        this.form.get('templateDetailsTab')['params'].tabs
          .splice(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.emailHolder), 1);
        if(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.smsHolder) === -1){
          this.form.get('templateDetailsTab')['params'].tabs.push(this.smsHolder);

        }
        if(this.commonService.isNonEmptyValue(this.form.get('alertLanguages').value) && this.form.get('alertLanguages').value.name){
          this.form.get('sms').get('languageLabel').setValue(this.form.get('alertLanguages').value.name);
          this.form.get('sms').get('languageLabel').updateValueAndValidity();
        }
      }else{
        this.form.get('templateDetailsTab')[this.params][this.rendered] = false;
        this.validateEnableSave(this.form);
      }
    }
    if(this.form.get('alertChannels') && this.form.get('alertChannels').value.length > 0 &&
    this.form.get('alertLanguages') && this.form.get('alertLanguages').value && this.form.get('alertLanguages').value.length === 0){
      this.form.get('templateDetailsTab')['params'].tabs
      .splice(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.smsHolder), 1);
      this.form.get('templateDetailsTab')['params'].tabs
          .splice(this.form.get('templateDetailsTab')['params'].tabs.indexOf(this.emailHolder), 1);
    }
  }

  onClosedCreateAlertLanguages() {
    this.form.get('alertLanguagesList').setValue(this.form.get('createAlertLanguages').value);
    this.form.get('alertLanguagesList').updateValueAndValidity;
  }

  onClickEmailAddress(){
    if(this.form.get('emailAddress').value === 'Y' || this.form.get('phoneNumbers').value === 'Y'){
      if(this.form.get('alertChannelsText').status === FccGlobalConstant.FORM_INVALID){
        this.form.get('alertChannelsText').setErrors(null);
      }
    } else{
      this.setAlertChannelsError();
    }
    const emailFields = ['emailAddressInputBox','emailAddressAddButton','emailAddressText'];
    this.alertRecipients = this.form.get('alertRecipients').value;
    if(this.commonService.isNonEmptyValue(this.option) && this.option === FccGlobalConstant.TEMPLATE) {
      this.tabPanelRenderChangeForCreateTemplate('emailAddress');
    } else {
      this.alertRecipients.forEach(recipients => {
      if(this.form.get('emailAddress').value === 'Y' && (recipients === '04')) {
        this.toggleControls(this.form, emailFields, true);
        this.validateEmailAddressChips();
        }else if(!this.alertRecipients.includes('04') || (this.form.get('emailAddress').value === 'N')){ 
          this.toggleControls(this.form, emailFields, false);
          this.patchFieldParameters(this.form.get('emailAddressChips'), { options: [] });
          this.alertCustomRecipients = [];
          this.createCustomRecipientList(this.form.get('emailAddressChips'), FccGlobalConstant.EMAIL, 'add');
          this.resetFieldValueOnToggle('emailAddressText');
          this.form.get('emailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        }
      });
      const isRecipient05Included = this.alertRecipients.includes('05');
      const isCompanyEmailEmpty = this.companyEmailAddress === undefined || this.companyEmailAddress === null;
      const isEmailAddressY = this.form.get('emailAddress').value === 'Y';
      this.updateContactPersonErrMessage('contactPersonEmailErrMessage', isRecipient05Included && isEmailAddressY && isCompanyEmailEmpty);
      this.validateEnableSave(this.form);
      if(this.alertRecipients.length === 0) {
        this.toggleControls(this.form, emailFields, false);
        this.resetFieldValueOnToggle('emailAddressText');
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: [] });
        this.alertCustomRecipients = [];
      }
    }
      this.addAlertChannels(this.form.get('emailAddress').value, 'emailAddress');
  }

  resetFieldValueOnToggle(field){
    if(this.form.get(field) && this.form.get(field).value){
      this.form.get(field).patchValue('');
      this.form.get(field).markAsPristine();
      this.form.get(field).markAsUntouched();
    }
  }

  onClickPhoneNumbers(){

    if(this.form.get('emailAddress').value === 'Y' || this.form.get('phoneNumbers').value === 'Y'){
      if(this.form.get('alertChannelsText').status === FccGlobalConstant.FORM_INVALID){
        this.form.get('alertChannelsText').setErrors(null);
      }
    } else{
      this.setAlertChannelsError();
    }
    const phoneumberFields = ['phoneNumbersInputBox','phoneNumberAddButton'];

    if(this.commonService.isNonEmptyValue(this.option) && this.option === FccGlobalConstant.TEMPLATE) {
      this.tabPanelRenderChangeForCreateTemplate('phoneNumbers');
    } else {
      this.alertRecipients.forEach(recipients => {
      if(this.form.get('phoneNumbers').value === 'Y' && (recipients === '04')) {
        this.toggleControls(this.form, phoneumberFields, true);
        this.validatePhoneNumberChips();
        } else if(!this.alertRecipients.includes('04') || (this.form.get('phoneNumbers').value === 'N')){
          this.toggleControls(this.form, phoneumberFields, false);
          this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [] });
          this.alertCustomRecipients = [];
          this.createCustomRecipientList(this.form.get('phoneNumberChips'), FccGlobalConstant.SMS, 'add');
          this.resetFieldValueOnToggle('phoneNumbersInputBox');
          this.form.get('phoneNumbersInputBox')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        }
      });
      const isRecipient05Included = this.alertRecipients.includes('05');
      const isCompanyPhoneEmpty = this.companyPhone === undefined || this.companyPhone === null;
      const isPhoneNumberY = this.form.get('phoneNumbers').value === 'Y';
      this.updateContactPersonErrMessage('contactPersonPhoneErrMessage', isRecipient05Included && isPhoneNumberY && isCompanyPhoneEmpty);
      this.validateEnableSave(this.form);
      if(this.alertRecipients.length === 0) {
        this.toggleControls(this.form, phoneumberFields, false);
        this.resetFieldValueOnToggle('phoneNumbersInputBox');
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [] });
        this.alertCustomRecipients = [];
      }
    }
    this.addAlertChannels(this.form.get('phoneNumbers').value, 'phoneNumbers');
  }

  updateContactPersonErrMessage(formControlName, condition) {
    const formControl = this.form.get(formControlName);
    const params = formControl[FccGlobalConstant.PARAMS];
  
    params[FccGlobalConstant.RENDERED] = condition;
    params[FccGlobalConstant.REQUIRED] = condition;
  
    if (condition) {
      formControl.setErrors({ invalid: true });
    } else {
      formControl.clearValidators();
      formControl.updateValueAndValidity();
      this.form.updateValueAndValidity();
    }
  }

  onClickTypeOfAlert(){
    const val=this.form.get('typeOfAlert').value;
    if(this.commonService.isNonEmptyValue(this.option) && this.option === FccGlobalConstant.TEMPLATE) {
    if (val!== null && val !== undefined && val !== FccGlobalConstant.EMPTY_STRING) {
      if(this.form.get('defaultFlag').value && this.ntfctnAlertTypes && this.ntfctnAlertTypes.length > 0){
        this.ntfctnAlertTypes.forEach(element =>{
          if(val === element.type){
            this.patchFieldParameters(this.form.get("alertChannels"), { options: element.channels });
          }
        });
      }
      else if(!this.form.get('defaultFlag').value && this.alertTypes && this.alertTypes.length > 0){
          this.alertTypes.forEach(element =>{
            if(val === element.type){
              this.patchFieldParameters(this.form.get("alertChannels"), { options: element.channels });
            }
          });
        }
      this.form.updateValueAndValidity();
    }
    this.callDynamicFields();
    this.validateEnableSave(this.form);
    } else {
    //const typeOfAlert=this.form.get('typeOfAlert').value;

    //  if (this.commonService.isnonEMptyString(typeOfAlert) && typeOfAlert === 'P200') {
    //   this.toggleControls(this.form, calendarAlertField, false);
    //  } else
    const prodcodearray=this.form.get('productCodes').value;
     if (this.commonService.isnonEMptyString(val) && val === 'P201') {
      this.toggleControls(this.form, this.submissionAlertField, false);
      this.toggleControls(this.form, this.calendarAlertField, true);
      this.setMandatoryFields(this.form, this.submissionMandatoryFields, false);
      this.setMandatoryFields(this.form, this.calendarMandatoryFields, true);
      this.form.addFCCValidators('nbDays', Validators.pattern(FccGlobalConstant.numberPattern),
              FccGlobalConstant.ZERO);
      if (prodcodearray=== null || prodcodearray === undefined || prodcodearray.length === 0) {
        this.form.get('calendarDateType')?.disable();
        this.form.updateValueAndValidity();
      }
    } else {
      this.toggleControls(this.form, this.calendarAlertField, false);
      this.toggleControls(this.form, this.submissionAlertField, true);
      this.setMandatoryFields(this.form, this.calendarMandatoryFields, false);
      this.setMandatoryFields(this.form, this.submissionMandatoryFields, true);
      if (prodcodearray === null || prodcodearray === undefined || prodcodearray.length === 0) {
        this.submissionMandatoryFields.forEach(field => {
          if (this.form.contains(field)) {
                this.form.get(field)?.disable();
          }
        });
        this.form.updateValueAndValidity();
      }
     }
    }
  }

  tabPanelRenderChangeForCreateTemplate(field){
    if(this.form.get(field) && this.form.get(field).value !== null){
      if(this.form.get(field).value === 'Y'){
        this.form.get('templateDetailsTab')[this.params][this.rendered] = true;
        this.form.get('saveTemplateButton')[this.params][this.rendered] = true;
      }else{
        this.form.get('templateDetailsTab')[this.params][this.rendered] = false;
        this.form.get('saveTemplateButton')[this.params][this.rendered] = false;
      }
    }
  }

  getCurrencyDetail() {
    if (this.form.get('ccy')[FccGlobalConstant.OPTIONS] && this.form.get('ccy')[FccGlobalConstant.OPTIONS].length === 0) {
      this.commonService.userCurrencies(this.curRequest).subscribe(
        response => {
          if (response.errorMessage && response.errorMessage === 'SESSION_INVALID') {
            this.sessionValidation.IsSessionValid();
          } else {
            response.items.forEach(
              value => {
                const ccy: { label: string, value: any } = {
                  label: value.isoCode,
                  value: {
                    label: value.isoCode,
                    // iso: `${value.isoCode} - ${this.toTitleCase(value.name)}`,
                    // country: value.principalCountryCode,
                    // currencyCode: value.isoCode,
                    // shortName: value.isoCode,
                    // name: value.name
                  }
                };
                this.currency.push(ccy);
              });
            this.currency = this.changeToAlphabeticalOrder(this.currency);
            this.patchFieldParameters(this.form.get('ccy'), { options: this.currency });
          }
          if (this.form.get('ccy').value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.currency, 'ccy', this.form);
            if (valObj) {
              this.form.get('ccy').patchValue(valObj[`value`]);
            }
          }
        });
    }
  }

  getLanguageDetail(){
    this.keysNotFoundList = this.fccGlobalConfiguration.configurationValuesCheck(this.configuredKeysList);
    if (this.keysNotFoundList.length !== 0) {
      this.commonService.getConfiguredValues(this.keysNotFoundList.toString()).subscribe(response => {
        if (response) {
          const Avllanguage = response.AVAILABLE_LANGUAGES.slice(1, response.AVAILABLE_LANGUAGES.length - 1).replace(/\s/g, '');
          this.initLanguage(Avllanguage, response.LANGUAGE);
        }
      });
    } else {
      const Avllangs = FccGlobalConfiguration.configurationValues.get('AVAILABLE_LANGUAGES').replace(/\s|\[|\]/g, '');
      this.initLanguage(Avllangs, FccGlobalConfiguration.configurationValues.get('LANGUAGE'));
    }
    if(this.option && this.option !== undefined && this.option === FccGlobalConstant.TEMPLATE){
      this.patchLanguageOption('alertLanguages');
    } else{
      this.patchLanguageOption('createAlertLanguages');
      this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.DISABLED] = true;
        //this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.READONLY] = true;
        this.form.get('createAlertLanguages').updateValueAndValidity();
    }
    this.language = this.changeToAlphabeticalOrder(this.language);
  }

  patchLanguageOption(field){
    if(this.form.get(field)) {
    this.patchFieldParameters(this.form.get(field), { options: this.language });
    if (this.form.get(field).value !== FccGlobalConstant.EMPTY_STRING) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.language, field, this.form);
      if (valObj) {
        this.form.get(field).patchValue(valObj[`value`]);
      }
    }
  }
  }

  initLanguage(AvlLangs, respLang) {
    AvlLangs = AvlLangs.split(',');
    AvlLangs.forEach(
    value => {
      const langLocal = this.commonService.checKlanguage(value);
      const lang: {label: string, value: any}
      = { label: langLocal ,
        value: { name: langLocal, code: value }
      };
      this.language.push(lang);
  });
}

toSubString(value) {
    return value.substring(0,2);
  }


  onClickProductCodes(){
    const defaultVal: { label: string; value: any } = {
      label: '*',
      value: '*'
    };
    if(this.form.get('defaultFlag').value && this.ntfctnAlertTypes && this.ntfctnAlertTypes.length > 0){
      this.form.get('productCodes')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get('productCodes')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
      this.form.get('productCodes')[FccGlobalConstant.PARAMS][FccGlobalConstant.SHOW_REQUIRED] = false;
      
    }else{
    const eventDataArray = [];
    eventDataArray.push(defaultVal);
    const val=this.form.get('productCodes').value;
    if (val!== null && val !== undefined && val.length !==0) {
      if (this.form.get('typeOfAlert').value === 'P201') {
        this.form.get('calendarDateType')?.enable();
        this.form.updateValueAndValidity();
        this.onClickCalendarDateType();
      } else{
          this.submissionMandatoryFields.forEach(field => {
            this.form.get(field)?.enable();
          });
          this.form.updateValueAndValidity();
       }
      this.onClickSubProductCode();
      this.form.get('productCodeList').setValue(val);
      this.form.get('productCodeList').updateValueAndValidity();
      this.onClickEventType();
      this.onClickProductStatus();
      this.onClickTransactionSubStatus();
    }
    else{
      if (this.form.get('typeOfAlert').value === 'P201') {
        this.form.get('calendarDateType')?.disable();
        this.form.updateValueAndValidity();
      } else{
          this.submissionMandatoryFields.forEach(field => {
            this.form.get(field)?.disable();
          });
          this.form.updateValueAndValidity();
       }
    }
    // else if(val!== null && val !== undefined && val !== FccGlobalConstant.EMPTY_STRING && val === '*') {
    //   this.patchFieldParameters(this.form.get('subProductCode'), { options: eventDataArray });
    //   this.form.get('productStatus').setValue('');
    //   this.form.get('transactionSubStatus').setValue('');
    //   this.patchFieldParameters(this.form.get('productStatus'), { options: eventDataArray });
    //   this.patchFieldParameters(this.form.get('transactionSubStatus'), { options: eventDataArray });
    // }
    this.callDynamicFields();
  }
    this.form.get('productCodes').updateValueAndValidity();
  }

  onClosedProductCodes() {
    this.createAlertDetail('productCodes','product_code');
  }

  // onClickSubProductCode() {
  //   this.getCodeDataForField('subProductCode',FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047);
  // }

  onClickSubProductCode(){
    const elementId = 'subProductCode';
    this.productCodes = this.form.get('productCodes').value;
    let elementValue = this.form.get(elementId).value;
    if (elementValue === null) {
      elementValue = FccGlobalConstant.EMPTY_STRING;
    }
    const subProdMultiVal: { label: string; value: any } = {
      label: '*',
      value: '*'
    };
    if ( elementValue.length >= 0) {
      let eventDataArray = [];
      if(this.productCodes.length > 1) {
        eventDataArray.push(subProdMultiVal);
      } else {
      this.productCodes.forEach(productCode => {
      eventDataArray.push(subProdMultiVal);
      this.codeData.codeId = FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047;
      this.codeData.productCode = productCode;
      this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
      this.codeData.language = localStorage.getItem('language') !== null ? localStorage.getItem('language') : '';
        this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
          response.body.items.forEach(responseValue => {
            const eventData: { label: string; value: any } = {
              label: responseValue.longDesc,
              value: responseValue.value
            };
            eventDataArray.push(eventData);
          });
          eventDataArray = this.changeToAlphabeticalOrder(eventDataArray);
        });
    });
    }
    this.patchFieldParameters(this.form.get(elementId), { options: eventDataArray });
  }
    this.form.get(elementId).updateValueAndValidity();
  }

  onClickEventType() {
    this.getCodeDataForField('eventType',FccGlobalConstant.CODEDATA_TRANSACTION_TYPE_CODE_N002);
  }

  onClickProductStatus() {
    this.getCodeDataForField('productStatus',FccGlobalConstant.CODEDATA_PRODUCT_STAT_CODE_N005);
  }

  onClickTransactionSubStatus() {
    this.getCodeDataForField('transactionSubStatus',FccGlobalConstant.CODEDATA_PRODUCT_SUB_STAT_CODE_N015);
  }

  onClickCalendarDateType() {
    const elementId = 'calendarDateType';
    this.productCodes = this.form.get('productCodes').value;
    let elementValue = this.form.get(elementId).value;
    if (elementValue === null) {
      elementValue = FccGlobalConstant.EMPTY_STRING;
    }
    if (elementValue.length >= 0) {
    this.fetchData(this.productCodes,this.commonService).then((allEventDataArrays) =>{

      let finalEventDataArray;
       if (this.productCodes.length > 1) {
           // Find intersection of all eventDataArrays
           finalEventDataArray = allEventDataArrays.reduce((a, b) =>
               a.filter(c => b.some(d => d.value === c.value))
           );
       } else {
           // If only one product code, add all columns
           finalEventDataArray = allEventDataArrays[0];
       }
       
      this.patchFieldParameters(this.form.get(elementId), { options: finalEventDataArray });
         this.form.get(elementId).updateValueAndValidity();
         if(finalEventDataArray && finalEventDataArray.length === 0){
           this.form.get(elementId).setErrors({ emptyCalendarDateTypeOptions: true });
           this.form.get(elementId).markAsDirty();
           this.form.get(elementId).markAsTouched();
         }else{
           this.form.get(elementId).clearValidators();
           this.form.get(elementId).updateValueAndValidity();
         }
    });
}
}

async fetchData(productCodes,commonService) {
  const allEventDataArrays = [];
    for (const productCode of productCodes) {
      try{
        const response = await commonService.getCalendarDatesTydeDetails(productCode).toPromise();
        let eventDataArray = [];
        if (response.status === 200) {
            response.body.items.forEach(responseValue => {
            const eventData: { label: string; value: any; count: any} = {
              label: responseValue.localizaton,
              value: responseValue.columnName,
              count: 0
            };
            eventDataArray.push(eventData);
          });
          eventDataArray = this.changeToAlphabeticalOrder(eventDataArray);
          allEventDataArrays.push(eventDataArray);
    }else {
          // Error non-200 status codes (e.g., 400, 500)
          console.error(`Error fetching data for product code ${productCode}. Status code: ${response.status}`);
      }
    } catch (error) {
      const eventDataArray = [];
      allEventDataArrays.push(eventDataArray);
      console.error(`Error fetching data for product code ${productCode}. Exception: ${error.message}`);
    }
    }
  return allEventDataArrays;
}



  getCodeDataForField(fieldName,codeID){
    const elementId = fieldName;
    this.productCodes = this.form.get('productCodes').value;
    let elementValue = this.form.get(elementId).value;
    if (elementValue === null) {
      elementValue = FccGlobalConstant.EMPTY_STRING;
    }
    const multiVal: { label: string; value: any } = {
      label: '*',
      value: '*'
    };
    if ( elementValue.length >= 0) {
      let eventDataArray = [];
      if(this.productCodes.length === 1 && (this.form.get('productCodes').value[0]) === '*' &&
        (elementId === 'productStatus' || elementId === 'transactionSubStatus')) {
        eventDataArray.push(multiVal);
      } else if(this.productCodes.length === 1 && (this.form.get('productCodes').value[0]) !== '*') {
      this.productCodes.forEach(productCode => {
      if(elementId !== 'transactionSubStatus'){
        eventDataArray.push(multiVal);
      }
      this.codeData.codeId = codeID;
      this.codeData.productCode = productCode;
      this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
      this.codeData.language = localStorage.getItem('language') !== null ? localStorage.getItem('language') : '';
        this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
          response.body.items.forEach(responseValue => {
            const eventData: { label: string; value: any } = {
              label: responseValue.longDesc,
              value: responseValue.value
            };
            eventDataArray.push(eventData);
          });
          eventDataArray = this.changeToAlphabeticalOrder(eventDataArray);
        });
    });
    } else {
      //this.productCodes.forEach(productCode => {
      if(elementId !== 'transactionSubStatus'){
        eventDataArray.push(multiVal);
      }
      this.codeData.codeId = codeID;
      this.codeData.productCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
      this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
      this.codeData.language = localStorage.getItem('language') !== null ? localStorage.getItem('language') : '';
        this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
          response.body.items.forEach(responseValue => {
            const eventData: { label: string; value: any } = {
              label: responseValue.longDesc,
              value: responseValue.value
            };
            eventDataArray.push(eventData);
          });
          eventDataArray = this.changeToAlphabeticalOrder(eventDataArray);
        });
    //});
    }
    this.patchFieldParameters(this.form.get(elementId), { options: eventDataArray });
  }
    this.form.get(elementId).updateValueAndValidity();
  }

onClickAlertCorporateIcons(){
  this.companyDataArray = [];
  const header = this.translateService.instant('Corporates');
  const productCode = 'productCode';
  const subProductCode = 'subProductCode';
  const headerDisplay = 'headerDisplay';
  const buttons = 'buttons';
  const savedList = 'savedList';
  const option = 'option';
  const downloadIconEnabled = 'downloadIconEnabled';
  const obj = {};
  obj[productCode] = '';
  obj[option] = 'CustomerDetails';
  obj[subProductCode] = '';
  obj[buttons] = false;
  obj[savedList] = false;
  obj[headerDisplay] = false;
  obj[downloadIconEnabled] = false;
  const urlOption = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
  const tnxType = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
  let companyExists = false;
  if (urlOption === FccGlobalConstant.TEMPLATE) {
    const templateCreation = 'templateCreation';
    obj[templateCreation] = true;
  }
  this.resolverService.getSearchData(header, obj);

  this.corporateResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
    if (response && response !== null && response.responseData && response.responseData !== null) {
      if (Array.isArray(response.responseData)) {
        this.selectedCorporateLength = response.responseData.length;
        if(this.mode === FccGlobalConstant.DRAFT_OPTION && this.companyDetails.length>0){
          this.companyDetails = [];
        }
        if (response.responseData.length === 1) {
          this.corporateCompanyID = response.responseData[0].company_id;
          this.companyName = response.responseData[0].abbv_name;
          this.form.get('alertCorporate').setValue(this.companyName);
          this.populateEntityForCompany(this.corporateCompanyID);
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
          this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.REQUIRED] = true;
        //  this.form.get('alertCorporateEntityIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
          this.onClickAlertCorporateEntity();
        }else if(response.responseData.length > 1){
          let stringValue: string = this.form.get('alertCorporate').value;
          response.responseData.forEach((value) => {
              const company: { abbv_name: string; company_id: any } = {
                      abbv_name: value.abbv_name,
                      company_id: value.company_id,
                    };
                    this.companyDetails.forEach((company) => {
                      if(company.company_id === value.company_id) {
                        companyExists = true;
                      }
                  });
                  if(!companyExists) {
                    this.companyDetails.push(this.getCorporateEntityDetails(value.company_id,
                      value.abbv_name,true));
                    }
                    if(this.companyDataArray.length === 0){
                      this.form.get('alertCorporate').setValue(value.abbv_name);
                    }
                    else{
                      if(this.commonService.isnonEMptyString(stringValue)) {
                        stringValue = stringValue +','+ value.abbv_name;
                      } else {
                        stringValue = value.abbv_name;
                      }
                    }
                    this.companyDataArray.push(company);

                  });
          this.setAlertCustomerFieldValue('alertCorporate',stringValue);
          this.patchFieldParameters(this.form.get('alertCorporateEntity'), { options: [this.multiEntityObj] });
          const entityVal=this.form.get('alertCorporateEntity').value;
          if(this.commonService.isnonEMptyString(entityVal) && entityVal?.value !== '*'){
            this.form.get('alertCorporateEntity').patchValue('*');
          }
          this.patchDropdownFieldValue(this.entityDataArray, 'alertCorporateEntity');
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
          this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
          this.form.get('companyAlertsTemplate').setValue(this.companyDetails);
          this.form.get('companyAlertsTemplate').updateValueAndValidity();
      //    this.form.get('alertCorporateEntityIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;

        }
      }
      if(this.corporateDetailsLength === this.selectedCorporateLength) {
        this.form.get("includeAllCorporates").setValue("Y");
        const event = { checked: this.form.get('includeAllCorporates').value };
        this.onClickIncludeAllCorporates(event);
      }
      this.form.updateValueAndValidity();
    }
  });

}

getCorporateEntityDetails(companyId,abbvName,isMultiCorporate,entities?){
  const company: { company_id: any ; company_abbv_name: string; entity_id:any[]} = {
    company_id: companyId,
    company_abbv_name: abbvName,
    entity_id : isMultiCorporate ? ['*']: entities
  };
  return company;
}

 populateEntityForCompany(companyId){
  this.getEntityId(companyId).then((entityDataArray) =>{
      this.patchDropdownFieldValue(entityDataArray,'alertCorporateEntity');
  }
);
}

async getEntityId(companyId) {
  this.entityDataArray = [this.multiEntityObj];
  if(companyId !== '*'){
  const res = await this.commonService
    .getFormValuesForCorporate(
      FccGlobalConstant.STATIC_DATA_LIMIT,
      companyId,
      this.fccGlobalConstantService.corporateEntities
    ).toPromise();
    if (res.status === 200) {
      this.fetching = false;
      res.body.items.forEach((value) => {
        const entity: { label: string; value: any } = {
          label: value.shortName,
          value: {
            label: value.shortName,
            name: value.name,
            value: value.id,
          },
        };
        this.entityDataArray.push(entity);
      });
      this.entityDataArray = this.changeToAlphabeticalOrder(this.entityDataArray);
      this.patchFieldParameters(this.form.get('alertCorporateEntity'), { options: this.entityDataArray });
  }else {
      // Error non-200 status codes (e.g., 400, 500)
      console.error(`Error fetching entity data for company ${companyId}. Status code: ${res.status}`);
  }
  }
  return this.entityDataArray;
}

populateDropdownOptionsForProduct(field) {
  // this.codeID = this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
  // this.dropdownValues = this.codeDataService.getCodeData(this.codeID, FccGlobalConstant.PRODUCT_AL,
  //   FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, field);
  //this.entityDataArray = [{ label: '*', value: '*' }];

  // commenting as * is not needed as an option for dropdown MPS-84153
  //   const productCodesDataArray = [{ label: '*', value: '*' }];
  const productCodesDataArray = [];
  this.commonService.getAvailableProductsList().subscribe(
    response => {
      response.body.items.forEach(
        value => {
          const ProductCodesData: { label: string; value: any } = {
            label: `${this.translateService.instant(value.prodCodeKey)}`,
            value: value.prodCode
          };
          productCodesDataArray.push(ProductCodesData);
        });
      // this.patchFieldParameters(this.form.get(elementId), { options: currencyDataArray });
      // this.baseCurrency = response.baseCurrency;
      // const valObj = this.dropdownAPIService.getValueObj(response.baseCurrency, currencyDataArray);
      // if (valObj && this.commonService.isEmptyValue(this.form.get(elementId).value)) {
      //   this.form.get(elementId).patchValue(valObj[`value`]);
      // }
      this.sortProductCodeList.next(true);
    },
  );
  if (this.form.get('productCodes').value !== FccGlobalConstant.EMPTY_STRING) {
    const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.products, 'productCodes', this.form);
    if (valObj) {
      this.form.get('productCodes').patchValue(valObj[`value`]);
    }
  }
  this.sortProductCodeList.subscribe((val) => {
    if (val) {
      this.patchFieldParameters(this.form.get(field), { options: this.changeToAlphabeticalOrder(productCodesDataArray) });
      this.sortProductCodeList.next(false);
    }
  });
  this.patchFieldParameters(this.form.get(field), { options: this.changeToAlphabeticalOrder(productCodesDataArray) });
}

onClickAlertToOptions(){
  if(this.form.get('alertToOptions').value === '02'){
    this.form.get('alertCorporate')[this.params][FccGlobalConstant.RENDERED] = true;
    this.form.get('alertCorporateIcons')[this.params][FccGlobalConstant.RENDERED] = true;
    this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.RENDERED] = true;
    this.form.get('includeAllCorporates')[this.params][FccGlobalConstant.RENDERED] = true;
    if(this.mode !== 'view'){
    // Create a mock event with 'checked' set to value of includeAllCorporates
    const event = { checked: this.form.get('includeAllCorporates').value };
    this.onClickIncludeAllCorporates(event);
    }
    this.form.get('alertCorporateEntity').markAsTouched();
    this.form.get('alertCorporateEntity').updateValueAndValidity();
    if(this.commonService.isEmptyValue(this.corporateDetails)){
      this.initCorporateValues();
    }
    this.onBlurTemplateName();
  }else{
    this.form.get('alertCorporate')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('alertCorporateIcons')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('includeAllCorporates')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('alertCorporateEntity')[this.params][FccGlobalConstant.REQUIRED] = false;
    this.form.get('alertCorporateEntity').clearValidators();
    this.form.get('alertCorporateEntity').markAsTouched();
    this.form.get('alertCorporateEntity').updateValueAndValidity();
  }
  this.validateEnableSave(this.form);
}

validateEnableSave(form : FCCFormGroup) {
  let isFormValid = true;
  for (const field in form.controls) {
    const control = form.get(field);
    if( control instanceof FCCFormControl){
      if(control['params'].required) {
        if(control['key'] === 'typeOfAlert' && this.mode === FccGlobalConstant.DRAFT_OPTION) {
          if(!(this.editTypeOfAlertValid)) {
            isFormValid = false;
            break;
          }
        } else if(!(control.valid)) {
          if((control['key'] === 'alertCustomer' || control['key'] === 'alertCorporate') 
          && this.mode === FccGlobalConstant.DRAFT_OPTION && this.form.get('includeAllCorporates').value === 'Y') {
            isFormValid = true;
          } else {
            isFormValid = false;
            break;
          }
        }
      }
  }
  }
  let isParentFormValid = isFormValid;
  if(this.option === 'TEMPLATE'){
    isParentFormValid = isFormValid && !this.alertParentForm.invalid;
  }
  this.commonService.checkSubmitButton.next(isParentFormValid);
}

callDynamicFields(){
  // if(this.form.controls.productCode.value && this.form.controls.productCode.value instanceof Array &&
  //   this.form.controls.productCode.value.length > 0 && this.form.controls.typeOfAlert && this.form.controls.typeOfAlert !== undefined){
  // if(this.form.controls.productCode.value.length === 1 && this.form.controls.productCode.value[0] !== '*'){
//     this.loadDynamicFields(this.form.controls.typeOfAlert.value, this.form.controls.productCode.value[0]);
//  }
    // use this condition when multi select is enabled
  if(this.commonService.isnonEMptyString(this.form.controls.productCodes.value)
      && this.form.controls.typeOfAlert && this.form.controls.typeOfAlert !== undefined){
    if(this.form.controls.productCodes.value !== undefined && this.form.controls.productCodes.value!== '*'){
      this.loadDynamicFields(this.form.controls.typeOfAlert.value, this.form.controls.productCodes.value);
    }
    // replace till here for multi select option of language
    else{
      this.loadDynamicFields(this.form.controls.typeOfAlert.value, FccGlobalConstant.PRODUCT_AL);
    }
  }
}

loadDynamicFields(alertType: string, product: string){
      this.commonService.getDynamicAddFieldData(alertType, product).subscribe(response => {
        if (response && response.body && response.body.phrasesAddFieldData) {
          this.addField = [];
          response.body.phrasesAddFieldData.forEach(value => {
            const column: { label: string; value: any } = {
              label: this.commonService.decodeHtml(value.localizedFieldName),
              value: {
                label: this.commonService.decodeHtml(value.localizedFieldName),
                columnId: value.fieldId,
                fieldType: value.fieldType
              }
            };
            this.addField.push(column);
          });
          this.addField = this.changeToAlphabeticalOrder(this.addField);
          this.commonService.addFieldUpdateOptionsEvent.next([true, this.addField]);
          this.addField = [];
        }
      });
}
onKeypressBodyOfEmail(event: any){
  this.innerHTMLBodyOfEmail = event.srcElement.innerHTML;
}

onEditorAddFieldNodeEventRaised(event , key, langCode){
  if(event){
    const htmlContentData = event.innerHTML;
    let alertLangTemplate = this.alertMultiLanguageTemplates.get(langCode);
    if(!alertLangTemplate){
      alertLangTemplate = {
          subjectOfEmail: '',
          bodyOfEmail: '',
          signatureOfEmail: '',
          bodyOfSMS: ''
        };
    }
    const keyName = key.substring(2);
    if(keyName === 'subjectOfEmail'){
      alertLangTemplate.subjectOfEmail = htmlContentData;
    } else if(keyName === 'bodyOfEmail'){
      alertLangTemplate.bodyOfEmail = htmlContentData;
    } else if(keyName === 'signatureOfEmail'){
      alertLangTemplate.signatureOfEmail = htmlContentData;
    } else if(keyName === 'bodyOfSMS'){
      alertLangTemplate.bodyOfSMS = htmlContentData;
    }
    this.alertMultiLanguageTemplates.set(langCode, alertLangTemplate);
    this.langEditFormValues.set(key, htmlContentData);
  }
}

onEditoraddFieldEventRaised(event , key, parentKey, langCode){
  const localizedVal = event.value.label;
  const columnName = event.value.columnId;
  const fieldType = event.value.fieldType;
  let currentHtmlContent = '';
  if (localizedVal && columnName) {
    const htmlContentData = '<input id="';
    const htmlContentData1 = htmlContentData + columnName 
    + '" role="textbox" class="rte-editor-product-field" disabled="disabled" field-type="' +
     fieldType + '" type="button" value="' + localizedVal + '" />';
    let alertLangTemplate = this.alertMultiLanguageTemplates.get(langCode);
    if(!alertLangTemplate){
      alertLangTemplate = {
          subjectOfEmail: '',
          bodyOfEmail: '',
          signatureOfEmail: '',
          bodyOfSMS: ''
        };
    }
    const keyName = parentKey.substring(2);
    if(keyName === 'subjectOfEmail'){
      if(alertLangTemplate.subjectOfEmail && alertLangTemplate.subjectOfEmail.includes(parentKey)){
        alertLangTemplate.subjectOfEmail = htmlContentData1;
        currentHtmlContent = htmlContentData1;
      }else{
        alertLangTemplate.subjectOfEmail += htmlContentData1;
        currentHtmlContent += htmlContentData1;
      }
    } else if(keyName === 'bodyOfEmail'){
      if(alertLangTemplate.bodyOfEmail && alertLangTemplate.bodyOfEmail.includes(parentKey)){
        alertLangTemplate.bodyOfEmail = htmlContentData1;
        currentHtmlContent = htmlContentData1;
      }else{
        alertLangTemplate.bodyOfEmail += htmlContentData1;
        currentHtmlContent += htmlContentData1;
      }
    } else if(keyName === 'signatureOfEmail'){
      if(alertLangTemplate.signatureOfEmail && alertLangTemplate.signatureOfEmail.includes(parentKey)){
        alertLangTemplate.signatureOfEmail = htmlContentData1;
        currentHtmlContent = htmlContentData1;
      }else{
        alertLangTemplate.signatureOfEmail += htmlContentData1;
        currentHtmlContent += htmlContentData1;
      }
    } else if(keyName === 'bodyOfSMS'){
      if(alertLangTemplate.bodyOfSMS.includes(parentKey)){
        alertLangTemplate.bodyOfSMS = htmlContentData1;
        currentHtmlContent = htmlContentData1;
      }else{
        alertLangTemplate.bodyOfSMS += htmlContentData1;
        currentHtmlContent += htmlContentData1;
      }
    }
    let data = this.langEditFormValues.get(parentKey);
    let updatedHtmlContent = '';
    if(this.commonService.isEmptyValue(data)){
      data = '';
    }
    updatedHtmlContent = data + currentHtmlContent;
    this.langEditFormValues.set(parentKey, updatedHtmlContent);
    this.alertMultiLanguageTemplates.set(langCode, alertLangTemplate);
  }
}

onClickAddFieldBodyOfEmail(event: any){
  const localizedVal = event.value.label;
  const columnName = event.value.columnId;
  const fieldType = event.value.fieldType;
  let currentHtmlContent = '';
 // this.form.get('email').get('bodyOfEmail')['params'].options.setValue(null);
  if (localizedVal && columnName) {
    const htmlContentData =
    '<input role="textbox" class="rte-editor-product-field" disabled="disabled" field-type="' +
     fieldType + '" id="';
    const htmlContentData1 = htmlContentData + columnName + '" type="button" value="{ ' + localizedVal + ' }" />';
    this.htmlContentBodyOfEmail += htmlContentData1;

    //const currentHtmlContent = this.form.get('email').get('bodyOfEmail').value || '&nbsp;';
    if(this.innerHTMLBodyOfEmail && this.innerHTMLBodyOfEmail !== undefined){
      currentHtmlContent = this.innerHTMLBodyOfEmail;
    }
    const updatedHtmlContent = currentHtmlContent + htmlContentData1;
    this.form.get('email').get('bodyOfEmail').setValue(updatedHtmlContent);
  }
}

onClickAddField(event , key, parentKey, component){
  if(event.value){
  const localizedVal = event.value.label;
  const columnName = event.value.columnId;
  const fieldType = event.value.fieldType;
  if (localizedVal && columnName) {
    // component.insertNodeValue(localizedVal,columnName,fieldType);
  }
  this.createTemplateDetail();
}
}

onEditorCompEventRaised(event, key, langCode){
  if(event){
    this.getLanguageTemplate(event, key, langCode);
    this.setLanguageTemplate();
    this.updateAlertMapBasedOnLanguageValues(this.form.get('alertLanguages').value);
    this.createTemplateDetail();
  }
  this.onClickAlertToOptions();
  this.validateEnableSave(this.form);
}

setLanguageTemplate(){
  this.langEditFormValues.forEach((value: string, key: string) => {
    const langCode = key.substring(0,2);
    let alertLangTemplate = this.alertMultiLanguageTemplates.get(langCode);
    if(!alertLangTemplate){
      alertLangTemplate = {
          subjectOfEmail: '',
          bodyOfEmail: '',
          signatureOfEmail: '',
          bodyOfSMS: ''
        };
    }
    const keyName = key.substring(2);
    if(keyName === 'subjectOfEmail'){
      alertLangTemplate.subjectOfEmail = value;
    } else if(keyName === 'bodyOfEmail'){
      alertLangTemplate.bodyOfEmail = value;
    } else if(keyName === 'signatureOfEmail'){
      alertLangTemplate.signatureOfEmail = value;
    } else if(keyName === 'bodyOfSMS'){
      alertLangTemplate.bodyOfSMS = value;
    }
    this.alertMultiLanguageTemplates.set(langCode, alertLangTemplate);
  });

}

getLanguageTemplate(event, key, langCode){
  const innerHTMLData = event.srcElement.innerHTML;
  this.langEditFormValues.set(key, innerHTMLData);
  let alertLangTemplate = this.alertMultiLanguageTemplates.get(langCode);
  if(!alertLangTemplate){
    alertLangTemplate = {
        subjectOfEmail: '',
        bodyOfEmail: '',
        signatureOfEmail: '',
        bodyOfSMS: ''
      };
  }
  if(innerHTMLData !== ''){
    const keyName = key.substring(2);
    if(keyName === 'subjectOfEmail'){
      alertLangTemplate.subjectOfEmail = innerHTMLData;
    } else if(keyName === 'bodyOfEmail'){
      alertLangTemplate.bodyOfEmail = innerHTMLData;
    } else if(keyName === 'signatureOfEmail'){
      alertLangTemplate.signatureOfEmail = innerHTMLData;
    } else if(keyName === 'bodyOfSMS'){
      alertLangTemplate.bodyOfSMS = innerHTMLData;
    }
    this.alertMultiLanguageTemplates.set(langCode, alertLangTemplate);
    this.langEditFormValues.set(key,innerHTMLData);
  }
}

onKeypressSubjectOfEmail(event: any){
  this.innerHTMLSubjectOfEmail = event.srcElement.innerHTML;
  if(event.target.innerText.length > Number(this.form.get('email').get('subjectOfEmail')['params']['maxlength'])){
      this.form.get('email').get('subjectOfEmail').setErrors({ invalid: true });
      this.form.get('email').get('subjectOfEmail').updateValueAndValidity();
      this.form.updateValueAndValidity();
    }

}

onClosedAddField(){
  this.createTemplateDetail();
}

onInputSubjectOfEmail(event: any){
  this.createTemplateDetail();
  this.validateEnableSave(this.form.get('email') as FCCFormGroup);
}

onInputBodyOfEmail(event: any){
  this.createTemplateDetail();
  this.validateEnableSave(this.form.get('email') as FCCFormGroup);
}

onInputSignatureOfEmail(event: any){
  this.createTemplateDetail();
}

onInputBodyOfSMS(event: any){
  this.createTemplateDetail();
  this.validateEnableSave(this.form.get('sms') as FCCFormGroup);
}

onBlurSubjectOfEmail(){
  this.validateEnableSave(this.form.get('email') as FCCFormGroup);
}

onBlurBodyOfEmail(){
  this.validateEnableSave(this.form.get('email') as FCCFormGroup);
}

onBlurSignatureOfEmail(){
  this.validateEnableSave(this.form.get('email') as FCCFormGroup);
}

onBlurBodyOfSMS(){
  this.validateEnableSave(this.form.get('sms') as FCCFormGroup);
}

onClickAddFieldSubjectOfEmail(event: any){
  const localizedVal = event.value.label;
  const columnName = event.value.columnId;
  const fieldType = event.value.fieldType;
  let currentHtmlContent = '';
 // this.form.get('email').get('bodyOfEmail')['params'].options.setValue(null);
  if (localizedVal && columnName) {
    const htmlContentData =
    '<input role="textbox" class="rte-editor-product-field" disabled="disabled" field-type="' +
     fieldType + '" id="';
    const htmlContentData1 = htmlContentData + columnName + '" type="button" value="{ ' + localizedVal + ' }" />';
    this.htmlContentSubjectOfEmail += htmlContentData1;

    //const currentHtmlContent = this.form.get('email').get('bodyOfEmail').value || '&nbsp;';
    if(this.innerHTMLSubjectOfEmail && this.innerHTMLSubjectOfEmail !== undefined){
      currentHtmlContent = this.innerHTMLSubjectOfEmail;
    }
    const updatedHtmlContent = currentHtmlContent + htmlContentData1;
    this.form.get('email').get('subjectOfEmail').setValue(updatedHtmlContent);
  }
}

onKeypressBodyOfSMS(event: any){
  this.innerHTMLBodyOfSMS = event.srcElement.innerHTML;

}

onClickAddFieldBodyOfSMS(event: any){
  const localizedVal = event.value.label;
  const columnName = event.value.columnId;
  const fieldType = event.value.fieldType;
  let currentHtmlContent = '';
  if (localizedVal && columnName) {
    const htmlContentData =
    '<input role="textbox" class="rte-editor-product-field" disabled="disabled" field-type="' +
     fieldType + '" id="';
    const htmlContentData1 = htmlContentData + columnName + '" type="button" value="{ ' + localizedVal + ' }" />';
    this.htmlContentBodyOfSMS += htmlContentData1;

    //const currentHtmlContent = this.form.get('email').get('bodyOfEmail').value || '&nbsp;';
    if(this.innerHTMLBodyOfSMS && this.innerHTMLBodyOfSMS !== undefined){
      currentHtmlContent = this.innerHTMLBodyOfSMS;
    }
    const updatedHtmlContent = currentHtmlContent + htmlContentData1;
    this.form.get('sms').get('bodyOfSMS').setValue(updatedHtmlContent);
  }
}

getAlertTypeAndChannels(){
  this.commonService.getLargeParamDataForAlert(FccGlobalConstant.PARAMETER_P99C).subscribe(response => {
    if (response && response.largeParamDetails && response.largeParamDetails.length > 0) {
      response.largeParamDetails.forEach(element => {
        let channelsList: any[] = [];
        if(element.largeParamDataList && element.largeParamDataList.length > 0){
        element.largeParamDataList.forEach(keyElement => {
          const channelData: { label: string; value: any } = {
            label: `${this.translateService.instant("N050_"+keyElement.data_1)}`,
            value: keyElement.data_1
          };
          channelsList.push(channelData);
        });
        channelsList = this.changeToAlphabeticalOrder(channelsList);
      }
        const alertData:{type: string, channels: string[]} ={
          type: element.largeParamKeyDetails.key_2,
          channels : channelsList,
        };
        const typeData: { label: string; value: any } = {
          label: element.largeParamKeyDetails.key_4,
          value: element.largeParamKeyDetails.key_2
        };
        if(typeData.value === 'P201' || typeData.value === 'P200') {
          this.types.push(typeData);
          this.alertTypes.push(alertData);
        }else{
          if(this.form.get('defaultFlag').value){
            this.ntfctnAlertTypes.push(alertData);
            this.types.push(typeData);
          }
        }
      });
      this.types = this.changeToAlphabeticalOrder(this.types);
      this.patchFieldParameters(this.form.get("typeOfAlert"), { options: this.types });
    }
    if (this.mode && this.mode !== undefined && this.mode === FccGlobalConstant.INITIATE){
    this.form.get("typeOfAlert").setValue('P200');
    }

    this.form.updateValueAndValidity();
});
}

onClickAlertLanguages(event){
  if(event && event.value){
    this.langCodes = event.value;
    this.commonService.addMultiLanguageAlert.next([event.value, this.langEditFormValues]);
    this.updateAlertMapBasedOnLanguageValues(event.value);
  }
  this.showTemplateDetails();
  this.onBlurTemplateName();
  this.createTemplateDetail();
}

onClosedAlertLanguages() {
  this.createAlertDetail('alertLanguages', 'alert_language');
}

changeToAlphabeticalOrder(dropdownList: any){
  dropdownList.sort((a, b) => {
    const x = a.label.toLowerCase();
    const y = b.label.toLowerCase();
    if (x < y) { return -1; }
    if (x > y) { return 1; }
    return 0;
  });
  return dropdownList;
}

onClickUploadLogoButton(){
  const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(AlertsFileUploadDialogComponent, {
      header: `${this.translateService.instant('fileDetails')}`,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir }
    });
    dialogRef.onClose.subscribe(() => {
      this.hideShowDeleteWidgetsService.customiseSubject.next(false);
      this.showUploadedFiles();
    });
}

  showUploadedFiles(): void {
    if(this.fileList()[this.fileList().length-1] && this.fileList()[this.fileList().length-1].attachmentId){
      this.attachmentId = this.fileList()[this.fileList().length-1].attachmentId;
    }
    if(this.attachmentId){
      this.commonService.downloadAttachments(this.attachmentId).subscribe(
        response => {
          let fileType;
          if (response.type) {
            fileType = response.type;
          } else {
            fileType = 'application/octet-stream';
          }
          this.imageUrl = response.url;
          this.showImage();

        while(this.fileList().length > 1) {
          this.commonService.deleteAttachments(this.fileList()[0].attachmentId).subscribe();
          this.fileList().shift();
        }
      });
      this.createTemplateDetail();
    }
  }

  onClickDeleteLogoButton(){
    this.commonService.deleteAttachments(this.fileList()[0].attachmentId).subscribe();
    this.fileUploadSuccessDiv[0].innerHTML= '';
    this.form.controls['email'].get('fileUploadSuccess').setValue('');
    this.form.controls['email'].get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.controls['email'].get('deleteLogoButton')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.REQUIRED] = false;
    this.form.controls['email'].get('imageUploadError').clearValidators();
    this.form.controls['email'].get('imageUploadError').updateValueAndValidity();
    if(this.form.controls['email'].get('subjectOfEmail').status!== FccGlobalConstant.FORM_INVALID &&
      this.form.controls['email'].get('bodyOfEmail').status!== FccGlobalConstant.FORM_INVALID){
        this.form.controls['email'].clearValidators();
      }
    this.form.controls['email'].updateValueAndValidity();
    this.form.updateValueAndValidity();
    this.fileList().shift();
    this.attachmentId = undefined;
    this.validateEnableSave(this.form);
    this.createTemplateDetail();

  }

  showImage(){
    // Use this URL as the source for an image element
    const image = document.createElement('img');
    image.className = "imageStyle";
    image.onload = () => {
      if(image.naturalWidth > 100 || image.naturalHeight > 100){
          this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.RENDERED] = true;
          this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.REQUIRED] = true;
          this.form.controls['email'].get('imageUploadError').setErrors({ invalid : true });
          this.form.updateValueAndValidity();
      }
      else{
        this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.RENDERED] = false;
        this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.controls['email'].get('imageUploadError').clearValidators();
        this.form.updateValueAndValidity();
      }
      this.validateEnableSave(this.form.get('email') as FCCFormGroup);
    };
    image.src = this.imageUrl;
    // Append the image to the body (or any other container element)
    if(image.outerHTML.includes('<img ')){
      this.form.controls['email'].get('fileUploadSuccess').setValue(image.outerHTML);
      this.form.controls['email'].get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.controls['email'].get('deleteLogoButton')[this.params][FccGlobalConstant.RENDERED] = true;
    }
    else{
      this.form.controls['email'].get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.controls['email'].get('deleteLogoButton')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.controls['email'].get('imageUploadError')[this.params][FccGlobalConstant.RENDERED] = false;
    }


    this.fileUploadSuccessDiv= document.getElementsByClassName('fileUploadSuccess');
    if(this.fileUploadSuccessDiv[0]){
      this.fileUploadSuccessDiv[0].innerHTML= image.outerHTML;
    }else if(this.commonService.isNonEmptyValue(this.alertTemplateId) && this.mode === FccGlobalConstant.DRAFT_OPTION
    && this.form.controls['email'].get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED]){
      this.form.controls['email'].get('fileUploadSuccess')[this.params]['label'] = image.outerHTML;
    }
      this.form.updateValueAndValidity();
  }

  fileList() {
    return this.uploadFile.getList();
  }

onChangeFilebrowseButton(event) {
  const mt700Upload = localStorage.getItem('mt700Upload');
  const emailForm = this.form.controls['email'];
  this.commonService.fileUploadHandlerService.onChangeFilebrowseButton(event, emailForm, this.fileModel,
  this.fileUploadMaxSize, this.sizeOfFileRegex, mt700Upload, this.validFileExtensions,
  this.errorMsgFileExtensions, this.getFileExt(event.files[0].name), this.fileUploadRegex);
  if (mt700Upload === FccGlobalConstant.OTHER) {
    this.fileModel = new ELMT700FileMap(event.files[0], event.files[0].name,
    event.files[0].name,
    this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
    this.getFileSize(event.files[0].size), null, null, null, null, null);
  } else {
    this.fileModel = new FileMap(event.files[0], event.files[0].name, event.files[0].name,
    this.getFileExt(event.files[0].name), this.getFileExtPath(event.files[0].name),
    this.getFileSize(event.files[0].size), null, null, null, null, null, event.files[0].type);
  }
  this.commonService.setIsMT700Upload(null);
  if(this.fileModel.attachmentId != null){
    this.attachmentId = this.fileModel.attachmentId;
    this.createTemplateDetail();
  }

}

extractLanguagesAndChannels(responseLanguageDetails){
  const languageCodes = [];
  const channelCodes = [];
  const values = new Map<string, string>();
  responseLanguageDetails.forEach(LanguageDetails => {
    Object.keys(LanguageDetails).forEach(function(langCode) {
      const isLangCodeExist = languageCodes.find(x => x === langCode);
      if (!isLangCodeExist) {
        languageCodes.push(langCode);
      }
      Object.keys(LanguageDetails[langCode]).forEach(function(channelCode) {
        const isChannelCodeExist = channelCodes.find(x => x === channelCode);
        if (!isChannelCodeExist) {
          channelCodes.push(channelCode);
        }
        const langCodeData = LanguageDetails[langCode][channelCode];
            if (channelCode === '01') {
              values.set(langCode + 'subjectOfEmail', langCodeData.subject);
              values.set(langCode + 'bodyOfEmail', langCodeData.body);
              values.set(langCode + 'signatureOfEmail', langCodeData.signature);
            } else {
              values.set(langCode + 'bodyOfSMS', langCodeData.body);
            }
      });
    });
  });
  const langValues = [];
  const langs = [];
  languageCodes.forEach(langCode => {
    const langLocal = this.commonService.checKlanguage(langCode);
    const langValue = { name: langLocal, code: langCode };
    langValues.push(langValue);
  });
  this.form.get('alertChannels').setValue(channelCodes);
  this.form.get('alertChannels').updateValueAndValidity();
  langValues.forEach(lang => {
    const isExist = this.language.find(x => x.label === lang.name);
    langs.push(isExist);
  });
  this.langCodes = langValues;
  this.langEditFormValues = values;
  this.form.get('alertLanguages').setValue(this.getIndexOfAlertLanguagesList(langValues));
  this.form.get('alertLanguages').updateValueAndValidity();
  this.commonService.addMultiLanguageAlert.next([this.langCodes, this.langEditFormValues]);
  this.showTemplateDetails();
  this.setLanguageTemplate();
  this.createTemplateDetail();
}

getIndexOfAlertLanguagesList(langValues){
  const langs = [];
  langValues.forEach(lang => {
    const existedData = this.language.find(x => x.label === lang.name);
    if(existedData){
      langs.push(existedData.value);
    }
  });
  return langs;
}

editModeDataPopulate() {
  return new Promise((resolver) => {
  this.commonService.getAlertTemplateDetails(this.alertTemplateId).subscribe(responseData => {
    if(responseData && responseData.length>0){
      const responseObj = responseData[0];
      const responseLanguageDetails = [];
      if(responseData instanceof Array){
        responseData.forEach(data => {
          responseLanguageDetails.push(data.languageDetails);
        });
      }
      this.extractLanguagesAndChannels(responseLanguageDetails);
      if(responseObj.alertType) {
        this.editTypeOfAlertValid = true;
      }
      this.form.get("typeOfAlert").setValue(responseObj.alertType);
      const defaultFlag = responseObj.defaultFlag;
      this.form.get("defaultFlag").setValue(defaultFlag);
      this.getAlertTypeAndChannels();
      this.onClickTypeOfAlert();
      this.form.get("templateName").setValue(responseObj.templateName);
      this.alertTemplatePrevValue = responseObj.templateName;
      this.commonService.alertTemplateName = responseObj.templateName;
      this.form.get("templateId").setValue(responseObj.templateAlertId);
      this.form.get("alertTemplateDescription").setValue(responseObj.templateDescription);
      this.onBlurAlertTemplateDescription();
      this.form.get("alertToOptions").setValue(responseObj.alertCompanyType);
      this.onClickAlertToOptions();
      if(responseObj.productCode!=null){
      const productCodes = responseObj.productCode.split(",");
      this.form.get('productCodes').setValue(productCodes);
      this.onClickProductCodes();
      }
      this.form.get('activeFlag').setValue(responseObj.activeFlag);
      this.form.get('createdBy').setValue(responseObj.alertCreatedBy);
      this.form.get('createdTimestamp').setValue(responseObj.alertTemplateCreatedTimeStamp);
      const corporates : AlertsCorporateDetail[] = [];
      const channels = [];
      responseData.forEach(responseObject =>{
      const languageDetailObj = responseObject.languageDetails;
      const keys = ['en','fr','us','ar'];
      const subKeys = ['01','02'];
      if(languageDetailObj){
        keys.forEach(langCode => {
          if(languageDetailObj[langCode]){
            subKeys.forEach(channelCode => {
              if(languageDetailObj[langCode][channelCode]){
                channels.push(channelCode);
              if(channelCode === '01'){
                this.attachmentId = languageDetailObj[langCode][channelCode].logo;
                this.fileName = languageDetailObj[langCode][channelCode].file_name;
              }
            }
            });
          }
        });
      }
      const companyId= responseObject.companyId;
      if(this.commonService.isNonEmptyValue(companyId)){
        let entity,companyData;
        if(corporates.length > 0 && corporates.some(corporate => corporate.company.company_id === companyId)){
          corporates.forEach(element =>{
            if(companyId === element.company.company_id){
              entity=element.entity;
              if(this.commonService.isNonEmptyValue(responseObject.entityId) && !entity.includes(responseObject.entityId)){
                const entityObj = { value : responseObject.entityId };
                entity.push(entityObj);
              }
              companyData = element;
              companyData.entity = entity;
            }
          });

        }else {
          const company: { abbv_name: string; company_id: any } = {
            abbv_name: responseObject.companyAbbrevName,
            company_id: companyId,
          };
          entity=[];
          if(this.commonService.isNonEmptyValue(responseObject.entityId) && !entity.includes(responseObject.entityId)){
            const entityObj = responseObject.entityId ;
            entity.push(entityObj);
          }
          const companyData:{company: { abbv_name: string; company_id: any }, entity: string[]} ={
            company: company,
            entity : entity,
          };
          corporates.push(companyData);
        }
      }
    });
    // this.form.get('alertChannels').setValue(channels);
    this.previousChannelSelection = this.form.get('alertChannels').value;
    this.onClickAlertChannels();
    this.validateEnableSave(this.form);
    if(responseObj.alertCompanyType === '02'){
      if(corporates.length === 1){
        this.corporateCompanyID = corporates[0].company.company_id;
        this.form.get('alertCorporate').setValue(corporates[0].company.abbv_name);
        this.form.get('alertCorporateEntity').setValue(corporates[0].entity[0]);
        this.populateEntityForCompany(this.corporateCompanyID);
        //remove entity[0] and make it entity once multivalue development is done
        this.companyDetails.push(this.getCorporateEntityDetails(corporates[0].company.company_id,
          corporates[0].company.abbv_name,false,corporates[0].entity));
      }
      else{
        let stringValue = '';
        corporates.forEach(element =>{
          stringValue = stringValue + element.company.abbv_name + ',';
          this.companyDetails.push(this.getCorporateEntityDetails(element.company.company_id,
            element.company.abbv_name,true));
        });
        this.form.get('alertCorporate').setValue(stringValue.slice(0, -1));
        this.form.get('alertCorporateEntity').setValue('*');
        this.patchFieldParameters(this.form.get('alertCorporateEntity'), { options: [] });
        this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
        this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
      this.form.get('companyAlertsTemplate').setValue(this.companyDetails);
    }
    if(this.attachmentId){
      const fileModel = new FileMap(null, this.commonService.decodeHtml(this.fileName),
            null, null,
            null,
            null, this.attachmentId, null, null, null, null,
            null);
      this.uploadFile.pushFile(fileModel);
      this.showUploadedFiles();
    }
    this.form.updateValueAndValidity();
    this.validateEnableSave(this.form);
    this.stateService.setStateSection('alertGeneralDetails', this.form);
    this.disableFieldsBasedonDefaultFlag(defaultFlag);

    if(this.form.get('alertToOptions').value === '02'){
      if(this.form.get('alertCorporate').value === "*"){
        this.form.get("includeAllCorporates").setValue("Y");
        this.form.get('alertCorporate').setValue("");
        this.form.get("includeAllCorporates").updateValueAndValidity();
        this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('alertCorporateIcons')?.disable();
        this.form.get('alertCorporate')?.disable();
        this.form.get('alertCorporateEntity')?.disable();
        this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
      }else{
        this.form.get("includeAllCorporates").setValue("N");
        this.form.get("includeAllCorporates").updateValueAndValidity();
        this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('alertCorporateIcons')?.enable();
        this.form.get('alertCorporate')?.enable();
        this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
        this.form.get('alertCorporateEntity')?.enable();
        this.form.get("alertCorporateEntity")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      }
    }
    }
    resolver(true);
  },
  () => {
    resolver(false);
    this.commonService.redirectPage();
  });
});
}


disableFieldsBasedonDefaultFlag(defaultFlag: any){
  const formDisabledKeys = ["alertCorporateEntity", "alertCustomerEntity", "alertCorporate","alertCorporateIcons",
  "productCodes", "alertChannels" , "alertLanguages", "activeFlag"];
  const formReadOnlyKeys = ["alertToOptions"];
  const flag = defaultFlag === FccGlobalConstant.CODE_Y;
  formDisabledKeys.forEach((key) => {
      this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = flag;
  });
  formReadOnlyKeys.forEach((key) => {
    this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = flag;
  });
  if(flag){
    this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('alertCorporate')?.disable();
    this.form.get('alertCorporateEntity')?.disable();
    this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
  }else{
    // this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('alertCorporate')?.enable();
    this.form.get('alertCorporateEntity')?.enable();
    this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
  }
  this.form.get("templateName")[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
  this.form.updateValueAndValidity();
}

editModeDataPopulateForAlert() {
  return new Promise((resolver) => {
    // API call
  this.commonService.getAlertDetails(this.companyAlertId).subscribe(responseData => {
    if(responseData){
      const responseObj = responseData;
      this.alertData = responseObj;
      this.form.get("alertId").setValue(this.companyAlertId);
      if(responseObj.alertType) {
        this.editTypeOfAlertValid = true;
      }
      this.form.get("typeOfAlert").patchValue(responseObj.alertType);
      this.onClickTypeOfAlert();
      this.form.get("alertName").setValue(responseObj.companyAlertName);
      this.alertPrevValue = responseObj.companyAlertName;
      this.commonService.alertName = responseObj.companyAlertName;
      this.form.get("alertDescription").setValue(responseObj.companyAlertDescription);
      this.onBlurAlertDescription();
      this.form.get('createAlertLanguages').setValue(responseObj.language);
      let customerCompanyId;
      if(this.companyType === FccGlobalConstant.N010_CUSTOMER) {
        this.form.get('alertCustomerEntity').patchValue(responseObj.entityId);
        this.populateEntityForCustomer(this.loggedInUserCompanyId);
        this.form.get('alertCustomerEntity')[this.params]['showValue'] = true;
      }
      if(responseObj.companyDetailsAlert.length === 0 || responseObj.companyDetailsAlert.length === 1){
        let element: any;
        if(responseObj.companyDetailsAlert[0]) {
        element = responseObj.companyDetailsAlert[0];    
        customerCompanyId = responseObj.companyId;
        this.form.get('alertCustomer').setValue(element.customer_abbv_name);
        //remove entity[0] and make it entity once multivalue development is done
        this.form.get('alertCustomerEntity').patchValue(responseObj.entityId);
        this.populateEntityForCustomer(element.companyId);
        this.form.get('alertCustomerEntity')[this.params]['showValue'] = true;
        this.companyDetails.push(this.getCustomerEntityDetails(element.companyId,
          element.customer_abbv_name,false,responseObj.entityId));
          this.createCompanyDetails(this.companyDetails);
          this.form.updateValueAndValidity();
        }
      }
      else{
        let stringValue = '';
        responseObj.companyDetailsAlert.forEach(element =>{
          stringValue = stringValue + element.customer_abbv_name + ',';
          this.companyDetails.push(this.getCustomerEntityDetails(element.companyId,
            element.customer_abbv_name,true));
        });
        this.form.get('alertCustomer').setValue(stringValue.slice(0, -1));
        this.form.get('alertCustomerEntity').setValue('*');
        this.patchFieldParameters(this.form.get('alertCustomerEntity'), { options: [] });
        this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
        this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.createCompanyDetails(this.companyDetails);
        this.form.updateValueAndValidity();
      }
      const amountRange = responseObj.amtSign;
      this.form.get('amountRange').setValue(amountRange);

      this.onClickAmountRange();
      if(this.form.get('ccy')[this.params][FccGlobalConstant.DISABLED] === false) {
        this.form.get('ccy').patchValue(responseObj.amtCurcode);
        this.form.get('currencyValue').setValue(responseObj.amtCurcode);
        this.form.get('ccy')[this.params]['showValue'] = true;
        const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.currency, 'ccy', this.form);
        if (valObj) {
          this.form.get('ccy').patchValue(valObj[`value`]);
        }
        if(responseObj.amt!=null || responseObj.amt!=0) {
          this.form.get('amount').setValue(responseObj.amt);
        }
      }
      this.form.get('createdBy').setValue(responseObj.alertCreatedBy);
      this.form.get('createdTimestamp').setValue(responseObj.alertCreatedTimeStamp);
      if(responseObj.productCode_list!=null){
        const productCode = responseObj.productCode_list;
        this.form.get('productCodes').setValue(productCode);
      }
      this.onClosedProductCodes();
      this.onClickProductCodes();
      this.form.get('productStatus').patchValue(responseObj.product_status);
      this.form.get('subProductCode').patchValue(responseObj.subProductCode);
      this.form.get('transactionSubStatus').patchValue(responseObj.transaction_sub_status);
      this.form.get('eventType').patchValue(responseObj.eventType);
      if(responseObj.alertType === 'P201') {
        this.form.get('nbDays').setValue(responseObj.offset_value);
        this.form.get('offsetType').setValue(responseObj.offset_sign);
        this.form.get('calendarDateType').setValue(responseObj.date_type);
        this.onClickCalendarDateType();
      }
      this.onClickProductCodes();
      if(responseObj.alertTemplateId) {
        this.form.get('templateNameLabel')[this.params][this.rendered] = true;
        this.form.get('chooseTemplateButton')[this.params][this.rendered] = false;
        this.form.get('removeLabel')[this.params][this.rendered] = true;
        this.form.get('templateNameLabel').setValue(responseObj.alertTemplateName);
        this.form.get('alertTemplateId').setValue(responseObj.alertTemplateId);
      }
      const langLocal = this.commonService.checKlanguage(responseObj.language);
      this.form.get('alertRecipients').setValue(responseObj.alertRecipientList);
      this.onClosedAlertRecipients();
      this.onClickAlertRecipients();
      //this.getLanguageDetail();
      if(responseObj.channels_list.includes('01')) {
        this.form.get('emailAddress').setValue('Y');
        this.onClickEmailAddress();
      }
      if(responseObj.channels_list.includes('02')) {
        this.form.get('phoneNumbers').setValue('Y');
        this.onClickPhoneNumbers();
      }
      this.langValue = { name: langLocal, code: responseObj.language };
      if((responseObj.alertRecipientList.includes('04'))) {
        if(this.langValue.code) {
        this.form.get('createAlertLanguages').setValue(this.langValue);
        const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.language, 'createAlertLanguages', this.form);
        if (valObj) {
          this.form.get('createAlertLanguages').patchValue(valObj[`value`]);
        }
          this.form.get('alertLanguagesList').setValue(this.form.get('createAlertLanguages').value);
          this.form.get('alertLanguagesList').updateValueAndValidity;
        }
        if(this.form.get('emailAddress').value === 'Y' && responseObj.customRecipientEmailList.length >= 1) {
          responseObj.customRecipientEmailList.forEach(element => {
            this.form.get('emailAddressText').setValue(element);
            this.onClickEmailAddressAddButtonForEdit();
          });
          this.createCustomRecipientList(this.form.get('emailAddressChips'), FccGlobalConstant.EMAIL, 'add');
        }
        if(this.form.get('phoneNumbers').value === 'Y' && responseObj.customRecipientSMSList.length >= 1) {
          responseObj.customRecipientSMSList.forEach(element => {
            this.form.get('phoneNumbersInputBox').setValue(element);
            this.onClickPhoneNumberAddButtonForEdit();
          });
          this.createCustomRecipientList(this.form.get('phoneNumberChips'), FccGlobalConstant.SMS, 'add');
        }
        this.validateEmailAddressChips();
        this.validatePhoneNumberChips();
      } else {
        this.disableLanguage();
      }
      
      if(this.form.get('alertCustomer').value === "*"){
        this.form.get("includeAllCorporates").setValue("Y");
        this.form.get("includeAllCorporates").updateValueAndValidity();
        this.form.get("alertCustomerIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('alertCustomerIcons')?.disable();
        this.form.get('alertCustomer')?.disable();
        this.form.get('alertCustomerEntity')?.disable();
        this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
      }
      else{
        this.form.get("includeAllCorporates").setValue("N");
        this.form.get("includeAllCorporates").updateValueAndValidity();
        this.form.get("alertCustomerIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('alertCustomerIcons')?.enable();
        this.form.get('alertCustomer')?.enable();
        this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
        this.form.get('alertCustomerEntity')?.enable();
      }
      if(this.companyType != null && this.companyType === FccGlobalConstant.N010_CUSTOMER){
        this.form.get('alertCustomerIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
    }
    
    resolver(true);
    },
    () => {
      resolver(false);
      this.commonService.redirectPage();
    });
    });
 }
  onClickPhoneNumberAddButtonForEdit() {
    if (this.commonService.isnonEMptyString(this.form.get('phoneNumbersInputBox').value)) {
      const opts = this.form.get('phoneNumberChips')[FccGlobalConstant.PARAMS]['options'];
      if (opts?.length) {
        opts.push({
          label: this.form.get('phoneNumbersInputBox').value,
          value: this.form.get('phoneNumbersInputBox').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: opts });
        this.setEmailAddress(opts);
        this.form.get('phoneNumbersInputBox').reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: [] });
        opts.push({
          label: this.form.get('phoneNumbersInputBox').value,
          value: this.form.get('phoneNumbersInputBox').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('phoneNumberChips'), { options: opts });
        this.form.get('phoneNumbersInputBox').reset();
        this.form.updateValueAndValidity();
      }
    }

  }
  onClickEmailAddressAddButtonForEdit() {
    if (this.commonService.isnonEMptyString(this.form.get('emailAddressText').value)) {
      const opts = this.form.get('emailAddressChips')[FccGlobalConstant.PARAMS]['options'];
      if (opts?.length) {
        opts.push({
          label: this.form.get('emailAddressText').value,
          value: this.form.get('emailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: opts });
        this.setEmailAddress(opts);
        this.form.get('emailAddressText').reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: [] });
        opts.push({
          label: this.form.get('emailAddressText').value,
          value: this.form.get('emailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('emailAddressChips'), { options: opts });
        this.form.get('emailAddressText').reset();
        this.form.updateValueAndValidity();
      }
    }
    this.createCustomRecipientList(this.form.get('emailAddressChips'), FccGlobalConstant.EMAIL, 'add');
  }


onClickChooseTemplateButton() {
  let channels = '';
  let productCodes = '';
  let createAlertLanguages = '';
  if (this.form && this.form.controls) {

    if (this.form.controls.emailAddress && this.form.controls.emailAddress.value === 'Y') {
      channels += '01';
    }
    if (this.form.controls.phoneNumbers && this.form.controls.phoneNumbers.value === 'Y') {
      if (channels) {
        channels += ',02';
      } else {
        channels = '02';
      }
    }
    if (this.form.controls.productCodes && this.form.controls.productCodes.value) {
      productCodes = this.form.controls.productCodes.value.join(',');
    }
    if (this.form.controls.createAlertLanguages && this.form.controls.createAlertLanguages.value) {
      createAlertLanguages = this.form.controls.createAlertLanguages.value.code;
    }
  }
  type Data = {
    typeOfAlert: any;
    productCodes: string;
    channels: string;
    createAlertLanguages: string;
    entities?: any; // optional property
  };
  const data : Data = {
    typeOfAlert: this.form.controls.typeOfAlert.value,
    productCodes: productCodes,
    channels: channels,
    createAlertLanguages: createAlertLanguages
  };
if (this.companyType === '03') {
  data.entities = this.form.controls.alertCustomerEntity.value;
}
this.dataService.changeData(data);
  const dir = localStorage.getItem('langDir');
  const dialogRef = this.dialogService.open(AlertSelectTemplateDialogComponent, {
    header: `${this.translateService.instant('templateButton')}`,
    // width: '70em',
    // height: '40em',
    // styleClass: 'fileUploadClass',
    // style: { direction: dir }

    width: '70vw',
      contentStyle: {
        height: '72vh',
        overflow: 'auto',
        backgroundColor: '#fff'
      },
      styleClass: 'searchLayoutClass',
      showHeader: true,
      baseZIndex: 9000,
      autoZIndex: true,
      dismissableMask: false,
      closeOnEscape: true,
      style: { direction: dir },
  });
  dialogRef.onClose.subscribe((result: any) => {
    this.hideShowDeleteWidgetsService.customiseSubject.next(false);
    if(result !==undefined){
      this.form.get('templateNameLabel')[this.params][this.rendered] = true;
      this.form.get('chooseTemplateButton')[this.params][this.rendered] = false;
      this.form.get('removeLabel')[this.params][this.rendered] = true;
      this.form.get('templateNameLabel').setValue(result.templateName);
      // Create a new array with only the latest selected option
      const opts = [{
        label: result.templateName,
        value: result,
        disabled: false,
        icon: undefined
      }];
      this.form.get('alertTemplateId').setValue(result.templateAlertId);
    }else{
      this.form.get('templateNameLabel')[this.params][this.rendered] = false;
      this.form.get('chooseTemplateButton')[this.params][this.rendered] = true;
      this.form.get('removeLabel')[this.params][this.rendered] = false;
    }

  });

  this.form.updateValueAndValidity();
}

onDeleteTemplate(){
  this.form.get('templateNameLabel')[this.params][this.rendered] = false;
  this.form.get('chooseTemplateButton')[this.params][this.rendered] = true;
  this.form.get('removeLabel')[this.params][this.rendered] = false;
  this.form.get('templateNameLabel').setValue(null);
  this.form.get('alertTemplateId').setValue(null);
  this.form.updateValueAndValidity();
}


// // onClearHandler(){
// //   console.log('flow ame in onClearHandler*****');
// //   this.patchFieldParameters(this.form.controls['email'].get('fileUploadError'), { label: '' });
// //     this.patchFieldParameters(this.form.controls['email'].get('fileUploadError'), { rendered: false });
// // }

// onClearHandler() {
//   console.log('flow ame in onClearHandler*****');
//   this.patchFieldParameters(this.form.controls['email'].get('fileUploadError'), { label: '' });
//   this.patchFieldParameters(this.form.controls['email'].get('fileUploadError'), { rendered: false });
//  // this.commonService.deleteAttachments(this.docId).subscribe();

// }


onBlurTemplateName(event?) {
  if (!this.form.get('templateName')[this.params][this.readonly]) {
    const templateName = this.form.get('templateName').value;
    this.form.get('templateName').setValue(templateName.trim());
    this.commonService.isTemplateNameExistsSystemFeature(templateName.trim(),FccGlobalConstant.AL).subscribe( res => {
      const jsonContent = res.body as string[];
      const isTemplateNameExists = jsonContent[`isTemplateIdExists`];
      if (isTemplateNameExists && this.alertTemplatePrevValue !== this.form.get('templateName').value) {
        this.form.get('templateName').setErrors({ duplicateTemplateName: { templateName } });
      } else {
        if (this.commonService.isEmptyValue(this.form.get('templateName')?.errors)) {
          this.form.get('templateName').setErrors(null);
        }
      }
      this.validateEnableSave(this.form);
    });
  }
}


// onClickAlertLanguages(event: any){
//   console.log('flow came here');
//   this.createEmailComponent(event.value);
//   // this.updateTabsForSelectedLanguages(selectedLanguages);
// }

// // Method to update tabs based on selected languages
// private updateTabsForSelectedLanguages(selectedLanguages: any[]): void {
//   // Assuming 'tabbedPanel' is a property of your component that holds the tab configuration
//   const tabbedPanel = this.form.get('tabbedPanel');
//   const emailTabTemplate = this.getEmailTabTemplate();
//   const smsTabTemplate = this.getSmsTabTemplate();

//   // Clear existing language-specific email and SMS tabs
//   tabbedPanel['tabs'] = tabbedPanel['tabs'].filter(tab => !['email', 'sms'].includes(tab.controlName));

//   // Create and append a new email and SMS tab for each selected language
//   selectedLanguages.forEach(language => {
//     // Deep copy the email tab template and update for the current language
//     const newEmailTab = JSON.parse(JSON.stringify(emailTabTemplate));
//     newEmailTab['languageLabel']['valueStyleClass'] += `-${language.code}`;
//     newEmailTab['controlName'] = `email-${language.code}`;
//     // ... any other modifications for the language ...
//     tabbedPanel['tabs'].push(newEmailTab);

//     // Deep copy the SMS tab template and update for the current language
//     const newSmsTab = JSON.parse(JSON.stringify(smsTabTemplate));
//     newSmsTab['languageLabel']['valueStyleClass'] += `-${language.code}`;
//     newSmsTab['controlName'] = `sms-${language.code}`;
//     // ... any other modifications for the language ...
//     tabbedPanel['tabs'].push(newSmsTab);
//   });

//   // Update the form to reflect the new tabs
//   this.form.get('tabbedPanel').setValue(tabbedPanel);
// }

// // Helper methods to get the email and SMS tab templates
// private getEmailTabTemplate(): any {
//   // Return the email tab template from your component's configuration
//   // ...
// }

// private getSmsTabTemplate(): any {
//   // Return the SMS tab template from your component's configuration
//   // ...
// }



updateAlertMapBasedOnLanguageValues(langCode){
  for (const key of this.alertMultiLanguageTemplates.keys()) {
    if (langCode.some(lang => lang.code === key)) {
      this.alertMultiLanguageTemplateDetails.set(key,this.alertMultiLanguageTemplates.get(key));
    }
}
for (const key of this.alertMultiLanguageTemplateDetails.keys()) {
  if (!langCode.some(lang => lang.code === key)) {
    this.alertMultiLanguageTemplateDetails.delete(key);
  }
}
}








onClickPhraseIcon(event: any, key: any) {
  const entityControl = this.stateService.getSectionData(FccGlobalConstant.APPLICANT_BENEFICIARY).get('applicantEntity');
  let entityName;
  if (entityControl && entityControl.value && entityControl.value.shortName) {
    entityName = entityControl.value.shortName;
  }
  if (this.commonService.isnonEMptyString(entityName)) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_AL, key, '05', false, entityName);
  } else {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_AL, key, '05', false);
  }
}


onClickAlertCorporateEntity(){
  const selectedEntities = [];
  const selectedOptions = this.form.get('alertCorporateEntity').value; // Get all selected options
  selectedEntities.push(selectedOptions?.value);
  const companyDetailsArray =[];
  if(selectedOptions && this.commonService.isNonEmptyValue(selectedOptions)){
    const companyName = this.form.get('alertCorporate').value;
    companyDetailsArray.push(this.getCorporateEntityDetails(this.corporateCompanyID,companyName,false,selectedEntities));
  }
  this.form.get('companyAlertsTemplate').setValue(companyDetailsArray);
  this.form.get('companyAlertsTemplate').updateValueAndValidity();
  this.validateEnableSave(this.form);
}

ngOnSubmit(){
    // eslint-disable-next-line no-console
    console.log('OnSubmit', this.form);
  this.saveFormOject();
}
saveFormOject() {
  this.addRequiredValidator(this.form,this.requiredFieldNames);
  this.stateService.setStateSection('alertGeneralDetails', this.form);
}

createTemplateDetail(){
  const channelsList = this.form.get('alertChannels').value;
  const templateDetails = [];
  if(channelsList && this.commonService.isNonEmptyValue(channelsList)){
    let logo = undefined;
    if(!this.commonService.isEmptyValue(this.attachmentId) && this.attachmentId !== null){
      logo = this.attachmentId;
    }
   channelsList.forEach(channel => {
     this.alertMultiLanguageTemplateDetails.forEach((value: any, key: string) => {
       const templateDetailObj : { language: string; channels: string; subject: string; body: any; signature: string; logo: string} = {
         language: key ? key : "",
         channels: channel,
         subject: (channel==='01') ? this.getValue(value.subjectOfEmail) : undefined,
         body: (channel==='01') ? this.getValue(value.bodyOfEmail) : this.getValue(value.bodyOfSMS),
         signature: (channel==='01') ? this.getValue(value.signatureOfEmail) : undefined,
         logo: (channel==='01') ? logo : undefined,
       };
       templateDetails.push(templateDetailObj);
   });
     
   });
  }
  this.form.get('templateDetails').setValue(templateDetails);
  this.form.get('templateDetails').updateValueAndValidity();
 }

 getValue(request){
  let response = undefined;
  if(!this.commonService.isEmptyValue(request) && request !== null){
    response = request;
  }
  return response;
 }

createAlertDetail(listName: any, dbField: any){
  if(this.option !== 'TEMPLATE'){
  const objectList = this.form.get(listName).value;
  const apiModelList = listName + 'List';
  const multiList = [];
  if(objectList && this.commonService.isNonEmptyValue(objectList) && objectList.length>0){
      objectList.forEach(object => {
        const multiListObj : { multiValue: string;} = {
          multiValue: object,
        };
        multiList.push(multiListObj);
      });
      this.form.get(apiModelList).setValue(multiList);
      this.form.get(apiModelList).updateValueAndValidity();
    } else if(objectList?.length === 0 ){
      this.form.get(apiModelList).setValue(objectList);
      this.form.get(apiModelList).updateValueAndValidity();
    }
  }
 }

onFocusAlertCustomer() {
  const custValues = (this.form.get('alertCustomer').value).split(',');
  const custDetails = [];
  let companyId;
  custValues.forEach(element => {
    this.companyDetails.forEach(company => {
      if(company.company_abbv_name === element.trim()) {
        companyId = company.company_id;
        custDetails.push(element.trim());
      }
  });
  });
    if(custDetails.length === 1) {
      custDetails.forEach(element => {
      this.companyDetails.forEach(company => {
                  if(company.company_abbv_name === element) {
                    companyId = company.company_id;
                  }
              });
            });
      this.populateEntityForCustomer(companyId);
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
   }

}

onClickIncludeAllCorporates(event){
  this.searchLayoutService.tableEventData = [];
  if(event.checked){
    if(this.option === FccGlobalConstant.TEMPLATE){
      const corporateDetails = [];
      corporateDetails.push(this.getCorporateEntityDetails("*","*",true));
      this.form.get('companyAlertsTemplate').setValue(corporateDetails);
      this.form.get('companyAlertsTemplate').updateValueAndValidity();
      this.form.get('alertCorporate').setValue("");
      this.form.get('alertCorporateEntity').markAsTouched();
      this.form.get('alertCorporateEntity').setValue("");
      this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
      this.form.get('alertCorporate')?.disable();
      this.form.get('alertCorporateEntity')?.disable();
    } else{
      const companyDetails = [];
      this.form.get('alertCustomer').setValue("*");
      this.form.get('alertCustomerEntity').patchValue('*');
      this.form.get('alertCustomerEntity')[this.params]['showValue'] = true;
      companyDetails.push(this.getCustomerEntityDetails("*","*",true,"*"));
      this.createCompanyDetails(companyDetails);
      this.form.updateValueAndValidity();
      this.patchFieldParameters(this.form.get('alertCustomerEntity'), { options: [this.multiEntityObj] });
      this.patchDropdownFieldValue([this.multiEntityObj], 'alertCustomerEntity');
      this.form.get('alertCustomer')?.disable();
      this.form.get('alertCustomerIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
    }
    
  }else{
    if(this.option === FccGlobalConstant.TEMPLATE){
      this.form.get("alertCorporateIcons")[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('alertCorporate')?.enable();
      if(this.form.get("alertCorporate")) {
        this.form.get("alertCorporate")[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;       
      }
      this.form.get('alertCorporateEntity')?.enable();
      this.form.get('alertCorporateEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
    } else {
      this.form.get('alertCustomer').setValue("");
      this.form.get('alertCustomer')?.enable();
      this.form.get('alertCustomerIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('alertCustomerEntity').patchValue('');
      this.form.get('alertCustomerEntity')?.enable();
      this.form.get('alertCustomer')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
      this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
    }
  }
}

patchDropdownFieldValue(options,fieldName){
  const valObj = this.dropdownAPIService.getDropDownFilterValueObj(options, fieldName, this.form);
  if (valObj) {
      this.form.get(fieldName).patchValue(valObj[`value`]);
  }
}

onClickAlertCustomerIcons() {
  this.companyDataArray = [{ label: '*', value: '*' }];
  const header = this.translateService.instant('Customers');
  const productCode = 'productCode';
  const subProductCode = 'subProductCode';
  const headerDisplay = 'headerDisplay';
  const buttons = 'buttons';
  const savedList = 'savedList';
  const option = 'option';
  const downloadIconEnabled = 'downloadIconEnabled';
  const obj = {};
  obj[productCode] = '';
  obj[option] = 'CustomerDetails';
  obj[subProductCode] = '';
  obj[buttons] = false;
  obj[savedList] = false;
  obj[headerDisplay] = false;
  obj[downloadIconEnabled] = false;
  let companyExists = false;
  this.resolverService.getSearchData(header, obj);

  this.corporateResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {

    if (response && response !== null && response.responseData && response.responseData !== null) {
      //this.companyDetails = [];
      if (Array.isArray(response.responseData)) {
        if (response.responseData.length === 1) {
          this.corporateCompanyID = response.responseData[0].company_id;
          this.companyName = response.responseData[0].abbv_name;
          this.form.get('alertCustomer').setValue('');
          this.form.get('alertCustomer').setValue(this.companyName);
          this.populateEntityForCustomer(this.corporateCompanyID);
          const companyDetails: { company_id: any ; company_abbv_name: string; } = {
            company_id: response.responseData[0].company_id,
            company_abbv_name: response.responseData[0].abbv_name
          };
          const companyDetailsArray =[];
          companyDetailsArray.push(companyDetails);
          this.createCompanyDetails(companyDetailsArray);
          this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
          this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
          this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        }else if(response.responseData.length > 1){
          let stringValue: string = this.form.get('alertCustomer').value;
          response.responseData.forEach((value) => {
              const company: { abbv_name: string; company_id: any } = {
                      abbv_name: value.abbv_name,
                      company_id: value.company_id,
                    };
                    this.companyDetails.forEach((company) => {
                        if(company.company_id === value.company_id) {
                          companyExists = true;
                        }
                    });
                    if(!companyExists) {
                    this.companyDetails.push(this.getCustomerEntityDetails(value.company_id,
                      value.abbv_name,true));
                    }
                    if(this.companyDataArray.length === 0){
                      this.form.get('alertCustomer').setValue('');
                      this.form.get('alertCustomer').setValue(value.abbv_name);
                    }
                    else{
                      if(this.commonService.isnonEMptyString(stringValue)) {
                        stringValue = stringValue +','+ value.abbv_name;
                      } else {
                        stringValue = value.abbv_name;
                      }
                    }
                    this.companyDataArray.push(company);

                  });
                  this.form.get('alertCustomer').setValue('');
          this.setAlertCustomerFieldValue('alertCustomer',stringValue);
          this.form.get('alertCustomer').updateValueAndValidity();
          this.patchFieldParameters(this.form.get('alertCustomerEntity'), { options: [this.multiEntityObj] });
          const entityVal=this.form.get('alertCustomerEntity').value;
          if(this.commonService.isNonEmptyValue(entityVal) && entityVal?.value !== '*'){
            this.form.get('alertCustomerEntity').patchValue('*');
          }
          this.patchDropdownFieldValue(this.entityDataArray, 'alertCustomerEntity');
          this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
          this.form.get('alertCustomerEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
          this.createCompanyDetails(this.companyDataArray);
        }
      }
      this.form.updateValueAndValidity();
      this.validateEnableSave(this.form);
    }
  });
}

setAlertCustomerFieldValue(field,stringValue:string){
  const customers = stringValue;
  if(this.commonService.isNonEmptyValue(customers)){
      const custArr = customers.split(',');
      if(custArr){
        const uniqueCustArr = Array.from(new Set(custArr));
        uniqueCustArr.sort((a, b) => a.localeCompare(b));
        const custString = uniqueCustArr.join(',');
        this.form.get(field).setValue(custString);
        this.form.updateValueAndValidity();
      }   
  }
}

onBlurAlertCustomer(){
  this.alertCustomerKeyInputChanges('alertCustomer','alertCustomerEntity');
}

onBlurAlertCorporate(){
  this.alertCustomerKeyInputChanges('alertCorporate','alertCorporateEntity');
}

alertCustomerKeyInputChanges(customerField,customerEntityField){
  const customerValues = this.form.get(customerField).value;  
  const customerArray = customerValues.split(',');
  if(this.commonService.isnonEMptyString(customerValues) && customerArray){
    const missingCustomeValues=customerArray.filter(value => !this.corporateDetails.some(detail => detail.abbv_name === value));
    if(missingCustomeValues.length!=0){
      this.form.get(customerField).setErrors({ invalidCustomerName: { missingCustomeValues } });
    }
    else if (this.commonService.isEmptyValue(this.form.get(customerField)?.errors)) {
        this.form.get(customerField).setErrors(null);
        const companyDetailsArray = customerArray
              .map((item) => {
                  const corp = this.corporateDetails.find((c) => c.abbv_name === item);
                  return corp ? { company_abbv_name: item, company_id: corp.company_id } : null;
              })
              .filter((item) => item !== null) as { company_abbv_name: string; company_id: number }[];
        if(this.commonService.isnonEMptyString(companyDetailsArray) && companyDetailsArray.length==1){
            this.corporateCompanyID = companyDetailsArray[0].company_id;
            this.companyName=companyDetailsArray[0].company_abbv_name;
            const entity=this.form.get(customerEntityField).value;
            if(!this.entityDataArray.find((item) => item.value?.value === entity?.value)){
              this.form.get(customerEntityField).setValue("");
            }
            if(customerEntityField === 'alertCorporateEntity'){
              this.populateEntityForCompany(this.corporateCompanyID);
              }else if(customerEntityField === 'alertCustomerEntity'){
              this.populateEntityForCustomer(this.corporateCompanyID);
            }
            if(this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] ||
            !this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]) {
            this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
            this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityEnableClass;
            this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
            }
        } else if(this.commonService.isnonEMptyString(companyDetailsArray) && companyDetailsArray.length>1){
            this.patchFieldParameters(this.form.get(customerEntityField), { options: [this.multiEntityObj] });
            if(this.commonService.isNonEmptyValue(this.form.get(customerEntityField).value)){
              this.form.get(customerEntityField).patchValue("*");
            }
            this.patchDropdownFieldValue([this.multiEntityObj], customerEntityField);
            this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
            this.form.get(customerEntityField)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = this.entityDisableClass;
        }
        if(customerField === 'alertCustomer'){
          this.createCompanyDetails(companyDetailsArray);
        } else if(customerField === 'alertCorporate'){
          this.createCompanyAlertsTemplate(companyDetailsArray);
        }
    }
  }
  this.validateEnableSave(this.form);
}


initCorporateValues(){
  const xmlName='core/listdef/systemfeatures/openCustomerDetails';
  let filterParams: any = {};
  filterParams.first = 0;
  filterParams.rows = 5000;
  filterParams = JSON.stringify(filterParams);
  this.listService.getCorporateData(xmlName, filterParams)
      .subscribe(data => {
        if (data) {
          this.corporateDetailsLength = data.count;
          this.corporateDetails = data.rowDetails.filter(item => 
            item.index.some(prop => prop.name === 'abbv_name' || prop.name === 'company_id'))
          .map(item => ({
            abbv_name: item.index.find(prop => prop.name === 'abbv_name')?.value,
            company_id: item.index.find(prop => prop.name === 'company_id')?.value,
          }));
          const company: { abbv_name: string; company_id: any } = {
            abbv_name: '*',
            company_id: '*',
          };
          this.corporateDetails.push(company);
        }
      });
}

createCompanyAlertsTemplate(companyDetails: any[]){
  const companyDetailsList = [];
  if(companyDetails && this.commonService.isNonEmptyValue(companyDetails) && companyDetails.length>1) {
    companyDetails.forEach(object => {
      const companyObj=this.getCorporateEntityDetails(object.company_id,
        object.company_abbv_name,true);
    companyDetailsList.push(companyObj);
  });
} else if(companyDetails && this.commonService.isNonEmptyValue(companyDetails) && companyDetails.length===1) {
    const entity = this.form.get('alertCorporateEntity').value;
    const companyObj=this.getCorporateEntityDetails(companyDetails[0].company_id,
    companyDetails[0].company_abbv_name,false,entity?.value);
    companyDetailsList.push(companyObj);
}
this.form.get('companyAlertsTemplate').setValue(companyDetailsList);
this.form.get('companyAlertsTemplate').updateValueAndValidity();

}

onClickAlertCustomerEntity(){
  const selectedEntities = [];
  const selectedOptions = this.form.get('alertCustomerEntity').value; // Get all selected options
  selectedEntities.push(selectedOptions?.value);
  if(selectedOptions && this.commonService.isNonEmptyValue(selectedOptions)){
    this.companyDetails.push(this.getCustomerEntityDetails(this.corporateCompanyID,this.companyName,false,selectedEntities));
  }
}

getCustomerEntityDetails(companyId,abbvName,isMultiCorporate,entities?){
  const company: { company_id: any ; company_abbv_name: string; entity_id:any[]} = {
    company_id: companyId,
    company_abbv_name: abbvName,
    entity_id : isMultiCorporate ? ['*']: entities
  };
  return company;
}

 populateEntityForCustomer(companyId){
  this.corporateCompanyID = companyId;
  this.getEntityIdForCustomer(companyId).then((entityDataArray) =>{
    this.patchDropdownFieldValue(entityDataArray,'alertCustomerEntity');
}
);
}

async getEntityIdForCustomer(companyId) {
  this.entityDataArray = [this.multiEntityObj];
  if(companyId !== '*'){
  const res = await this.commonService
    .getFormValuesForCorporate(
      FccGlobalConstant.STATIC_DATA_LIMIT,
      companyId,
      this.fccGlobalConstantService.corporateEntities
    ).toPromise();
    if (res.status === 200) {
      this.fetching = false;
      res.body.items.forEach((value) => {
        const entity: { label: string; value: any } = {
          label: value.shortName,
          value: {
            label: value.shortName,
            name: value.name,
            value: value.id,
          },
        };
        this.entityDataArray.push(entity);
      });
      this.entityDataArray = this.changeToAlphabeticalOrder(this.entityDataArray);
      this.patchFieldParameters(this.form.get('alertCustomerEntity'), { options: this.entityDataArray });
  }else {
    // Error non-200 status codes (e.g., 400, 500)
    console.error(`Error fetching entity data for company ${companyId}. Status code: ${res.status}`);
  }
}
return this.entityDataArray;
}

onClickAmountRange() {
  const selectedRangeOptions = this.form.get('amountRange').value;
  if(selectedRangeOptions === '03') {
    this.form.get('ccy').setValue("");
    this.form.get('amount').setValue("");
    this.form.get('ccy').clearValidators();
    this.form.get('ccy').markAsTouched();
    this.form.get('ccy').updateValueAndValidity();
    this.form.get('amount')?.disable();
    this.form.get('ccy')?.disable();
    this.form.get('ccy')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    this.form.get('ccy')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    this.form.get('amount')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    this.form.get('amount')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
   } else {
    this.form.get('ccy')?.enable();
    this.form.get('amount')?.enable();
    this.form.get('ccy')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    this.form.get('ccy')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
    this.form.get('ccy').markAsUntouched();
    this.form.get('amount')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    this.form.get('amount')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
   }
   this.form.updateValueAndValidity();
}

onClickAlertRecipients() {
  this.alertRecipients = this.form.get('alertRecipients').value;
  let isReceipientsNoteReq = false;
  this.alertRecipients.forEach(recipients => {
      if(recipients === '01' || recipients === '02' || recipients === '03') {
        this.manageFieldsForCustomRecipients();
        isReceipientsNoteReq = true;
      }else if(recipients === '05') {
        if(!this.alertRecipients.includes('04')){
          this.manageFieldsForCustomRecipients();
        } 
        isReceipientsNoteReq = false;
      } else if (recipients === '04') {
        this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.DISABLED] = false;
        this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.READONLY] = false;
        if(this.mode && this.mode!==undefined && this.mode === FccGlobalConstant.DRAFT_OPTION)
        {this.form.get('createAlertLanguages').setValue(this.langValue);}
        this.onClickEmailAddress();
        this.onClickPhoneNumbers();
      }
    });
    if(isReceipientsNoteReq) {
      this.form.get('alertChannelsNoteMessage')[this.params][this.rendered] = true;
    } else {
      this.form.get('alertChannelsNoteMessage')[this.params][this.rendered] = false;
    }
    if(this.alertRecipients.length === 0) {
        this.manageFieldsForCustomRecipients();
        this.onClickEmailAddress();
        this.onClickPhoneNumbers();
    }
    this.form.get('alertRecipients').updateValueAndValidity();
   //this.callDynamicFields();
}

onClosedAlertRecipients() {
  this.createAlertDetail('alertRecipients', 'issuer_abbv_name');
}
  manageFieldsForCustomRecipients() {
        this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.DISABLED] = true;
        this.form.get('createAlertLanguages')[this.params][FccGlobalConstant.READONLY] = true;
        this.form.get('createAlertLanguages').setValue('');
        this.form.get('alertLanguagesList').setValue('');
        //this.form.get('emailAddress').setValue('N');
        this.onClickEmailAddress();
        //this.form.get('phoneNumbers').setValue('N');
        this.onClickPhoneNumbers();
        this.form.updateValueAndValidity();
        // this.form.get('emailAddress')[this.params][FccGlobalConstant.DISABLED] = true;
        // this.form.get('phoneNumbers')[this.params][FccGlobalConstant.DISABLED] = true;
  }

  createCustomRecipientList(objectList, key, action) {
    const addressList = objectList.options;
    if(action === 'cancel') {
      let removeArr;
      if(key === 'email') {
        removeArr = ['CUSTOM_RECIPIENT_EMAIL'];
      }
      if(key === 'sms') {
        removeArr = ['CUSTOM_RECIPIENT_SMS'];
      }
      this.alertCustomRecipients = this.alertCustomRecipients.filter(function(element){
          return removeArr.indexOf(element.key) == -1;
      });
  }
    if(addressList && addressList.length > 0) {
      if(key === 'email') {
      addressList.forEach(object => {
        const multiListObj : { key: string, custom_recipient: string;} = {
          key: "CUSTOM_RECIPIENT_EMAIL",
          custom_recipient: object.value
        };
      this.alertCustomRecipients.push(multiListObj);
    });
    }
    if(key === 'sms') {
      addressList.forEach(object => {
        const multiListObj : { key: string, custom_recipient: string;} = {
          key: "CUSTOM_RECIPIENT_SMS",
          custom_recipient: object.value
        };
      this.alertCustomRecipients.push(multiListObj);
      });
    }
    }
    else {
      this.alertCustomRecipients.push(addressList);
    }
     this.form.get('customRecipientsList').setValue(this.alertCustomRecipients);
     this.form.get('customRecipientsList').updateValueAndValidity();
  }
   createCompanyDetails(companyDetails: any[]) {
    const companyDetailsList = [];
    if(companyDetails && this.commonService.isNonEmptyValue(companyDetails) && companyDetails.length>1) {
        companyDetails.forEach(object => {
        const multiListObj : { company_id: string; customer_abbv_name: string;} = {
          company_id: object.company_id,
          customer_abbv_name: object.company_abbv_name
        };
        companyDetailsList.push(multiListObj);
      });
      this.form.get('alertCustomersList').setValue(companyDetailsList);
      this.form.get('alertCustomersList').updateValueAndValidity();
    } else if(companyDetails && this.commonService.isNonEmptyValue(companyDetails) && companyDetails.length===1) {
      const companyDetailsObj : { company_id: string; customer_abbv_name: string;} = {
        company_id: companyDetails[0].company_id,
        customer_abbv_name: companyDetails[0].company_abbv_name
      };
      this.form.get('alertCustomersList').setValue(companyDetailsObj);
      this.form.get('alertCustomersList').updateValueAndValidity();
    }
  }

  addAlertChannels(value: any, key:any) {
    if(value === 'Y') {
      if(key === 'emailAddress') {
       const multiListObj : { channel: string;} = {
          channel: '01',
        };
        this.alertChannelsList.push(multiListObj);
      }
      if(key === 'phoneNumbers') {
        const multiListObj : { channel: string;} = {
          channel: '02',
        };
        this.alertChannelsList.push(multiListObj);
      }
    } else if(value === 'N') {
      if(this.alertChannelsList.length > 0) {
        let removeArr:any;
        if(key === 'emailAddress') {
          removeArr = ['01'];
        }
        if(key === 'phoneNumbers') {
          removeArr = ['02'];
        }
        this.alertChannelsList = this.alertChannelsList.filter(function(element){
            return removeArr.indexOf(element.channel) == -1;
      });
      }
    
    }
    const alertChannels = this.alertChannelsList.filter((el, i, a) => i === a.indexOf(a.find(f => f.channel === el.channel)));
     this.form.get('alertChannelsList').setValue(alertChannels);
     this.form.get('alertChannelsList').updateValueAndValidity();
  }





  onClickCcy(event?: any) {
    if (event.value) {
      const currency = this.form.get('ccy').value.label;
      const currencyValue = this.form.get('ccy')['value']['label'];
      this.form.get('currencyValue').setValue(currencyValue);
      let guaranteeAmt = this.commonService.replaceCurrency(this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).value);
      if(this.nonNumericCurrencyValidator){
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
        if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.AMOUNT_FIELD_ALERT, guaranteeAmt,
          this.form.get('ccy').value.label,
          this.currencyDecimalplacesZero,
          this.currencyDecimalplacesThree)){
          return;
        }
      }
      if (currency && guaranteeAmt) {
        guaranteeAmt = this.currencyConverterPipe.transform(guaranteeAmt.toString(), currency);
      }
      if (guaranteeAmt) {
        this.updateAmountFieldValidation(currency, guaranteeAmt);
      }
      this.setAmountLengthValidator(FccGlobalConstant.AMOUNT_FIELD_ALERT);
      this.form.updateValueAndValidity();
    }
  }

  onClickAmount() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.AMOUNT_FIELD_ALERT);
  }
  onKeyupAmount() {
    let guaranteeAmt = this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).value;
    const selectedRangeOptions = this.form.get('amountRange').value;
    if (!guaranteeAmt) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([Validators.required]);
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ required: true });
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsTouched();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).updateValueAndValidity();
      return;
    }
    if (guaranteeAmt && guaranteeAmt <= FccGlobalConstant.ZERO &&
       (selectedRangeOptions === '01' || selectedRangeOptions === '02')) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([amountCanNotBeZero]);
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ amountCanNotBeZero: true });
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsTouched();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).updateValueAndValidity();
      return;
    }
    if(this.nonNumericCurrencyValidator){
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.AMOUNT_FIELD_ALERT, guaranteeAmt,
        this.form.get('ccy').value.label,
        this.currencyDecimalplacesZero,
        this.currencyDecimalplacesThree)){
        return;
      }
    }
    const guaranteeAmtValue = this.commonService.replaceCurrency(guaranteeAmt);
    if (((guaranteeAmtValue && guaranteeAmtValue < 0) || !guaranteeAmtValue) &&
    (selectedRangeOptions === '01' || selectedRangeOptions === '02')) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([invalidAmount]);
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ invalidAmt: true });
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsTouched();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).updateValueAndValidity();
      return;
    }
    const currency = this.form.get('ccy').value.label;
    if (currency && guaranteeAmt) {
      guaranteeAmt = this.commonService.replaceCurrency(guaranteeAmt);
      guaranteeAmt = this.currencyConverterPipe.transform(guaranteeAmt.toString(), currency);
    }
  }

  /*validation on change of amount field*/
  onBlurAmount() {
    this.setAmountLengthValidator(FccGlobalConstant.AMOUNT_FIELD_ALERT);
    let guaranteeAmt = this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).value;
    const selectedRangeOptions = this.form.get('amountRange').value;
    if(this.nonNumericCurrencyValidator){
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.AMOUNT_FIELD_ALERT, guaranteeAmt,
        this.form.get('ccy').value.label,
        this.currencyDecimalplacesZero,
        this.currencyDecimalplacesThree)){
        return;
      }
    }
    if((selectedRangeOptions === '01' || selectedRangeOptions === '02')) {
    if (!guaranteeAmt) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ required: true });
      return;
    }
    if (guaranteeAmt && guaranteeAmt <= FccGlobalConstant.ZERO) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ amountCanNotBeZero: true });
      return;
    }
    const guaranteeAmtValue = this.commonService.replaceCurrency(guaranteeAmt);
    if ((guaranteeAmtValue && guaranteeAmtValue < 0) || !guaranteeAmtValue) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ invalidAmt: true });
      return;
    }
  }
    const currency = this.form.get('ccy').value.label;
    if (currency && guaranteeAmt) {
      guaranteeAmt = this.commonService.replaceCurrency(guaranteeAmt);
      guaranteeAmt = this.currencyConverterPipe.transform(guaranteeAmt.toString(), currency);
    }
    if (guaranteeAmt && (selectedRangeOptions === '01' || selectedRangeOptions === '02')) {
      this.updateAmountFieldValidation(currency, guaranteeAmt);
    } else {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).markAsDirty();
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setErrors({ required: true });
    }
  }
  onFocusAmount() {
    this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).clearValidators();
    this.OnClickAmountFieldHandler(FccGlobalConstant.AMOUNT_FIELD_ALERT);
    this.onBlurAmount();
  }

  updateAmountFieldValidation(currency, guaranteeAmt) {
    if (this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).value)) {
      this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT).setValue(guaranteeAmt);
    }
    const amt = this.form.get(FccGlobalConstant.AMOUNT_FIELD_ALERT);
    amt.setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
    this.setMandatoryField(this.form, FccGlobalConstant.AMOUNT_FIELD_ALERT, true);
    this.allowedDecimals = 0;
  }

  onClickRemoveLabel() {
    this.commonService.setParentReference(null);
    const dir = localStorage.getItem('langDir');
    const headerField = `${this.translateService.instant('removeSelectedTransaction')}`;
    const obj = {};
    const locaKey = 'locaKey';

    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      data: obj,
      header: headerField,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir }
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'yes') {
        this.onDeleteTemplate();
      }

    });
  }

  onBlurAlertName(){
    if (!this.form.get('alertName')[this.params][FccGlobalConstant.READONLY]) {
      const alertName = this.form.get('alertName').value;
      this.commonService.isAlertNameExists(alertName).subscribe( res => {
        const isAlertNameExists = res.body as boolean;
        if (isAlertNameExists && this.alertPrevValue !== this.form.get('alertName').value) {
          this.form.get('alertName').setErrors({ duplicateAlertName: { alertName } });
        } else {
          if (this.commonService.isEmptyValue(this.form.get('alertName')?.errors)) {
            this.form.get('alertName').setErrors(null);
          }
        }
        this.validateEnableSave(this.form);
      });
    }
  }

  onBlurAlertDescription() {
    this.updateNarrativeCount('alertDescription');
  }

  onBlurAlertTemplateDescription(){
    this.updateNarrativeCount('alertTemplateDescription');
  }

  updateNarrativeCount(field) {
    if (this.form.get(field) && this.form.get(field).value) {
      this.form.get(field)[this.params][this.enteredCharCount] = this.form.get(field).value.toString().length;
      this.form.get(field).updateValueAndValidity();
      this.form.get(field).markAllAsTouched();
      this.form.get(field).markAsDirty();
    }
  }

  setAlertChannelsError(){
    if(this.form.get('emailAddress').value === 'N' && this.form.get('phoneNumbers').value === 'N'){
      this.form.get('alertChannelsText').setErrors({ invalid: true });
    }
  }

}
