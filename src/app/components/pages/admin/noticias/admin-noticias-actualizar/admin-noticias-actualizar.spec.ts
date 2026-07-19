import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AdminNoticiasActualizar } from './admin-noticias-actualizar';

describe('AdminNoticiasActualizar', () => {
  let component: AdminNoticiasActualizar;
  let fixture: ComponentFixture<AdminNoticiasActualizar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNoticiasActualizar],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({
              get: (key: string) => 'abiertas-inscripciones-carreras-2026',
            }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNoticiasActualizar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
