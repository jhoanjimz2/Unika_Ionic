import { CommonModule }                                                                                                                    from '@angular/common';
import { Component, ElementRef, ViewChild }                                                                                                from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }                                                            from '@angular/forms';
import { HeaderComponent }                                                                                                                 from 'src/app/components/header/header.component';
import { IonContent, IonCard, IonCardHeader, IonText, IonGrid, IonLabel, IonRow, IonCol, IonSelect, IonSelectOption, IonInput, IonButton } from '@ionic/angular/standalone';
import { User }                                                                                                                            from 'src/app/interfaces/roles/user';
import { Country }                                                                                                                         from 'src/app/interfaces/country/country';
import { SmsSendCodeRequest }                                                                                                              from 'src/app/interfaces/sms-code/request/sms-send-code-request.interface';
import { Subscription }                                                                                                                    from 'rxjs';
import { CountryService }                                                                                                                  from 'src/app/services/country.service';
import { AuthenticationService }                                                                                                           from 'src/app/auth/service/authentication.service';
import { SmsCodeService }                                                                                                                  from 'src/app/services/sms-code.service';
import { NavController }                                                                                                                   from '@ionic/angular';
import { NgxSpinnerService }                                                                                                               from 'ngx-spinner';
import { PlatformService }                                                                                                                 from 'src/app/services/platform.service';
import { environment }                                                                                                                     from 'src/environments/environment';
import { NgCircleProgressModule }                                                                                                          from 'ng-circle-progress';

@Component({
  selector: 'app-check-code',
  templateUrl: './check-code.page.html',
  styleUrls: ['./check-code.page.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgCircleProgressModule,
    CommonModule,
    HeaderComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonText,
    IonGrid,
    IonRow,
    IonCol,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton
  ]
})
export class CheckCodePage {
  user: User = {} as User;
  formContact: FormGroup = {} as FormGroup;
  formCode: FormGroup = {} as FormGroup;
  countries: Country[] = [];

  smsSendCodeRequest: SmsSendCodeRequest = {} as SmsSendCodeRequest;
  smsCodeId: string = '';
  minutes: number = 2;
  seconds: number = 0;
  duration: number = 60;
  timer: number = 60;
  percent = 0;
  timeCheck: any;

  @ViewChild('code1', { static: false }) code1: ElementRef | undefined;
  @ViewChild('code2', { static: false }) code2: ElementRef | undefined;
  @ViewChild('code3', { static: false }) code3: ElementRef | undefined;
  @ViewChild('code4', { static: false }) code4: ElementRef | undefined;
  @ViewChild('code5', { static: false }) code5: ElementRef | undefined;
  @ViewChild('code6', { static: false }) code6: ElementRef | undefined;

  smsCodeSuscription: Subscription | undefined;
  smsCodeRead = false;
  subscriptions: Subscription[] = [];

  constructor(
    private formBuild: FormBuilder,
    private countryService: CountryService,
    private authenticationService: AuthenticationService,
    private smsCodeService: SmsCodeService,
    private navController: NavController,
    private spinner: NgxSpinnerService,
    private platformService: PlatformService
  ) {
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    this.subscriptions.push(userSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.smsCodeService.smsCodeSet(null);
    this.smsCodeSuscription?.unsubscribe();
  }

  ngOnInit() {
    this.buildFormContact();
    this.buildFormCode();
    this.getCountries();

    this.smsCodeService.smsCodeSet(null);
    this.smsCodeSuscription = this.smsCodeService.smsCodeWatch().subscribe({
      next: (smsCode) => {
        if (smsCode) {
          this.smsCodeRead = true;
          this.setCode(smsCode);
        }
      },
    });
  }

  ionViewDidEnter() {
    this.smsCodeId = '';
    this.buildFormContact();
    this.buildFormCode();
    this.cleanTime();
  }

  buildFormContact() {
    this.formContact = this.formBuild.group({
      idCountry: new FormControl(this.user.country?.id, [Validators.required]),
      phone: new FormControl(this.user.phoneNumber, [Validators.required]),
    });
  }

  buildFormCode() {
    this.formCode = this.formBuild.group({
      code1: new FormControl('', [Validators.required]),
      code2: new FormControl('', [Validators.required]),
      code3: new FormControl('', [Validators.required]),
      code4: new FormControl('', [Validators.required]),
      code5: new FormControl('', [Validators.required]),
      code6: new FormControl('', [Validators.required]),
    });
  }

  getCountries() {
    this.countryService.findAll().subscribe({
      next: (response) => {
        this.countries = response;
      },
      error: (error) => console.error(error),
      complete: () => {},
    });
  }

  inputCode(nroInput: number) {
    if (nroInput == 1 && this.formCode.controls['code1'].value)
      this.code2!.nativeElement.focus();

    if (nroInput == 2 && this.formCode.controls['code2'].value)
      this.code3!.nativeElement.focus();

    if (nroInput == 3 && this.formCode.controls['code3'].value)
      this.code4!.nativeElement.focus();

    if (nroInput == 4 && this.formCode.controls['code4'].value)
      this.code5!.nativeElement.focus();

    if (nroInput == 5 && this.formCode.controls['code5'].value)
      this.code6!.nativeElement.focus();
  }

  checkCode() {
    const code = `${this.formCode.controls['code1'].value}${this.formCode.controls['code2'].value}${this.formCode.controls['code3'].value}${this.formCode.controls['code4'].value}${this.formCode.controls['code5'].value}${this.formCode.controls['code6'].value}`;
    this.smsCodeService.checkCode(code, this.smsCodeId).subscribe({
      next: (response) => {
        if (response)
          this.navController.navigateForward([
            'pages/profile/security-account/create-pin',
          ]);
      },
      error: () => {},
      complete: () => {},
    });
  }

  getCode() {
    const countryInfo = this.countries.find(
      (country) => country.id === this.formContact.controls['idCountry'].value
    );
    this.smsSendCodeRequest = {
      from: environment.appName,
      to: `${countryInfo?.phonePrefix}${this.formContact.controls['phone'].value}`,
      text: 'Il codice di verifica è',
      languageCode: localStorage.getItem('language')
        ? localStorage.getItem('language')!
        : 'it',
    };
    this.smsCodeService.sendSms(this.smsSendCodeRequest).subscribe({
      next: (response) => {
        setTimeout(() => {
          this.spinner.show();
        }, 100);
        this.cleanTime();
        this.smsCodeId = response.entity.id;
        this.timeCheckCode();
        setTimeout(
          () => {
            if (!this.smsCodeRead) {
              this.code1!.nativeElement.focus();
            }
            this.spinner.hide();
          },
          this.platformService.isAndroid() ? 8000 : 5000
        );
      },
    });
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

  cleanTime() {
    clearInterval(this.timeCheck);
    this.percent = 0;
    this.minutes = 2;
    this.seconds = 0;
    this.duration = 60;
    this.timer = 60;
  }

  async setCode(code: string) {
    this.formCode.controls['code1'].setValue(code[0]);
    this.formCode.controls['code2'].setValue(code[1]);
    this.formCode.controls['code3'].setValue(code[2]);
    this.formCode.controls['code4'].setValue(code[3]);
    this.formCode.controls['code5'].setValue(code[4]);
    this.formCode.controls['code6'].setValue(code[5]);

    this.spinner.hide();
  }

  onOtpInput(event: any) {
    const value = event.data;
    if (value?.length === 6) {
      this.setCode(value);
    }
  }
}
