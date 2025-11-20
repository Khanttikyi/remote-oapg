import { Injectable } from '@angular/core';


declare var gtag : any;
@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {

  constructor() { }

  trackEvent(eventName: string, eventDetails: string, eventCategory: string) {
    if (eventName === 'page_view') {
      gtag('event', eventName, {
        'event_category': eventCategory, // e.g., 'Page Views'
        'event_label': eventDetails,    // e.g., URL of the page or a descriptive label
        'value': eventDetails // Or whatever value you want to assign for page views
      });
    }
  }

}
