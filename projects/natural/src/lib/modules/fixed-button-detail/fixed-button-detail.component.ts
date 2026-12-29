import {Component, inject, Input, output, ChangeDetectionStrategy} from '@angular/core';
import {type FormGroup} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatTooltip} from '@angular/material/tooltip';
import {NaturalFixedButtonComponent} from '../fixed-button/fixed-button.component';

type Model = {
    id?: string;
    permissions?: {
        delete: boolean;
    };
};

@Component({
    selector: 'natural-fixed-button-detail',
    imports: [NaturalFixedButtonComponent, MatTooltip],
    templateUrl: './fixed-button-detail.component.html',
    styleUrl: './fixed-button-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class NaturalFixedButtonDetailComponent {
    #canChange = true;
    public isCreation = false;

    public get model(): Model {
        return this.#model;
    }

    @Input({required: true})
    public set model(value: Model) {
        this.#model = value;
        if (this.#canChange) {
            this.isCreation = !this.#model.id;
            this.#canChange = false;
        }
    }

    #model!: Model;

    @Input({required: true}) public form!: FormGroup;

    public readonly create = output();
    public readonly delete = output();

    public constructor() {
        const route = inject(ActivatedRoute);

        route.params.pipe(takeUntilDestroyed()).subscribe(() => (this.#canChange = true));
    }

    public clickCreate(): void {
        if (this.form.enabled) {
            this.create.emit();
        }
    }

    public clickDelete(): void {
        if (this.form.enabled) {
            this.delete.emit();
        }
    }
}
