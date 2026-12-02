import {Pipe, type PipeTransform} from '@angular/core';

function isDate(value: any): value is Date {
    return value instanceof Date && !isNaN(value.valueOf());
}

/**
 * Returns the calendar day of the date, in local time, as a UTC timestamp at midnight. A date without time,
 * such as "2010-06-18", is that day in local time rather than at midnight UTC.
 */
function toCalendarDay(date: Date | string | number): number {
    const match = typeof date === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null;
    const local = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(date);

    return Date.UTC(local.getFullYear(), local.getMonth(), local.getDate());
}

/**
 * Returns a string to approximately describe the date.
 *
 * Eg:
 *
 * - "il y a quelques minutes"
 * - "dans 3 jours"
 * - "dans 3 ans"
 *
 * The mode `duration`, by default, measures the time between now and the date. With the mode `date`, the pipe compares
 * dates without time and counts calendar days:
 *
 * - "aujourd'hui", "demain", "hier"
 * - "dans 3 jours" up to a week, then the same weeks, months and years as the mode `duration`
 *
 * Eg: `date | timeAgo: 'date'`
 */
@Pipe({
    name: 'timeAgo',
})
export class NaturalTimeAgoPipe implements PipeTransform {
    public fakedNow: number | null = null;

    private getNow(): number {
        return this.fakedNow ?? Date.now();
    }

    public transform(date: Date | string | null | undefined, mode: 'duration' | 'date' = 'duration'): string {
        if (!date) {
            return '';
        }

        const now = this.getNow();
        let $seconds: number;

        if (mode === 'date') {
            const calendarDays = (toCalendarDay(date) - toCalendarDay(now)) / (24 * 60 * 60 * 1000);
            if (calendarDays === 0) {
                return $localize`aujourd'hui`;
            } else if (calendarDays === 1) {
                return $localize`demain`;
            } else if (calendarDays === -1) {
                return $localize`hier`;
            } else if (calendarDays > 1 && calendarDays <= 7) {
                const value = calendarDays;
                return $localize`dans ${value} jours`;
            } else if (calendarDays < -1 && calendarDays >= -7) {
                const value = -calendarDays;
                return $localize`il y a ${value} jours`;
            }

            $seconds = calendarDays * 24 * 60 * 60;
        } else {
            const stamp = isDate(date) ? date.getTime() : Date.parse(date);
            $seconds = (stamp - now) / 1000;
        }

        const minutes = $seconds / 60;
        const hours = minutes / 60;
        const days = hours / 24;
        const weeks = days / 7;
        const months = days / 31;
        const years = days / 365;

        // Find out the best unit to use for display
        if (years <= -2) {
            const value = Math.round(Math.abs(years));
            return $localize`il y a ${value} ans`;
        } else if (years <= -1) {
            return $localize`il y a un an`;
        } else if (months <= -2) {
            const value = Math.round(Math.abs(months));
            return $localize`il y a ${value} mois`;
        } else if (months <= -1) {
            return $localize`il y a un mois`;
        } else if (weeks <= -2) {
            const value = Math.round(Math.abs(weeks));
            return $localize`il y a ${value} semaines`;
        } else if (weeks <= -1) {
            return $localize`il y a une semaine`;
        } else if (days <= -2) {
            const value = Math.round(Math.abs(days));
            return $localize`il y a ${value} jours`;
        } else if (days <= -1) {
            return $localize`il y a un jour`;
        } else if (hours <= -2) {
            const value = Math.round(Math.abs(hours));
            return $localize`il y a ${value} heures`;
        } else if (hours <= -1) {
            return $localize`il y a une heure`;
        } else if (minutes <= -5) {
            const value = Math.round(Math.abs(minutes));
            return $localize`il y a ${value} minutes`;
        } else if (minutes <= 0) {
            return $localize`il y a quelques minutes`;
        } else if (years > 2) {
            const value = Math.round(years);
            return $localize`dans ${value} ans`;
        } else if (years > 1) {
            return $localize`dans un an`;
        } else if (months > 2) {
            const value = Math.round(months);
            return $localize`dans ${value} mois`;
        } else if (months > 1) {
            return $localize`dans un mois`;
        } else if (weeks > 2) {
            const value = Math.round(weeks);
            return $localize`dans ${value} semaines`;
        } else if (weeks > 1) {
            return $localize`dans une semaine`;
        } else if (days > 2) {
            const value = Math.round(days);
            return $localize`dans ${value} jours`;
        } else if (days > 1) {
            return $localize`dans un jour`;
        } else if (hours > 2) {
            const value = Math.round(hours);
            return $localize`dans ${value} heures`;
        } else if (hours > 1) {
            return $localize`dans une heure`;
        } else if (minutes > 5) {
            const value = Math.round(minutes);
            return $localize`dans ${value} minutes`;
        } else if (minutes > 0) {
            return $localize`dans quelques minutes`;
        } else {
            throw new Error('Time travelling just happened');
        }
    }
}
