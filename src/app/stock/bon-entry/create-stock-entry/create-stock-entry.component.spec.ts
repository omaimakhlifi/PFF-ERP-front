import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateStockEntryComponent } from './create-stock-entry.component';

describe('CreateStockEntryComponent', () => {
  let component: CreateStockEntryComponent;
  let fixture: ComponentFixture<CreateStockEntryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateStockEntryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateStockEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
