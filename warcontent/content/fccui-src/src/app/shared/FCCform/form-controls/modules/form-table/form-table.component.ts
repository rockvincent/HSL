import {
  AfterViewInit,
  Component,
  EventEmitter,
  Output,
  Input,
  OnInit,
  ViewChild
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
import { MatTable, MatTableDataSource } from '@angular/material/table';
import moment from 'moment';
import { FccGlobalConstantService } from './../../../../../common/core/fcc-global-constant.service';

@Component({
  selector: 'fcc-form-table',
  templateUrl: './form-table.component.html',
  styleUrls: ['./form-table.component.scss'],
})
export class FormTableComponent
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
  contextPath: any;
  dataSource = new MatTableDataSource<any>([]);
  columnsList = [];
  actionsList = [];
  widthObject = {};
  @ViewChild(MatTable) table: MatTable<any>;
  errorHeader = 'Error';

  constructor(protected fccGlobalConstantService: FccGlobalConstantService) {
    super();
  }

  ngOnInit(): void {
    this.contextPath = this.fccGlobalConstantService.contextPath;
    const params = this.control['params'];
    this.columnsList = params['columns'];
    this.actionsList = params['actions'];
    this.widthObject = params['columnWidth'];
    if (params['hasActions']) {
      this.widthObject['actions'] = '9%';          
      }
    this.dataSource.data = params['data'];  
    this.dataSource = new MatTableDataSource(this.dataSource.data);
    this.onDataSourceChnage();
  }
  onDataSourceChnage(){
    this.control.valueChanges.subscribe(() => {
      const data = this.control['params']['data'];
      this.dataSource.data = data;
      if(this.table) {
        this.table.updateStickyColumnStyles();
      }
    });
  }
  ngAfterViewInit(): void {
    this.controlDataEmitter.emit({
      control: this.control,
      data: this.compData,
    });
  }

  getColumnList(){
    const params = this.control['params'];
    let colsList = this.columnsList;
    if (params['hasActions'] && !this.columnsList.includes('actions')) {
      colsList = colsList.concat('actions');
    }
    return colsList;
  }
  
  getActionsList(){
    return this.actionsList;
  }

  getImageSrc(action) {
    return `${this.context}/content/FCCUI/assets/icons/${action.substr(0, 1).toLowerCase()}${action.substr(1)}.svg`;
  }

  showView(element) {
    const allowedDocViewerTypes = this.control['params']['allowedDocViewerType'];
    const fileMimeType = element['fileMimeType'] ? element['fileMimeType'] : element['mimeType'];
    if (allowedDocViewerTypes.indexOf(fileMimeType) >= 0) {
      return true;
      } else {
        return false;
      }
  }

    /**
   * This method will create the method name dynamically to be called.
   * It starts with "on" and is a combination of action and key.
   * for example on+View+FileUploadTable resulting in onViewFileUploadTable.
   * @param action 
   * @param key 
   * @param i 
   */
    onClickFormTableAction(action, key, i?, element?) {
      const fnName = `on${action.substr(0, 1).toUpperCase()}${action.substr(1)}${key.substr(0, 1).toUpperCase()}${key.substr(1)}`;
      const fn = this.hostComponentData[fnName];
      if (fn && (typeof fn === 'function')) {
        this.hostComponentData[fnName](i, element);
      }
    }

    customSort(event) {
      const dateFmt = this.utilityService.getDateFormat();
      event.data.sort((data1, data2) => {
          const value1 = data1[event.field];
          const value2 = data2[event.field];
          let result = null;
          if (!value1 && value2){
              result = -1;
          }
          else if (value1 && !value2){
              result = 1;
          }
          else if (!value1 && !value2){
              result = 0;
          }
          else if (this.checkIfDate(event.field)) {
            const date1 = moment(value1, dateFmt);
            const date2 = moment(value2, dateFmt);
  
            result = -1;
            if (moment(date2).isBefore(date1)) { result = 1; }
          }
          else if (typeof value1 === 'string' && typeof value2 === 'string'){
              result = value1.localeCompare(value2);
          }
          else{
              result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;
          }
          return (event.order * result);
      });
    }
    checkIfDate(field:string){
      const dateFields = ["boReleaseDttm", "documentDate", "date"];
      return dateFields.includes(field);
    }
}
