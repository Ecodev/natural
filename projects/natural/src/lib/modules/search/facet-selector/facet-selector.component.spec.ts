import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {NaturalDropdownRef} from '../../search/dropdown-container/dropdown-ref';
import {NATURAL_DROPDOWN_DATA, type NaturalDropdownData} from '../../search/dropdown-container/dropdown.service';
import {FacetSelectorComponent, type FacetSelectorConfiguration} from './facet-selector.component';

describe('FacetSelectorComponent', () => {
    let component: FacetSelectorComponent;
    let fixture: ComponentFixture<FacetSelectorComponent>;
    const facets = [
        {display: 'Name', field: 'name', condition: {}},
        {display: 'Year', field: 'year', condition: {}},
    ];
    let close: jasmine.Spy;

    beforeEach(async () => {
        close = jasmine.createSpy('close');
        await TestBed.configureTestingModule({
            providers: [
                {
                    provide: NATURAL_DROPDOWN_DATA,
                    useValue: {
                        condition: {},
                        configuration: {facets},
                    } satisfies NaturalDropdownData<FacetSelectorConfiguration>,
                },
                {
                    provide: NaturalDropdownRef,
                    useValue: {close},
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(FacetSelectorComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('moves focus with the arrow keys and confirms the focused facet with Enter', () => {
        const list: HTMLElement = fixture.nativeElement;
        const options = list.querySelectorAll<HTMLElement>('.mat-mdc-list-item');
        expect(options.length).toBe(2);
        options[0].focus();
        options[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', keyCode: 40, bubbles: true}));
        expect(list.ownerDocument.activeElement).toBe(options[1]);
        options[1].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp', keyCode: 38, bubbles: true}));
        expect(list.ownerDocument.activeElement).toBe(options[0]);
        expect(component.selection).toBeNull();
        expect(close).not.toHaveBeenCalled();

        options[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', keyCode: 13, bubbles: true}));
        expect(close).toHaveBeenCalledOnceWith({condition: {}, facet: facets[0]});
    });

    it('still confirms a facet with a click', () => {
        const list: HTMLElement = fixture.nativeElement;
        list.querySelectorAll<HTMLElement>('.mat-mdc-list-item')[1].click();
        expect(close).toHaveBeenCalledOnceWith({condition: {}, facet: facets[1]});
    });
});
