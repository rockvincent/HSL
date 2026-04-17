import { EventEmitterService } from './../../services/event-emitter-service';
import { FccGlobalConstant } from './../../core/fcc-global-constants';
import { DynamicButtonComponent } from './../dynamic-button/dynamic-button.component';
import { Component, OnInit, Injectable, AfterViewInit, ViewChildren, QueryList } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { EnquiryService } from '../../../corporate/trade/lc/initiation/services/enquiry.service';
import { CommonService } from '../../services/common.service';
import { PreviewService } from '../../../corporate/trade/lc/initiation/services/preview.service';
import { DynamicContentComponent } from '../../../base/components/dynamic-content.component';


@Component({
  selector: 'app-review-tab',
  templateUrl: './review-tab.component.html',
  styleUrls: ['./review-tab.component.scss']
})

@Injectable({
  providedIn: 'root'
})

export class ReviewTabComponent implements OnInit, AfterViewInit {

  widgetDetails: any;
  widgets;
  productCode;
  tnxTypeCode;
  tnxStatCode;
  modelStatCode;
  fetchItems: MenuItem[] = [];
  items: any[] = [];
  activeItem: MenuItem;
  componentDetails: any;
  dir: string = localStorage.getItem('langDir');
  tnxID;
  params: any = {};
  itemIdTnx = FccGlobalConstant.ITEM_ID_TNX;
  selectedIndex = 0;
  nestedTabSelectedIndex = 0;
  isActionsAvailable:boolean = false;
  loadedNestedTabIndex = new Set<number>();
  @ViewChildren('nestedContainer') nestedContainer: QueryList<DynamicContentComponent>;
  @ViewChildren('container') parentContainer: QueryList<DynamicContentComponent>;
  subProductCode: any;



  constructor(protected translateService: TranslateService,
              protected enquiryService: EnquiryService,
              protected dynamicButtonComponent: DynamicButtonComponent,
              protected commonService: CommonService,
              protected previewService:PreviewService,
              protected eventEmitterService : EventEmitterService ) { }
  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngAfterViewInit(): void {
    //enabling dynamic button div if action is approve or return 
    const action = this.commonService.getQueryParametersFromKey('action'); 
    if ( action === FccGlobalConstant.APPROVE || action === FccGlobalConstant.RETURN ) {
      this.isActionsAvailable = true;
    }
  }

  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngOnInit() {
    this.widgets = this.widgetDetails ? JSON.parse(this.widgetDetails) : '';
    this.tnxID = this.widgets.recordDetails.transactionId;
    if (this.tnxID === '') {
      this.tnxTypeCode = 'MASTER';
      this.tnxStatCode = 'ACKNOWLEDGED';
    } else {
      this.tnxTypeCode = this.widgets.transactionCode.body.tnx_type_code;
      const tnxStatRepl = this.widgets.transactionCode.body.tnx_stat_code;
      this.tnxStatCode = tnxStatRepl.replace(/-/g, '_');
    }
    this.productCode = this.widgets.recordDetails.productCode;
    this.subProductCode = this.widgets?.recordDetails?.subProductCode ||
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE) || FccGlobalConstant.EMPTY_STRING;
    const modelObj = this.widgets.widgetData.tnxStatus;
    this.componentDetails = this.widgets.widgetData;
    const displayTabs = 'displayTabs';
    const fields = this.componentDetails[displayTabs];
    this.fetchItems = this.enquiryService.getDisplayTabs(fields, String(this.tnxTypeCode), String(this.tnxStatCode), modelObj);
    this.items = this.fetchItems;
    this.activeItem = this.items[0];
    this.loadedNestedTabIndex.add(0);
    this.itemIdTnx = this.activeItem.id ? this.activeItem.id : FccGlobalConstant.ITEM_ID_TNX;
    this.params[FccGlobalConstant.PRODUCT_CODE] = this.productCode;
    this.params[FccGlobalConstant.FIELD_DATA] = fields;
    this.params[FccGlobalConstant.TRANSACTION_ID] = this.tnxID;
    }

    onTabChange(event) {
      this.selectedIndex = event.index;
      this.commonService.eventTabIndex = this.selectedIndex;
      this.setFooterPositionId();
      const currentTabId = this.items[event.index]?.id;
      this.eventEmitterService.onInvokeOnTabChange(currentTabId);
      // MPS-88813 - While switching tab, state data was not set properly and the previous section's data was getting retained
      // hence added below if condition to reset the state data for cash products
      // The fix provided is temporary, This code needs to be refactored and handled for all the products.
      if(this.productCode !== FccGlobalConstant.PRODUCT_TD && !this.commonService.checkCashProduct(this.productCode, this.subProductCode)){
      /*While switching tab, state data was not set properly,so when we switch tabs keeps downloading pdf
      it is not downloading proper data after some time -MPS-88369*/
      this.parentContainer.forEach((container, index) => {
        if(this.selectedIndex === index){
          container.ngOnInit();
        }
      });
      }
  }

  setFooterPositionId(){
    const tnxTypeCode = this.commonService.getQueryParametersFromKey('tnxTypeCode');
    const action = this.commonService.getQueryParametersFromKey('action');
    const mode = this.commonService.getQueryParametersFromKey('mode');
    if ( action === FccGlobalConstant.APPROVE || action === FccGlobalConstant.RETURN ) {
      this.isActionsAvailable = true;
    }
    if(tnxTypeCode === FccGlobalConstant.LENGTH_13.toString() && this.commonService.isnonEMptyString(action) &&
    action.toLowerCase() === 'approve' 
    && mode.toLowerCase() == 'view'){
    if(this.items.length !== 0 && this.items[this.selectedIndex]?.id === FccGlobalConstant.ITEM_ID_TNX){
      const footerSection = document.querySelector('#footerMain');
      if(footerSection){
        footerSection.setAttribute('id','sectionFixedFooter');
      }
    }else{
      const footerSection = document.querySelector('#sectionFixedFooter');
      if(footerSection){
        footerSection.setAttribute('id','footerMain');
      }
    }
    const hostFormKeys = Object.keys(this.previewService.accordionhostComponentData?.form?.controls);
    if(hostFormKeys.length != 0){
      for (let index = 0; index < hostFormKeys.length; index++) {
        const element = hostFormKeys[index];
        this.previewService.selectedTab = this.items[this.selectedIndex]?.id;
        this.previewService.setCollapsibleMasterAccordion(this.previewService.accordionhostComponentData.form.controls[element],
          '','',this.items[this.selectedIndex]?.id);
      }
    }
   }
  }

  compareStringsExcludingHistory(str1: string, str2: string): boolean {
    const cleanStr1 = str1.replace(/history/gi, '').trim();
    const cleanStr2 = str2.replace(/history/gi, '').trim();
    return cleanStr1 === cleanStr2;
  }

  onNestedTabChange(event, nestedItems) {
    this.nestedTabSelectedIndex = event.index;
    this.loadedNestedTabIndex.add(event.index);
    const selectedItem = nestedItems[event.index];
    /*While switching tab, state data was not set properly, tabs are retaining the info so it is working in view
    Creating issue while downloading PDF - MPS-88369*/
    this.nestedContainer.forEach((container) => {
      if(selectedItem.id && container.state && container.state.tabName 
        && this.compareStringsExcludingHistory(selectedItem.id, container.state.tabName)){
        container.ngOnInit();
      }
    });
  }

  shouldLoadNestedTabContent(index:number){
    return this.nestedTabSelectedIndex === index || this.loadedNestedTabIndex.has(index);
  }
}

