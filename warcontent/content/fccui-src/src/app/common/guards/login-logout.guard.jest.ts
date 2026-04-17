import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { CommonService } from '../services/common.service';
import { LoginLogoutGuard } from './login-logout.guard';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';


describe('LoginGuard', () => {
  let guard: LoginLogoutGuard;
  let commonService: CommonService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        LoginLogoutGuard,
        {
          provide: CommonService,
          useValue: {
            loadDefaultConfiguration: jest.fn(),
            isssoENabled: { next: jest.fn() },
            isssoLogoutURL: { next: jest.fn() },
            preLogoutCallback: jest.fn(),
            postLoginCallback: jest.fn()
          }
        }
      ]
    });
    guard = TestBed.inject(LoginLogoutGuard);
    commonService = TestBed.inject(CommonService);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should resolve to true if REST_API_SUCCESS and ssoEnabled', (done) => {
      jest.spyOn(commonService, 'loadDefaultConfiguration').mockReturnValue(of({
        response: 'REST_API_SUCCESS',
        ssoEnabled: true,
        navigateToExternalUrl: true
      }));
      const routeSnapshot = { url: '/somepath' } as unknown as ActivatedRouteSnapshot;
      const stateSnapshot = { url: '/somepath' } as unknown as RouterStateSnapshot;
      guard.canActivate(routeSnapshot, stateSnapshot).then((result) => {
        expect(result).toBe(true);
        done();
      });
    });

    // it('should return true and navigate to external url if sso is enabled and url is logout', async () => {
    //   // Arrange
    //   const response = { response: 'REST_API_SUCCESS', ssoEnabled: true, navigateToExternalUrl: true,
    //   externalLogoutUrl: 'https://example.com/logout' };
    //   jest.spyOn(commonService, 'loadDefaultConfiguration').mockReturnValue(of(response));
    //   jest.spyOn(commonService, 'preLogoutCallback').getMockImplementation(); 
    //   //jest.spyOn(window.location, 'assign').getMockImplementation();
    //   const route = {} as ActivatedRouteSnapshot;
    //   const state = { url: '/logout' } as RouterStateSnapshot;
  
    //   // Act
    //   const result = await guard.canActivate(route, state);
  
    //   // Assert
    //   expect(result).toBe(false);
    //   expect(commonService.preLogoutCallback).toHaveBeenCalledWith(route, state);
    //   expect(window.location.replace).toHaveBeenCalledWith(response.externalLogoutUrl);
    // });
    
  });

  it('should return true and navigate to external url if sso is enabled and url is logout', async () => {
    // Arrange
    const response = { response: 'REST_API_SUCCESS', ssoEnabled: true, navigateToExternalUrl: true,
    externalLogoutUrl: 'https://example.com/logout' };
    spyOn(commonService, 'loadDefaultConfiguration').and.returnValue(of(response));
    spyOn(commonService, 'preLogoutCallback').and.stub();
    spyOn(window.location, 'assign').and.stub();
    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/logout' } as RouterStateSnapshot;

    // Act
    const result = await guard.canActivate(route, state);

    // Assert
    expect(result).toBe(false);
    expect(commonService.preLogoutCallback).toHaveBeenCalledWith(route, state);
    expect(window.location.assign).toHaveBeenCalledWith(response.externalLogoutUrl);
  });
});

