import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <div class="min-h-dvh bg-neutral-50">
      <div class="mx-auto max-w-md min-h-dvh flex flex-col">
        <header class="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
          <div class="px-4 py-3 flex items-center justify-between">
            <div class="font-semibold">BARBER</div>
            <div class="text-xs text-neutral-500">Booking</div>
          </div>
        </header>

        <main class="flex-1 px-4 py-4">
          <router-outlet></router-outlet>
        </main>

        <footer class="border-t bg-white">
          <div class="px-4 py-3 grid grid-cols-2 gap-2 text-sm">
            <a class="py-2 rounded-lg text-center bg-neutral-900 text-white"
               routerLink="/booking/services">Reservar</a>
            <a class="py-2 rounded-lg text-center border"
               routerLink="/my-appointments">Mis turnos</a>
          </div>
        </footer>
      </div>
    </div>
  `,
})
export class App {}
