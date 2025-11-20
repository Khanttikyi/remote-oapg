import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService, UtilService } from 'src/app/shared/services';
import { noWhiteSpace } from 'src/app/utility/must-match.validator';
import { environment } from 'src/environments/environment';
import { AgentService } from '../../services/agent.service';
import { PropertyService } from 'src/app/builder/services/property.service';

@Component({
  selector: 'app-schedule',
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.scss'],
})
export class ScheduleComponent implements OnInit {
  public MEDIA_URL = environment.MEDIA_BUCKET;
  public USER_IMAGE_PATH = environment.USER_IMAGE_PATH;
  active: any = 1;
  property_id: any;
  meeting_type: any = 1;
  page: number = 1;
  record_per_page: number = 10;
  totalItems: number = 0;
  upcoming_page: number = 1;
  upcoming_record_per_page: number = 10;
  upcoming_total_items: number = 0;
  previous_page: number = 1;
  previous_record_per_page: number = 10;
  previous_total_items: number = 0;
  notes: any = [];
  upcoming_meetings: any = [];
  previous_meetings: any = [];
  ac_status: any = [];
  noteForm: FormGroup;
  isNextFollowupDate: boolean = false;
  user_type: any;
  submitted: boolean = false;
  meetingForm: FormGroup;
  meeting_submitted: boolean = false;
  timezones: any = [];
  userInfo: any = this.commonSrvc.getFromLocal('currentUser');
  property_name: any;
  selectedParticipantIds: number[] = [];
  participants: { id: number; name: string; key: string }[] = [];
  propertyDetails: any;
  project_id: any;
  constructor(
    public commonSrvc: CommonService,
    private agentSrvc: AgentService,
    private util: UtilService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private propertyService: PropertyService
  ) {
    this.noteForm = this.fb.group({
      user_id: [''],
      note: [
        '',
        [Validators.required, Validators.maxLength(1000), noWhiteSpace],
      ],
      property_id: [''],
      next_follow_up_date: [''],
      follow_up_start_time: [''],
      level_id: [''],
    });

    this.meetingForm = this.fb.group(
      {
        user_id: [''],
        property_id: [''],
        title: [
          '',
          [Validators.required, Validators.maxLength(50), noWhiteSpace],
        ],
        agenda: [
          '',
          [Validators.required, Validators.maxLength(500), noWhiteSpace],
        ],
        meeting_date: ['', [Validators.required]],
        start_time: ['', [Validators.required]],
        end_time: ['', [Validators.required]],
        medium: ['1'],
        timezone_id: ['', [Validators.required]],
        participants: [[Validators.required]],
      },
      { validators: this.meetingDateAndTimeValidator }
    );

    this.meetingForm.get('meeting_date')?.valueChanges.subscribe(() => {
      this.updateTimeValidators();
    });
    this.meetingForm.get('start_time')?.valueChanges.subscribe(() => {
      this.updateTimeValidators();
    });
    this.meetingForm.get('end_time')?.valueChanges.subscribe(() => {
      this.updateTimeValidators();
    });
    this.noteForm.get('next_follow_up_date')?.valueChanges.subscribe(() => {
      this.updateNoteDateTimeValidators();
    });
    this.noteForm.get('follow_up_start_time')?.valueChanges.subscribe(() => {
      this.updateNoteDateTimeValidators();
    });

    this.route.params.subscribe((params) => {
      console.log('params', params);
      if (
        params['property_id'] &&
        params['project_id'] &&
        params['property_name']
      ) {
        this.property_name = decodeURIComponent(params['property_name']);
        this.property_id = parseInt(params['property_id']);
        this.project_id = parseInt(params['project_id']);
        this.f['property_id'].setValue(this.property_id);
        this.mf['property_id'].setValue(this.property_id);
      }
    });
  }

  get f(): { [key: string]: AbstractControl } {
    return this.noteForm.controls;
  }

  get mf(): { [key: string]: AbstractControl } {
    return this.meetingForm.controls;
  }

  updateTimeValidators() {
    const meetingDate = this.meetingForm.get('meeting_date')?.value;
    const startTime = this.meetingForm.get('start_time');
    const endTime = this.meetingForm.get('end_time');

    if (meetingDate && startTime?.value && endTime?.value) {
      const now = new Date();
      const selectedDate = new Date(meetingDate);
      const [startHour, startMinute] = startTime.value.split(':').map(Number);
      const [endHour, endMinute] = endTime.value.split(':').map(Number);

      // Validate meeting date
      if (selectedDate.setHours(0, 0, 0, 0) < now.setHours(0, 0, 0, 0)) {
        this.meetingForm
          .get('meeting_date')
          ?.setErrors({ pastMeetingDate: true });
      } else {
        this.meetingForm.get('meeting_date')?.setErrors(null);
      }

      // Validate start time
      if (selectedDate.toDateString() === now.toDateString()) {
        const meetingStartTime = new Date(selectedDate);
        meetingStartTime.setHours(startHour, startMinute, 0);
        if (meetingStartTime < now) {
          startTime?.setErrors({ invalidStartTime: true });
        } else {
          startTime?.setErrors(null);
        }
      }

      // Validate end time
      const meetingEndTime = new Date(selectedDate);
      meetingEndTime.setHours(endHour, endMinute, 0);
      const meetingStartTime = new Date(selectedDate);
      meetingStartTime.setHours(startHour, startMinute, 0);
      if (meetingEndTime <= meetingStartTime) {
        endTime?.setErrors({ invalidEndTime: true });
      } else {
        endTime?.setErrors(null);
      }
    } else {
      if (!startTime?.value) {
        startTime?.setErrors({ required: true });
      }
      if (!endTime?.value) {
        endTime?.setErrors({ required: true });
      }
    }
  }

  meetingDateAndTimeValidator: ValidatorFn = (
    group: AbstractControl
  ): ValidationErrors | null => {
    const meetingDate = group.get('meeting_date')?.value;
    const startTime = group.get('start_time')?.value;
    const endTime = group.get('end_time')?.value;

    if (!meetingDate || !startTime || !endTime) {
      return null; // Return null if any of the fields are not filled
    }

    const now = new Date();
    const selectedDate = new Date(meetingDate);
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    // Validate that the meeting date is not in the past
    if (selectedDate < now) {
      return { pastMeetingDate: true };
    }

    // Create date objects for start and end times based on the meeting date
    const selectedStartTime = new Date(selectedDate);
    selectedStartTime.setHours(startHours, startMinutes, 0, 0);

    const selectedEndTime = new Date(selectedDate);
    selectedEndTime.setHours(endHours, endMinutes, 0, 0);

    // Validate that the start time is not in the past
    if (selectedStartTime < now) {
      return { invalidStartTime: true };
    }

    // Validate that the end time is not earlier than the start time
    if (selectedEndTime <= selectedStartTime) {
      return { invalidEndTime: true };
    }

    return null; // If all validations pass, return null
  };

  changeNextFollowup(ev: any) {
    this.isNextFollowupDate = ev.target.checked;
    const followUpDate = this.f['next_follow_up_date'];
    const followUpTime = this.f['follow_up_start_time'];
    console.log(this.isNextFollowupDate);

    if (this.isNextFollowupDate) {
      followUpDate.setValidators([Validators.required]);
      followUpTime.setValidators([Validators.required]);
    } else {
      followUpDate.setValue('');
      followUpTime.setValue('');
      followUpDate.clearValidators();
      followUpTime.clearValidators();
    }

    followUpDate.updateValueAndValidity();
    followUpTime.updateValueAndValidity();
  }

  updateNoteDateTimeValidators() {
    const followUpDateControl = this.noteForm.get('next_follow_up_date');
    const startTimeControl = this.noteForm.get('follow_up_start_time');
    const followUpDate = followUpDateControl?.value;
    const startTime = startTimeControl?.value;

    if (!followUpDate || !startTime) {
      return; // If either date or time is missing, exit the function
    }

    const currentDate = new Date();
    const selectedDate = new Date(followUpDate);
    const [startHour, startMinute] = startTime.split(':').map(Number);

    // Check if the selected date is in the past
    if (selectedDate.setHours(0, 0, 0, 0) < currentDate.setHours(0, 0, 0, 0)) {
      followUpDateControl?.setErrors({ invalidDate: true });
    } else {
      followUpDateControl?.setErrors(null);
    }

    // Validate start time only if the selected date is today
    if (selectedDate.toDateString() === currentDate.toDateString()) {
      const selectedStartTime = new Date(selectedDate);
      selectedStartTime.setHours(startHour, startMinute, 0, 0);

      if (selectedStartTime < currentDate) {
        startTimeControl?.setErrors({ invalidTime: true });
      } else {
        startTimeControl?.setErrors(null);
      }
    } else {
      // Clear errors if the start time field is empty
      if (!startTime) {
        startTimeControl?.setErrors({ required: true });
      } else {
        startTimeControl?.setErrors(null);
      }
    }
  }

  navChange(event: any) {
    this.active = event.nextId;
    this.reset();

    switch (this.active) {
      case 1:
        // No operations specified for active == 1
        break;
      case 2:
        this.loadMeetings();
        break;
      case 3:
        this.loadNotesAndStatus();
        break;
      default:
        console.error('Unexpected active tab:', this.active);
        break;
    }
  }

  private loadMeetings() {
    forkJoin([
      this.agentSrvc.getUpcomingMeetings(
        this.upcoming_page,
        this.upcoming_record_per_page,
        this.property_id
      ),
      this.agentSrvc.getPreviousMeetings(
        this.previous_page,
        this.previous_record_per_page,
        this.property_id
      ),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([upcomingRes, previousRes]) => {
        if (upcomingRes.status === 200) {
          this.upcoming_meetings = upcomingRes.data.results;
          this.upcoming_total_items = upcomingRes.data.totalItems;
        }
        if (previousRes.status === 200) {
          this.previous_meetings = previousRes.data.results;
          this.previous_total_items = previousRes.data.totalItems;
        }
      });
  }

  private loadNotesAndStatus() {
    forkJoin([
      this.agentSrvc.getNotes(
        this.page,
        this.record_per_page,
        this.property_id
      ),
      this.agentSrvc.getAccountStatusList(),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([notesRes, statusRes]) => {
        if (notesRes.status === 200) {
          this.notes = notesRes.data.results;
          this.totalItems = notesRes.data.totalItems;
        }
        if (statusRes.status === 200) {
          this.ac_status = statusRes.data;
          this.ac_status.unshift({
            id: '',
            status_name: 'Select Status',
          });
        }
      });
  }

  reset() {
    this.page = 1;
    this.totalItems = 0;
    this.notes = [];
    this.upcoming_page = 1;
    this.upcoming_total_items = 0;
    this.previous_page = 1;
    this.previous_total_items = 0;
    this.isNextFollowupDate = false;
    this.submitted = false;
    this.meeting_submitted = false;
    this.noteForm.reset({
      property_id: this.f['property_id']?.value,
      level_id: '',
      user_id: '',
    });
    this.meetingForm.reset({
      property_id: this.f['property_id']?.value,
      user_id: '',
      timezone_id: '',
      medium: '1',
    });
    this.f['next_follow_up_date'].clearValidators();
    this.f['follow_up_start_time'].clearValidators();
    this.f['next_follow_up_date'].updateValueAndValidity();
    this.f['follow_up_start_time'].updateValueAndValidity();
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    forkJoin([
      this.agentSrvc.getParticipants(this.property_id),
      this.agentSrvc.getTimezones(),
      this.propertyService.getPropertyDetails(
        this.property_id,
        this.project_id,
        this.commonSrvc.getFromLocal('property_category'),
        this.commonSrvc.lat,
        this.commonSrvc.long,
        this.commonSrvc.device_type
      ),
    ])
      .pipe(catchError((error) => this.commonSrvc.handleError(error)))
      .subscribe(([participantRes, timezonesRes, propertyRes]) => {
        if (participantRes.status == 200 && participantRes.data) {
          if (participantRes.data.length) {
            this.participants = participantRes.data
              .filter((item: any) => {
                const key = Object.keys(item)[0];
                return item[key] !== null;
              })
              .map((item: any) => {
                const key = Object.keys(item)[0];
                return {
                  id: `${item[key].id}`,
                  name: `${item[key].name}`,
                  key: key,
                };
              });
            console.log('participants***', this.participants);
          }
        }
        if (timezonesRes.status == 200 && timezonesRes.data) {
          this.timezones = timezonesRes.data;
          this.timezones.unshift({
            id: '',
            identifier: 'Select Timezone',
          });
        }
        if (propertyRes && propertyRes.status == 200 && propertyRes.data) {
          this.propertyDetails = propertyRes.data;
        }
      });
  }

  getTimezones() {
    this.agentSrvc.getTimezones().subscribe({
      next: (res) => {
        if (res.status == 200 && res.data) {
          this.timezones = res.data;
          this.timezones.unshift({
            id: '',
            identifier: 'Select Timezone',
          });
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }

  getUpcomingMeetings() {
    this.agentSrvc
      .getUpcomingMeetings(
        this.upcoming_page,
        this.upcoming_record_per_page,
        this.property_id
      )
      .subscribe({
        next: (res) => {
          console.log(res);
          if (res.status == 200) {
            this.upcoming_meetings = res.data.results;
            this.upcoming_total_items = res.data.totalItems;
          }
        },
        error(err) {
          console.log(err);
        },
      });
  }

  getPreviousMeetings() {
    this.agentSrvc
      .getPreviousMeetings(
        this.previous_page,
        this.previous_record_per_page,
        this.property_id
      )
      .subscribe({
        next: (res) => {
          console.log(res);
          if (res.status == 200) {
            this.previous_meetings = res.data.results;
            this.previous_total_items = res.data.totalItems;
          }
        },
        error(err) {
          console.log(err);
        },
      });
  }

  getNotes() {
    this.agentSrvc
      .getNotes(this.page, this.record_per_page, this.property_id)
      .subscribe({
        next: (res) => {
          console.log(res);
          if (res.status == 200) {
            this.notes = res.data.results;
            this.totalItems = res.data.totalItems;
          }
        },
        error(err) {
          console.log(err);
        },
      });
  }

  loadPage(page: number, meeting_type: any = '') {
    if (this.active == 1) {
    } else if (this.active == 2) {
      if (meeting_type == 'upcoming') {
        this.upcoming_page = page;
        this.getUpcomingMeetings();
        document.getElementById('upcoming_meet')!.scrollIntoView();
      } else {
        this.previous_page = page;
        this.getPreviousMeetings();
        document.getElementById('previous_meet')!.scrollIntoView();
      }
    } else if (this.active == 3) {
      this.page = page;
      this.getNotes();
      document.getElementById('notes')!.scrollIntoView();
    }
  }

  addNote() {
    this.submitted = true;
    if (this.noteForm.status == 'INVALID') {
      return;
    }
    if (this.isNextFollowupDate) {
      this.f['next_follow_up_date'].setValue(
        this.formatDate(this.f['next_follow_up_date'].value)
      );
    }
    this.agentSrvc.addNotes(this.noteForm.getRawValue()).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.reset();
          this.getNotes();
          document.getElementById('notes')!.scrollIntoView();
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }

  scheduleMeeting() {
    console.log(this.meetingForm);
    this.meeting_submitted = true;
    this.mf['participants'].setValue(this.selectedParticipantIds);
    if (this.meetingForm.status == 'INVALID') {
      return;
    }
    this.mf['meeting_date'].setValue(
      this.formatDate(this.mf['meeting_date'].value)
    );
    this.agentSrvc.scheduleMeeting(this.meetingForm.getRawValue()).subscribe({
      next: (res) => {
        if (res.status == 200) {
          this.reset();
        }
      },
      error(err) {
        console.log(err);
      },
    });
  }

  onCheckboxChange(event: any, participantId: number) {
    if (event.target.checked) {
      this.selectedParticipantIds.push(participantId);
    } else {
      this.selectedParticipantIds = this.selectedParticipantIds.filter(
        (id) => id !== participantId
      );
    }
  }

  formatDate(dateInput: Date): string {
    const date = new Date(dateInput);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  getParticipantNames(participants: any) {
    if (participants && participants.length) {
      return participants.map((p: any) => p.participant_name).join(', ');
    }
    return '';
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(
      () => {
        this.util.showSuccess('Link copied to clipboard!');
      },
      (err) => {
        this.util.showError('Failed to copy the link.');
      }
    );
  }
}
