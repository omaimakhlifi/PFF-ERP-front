import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BonCommandesComponent } from './bon-commandes.component';

describe('BonCommandesComponent', () => {
  let component: BonCommandesComponent;
  let fixture: ComponentFixture<BonCommandesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BonCommandesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BonCommandesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
