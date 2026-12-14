import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appScrollReveal]',
  standalone: true
})
export class ScrollRevealDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;

  @Input() revealDelay = 0;
  @Input() revealStyle: 'up' | 'left' | 'right' | 'zoom' = 'up';

  ngOnInit(): void {
    const native = this.el.nativeElement;
    native.classList.add('sc-reveal', `sc-reveal--${this.revealStyle}`);
    if (this.revealDelay > 0) {
      native.style.transitionDelay = `${this.revealDelay}ms`;
    }

    if (typeof IntersectionObserver === 'undefined') {
      native.classList.add('sc-reveal--visible');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            native.classList.add('sc-reveal--visible');
            this.observer?.unobserve(native);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    this.observer.observe(native);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
