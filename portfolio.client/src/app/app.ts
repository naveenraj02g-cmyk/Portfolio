import { ChangeDetectorRef, Component, ElementRef, inject, NgZone, OnDestroy, OnInit } from '@angular/core';
import { environment } from '../environments/environment';

interface PortfolioProject {
  title: string;
  category: string;
  summary: string;
  metricValue: string;
  metricLabel: string;
}

interface PortfolioExperience {
  company: string;
  jobTitle: string;
  period: string;
  summary: string;
}

interface PortfolioDetails {
  fullName: string;
  roleTitle: string;
  location: string;
  summary: string;
  email: string;
  phone: string;
  totalExperienceYears: number;
  enterpriseApplicationsMaintained: number;
  skills: string[];
  projects: PortfolioProject[];
  experience: PortfolioExperience[];
}

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrls: ['./portfolio-theme-v2.css', './portfolio-polish.css', './portrait-depth.css', './hero-layout.css', './hero-motion.css'],
  templateUrl: './app-v2.html',
})
export class App implements OnInit, OnDestroy {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private revealObserver: IntersectionObserver | null = null;
  private revealTimer: number | undefined;
  private motionCleanups: (() => void)[] = [];
  private scrollFrame: number | undefined;

  menuOpen = false;
  copied = false;
  loading = true;
  loadError = '';
  profile: PortfolioDetails | null = null;

  async ngOnInit(): Promise<void> {
    try {
      const response = await fetch(`${environment.apiBaseUrl}/portfolio`);
      if (!response.ok) {
        throw new Error(`Portfolio request failed with status ${response.status}.`);
      }

      this.profile = await response.json() as PortfolioDetails;
    } catch (error) {
      this.loadError = 'Portfolio details could not be loaded. Please try again later.';
      console.error('Unable to load portfolio details.', error);
    } finally {
      this.loading = false;
      this.changeDetector.markForCheck();
      this.revealTimer = window.setTimeout(() => {
        this.zone.runOutsideAngular(() => {
          this.observeRevealElements();
          this.initializeMotionEffects();
        });
      }, 0);
    }
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
    if (this.revealTimer !== undefined) {
      window.clearTimeout(this.revealTimer);
    }
    if (this.scrollFrame !== undefined) {
      window.cancelAnimationFrame(this.scrollFrame);
    }
    this.motionCleanups.forEach((cleanup) => cleanup());
  }

  private initializeMotionEffects(): void {
    const host = this.elementRef.nativeElement;
    const progress = host.querySelector<HTMLElement>('.scroll-progress span');
    const updateProgress = (): void => {
      if (this.scrollFrame !== undefined) {
        return;
      }

      this.scrollFrame = window.requestAnimationFrame(() => {
        this.scrollFrame = undefined;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const amount = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        progress?.style.setProperty('transform', `scaleX(${Math.min(1, Math.max(0, amount))})`);
      });
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    this.motionCleanups.push(() => window.removeEventListener('scroll', updateProgress));
    updateProgress();

    const motionAllowed = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!motionAllowed) {
      return;
    }

    const hero = host.querySelector<HTMLElement>('.hero');
    const portrait = host.querySelector<HTMLElement>('.portrait-frame');
    if (hero && portrait) {
      let pointerFrame: number | undefined;
      let pointerX = 0;
      let pointerY = 0;
      const handleHeroPointer = (event: PointerEvent): void => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (pointerFrame !== undefined) {
          return;
        }

        pointerFrame = window.requestAnimationFrame(() => {
          pointerFrame = undefined;
          const heroBounds = hero.getBoundingClientRect();
          hero.style.setProperty('--pointer-x', `${pointerX - heroBounds.left}px`);
          hero.style.setProperty('--pointer-y', `${pointerY - heroBounds.top}px`);
          const photoBounds = portrait.getBoundingClientRect();
          const horizontal = (pointerX - photoBounds.left - photoBounds.width / 2) / (photoBounds.width / 2);
          const vertical = (pointerY - photoBounds.top - photoBounds.height / 2) / (photoBounds.height / 2);
          portrait.style.setProperty('--photo-tilt-x', `${Math.max(-7, Math.min(7, horizontal * 7))}deg`);
          portrait.style.setProperty('--photo-tilt-y', `${Math.max(-6, Math.min(6, vertical * -6))}deg`);
        });
      };
      const resetHeroPointer = (): void => {
        if (pointerFrame !== undefined) {
          window.cancelAnimationFrame(pointerFrame);
          pointerFrame = undefined;
        }
        hero.style.setProperty('--pointer-x', '-1000px');
        hero.style.setProperty('--pointer-y', '-1000px');
        portrait.style.setProperty('--photo-tilt-x', '0deg');
        portrait.style.setProperty('--photo-tilt-y', '0deg');
      };

      hero.addEventListener('pointermove', handleHeroPointer, { passive: true });
      hero.addEventListener('pointerleave', resetHeroPointer, { passive: true });
      this.motionCleanups.push(() => {
        hero.removeEventListener('pointermove', handleHeroPointer);
        hero.removeEventListener('pointerleave', resetHeroPointer);
        if (pointerFrame !== undefined) {
          window.cancelAnimationFrame(pointerFrame);
        }
      });
    }

    host.querySelectorAll<HTMLElement>('.button, .nav-contact, .email-button').forEach((button) => {
      let buttonFrame: number | undefined;
      const handleButtonPointer = (event: PointerEvent): void => {
        if (buttonFrame !== undefined) {
          return;
        }
        buttonFrame = window.requestAnimationFrame(() => {
          buttonFrame = undefined;
          const bounds = button.getBoundingClientRect();
          const x = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
          const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
          button.style.setProperty('--magnetic-x', `${Math.max(-5, Math.min(5, x))}px`);
          button.style.setProperty('--magnetic-y', `${Math.max(-5, Math.min(5, y))}px`);
        });
      };
      const resetButtonPointer = (): void => {
        if (buttonFrame !== undefined) {
          window.cancelAnimationFrame(buttonFrame);
          buttonFrame = undefined;
        }
        button.style.removeProperty('--magnetic-x');
        button.style.removeProperty('--magnetic-y');
      };

      button.addEventListener('pointermove', handleButtonPointer, { passive: true });
      button.addEventListener('pointerleave', resetButtonPointer, { passive: true });
      this.motionCleanups.push(() => {
        button.removeEventListener('pointermove', handleButtonPointer);
        button.removeEventListener('pointerleave', resetButtonPointer);
        if (buttonFrame !== undefined) {
          window.cancelAnimationFrame(buttonFrame);
        }
      });
    });
  }

  private observeRevealElements(): void {
    const elements = this.elementRef.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]');
    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    this.revealObserver?.disconnect();
    this.revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -32px 0px' });

    elements.forEach((element) => this.revealObserver?.observe(element));
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  copyEmail(): void {
    if (!this.profile) {
      return;
    }

    navigator.clipboard.writeText(this.profile.email).then(() => {
      this.copied = true;
      window.setTimeout(() => (this.copied = false), 1800);
    });
  }
}
