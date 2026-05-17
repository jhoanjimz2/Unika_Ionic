import { UserService }                                                                               from './../../../../../services/user.service';
import { Component, ElementRef, ViewChild }                                                          from '@angular/core';
import { HeaderComponent }                                                                           from 'src/app/components/header/header.component';
import { IonContent, IonCard, IonCardHeader, IonCardContent, IonText, IonLabel, IonIcon, IonButton } from '@ionic/angular/standalone';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }                      from '@angular/forms';
import { CommonModule }                                                                              from '@angular/common';
import { AuthenticationService }                                                                     from 'src/app/auth/service/authentication.service';
import { ToastrService }                                                                             from 'ngx-toastr';
import { User }                                                                                      from 'src/app/interfaces/roles/user';
import { Subscription }                                                                              from 'rxjs';
import { ChangePinSuccessComponent }                                                                 from 'src/app/components/change-pin-success/change-pin-success.component';

@Component({
  selector: 'app-create-pin',
  templateUrl: './create-pin.page.html',
  styleUrls: ['./create-pin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HeaderComponent,
    ChangePinSuccessComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonText,
    IonLabel,
    IonIcon,
    IonButton
  ]
})
export class CreatePinPage {
  user: User = {} as User;
  formPin: FormGroup = {} as FormGroup;
  showPassword = false;
  rshowPassword = false;
  changePinSuccess = false;

  @ViewChild('code1', { static: false }) code1: ElementRef | undefined;
  @ViewChild('code2', { static: false }) code2: ElementRef | undefined;
  @ViewChild('code3', { static: false }) code3: ElementRef | undefined;
  @ViewChild('code4', { static: false }) code4: ElementRef | undefined;
  @ViewChild('code5', { static: false }) code5: ElementRef | undefined;
  @ViewChild('rcode1', { static: false }) rcode1: ElementRef | undefined;
  @ViewChild('rcode2', { static: false }) rcode2: ElementRef | undefined;
  @ViewChild('rcode3', { static: false }) rcode3: ElementRef | undefined;
  @ViewChild('rcode4', { static: false }) rcode4: ElementRef | undefined;
  @ViewChild('rcode5', { static: false }) rcode5: ElementRef | undefined;

  subscriptions: Subscription[] = [];

  constructor(
    private formBuild: FormBuilder,
    private userService: UserService,
    private toastr: ToastrService,
    private authenticationService: AuthenticationService
  ) {
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    this.subscriptions.push(userSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  ngOnInit() {
    this.buildFormPin();
  }

  buildFormPin() {
    this.formPin = this.formBuild.group({
      code1: new FormControl('', [Validators.required]),
      code2: new FormControl('', [Validators.required]),
      code3: new FormControl('', [Validators.required]),
      code4: new FormControl('', [Validators.required]),
      code5: new FormControl('', [Validators.required]),
      rcode1: new FormControl('', [Validators.required]),
      rcode2: new FormControl('', [Validators.required]),
      rcode3: new FormControl('', [Validators.required]),
      rcode4: new FormControl('', [Validators.required]),
      rcode5: new FormControl('', [Validators.required]),
    });
  }

  createPin() {
    const pin = `${this.formPin.controls['code1'].value}${this.formPin.controls['code2'].value}${this.formPin.controls['code3'].value}${this.formPin.controls['code4'].value}${this.formPin.controls['code5'].value}`;
    const rpin = `${this.formPin.controls['rcode1'].value}${this.formPin.controls['rcode2'].value}${this.formPin.controls['rcode3'].value}${this.formPin.controls['rcode4'].value}${this.formPin.controls['rcode5'].value}`;

    if (pin !== rpin) {
      this.toastr.error('Il PIN e la conferma del PIN non sono la stessa cosa');
      return;
    }

    const user = {
      id: this.user.id,
      pin,
      countryID: this.user.country!.id,
      phoneNumber: this.user.phoneNumber,
    };
    this.userService.updateUser(user).subscribe({
      next: (respose) => {
        this.user = respose;
      },
      error: (error) => console.error(error),
      complete: () => (this.changePinSuccess = true),
    });
  }

  inputCode(nroInput: number) {
    if (nroInput == 1 && this.formPin.controls['code1'].value)
      this.code2!.nativeElement.focus();

    if (nroInput == 2 && this.formPin.controls['code2'].value)
      this.code3!.nativeElement.focus();

    if (nroInput == 3 && this.formPin.controls['code3'].value)
      this.code4!.nativeElement.focus();

    if (nroInput == 4 && this.formPin.controls['code4'].value)
      this.code5!.nativeElement.focus();
  }

  inputRcode(nroInput: number) {
    if (nroInput == 1 && this.formPin.controls['rcode1'].value)
      this.rcode2!.nativeElement.focus();

    if (nroInput == 2 && this.formPin.controls['rcode2'].value)
      this.rcode3!.nativeElement.focus();

    if (nroInput == 3 && this.formPin.controls['rcode3'].value)
      this.rcode4!.nativeElement.focus();

    if (nroInput == 4 && this.formPin.controls['rcode4'].value)
      this.rcode5!.nativeElement.focus();
  }
}
