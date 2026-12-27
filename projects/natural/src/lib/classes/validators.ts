import {
    type AbstractControl,
    type AsyncValidatorFn,
    type ValidationErrors,
    type ValidatorFn,
    Validators,
} from '@angular/forms';
import {type DateAdapter} from '@angular/material/core';
import {first, map, type Observable, of, switchMap, timer} from 'rxjs';
import {NaturalQueryVariablesManager, type QueryVariables} from './query-variable-manager';
import {validTlds} from './tld';
import {type FilterGroupCondition} from '../modules/search/classes/graphql-doctrine.types';
import {type UntypedModelService} from '../types/types';

export type ValidationErrorsWithMessage = Record<
    string,
    {
        /**
         * If non-empty string, it is shown to end-user as-is.
         * If a function, it will receive the unit and must return a non-empty string to show to end-user
         *
         * Examples:
         *
         * ```ts
         * {myValidator: {message: `the value is invalid`}}
         * ```
         *
         * ```ts
         * {myValidator: {message: unit => `the value must be greater than 123 ${unit}`}}
         * ```
         */
        message: string | ((unit: string) => string);
        [key: string]: any;
    }
>;

function isEmptyInputValue(value: any): boolean {
    // we don't check for string here so it also works with arrays
    return value == null || value.length === 0;
}

/**
 * Returns an async validator function that checks that the form control value is unique
 */
export function unique(
    fieldName: string,
    excludedId: string | null | undefined,
    modelService: UntypedModelService,
): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrorsWithMessage | null> => {
        if (isEmptyInputValue(control.value) || !control.dirty) {
            return of(null);
        }

        const condition: FilterGroupCondition = {};
        condition[fieldName] = {equal: {value: control.value}};

        if (excludedId) {
            condition.id = {equal: {value: excludedId, not: true}};
        }

        const variables: QueryVariables = {
            pagination: {pageIndex: 0, pageSize: 0},
            filter: {groups: [{conditions: [condition]}]},
        };

        const qvm = new NaturalQueryVariablesManager();
        qvm.set('variables', variables);

        return timer(500).pipe(
            switchMap(() =>
                modelService.count(qvm).pipe(
                    first(),
                    map(count =>
                        count > 0
                            ? {
                                  duplicateValue: {
                                      count: count,
                                      message: $localize`N'est pas unique`,
                                  },
                              }
                            : null,
                    ),
                ),
            ),
        );
    };
}

/**
 * Returns an async validator function that checks that the form control value is available
 *
 * Similar to `unique` validator, but allows to use a custom query for when the client does
 * not have permissions for `modelService.count()`.
 */
export function available(
    getAvailableQuery: (value: string | number, excludedId: string | null) => Observable<boolean>,
    excludedId: string | null = null,
): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrorsWithMessage | null> => {
        if (isEmptyInputValue(control.value) || !control.dirty) {
            return of(null);
        }

        return timer(500).pipe(
            switchMap(() =>
                getAvailableQuery(control.value, excludedId).pipe(
                    map(isAvailable =>
                        isAvailable
                            ? null
                            : {
                                  available: {
                                      message: $localize`N'est pas disponible`,
                                  },
                              },
                    ),
                ),
            ),
        );
    };
}

// This is an approximation of RFC_5322 where the hostname:
//
// - is too strict because it rejects IP address
// - is too lax because it accepts pretty much anything else
//
// but the TLD will be validated against a whitelist so that should make the whole thing acceptable
const RFC_5322 = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[^@ ]+\.[^@]+$/u;

/**
 * Validate an email address according to RFC, and also that it is publicly deliverable (not "root@localhost" or "root@127.0.0.1")
 *
 * This is meant to replace **all** usages of Angular too permissive `Validators.email`
 */
export function deliverableEmail(control: AbstractControl): ValidationErrorsWithMessage | null {
    // don't validate empty values to allow optional controls
    const value = control.value;
    if (!value) {
        return null;
    }

    const error = {
        deliverableEmail: {message: $localize`Adresse email invalide`},
    };

    // Technically an email can be up to 254 character long, but our DB limit to 191
    if (value.length > 191) {
        return error;
    }

    if (!RFC_5322.test(value)) {
        return error;
    }

    if (value.includes('..')) {
        return error;
    }

    const tld = value.split('.').pop();
    if (!validTlds.includes(tld)) {
        return error;
    }

    return null;
}

const urlMaxLength = Validators.maxLength(2000);
const urlPattern = Validators.pattern(/^https?:\/\/(?:[^.\s]+\.)+[^.\s]+$/);

/**
 * Naive URL validator for "normal" web links, that is a bit too permissive
 *
 * - It enforces:
 *     - http/https protocol
 *     - one domain
 *     - one tld
 * - It allows:
 *     - any number of subdomains
 *     - any parameters
 *     - any fragments
 *     - any characters for any parts (does not conform to rfc1738)
 */
export function url(control: AbstractControl): ValidationErrors | ValidationErrorsWithMessage | null {
    const tooLong = urlMaxLength(control);
    if (tooLong) {
        return tooLong;
    }

    if (urlPattern(control)) {
        return {
            url: {
                message: $localize`URL invalide`,
            },
        } satisfies ValidationErrorsWithMessage;
    }

    return null;
}

/**
 * Validate that the value is a decimal number with up to `scale` digits
 *
 * The error contains the expected scale, so that the error message can explain
 * it to the end-user.
 */
export function decimal(scale: number): ValidatorFn {
    const regExp = new RegExp(`^-?\\d+(\\.\\d{0,${scale}})?$`);
    return control => {
        // Don't validate empty values to allow optional controls
        if (control.value === null || control.value === undefined || control.value === '') {
            return null;
        }

        const value = '' + control.value;
        if (value.match(regExp)) {
            return null;
        }

        return {
            decimal: {
                scale: scale,
                message: $localize`Maximum de ${scale} décimales`,
            },
        };
    };
}

/**
 * For internal use to avoid re-creating regexp on each call of `money`
 */
const twoDecimals = decimal(2);

/**
 * Validate that the value is an amount of money, meaning a number with at most 2 decimals,
 * and that is within the given `min` and `max` range (inclusive).
 *
 * A range is always required, because unbounded financial inputs allow gross typos (eg. an extra
 * digit) to slip through and cause data corruption, so callers must always think about a sensible
 * limit. For most cases, prefer the ready-made `signedMoney` or `unsignedMoney` helpers instead
 * of calling this directly.
 */
function moneyInternal(min: number, max: number): ValidatorFn {
    const minValidator = Validators.min(min);
    const maxValidator = Validators.max(max);

    return (control: AbstractControl): ValidationErrorsWithMessage | null => {
        if (twoDecimals(control)) {
            return {money: {message: $localize`Le montant doit être un nombre avec un maximum de deux décimales`}};
        }

        return minValidator(control) || maxValidator(control);
    };
}

/**
 * Highest amount of money that should ever be manually entered by a human, in any currency.
 *
 * This is an arbitrary limit, about 10x higher than the biggest amount ever legitimately entered
 * in production so far (see #12570), meant to catch obvious data-entry mistakes rather than to be
 * a hard technical limit. It stays well below the range of a database `SIGNED INT` or `UNSIGNED INT`
 * column storing centimes.
 */
const maxMoney = 5_000_000;

/**
 * Validate that the value is an amount of money between -5'000'000 and 5'000'000 (inclusive), with at most 2 decimals.
 *
 * This is suitable for a value stored in a database column of type `SIGNED INT`, such as a balance.
 */
export const signedMoney = moneyInternal(-maxMoney, maxMoney);

/**
 * Validate that the value is an amount of money between 0 and 5'000'000 (inclusive), with at most 2 decimals.
 *
 * This is suitable for a value stored in a database column of type `UNSIGNED INT`, such as a price.
 */
export const unsignedMoney = moneyInternal(0, maxMoney);

/**
 * Validate that the number is strictly greater than given one.
 *
 * `Validators.min()` is "greater than or equal", but this one is strictly
 * "greater than".
 *
 * **SHOULD NOT USE IT**, instead consider using Angular's native `Validators.min()`.
 * Because you should also apply `[attr.min]="123"` in the template to have the browser
 * help the user. And that attribute spec defines that it is "greater or equal", which
 * contradicts this validator. So we cannot use this validator and have the best UX.
 */
export function greaterThan(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrorsWithMessage | null => {
        if (isEmptyInputValue(control.value) || isEmptyInputValue(min)) {
            return null; // don't validate empty values to allow optional controls
        }
        const value = parseFloat(control.value);
        // Controls with NaN values after parsing should be treated as not having a
        // minimum, per the HTML forms spec: https://www.w3.org/TR/html5/forms.html#attr-input-min
        return !isNaN(value) && value <= min
            ? {
                  greaterThan: {
                      greaterThan: min,
                      actual: control.value,
                      message: (unit: string) => $localize`Doit être plus grand que ${min}${unit}`,
                  },
              }
            : null;
    };
}

/**
 * Validate a 32 bits MiFare hexadecimal CSN
 */
export function nfcCardHex(control: AbstractControl): ValidationErrorsWithMessage | null {
    const value = control.value || '';
    if (value && !value.match(/^[0-9A-F]{2}:?[0-9A-F]{2}:?[0-9A-F]{2}:?[0-9A-F]{2}$/i)) {
        return {
            nfcCardHex: {message: $localize`Doit être au format hexadécimal (A1:B2:C3:D4 ou A1B2C3D4)`},
        };
    }

    return null;
}

/**
 * Validate a date object or a string parsed by the supplied date adapter.
 * Use `Validators.required` alongside `date(dateAdapter)` to reject empty values.
 */
export function date<D>(dateAdapter: DateAdapter<D>): ValidatorFn {
    return (control: AbstractControl): ValidationErrorsWithMessage | null => {
        const value: unknown = control.value;
        if (value == null || value === '') {
            return null;
        }

        const candidate = typeof value === 'string' ? dateAdapter.parse(value, null) : value;
        if (dateAdapter.getValidDateOrNull(candidate) === null) {
            return {date: {message: $localize`Date invalide`}};
        }

        return null;
    };
}

const invalidTime: ValidationErrorsWithMessage = {
    time: {message: $localize`L'heure doit être au format "14h35", "14:35" ou "14h".`},
};

// This pattern should be kept in sync with `\Ecodev\Felix\Api\Scalar\TimeType::parseValue()`
const timePattern = /^(?<hour>\d{1,2})(([h:]$)|([h:](?<minute>\d{1,2}))?$)/;

/**
 * Validate a time similar to "14h35", "14:35" or "14h".
 */
export function time(control: AbstractControl): ValidationErrorsWithMessage | null {
    const value = control.value || '';
    if (!value) {
        return null;
    } else if (typeof value !== 'string') {
        return invalidTime;
    }

    const match = timePattern.exec(value.trim());
    if (match?.groups && parseFloat(match.groups.hour) <= 24 && parseFloat(match.groups.minute ?? '0') <= 60) {
        return null;
    }

    return invalidTime;
}

function internalInteger(min: number, max: number): ValidatorFn {
    const minValidator = Validators.min(min);
    const maxValidator = Validators.max(max);

    return (control: AbstractControl): ValidationErrorsWithMessage | null => {
        // Don't validate empty values to allow optional controls
        if (control.value === null || control.value === undefined || control.value === '') {
            return null;
        }

        if (!Number.isInteger(parseFloat(control.value))) {
            return {
                integer: {
                    message: $localize`Doit être un nombre entier`,
                },
            };
        }

        return minValidator(control) || maxValidator(control);
    };
}

/**
 * Validate that it is an integer (non-float) between 0 and 65535, inclusive
 */
export const unsignedSmallInteger = internalInteger(0, 65535);

/**
 * Validate that it is an integer (non-float) between -32768 and 32767, inclusive
 */
export const smallInteger = internalInteger(-32768, 32767);

/**
 * Validate that it is an integer (non-float) between 0 and 4294967295, inclusive
 */
export const unsignedInteger = internalInteger(0, 4294967295);

/**
 * Validate that it is an integer (non-float) between -2147483648 and 2147483647, inclusive
 */
export const integer = internalInteger(-2147483648, 2147483647);
