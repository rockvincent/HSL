import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FCCGenAIAssistantComponent } from './fccgenai-assistant';
import { CommonService } from '../../services/common.service';
import { TranslateService } from '@ngx-translate/core';
import { FccgenaiAssisstantService } from '../../services/fccgenai-assistant.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('FCCGenAIAssistantComponent', () => {
  let component: FCCGenAIAssistantComponent;
  let fixture: ComponentFixture<FCCGenAIAssistantComponent>;
  let commonService: CommonService;
  let translateService: TranslateService;
  let fccgenaiAssisstantService: FccgenaiAssisstantService;
  let dialog: MatDialog;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FCCGenAIAssistantComponent ],
      providers: [
        { provide: CommonService, useValue: { getContextPath: jest.fn(), 
          minimizedFccAi: { next: jest.fn() }, 
          fccAskAiAssisstant: jest.fn().mockReturnValue(of({})) } },
        { provide: TranslateService, useValue: { instant: jest.fn() } },
        { provide: FccgenaiAssisstantService, useValue: { getLableToformQtn: jest.fn() } },
        { provide: MatDialog, useValue: { open: jest.fn() } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FCCGenAIAssistantComponent);
    component = fixture.componentInstance;
    commonService = TestBed.inject(CommonService);
    translateService = TestBed.inject(TranslateService);
    fccgenaiAssisstantService = TestBed.inject(FccgenaiAssisstantService);
    dialog = TestBed.inject(MatDialog);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Add more tests as needed
});
