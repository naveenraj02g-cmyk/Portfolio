import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [App],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should render portfolio details from source data', () => {
    expect(fixture.componentInstance.profile.fullName).toBe('Naveenraj G');
    expect(fixture.nativeElement.textContent).toContain('Full-stack developer with 4+ years of experience building enterprise applications');
    expect(fixture.nativeElement.textContent).toContain('Payroll Integration Pipelines');
    expect(fixture.nativeElement.textContent).toContain('Associate Software Developer');
    expect(fixture.nativeElement.querySelector('.word-rotator')?.textContent).toBe('softwareAPIsdashboardsintegrations');
    expect(fixture.nativeElement.querySelector('.scroll-progress')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.portrait-frame img')?.getAttribute('src')).toBe('/images/naveenraj-profile.jpg');
    expect(fixture.nativeElement.querySelectorAll('.project-card')).toHaveLength(3);
  });

  it('should open the mobile navigation when the menu button is clicked', () => {
    const button = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;
    const navigation = fixture.nativeElement.querySelector('.nav-links') as HTMLElement;

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(navigation.classList.contains('open')).toBe(true);
  });
});
