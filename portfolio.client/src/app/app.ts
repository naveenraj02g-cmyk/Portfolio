import { Component, ElementRef, inject, NgZone, OnDestroy, OnInit, signal } from '@angular/core';
import { HERO_AVATAR, PORTFOLIO_PROFILE, PortfolioDetails } from './portfolio-data';

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrls: ['./portfolio-theme-v2.css', './portfolio-polish.css', './portrait-depth.css', './hero-layout.css', './hero-motion.css', './portfolio-typography.css'],
  templateUrl: './app-v2.html',
})
export class App implements OnInit, OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private revealObserver: IntersectionObserver | null = null;
  private revealTimer: number | undefined;
  private motionCleanups: (() => void)[] = [];
  private scrollFrame: number | undefined;

  menuOpen = false;
  readonly copied = signal(false);
  profile: PortfolioDetails = PORTFOLIO_PROFILE;
  readonly avatar = HERO_AVATAR;
  readonly accessoryReady = signal(false);
  readonly focusMode = signal(false);

  ngOnInit(): void {
    this.probeAccessory();
    this.revealTimer = window.setTimeout(() => {
      this.zone.runOutsideAngular(() => {
        this.observeRevealElements();
        this.initializeMotionEffects();
      });
    }, 0);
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

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hero = host.querySelector<HTMLElement>('.hero');
    const portrait = host.querySelector<HTMLElement>('.portrait-frame');
    if (hero && portrait) {
      this.initializeHeadClip(hero, portrait, finePointer);
    }

    if (!finePointer) {
      return;
    }

    this.initializeCursor(host);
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

  /**
   * Scrubs the head-turn clip. With a mouse, pointer x across the viewport (14%–86%)
   * maps to clip time 0 → end; on touch screens the portrait's position while scrolling
   * does the same. After a few idle seconds the gaze drifts on its own, and in focus
   * mode it locks on the visitor. The clip is fetched whole so every seek is instant.
   */
  private initializeHeadClip(hero: HTMLElement, portrait: HTMLElement, finePointer: boolean): void {
    const video = portrait.querySelector<HTMLVideoElement>('.portrait-clip');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!video || !this.avatar.clip || connection?.saveData) {
      return;
    }

    const abort = new AbortController();
    let objectUrl: string | undefined;
    let frame: number | undefined;
    let visible = true;
    let duration = 0;
    let shown = 0;
    let target = 0;
    let lastMove = performance.now();
    let revealed = false;

    const tick = (now: number): void => {
      frame = undefined;
      if (!visible || !duration) {
        return;
      }
      const idleFor = now - lastMove;
      if (portrait.classList.contains('is-focused')) {
        target = duration / 2;
      } else if (idleFor > 3500) {
        const drift = 0.5 + 0.32 * Math.sin((idleFor - 3500) / 1600);
        target = drift * duration;
      }
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.002) {
        shown = target;
      }
      if (!video.seeking && Math.abs(video.currentTime - shown) > 0.01) {
        video.currentTime = shown;
      }
      frame = window.requestAnimationFrame(tick);
    };
    const start = (): void => {
      if (frame === undefined && visible && duration) {
        frame = window.requestAnimationFrame(tick);
      }
    };
    const aim = (amount: number): void => {
      target = Math.min(1, Math.max(0, amount)) * duration;
      lastMove = performance.now();
      start();
    };
    const handlePointer = (event: PointerEvent): void => {
      aim((event.clientX / window.innerWidth - 0.14) / 0.72);
    };
    const handleScroll = (): void => {
      // Portrait centre at the bottom of the screen looks left; at the top, right.
      const bounds = portrait.getBoundingClientRect();
      const centre = bounds.top + bounds.height / 2;
      aim((window.innerHeight * 0.9 - centre) / (window.innerHeight * 0.8));
    };
    const handleSeeked = (): void => {
      if (!revealed) {
        revealed = true;
        portrait.classList.add('has-clip');
      }
    };
    const handleMetadata = (): void => {
      duration = Math.max(0, video.duration - 0.05);
      shown = target = duration / 2;
      video.currentTime = shown;
      if (!finePointer) {
        handleScroll();
      }
      start();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    visibility.observe(hero);

    video.addEventListener('loadedmetadata', handleMetadata);
    video.addEventListener('seeked', handleSeeked);
    if (finePointer) {
      window.addEventListener('pointermove', handlePointer, { passive: true });
    } else {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    fetch(this.avatar.clip, { signal: abort.signal })
      .then((response) => {
        // The SPA rewrite answers missing files with index.html, so check the type too.
        const type = response.headers.get('content-type') ?? '';
        if (!response.ok || !type.startsWith('video/')) {
          throw new Error('Head clip unavailable');
        }
        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        video.src = objectUrl;
        video.load();
      })
      .catch(() => {
        // No clip (or fetch failed): the still portrait stays as-is.
      });

    this.motionCleanups.push(() => {
      abort.abort();
      visibility.disconnect();
      video.removeEventListener('loadedmetadata', handleMetadata);
      video.removeEventListener('seeked', handleSeeked);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('scroll', handleScroll);
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    });
  }

  /**
   * Ring-and-dot cursor for mouse users. The dot sits on the pointer, the ring eases
   * after it, grows over links and buttons, and shows a label from `data-cursor`.
   */
  private initializeCursor(host: HTMLElement): void {
    const cursor = host.querySelector<HTMLElement>('.cursor');
    const ring = cursor?.querySelector<HTMLElement>('.cursor-ring');
    const dot = cursor?.querySelector<HTMLElement>('.cursor-dot');
    const label = cursor?.querySelector<HTMLElement>('.cursor-label');
    if (!cursor || !ring || !dot || !label) {
      return;
    }

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    let frame: number | undefined;
    let x = -100;
    let y = -100;
    let ringX = x;
    let ringY = y;

    const tick = (): void => {
      frame = undefined;
      ringX += (x - ringX) * 0.24;
      ringY += (y - ringY) * 0.24;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      if (Math.abs(x - ringX) > 0.1 || Math.abs(y - ringY) > 0.1) {
        frame = window.requestAnimationFrame(tick);
      }
    };
    const handleMove = (event: PointerEvent): void => {
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cursor.classList.add('is-visible');
      if (frame === undefined) {
        frame = window.requestAnimationFrame(tick);
      }
    };
    const handleOver = (event: PointerEvent): void => {
      const target = (event.target as Element | null)?.closest<HTMLElement>('[data-cursor], a, button');
      const text = target?.dataset['cursor'] ?? '';
      label.textContent = text;
      cursor.classList.toggle('is-hovering', !!target);
      cursor.classList.toggle('has-label', !!text);
      cursor.classList.toggle('on-light', this.isOnLightBackground(event.target as Element | null));
    };
    const handleLeave = (): void => cursor.classList.remove('is-visible');
    const handleDown = (): void => cursor.classList.add('is-pressed');
    const handleUp = (): void => cursor.classList.remove('is-pressed');

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', handleLeave);
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    this.motionCleanups.push(() => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleOver);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
    });
  }

  /** True when the first solid background behind `element` is light, so the cursor turns dark. */
  private isOnLightBackground(element: Element | null): boolean {
    for (let node = element; node; node = node.parentElement) {
      const match = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
      if (!match) {
        continue;
      }
      const [r, g, b, alpha = '1'] = match;
      if (Number(alpha) < 0.5) {
        continue;
      }
      return (0.2126 * Number(r) + 0.7152 * Number(g) + 0.0722 * Number(b)) / 255 > 0.6;
    }
    return false;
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

  /** Shows the focus-mode toggle only if the accessory image actually exists. */
  private probeAccessory(): void {
    const probe = new Image();
    probe.onload = () => this.accessoryReady.set(true);
    probe.src = this.avatar.accessory.src;
  }

  toggleFocus(): void {
    this.focusMode.update((on) => !on);
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  copyEmail(): void {
    navigator.clipboard.writeText(this.profile.email).then(() => {
      this.copied.set(true);
      window.setTimeout(() => this.copied.set(false), 1800);
    });
  }
}
