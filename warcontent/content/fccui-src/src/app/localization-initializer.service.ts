import { Injectable } from '@angular/core';
import { FccTranslationService } from './translateservice/fcc-Translation.Service';
import { CommonService } from './common/services/common.service';
import { TranslateService } from '@ngx-translate/core';

type ResolveFunction = (value: boolean) => void;
@Injectable({
  providedIn: 'root'
})
export class LocalizationInitializerService {

  configuredKeysList = 'AVAILABLE_LANGUAGES,LANGUAGE,CLIENT_LOCALIZATION';


  constructor(protected translate: FccTranslationService, protected commonService: CommonService,
    protected translateService: TranslateService) { }


 /**
  * Initialises the translation service and ensures once resolved only then the app component and routing happens
  * @returns
  */
  init(): Promise<any> {
    return new Promise<any>((resolve) => {
      let language = localStorage.getItem('language');
      if(this.commonService.isnonEMptyString(language)){
       this.handleTranslation(language, resolve);
      }else {
        this.commonService.getConfiguredValues(this.configuredKeysList.toString()).subscribe((response) => {
          language = response.LANGUAGE;
          localStorage.setItem('clientLocalization',response.CLIENT_LOCALIZATION);
          this.handleTranslation(language, resolve);
        }, (error) => {
          console.error('Error in getting configured values:', error);
          resolve(true);
        });
      }
    });
  }

  /**
  * Once the translation files loader is loaded since translateservice.intant () is used across the application,
  * use this.translateService.use methid to ensure the translate service translations object is initialized.
  * @returns
  */
  handleTranslation(language: string, resolve: ResolveFunction): void {
    this.translate.getTranslation(language).subscribe(() => {
      this.translateService.use(language).subscribe(() => {
        resolve(true);
      });
    },error => {
      console.error('Error in gettranslation:', error);
      resolve(true);
    });
  }
}
