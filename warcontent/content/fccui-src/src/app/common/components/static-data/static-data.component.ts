import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { CommonService } from '../../services/common.service';
import { FormModelService } from '../../services/form-model.service';
import { DynamicContentComponent } from '../../../base/components/dynamic-content.component';
import { FCCBase } from '../../../base/model/fcc-base';
import { TranslateService } from '@ngx-translate/core';
import { StaticDataService } from '../../../corporate/staticData/common/services/static-data.service';
import { StaticDataStateService } from '../../../corporate/staticData/common/services/static-data-state.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { PreviewService } from '../../../corporate/trade/lc/initiation/services/preview.service';
import { FccHelpService } from '../../services/fcc-help.service';
import { PhrasesService } from '../../services/phrases.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-static-data',
  templateUrl: './static-data.component.html',
  styleUrls: ['./static-data.component.scss']
})
export class StaticDataComponent extends FCCBase implements OnInit, OnDestroy {
   
  option: any;
  operation: any;
  category: any;
  componentType: string;
  IEview = navigator.userAgent.indexOf('Trident') !== -1;
  buttonStyle: any;
  stickyDivIEArabic = 'stickyDivIEArabic';
  stickyDivIE = 'stickyDivIE';
  stickyDivArabic = 'stickyDivArabic';
  stickyDiv = 'stickyDiv';
  eventHeader: string;
  sectionList: any[] = [];
  isParentStateValid = false;


  submit = this.translateService.instant('submit');
  calanderTmpClass: string;
  dirClass:string = '';
  dirAribic:string = 'calEventDirRtl';
  phraseClickSubscription: Subscription;

  @ViewChild('container') container: DynamicContentComponent;
  formStatusSubScription: any;

  constructor(protected activatedRoute: ActivatedRoute, protected commonService: CommonService,
             protected staticDataService: StaticDataService, protected formModelService: FormModelService,
             protected stateService: StaticDataStateService, protected translateService: TranslateService,
             protected productMappingService: ProductMappingService, protected previewService: PreviewService,
             protected phraseService: PhrasesService, protected fccHelpService: FccHelpService) {
    super();
  }
 

  ngOnInit(): void {
    this.initiateStaticDataComp();
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY)? 
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY) : FccGlobalConstant.EMPTY_STRING;
      this.calanderTmpClass = this.category == 'CALENDAR' ? 'event-calender' : '';
     this.formStatusSubScription = this.commonService.staticDataFormStatus$.subscribe(result => {
         if (result) {
          this.isParentStateValid = true;
         }
         else {
          this.isParentStateValid = false;
         }
      });
      if (this.phraseClickSubscription === undefined) {
        this.phraseClickSubscription = this.phraseService.requestBuild$.
          subscribe((data) => {
            if (data && data != null) {
              this.productMappingService.getApiModel(undefined, undefined, undefined, undefined, undefined,
                this.option, this.category).subscribe(apiModel => {
                this.buildRequestObject(apiModel);
                this.phraseService.fetchPhrasesDetails(data.form, data.productCode, data.phraseField, data.phraseCode,
                  data.updateCounter, data.entityName);
              });
            }
          });
      } 
  }

  initiateStaticDataComp() {
    this.activatedRoute.queryParams.subscribe(params => {
      this.setPropertiesFromQueryParams(params);
      this.commonService.getUserPermission('').subscribe(() => {
         this.initStaticDataModelAndState();
      });
    });

  }

  initStaticDataModelAndState() {
    this.formModelService.getFormSubsectionAndEventModel(null, null, null, this.option).subscribe(modelJson =>{
       if(modelJson) {
        this.stateService.initializeStaticDataModel(modelJson[0]);
        this.handleStateInitialization();
        this.submit = this.translateService.instant('submit');
        this.setButtonStyle();
        this.eventHeader = this.staticDataService.getHeader(this.option, this.operation);
        if(this.sectionList && this.sectionList.length !== 0)
        {
          this.componentType = this.sectionList[0];
          this.container.type = this.componentType;
          this.container.ngOnInit();
        }
      }
    },() => {
      //no permission or config is missing redirect to dashboad
      this.staticDataService.redirectToDashBorad();
    });
  }

  protected setButtonStyle() {
    if (this.IEview) {
      if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC)
      {
        this.buttonStyle = this.stickyDivIEArabic;
        this.dirClass = this.dirAribic;
      }
      else
      {
        this.buttonStyle = this.stickyDivIE;
        this.dirClass = '';
      }
    }
     else if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
      this.buttonStyle = this.stickyDivArabic;
      this.dirClass = this.dirAribic;
    } else {
      this.buttonStyle = this.stickyDiv;
      this.dirClass = '';
    }
  }

  protected handleStateInitialization() {
    this.stateService.clearState();
    this.initializeStateAndSectionValues();
    this.setSectionList();
    this.onlineHelp();
  }

  initializeStateAndSectionValues() {
    this.stateService.initializeState();
   }

   setPropertiesFromQueryParams(params) { 
    const option = FccGlobalConstant.OPTION;
    const operation = FccGlobalConstant.OPERATION;
    const category = FccGlobalConstant.CATEGORY;
    this.commonService.clearQueryParameters();
    if(params)
    {
      if(this.staticDataService.isParamValid(params[option]))
      {
        this.option = params[option];
      }
      if(this.staticDataService.isParamValid(params[operation]))
      {
        this.operation = params[operation];
      }
      if(this.staticDataService.isParamValid(params[category]))
      {
        this.category = params[category];
      }
      Object.keys(params).forEach(element => {
        if(this.staticDataService.isParamValid(params[element]))
        {
          this.commonService.putQueryParameters(element, params[element]);
        }
       });
    }
  }

  setSectionList() {
      this.sectionList = this.stateService.getSectionNames();
  }

  onlineHelp() {
      const sectionId = this.stateService.onlineHelpMap.get(this.sectionList[0]);
      this.fccHelpService.helpsectionId.next(sectionId);
  }

  onClickSubmit() {
    this.productMappingService.getApiModel(undefined, undefined, undefined, undefined, undefined,
      this.option, this.category).subscribe(apiMappingModel => {
        const requestObject = this.buildRequestObject(apiMappingModel);
        this.staticDataService.handleSubmit(requestObject, this.option, this.operation);
      });


  }
  buildRequestObject(apiMappingModel: any) {
    const apiRequestObj = {};
    this.stateService.getSectionNames().forEach(sectionName => {
      const sectionFormValue = this.stateService.getSectionData(sectionName);
      Object.keys(sectionFormValue.controls).forEach(formFieldName => {
        const apiFieldName = this.productMappingService.getRequestFieldNameFromMappingModel(formFieldName, apiMappingModel);
        if(apiFieldName) {
          apiRequestObj[apiFieldName] = this.previewService.getPersistenceValue(sectionFormValue.controls[formFieldName], false, true);
        }
      });
    });
    this.phraseService.payloadObject = apiRequestObj;
    return apiRequestObj;
    }

    ngOnDestroy(): void {
      if (this.formStatusSubScription) {
        this.formStatusSubScription.unsubscribe();
      }
      if (this.phraseClickSubscription) {
        this.phraseClickSubscription.unsubscribe();
      }
    }

}
