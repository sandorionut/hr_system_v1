import dayjs from 'dayjs';

export interface ParsedTime {
  hours: number;
  minutes: number;
  seconds: number;
}

export class TimeFormatter {
  static parseTimeOnly(timeStr: string): ParsedTime {
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    const seconds = parseFloat(parts[2] || '0');
    
    return { hours, minutes, seconds: Math.floor(seconds) };
  }

  static formatTime(time?: string | null): string {
    if (!time) return '—';
    
    try {
      const { hours, minutes } = this.parseTimeOnly(time);
      
      const today = new Date();
      const dateTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
      
      if (isNaN(dateTime.getTime())) {
        return 'Invalid Time';
      }
      
      return dayjs(dateTime).format('HH:mm');
    } 
    catch (error) {
      return 'Invalid Time';
    }
  }

  static formatDuration(session: { clockIn: string; clockOut?: string | null; minutesWorked?: number | null }): string {
    if (session.minutesWorked != null && !isNaN(session.minutesWorked)) {
      const h = Math.floor(session.minutesWorked / 60);
      const m = session.minutesWorked % 60;
      return `${h}h ${String(m).padStart(2, '0')}m`;
    }

    if (!session.clockIn) return '—';

    try {
      const { hours: startHours, minutes: startMinutes } = this.parseTimeOnly(session.clockIn);
      
      const today = new Date();
      const startDateTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), startHours, startMinutes);
      
      let endDateTime: Date;
      
      if (session.clockOut) {
        const { hours: endHours, minutes: endMinutes } = this.parseTimeOnly(session.clockOut);
        endDateTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), endHours, endMinutes);
        
        if (endDateTime < startDateTime) {
          endDateTime.setDate(endDateTime.getDate() + 1);
        }
      } 
      else {
        endDateTime = new Date(); 
      }
      
      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        return '—';
      }
      
      const mins = Math.max(0, Math.floor((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60)));
      const h = Math.floor(mins / 60);
      const m = mins % 60;

      return `${h}h ${String(m).padStart(2, '0')}m`;
    } 
    catch (error) {
      return '—';
    }
  }

  static formatDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    
    try {
      const date = dayjs(dateStr);
      
      if (!date.isValid()) {
        return 'Invalid Date';
      }
      
      return date.format('MMM D, YYYY');
    } 
    catch (error) {
      return 'Invalid Date';
    }
  }

  static formatDateForInput(dateStr?: string | null): string {
    if (!dateStr) return '';
    
    try {
      const date = dayjs(dateStr);
      
      if (!date.isValid()) {
        return '';
      }
      
      return date.format('YYYY-MM-DD');
    } 
    catch (error) {
      return '';
    }
  }

  static formatDurationFromHours(hours: number): string {
    const totalMinutes = Math.floor(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    
    if (h === 0) {
      return `${m}m`;
    } 
    else if (m === 0) {
      return `${h}h`;
    } 
    else {
      return `${h}h ${m}m`;
    }
  }
}