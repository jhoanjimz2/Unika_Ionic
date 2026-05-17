import { Component, ElementRef, QueryList, ViewChildren }                                  from '@angular/core';
import { CommonModule }                                                                    from '@angular/common';
import { IonContent, IonGrid, IonCol, IonRow, IonSelect, IonSelectOption }                 from '@ionic/angular/standalone';
import { HeaderComponent }                                                                 from 'src/app/components/header/header.component';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Country }                                                                         from 'src/app/interfaces/country/country';
import { CountryService }                                                                  from 'src/app/services/country.service';
import { AuthenticationService }                                                           from '../service/authentication.service';
import { User }                                                                            from 'src/app/interfaces/roles/user';
import { Company }                                                                         from 'src/app/interfaces/roles/company';
import { ActivatedRoute }                                                                  from '@angular/router';
import { Subscription }                                                                    from 'rxjs';
import { ToastrService }                                                                   from 'ngx-toastr';
import { UserService }                                                                     from 'src/app/services/user.service';
import { environment }                                                                     from 'src/environments/environment';
import { SmsCodeService }                                                                  from 'src/app/services/sms-code.service';
import { NgCircleProgressModule }                                                          from 'ng-circle-progress';
import { ChangePinPasswordComponent }                                                      from '../change-pin-password/change-pin-password.component';
import { ChangeSuccessComponent }                                                          from '../change-success/change-success.component';
import { provideNgxMask }                                                                  from 'ngx-mask';
@Component({
  selector: 'app-change-pin',
  templateUrl: './change-pin.page.html',
  styleUrls: ['./change-pin.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    ReactiveFormsModule,
    HeaderComponent,
    IonGrid,
    IonCol,
    IonRow,
    IonSelect,
    IonSelectOption,
    NgCircleProgressModule,
    ChangePinPasswordComponent,
    ChangeSuccessComponent
  ],
  providers: [provideNgxMask()]
})
export class ChangePinPage {
  @ViewChildren('pinInput')  pinInputs!: QueryList<ElementRef>;
  user: User | Company | any;

  countries: Country[] = [];
  codeCountry = 'IT';

  codePhone = '';
  phone = '';

  formCheckPhone: FormGroup = this.formBuilder.group({
    phonePrefix: new FormControl('', [Validators.required,]),
    phone: new FormControl('', [Validators.required]),
    pin: this.formBuilder.array(Array(6).fill('').map(() => new FormControl('')))
  });

  targetUser: User | Company | any = null;

  subscriptions: Subscription[] = [];

  phoneCheck: boolean = false;

  minutes: number = 2;
  seconds: number = 0;
  duration: number = 120;
  timer: number = 120;
  percent = 0;

  timeCheck: any;
  smsCodeId: string = '';

  pinCount = 0;

  codeCheck: boolean = false;

  changeSucces: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private countryService: CountryService,
    private authenticationService: AuthenticationService,
    private route: ActivatedRoute,
    private userService: UserService,
    private toastr: ToastrService,
    private smsCodeService: SmsCodeService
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
    this.route.queryParams.subscribe(async (params: any) => {
      const code = params.code;
      const phone = params.phone;
      if (!code || !phone) return;
      this.codePhone = '+' + code;
      this.phone = phone;
    });

    this.authenticationService.loadStorage();
    this.authenticationService.setUser(this.user);
    this.buildFormCode();

    this.authenticationService.basicAuth().subscribe({
      next: () => {
        this.getCountries();
      },
    });
  }

  get pinControls() {
    return this.formCheckPhone.get('pin') as FormArray;
  }

  getCountryCode(prefix: string) {
    const contry = this.countries.find((data) => data.phonePrefix === prefix);
    this.codeCountry = contry ? contry.code : '';
  }

  getCountries() {
    this.countryService.findAll().subscribe({
      next: (response) => {
        this.countries = response;
        if (this.codePhone || this.phone) this.getCountryCode(this.codePhone);
      },
      error: (error) => console.error(error),
      complete: () => {},
    });
  }

  buildFormCode() {
    const user = this.user;
    this.codeCountry = user.country?.code ? user.country.code : 'IT';
    const codePhone = this.codePhone ? this.codePhone: user.country?.phonePrefix;
    const phone = this.phone ? this.phone : user.phoneNumber;
    this.formCheckPhone.controls['phonePrefix'].setValue(codePhone ? codePhone : '+39');
    this.formCheckPhone.controls['phone'].setValue(phone ? phone : '');
  }

  onInput(event: any, index: number) {
    const input = event.target;
    const value = input.value;

    if (value && index < this.pinInputs.length - 1) {
      this.pinInputs.toArray()[index + 1].nativeElement.focus();
    }

    this.checkPinCount();
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value && index > 0) {
      this.pinInputs.toArray()[index - 1].nativeElement.focus();
    }
  }

  phoneCheckFuntion() {
    if (!this.phoneCheck) {
      this.checkPhone();
      return;
    }
    if (this.phoneCheck) this.checkCode();
  }

  addPinValidators() {
    const pinArray = this.formCheckPhone.get('pin') as FormArray;
    pinArray.controls.forEach(control => {
      control.setValidators([Validators.required]);
      control.updateValueAndValidity();
    });
  }

  getCode() {
    const smsSendCodeRequest = {
      from: environment.appName,
      to: `${this.formCheckPhone.controls['phonePrefix'].value}${this.formCheckPhone.controls['phone'].value}`,
      text: 'Il codice di verifica è',
      languageCode: localStorage.getItem('language') ? localStorage.getItem('language')!: 'it',
    };
    this.smsCodeService.sendSms(smsSendCodeRequest).subscribe({
      next: (response) => {
        this.phoneCheck = true;
        this.formCheckPhone.controls['phonePrefix'].disable();
        this.formCheckPhone.controls['phone'].disable();
        this.formCheckPhone.controls['phonePrefix'].updateValueAndValidity();
        this.formCheckPhone.controls['phone'].updateValueAndValidity();
        this.addPinValidators();
        this.cleanTime();
        this.smsCodeId = response.entity.id;
        this.timeCheckCode();
        setTimeout(() => {
          this.pinInputs.first?.nativeElement.focus();
        }, 1000);
      }
    });
  }

  cleanTime() {
    clearInterval(this.timeCheck);
    this.percent = 0;
    this.minutes = 2;
    this.seconds = 0;
    this.duration = 120;
    this.timer = 120;
  }
  timeCheckCode() {
    this.timeCheck = setInterval(() => {
      this.minutes = Math.floor(this.timer / 60);
      this.seconds = this.timer % 60;
      this.minutes = this.minutes < 10 ? 0 + this.minutes : this.minutes;
      this.seconds = this.seconds < 10 ? 0 + this.seconds : this.seconds;
      this.percent = 100 - (this.timer * 100) / this.duration;
      if (--this.timer < 0) {
        clearInterval(this.timeCheck);
      }
    }, 1000);
  }

  checkPinCount() {
    this.pinCount = this.pinControls.controls.filter(control => control.value?.trim()).length;
  }

  checkCode() {
    const code = this.pinControls.value.join('');
    this.smsCodeService.checkCode(code, this.smsCodeId).subscribe({
      next: (response) => {
        if (response) {
          this.codeCheck = true;
        }
      }
    });
  }

  checkPhone() {
    this.userService
      .getUserByPhone(
        this.formCheckPhone.controls['phonePrefix'].value,
        this.formCheckPhone.controls['phone'].value
      )
      .subscribe({
        next: (response) => {
          if (!response) {
            this.toastr.error('Utente non registrato');
            return;
          }
          this.targetUser = response; // ← Guardar el usuario del número ingresado
          this.getCode();
        },
      });
  }



  createPin(event: any) {
    if (event.pin !== event.c_pin) {
      this.toastr.error('Il PIN e la conferma del PIN non sono la stessa cosa');
      return;
    }

    const user = {
      id: this.targetUser.id,
      pin: event.pin,
      countryID: this.targetUser.country!.id,
      phoneNumber: this.targetUser.phoneNumber,
    };

    this.userService.updateUserPin(user).subscribe({
      next: (respose) => {
        this.user = respose;
        this.changeSucces = true;
      },
    });
  }


}
