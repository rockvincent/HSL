import {
  AfterViewInit,
  Component,
  EventEmitter,
  Output,
  Input,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { FCCBase } from './../../../../../base/model/fcc-base';
import {
  FCCMVFormControl,
  FCCFormGroup,
} from './../../../../../base/model/fcc-control.model';

import {
  IDataEmittterModel,
  IUpdateFccBase,
} from '../../form-control-resolver/form-control-resolver.model';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../../../../common/services/common.service';
import { MatTableDataSource } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { FccConstants } from '../../../../../common/core/fcc-constants';
import { DOWN_ARROW, UP_ARROW } from '@angular/cdk/keycodes';

@Component({
  selector: 'app-custom-column',
  templateUrl: './custom-column.component.html',
  styleUrls: ['./custom-column.component.scss']
})
export class CustomColumnComponent
extends FCCBase
implements OnInit, AfterViewInit, IUpdateFccBase
{
  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  compData = new Map<string, any>();
  enableHyperLink: boolean;
  hyperLinkControl: any;
  classValue: any;
  dynamicTableleft = new Map<string, { dataSource: MatTableDataSource<any>; columns: string[], 
    selection: SelectionModel<any> }>();
  dynamicTableRight = new Map<string, { dataSource: MatTableDataSource<any>; columns: string[], 
    selection: SelectionModel<any> }>();
  langDir = localStorage.getItem('langDir'); 
  activeItem: number;
  filterPredicate = function(data: any, filter: string): boolean {
    return data.displayKey.toLowerCase().includes(filter);
  };
  @ViewChild('searchStringLeft', { static: true }) public searchStringLeft: ElementRef;  
  @ViewChild('searchStringRight', { static: true }) public searchStringRight: ElementRef;  


  constructor(protected commonService: CommonService, protected translateService: TranslateService) {
    super();
  }

  ngOnInit(): void {
    /** Setup initialtion data for single/muliple section on both left and right side */
    this.compData = this.control[FccConstants.PARAMS][FccConstants.DATA];
    if(this.compData.get("leftSectionBulkHeader") && this.compData.get("leftSectionBulkHeader").length) {
      this.dynamicTableleft.set('leftSectionBulkHeader', {
        dataSource: new MatTableDataSource(this.compData.get("leftSectionBulkHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }else if(this.compData.get("leftSectionBulkHeader") && this.compData.get("leftSectionBulkHeader").length == 0){
      this.dynamicTableleft.set('leftSectionBulkHeader', {
        dataSource: new MatTableDataSource(this.compData.get("leftSectionBulkHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }

    if(this.compData.get("leftSectionTransactionHeader") && this.compData.get("leftSectionTransactionHeader").length) {
      this.dynamicTableleft.set('leftSectionTransactionHeader', {
        dataSource: new MatTableDataSource(this.compData.get("leftSectionTransactionHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }else if(this.compData.get("leftSectionTransactionHeader") && this.compData.get("leftSectionTransactionHeader").length == 0){
      this.dynamicTableleft.set('leftSectionTransactionHeader', {
        dataSource: new MatTableDataSource(this.compData.get("leftSectionTransactionHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }

    if(this.compData.get("rightSectionBulkHeader") && this.compData.get("rightSectionBulkHeader").length) {
      this.dynamicTableRight.set('rightSectionBulkHeader', {
        dataSource: new MatTableDataSource(this.compData.get("rightSectionBulkHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }else if(this.compData.get("rightSectionBulkHeader") && this.compData.get("rightSectionBulkHeader").length == 0){
      this.dynamicTableleft.set('rightSectionBulkHeader', {
        dataSource: new MatTableDataSource(this.compData.get("rightSectionBulkHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }

    if(this.compData.get("rightSectionTransactionHeader") && this.compData.get("rightSectionTransactionHeader").length) {
      this.dynamicTableRight.set('rightSectionTransactionHeader', {
        dataSource: new MatTableDataSource(this.compData.get("rightSectionTransactionHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, []) 
      });
    }else if(this.compData.get("rightSectionTransactionHeader") && this.compData.get("rightSectionTransactionHeader").length == 0){
      this.dynamicTableleft.set('rightSectionTransactionHeader', {
        dataSource: new MatTableDataSource(this.compData.get("rightSectionTransactionHeader")),
        columns: ['displayKey', 'select'],
        selection: new SelectionModel<any>(true, [])
      });
    }
  }

  ngAfterViewInit(): void {
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }

  /** Code for filtering data from list of records. */
  applyColumnFilter(filterValue: string) {
    filterValue = filterValue.trim().toLowerCase();
    this.dynamicTableleft.forEach((table) => {
      table.dataSource.filterPredicate = this.filterPredicate;
      table.dataSource.filter = filterValue;
      table.selection.clear();
    });
  }

  applySelectedColumnFilter(filterValue: string) {
    filterValue = filterValue.trim().toLowerCase();
    this.dynamicTableRight.forEach((table) => {
      table.dataSource.filterPredicate = this.filterPredicate;
      table.dataSource.filter = filterValue;
      table.selection.clear();
    });
  }

  /** Whether the number of selected elements matches the total number of rows on left side. */
  isAllSelectedLeft(tableName) {
    const leftTableSrc = this.dynamicTableleft.get(tableName);
    let numSelected = leftTableSrc.selection.selected.length;
    let numRows = leftTableSrc.dataSource.data.length;

    if(this.searchStringLeft && this.searchStringLeft.nativeElement.value) {
      numSelected = leftTableSrc.selection.selected.length;
      numRows = leftTableSrc.dataSource.filteredData.length;
    }
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRowsLeft(tableName) {
    if (this.isAllSelectedLeft(tableName)) {
      this.dynamicTableleft.get(tableName).selection.clear();
      return;
    }

    /**  Contition for selecting filtered data in search op is used */
    if(this.searchStringLeft && this.searchStringLeft.nativeElement.value) {
      this.dynamicTableleft.get(tableName).selection.select(...this.dynamicTableleft.get(tableName).dataSource.filteredData);
    } else {
      this.dynamicTableleft.get(tableName).selection.select(...this.dynamicTableleft.get(tableName).dataSource.data);
    }
  }

  /** The label for the checkbox on the passed row */
  checkboxLabelLeft(tableName, row?: any) {
    const leftTableSrc = this.dynamicTableleft.get(tableName);
    if (!row) {
      return `${this.isAllSelectedLeft(tableName) ? 'deselect' : 'select'} all`;
    }
    return `${leftTableSrc.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  removeNonMandatoryItems(items) {
    return items.filter(item => item.mandatory == 'N');
  }

  /** Whether the number of selected elements matches the total number of rows on right side. */
  isAllSelectedRight(tableName) {
    const righttTableSrc = this.dynamicTableRight.get(tableName);
    let numSelected = this.removeNonMandatoryItems(righttTableSrc.selection.selected).length;
    if(numSelected === 0) {
      this.dynamicTableRight.get(tableName).selection.clear();
      return;
    }

    let numRows = this.removeNonMandatoryItems(righttTableSrc.dataSource.data).length;
    if(this.searchStringRight && this.searchStringRight.nativeElement.value) {
      numSelected = righttTableSrc.selection.selected.length;
      numRows = righttTableSrc.dataSource.filteredData.length;
    }
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRowsRight(tableName) {
    if (this.isAllSelectedRight(tableName)) {
      this.dynamicTableRight.get(tableName).selection.clear();
      return;
    }

    /**  Contition for selecting filtered data in search op is used */
    if(this.searchStringRight && this.searchStringRight.nativeElement.value) {
      this.dynamicTableRight.get(tableName).selection.select(...this.dynamicTableRight.get(tableName).dataSource.filteredData);
    } else {
      this.dynamicTableRight.get(tableName).selection.select(...this.dynamicTableRight.get(tableName).dataSource.data);
    }
  }

  /** The label for the checkbox on the passed row */
  checkboxLabelRight(tableName, row?: any) {
    const righttTableSrc = this.dynamicTableRight.get(tableName);
    if (!row) {
      return `${this.isAllSelectedRight(tableName) ? 'deselect' : 'select'} all`;
    }
    return `${righttTableSrc.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  /** Condition to check whether checkbox should be present on header */
  checkForRequiredField(tableName) {
    const righttTableSrc = this.dynamicTableRight.get(tableName);
    let nonMandatoryFielld;
    // righttTableSrc.dataSource.data.find(element => element.mandatory == 'N');
    if(this.searchStringRight && this.searchStringRight.nativeElement.value) {
      nonMandatoryFielld = righttTableSrc.dataSource.filteredData.find(element => element.mandatory == 'N');
    } else {
      nonMandatoryFielld = righttTableSrc.dataSource.data.find(element => element.mandatory == 'N');
    }
    return nonMandatoryFielld ? true : false;
  }

  removeDuplicates(firstArray, secondArray) {
    // Create a Set of unique keys from the second array
    const secondKeys = new Set(secondArray.map(obj => obj.order));
  
    // Filter the first array to exclude objects with keys present in the second array
    const filteredFirstArray = firstArray.filter(obj => !secondKeys.has(obj.order));
  
    return filteredFirstArray;
  }

  onClickAddRecords(event) {
    this.dynamicTableleft.forEach((item, key) => {
      if(key == 'leftSectionBulkHeader' && item.selection.selected) {
        if(this.isAllSelectedLeft(key) && this.searchStringLeft && this.searchStringLeft.nativeElement.value){
          this.dynamicTableRight.get('rightSectionBulkHeader').dataSource.data =
         [...this.dynamicTableRight.get('rightSectionBulkHeader').dataSource.data, 
          ...this.dynamicTableleft.get(key).dataSource.filteredData];
          this.dynamicTableleft.get(key).dataSource.data = 
          this.removeDuplicates(this.dynamicTableleft.get(key).dataSource.data, this.dynamicTableleft.get(key).dataSource.filteredData);
        } else {
          this.dynamicTableRight.get('rightSectionBulkHeader').dataSource.data =
          [...this.dynamicTableRight.get('rightSectionBulkHeader').dataSource.data, ...item.selection.selected];
          this.dynamicTableleft.get(key).dataSource.data = 
          this.removeDuplicates(this.dynamicTableleft.get(key).dataSource.data, item.selection.selected);
        }
        this.dynamicTableleft.get(key).selection.clear();
      } else if(key == 'leftSectionTransactionHeader' && item.selection.selected) {
          if(this.isAllSelectedLeft(key) && this.searchStringLeft && this.searchStringLeft.nativeElement.value){
            this.dynamicTableRight.get('rightSectionTransactionHeader').dataSource.data =
          [...this.dynamicTableRight.get('rightSectionTransactionHeader').dataSource.data, 
            ...this.dynamicTableleft.get(key).dataSource.filteredData];
            this.dynamicTableleft.get(key).dataSource.data = 
            this.removeDuplicates(this.dynamicTableleft.get(key).dataSource.data, this.dynamicTableleft.get(key).dataSource.filteredData);
          } else {
            this.dynamicTableRight.get('rightSectionTransactionHeader').dataSource.data =
            [...this.dynamicTableRight.get('rightSectionTransactionHeader').dataSource.data, ...item.selection.selected];
            this.dynamicTableleft.get(key).dataSource.data = 
            this.removeDuplicates(this.dynamicTableleft.get(key).dataSource.data, item.selection.selected);
          }
          this.dynamicTableleft.get(key).selection.clear();
      }
    });
    const rightContainer = document.getElementsByClassName('right-container');
    if(rightContainer && rightContainer.length) {
      setTimeout(() => {
        rightContainer[0].scroll(0, rightContainer[0].scrollHeight);
      });
    }
    this.updateControlData();
    this.onColumnCustomEventRaised(event,'AddRecords',this.control);
  }

  onClickRemoveRecords() {
    this.dynamicTableRight.forEach((item, key) => { 
      if(key == 'rightSectionBulkHeader' && item.selection.selected) {
        this.dynamicTableleft.get('leftSectionBulkHeader').dataSource.data =
         [...this.dynamicTableleft.get('leftSectionBulkHeader').dataSource.data, 
         ...this.removeNonMandatoryItems(item.selection.selected)];
         this.dynamicTableRight.get(key).dataSource.data = 
          this.removeDuplicates(this.dynamicTableRight.get(key).dataSource.data, 
          this.removeNonMandatoryItems(item.selection.selected));
          this.dynamicTableRight.get(key).selection.clear();
      } else if(key == 'rightSectionTransactionHeader' && item.selection.selected) {
          this.dynamicTableleft.get('leftSectionTransactionHeader').dataSource.data =
         [...this.dynamicTableleft.get('leftSectionTransactionHeader').dataSource.data, 
         ...this.removeNonMandatoryItems(item.selection.selected)];
         this.dynamicTableRight.get(key).dataSource.data = 
          this.removeDuplicates(this.dynamicTableRight.get(key).dataSource.data, 
          this.removeNonMandatoryItems(item.selection.selected));
          this.dynamicTableRight.get(key).selection.clear();
      }
    });
    this.updateControlData();
    this.onColumnCustomEventRaised(event,'AddRecords',this.control);
  }

  /** Condition to check whether checkbox should be present at row level for mandatory/nonmandatory fields */
  isHeaderCheckboxVisible(tableName) {
    const leftTableSrc = this.dynamicTableleft.get(tableName);
    let nonMandatoryFielld;
    if(this.searchStringLeft && this.searchStringLeft.nativeElement.value) {
      nonMandatoryFielld = leftTableSrc.dataSource.filteredData && leftTableSrc.dataSource.filteredData.length;
    } else {
      nonMandatoryFielld = leftTableSrc.dataSource.data && leftTableSrc.dataSource.data.length;
    }
    return nonMandatoryFielld ? true : false;

  }

  updateControlData() {
    if (this.control.params.data.get('leftSectionBulkHeader')) {
      this.control.params.data.set("leftSectionBulkHeader", 
      this.dynamicTableleft.get("leftSectionBulkHeader").dataSource.data);
    }
    if (this.control.params.data.get('leftSectionTransactionHeader')) {
      this.control.params.data.set("leftSectionTransactionHeader", 
      this.dynamicTableleft.get("leftSectionTransactionHeader").dataSource.data);
    }
    if (this.control.params.data.get('rightSectionBulkHeader')) {
      this.control.params.data.set("rightSectionBulkHeader", 
      this.dynamicTableRight.get("rightSectionBulkHeader").dataSource.data);
    }
    if (this.control.params.data.get('rightSectionTransactionHeader')) {
      this.control.params.data.set("rightSectionTransactionHeader", 
      this.dynamicTableRight.get("rightSectionTransactionHeader").dataSource.data);
    }
  }

  /** Drag and drop ops logic */
  onColumnDrop(event: CdkDragDrop<string[]>, tableName) {
    moveItemInArray(this.dynamicTableRight.get(tableName).dataSource.data, event.previousIndex, event.currentIndex);
    this.dynamicTableRight.get(tableName).dataSource.data = JSON.parse(JSON.stringify(
      this.dynamicTableRight.get(tableName).dataSource.data
    ));
    this.updateControlData();
  }

  /** Condition to enable and disable add button */  
  disableAddBtn() {
    let isDisbaled = true;
    this.dynamicTableleft.forEach((table) => {
      if(table.selection.hasValue()) {
        isDisbaled = false;
      }
    });
    return isDisbaled;
  }

   /** disable right checkbox on selection of item from left side */
  isRightTableItemSelected() {
    const tableNames = this.dynamicTableRight.keys() as any;
    let isSelected = true;
    tableNames.forEach((item) => {
      if(this.dynamicTableRight.get(item).selection && this.dynamicTableRight.get(item).selection.selected && 
      this.dynamicTableRight.get(item).selection.selected.length) {
        isSelected = false;
      }
    });
    return isSelected;
    }
  
  
  
     /** disable left checkbox on selection of item from right side */
  
  isLeftTableItemSelected() {
    const tableNames = this.dynamicTableleft.keys() as any;
    let isSelected = true;
    tableNames.forEach((item) => {
      if(this.dynamicTableleft.get(item).selection && this.dynamicTableleft.get(item).selection.selected && 
      this.dynamicTableleft.get(item).selection.selected.length) {
        isSelected = false;
      }
    });
    return isSelected;
    }

  /** Condition to enable and disable remove button */  
  disableRemoveBtn() {
    let isDisbaled = true;
    this.dynamicTableRight.forEach((table) => {
      if(table.selection.hasValue()) {
        isDisbaled = false;
      }
    });
    return isDisbaled;
  }

  handleKeyDown(event, table, currentIndex) {
    if(event.keyCode === DOWN_ARROW || event.keyCode === UP_ARROW) {
      let newIndex = currentIndex;
      if (event && event.keyCode === DOWN_ARROW) {
        newIndex += 1;
      }
      if (event && event.keyCode === UP_ARROW) {
        newIndex -= 1;
      }
      this.activeItem = newIndex;
      moveItemInArray(table.dataSource.data, currentIndex, newIndex);
      table.dataSource.data = JSON.parse(JSON.stringify(table.dataSource.data));
      this.setFocus(table.dataSource.data);
    }
  }

  setFocus(data) {
    if (data && data[this.activeItem]){
      setTimeout(() => {
        document.getElementById(data[this.activeItem].displayKey).focus();
      });
    }
  }
}
