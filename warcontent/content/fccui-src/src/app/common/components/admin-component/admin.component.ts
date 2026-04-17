import { DatePipe, Location } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ComponentFactoryResolver,
  ElementRef,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';

import { ProductService } from '../../../base/services/product.service';
import { LeftSectionService } from '../../../corporate/common/services/leftSection.service';
import { ProductStateService } from '../../../corporate/trade/lc/common/services/product-state.service';
import { TransactionDetailsMap } from '../../../corporate/trade/lc/common/services/transaction-map.service';
import { FilelistService } from '../../../corporate/trade/lc/initiation/services/filelist.service';
import { FormControlService } from '../../../corporate/trade/lc/initiation/services/form-control.service';
import { LcReturnService } from '../../../corporate/trade/lc/initiation/services/lc-return.service';
import { PreviewService } from '../../../corporate/trade/lc/initiation/services/preview.service';
import { UtilityService } from '../../../corporate/trade/lc/initiation/services/utility.service';
import { UiService } from '../../../corporate/trade/ui/common/services/ui-service';
import { CommonService } from '../../services/common.service';
import { DashboardService } from '../../services/dashboard.service';
import { FccHelpService } from '../../services/fcc-help.service';
import { FccTaskService } from '../../services/fcc-task.service';
import { FormAccordionPanelService } from '../../services/form-accordion-panel.service';
import { FormModelService } from '../../services/form-model.service';
import { MultiBankService } from '../../services/multi-bank.service';
import { PhrasesService } from '../../services/phrases.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { ReauthService } from '../../services/reauth.service';
import { TransactionDetailService } from '../../services/transactionDetail.service';
import { AmendCommonService } from '../../../corporate/common/services/amend-common.service';
import { NarrativeService } from '../../../corporate/trade/lc/initiation/services/narrative.service';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { EventEmitterService } from '../../services/event-emitter-service';
import { LegalTextService } from '../../services/legal-text.service';
import { TabPanelService } from '../../services/tab-panel.service';
import { ChildProductDetailsMapService } from '../../../corporate/cash/services/child-product-details-map.service';
import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { Overlay } from '@angular/cdk/overlay';
import { ProductComponent } from '../product-component/product.component';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { AdminCommonService } from '../../../corporate/cash/services/admin-common.service';
import { FccConstants } from '../../core/fcc-constants';
import { TransactionDetails } from '../../model/TransactionDetails';
import { EnumMapping } from '../../../base/model/enum-mapping';
import { CorporateCommonService } from '../../../corporate/common/services/common.service';


@Component({
  selector: 'fcc-admin-component',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent extends ProductComponent {
  submitPayload: any;
  protected readonly TRANSACTION_PAYLOAD = 'transactionPayload';
  protected readonly NAME = 'name';
  protected readonly VALUE = 'value';
  reauthExcludedProduct = [FccGlobalConstant.PRODUCT_UT];
  showSaveButton : boolean = true;
  isParentFormValid: boolean = false;
  constructor(
    protected activatedRoute: ActivatedRoute, protected router: Router, protected leftSectionService: LeftSectionService,
    protected utilityService: UtilityService, protected translateService: TranslateService, protected lcReturnService: LcReturnService,
    protected fileList: FilelistService, protected elementRef: ElementRef, protected route: ActivatedRoute,
    protected commonService: CommonService, protected stateService: ProductStateService,
    protected eventEmitterService: EventEmitterService, protected previewService: PreviewService,
    protected reauthService: ReauthService, protected transactionDetailService: TransactionDetailService,
    protected productMappingService: ProductMappingService, protected messageService: MessageService,
    protected dialogService: DialogService, protected tabservice: TabPanelService,
    protected resolver: ComponentFactoryResolver, protected formModelService: FormModelService,
    protected narrativeService: NarrativeService, protected titleService: Title, protected multiBankService: MultiBankService,
    protected transactionDetailsMap: TransactionDetailsMap, protected phraseService: PhrasesService,
    protected fccHelpService: FccHelpService,
    protected amendCommonService: AmendCommonService, protected taskService: FccTaskService,
    protected changeDetector: ChangeDetectorRef, protected formAccordionPanelService: FormAccordionPanelService,
    protected datepipe: DatePipe, protected uiService: UiService,
    protected fccGlobalConstantService: FccGlobalConstantService,
    protected legalTextService: LegalTextService, protected productService: ProductService,
    protected formControlService: FormControlService,
    protected dashboardService: DashboardService,
    protected childMapService: ChildProductDetailsMapService,
    protected corporateCommonService: CorporateCommonService,
    protected dialog: MatDialog, protected overlay: Overlay,protected adminService : AdminCommonService, protected location: Location
  ) {
    super(activatedRoute, router, leftSectionService, utilityService, translateService, 
      lcReturnService, fileList,elementRef, route, commonService, stateService, eventEmitterService, 
      previewService, reauthService, transactionDetailService, productMappingService, 
      messageService, dialogService, tabservice, resolver, formModelService, 
      narrativeService, titleService, multiBankService, transactionDetailsMap, 
      phraseService, fccHelpService, amendCommonService, taskService, changeDetector,
       formAccordionPanelService, datepipe, uiService, fccGlobalConstantService, legalTextService, 
       productService, formControlService, dashboardService, childMapService, dialog, overlay, location);
       this.ngOnInit();
  }    

  protected handleInitiationAndTemplate() {
    this.stateService.initializeState(this.productCode, this.isMaster); // Initiate
    this.setSectionList();
    this.handleLeftSectionData();
  }

  ngOnInit() {
    this.commonService.referenceId = undefined;
    this.commonService.isDiscardClicked = false;
    this.commonService.template_name = undefined;
    sessionStorage.removeItem(FccGlobalConstant.idempotencyKey);
    this.fccHelpService.helpsectionId.next('GD');
    this.showSpinner = true;
    this.subjectInitialize();
    this.setRequiredNote();
    this.commonService.getMenuValue().subscribe((value) => {
      this.menuToggleFlag = value;
    });
    this.isMasterView = false;
    this.warningMsg$ = this.commonService.updateWarningMsg.subscribe((value) => {
      this.warningBody = `${this.translateService.instant(value)}`;
    });
    this.initiateProductComp();
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    if (this.IEview && this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
      this.buttonStyle = this.stickyDivIEArabic;
    } else if (this.IEview && this.dir === FccGlobalConstant.LANUGUAGE_DIR_OTHERLANG) {
      this.buttonStyle = this.stickyDivIE;
    } else if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
      this.styleClassName = this.sysTdArabic;
      this.buttonStyle = this.stickyDivArabic;
      this.addFTbuttonStyle = this.stickyDivFTArabic;
    } else {
      this.styleClassName = this.sysId;
      this.buttonStyle = this.stickyDiv;
      this.addFTbuttonStyle = this.stickyDivFT;
    }

    if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
      this.prevButtonStyle = this.prevButtonArabic;
      this.mainheaderStyle = this.mainheaderStyleArabic;
    } else {
      this.prevButtonStyle = 'primaryButton';
      this.mainheaderStyle = this.mainheader;
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.displayConfirmationDialog = response.displayConfirmationDialog;
        this.showSaveButton = response.hideSaveButtonForProducts?.indexOf(this.productCode) === -1;
        //for beneficairy master back scenarion is not developed so hiding
        if (this.commonService.getCSFProducts().includes(this.productCode)) {
          this.displayConfirmationDialog = false;
        }
        this.enableCounterSection = response.enableCounterSection;
      }
    });
    if (this.eventEmitterService.subsVarData === undefined && this.displayConfirmationDialog === true) {
      this.eventEmitterService.subsVarData = this.eventEmitterService.invokeProductComponentSaveFunction.
        subscribe(() => {
          this.referenceId = this.commonService.referenceId;
          this.tnxId = this.commonService.eventId;
          this.saveData();
        });
    }
    if (this.eventEmitterService.subsPopUpData === undefined) {
      this.eventEmitterService.subsPopUpData =
        this.eventEmitterService.invokeProductComponentSaveNewFunction.subscribe(
          () => {
            if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE) === FccGlobalConstant.DRAFT_OPTION) {
              this.eventId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
              this.referenceId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.REF_ID);
            }
            this.saveData();
          }
        );
    }
    this.commonService.productState.subscribe(params => {
      if (params && params !== ProductComponent.EMPTY && params.responseObject &&
        (params.responseObject.product_code === this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT) ||
          params.templateBacktoBack )) {
        this.setState(params.responseObject, params.apiModel, params.isMaster, params.subTnxType,
          params.templateBacktoBack, params.fieldsList, params.sectionsList);
      }
    });
    this.loadEventValuesSubscription = this.commonService.loadForEventValues.subscribe(data => {
      if (data && data.referenceId) {
        this.loadForEvent(data.referenceId, data.transactionId, data.eventTnxTypeCode,
          data.param, data.stateTypeNotReq);
      }
    });
    this.initiateProdCompSubscription = this.commonService.initiateProdComp$.subscribe(data => {
      if (data && this.secondInputParams) {
        this.initiateProductComp();
      }
    });
    this.taskService.currentTaskIdFromWidget$.subscribe(value => {
      if (value) {
        this.selectedType = FccGlobalConstant.TASKS;
        this.tasks = true;
        this.taskId = value;
      }
    }
    );
    if (this.phraseClickSubscription === undefined) {
      this.phraseClickSubscription = this.phraseService.requestBuild$.
        subscribe((data) => {
          if (data && data != null) {
            this.productMappingService.getApiModel(this.productCode, this.subProductCode).subscribe(model => {
              this.buildRequestObject(model, FccGlobalConstant.SAVE);
              this.phraseService.fetchPhrasesDetails(data.form, data.productCode, data.phraseField, data.phraseCode,
                data.updateCounter, data.entityName);
            });
          }
        });
    }

    if (this.productService.checkStateForErrorValidation(this.tnxType, this.option, this.mode, this.tnxId, this.parent, this.operation)) {
      this.stateService.getSectionNames(this.isMaster, this.stateType).forEach(section => {
        if (section !== FccGlobalConstant.SUMMARY_DETAILS) {
          const sectionData = this.stateService.getSectionData(section, this.productCode, false);
          this.loadTabsonInit(sectionData);
          this.setErrors(sectionData, section);
        }
      });
    }

    this.commonService.paymentBatchBalanceValidation.subscribe((res) => {
      this.paymentBatchBalanceValidation = res;
    });

    this.commonService.listdefCount.subscribe((value) => {
      this.listDefCount = value;
    });
    this.commonService.isSubmitAllowed.subscribe(
      data => {
        if (data) {
          this.submitClicked = false;
        }
      }
    );
    this.commonService.checkSubmitButton.subscribe((val) => {
      this.isParentFormValid = val;
    });
    this.commonService.saveAllowed.subscribe(
      data => {
        this.isSaveAllowed = data;
      }
    );

    this.logoutPopupSubscription = this.commonService.isSaveOperationFromLogoutPopUp$.subscribe(result => {
        if (result)
        {
          this.saveData();
        }
      });

    this.saveDataSubscription = this.commonService.triggerSaveData.subscribe(response => {
      if(response){
        this.saveData();
      }
    });
  }

  disableSaveOnDestroy(): boolean {
    return this.commonService.isNonEmptyValue(this.commonService.template_name) ? false: true;
  }

  initiateProductComp() {
    const subProductCode = FccGlobalConstant.SUB_PRODUCT_CODE;
    const tnxTypeCode = FccGlobalConstant.TNX_TYPE_CODE;
    const option = FccGlobalConstant.OPTION;
    const templateId = FccGlobalConstant.TEMPLATE_ID;
    const mode = FccGlobalConstant.MODE;
    const refId = FccGlobalConstant.REF_ID;
    const tnxId = FccGlobalConstant.TNX_ID;
    const tnxid = FccGlobalConstant.TNXID;
    const taskId = FccGlobalConstant.TASK_ID;
    const referenceId = FccGlobalConstant.REFERENCE_ID;
    const subTnxTypeCode = FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE;
    const operation = FccGlobalConstant.OPERATION;
    const actionReqCode = FccGlobalConstant.ACTION_REQUIRED_CODE;
    const action = FccGlobalConstant.ACTION;
    const accountId = FccGlobalConstant.ACCOUNTID;
    const entityAbbvName = FccGlobalConstant.ENTITY_ABBV_NAME;
    const categoryKey = FccGlobalConstant.CATEGORY;
    this.activatedRoute.queryParams.subscribe(params => {
      this.commonService.clearQueryParameters();
      Object.keys(params).forEach(element => {
        this.customerRef = params['custRef'];
        if (this.productService.isParamValid(params[element])) {
          if (element === 'productCode') {
            this.productCode = params[element];
            this.subProductCode = params[subProductCode];
            this.tnxType = params[tnxTypeCode];
            this.option = params[option];
            this.templateId = params[templateId];
            this.mode = params[mode];
            this.refId = (params[refId] !== undefined) ? params[refId] : params[referenceId];
            this.tnxId = (params[tnxId] !== undefined) ? params[tnxId] : params[tnxid];
            this.subTnxType = params[subTnxTypeCode];
            this.operation = params[operation];
            this.action = params[action];
            this.actionReqCode = params[actionReqCode];
            this.taskId = params[taskId];
            this.accountId = params[accountId];
            this.entityAbbvName = params[entityAbbvName];
            this.categoryKey = params[categoryKey];
            this.commonService.validateProductCodeWithRefId(this.productCode, this.refId);
          } else {
            this.tnxType = params[tnxTypeCode];
            this.option = params[option];
            this.templateId = params[templateId];
            this.mode = params[mode];
            this.refId = (params[refId] !== undefined) ? params[refId] : params[referenceId];
            this.tnxId = params[tnxId];
            this.subTnxType = params[subTnxTypeCode];
            this.operation = params[operation];
            this.action = params[action];
            this.actionReqCode = params[actionReqCode];
            this.taskId = params[taskId];
            this.accountId = params[accountId];
            this.entityAbbvName = params[entityAbbvName];
          }
          this.commonService.putQueryParameters(element, params[element]);
        }
      });
      if (this.commonService.isViewPopup && this.commonService.viewPopupFlag
        && !this.commonService.parent && (params[tnxTypeCode] === '03'
        && params['subTnxTypeCode'] !== FccGlobalConstant.N003_AMEND_RELEASE)) {
        this.commonService.putQueryParameters(FccGlobalConstant.TNX_TYPE_CODE, '');
        this.commonService.putQueryParameters(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE, '');
        this.commonService.putQueryParameters(FccGlobalConstant.OPTION, 'existing');
        this.commonService.putQueryParameters(FccGlobalConstant.MODE, '');
      }
      this.productService.setTranslatedTitle(this.productCode, this.subProductCode, this.mode);
      if(this.inputParams && this.inputParams.childProductContext && this.inputParams.childProductContext === true){
        this.setParamsForChildProduct();
      }else {
        this.setParamsBasedonInputParams();
      }
      this.setParamsBasedonSecondInputParams();
      if ((this.tnxId === '' || this.tnxId === undefined && (this.mode === 'view')) ||
        this.tnxType === FccGlobalConstant.N002_AMEND || this.viewMaster ||
        this.parent || this.subTnxType === FccGlobalConstant.N003_PAYMENT) {
        this.isMaster = true;
      } else {
        this.isMaster = false;
      }
      if (this.tnxType === FccGlobalConstant.N002_INQUIRE && this.option === FccGlobalConstant.ACTION_REQUIRED) {
        this.productService.actionRequiredheaderNameParams(this.productCode, this.tnxId, this.mode,
          this.tnxType, this.subTnxType, this.subProductCode, this.option).subscribe(response => {
            this.lcHeaderKey = response;
          });
      } else if (this.option === FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC) {
        this.lcHeaderKey = this.productService.getHeaderName(null, null, null, null, null, this.option,
          null, this.action);
      } else {
        this.lcHeaderKey = this.productService.getHeaderName(this.productCode, this.mode,
          this.tnxType, this.subTnxType, this.subProductCode, this.option, this.operation, null);
      }
      // this.getFormName();
      // set formheader input data
      this.formHeaderInputData = {
        productCode: this.productCode,
        subProductCode: this.subProductCode,
        tnxTypeCode: this.tnxType,
        subTnxTypeCode: this.subTnxType,
        option: this.option,
        operation: this.operation,
        mode: this.mode,
        refId: this.refId,
        tnxId: this.tnxId,
        showDescriptionHeader: this.productService.displayDescription({
          productCode: this.productCode,
          subProductCode: this.subProductCode,
          option: this.option
        })
      };
      if (this.inputParams?.masterViewEnabled) {
        this.formHeaderInputData.tnxTypeCode = FccGlobalConstant.N002_NEW;
        this.formHeaderInputData.option = '';
        this.commonService.setViewPopupParams(this.formHeaderInputData);
      }
      this.formHeaderComponent = this.productService.getFormHeaderComponent();
      this.translateService.get('corporatechannels').subscribe(() => {
        this.save = this.translateService.instant('save');
        this.previous = this.translateService.instant('previous');
        this.next = this.translateService.instant('next');
        this.Submit = this.translateService.instant('submit');
        this.reviewCommentsHeader = `${this.translateService.instant('reviewCommentsHeader')}`;
        this.channelReference = `${this.translateService.instant('channelReference')}`;
        this.minutesago = `${this.translateService.instant('minutesAgo')}`;
        this.savedJustNow = `${this.translateService.instant(FccGlobalConstant.SAVED_JUST_NOW)}`;
        this.warningBody = `${this.translateService.instant('warningBody')}`;
      });

      this.warningHeader = `${this.translateService.instant('warningHeader')}`;
      this.commonService.putQueryParameters('isMaster', this.isMaster);
      this.commonService.getUserPermission('').subscribe(() => {
        this.hasTaskPermission = this.commonService.getUserPermissionFlag(FccGlobalConstant.COLLAB_ACCESS);
        this.hasCreateTaskPermission = this.productService.getTaskCreatePermission();
        this.initProductModelAndState();
        // this.handleStateInitialization(this.reInit);
        // this.multiBankService.multiBankAPI(this.productCode, this.subProductCode);
      });
      if (this.commonService.getAngularProducts() && this.commonService.getAngularProducts().indexOf(this.productCode) > -1
        && this.operation !== FccGlobalConstant.PREVIEW &&
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY) === FccGlobalConstant.CATEGORY_CSF) {
        this.auditCall();
      }
    });
    this.commonService.getAddressBasedOnParamData(FccGlobalConstant.PARAMETER_P347, this.productCode, this.subProductCode);
    this.showSpinner = false;
  }

  protected setParamsBasedonInputParams() {
    if (this.inputParams) {
      this.productCode = this.inputParams.productCode;
      this.refId = this.inputParams.refId;
      this.tnxId = this.inputParams.tnxId;
      this.mode = this.inputParams.mode;
      this.componentType = this.inputParams.componentType;
      this.eventRequired = this.inputParams.eventRequired;
      this.accordionViewRequired = this.inputParams.accordionViewRequired;
      this.isLoadMasterPopup = this.inputParams.isLoadMasterPopup;
      this.isMasterView = this.inputParams.isMasterView;
      this.subTnxType = this.inputParams.subTnxTypeCode;
      this.tnxType = this.inputParams.eventTypeCode ? this.inputParams.eventTypeCode : this.tnxType;
      this.alertTemplateId = this.inputParams.alertTemplateId;
      this.companyAlertID = this.inputParams.companyAlertId;
      let id;
      const transactionDetails: TransactionDetails = {
        subTnxType: this.inputParams.subTnxTypeCode,
        tnxTypeCode: this.inputParams.eventTypeCode ? this.inputParams.eventTypeCode : this.inputParams.tnxTypeCode,
        transactionTab: this.inputParams.transactionTab,
        eventTab: this.inputParams.eventTab,
        tnxStatCode: this.inputParams.reviewTnxStateCode,
        actionReqCode: this.inputParams.reviewActionReqCode,
        prodStatCode: this.inputParams.reviewprodStatCode,
        stateType: EnumMapping.stateTypeEnum.EVENTSTATE
      };
      if (this.tnxId === '') {
        this.isMaster = true;
        transactionDetails.stateType = EnumMapping.stateTypeEnum.MASTERSTATE;
        id = this.refId;
        this.stateType = EnumMapping.stateTypeEnum.MASTERSTATE;
      } 
      else if (this.tnxId === undefined && !this.isMasterView) {
        this.isMaster = false;
        transactionDetails.stateType = EnumMapping.stateTypeEnum.COMMONSTATE;
        id = this.tnxId;
        this.stateType = EnumMapping.stateTypeEnum.COMMONSTATE;
      }
      else {
        this.isMaster = false;
        transactionDetails.stateType = EnumMapping.stateTypeEnum.TNXSTATE;
        id = this.tnxId;
        this.stateType = EnumMapping.stateTypeEnum.TNXSTATE;
      }
      if(this.alertTemplateId){
        id = this.alertTemplateId;
      }
      this.stateId = id;
      transactionDetails.isMaster = this.isMaster;
      this.transactionDetailsMap.initializeMaps(id, transactionDetails);

      this.reInit = this.inputParams.reInit;
      this.parent = this.inputParams.parent;
      this.viewMaster = this.inputParams.viewMaster;
    }
  }

  /**
   * TODO: Revisit for state refactoring when adding third state
   * TBD - identify scenarios to optimize state initialization
   * default true - existing behaviour
   *
   * handle Re-Initialize if,
   *  -state not initialized already
   *  -productcode is different
   *  -if refid is not same.
   *  -new initiation request
   *  -forced through re-init flag
   * @param reInit - force initialization flag
   */
  protected handleStateInitialization(reInit = true) {
    if (reInit) { // existing behaviour
      if (this.isMaster) {
        this.stateService.clearState(this.isMaster, this.stateType);
      }
      this.stateService.clearState(this.isMaster, this.stateType);
      this.initializeStateAndSectionValues(reInit);
    } else if (this.parent) {
      if (!this.stateService.isStateInitialized(this.parent) || this.commonService.currentStateRefId === this.refId) {
        if (this.parent) { // for the parent transaction in action required
          this.stateService.clearState(this.parent);
        }
        if (!this.commonService.isViewPopup && this.parent) { // temp
          this.stateService.clearState();
        }
        this.initializeStateAndSectionValues(reInit);
      }
    } else {
      if (!this.stateService.isStateInitialized(this.isMaster) || this.commonService.currentStateRefId === this.refId) {
        if (this.isMaster) {
          this.stateService.clearState(this.isMaster);
        }
        if (!this.commonService.isViewPopup && this.isMaster) { // temp
          this.stateService.clearState();
        }
        this.initializeStateAndSectionValues(reInit);
      }
    }
  }

  /**
   * initializes productmodel and state.
   * if already initialized, model is re-initialized only if reinit flag is set
   * @param reInit default true as existing behaviour
   */
  initializeStateAndSectionValues(reInit = true) {
    if(this.childProductContext) {
      this.handleInitiationForChildProduct();
    }
    else if (this.tnxType === FccGlobalConstant.N002_NEW && (this.mode === 'INITIATE' ||
      (this.templateId === undefined && this.option === FccGlobalConstant.TEMPLATE))) { // If data retrieval isn't required
      this.handleInitiationAndTemplate();
    } else if (((this.tnxType === FccGlobalConstant.N002_NEW || this.tnxType === FccGlobalConstant.N002_INQUIRE)
      && this.mode === 'DRAFT' && !this.actionReqCode) ||
      (this.actionReqCode && this.mode === 'view' && (this.operation && this.operation !== 'LIST_INQUIRY')
        && (this.isMaster || this.parent)) ||
      (this.templateId && this.mode === 'DRAFT')) { // If only tnx table data retrieval is required
                this.handleMasterTnxStateAndSection(reInit);
    } else if ((this.option === FccGlobalConstant.ACTION_TERMINATE && this.mode == FccGlobalConstant.DRAFT_OPTION
      && this.tnxType === FccGlobalConstant.N002_TERMINATE)){
      this.handleMasterTnxStateAndSection(reInit);
    } else if (((this.option === FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC ||
      this.option === FccGlobalConstant.BENEFICIARY_FILE_UPLOAD_MC) &&
      this.mode == FccGlobalConstant.DRAFT_OPTION
      && this.tnxType === FccGlobalConstant.N002_UPDATE && this.tnxStatCode === undefined)) {
      this.handleMasterTnxStateAndSection(reInit);
    } else if (this.tnxType === FccGlobalConstant.N002_INQUIRE && (this.option === FccGlobalConstant.ACTION_REQUIRED
      || this.mode === FccGlobalConstant.DISCREPANT || (this.commonService.isnonEMptyString(this.actionReqCode) && this.mode === 'DRAFT'))
      && this.tnxId !== undefined && this.tnxId !== null && this.mode !== 'view') {
      this.handleMessageForActionRequiredAndDiscrepant(reInit);
    } else if ((this.tnxType === FccGlobalConstant.N002_AMEND && this.mode === 'EXISTING') ||
      (this.tnxType === FccGlobalConstant.N002_INQUIRE && this.mode === 'EXISTING' && this.subTnxType === FccGlobalConstant.N003_PAYMENT) ||
      ((this.tnxType === FccGlobalConstant.N002_INQUIRE && !this.parent && (this.option === FccGlobalConstant.OPTION_ASSIGNEE ||
        this.option === FccGlobalConstant.EXISTING_OPTION || this.option === FccGlobalConstant.OPTION_TRANSFER ||
        this.option === FccGlobalConstant.CANCEL_OPTION) && this.commonService.isEmptyValue(this.accountId)) ||
        ((this.isMaster || this.mode !== 'view') && this.subTnxType === FccGlobalConstant.N003_REMITTANCE_LETTER_GENERATION) ||
        (this.mode === 'view' && this.isMaster && !this.parent && !((this.operation === FccGlobalConstant.LIST_INQUIRY
          || this.operation === FccGlobalConstant.PREVIEW) &&
          (this.tnxType === FccGlobalConstant.N002_AMEND || this.subTnxType === FccGlobalConstant.N003_PAYMENT) &&
                        this.tnxId)))) { // If only master table data retrieval is required
      this.stateService.initializeState(this.productCode, this.isMaster, reInit, null, null, this.parent,
        '', this.refId);
      this.setSectionList();
      this.populateStateWithMasterDetails();
    } else if (this.tnxType === FccGlobalConstant.N002_NEW && this.option === 'EXISTING') { // Copy From
      this.stateService.initializeState(this.productCode, this.isMaster, reInit);
      this.setSectionList();
      this.populateStateWithMasterDetails();
      this.refId = undefined;
    } else if (this.option === FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC && (this.operation === FccGlobalConstant.ADD_FEATURES
      || this.operation === FccGlobalConstant.UPDATE_FEATURES)) {
      this.handleBeneficiaryData();
    } else if (this.option === FccGlobalConstant.EXISTING_OPTION && (this.tnxType === FccGlobalConstant.N002_AMEND ||
      (this.tnxType === FccGlobalConstant.N002_INQUIRE && !this.parent))) {
      this.handleInitiationAndTemplate();
      this.populateStateWithTransactionDetails();
    } else if (this.option === FccGlobalConstant.ACTION_TERMINATE && this.mode !== 'view') {
      this.stateService.initializeState(this.productCode, this.isMaster, reInit, null, null, this.parent,
        '', this.refId);
      this.setSectionList();
      this.populateStateWithMasterDetails();
    }else {
      this.handleOtherFormDetails(reInit);
    }
  }

  protected populateStateWithMasterDetails(): Promise<boolean> {
    // section forms are initialised with related controls
    this.stateService.populateAllEmptySectionsInState(this.productCode);
    if (this.tnxType && this.tnxType === FccGlobalConstant.N002_AMEND && this.mode && this.operation &&
      this.mode === FccGlobalConstant.VIEW_MODE && (this.operation === FccGlobalConstant.LIST_INQUIRY ||
        this.operation === FccGlobalConstant.PREVIEW)) {
      this.stateService.populateAllEmptySectionsInState(this.productCode, true);
    } else {
      this.stateService.populateAllEmptySectionsInState(this.productCode, this.isMaster);
    }
    if(FccGlobalConstant.subProdCode_for_actionCode.indexOf(this.subProductCode)>-1){
      this.isRefId = true;
      this.issubprodapplicable = true;

    }
        // API call
    return new Promise((resolver) => {
      this.productMappingService.getApiModel(this.productCode, this.subProductCode, this.tnxType ?
        this.tnxType :FccGlobalConstant.N002_NEW, undefined, undefined,
        this.option, this.category).subscribe(apiMappingModel => {
        if(this.issubprodapplicable){
          this.adminService.fetchAdminDetailsData(this.refId, this.productCode, false,
            this.subProductCode, this.isRefId,this.category,this.accountId).subscribe(response => {
            const responseObj = response.body;
            if (responseObj.parent_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.tnx_id && this.actionReqCode) {
              this.parentTnxId = responseObj.cross_references.cross_reference.tnx_id;
            } else if (responseObj.parent_details && responseObj.parent_details.ref_id) {
              this.commonService.setParentReference(responseObj.parent_details.ref_id);
              this.commonService.setParentTnxInformation(responseObj.parent_details);
            }
          }
          if (responseObj.child_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.child_tnx_id && this.actionReqCode) {
              this.childTnxId = responseObj.cross_references.cross_reference.child_tnx_id;
            } else if (responseObj.child_details && responseObj.child_details.ref_id) {
              this.commonService.setChildReference(responseObj.child_details.ref_id);
              this.commonService.setChildTnxInformation(responseObj.child_details);
            }
          }
                      this.setState(responseObj, apiMappingModel, this.isMaster);
            resolver(true);
          },
            () => {
                            resolver(false);
              this.commonService.redirectPage();
            });

        }else{
          this.adminService.fetchAdminDetailsData(this.refId ? this.refId : this.productCode, this.productCode, undefined,
            undefined, true, FccGlobalConstant.CODE_N,
            this.category ? this.category : this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY),
            this.accountId).subscribe(response => {
            const responseObj = response.body;
            if (responseObj.parent_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.tnx_id && this.actionReqCode) {
              this.parentTnxId = responseObj.cross_references.cross_reference.tnx_id;
            } else if (responseObj.parent_details && responseObj.parent_details.ref_id) {
              this.commonService.setParentReference(responseObj.parent_details.ref_id);
              this.commonService.setParentTnxInformation(responseObj.parent_details);
            }
          }
          if (responseObj.child_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.child_tnx_id && this.actionReqCode) {
              this.childTnxId = responseObj.cross_references.cross_reference.child_tnx_id;
            } else if (responseObj.child_details && responseObj.child_details.ref_id) {
              this.commonService.setChildReference(responseObj.child_details.ref_id);
              this.commonService.setChildTnxInformation(responseObj.child_details);
            }
          }
          if (responseObj.error_details) {
            this.adminService.setErrorDetails(responseObj);
          }
            this.setState(responseObj, apiMappingModel, this.isMaster);
            resolver(true);
          },
            () => {
              resolver(false);
              this.commonService.redirectPage();
            });
        }
      });
    });
  }

  protected handleOtherFormDetails(reInit: boolean) {
    if (this.tnxId === '' || this.tnxId === undefined) {
      const inquiryTnxId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID);
      if (!inquiryTnxId) {
        this.tnxId = (this.tnxId !== undefined && this.tnxId !== '') ?
          this.tnxId : this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID);
      } else {
        this.tnxId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID);
      }
    }
    if (this.tnxType === FccGlobalConstant.N002_AMEND && this.mode === 'DRAFT') { // If both master and tnx
      // table data retrieval is required
      // this.stateType = EnumMapping.stateTypeEnum.AMENDSTATE;
      this.handleAmendAndDraftForm();
    } else if (this.mode && this.mode === FccGlobalConstant.VIEW_MODE && this.operation &&
      this.operation === FccGlobalConstant.LIST_INQUIRY && this.tnxType && this.tnxType === FccGlobalConstant.N002_AMEND &&
      (this.stateType != FccGlobalConstant.EVENT_STATE)) {
    if (this.productCode === FccGlobalConstant.PRODUCT_TD) {
        this.stateService.initializeState(this.productCode, true, true, undefined, undefined, false, this.stateType, this.tnxId);
        this.setSectionList();
        this.populateStateWithTransactionDetails();
    }
    else if (this.mode && this.mode === FccGlobalConstant.VIEW_MODE && this.operation && this.operation === FccGlobalConstant.LIST_INQUIRY
      && this.tnxType && this.tnxType === FccGlobalConstant.N002_AMEND) {
        this.stateService.initializeState(this.productCode, true, true, undefined, undefined, false, this.stateType, this.tnxId);
        this.setSectionList();
         this.populateStateWithMasterDetails();
        this.populateStateWithTransactionDetails();
          this.updateSummaryOnChange(false);
      }
    else {
        this.stateService.initializeState(this.productCode, true, true, undefined, undefined, false, this.stateType, this.tnxId);
        this.setSectionList();
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.populateStateWithMasterDetails().then((isMasterForUpdated) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.populateStateWithTransactionDetails().then((isTnxFormForUpdated) => {
          this.amendCommonService.setValueFromMasterToPrevious(FccGlobalConstant.EMPTY_STRING, this.productCode);
          // This code has been added to re-load the summary details after the master value is set.
          // As in many cases the amendAccordionValues method in summary details is called before the masterVal
          // is set and leads to incorrect display.
          this.updateSummaryOnChange(false);
        });
      });
    }

    } else if ((this.secondInputParams && (Object.keys(this.secondInputParams).length > 0)) && this.mode === 'view') { // Compare two tnx
      let setMaster;
      this.stateService.clearState();
      this.stateService.clearState(true);
      this.stateService.initializeState(this.productCode, true, reInit, this.eventTnxTypeCode, this.eventSubTnxType,
        this.parent, this.stateType, this.tnxIdForAmend);
      this.setSectionList();
      this.loadState = false;
      this.uiService.isMasterRequired = true;
      this.commonService.isMasterRequired = true;
      if(this.amendedValue){
        setMaster = this.isMaster;
      } else {
        setMaster = true;
      }
      // populateStateWithTransactionDetails is called twice.once to fetch current tnx details and
      // once to fetch previous transaction details
      this.populateStateWithTransactionDetails(this.tnxIdForAmend, false, setMaster).then(() => {
        this.loadState = true;
        this.uiService.isMasterRequired = false;
        this.commonService.isMasterRequired = false;
        this.populateStateWithTransactionDetails(this.previousTnxIdForAmend, true).then(() => {
          //eslint : no-empty-function
        });
      });
    } else if (this.mode === 'view' && !this.isMaster) {
      this.stateService.initializeState(this.productCode, this.isMaster, reInit, this.eventTnxTypeCode, this.eventSubTnxType,
        this.parent, this.stateType, this.tnxId);
      this.setSectionList();
      this.populateStateWithTransactionDetails();
    //For non provisional Action required scenario, we need to load transaction details of the parent tnx, hence adding this condition.
    } else if ((this.mode === 'view' && this.parent ) &&
    ((this.tnxType === FccGlobalConstant.N002_INQUIRE && this.option === FccGlobalConstant.EXISTING_OPTION)
    || ((this.option === FccGlobalConstant.ACTION_REQUIRED) &&
      (this.commonService.currentStateTnxResponse.prod_stat_code !== FccGlobalConstant.N005_WORDING_UNDER_REVIEW &&
        this.commonService.currentStateTnxResponse.prod_stat_code !== FccGlobalConstant.N005_FINAL_WORDING)))) {
      this.stateService.initializeState(this.productCode, false, reInit, null, null, this.parent);
      this.setSectionList();
      this.populateStateWithTransactionDetails();
    } else if ((this.mode === 'view' && this.parent ) && (this.option === FccGlobalConstant.ACTION_REQUIRED &&
    (this.commonService.currentStateTnxResponse.prod_stat_code === FccGlobalConstant.N005_WORDING_UNDER_REVIEW ||
      this.commonService.currentStateTnxResponse.prod_stat_code === FccGlobalConstant.N005_FINAL_WORDING))){
      this.stateService.initializeState(this.productCode, false, reInit, null, null, this.parent);
      this.setSectionList();
      this.populateStateWithMasterDetails();
      if (!this.commonService.isViewPopup && this.tnxType !== FccGlobalConstant.N002_INQUIRE) {
      this.populateStateWithTransactionDetails();
    }
  } else if (this.mode && this.mode === FccGlobalConstant.VIEW_MODE && this.subTnxType === FccGlobalConstant.N003_PAYMENT){
    this.stateService.initializeState(this.productCode, true, true, undefined, undefined, false, this.stateType, this.tnxId);
    this.setSectionList();
    this.populateStateWithMasterDetails();
    this.populateStateWithTransactionDetails();
}
else if (this.mode && this.mode === FccGlobalConstant.VIEW_MODE &&
  this.tnxType === FccGlobalConstant.N002_INQUIRE && this.actionReqCode && this.parent){
  this.stateService.initializeState(this.productCode, false, reInit, null, null, this.parent);
  this.setSectionList();
  this.populateStateWithTransactionDetails();
}

  else if (this.category === FccConstants.FCM) {
    switch (this.option) {
      case FccConstants.OPTION_PAYMENTS :
        this.handlePaymentsData();
        break;
      default:
        break;
    }
  }
}

protected populateStateWithTransactionDetails(passedTnxId?: any, secondTnxPassed = false, isMaster = false): Promise<boolean> {
  if (isMaster) {
    // section forms are initialised with related controls
    this.stateService.populateAllEmptySectionsInState(this.productCode);
    this.stateService.populateAllEmptySectionsInState(this.productCode, true);
  } else {
    // section forms are initialised with related controls
    // For amend draft scenario statetype need not be passed in transactiondetails population
    // const stateType =  EnumMapping.stateTypeEnum.AMENDSTATE ? FccGlobalConstant.EMPTY_STRING : this.stateType;
    const stateType = this.stateType;
    this.stateService.populateAllEmptySectionsInState(this.productCode, undefined, stateType);
    this.tabservice.initializeTabPanelService(this.stateService.getProductModel());
  }
  return new Promise((resolver) => {
    // API call
    this.productMappingService.getApiModel(this.productCode, this.subProductCode, '', '', '',this.option,
    this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY)).subscribe(apiMappingModel => {
      this.adminService.fetchAdminDetailsData(this.tnxId? this.tnxId:this.productCode, this.productCode,
        false, this.subProductCode, this.tnxId ? false : true, FccGlobalConstant.CODE_N,
        this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY),this.accountId).subscribe(response => {
          const responseObj = response.body;
          let secondcheckflag = true;
          this.commonService.tnxRefID = responseObj.ref_id;
          this.commonService.tnxResponse1 = responseObj.tnx_id;
          this.tnxId = responseObj.tnx_id;
          this.tnxStatCode = responseObj.tnx_stat_code;
          this.commonService.referenceId = responseObj.template_id;
          this.referenceId = responseObj.template_id;
          this.commonService.template_name = responseObj.template_name;
          if (this.commonService.tnxRefID === responseObj.ref_id && (this.commonService.tnxResponse2 === undefined ||
            (this.commonService.tnxResponse2 === this.commonService.tnxResponse1))){
            this.commonService.tnxResponse2 = responseObj.tnx_id;
          } else {
            secondcheckflag = false;
            this.secondtnxpdf = responseObj;
          }
          // 2. storing the previous tnx details in this.common.tnxResponse1 and current tnx details in tnxResponse2.
          //  Using these responses to set state
          this.commonService.etagVersionChange.next(responseObj.version);
          if (responseObj.return_comments 
            && responseObj.tnx_stat_code === FccGlobalConstant.N004_CHECKER_RETURN) {
            this.reviewComments = responseObj.return_comments.replace(/\n/g, '<br>');
          } else if (responseObj.return_comments
            && responseObj.tnx_stat_code === FccGlobalConstant.N004_INCOMPLETE
            && (responseObj.sub_tnx_stat_code === FccGlobalConstant.N015_RETURNED
            || responseObj.sub_tnx_stat_code === FccGlobalConstant.N015_BUSINESS_RETURNED
            || responseObj.sub_tnx_stat_code === FccGlobalConstant.N015_FINANCIAL_RETURNED)) {
            this.reviewComments = responseObj.return_comments.replace(/\n/g, '<br>');
          }
          if (responseObj.parent_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.tnx_id && this.actionReqCode) {
                this.parentTnxId = responseObj.cross_references.cross_reference.tnx_id;
            } else if (responseObj.parent_details && responseObj.parent_details.ref_id) {
              this.commonService.setParentReference(responseObj.parent_details.ref_id);
              this.commonService.setParentTnxInformation(responseObj.parent_details);
            }
          }
          if (responseObj.child_details) {
            if (responseObj.cross_references && responseObj.cross_references.cross_reference &&
              responseObj.cross_references.cross_reference.child_tnx_id && this.actionReqCode) {
              this.childTnxId = responseObj.cross_references.cross_reference.child_tnx_id;
            } else if (responseObj.child_details && responseObj.child_details.ref_id) {
              this.commonService.setChildReference(responseObj.child_details.ref_id);
              this.commonService.setChildTnxInformation(responseObj.child_details);
            }
          }
          if (responseObj.error_details && this.commonService.getQueryParametersFromKey('fetchMaster') === FccGlobalConstant.CODE_Y) {
            this.adminService.setErrorDetails(responseObj);
          }
          if (responseObj && responseObj.free_format_text && responseObj.free_format_text.text && this.tnxType &&
            this.tnxType === FccGlobalConstant.N002_MESSAGE && this.mode !== FccGlobalConstant.VIEW_MODE &&
            this.mode !== FccGlobalConstant.DRAFT_OPTION) {
            responseObj.free_format_text.text = FccGlobalConstant.EMPTY_STRING;
          }
          if (typeof responseObj['documents'] !== 'undefined') {
            const documentObjectKeys = Object.keys(responseObj.documents);
            let document = [];
            if (typeof responseObj.documents.document['length'] !== 'undefined') {
              document = responseObj.documents.document;
            }
            else {
              for (let i = 0; i < documentObjectKeys.length; i++) {
                document.push(responseObj.documents[documentObjectKeys[i]]);
              }
            }
            sessionStorage.setItem('ecDocumentDetails', JSON.stringify(document));
          }
          if (isMaster) {
            this.setState(responseObj, apiMappingModel, true);
          } else {
            this.setState(responseObj, apiMappingModel, false, null, null, null, null, secondTnxPassed, secondcheckflag);
          }
          if(FccGlobalConstant.TEMPLATE === this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION)
              && this.mode === FccGlobalConstant.DRAFT_OPTION && this.productCode === FccGlobalConstant.PRODUCT_BK){
              this.editTemplateRefIds = {
                referenceId : responseObj.ref_id,
                tnxId : responseObj.tnx_id
              };
          }
          resolver(true);
        },
          () => {
            resolver(false);
            this.commonService.redirectPage();
          });
    });
  });
}


  public initProductModelAndState() {
    const otherId = this.activatedRoute.snapshot.queryParams['otherId'];
    const mode = this.activatedRoute.snapshot.queryParams['mode'];
    if (otherId) {
      this.commonService.setOtherModelID(this.activatedRoute.snapshot.queryParams['otherId']);
    }
    if (!mode) {
      this.commonService.putQueryParameters(FccGlobalConstant.MODE, FccGlobalConstant.VIEW);
    }
    this.formModelService.getAdminFormSubsectionAndEventModel(this.productCode ? this.productCode :
      this.commonService.getQueryParametersFromKey('productCode'), this.eventTnxTypeCode ?
      this.eventTnxTypeCode : '01', this.eventSubTnxType,
      this.option, this.childProductContext,
      this.commonService.getQueryParametersFromKey('otherId') ?? this.commonService.getOtherModelId(),
      this.getCategory()).subscribe(modelJson => {
        if (modelJson) {
          this.formModelService.subSectionJson = modelJson[1];
          this.stateService.initializeProductModel(modelJson[0], this.isMaster, this.stateType);
          // if we need the event details section please add the model in the below line ex. 
          // this.stateService.initializeEventModel(modelJson[2], this.stateType);
          this.stateService.initializeEventModel({}, this.stateType);
           this.handleStateInitialization(this.reInit);

        }
      },
        // no permission or config, redirect to global dashboard
        () => {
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
        });
  }

  getCategory(): string {
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY)) {
      return this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    } else if(this.category) {
      return this.category;
    } else {
      return this.categoryKey;
    } 
  }

  onClickNext() {
    this.commonService.tnxId = this.commonService.eventId?this.commonService.eventId:
    this.commonService.getQueryParametersFromKey(FccGlobalConstant.tnxId);
    this.leftSectionService.addSummarySection();
    this.saveData();
    ++this.storeIndexValue;
    this.autoFocusDivisonOnNextOrPrevious('next');
    this.leftSectionService.isButtonAction.next(true);
    this.leftSectionService.highlightMenuSection.next(this.storeIndexValue);
  }

  saveData() {
    if (this.container !== undefined && this.container.type !== 'summaryDetails' &&
      this.container.state && this.container.state.beforeSaveValidation()) {
      this.productService.OnSaveFormValidation(this.container.state, this.container.type);
      this.setErrors(this.container.state.form, this.container.type);
      this.stateService.setStateSection(this.items[this.storeIndexValue], this.container.state.form, false, this.stateType);
      if (!this.referenceId) {
        this.saveNewTransaction();
      } else {
        this.updateTransaction();
      }
    }
    this.commonService.referenceId = this.referenceId;
    this.commonService.eventId = this.eventId;
  }

  protected saveNewTransaction() {
    this.setSpinner();
    const apiModelReqObject = this.container.state.buildApiModelReqObject();
    const productCode = apiModelReqObject['productCode'] ? apiModelReqObject['productCode'] : '';
    const subProductCode = apiModelReqObject['subProductCode'] ? apiModelReqObject['subProductCode'] : '';
    const tnxType = apiModelReqObject['tnxType'] ? apiModelReqObject['tnxType'] : '';
    const mode = apiModelReqObject['mode'] ? apiModelReqObject['mode'] : '';
    const subTnxTypeCode = apiModelReqObject['subTnxTypeCode'] ? apiModelReqObject['subTnxTypeCode'] : '';
    const option = apiModelReqObject['option'] ? apiModelReqObject['option'] : '';
    const category = apiModelReqObject['category'] ? apiModelReqObject['category'] : '';

    this.productMappingService.getApiModel(productCode, subProductCode, tnxType, mode, subTnxTypeCode, option, category)
    .subscribe(mappingModel => {
      const requestObj = this.container.state.buildRequestObject(mappingModel, FccGlobalConstant.SAVE, this.option, this.mode, 
        this.refId, this.referenceId, this.eventId, this.tnxId, this.tnxType, this.moduleName);
        setTimeout(() => {
          this.updateAllSections();
        });
      if (this.isSaveAllowed) {
        this.isSaveAllowed = false;
        this.setSpinner();
        this.commonService.persistAdminFormDetails(requestObj).subscribe(res => {
          if (res.status === FccGlobalConstant.LENGTH_200) {
            this.commonService.addedResponse(res);
            this.referenceId = res.body.template_id;
            this.commonService.etagVersionChange.next(res.body.version);
            const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
            if ((this.tnxType === FccGlobalConstant.N002_NEW && mode && mode === FccGlobalConstant.INITIATE)) {
              this.channelRefID = this.referenceId;
              this.commonService.channelRefNo.next(this.channelRefID);
              this.setSystemID = false;
            }
            this.eventId = res.body.eventId !== undefined ? res.body.eventId : res.body.tnx_id;
            this.commonService.eventId = this.eventId;
            this.adminService.accountId = res.body?.account_id? res.body.account_id : undefined;
            this.commonService.isnewEventSaved = true;
            this.commonService.putQueryParameters(FccGlobalConstant.tnxId, this.eventId);
            this.setSaveStatus();
            this.count = 1;
            this.intervalId1 = this.initializeInterval();
          } else {
            this.initializeSaveStatus();
            this.issavecompleted.next(true);
            this.commonService.showError(true);
          }
          this.isSaveAllowed = true;
          this.executePendingSave();
        }, error => {
          this.handleError(error);
        });
      }
    }, () => {
      this.isSaveAllowed = true;
      this.executePendingSave();
    });
  }

  protected setSaveStatus() {
    this.saveUrlStatus.next(this.translateService.instant('save'));
    this.spinnerShow.next(false);
    this.savedTimeTextShow.next(true);
    this.issavecompleted.next(true);
    this.savedTimeText.next(this.savedJustNow);
  }

  protected updateTransaction() {

    if (!this.submitClicked) {
      this.savedTimeTextShow.next(false);
      this.setSpinner();
      if (this.isSaveAllowed) {
        this.isSaveAllowed = false;
        const apiModelReqObject = this.container.state.buildApiModelReqObject();
        const productCode = apiModelReqObject['productCode'] ? apiModelReqObject['productCode'] : '';
        const subProductCode = apiModelReqObject['subProductCode'] ? apiModelReqObject['subProductCode'] : '';
        const tnxType = apiModelReqObject['tnxType'] ? apiModelReqObject['tnxType'] : '';
        const mode = apiModelReqObject['mode'] ? apiModelReqObject['mode'] : '';
        const subTnxTypeCode = apiModelReqObject['subTnxTypeCode'] ? apiModelReqObject['subTnxTypeCode'] : '';
        const option = apiModelReqObject['option'] ? apiModelReqObject['option'] : '';
        const category = apiModelReqObject['category'] ? apiModelReqObject['category'] : '';
        this.productMappingService.getApiModel(productCode, subProductCode, tnxType, mode, subTnxTypeCode, option, category)
          .subscribe(model => {
            const requestObj = this.container.state.buildRequestObject(model, FccGlobalConstant.SAVE, this.option, this.mode, this.refId, 
              this.referenceId, this.eventId, this.tnxId, this.tnxType, this.moduleName);
            this.commonService.persistAdminFormDetails(requestObj).subscribe(res => {
              if (res.status === FccGlobalConstant.LENGTH_200) {
                this.commonService.addedResponse(res);
                const responseObj = res.body;
                this.commonService.etagVersionChange.next(responseObj.version);
                this.setSaveStatus();
                this.count = 1;
                if (this.intervalId2) {
                  clearInterval(this.intervalId2);
                }
                this.intervalId2 = setInterval(() => {
                  if (this.intervalId1) {
                    clearInterval(this.intervalId1);
                  }
                  this.savedTimeText.next(this.translateService.instant('saved') + this.count +
                    this.count === 1 ? this.translateService.instant('minuteAgo') : this.translateService.instant('minutesAgo'));
                  this.count = this.count + 1;
                }, this.timerCode);
                this.commonService.referenceId = this.referenceId;
                this.commonService.eventId = this.eventId;
                this.updateAllSections();
              } else {
                this.initializeSaveStatus();
                this.issavecompleted.next(true);
                this.commonService.showError(true);
              }
              this.isSaveAllowed = true;
              //executependingrequest
              this.executePendingSave();
            }, error => {
              this.handleError(error);
            });
          }, () => {
            this.isSaveAllowed = true;
            this.executePendingSave();
          });
      } else {
        this.pendingRequest = true;
      }
    }
  }

  handleError(error) {
    this.isSaveAllowed = true;
    this.updateAllSections();
    this.executePendingSave();
    this.initializeSaveStatus();
    this.issavecompleted.next(true);
    this.commonService.showError(true);
    if (error.error.titleKey === FccGlobalConstant.VERSION_MIS_MATCH) {
      const responseObj = {
        error: JSON.stringify(error.error)
      };
      this.router.navigate(['/submit'], { skipLocationChange: false, state: { response: JSON.stringify(responseObj) } });
    }
    else if (error.error.causes.length>0) {
      const tosterObj = {
        life : 5000,
        key: 'tc',
        severity: 'error',
        summary: 'Error',
        detail: error.error.causes[0].messageKey
      };
      this.messageService.add(tosterObj);
      setTimeout(() => {
        //eslint : no-empty-function
      }, FccGlobalConstant.LENGTH_2000);
    }
  }

  setSpinner() {
    this.spinnerShow.next(true);
    this.saveUrlStatus.next(this.translateService.instant('saving'));
  }

  onClickPrevious() {
    if (this.container.type !== FccGlobalConstant.SUMMARY_DETAILS) {
      this.stateService.setStateSection(this.items[this.storeIndexValue], this.container.state.form);
      this.saveData();
    }
    --this.storeIndexValue;
    this.commonService.getType = FccGlobalConstant.PREVIOUS;
    this.autoFocusDivisonOnNextOrPrevious('previous');
    this.leftSectionService.isButtonAction.next(true);
    this.leftSectionService.highlightMenuSection.next(this.storeIndexValue);
    this.updateAllSections();
  }

  beforeSubmitValidation(): boolean {
    return true;
  }

  validateAllFormFields(): boolean {
    return this.stateService.validateStateFields();
  }

  onclickSubmit()
  {
    const validations = [];
    validations.push('validateAllFormFields', 'beforeSubmitValidation');
    if (this.validateMethods(validations)) {
        this.productMappingService.
        getApiModel(this.productCode,this.subProductCode,undefined,undefined,undefined,this.option,
          this.categoryKey).subscribe(mappingModel => {
          const requestObj = this.adminService.buildRequestObject(mappingModel,'SUBMIT',
          this.option,this.mode,this.refId,this.referenceId,this.eventId,this.tnxId,this.tnxType,this.moduleName,this.productCode);
          const reauthData: any = {
            action: FccGlobalConstant.SUBMIT,
            option: this.option,
            tnx_type_code : this.tnxType,
            request: requestObj,
          };
          this.submitPayload = reauthData;
          this.reauthService.submitPayload = reauthData;
          this.reauthService.getConfigurationValue('IS_REAUTH_ENABLED').subscribe(enabled => {
            if ((enabled && enabled.toString().toLowerCase() === 'true') 
            && this.reauthExcludedProduct.indexOf(this.productCode) < 0) {
             this.handleGetReuthType();
           } else {
             this.reauthService.submitAdminTransaction(reauthData);
           }
         });
        });
      this.submitClicked = !this.submitClicked;
    }
    this.submitClicked = !this.submitClicked;
    this.commonService.isubmitClicked.subscribe(
      data => {
        if (data) {
          this.submitClicked = true;
        } else {
          this.submitClicked = false;
        }
      }
    );
  }

  handleGetReuthType(){
    const screenName = window.location.hash.substring(2).split('?')[FccGlobalConstant.LENGTH_0]
    .split('/')[FccGlobalConstant.LENGTH_0];
    this.reauthService.screen = screenName ? screenName : FccGlobalConstant.ADMIN_SCREEN;
    const reauthTypeObj = this.getReathTypeReqObj();
    this.corporateCommonService.getReauthenticationType(reauthTypeObj)
      .subscribe(
        data => this.reauthService.mapReauthTypeData(data),
        error => {
          this.commonService.isSubmitAllowed.next(true);
          this.reauthService.handleError(error);
        });
  }

  protected getReathTypeReqObj(): Record<string, unknown> {
    const reauthData = this.submitPayload;
    const tnxObj = reauthData.request.transaction;
    const commonObj = reauthData.request.common;
    const requestObj = {};
    const transactionPayload = [];
    this.getKeyValueObj(tnxObj, transactionPayload);
    this.getKeyValueObj(commonObj, transactionPayload);
    requestObj[this.TRANSACTION_PAYLOAD] = transactionPayload;
    return requestObj;
  }

  protected buildReauthTypeRequestObj(): Record<string, unknown> {
    const reauthObj = {};
    if (this.submitPayload.request && this.submitPayload.request.benficiaryDetails) {
      reauthObj[FccGlobalConstant.OPERATION] = this.submitPayload.request.operation;
      reauthObj[FccConstants.BENE_PRODUCT_TYPE] = this.submitPayload.request.productType;
      /* reauthObj[FccConstants.BENE_PRE_APPROVED] = this.submitPayload.request.benficiaryDetails.preApproved;
      reauthObj[FccGlobalConstant.GROUPID] = this.commonService.beneGroupId; */
    }
    const requestObj = {};
    const requestPayload = [];
    this.getKeyValueObj(reauthObj, requestPayload);
    requestObj[this.TRANSACTION_PAYLOAD] = requestPayload;
    return requestObj;
  }

  protected getKeyValueObj(parentObj, array) {
    for (const [key, value] of Object.entries(parentObj)) {
      this.addObjToArray(key, value, array);
    }
  }

  protected addObjToArray(key: string, value, array) {
    const obj = {};
    if (typeof value !== 'object') {
      if (!value) {
        value = '';
      }
      if (key === 'tnxid') {
        obj[this.NAME] = 'tnx_id';
        obj[this.VALUE] = value;
      } else if (key === 'referenceid') {
        obj[this.NAME] = 'ref_id';
        obj[this.VALUE] = value;
      } else {
        obj[this.NAME] = key;
        obj[this.VALUE] = value;
      }
      array.push(obj);
    } else if (key === 'effective_date_hidden_field') {
        obj[this.NAME] = key;
        obj[this.VALUE] = value;
        array.push(obj);
      }
  }

}

