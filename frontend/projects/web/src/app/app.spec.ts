import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { AuthSession } from './core/auth/auth-session';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthSession,
          useValue: {
            user: signal(null),
            accessToken: signal(null),
            signIn: () => {},
            signOut: () => {},
          },
        },
      ],
    }).compileComponents();
  });

  it('monta o menu e o rodapé', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('cs-navbar')?.textContent).toContain('Conexão Solidária');
    expect(element.querySelector('cs-footer')?.textContent).toContain('ONG Esperança Solidária');
  });
});
