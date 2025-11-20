import { Component, OnInit } from '@angular/core';
import { CalendarOptions, EventApi, EventInput } from '@fullcalendar/core'; // useful for typechecking
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss']
})
export class CalendarComponent implements OnInit {
  currentDate = new Date();
  startDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
  endDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
  currentEvents: EventInput[] = []; // Initialize with empty array
  calendarOptions: CalendarOptions = {
    initialView: 'dayGridMonth',
    plugins: [
      interactionPlugin,
      dayGridPlugin,
      timeGridPlugin,
      // listPlugin,
    ],
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: '',
    },
    height: 'auto',
    eventBackgroundColor: '#008000',
    datesSet: this.handleDatesSet.bind(this)
  };
  
  constructor(public commonSrvc: CommonService) {}

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  ngOnInit() {
    this.getEvents(this.formatDate(this.startDate), this.formatDate(this.endDate));
  }

  handleDatesSet(arg: any) {
    const view = arg.view;
    const startDate = new Date(view.currentStart.getFullYear(), view.currentStart.getMonth(), 1);
    const endDate = new Date(view.currentStart.getFullYear(), view.currentStart.getMonth() + 1, 0);
  
    // Log the start and end dates to ensure they are correct
    console.log('Start Date:', startDate);
    console.log('End Date:', endDate);
  
    // Fetch events for the new date range
    this.getEvents(this.formatDate(startDate), this.formatDate(endDate));
  }

  getEvents(startDate: any, endDate: any) {
    this.commonSrvc.getCalendarData(startDate, endDate).subscribe({
      next: (res) => {
        if (res.status == 200 && res.data && res.data.rows) {
          const events = res.data.rows.map((row: any) => ({
            id: row.id.toString(),
            title: row.title,
            start: `${row.meeting_date}`,
            end: `${row.meeting_date}`,
            extendedProps: {
              participants: row.participants,
              meeting_link: row.meeting_link,
              start_time: row.start_time,
              end_time: row.end_time,
              timezone: row.timezone.identifier,
            },
          }));
          this.calendarOptions.events = events;
          // Bind the event rendering function
          this.calendarOptions.eventContent = this.eventRenderFunction.bind(this);
          this.calendarOptions.dayMaxEventRows = 3;
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }

  eventRenderFunction(info: { event: EventApi }) {
    const event = info.event;
    const eventTitle = event.title || 'No Title';
    const participants = event.extendedProps['participants'] || [];
    const startTime = this.formatTime(event.extendedProps['start_time']);
    const endTime = this.formatTime(event.extendedProps['end_time']);
    const meetingLink = event.extendedProps['meeting_link'] || '';

    let content = `<div><strong>Title:</strong> ${eventTitle}</div>`;
    if (participants.length > 0) {
      const participantNames = participants.map((p: any) => p.participant_name).join(', ');
      content += `<div><strong>Participants:</strong> ${participantNames}</div>`;
    }
    content += `<div><strong>From:</strong> ${startTime} <strong>To:</strong> ${endTime}</div>`;
    if (meetingLink != '') {
      content += `<div><strong>Meeting URL:</strong> <a href="${meetingLink}" target="_blank">Join Meeting</a></div>`;
    }

    return { html: content };
  }

  formatTime(timeString: string): string {
    if (!timeString) return '';
    const [hours, minutes, seconds] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12; // convert 0:00 to 12:00 AM
    return `${formattedHour}:${minutes} ${ampm}`;
  }
  
}
