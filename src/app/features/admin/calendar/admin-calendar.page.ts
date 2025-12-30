import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BarberService, BarberDTO } from '../../../core/services/barber.service';
import { AuthStore } from '../../../core/auth/auth.store';
import { FullCalendarModule } from '@fullcalendar/angular';
import timeGridPlugin from '@fullcalendar/timegrid';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { AdminCalendarService, AdminCalendarEvent } from '../../../core/services/admin-calendar.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, FullCalendarModule],
  templateUrl: './admin-calendar.page.html',
})
export class AdminCalendarPage {
  private calendarService = inject(AdminCalendarService);
  private barberService = inject(BarberService);
  private store = inject(AuthStore);

  businessId = this.store.businessId ?? 1;
  date = this.today();

  barbers: BarberDTO[] = [];
  selectedBarberId: number | null = null;

  loading = false;
  errorMsg = '';

  appointments: AdminCalendarEvent[] = [];
  calendarEvents: Array<{
    id: string;
    title: string;
    start: string;
    end?: string;
    color?: string;
    textColor?: string;
    extendedProps?: {
      shortTitle?: string;
      clientName?: string;
      clientPhone?: string;
    };
  }> = [];

  calendarOptions = {
    plugins: [timeGridPlugin, dayGridPlugin, interactionPlugin],
    initialView: this.isMobile() ? 'timeGridDay' : 'dayGridMonth',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    allDaySlot: false,
    nowIndicator: true,
    slotDuration: '00:15:00',
    slotEventOverlap: false,
    height: 'auto',
    displayEventTime: false,
    dayMaxEventRows: 3,
    events: [] as any[],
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
    this.loadBarbers();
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
        this.errorMsg = 'No se pudieron cargar los barberos';
        this.loading = false;
      }
    });
  }

  loadDay() {
    this.loading = true;
    this.errorMsg = '';
    this.appointments = [];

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
        this.errorMsg = 'No se pudieron cargar los turnos';
        this.loading = false;
      }
    });
  }

  private buildEvents() {
    this.calendarEvents = (this.appointments ?? []).map(a => {
      const title = `${a.serviceName} – ${a.barberName ?? 'Barbero'}`;
      const start = this.combineDateTime(a.date, a.startTime);
      const end = this.combineDateTime(a.date, a.endTime);
      return {
        id: String(a.id),
        title,
        start,
        end,
        color: this.colorByStatus(a.status),
        textColor: this.textColorByStatus(a.status),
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

  private colorByStatus(status: AdminCalendarEvent['status']) {
    if (status === 'CANCELED') return '#98c1d9';
    if (status === 'ATTENDED') return '#293241';
    if (status === 'RESERVED') return '#3d5a80';
    return '#ee6c4d';
  }

  private textColorByStatus(status: AdminCalendarEvent['status']) {
    if (status === 'CANCELED') return '#1f2937';
    return '#ffffff';
  }

  private combineDateTime(date: string, time: string): string {
    return `${date}T${time}`;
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
}
