/// <reference types="@angular/localize" />

/*
 * Public API Surface of natural
 */

export * from './lib/classes/abstract-detail';
export * from './lib/classes/abstract-editable-list';
export * from './lib/classes/abstract-list';
export * from './lib/classes/abstract-navigable-list';
export {createHttpLink, hasFilesAndProcessDate} from './lib/classes/apollo-utils';
export {createErrorLink} from './lib/classes/create-error-handler';
export * from './lib/classes/data-source';
export * from './lib/classes/query-variable-manager';
export {cancellableTimeout, debug, ignoreErrors} from './lib/classes/rxjs';
export {
    copyToClipboard,
    formatIsoDate,
    formatIsoDateTime,
    getForegroundColor,
    makePlural,
    relationsToIds,
    rgbToHex,
    upperCaseFirstLetter,
} from './lib/classes/utility';
export {onHistoryEvent} from './lib/classes/utility-router';
export {
    available,
    date,
    decimal,
    deliverableEmail,
    greaterThan,
    integer,
    nfcCardHex,
    signedMoney,
    smallInteger,
    time,
    type ValidationErrorsWithMessage,
    unique,
    unsignedInteger,
    unsignedMoney,
    unsignedSmallInteger,
    url,
} from './lib/classes/validators';
export {collectErrors, ifValid, validateAllFormControls} from './lib/classes/validation-utils';
export {NetworkActivityService, activityInterceptor} from './lib/classes/network-activity.service';
export {validTlds} from './lib/classes/tld';

export * from './lib/services/abstract-model.service';
export {NaturalDebounceService} from './lib/services/debounce.service';
export * from './lib/services/enum.service';
export * from './lib/services/link-mutation.service';
export {NaturalPersistenceService, NATURAL_PERSISTENCE_VALIDATOR} from './lib/services/persistence.service';
export {provideThemes, ColorScheme, NaturalThemeService} from './lib/services/theme.service';
export type {PersistenceValidator} from './lib/services/persistence.service';
export * from './lib/services/swiss-parsing-date-adapter.service';
export {ErrorService} from './lib/services/error.service';

export type {
    ExtractResolve,
    ExtractTall,
    ExtractTallOne,
    ExtractTcreate,
    ExtractTdelete,
    ExtractTone,
    ExtractTupdate,
    ExtractVall,
    ExtractVcreate,
    ExtractVdelete,
    ExtractVone,
    ExtractVupdate,
    Literal,
    NameOrFullName,
    ResolvedData,
    NaturalPalette,
} from './lib/types/types';

export * from './lib/modules/alert/public-api';
export * from './lib/modules/columns-picker/public-api';
export * from './lib/modules/common/public-api';
export * from './lib/modules/detail-header/public-api';
export * from './lib/modules/dropdown-components/public-api';
export * from './lib/modules/file/public-api';
export * from './lib/modules/fixed-button/public-api';
export * from './lib/modules/fixed-button-detail/public-api';
export * from './lib/modules/hierarchic-selector/public-api';
export * from './lib/modules/icon/public-api';
export * from './lib/modules/panels/public-api';
export * from './lib/modules/relations/public-api';
export * from './lib/modules/search/public-api';
export * from './lib/modules/select/public-api';
export * from './lib/modules/sidenav/public-api';
export * from './lib/modules/stamp/public-api';
export * from './lib/modules/table-button/public-api';
export * from './lib/modules/dialog-trigger/public-api';
export * from './lib/modules/avatar/public-api';
export * from './lib/modules/callout/public-api';
export * from './lib/modules/matomo/public-api';
export * from './lib/modules/logger/public-api';
export * from './lib/modules/color-schemer/public-api';
export * from './lib/modules/compact-color-schemer/public-api';
export * from './lib/modules/theme-changer/public-api';

export * from './lib/directives/http-prefix.directive';
export {TypedMatCellDef} from './lib/directives/typed-mat-cell-def.directive';
export {naturalProviders} from './lib/classes/providers';
export {graphqlQuerySigner} from './lib/classes/signing';
