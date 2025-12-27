import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-shell',
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gray-100 flex flex-col">

      <!-- Header -->
      <header class="bg-black text-white p-4 text-center font-semibold">
        Barber App
      </header>

      <!-- Content -->
      <main class="flex-1 p-4">
        <router-outlet />
      </main>

    </div>
  `
})
export class AppShellComponent {}
