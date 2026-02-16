import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  standalone: true,
  template: ' <router-outlet/>',
  styleUrl: './app.scss'
})
export class App {
  public readonly title = signal('Test Banco Devsu');
}
