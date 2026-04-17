import { inject } from '@angular/core';
import { FccTranslationService } from '../translateservice/fcc-Translation.Service';
import { FccGlobalConstant } from './core/fcc-global-constants';

export const localizationResolver = () => {
    const language = localStorage.getItem('language');
    if(language){
        inject(FccTranslationService).getTranslation(language);
    }else{
        inject(FccTranslationService).getTranslation(FccGlobalConstant.LANGUAGE_EN);
    }
};
  