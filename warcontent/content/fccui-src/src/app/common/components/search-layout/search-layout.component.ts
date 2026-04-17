import { SearchLayoutService } from './../../services/search-layout.service';
import { Component, OnInit, HostListener, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { HideShowDeleteWidgetsService } from '../../services/hide-show-delete-widgets.service';
import { FccConstants } from '../../core/fcc-constants';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../services/common.service';
import { FCMPaymentsConstants } from '../../../corporate/cash/payments/single/model/fcm-payments-constant';
import { TableComponent } from '../../../base/components/table/table.component';

@Component({
  selector: 'fcc-common-search-layout',
  templateUrl: './search-layout.component.html',
  styleUrls: ['./search-layout.component.scss']
})
export class SearchLayoutComponent implements OnInit ,AfterViewInit, OnDestroy {
  dir: string = localStorage.getItem('langDir');
  selectedRowsdata: string[] = [];
  constructor(protected dynamicDialogRef: DynamicDialogRef,
              protected dynamicDialogConfig: DynamicDialogConfig,
              protected searchLayoutService: SearchLayoutService,
              protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
              protected translateService: TranslateService,
              protected commonService : CommonService) {}
inputParams: any = {};
enableLicenseOKButton = false;
@ViewChild(TableComponent) public table: TableComponent;
queryParmOptionValue:any;

  ngOnInit() {
    this.hideShowDeleteWidgetsService.customiseSubject.next(true);
    const productCode = 'ProductCode';
    const option = 'Option';
    const templateCreation = 'templateCreation';
    const screenType = 'screenType';
    this.inputParams[screenType] = 'dialog';
    this.inputParams[productCode] = this.dynamicDialogConfig.data.productCode;
    this.inputParams[option] = this.dynamicDialogConfig.data.option;
    this.inputParams[FccGlobalConstant.PASSBACK_ENABLED] = true;
    this.inputParams[FccGlobalConstant.SUB_PRODUCT_CODE] = this.dynamicDialogConfig.data.subProductCode;
    this.inputParams[FccGlobalConstant.BUTTONS] = this.dynamicDialogConfig.data.buttons;
    this.inputParams[FccGlobalConstant.SAVED_LIST] = this.dynamicDialogConfig.data.savedList;
    this.inputParams[FccGlobalConstant.HEADER_DISPLAY] = this.dynamicDialogConfig.data.headerDisplay;
    this.inputParams[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = this.dynamicDialogConfig.data.downloadIconEnabled;
    this.inputParams[FccGlobalConstant.LISTDEF] = this.dynamicDialogConfig.data.listDef;
    this.inputParams[FccGlobalConstant.CPTY_NAME] = this.dynamicDialogConfig.data.cptyName;
    this.inputParams[FccGlobalConstant.EXPIRY_DATE_FIELD] = this.dynamicDialogConfig.data.expiryDate;
    this.inputParams[FccGlobalConstant.FILTER_PARAMS_REQUIRED] = this.dynamicDialogConfig.data.filterParamsRequired;
    this.inputParams[FccGlobalConstant.FILTER_PARAMS] = this.dynamicDialogConfig.data.filterParams;
    this.inputParams[FccGlobalConstant.DEFAULT_LICENSE_FILTER] = this.dynamicDialogConfig.data.defaultLicenseFilter;
    this.inputParams[FccGlobalConstant.CURRENCY] = this.dynamicDialogConfig.data.currency;
    this.inputParams[FccGlobalConstant.BENEFICIARY_NAME] = this.dynamicDialogConfig.data.beneficiaryName;
    this.inputParams[FccGlobalConstant.FIN_TYPE] = this.dynamicDialogConfig.data.ls_type;
    this.inputParams.parmid = this.dynamicDialogConfig.data.parmid;
    this.inputParams.intermediateBankFlag = this.dynamicDialogConfig.data.intermediateBankFlag;
    this.inputParams[FccGlobalConstant.DEFAULT_CRITERIA] = this.dynamicDialogConfig.data.defaultFilterCriteria;
    this.inputParams[templateCreation] = this.dynamicDialogConfig.data.templateCreation;
    this.inputParams[FccGlobalConstant.CURRENT_DATE] = this.dynamicDialogConfig.data.currentDate;
    this.inputParams.allowColumnCustomization = this.dynamicDialogConfig?.data?.allowColumnCustomization ?
    this.dynamicDialogConfig.data.allowColumnCustomization : false;
    this.inputParams.allowPreferenceSave = this.dynamicDialogConfig?.data?.allowPreferenceSave ?
    this.dynamicDialogConfig.data.allowPreferenceSave : false;
    this.inputParams.filterChipsRequired = this.dynamicDialogConfig?.data?.filterChipsRequired ?
    this.dynamicDialogConfig.data.filterChipsRequired : false;
    if (this.inputParams[FccGlobalConstant.LISTDEF] === FccGlobalConstant.LIST_LICENSE_SCREEN 
      || this.inputParams.Option === FccGlobalConstant.CUSTOMER_DETAILS) {
      // 
        // for customer multi select in Alert, add the above line to the in condition 'AL'
      this.enableLicenseOKButton = true;
    }
    this.inputParams[FccGlobalConstant.CATEGORY] = this.dynamicDialogConfig.data.category;
    this.inputParams[FccConstants.BENE_BANK_CODE_OPTION] = this.dynamicDialogConfig.data.beneBankCodeOption;
    this.inputParams[FccGlobalConstant.CHILD_CONTEXT] = this.dynamicDialogConfig.data.childContext;
    this.inputParams[FccGlobalConstant.SELECTED_FT_LIST] = this.dynamicDialogConfig.data.selectedFtList;
    this.inputParams[FccGlobalConstant.SHOW_CONFIRMATION_OVERLAY] = this.dynamicDialogConfig.data.showConfirmationOverlay;
    this.inputParams[FccGlobalConstant.MOVE_EXISTING_BULK] = this.dynamicDialogConfig.data.moveExistingBulk;
    this.inputParams[FccGlobalConstant.IFSC_VALUE] = this.dynamicDialogConfig.data?.ifscValue ?
    this.dynamicDialogConfig.data.ifscValue : '%';
    this.searchLayoutService.initializeSearchLayoutDataSubject();
    this.addAccessibilityControl();
    this.queryParmOptionValue = this.commonService.queryParameters.get('option');
  }

  @HostListener('document:keydown.escape') onKeydownHandler() {
    this.onDialogClose();
  }

  onDialogClose() {
    sessionStorage.removeItem(FCMPaymentsConstants.PAGE_DATA);
    this.dynamicDialogRef.close();
    this.commonService.setOpenDialog(0);
  }

  addAccessibilityControl(): void {
    const titleBarCloseList = Array.from(document.getElementsByClassName('ui-dialog-titlebar-close'));
    titleBarCloseList.forEach(element => {
      element[FccGlobalConstant.ARIA_LABEL] = this.translateService.instant('close');
      element[FccGlobalConstant.TITLE] = this.translateService.instant('close');
    });
    const titleList = Array.from(document.getElementsByClassName('ui-dialog-title'));
    titleList.forEach(element => {
      element.setAttribute('tabindex', '0');
    });
  }

  getDataOnRowClick(event) {
    if (event.type === 'row' && !this.inputParams[FccGlobalConstant.MOVE_EXISTING_BULK]) {
    this.onDialogClose();
    this.sendPassBackData(event.data.passbackParameters);
    } else if (event.type === 'checkbox') {
       //|| event.type === 'click' to be removed after implementation of multiple select for customer for Alert 'AL'
      if(event.data.passbackParameters !== undefined){
        this.selectedRowsdata.push(event.data.passbackParameters);
      }else{
        this.selectedRowsdata = event.selectedRowsData;
      }
    } else if (event.type === 'radiobutton') {
      this.selectedRowsdata.push(event.data.passbackParameters);
    }
  }

  removeDataOnRowClick(event) {
    if ( event === FccGlobalConstant.MULTIPLE_LICENSE_CHECK) {
      this.selectedRowsdata = [];
    } else if (event.type === 'checkbox') {
      this.selectedRowsdata.forEach((item, index) => {
        if (this.queryParmOptionValue != FccGlobalConstant.ALERT && item[`REF_ID`] === event.data.ref_id) {
          this.selectedRowsdata.splice(index, 1);
        }else if(this.queryParmOptionValue == FccGlobalConstant.ALERT && item[`company_id`] === event.data.company_id){
          this.selectedRowsdata.splice(index, 1);
          const ItemIndex = this.searchLayoutService.tableEventData.findIndex(obj => 
            obj.company_id === item[`company_id`]);
          if (ItemIndex !== -1) {
            this.searchLayoutService.tableEventData.splice(ItemIndex, 1);
          }
          
        }
      });
    }
  }

  onHeaderCheckboxToggle(event) {
    this.selectedRowsdata = [];
    if (event.checked) {
      event.selectedRows.forEach(element => {
        if(element.passbackParameters){
          this.selectedRowsdata.push(element.passbackParameters);
        }
        else{
          this.selectedRowsdata.push(element);
        }
      });
    }
  }

  sendPassBackData(passBackData: any) {
    if(passBackData.TEMPLATE_ID && passBackData.TEMPLATE_ID.includes("\\")){
      passBackData.TEMPLATE_ID = passBackData.TEMPLATE_ID.replace("\\","");
    }
    this.searchLayoutService.searchLayoutDataSubject.next({ responseData: passBackData });
  }

  onClickOK() {
    this.onDialogClose();
    this.sendPassBackData(this.selectedRowsdata);
    this.searchLayoutService.tableEventData = this.selectedRowsdata;
  }

  ngOnDestroy(): void {
    this.hideShowDeleteWidgetsService.customiseSubject.next(false);
  }

  ngAfterViewInit() {
    if(this.queryParmOptionValue == FccGlobalConstant.ALERT){
      this.setPopUpTableSelection();
    }
  }

  setPopUpTableSelection() {

    setTimeout(()=>{
      const popUpTable = document.getElementsByTagName('table');
      let tableContext;
      for (let i = 0; i < popUpTable.length; i++) {
        if(popUpTable[i].hasAttribute('role')) {
            tableContext = popUpTable[i];
        }
      }

      if(tableContext === undefined) {
        return true;
      }
      const tableRowData = tableContext.getElementsByTagName('tr');

      for (let i = 1;i < tableRowData.length;i++) {
        const elementInnerContentAbvName = tableRowData[i]?.getElementsByTagName('td')[1]?.innerText;
        const elementInnerContentName = tableRowData[i]?.getElementsByTagName('td')[2]?.innerText;
        const currentTableRowData = tableRowData[i];
        if(elementInnerContentAbvName != undefined && elementInnerContentName != undefined){
            const tableEventData = this.searchLayoutService.tableEventData;
            if(tableEventData.length != 0) {
              for (let i = 0; i < tableEventData.length; i++) {
                const element = tableEventData[i];
                if(element?.abbv_name === elementInnerContentAbvName 
                  && element?.name === elementInnerContentName){
                    currentTableRowData.getElementsByTagName('td')[0]?.childNodes[0]?.childNodes[0]?.click();
                }   
              }
            }
        }
      }
    },FccGlobalConstant.LENGTH_2000);
  }

}
