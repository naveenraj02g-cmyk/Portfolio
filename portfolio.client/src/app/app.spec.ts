import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        fullName: 'Naveenraj G',
        roleTitle: 'Full-Stack Developer',
        location: 'Chennai, India',
        summary: 'Full-stack developer with 4+ years of experience.',
        email: 'naveenraj.02g@gmail.com',
        phone: '+919840012267',
        totalExperienceYears: 4,
        enterpriseApplicationsMaintained: 28,
        skills: ['C# / .NET', 'Angular'],
        projects: [
          { title: 'Payroll Integration Pipelines', category: 'Payroll automation', summary: 'Automated reconciliation.', metricValue: '~40 hours', metricLabel: 'saved weekly' },
          { title: 'Client Onboarding Sandbox', category: 'REST APIs', summary: 'Built onboarding APIs.', metricValue: '20 → 10 days', metricLabel: 'testing turnaround' },
          { title: 'Enterprise Modernization', category: '.NET modernization', summary: 'Modernized legacy apps.', metricValue: '8+', metricLabel: 'apps modernized' },
        ],
        experience: [
          { company: 'TeamLease RegTech', jobTitle: 'Associate Software Developer', period: 'Aug 2025 — Present', summary: 'Improved payroll workflows.' },
        ],
      }),
    }));

    await TestBed.configureTestingModule({
      declarations: [App],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should load portfolio details from the backend', async () => {
    await vi.waitFor(() => expect(fixture.componentInstance.profile?.fullName).toBe('Naveenraj G'));
    fixture.detectChanges();

    expect(fetch).toHaveBeenCalledWith('/api/portfolio');
    expect(fixture.nativeElement.textContent).toContain('Full-stack developer with 4+ years of experience.');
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
