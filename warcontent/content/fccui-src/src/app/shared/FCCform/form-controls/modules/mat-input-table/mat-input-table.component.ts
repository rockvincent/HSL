import {
  AfterViewInit,
  Component,
  EventEmitter,
  Output,
  Input,
  OnInit,
  ViewChild,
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
import { FileHandlingService } from '../../../../../common/services/file-handling.service';
import { FccGlobalConstant } from './../../../../../common/core/fcc-global-constants';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
@Component({
  selector: 'mat-input-table',
  templateUrl: './mat-input-table.component.html',
  styleUrls: ['./mat-input-table.component.scss']
})
export class MatInputTableComponent extends FCCBase
  implements OnInit, IUpdateFccBase {

  @Input() control!: FCCMVFormControl;
  @Input() form!: FCCFormGroup;
  @Input() columns;
  @Input() value: any;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  dataSource: any;
  displayedColumns: any = [];
  

  constructor(protected translateService: TranslateService,
    protected commonService: CommonService) {
    super();
  }
  ngOnInit(): void {
    this.dataSource = new MatTableDataSource<any>(this.value);
    this.getColumnsHeaders();
  }
  
  @ViewChild(MatPaginator) paginator: MatPaginator;

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  getColumnsHeaders() {
    this.columns.forEach(col => {
      this.displayedColumns.push(col.field);
    });
  }

}



