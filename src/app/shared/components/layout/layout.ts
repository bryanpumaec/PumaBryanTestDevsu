import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [ RouterOutlet,RouterLink ,RouterLinkActive],
  standalone: true,
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {

  constructor(
    private router: Router
  ) { }

  redirectToHome(): void {
    this.router.navigate(['home'])
  }
}
