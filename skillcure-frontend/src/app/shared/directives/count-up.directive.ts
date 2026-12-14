import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appCountUp]',
  standalone: true
})
export class CountUpDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;
  private rafId?: number;

  @Input('appCountUp') target = 0;
  @Input() decimals = 0;
  @Input() prefix = '';
  @Input() suffix = '';
  @Input() duration = 1400;

  ngOnInit(): void {
    this.render(0);

    if (typeof IntersectionObserver === 'undefined') {
      this.render(this.target);
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.animate();
            this.observer?.unobserve(this.el.nativeElement);
          }
        }
      },
      { threshold: 0.25 }
    );

    this.observer.observe(this.el.nativeElement);
  }

  private animate(): void {
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / this.duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.render(this.target * eased);
      if (progress < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.render(this.target);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private render(value: number): void {
    const formatted =
      this.decimals > 0
        ? value.toFixed(this.decimals)
        : Math.round(value).toLocaleString('en-IN');
    this.el.nativeElement.textContent = `${this.prefix}${formatted}${this.suffix}`;
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}

