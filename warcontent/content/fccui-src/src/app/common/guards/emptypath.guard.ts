import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { MenuService } from '../services/menu.service';
import { FccGlobalConstantService } from '../core/fcc-global-constant.service';
import { CommonService } from '../services/common.service';

@Injectable({
  providedIn: 'root'
})
export class EmptypathGuard implements CanActivate {
  private readonly SUCCESS_RESPONSE = 'REST_API_SUCCESS';
  private readonly TRADE = 'trade';
  private readonly GLOBAL = 'global';
  constructor(protected router: Router,
    protected menuService: MenuService,
    protected fccGlobalConstantService: FccGlobalConstantService,
    protected commonService: CommonService
  ) {}

  //Handle the empty path redirection to use user specific url
  async canActivate(): Promise<boolean> {
    try {
      const result = await this.getName();
      const urlToNavigate = result === this.TRADE ? `/dashboard/${result}` : '/dashboard/global';
      this.router.navigate([urlToNavigate]);
        return false;
    } catch (error) {
      console.error(error);
      this.router.navigate(['/error']);
      return false;
    }
  }

    // This method returns the dashboard name, if not specific dahsboard then global is returned
    async getName(): Promise<string> {
    let tradeOnly;
      const resp = await this.menuService.getMenu(this.fccGlobalConstantService.getMenuPath()).toPromise();
      if (resp.response === this.SUCCESS_RESPONSE && resp.menus) {        
          const menuLabels = resp.menus.map(element => element.menuLabel);
          const response = await this.commonService.getConfiguredValues('MENU_TRADE_ONLY_LIST').toPromise();
          if (response.response && response.response === this.SUCCESS_RESPONSE) {
            tradeOnly = response.MENU_TRADE_ONLY_LIST.slice(1, -1).split(', ').map(item => item.trim());
              const isMatch = (labels, target) => labels.every(label => target.includes(label)) && labels.length === target.length; 
              if(menuLabels && tradeOnly) {
                if (isMatch(menuLabels, tradeOnly)) {
                  return this.TRADE;
                } else {
                  return this.GLOBAL;
                }
              } else {
                return this.GLOBAL;
              }
            }
    }
  }
  
}
