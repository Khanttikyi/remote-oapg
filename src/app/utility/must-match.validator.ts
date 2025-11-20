import { AbstractControl, FormArray, FormGroup, ValidationErrors } from '@angular/forms';

// custom validator to check that two fields match
export function MustMatch(controlName: string, matchingControlName: string) {
    return (formGroup: FormGroup) => {
        const control = formGroup.controls[controlName];
        const matchingControl = formGroup.controls[matchingControlName];

        // return null if controls haven't initialised yet
        if (!control || !matchingControl) {
            return;
        }

        // return null if another validator has already found an error on the matchingControl
        if (matchingControl.errors && !matchingControl.errors?.['mustMatch']) {
            return;
        }

        // set error on matchingControl if validation fails
        if (control.value !== matchingControl.value) {
            matchingControl.setErrors({ mustMatch: true });
        } else {
            matchingControl.setErrors(null);
        }
    }
}

// custom validator to compare two fields
export function Compare(firstControl: AbstractControl, secondControl: AbstractControl) {
    return (formGroup: FormGroup) => {

        // return null if controls haven't initialised yet
        if (!firstControl || !secondControl) {
            return;
        }

        // return null if another validator has already found different error
        if (secondControl.errors && !secondControl.errors?.['compare']) {
            return;
        }

        // set error on secondControl if validation fails
        if (firstControl.value < secondControl.value) {
            secondControl.setErrors({ compare: true });
        } else {
            firstControl.setErrors(null);
        }
    }
}

// custom validator to check that no white space in starting of input
export function noWhiteSpace(control: AbstractControl): ValidationErrors | null | any {

    if (control.errors && !control.errors?.['whitespace']) {
        return;
    }

    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
}

export function checkSame(control: AbstractControl): ValidationErrors | null | any {
    if (control.value.files && control.value.files.length < 2) {
        return;
    }
    for(let i=0;i<control.value.files.length;i++){
        
    }
    const isValid = true;
    return isValid ? null : { 'whitespace': true };
}