import { Directive, ElementRef, HostListener, Input, inject } from '@angular/core';

@Directive({
  selector: '[appMagnetic]',
  standalone: true
})
export class MagneticDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  @Input() magneticStrength = 0.26;

  private readonly reducedMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches);

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.reducedMotion) return;
    const node = this.el.nativeElement;
    const rect = node.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * this.magneticStrength;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * this.magneticStrength;
    node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.reducedMotion) return;
    this.el.nativeElement.style.transform = 'translate3d(0, 0, 0)';
  }
}

