import {DatePipe, JsonPipe} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject, type OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatRipple} from '@angular/material/core';
import {MatDatepickerToggle} from '@angular/material/datepicker';
import {MatError, MatFormField, MatLabel, MatPrefix, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {type Params, type QueryParamsHandling, RouterLink, RouterOutlet} from '@angular/router';
import {
    NaturalErrorMessagePipe,
    type NaturalPalette,
    NaturalStampComponent,
    NaturalTimeAgoPipe,
    signedMoney,
    unsignedMoney,
} from '@ecodev/natural';
import {NaturalHttpPrefixDirective} from '../../../projects/natural/src/lib/directives/http-prefix.directive';
import {NaturalIconDirective} from '../../../projects/natural/src/lib/modules/icon/icon.directive';
import {NaturalTableButtonComponent} from '../../../projects/natural/src/lib/modules/table-button/table-button.component';

type TableButtonConfiguration = {
    label?: string | null;
    icon?: string | null;
    href?: string | null;
    navigate: RouterLink['routerLink'];
    queryParams: Params;
    queryParamsHandling: QueryParamsHandling;
    fragment?: string | undefined;
    preserveFragment: boolean;
    color: NaturalPalette;
};

const lastWeek = new Date();
lastWeek.setDate(lastWeek.getDate() - 7);

const fewHoursAgo = new Date();
fewHoursAgo.setHours(fewHoursAgo.getHours() - 3);

function hoursFrom(now: Date, hours: number): Date {
    const date = new Date(now);
    date.setHours(date.getHours() + hours);

    return date;
}

@Component({
    selector: 'app-other',
    imports: [
        DatePipe,
        JsonPipe,
        NaturalTableButtonComponent,
        MatFormField,
        MatLabel,
        MatPrefix,
        MatSuffix,
        MatInput,
        FormsModule,
        NaturalHttpPrefixDirective,
        ReactiveFormsModule,
        MatIcon,
        NaturalIconDirective,
        MatButton,
        MatMenu,
        MatMenuItem,
        MatMenuTrigger,
        MatDatepickerToggle,
        RouterLink,
        MatRipple,
        RouterOutlet,
        NaturalStampComponent,
        NaturalTimeAgoPipe,
        MatError,
        NaturalErrorMessagePipe,
    ],
    templateUrl: './other.component.html',
    styleUrl: './other.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class OtherComponent implements OnInit {
    private readonly httpClient = inject(HttpClient);

    protected readonly now = new Date();
    protected readonly timeAgoDates = [
        -730 * 24,
        -20 * 24,
        -8 * 24,
        -26,
        -20,
        -3,
        0,
        3,
        20,
        26,
        8 * 24,
        20 * 24,
        730 * 24,
    ].map(hours => hoursFrom(this.now, hours));

    protected readonly item1 = {
        creator: null,
        updater: null,
        creationDate: null,
        updateDate: null,
    };

    protected readonly item2 = {
        creator: null,
        updater: {
            id: '123',
            fullName: 'my full name',
        },
        creationDate: lastWeek.toISOString(),
        updateDate: null,
    };

    protected readonly item3 = {
        creator: {
            id: '123',
            name: 'my name',
        },
        updater: {
            id: '123',
            fullName: 'my full name',
        },
        creationDate: lastWeek.toISOString(),
        updateDate: fewHoursAgo.toISOString(),
    };

    /**
     * Single control
     */
    public readonly httpPrefixControl = new FormControl('', [Validators.required]);
    public readonly configurations: TableButtonConfiguration[] = [
        {
            label: 'my label without any link',
            icon: undefined,
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: undefined,
            icon: 'home',
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label without any link',
            icon: 'home',
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with undefined navigate',
            icon: 'home',
            href: undefined,
            navigate: undefined,
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with routerLink',
            icon: undefined,
            href: undefined,
            navigate: ['/search'],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with href',
            icon: undefined,
            href: '/search',
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with queryParams but no routerLink',
            icon: undefined,
            href: undefined,
            navigate: [],
            queryParams: {foo: 'bar'},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with queryParams and routerLink',
            icon: 'home',
            href: undefined,
            navigate: ['/search'],
            queryParams: {foo: 'bar'},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'with colors',
            icon: 'home',
            href: undefined,
            navigate: ['/search'],
            queryParams: {foo: 'bar'},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: 'primary',
        },
    ];

    public readonly configurationsWithClick: TableButtonConfiguration[] = [
        {
            label: 'my label with click',
            icon: undefined,
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: undefined,
            icon: 'home',
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: 'my label with click',
            icon: undefined,
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
        {
            label: undefined,
            icon: 'home',
            href: undefined,
            navigate: [],
            queryParams: {},
            queryParamsHandling: '',
            fragment: undefined,
            preserveFragment: false,
            color: undefined,
        },
    ];

    /**
     * Form group
     */
    public readonly httpPrefixGroup = new FormGroup({
        prefix: new FormControl('', [Validators.required]),
    });

    /**
     * Money validators
     */
    public readonly signedMoneyControl = new FormControl('', [signedMoney]);
    public readonly unsignedMoneyControl = new FormControl('', [unsignedMoney]);

    public ngOnInit(): void {
        this.httpPrefixControl.valueChanges.subscribe(value => {
            console.log('httpPrefixControl.valueChanges', value);
        });
        this.httpPrefixGroup.valueChanges.subscribe(value => {
            console.log('httpPrefixGroup.valueChanges', value);
        });
    }

    public error(): void {
        throw Error("I'm a natural error");
    }

    public error2(): void {
        this.httpClient.get('https://doesnotexist.youpi').subscribe();
    }

    public error3(): void {
        fetch('https://doesnotexist.youpi').then();
    }

    public log($event: MouseEvent): void {
        console.log('clicked', $event);
    }
}
