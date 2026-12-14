import { Directive, ElementRef, HostListener, Input, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appTilt3d]',
  standalone: true
})
export class Tilt3dDirective implements OnInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  @Input() maxTilt = 6;

  private readonly reducedMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches);

  ngOnInit(): void {
    const node = this.el.nativeElement;
    node.style.transformStyle = 'preserve-3d';
    node.style.transition = 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease';
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.reducedMotion) return;
    const node = this.el.nativeElement;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * this.maxTilt * 2;
    const rotX = (0.5 - py) * this.maxTilt * 2;
    node.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    node.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    node.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.reducedMotion) return;
    this.el.nativeElement.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0)';
  }
}

