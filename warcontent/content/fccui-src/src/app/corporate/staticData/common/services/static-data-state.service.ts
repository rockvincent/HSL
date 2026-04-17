import { Injectable } from '@angular/core';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { FormControlService } from '../../../../corporate/trade/lc/initiation/services/form-control.service';

@Injectable({
  providedIn: 'root'
})
export class StaticDataStateService {
 
 
  protected staticDataModel: any;
  protected stateData: FCCFormGroup;
  protected sectionList: string[] = [];
  onlineHelpMap: Map<any, any> = new Map();
  constructor(protected formControlService: FormControlService) { }

  initializeStaticDataModel(modelJson: any) {
    this.staticDataModel = modelJson;
  }
  initializeState() {
    this.addControltoStateData(this.getStaticDataModel());
  }
  clearState() {
    this.stateData = new FCCFormGroup({});
  }

  getStaticDataModel() {
    return this.staticDataModel;
  }

  addControltoStateData(modelJson: any) {
       Object.keys(modelJson).forEach((sectionName) => {
        if (this.sectionList.indexOf(sectionName) === -1 &&
          typeof modelJson[sectionName] === "object"
        ) {
          this.sectionList.push(sectionName);
          const control = new FCCFormGroup({});
          this.stateData.addControl(sectionName, control);
          this.onlineHelpMap.set(sectionName, modelJson[sectionName].helpId);
        }
       });
  }

  getSectionNames(): string[] {
    let listNames: string[] = [];
    const sectionNames: string[] = [];

    listNames = this.getSectionList();

    listNames.forEach((name) => {
      sectionNames.push(name);
    });

    return sectionNames;
  }

  getSectionList(): string[] {
    return this.sectionList;
  }

  getSectionData(sectionName: string): FCCFormGroup {
    let sectionForm: FCCFormGroup;
    if (this.getState()) {
      if (this.getSectionList().indexOf(sectionName) > -1 &&
        this.isStateSectionSet(sectionName) ) {
        sectionForm = this.getState().controls[
          sectionName
        ] as FCCFormGroup;
      }
      else {
        sectionForm = this.getSectionFormControl(sectionName);
        this.setStateSection(sectionName, sectionForm);
      }
      
    }
    return sectionForm;
  }

  private getSectionFormControl(
    sectionName: string,
  ): FCCFormGroup {
    return this.formControlService.getFormControls(
      this.getStaticDataModel()[sectionName]);
  }

  private getState(): FCCFormGroup {
        return this.stateData;
  }

  // Checks if the Section Form is present in the state
  isStateSectionSet(
    sectionName: string
  ): boolean {
    try {
      if (
        this.getState() &&
        Object.keys(
          this.getState().controls[sectionName][
            FccGlobalConstant.CONTROLS
          ]
        ).length === 0
      ) {
        return false;
      }
      return true;
    } catch (error) {}
  }

   // Set the Section Form to Parent State
   setStateSection(
    sectionName: string,
    form: FCCFormGroup
  ) {
    if (
      this.getSectionList().indexOf(sectionName) > -1 &&
      form &&
      form.controls
    ) {
      this.getState().controls[sectionName] = form;
      this.getState().updateValueAndValidity();
    }
  }



}
