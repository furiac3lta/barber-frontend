import { AfterViewInit, Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BarberService, BarberDTO } from '../../../core/services/barber.service';
import { AuthStore } from '../../../core/auth/auth.store';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { AdminCalendarService, AdminCalendarEvent } from '../../../core/services/admin-calendar.service';
import { AvailabilityService, AvailabilityItem, AvailabilityException } from '../../../core/services/availability.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, FullCalendarModule],
  templateUrl: './admin-calendar.page.html',
})
export class AdminCalendarPage implements AfterViewInit {
  private calendarService = inject(AdminCalendarService);
  private barberService = inject(BarberService);
  private store = inject(AuthStore);
  private availabilityService = inject(AvailabilityService);
  private router = inject(Router);

  @ViewChild(FullCalendarComponent) calendarComponent?: FullCalendarComponent;

  businessId = this.store.businessId ?? 1;
  date = this.today();

  barbers: BarberDTO[] = [];
  selectedBarberId: number | null = null;

  loading = false;
  errorMsg = '';
  availabilityLoaded = false;
  availabilitySaving = false;
  availabilityError = '';

  appointments: AdminCalendarEvent[] = [];
  availabilityItems: AvailabilityItem[] = [];
  availabilityByDay = new Map<number, { start: string; end: string; start2?: string; end2?: string; split: boolean }>();
  availabilityDays = [
    { key: 'MONDAY', label: 'Lunes' },
    { key: 'TUESDAY', label: 'Martes' },
    { key: 'WEDNESDAY', label: 'Miércoles' },
    { key: 'THURSDAY', label: 'Jueves' },
    { key: 'FRIDAY', label: 'Viernes' },
    { key: 'SATURDAY', label: 'Sábado' },
    { key: 'SUNDAY', label: 'Domingo' },
  ];
  availabilityForm: Record<string, { start: string; end: string; start2: string; end2: string; split: boolean }> = {
    MONDAY: { start: '', end: '', start2: '', end2: '', split: false },
    TUESDAY: { start: '', end: '', start2: '', end2: '', split: false },
    WEDNESDAY: { start: '', end: '', start2: '', end2: '', split: false },
    THURSDAY: { start: '', end: '', start2: '', end2: '', split: false },
    FRIDAY: { start: '', end: '', start2: '', end2: '', split: false },
    SATURDAY: { start: '', end: '', start2: '', end2: '', split: false },
    SUNDAY: { start: '', end: '', start2: '', end2: '', split: false },
  };
  selectedEventId: string | null = null;
  calendarEvents: Array<{
    id: string;
    title: string;
    start: Date;
    end?: Date;
    allDay?: boolean;
    color?: string;
    textColor?: string;
    extendedProps?: {
      shortTitle?: string;
      clientName?: string;
      clientPhone?: string;
    };
  }> = [];

  calendarOptions: CalendarOptions = {
    plugins: [timeGridPlugin, dayGridPlugin, interactionPlugin],
    initialView: this.getResponsiveView(),
    locale: esLocale,
    views: {
      threeDay: {
        type: 'timeGrid',
        duration: { days: 3 },
        buttonText: '3 días'
      }
    },
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,threeDay,timeGridWeek,timeGridDay'
    },
    buttonText: {
      today: 'hoy',
      month: 'mes',
      week: 'semana',
      day: 'día',
    },
    allDaySlot: false,
    nowIndicator: true,
    slotDuration: '00:15:00',
    slotEventOverlap: false,
    height: 'auto',
    displayEventTime: false,
    dayHeaderFormat: { weekday: 'short', day: 'numeric' },
    slotLabelFormat: { hour: 'numeric', minute: '2-digit', hour12: false },
    dayMaxEventRows: 3,
    events: [] as any[],
    windowResize: () => {
      this.applyResponsiveView();
    },
    eventClick: (info) => {
      const id = info.event.id;
      const start = info.event.start;
      const date = start ? start.toISOString().slice(0, 10) : null;
      this.selectedEventId = id;
      this.buildEvents();
      this.router.navigate(['/admin'], {
        queryParams: { appt: id, date: date ?? undefined }
      });
    },
    eventContent: (arg: any) => {
      const viewType = arg.view?.type || '';
      const isMonth = viewType === 'dayGridMonth';
      const isDay = viewType === 'timeGridDay';
      const service = isMonth
        ? arg.event.extendedProps?.shortTitle || arg.event.title
        : arg.event.title;
      const clientName = arg.event.extendedProps?.clientName || 'Cliente';
      const clientPhone = arg.event.extendedProps?.clientPhone;
      const clientLine = clientPhone ? `${clientName} · ${clientPhone}` : clientName;
      if (isMonth) {
        return {
          html: `
            <div style="font-size:11px; line-height:1.1; font-weight:600;">
              ${service}
            </div>
          `
        };
      }
      if (!isDay) {
        return {
          html: `
            <div style="font-size:12px; line-height:1.2;">
              <div style="font-weight:600;">${service}</div>
            </div>
          `
        };
      }
      return {
        html: `
          <div style="font-size:12px; line-height:1.2;">
            <div style="font-weight:600;">${service}</div>
            <div style="opacity:0.9;">${clientLine}</div>
          </div>
        `
      };
    }
  };

  ngOnInit() {
    this.ensureAvailabilityForm();
    this.loadAvailability();
    this.loadBarbers();
  }

  ngAfterViewInit() {
    this.applyResponsiveView();
  }

  private today(): string {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  private loadBarbers() {
    this.barberService.getByBusiness(this.businessId).subscribe({
      next: (res) => {
        this.barbers = res ?? [];
        this.loadDay();
      },
      error: () => {
        this.errorMsg = 'No se pudieron cargar los profesionales';
        this.loading = false;
      }
    });
  }

  private loadAvailability() {
    this.availabilityService.getAvailability(this.businessId).pipe(
      catchError(() => of([] as AvailabilityItem[]))
    ).subscribe((res) => {
      this.ensureAvailabilityForm();
      this.availabilityItems = Array.isArray(res) ? res : [];
      this.availabilityByDay.clear();
      this.availabilityItems.forEach((item) => {
        const dayIndex = this.mapDayOfWeek(item.dayOfWeek);
        if (dayIndex !== null) {
          const dayKey = this.mapDayKey(item.dayOfWeek);
          if (dayKey) {
            this.availabilityForm[dayKey] = {
              start: this.normalizeTime(item.startTime),
              end: this.normalizeTime(item.endTime),
              start2: item.startTime2 ? this.normalizeTime(item.startTime2) : '',
              end2: item.endTime2 ? this.normalizeTime(item.endTime2) : '',
              split: Boolean(item.startTime2 && item.endTime2)
            };
          }
          const baseStart = this.normalizeTime(item.startTime);
          const baseEnd = this.normalizeTime(item.endTime);
          const secondStart = item.startTime2 ? this.normalizeTime(item.startTime2) : '';
          const secondEnd = item.endTime2 ? this.normalizeTime(item.endTime2) : '';
          const split = Boolean(item.startTime2 && item.endTime2);
          const start = split && secondStart ? this.minTime(baseStart, secondStart) : baseStart;
          const end = split && secondEnd ? this.maxTime(baseEnd, secondEnd) : baseEnd;
          this.availabilityByDay.set(dayIndex, { start, end, start2: secondStart, end2: secondEnd, split });
        }
      });
      this.availabilityLoaded = true;
      this.applyHoursForDate(this.date);
    });
  }

  saveAvailability() {
    this.availabilitySaving = true;
    this.availabilityError = '';

    const requests = this.availabilityDays
      .map(day => {
        const entry = this.availabilityForm[day.key];
        if (!entry?.start || !entry?.end) return null;
        if (entry.split && (!entry.start2 || !entry.end2)) return null;
        return this.availabilityService.setAvailability({
          businessId: this.businessId,
          dayOfWeek: day.key,
          startTime: entry.start,
          endTime: entry.end,
          startTime2: entry.split ? entry.start2 : null,
          endTime2: entry.split ? entry.end2 : null
        });
      })
      .filter(Boolean) as any[];

    if (requests.length === 0) {
      this.availabilitySaving = false;
      return;
    }

    forkJoin(requests).subscribe({
      next: () => {
        this.availabilitySaving = false;
        this.loadAvailability();
      },
      error: (err) => {
        this.availabilityError = err?.error?.message ?? 'Error guardando horarios';
        this.availabilitySaving = false;
      }
    });
  }

  loadDay() {
    this.loading = true;
    this.errorMsg = '';
    this.appointments = [];

    this.applyHoursForDate(this.date, () => {
      const range = this.weekRange(this.date);
      this.calendarService.getCalendar(
        this.businessId,
        range.from,
        range.to,
        this.selectedBarberId ?? undefined
      ).subscribe({
        next: (res) => {
          this.appointments = res ?? [];
          this.buildEvents();
          this.loading = false;
        },
        error: () => {
          this.errorMsg = 'No se pudieron cargar las reservas';
          this.loading = false;
        }
      });
    });
  }

  private buildEvents() {
    this.calendarEvents = (this.appointments ?? []).map((a, index) => {
      const title = `${a.serviceName} – ${a.barberName ?? 'Profesional'}`;
      const start = this.combineDateTime(a.date, a.startTime);
      let end = this.combineDateTime(a.date, a.endTime);
      if (end.getTime() <= start.getTime()) {
        end = new Date(start.getTime() + 30 * 60 * 1000);
      }
      const color = this.colorByIndex(index);
      const isSelected = this.selectedEventId === String(a.id);
      return {
        id: String(a.id),
        title,
        start,
        end,
        allDay: false,
        color,
        textColor: this.textColorByColor(color),
        classNames: this.selectedEventId
          ? (isSelected ? ['fc-selected-event'] : ['fc-dim-event'])
          : [],
        extendedProps: {
          shortTitle: a.serviceName,
          clientName: a.clientName,
          clientPhone: a.clientPhone
        }
      };
    });

    this.calendarOptions = {
      ...this.calendarOptions,
      events: this.calendarEvents
    };
  }

  private palettes = [
    ['#0f766e', '#14b8a6', '#06b6d4', '#f97316', '#1e293b'],
    ['#2563eb', '#4f46e5', '#0ea5e9', '#22c55e', '#f59e0b']
  ];

  private colorByIndex(index: number): string {
    const palette = this.palettes[index % this.palettes.length];
    const colorIndex = Math.floor(index / this.palettes.length) % palette.length;
    return palette[colorIndex];
  }

  private textColorByColor(hex: string): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return '#ffffff';
    const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return lum > 0.7 ? '#111827' : '#ffffff';
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return null;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return { r, g, b };
  }

  private combineDateTime(date: string, time: string): Date {
    const [year, month, day] = date.split('-').map(Number);
    const cleanTime = (time || '').split('.')[0];
    const parts = cleanTime.split(':').map(Number);
    const hour = parts[0] ?? 0;
    const minute = parts[1] ?? 0;
    const second = parts[2] ?? 0;
    return new Date(year, (month ?? 1) - 1, day ?? 1, hour, minute, second);
  }

  private weekRange(date: string): { from: string; to: string } {
    const d = new Date(date + 'T00:00:00');
    const day = d.getDay();
    const diffToMonday = (day + 6) % 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
      from: this.formatDate(monday),
      to: this.formatDate(sunday)
    };
  }

  private formatDate(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  private isMobile(): boolean {
    return window.innerWidth < 768;
  }

  private isLandscape(): boolean {
    return window.matchMedia('(orientation: landscape)').matches;
  }

  private getResponsiveView(): string {
    if (!this.isMobile()) return 'dayGridMonth';
    return this.isLandscape() ? 'timeGridWeek' : 'threeDay';
  }

  private applyResponsiveView() {
    const api = this.calendarComponent?.getApi();
    if (!api) return;
    const desired = this.getResponsiveView();
    if (api.view.type !== desired) {
      api.changeView(desired);
    }
  }

  private applyHoursForDate(date: string, done?: () => void) {
    const base = this.getAvailabilityForDate(date);
    if (base) {
      this.setCalendarHours(base.start, base.end);
    }

    this.availabilityService.getException(this.businessId, date).pipe(
      catchError(() => of(null as AvailabilityException | null))
    ).subscribe((ex) => {
      if (ex) {
        if (ex.closed) {
          this.setCalendarHours('00:00:00', '00:00:00');
        } else if (ex.startTime && ex.endTime) {
          this.setCalendarHours(
            this.normalizeTime(ex.startTime),
            this.normalizeTime(ex.endTime)
          );
        }
      }
      done?.();
    });
  }

  private setCalendarHours(start: string, end: string) {
    this.calendarOptions = {
      ...this.calendarOptions,
      slotMinTime: start,
      slotMaxTime: end
    };
  }

  private getAvailabilityForDate(date: string) {
    const d = new Date(`${date}T00:00:00`);
    if (isNaN(d.getTime())) return null;
    const dayIndex = d.getDay();
    return this.availabilityByDay.get(dayIndex) || null;
  }

  private mapDayOfWeek(value: number | string): number | null {
    if (typeof value === 'number') {
      if (value >= 1 && value <= 7) return value % 7;
      if (value >= 0 && value <= 6) return value;
      return null;
    }
    const map: Record<string, number> = {
      SUNDAY: 0,
      MONDAY: 1,
      TUESDAY: 2,
      WEDNESDAY: 3,
      THURSDAY: 4,
      FRIDAY: 5,
      SATURDAY: 6
    };
    return map[value.toUpperCase()] ?? null;
  }

  private mapDayKey(value: number | string): string | null {
    if (typeof value === 'number') {
      const map = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
      if (value >= 1 && value <= 7) return map[value % 7] ?? null;
      return map[value] ?? null;
    }
    return value.toUpperCase();
  }

  private ensureAvailabilityForm() {
    this.availabilityDays.forEach(day => {
      if (!this.availabilityForm[day.key]) {
        this.availabilityForm[day.key] = { start: '', end: '', start2: '', end2: '', split: false };
      }
    });
  }

  private minTime(a: string, b: string): string {
    return a <= b ? a : b;
  }

  private maxTime(a: string, b: string): string {
    return a >= b ? a : b;
  }

  private normalizeTime(value: string): string {
    if (!value) return '00:00:00';
    if (value.length === 5) return `${value}:00`;
    return value;
  }
}
