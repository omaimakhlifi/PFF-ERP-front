import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategorieTreeComponent } from './categorie-tree.component';

describe('CategorieTreeComponent', () => {
  let component: CategorieTreeComponent;
  let fixture: ComponentFixture<CategorieTreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategorieTreeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CategorieTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
