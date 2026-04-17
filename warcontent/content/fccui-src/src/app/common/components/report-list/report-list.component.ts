import { LegalTextService } from '../../services/legal-text.service';
import { ReauthService } from '../../services/reauth.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { FCCFormGroup } from '../../../base/model/fcc-control.model';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { FormModelService } from '../../services/form-model.service';
import { TranslateService } from '@ngx-translate/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FormControlService } from '../../../corporate/trade/lc/initiation/services/form-control.service';
import { FCCBase } from '../../../base/model/fcc-base';
import { Component, OnInit } from '@angular/core';
import { HOST_COMPONENT } from '../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { ListDefService } from '../../services/listdef.service';
import { HideShowDeleteWidgetsService } from '../../services/hide-show-delete-widgets.service';

@Component({
  selector: 'app-report-list',
  templateUrl: './report-list.component.html',
  styleUrls: ['./report-list.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: ReportListComponent }]
})
export class ReportListComponent extends FCCBase implements OnInit {

  form: FCCFormGroup;
  module = ``;
  defaultSortOrder: number;
  defaultRow: any;
  cols: any[];
  rows: number;
  reportArrObj: any[];
  selectedRows: any[];
  numberOfRows: any;
  selectedArr: any[];
  langDir: string = localStorage.getItem('langDir');

  constructor(protected formControlService: FormControlService, protected translateService: TranslateService,
              protected dynamicDialogConfig: DynamicDialogConfig, protected dynamicDialogRef: DynamicDialogRef,
              protected formModelService: FormModelService, protected legalTextService: LegalTextService,
              protected commonService: CommonService, protected router: Router,
              protected listService: ListDefService,
              protected hideShow:HideShowDeleteWidgetsService,
              protected reauthService: ReauthService) {
    super();

  }

 ngOnInit(): void {
  this.commonService.loadDefaultConfiguration().subscribe(response => {
    if (response) {
      this.numberOfRows = response.rowsInReportWidgetDefault;
    }
  });
    this.initializeFormGroup();
    this.selectedRows = this.commonService.reportListData;
    this.addAccessibilityControl();
    setTimeout(() => {
      const domField = document.getElementById('reportDialogueClose');
      domField.blur();
    }, 100);
  }

  addAccessibilityControl(): void {
    const titleBarCloseList = Array.from(document.getElementsByClassName('ui-dialog-titlebar-close'));
    titleBarCloseList.forEach(element => {
      element[FccGlobalConstant.ARIA_LABEL] = this.translateService.instant('close');
      element[FccGlobalConstant.TITLE] = this.translateService.instant('close');
      element['id'] = 'reportDialogueClose';
    });
  }

  setDirections() {
    if (this.langDir === 'rtl') {
      return 'left';
    } else {
      return 'right';
    }
  }

  getSecBtnStyle() {
    if (this.langDir === 'rtl') {
      return 'margin-left: 1em';
    }
  }

  getMetaData() {
    this.listService.getMetaData(FccGlobalConstant.REPORT_LISTDEF, FccGlobalConstant.EMPTY_STRING, FccGlobalConstant.EMPTY_STRING)
      .subscribe(response => {
        // console.log('response : ',response);
        this.getColumns(response);
        this.setDefaultProperties(response);
        this.getRecords();
      });
  }
  getSortingOrder(orderType){
    return orderType ? (orderType === 'a' ? 'asc' : 'desc') : '';
  }
  getColumns(data: any) {
    this.defaultRow = this.defaultRow || FccGlobalConstant.LENGTH_10;
    if (data.Column) {
      const tempCols = [];
      data.Column.forEach(element => {
        if (!element.hidden) {
          tempCols.push({
          field: this.toCamelCase(element.name),
          index: element.index,
          header: element.localizationkey ? this.translateService.instant(element.localizationkey):"",
          align: element.align,
          hidden: element.hidden,
          width: element.width,
          columnFilterType: element.columnFilterType,
          isColumnSortDisabled: element.isColumnSortDisabled ? element.isColumnSortDisabled : false,
          showInThreeDotsOnly: element.showInThreeDotsOnly ? element.showInThreeDotsOnly : false,
          showAbbvAmt: element.showAbbvAmt,
          showAsDefault: element.showAsDefault,
          frozen: element.frozen,
          maskable: element.maskable,
          localizationkey: element.localizationkey,
          isCodeField: element.isCodeField,
          codeId: element.codeId,
          isClubbed: element.isClubbed,
          showDisplayValue: element.showDisplayValue,
          groupedValues: element.groupedValues,
          isClubbedField : element.isClubbedField,
          clubbedFieldsList : element.clubbedFieldsList,
          separator : element.separator,
          groupBy: element.groupBy,
          sortBy: element.sortBy,
          colorCode: element.colorCode,
          remarkApplicabilityList: element.remarkApplicabilityList,
          remarkValueColumn: element.remarkValueColumn,
          showFavIcon: element.showFavIcon,
          orderType : this.getSortingOrder(element.orderType)
        });
      }
    });
      // this.loading = true;
      this.cols = tempCols;
    }
  }

  formatResult(result: any) {
    const tempTableData = result.rowDetails;
    const data = [];
    if (tempTableData) {
      tempTableData.forEach(element => {
        const obj = {};
        element.index.forEach(ele => {
          const formattedName = (ele.name.indexOf('_') > -1) ? this.toCamelCase(ele.name) : ele.name;
          const value = ele.value;
          obj[formattedName] = value;
          if(formattedName === 'reportId') {
            if(this.commonService.reportListData && this.commonService.reportListData.length > 0){
              if(this.commonService.reportListData.indexOf(value) > -1){
                obj['selected'] = true;
              } else {
                obj['selected'] = false;
              }
            }
          }
        });
        data.push(obj);
      });
   }
  //  console.log('data',data);
    return data;
  }
  toCamelCase(str: string) {
    return str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  }
  onCancel(){
    this.onDialogClose();
  }
  selectedMax(reportId){
    if(this.reportArrObj && this.reportArrObj.length > 0){
      this.selectedArr = this.reportArrObj.filter(data=>data.selected);
      if(this.selectedArr && this.selectedArr.length > 0 && this.numberOfRows
        && this.selectedArr.length > (this.numberOfRows-1) && !this.selectedRows.includes(reportId)){
        return true;
      }
    }
  }
  onSave(){
    // console.log('save data',this.reportArrObj);
    const selectedReports = [];
    this.reportArrObj.forEach(rec=>{
      if(rec.selected === true){
        selectedReports.push(rec.reportId);
      }
    });
    this.onClickCancel();
    this.commonService.saveReportpreference(selectedReports).subscribe(data=>{
      if(data){
        this.commonService.reportListData = [];
        this.commonService.closeReportDialog$.next(true);
      }
    });
  }
  onRowSelect(rowData) {
    this.selectedRows = [];
    this.reportArrObj.forEach(rec=>{
      if(rec.reportId === rowData.reportId){
        rec.selected = !rec.selected;
      }
      if(rec.selected){
        this.selectedRows.push(rec.reportId);
      }
    });
  }

  getRecords() {
    const filterparams = {};
    const paginatorParams = { first: 0, rows: this.defaultRow, sortOrder: this.defaultSortOrder };
    this.listService.getTableData(FccGlobalConstant.REPORT_LISTDEF,
      JSON.stringify(filterparams) , JSON.stringify(paginatorParams)).subscribe(result => {
        this.reportArrObj = this.formatResult(result);//result.rowDetails;
      });
  }

  setDefaultProperties(metaData) {
    this.defaultSortOrder = metaData?.ListDefDefaultProperties[0]?.default_order_type === 'd' ? -1 : 1;
    this.defaultRow = metaData?.ListDefDefaultProperties[0]?.page;
    this.rows = metaData?.ListDefDefaultProperties[0]?.page;
  }


  initializeFormGroup() {
    this.getMetaData();
  }

  onDialogClose() {
    this.dynamicDialogRef.close();
  }

  onClickCancel() {
    this.onDialogClose();
  }

  disableSave() {
    if(this.selectedArr?.length < 1) {
      return true;
    }
  }
  // onScrollTerms() {
  //   this.patchFieldParameters(this.form.get('cb'), { disabled: false });
  // }

}
