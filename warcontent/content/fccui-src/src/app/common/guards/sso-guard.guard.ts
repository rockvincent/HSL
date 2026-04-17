import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, CanActivate, CanDeactivate, Resolve, Router, RouterStateSnapshot, UrlTree, } from '@angular/router';
import { CommonService } from '../services/common.service';

@Injectable({
  providedIn: 'root'
})
export class SsoGuardGuard implements CanActivate, CanDeactivate<unknown>, Resolve<unknown> {

  private commonService: CommonService;

  constructor(protected router: Router, commonService: CommonService){
    this.commonService = commonService;
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Promise<boolean | UrlTree>{
      return new Promise<boolean | UrlTree>((resolve) => {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
      this.commonService.isssoENabled.next(response?.ssoEnabled);
      if (response.response && response.response === 'REST_API_SUCCESS' && response?.ssoEnabled
         && response?.navigateToExternalUrl) {
           if(state?.url === '/logout' && response?.externalLogoutUrl != ''){
              this.commonService.isssoLogoutURL.next(true);
              this.commonService.preLogoutCallback(route,state);
              window.location.href = response?.externalLogoutUrl;
              resolve(false);
              return false;
          }
          resolve(true);
          return true;
        }else{
          this.commonService.isssoENabled.next(response?.ssoEnabled);
          resolve(true);
          return true;
        }
    },() => true);
   });
  }
  canDeactivate(
    component: unknown,
    currentRoute: ActivatedRouteSnapshot,
    currentState: RouterStateSnapshot,
    nextState?: RouterStateSnapshot): any {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response.response && response.response === 'REST_API_SUCCESS' && response?.ssoEnabled
           && response?.navigateToExternalUrl) {
            const loginCheck = sessionStorage.getItem('isLogin');
            if(currentState?.url === '/login' && response?.externalLoginUrl != ''
            && loginCheck === 'false'){
              this.commonService.postLoginCallback(currentRoute,currentState);
              window.location.href = response?.externalLoginUrl;
              return false;
            }
            return true;
          }else{
            return true;
          }
      },() => true);
  }
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): any {
    return true;
  }
}
