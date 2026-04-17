import { FccGlobalConstant } from './../../../common/core/fcc-global-constants';
import { FCCFormGroup } from './../../../base/model/fcc-control.model';
import { ChildProductDetails } from './../../../common/model/params-model';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ChildProductDetailsMapService {

  public childProductDetailsMap: Map<string, ChildProductDetails>;

  public currentState: ChildProductDetails;

  public bulkFTHolder: Map<string, FCCFormGroup[]>;

  initializeMaps(id, transactionDetails) {
    this.initialize();
    this.setMapValue(id, transactionDetails);
  }

  getCurrentState(): ChildProductDetails{
    return this.currentState;
  }

  getCurrentStateByKey(key: string): any{
    if(this.currentState){
      return this.currentState[key];
    }else{
      return FccGlobalConstant.EMPTY_STRING;
    }

  }

  isCurrentChildStateActive(): boolean {
    if(this.currentState && this.currentState !== undefined){
      return true;
    }else{
      return false;
    }
  }

  setCurrentState(stateInfo: ChildProductDetails): void {
    this.currentState = stateInfo;
  }


  setMapValue(id , transactionDetails: any) {
    this.childProductDetailsMap.set(id , transactionDetails);
  }

  clearCurrentState(): void {
    this.currentState = undefined;
  }


  initialize() {
      if (this.childProductDetailsMap === undefined) {
        this.childProductDetailsMap = new Map();
      }
    }

  clearChildProductDetailsMap() : void{
    if(this.childProductDetailsMap){
      this.childProductDetailsMap.clear();
    }

  }

  getTransactionDetailMap() {
      return this.childProductDetailsMap;
    }

    getSingleTransaction(id) {
      if (this.childProductDetailsMap !== undefined && this.childProductDetailsMap.has(id)) {
        return this.childProductDetailsMap.get(id);
      }
    }

}
