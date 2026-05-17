import { Component, ElementRef, ViewChild }                                           from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }       from '@angular/forms';
import { IonContent, IonCard, IonGrid, IonRow, IonCol, IonButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { AuthenticationService }                                                      from 'src/app/auth/service/authentication.service';
import { HeaderComponent }                                                            from 'src/app/components/header/header.component';
import { NavController }                                                              from '@ionic/angular';
import { LoginRequets }                                                               from 'src/app/interfaces/auth/login';
import { User }                                                                       from 'src/app/interfaces/roles/user';
import { Subscription }                                                               from 'rxjs';

@Component({
  selector: 'app-security-account',
  templateUrl: './security-account.page.html',
  styleUrls: ['./security-account.page.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HeaderComponent,
    IonContent,
    IonCard,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    IonLabel
  ]
})
export class SecurityAccountPage {
  user: User = {} as User;
  formPin: FormGroup = {} as FormGroup;
  showPassword = false;
  subscriptions: Subscription[] = [];

  @ViewChild('code1', { static: false }) code1: ElementRef | undefined;
  @ViewChild('code2', { static: false }) code2: ElementRef | undefined;
  @ViewChild('code3', { static: false }) code3: ElementRef | undefined;
  @ViewChild('code4', { static: false }) code4: ElementRef | undefined;
  @ViewChild('code5', { static: false }) code5: ElementRef | undefined;

  constructor(
    private formBuild: FormBuilder,
    private authenticationService: AuthenticationService,
    private navController: NavController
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
    });
  }

  changePin() {
    const pin = `${this.formPin.controls['code1'].value}${this.formPin.controls['code2'].value}${this.formPin.controls['code3'].value}${this.formPin.controls['code4'].value}${this.formPin.controls['code5'].value}`;
    const loginReq: LoginRequets = {
      countryCode: this.user.country?.code!,
      phone: this.user.phoneNumber!,
      pin,
    };
    this.authenticationService.checkLogin(loginReq).subscribe({
      next: (response) =>
        this.navController.navigateForward([
          'pages/profile/security-account/check-code',
        ]),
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
}
