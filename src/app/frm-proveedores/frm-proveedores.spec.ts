import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrmProveedores } from './frm-proveedores';

describe('FrmProveedores', () => {
  let component: FrmProveedores;
  let fixture: ComponentFixture<FrmProveedores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrmProveedores],
    }).compileComponents();

    fixture = TestBed.createComponent(FrmProveedores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
