import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardBonEntreeComponent } from './dashboard-bon-entree.component';

describe('DashboardBonEntreeComponent', () => {
  let component: DashboardBonEntreeComponent;
  let fixture: ComponentFixture<DashboardBonEntreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardBonEntreeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardBonEntreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
