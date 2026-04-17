import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FCCBase } from './../../../../../base/model/fcc-base';
import {
  FCCMVFormControl,
  FCCFormGroup,
} from './../../../../../base/model/fcc-control.model';

import {
  IDataEmittterModel,
  IUpdateFccBase,
} from '../../form-control-resolver/form-control-resolver.model';
import { PaginatorParams } from './../../../../../base/model/paginator-params';
import { CommonService } from '../../../../../../app/common/services/common.service';
import { Subscription } from 'rxjs';
import { FccGlobalConstant } from '../../../../../../app/common/core/fcc-global-constants';

@Component({
  selector: 'app-form-listdef-table',
  templateUrl: './form-listdef-table.component.html',
  styleUrls: ['./form-listdef-table.component.scss']
})
export class FormListdefTableComponent extends FCCBase
implements OnInit, IUpdateFccBase, OnDestroy{

  @Input() 
  set setControl(control: FCCMVFormControl) { 
    this.control = control;
   
  }
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();
  paginatorParams = PaginatorParams.paginatorParams;
  showTable = false;
  control;
  inputParams;
  refreshTable$: Subscription;
  selectedRowsdata = [];
  rowCount: number = 0;
  appliedFilters: number = 0;
  appliedFilters$: Subscription;
  filterClicked: boolean = false;
  advanceFilterClick$: Subscription;
  totalRecordInBulk = 0;

  constructor(public commonService: CommonService) {
    super();
  }

  ngOnInit(): void {
    this.setInputParams(this.control);
    this.refreshTable$ = this.commonService.refrehFTBulkTable.subscribe((val) => {
      if(val) {
        this.refreshTableData();
        this.commonService.refrehFTBulkTable.next(false);
      }
    });

    this.commonService.formListdefSelectedRows.subscribe((data) => {
      this.selectedRowsdata = data;
    });

    this.advanceFilterClick$ = this.commonService.advancefilterClicked.subscribe((data) => {
      this.filterClicked = data;
    });

    this.commonService.totalRecordInBulk.subscribe((count) => {
      this.totalRecordInBulk = count;
      this.setInputParams(this.control);
    });
    
    this.appliedFilters$ = this.commonService.advanceFilterArr.subscribe((val) => {
      this.appliedFilters = val && val.length ? val.length : 0;
      if(this.filterClicked){
        this.showTable = true;
      } else {
        this.showTable = false;
      }
    });
  }
  setInputParams(control) {
    this.inputParams = control?.params?.listdefParams;
    setTimeout(() => {
      if (this.inputParams && this.totalRecordInBulk > 0) {
        this.showTable = true;
        control.setErrors(null);
      } else {
        if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === FccGlobalConstant.TEMPLATE){
          control.setErrors(null);
        } else {
          control.setErrors({ noRecoredAdded: true });
        }
        this.showTable = false;

      }
    });
  }
  refreshTableData() {
    this.showTable = false;
    this.setInputParams(this.control);
  }

  getRowSelectEvent(event) {
    if(event && event.data) {
      this.selectedRowsdata.push(event.data);
      this.commonService.formListdefSelectedRows.next(this.selectedRowsdata);
    }
    
  }

  getRowUnSelectEvent(event) {
    if(event && event.data) {
      this.selectedRowsdata.forEach((item, index) => {
        if (JSON.stringify(item) === JSON.stringify(event.data)) {
          this.selectedRowsdata.splice(index, 1);
        }
      });
      this.commonService.formListdefSelectedRows.next(this.selectedRowsdata);
    }
  }

  
  getTotalCount(item) {
    this.rowCount = item;
    this.commonService.rowCount.next(item);
    if(this.rowCount == 0 && this.appliedFilters == 0){
      this.showTable = false;
    } else {
      this.showTable = true;
    }
  }

  ngOnDestroy(): void {
    this.refreshTable$.unsubscribe();
    if(this.appliedFilters$) {
      this.appliedFilters$.unsubscribe();
    }
    if(this.advanceFilterClick$) {
      this.advanceFilterClick$.unsubscribe();
    }
  }
}
