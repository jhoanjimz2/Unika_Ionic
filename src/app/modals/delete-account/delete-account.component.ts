import { CommonModule }                                                                    from '@angular/common';
import { Component, ElementRef, QueryList, ViewChildren }                                  from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonIcon }                                                             from '@ionic/angular/standalone';
import { UserService }                                                                     from 'src/app/services/user.service';
import { ModalController }                                                                 from '@ionic/angular';
import { switchMap }                                                                       from 'rxjs';
import { AuthenticationService }                                                           from 'src/app/auth/service/authentication.service';

@Component({
  selector: 'app-delete-account',
  templateUrl: './delete-account.component.html',
  styleUrls: ['./delete-account.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonIcon,
  ]
})
export class DeleteAccountComponent {
  @ViewChildren('pinInput') pinInputs!: QueryList<ElementRef>;
  formLogin: FormGroup = this.formBuilder.group({
    pin: this.formBuilder.array(
      Array(5)
        .fill('')
        .map(() => new FormControl('', [Validators.required]))
    ),
  });
  showPin = false;

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private modalCtrl: ModalController,
    private authenticationService: AuthenticationService
  ) {}


  get pinControls() {
    return this.formLogin.get('pin') as FormArray;
  }

  onInput(event: any, index: number) {
    const input = event.target;
    const value = input.value;

    if (value && index < this.pinInputs.length - 1) {
      this.pinInputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value && index > 0) {
      this.pinInputs.toArray()[index - 1].nativeElement.focus();
    }
  }

  pinCheckFunction() {
    const pin = this.pinControls.value.join('');
    this.userService.checkPin(pin).pipe(
      switchMap(() => this.userService.deleteAccount()),
    ).subscribe({
      next: () => {
        this.modalCtrl.dismiss()
        this.authenticationService.logout()
      },
      error: () => {
        this.modalCtrl.dismiss()
        this.authenticationService.logout()
      }
    });
  }

}
