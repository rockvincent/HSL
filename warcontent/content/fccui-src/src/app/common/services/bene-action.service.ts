import { Injectable, Input } from '@angular/core';
import { FccGlobalConstant, TableComponent } from 'public_api';

@Injectable({
  providedIn: 'root'
})
export class BeneActionService {
  
  beneAction(event: Event, rowData: any, button: any, inputParams: any, component: any) {
    if (rowData != null && rowData.beneficiaryId != null) {
      component.beneWidgetAction(rowData, button, inputParams);
    } else {
      component.paymentWidgetAction(event, rowData, button, inputParams);
    }
  }

}
