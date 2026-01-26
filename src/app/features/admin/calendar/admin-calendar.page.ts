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
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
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
  private appointmentService = inject(AppointmentService);
  private router = inject(Router);
  private authService = inject(AuthService);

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
  showEventModal = false;
  selectedEvent: AdminCalendarEvent | null = null;
  cancelingEvent = false;
  rescheduleDate = '';
  rescheduleTime = '';
  reschedulingEvent = false;
  rescheduleError = '';
  // Seguridad
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordLoading = false;
  passwordMsg = '';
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
    eventOverlap: false,
    eventDisplay: 'block',
    height: 'auto',
    displayEventTime: false,
    dayHeaderFormat: { weekday: 'short', day: 'numeric' },
    slotLabelFormat: { hour: 'numeric', minute: '2-digit', hour12: false },
    dayMaxEventRows: 3,
    events: [] as any[],
    datesSet: (info) => {
      const from = this.formatDate(new Date(info.start));
      // FullCalendar end is exclusive; go back 1 day for inclusive range
      const end = new Date(info.end);
      end.setDate(end.getDate() - 1);
      const to = this.formatDate(end);
      this.currentRange = { from, to };
      this.loadRange(from, to);
    },
    windowResize: () => {
      this.applyResponsiveView();
    },
    eventClick: (info) => {
      info.jsEvent.preventDefault();
      const id = info.event.id;
      this.selectedEventId = id;
      this.selectedEvent = this.appointments.find(a => String(a.id) === id) ?? null;
      this.rescheduleDate = this.selectedEvent?.date ?? '';
      this.rescheduleTime = this.formatTime(this.selectedEvent?.startTime ?? '');
      this.rescheduleError = '';
      this.showEventModal = true;
      this.buildEvents();
    },
    eventContent: (arg: any) => {
      const viewType = arg.view?.type || '';
      const isMonth = viewType === 'dayGridMonth';
      const isWeek = viewType === 'timeGridWeek' || viewType === 'threeDay';
      const isDay = viewType === 'timeGridDay';
      const service = isMonth
        ? arg.event.extendedProps?.shortTitle || arg.event.title
        : arg.event.title;
      const clientName = arg.event.extendedProps?.clientName || 'Cliente';
      const clientPhone = arg.event.extendedProps?.clientPhone;
      const reason = arg.event.extendedProps?.reason;
      const titleAttr = reason ? `${service} · ${reason}` : service;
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
      if (isWeek) {
        const label = arg.event.extendedProps?.shortTitle || arg.event.title;
        return {
          html: `
            <div class="turnix-event-label" title="${titleAttr}">${label}</div>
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

    const api = this.calendarComponent?.getApi();
    if (api && this.date) {
      api.gotoDate(this.date);
    }

    const range = this.currentRange ?? this.weekRange(this.date);
    this.applyHoursForDate(this.date, () => this.loadRange(range.from, range.to));
  }

  private currentRange: { from: string; to: string } | null = null;

  private loadRange(from: string, to: string) {
    this.calendarService.getCalendar(
      this.businessId,
      from,
      to,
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
  }

  private buildEvents() {
    this.calendarEvents = (this.appointments ?? []).map((a, index) => {
      const title = `${a.serviceName} – ${a.barberName ?? 'Profesional'}`;
      const start = this.combineDateTime(a.date, a.startTime);
      const startMinutes = this.timeToMinutes(a.startTime);
      const endMinutes = this.timeToMinutes(a.endTime);
      let durationMinutes = endMinutes - startMinutes;
      if (!Number.isFinite(durationMinutes) || durationMinutes <= 0 || durationMinutes > 12 * 60) {
        durationMinutes = 30;
      }
      const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
      const color = this.colorByIndex(index);
      const isSelected = this.selectedEventId === String(a.id);
      const statusClass = this.statusEventClass(a.status);
      return {
        id: String(a.id),
        title,
        start,
        end,
        allDay: false,
        color,
        textColor: this.textColorByColor(color),
        classNames: this.selectedEventId
          ? (isSelected ? ['fc-selected-event', statusClass] : ['fc-dim-event', statusClass])
          : [statusClass],
        extendedProps: {
          shortTitle: a.serviceName,
          clientName: a.clientName,
          clientPhone: a.clientPhone,
          reason: a.reason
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
    const fallback = this.getFallbackHours();
    const base = this.getAvailabilityForDate(date);
    if (base) {
      this.setCalendarHours(base.start, base.end);
    } else {
      this.setCalendarHours(fallback.start, fallback.end);
    }

    this.availabilityService.getException(this.businessId, date).pipe(
      catchError(() => of(null as AvailabilityException | null))
    ).subscribe((ex) => {
      if (ex) {
        if (ex.closed) {
          this.setCalendarHours(fallback.start, fallback.end);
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
    const fallback = this.getFallbackHours();
    const normalizedStart = this.normalizeTime(start);
    const normalizedEnd = this.normalizeTime(end);
    const safeStart = !normalizedStart || normalizedStart >= normalizedEnd
      ? fallback.start
      : normalizedStart;
    const safeEnd = !normalizedEnd || normalizedStart >= normalizedEnd
      ? fallback.end
      : normalizedEnd;
    this.calendarOptions = {
      ...this.calendarOptions,
      slotMinTime: safeStart,
      slotMaxTime: safeEnd
    };
  }

  private getAvailabilityForDate(date: string) {
    const d = new Date(`${date}T00:00:00`);
    if (isNaN(d.getTime())) return null;
    const dayIndex = d.getDay();
    return this.availabilityByDay.get(dayIndex) || null;
  }

  private getFallbackHours(): { start: string; end: string } {
    const values = Array.from(this.availabilityByDay.values());
    if (values.length === 0) {
      return { start: '08:00:00', end: '20:00:00' };
    }
    let min = values[0].start;
    let max = values[0].end;
    for (const item of values) {
      min = this.minTime(min, item.start);
      max = this.maxTime(max, item.end);
    }
    return { start: min, end: max };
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

  private timeToMinutes(value: string): number {
    if (!value) return NaN;
    const clean = value.split('.')[0];
    const parts = clean.split(':').map(Number);
    const h = parts[0] ?? 0;
    const m = parts[1] ?? 0;
    return h * 60 + m;
  }

  closeEventModal() {
    this.showEventModal = false;
    this.selectedEvent = null;
    this.selectedEventId = null;
    this.buildEvents();
  }

  statusLabel(status: string) {
    switch (status) {
      case 'RESERVED': return 'Reservado';
      case 'ATTENDED': return 'Atendido';
      case 'CANCELED': return 'Cancelado';
      default: return status;
    }
  }

  statusClass(status: string) {
    switch (status) {
      case 'RESERVED': return 'turnix-badge turnix-badge--info';
      case 'ATTENDED': return 'turnix-badge turnix-badge--success';
      case 'CANCELED': return 'turnix-badge turnix-badge--error';
      default: return 'turnix-badge';
    }
  }

  private statusEventClass(status: string) {
    switch (status) {
      case 'ATTENDED':
        return 'turnix-event--confirmed';
      case 'RESERVED':
        return 'turnix-event--reserved';
      case 'PENDING':
        return 'turnix-event--pending';
      case 'CANCELED':
        return 'turnix-event--canceled';
      default:
        return 'turnix-event--reserved';
    }
  }

  formatTime(value: string) {
    if (!value) return '';
    const parts = value.split(':');
    return `${parts[0] ?? '00'}:${parts[1] ?? '00'}`;
  }

  get canCancelAsBarber(): boolean {
    return this.store.role === 'BARBER';
  }

  cancelSelectedEvent() {
    if (!this.selectedEvent || this.cancelingEvent) return;
    this.cancelingEvent = true;
    const targetId = this.selectedEvent.id;
    this.appointmentService.cancel(targetId).subscribe({
      next: () => {
        this.appointments = this.appointments.map(a =>
          a.id === targetId ? { ...a, status: 'CANCELED' } : a
        );
        this.selectedEvent = this.appointments.find(a => a.id === targetId) ?? this.selectedEvent;
        this.cancelingEvent = false;
        this.buildEvents();
      },
      error: () => {
        this.cancelingEvent = false;
      }
    });
  }

  get canRescheduleAsBarber(): boolean {
    return this.store.role === 'BARBER';
  }

  rescheduleSelectedEvent() {
    if (!this.selectedEvent || this.reschedulingEvent) return;
    if (!this.rescheduleDate || !this.rescheduleTime) {
      this.rescheduleError = 'Completá fecha y hora';
      return;
    }
    this.reschedulingEvent = true;
    this.rescheduleError = '';
    const targetId = this.selectedEvent.id;
    this.appointmentService.reschedule(targetId, {
      date: this.rescheduleDate,
      time: this.rescheduleTime
    }).subscribe({
      next: (updated) => {
        this.appointments = this.appointments.map(a =>
          a.id === targetId
            ? {
                ...a,
                date: updated.date,
                startTime: updated.time,
                endTime: updated.endTime ?? a.endTime,
                status: updated.status
              }
            : a
        );
        this.selectedEvent = this.appointments.find(a => a.id === targetId) ?? this.selectedEvent;
        this.reschedulingEvent = false;
        this.buildEvents();
      },
      error: (err) => {
        this.rescheduleError = err?.error?.message ?? 'No se pudo reprogramar';
        this.reschedulingEvent = false;
      }
    });
  }

  changeOwnPassword() {
    this.passwordMsg = '';
    if (!this.currentPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.passwordMsg = 'Completá todos los campos';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordMsg = 'Las contraseñas no coinciden';
      return;
    }
    this.passwordLoading = true;
    this.authService.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: (res) => {
        this.passwordMsg = res?.message ?? 'Contraseña actualizada';
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordLoading = false;
      },
      error: (err) => {
        this.passwordMsg = err?.error?.message ?? 'No se pudo actualizar la contraseña';
        this.passwordLoading = false;
      }
    });
  }
}
