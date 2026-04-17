import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RepaymentSchedulePopupComponent } from './repayment-schedule-popup.component';

describe('RepaymentSchedulePopupComponent', () => {
    let component: RepaymentSchedulePopupComponent;
    let fixture: ComponentFixture<RepaymentSchedulePopupComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [RepaymentSchedulePopupComponent]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(RepaymentSchedulePopupComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
