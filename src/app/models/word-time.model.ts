export class WordTime {
  public weekDay = '';
  public hour = '';
  public minute = '';
  public preposition = '';
  public period = '';

  constructor(public readonly currentTime = new Date()) {
    this.hour = this.getHoursInWords();
    this.minute = this.getMinutesInWords();
    this.preposition = this.getPreposition();
    this.period = this.getTimePeriod();
    this.weekDay = this.getWeekdayInWords();
  }

  private getHoursInWords(): string {
    let hour = this.currentTime.getHours();
    const minute = this.currentTime.getMinutes();
    if (hour === 0 && minute === 0) {
      return 'midnight';
    } else if (hour === 12 && minute === 0) {
      return 'high noon';
    } else {
      hour = minute > 32 ? hour + 1 : hour;
      hour = hour % 12 || 12;
      switch (hour) {
        case 1:
          return 'one';
        case 2:
          return 'two';
        case 3:
          return 'three';
        case 4:
          return 'four';
        case 5:
          return 'five';
        case 6:
          return 'six';
        case 7:
          return 'seven';
        case 8:
          return 'eight';
        case 9:
          return 'nine';
        case 10:
          return 'ten';
        case 11:
          return 'eleven';
        case 12:
          return 'twelve';
        default:
          return '';
      }
    }
  }

  private getMinutesInWords(): string {
    const roundedMinute = Math.round(this.currentTime.getMinutes() / 5) * 5;
    switch (roundedMinute) {
      case 5:
        return 'five past';
      case 10:
        return 'ten past';
      case 15:
        return 'quarter past';
      case 20:
        return 'twenty past';
      case 25:
        return 'twenty-five past';
      case 30:
        return 'half past';
      case 35:
        return 'twenty-five to';
      case 40:
        return 'twenty to';
      case 45:
        return 'quarter to';
      case 50:
        return 'ten to';
      case 55:
        return 'five to';
      default:
        return '';
    }
  }

  private getWeekdayInWords(): string {
    const weekDay = this.currentTime.getDay();
    switch (weekDay) {
      case 0:
        return 'Sunday';
      case 1:
        return 'Monday';
      case 2:
        return 'Tuesday';
      case 3:
        return 'Wednesday';
      case 4:
        return 'Thursday';
      case 5:
        return 'Friday';
      case 6:
        return 'Saturday';
      default:
        return '';
    }
  }

  private getRoughMinute(): number {
    const roughMinute = this.currentTime.getMinutes() % 5;
    switch (roughMinute) {
      case 1:
      case 2:
        return 1;
      case 3:
      case 4:
        return -1;
      default:
        return 0;
    }
  }

  private getPreposition(): string {
    const roughMinute = this.getRoughMinute();
    switch (roughMinute) {
      case -1: {
        const earlyTimes = ['almost', 'nearly', 'just about', 'not quite', 'coming up on', 'a hair before'];
        return earlyTimes[Math.floor(Math.random() * earlyTimes.length)];
      }
      case 1: {
        const lateTimes = ['a little after', 'just past', 'a smidge after'];
        return lateTimes[Math.floor(Math.random() * lateTimes.length)];
      }
      default: {
        if (Math.random() >= 0.98) {
          const surprise = ['believe it or not,', 'somehow already', 'officially'];
          return surprise[Math.floor(Math.random() * surprise.length)];
        }
        const onTimes = ['exactly', 'precisely', 'now', '', 'bang on', 'on the dot of'];
        return onTimes[Math.floor(Math.random() * onTimes.length)];
      }
    }
  }

  private getTimePeriod(): string {
    if (this.hour === 'midnight' || this.hour === 'high noon') {
      return '';
    }

    let currentHour = this.currentTime.getHours();
    currentHour = this.currentTime.getMinutes() > 32 ? currentHour + 1 : currentHour;
    if (currentHour >= 5 && currentHour < 12) {
      return 'in the morning';
    } else if (currentHour >= 12 && currentHour < 17) {
      return 'in the afternoon';
    } else if (currentHour >= 17 && currentHour < 21) {
      return 'in the evening';
    } else {
      return 'at night';
    }
  }
}
