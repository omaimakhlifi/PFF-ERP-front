import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllFournisseursComponent } from './all-fournisseurs.component';

describe('AllFournisseursComponent', () => {
  let component: AllFournisseursComponent;
  let fixture: ComponentFixture<AllFournisseursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllFournisseursComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllFournisseursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
