import { DashboardService } from './../dashboard.service';
import { HttpClientTestingModule , HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CommonService } from '../common.service';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { isDevMode } from '@angular/core';
import { IAccountData } from '../../model/accountGroup';
import { FccGlobalConstant } from '../../core/fcc-global-constants';




describe('Dashboard Service', ()=>{
  
  let fakeCommonService: any;
  let httpTestingController: HttpTestingController;
  let dashboardService: DashboardService;
  const contextPath = isDevMode() ? '' : window['CONTEXT_PATH'];
// The application is running in development mode
  // const servletName = isDevMode() ? '/portal' : window['SERVLET_NAME'];
  const restServletName = isDevMode() ? '/restportal': window['RESTPORTAL_NAME'];
  const baseUrl: string = contextPath+ restServletName + '/';
  let fccGlobalConstantService: FccGlobalConstantService;
  

  beforeEach(() => {
    fakeCommonService = {
      loadDefaultConfiguration: jest.fn(),
      getContextPath: jest.fn()
    };


    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DashboardService,
        FccGlobalConstantService,
        {
          provide: CommonService, useValue: fakeCommonService
        }
      ]

    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    dashboardService = TestBed.inject(DashboardService);
    fccGlobalConstantService = TestBed.inject(FccGlobalConstantService);
  });

  it('should be created', () => {
    expect(dashboardService).toBeTruthy();
  });

  it('Should call getUserAccount with correct Parameters', ()=>{
    dashboardService.getUserAccount().subscribe();
    const apiCallExpected = baseUrl + 'accounts?limit=10000&offset=0';
    const req = httpTestingController.expectOne(apiCallExpected);
    req.flush({ items:[] }) ;
    expect(req.request.method).toBe('GET');
    httpTestingController.verify();
  });

  it('should create an account group', () => {
    const iKey = '42534543542234';
    const completePath = baseUrl + `accounts-group`;

    const accountData: IAccountData = {
      name: 'My Account Group',
      classification: 'Business',
      accounts: [
        {
          accountId: '12345',
          operation: 'Deposit'
        },
        {
          accountId: '67890',
          operation: 'Withdrawal'
        }
      ]
    };

    jest.spyOn(fccGlobalConstantService, 'generateUIUD').mockReturnValue(iKey);
    jest.spyOn(fccGlobalConstantService, 'createGroup').mockReturnValue(completePath);
    // const createAccountGroup = jest.spyOn(dashboardService, 'createAccountGroup').
    // mockReturnValue(of({ body: { success: true } }));
   
    dashboardService.createAccountGroup(accountData).subscribe(response => {
      expect(response.body).toEqual({ success: true });
    });

    const req = httpTestingController.expectOne(completePath);
    expect(req.request.body).toBe(accountData);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get(FccGlobalConstant.idempotencyKey)).toBe(iKey);
    expect(req.request.headers.get(FccGlobalConstant.REQUEST_FORM)).toBe(FccGlobalConstant.REQUEST_INTERNAL);
    req.flush({ success: true });
  });

});