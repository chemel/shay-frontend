import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UserService } from '@app/services/user.service';

export const PASSWORD_MIN_LENGTH = 8;

/** Group validator: new password must differ from the current one and match its confirmation. */
const passwordChangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const current = group.get('currentPassword')?.value;
  const next = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  const errors: ValidationErrors = {};

  if (next && current && next === current) {
    errors['sameAsCurrent'] = true;
  }
  if (confirm && next !== confirm) {
    errors['mismatch'] = true;
  }
  return Object.keys(errors).length ? errors : null;
};

@Component({
  imports: [NgClass, ReactiveFormsModule],
  selector: 'app-user-account',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)] overflow-y-auto bg-slate-50' },
  styleUrl: './user-account.component.scss',
  templateUrl: './user-account.component.html',
})
export class UserAccountComponent {
  public readonly minLength = PASSWORD_MIN_LENGTH;
  public form: FormGroup;
  public saving = false;
  public message: { type: 'success' | 'error'; text: string } | null = null;
  public showPasswords = false;

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService
  ) {
    this.form = this.formBuilder.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH), Validators.maxLength(4096)]],
      confirmPassword: ['', Validators.required],
    }, { validators: passwordChangeValidator });
  }

  /** True when the control has been touched and has the given error. */
  public hasError(controlName: string, error: string): boolean {
    const control = this.form.get(controlName);
    return !!control && (control.touched || control.dirty) && control.hasError(error);
  }

  /** True when the form-level error applies and the related control has been interacted with. */
  public hasGroupError(error: string, controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && (control.touched || control.dirty) && this.form.hasError(error);
  }

  public onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.message = null;

    const { currentPassword, newPassword } = this.form.value;

    this.userService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.saving = false;
        this.message = { type: 'success', text: 'Votre mot de passe a bien été modifié.' };
        this.form.reset();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.message = { type: 'error', text: this.errorMessage(error) };
      }
    });
  }

  private errorMessage(error: HttpErrorResponse): string {
    if (error.status === 422) {
      const violations: { propertyPath: string }[] = error.error?.violations ?? [];
      if (violations.some(v => v.propertyPath === 'currentPassword')) {
        this.form.get('currentPassword')?.setErrors({ wrong: true });
        return 'Le mot de passe actuel est incorrect.';
      }
      if (violations.some(v => v.propertyPath === 'newPassword')) {
        return "Le nouveau mot de passe n'est pas valide.";
      }
    }
    if (error.status === 401) {
      return 'Votre session a expiré. Veuillez vous reconnecter.';
    }
    return 'Une erreur est survenue lors de la modification du mot de passe.';
  }
}
