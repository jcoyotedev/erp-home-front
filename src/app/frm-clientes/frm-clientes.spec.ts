import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrmClientes } from './frm-clientes';

describe('FrmClientes', () => {
  let component: FrmClientes;
  let fixture: ComponentFixture<FrmClientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrmClientes],
    }).compileComponents();

    fixture = TestBed.createComponent(FrmClientes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
