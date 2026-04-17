import { Injectable } from '@angular/core';
import { FccGlobalConstant } from '../core/fcc-global-constants';

@Injectable({
  providedIn: 'root'
})
export class FormatAmdNoService {

  constructor() {
    //eslint : no-empty-function
  }

    public formatAmdNo(amdNo: string): string | undefined {
      let formattedAmdNo = '';
      if (amdNo !== null && amdNo !== '' && amdNo !== undefined) {
        formattedAmdNo = amdNo.padStart(FccGlobalConstant.LENGTH_3, '0');
        return formattedAmdNo;
      }
    }

    public formatBOtnxID(boTnxId: string): string | undefined {
      let formattedBOTnxId = '';
      if (boTnxId !== null && boTnxId !== '' && boTnxId !== undefined) {
        formattedBOTnxId = boTnxId.padStart(FccGlobalConstant.LENGTH_3, '0');
        return formattedBOTnxId;
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public formatBoNo(boTnxId: string): string | undefined {
      let formattedBoNo = '';
      if (boTnxId !== null && boTnxId !== '' && boTnxId !== undefined) {
        formattedBoNo = boTnxId.substring(boTnxId.length-3, boTnxId.length);
        return formattedBoNo;
      }
    }
}
