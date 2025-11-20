import { FormArray, ValidatorFn, AbstractControl } from '@angular/forms';


export class CustomValidator {
    public static duplicate(formArray: FormArray): any {
        (formArray: FormArray): { [key: string]: any } | null => {
            const arr = [];
            let valid: boolean = true;
            for (let i = 0; i < formArray.controls.length; i++) {
                if (formArray.controls[i].value.language) {
                    arr.push(formArray.controls[i].value);
                }
            }
            return valid ? null : { error: 'Not all name are a' }
        }
    }

    public static checkSame(formArray: FormArray): ValidatorFn {
        return (control: AbstractControl): { [key: string]: boolean } | null => {
            return null;
        };
    }

}

export interface ValidationResult {
    [key: string]: boolean;
}