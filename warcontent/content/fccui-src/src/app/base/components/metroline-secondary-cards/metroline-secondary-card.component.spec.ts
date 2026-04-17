import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetrolineSecondaryCardComponent } from './metroline-secondary-card.component';

describe('MetrolineSecondaryCardComponent', () => {
  let component: MetrolineSecondaryCardComponent;
  let fixture: ComponentFixture<MetrolineSecondaryCardComponent>;

  // beforeEach(async(() => {
  //   TestBed.configureTestingModule({
  //     declarations: [ CarouselComponent ]
  //   })
  //   .compileComponents();
  // }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MetrolineSecondaryCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
