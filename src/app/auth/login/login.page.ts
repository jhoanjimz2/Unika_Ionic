import {
  Component,
  ElementRef,
  Input,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { CommonModule }                                from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { HeaderComponent }                             from '../../components/header/header.component';
import { Country }                                     from 'src/app/interfaces/country/country';
import { CountryService }                              from 'src/app/services/country.service';
import { ActivatedRoute, Router }                      from '@angular/router';
import { AuthenticationService }                       from '../service/authentication.service';
import { Company }                                     from 'src/app/interfaces/roles/company';
import { User }                                        from 'src/app/interfaces/roles/user';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { LoginRequets }                                from 'src/app/interfaces/auth/login';
import { forkJoin, map, of, Subscription, switchMap }  from 'rxjs';
import { WalletService }                               from 'src/app/services/wallet.service';
import { UserService }                                 from 'src/app/services/user.service';
import { ToastrService }                               from 'ngx-toastr';
import { CheckTermsConditionsComponent }               from 'src/app/modals/check-terms-conditions/check-terms-conditions.component';
import { TermsConditionsService }                      from 'src/app/services/terms-conditions.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent, IonicModule],
  providers: [ModalController],
})
export class LoginPage {
  @ViewChildren('pinInput') pinInputs!: QueryList<ElementRef>;
  countries: Country[] = [];
  codeCountry = 'IT';

  codePhone = '';
  phone = '';

  formLogin: FormGroup = this.formBuilder.group({
    phonePrefix: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required]),
    pin: this.formBuilder.array(
      Array(5)
        .fill('')
        .map(() => new FormControl(''))
    ),
  });

  @Input() user: User | Company | any;
  phoneCheck: boolean = false;
  showPin = false;

  createUnikaWallet: boolean = false;

  subscriptions: Subscription[] = [];

  constructor(
    private countryService: CountryService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authenticationService: AuthenticationService,
    private walletService: WalletService,
    private userService: UserService,
    private toastr: ToastrService,
    private modalCtrl: ModalController,
    private termsConditionsService: TermsConditionsService,
    private navController: NavController
  ) {
    const userSub = this.authenticationService
      .getUser()
      .subscribe((response: any) => {
        this.user = response;
      });
    const createWalletUnikaSub = this.termsConditionsService
      .getCreateWalletUnika()
      .subscribe((response: any) => {
        this.createUnikaWallet = response;
      });
    this.subscriptions.push(userSub, createWalletUnikaSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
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
    const codePhone = this.codePhone
      ? this.codePhone
      : user.country?.phonePrefix;
    const phone = this.phone ? this.phone : user.phoneNumber;
    this.formLogin.controls['phonePrefix'].setValue(
      codePhone ? codePhone : '+39'
    );
    this.formLogin.controls['phone'].setValue(phone ? phone : '');
  }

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

  addPinValidators() {
    const pinArray = this.formLogin.get('pin') as FormArray;
    pinArray.controls.forEach((control) => {
      control.setValidators([Validators.required]);
      control.updateValueAndValidity();
    });
  }

  phoneCheckFuntion() {
    if (!this.phoneCheck) {
      this.checkPhone();
      return;
    }
    if (this.phoneCheck) this.login();
  }

  checkPhone() {
    this.userService
      .getUserByPhone(
        this.formLogin.controls['phonePrefix'].value,
        this.formLogin.controls['phone'].value
      )
      .subscribe({
        next: (response) => {
          if (!response) {
            this.toastr.error('Utente non registrato');
            this.goToRegister(false);
            return;
          }
          if (
            response.userApplication &&
            response.userApplication.some(
              (app) => app.application?.name === 'unika'
            )
          ) {
            this.phoneCheck = true;
            this.addPinValidators();
          } else {
            this.openModalCheckTerms();
          }
        },
      });
  }

  login() {
    if (this.formLogin.invalid) return;

    const pin = this.pinControls.value.join('');
    const dataLogin: LoginRequets = {
      pin,
      phone: this.formLogin.controls['phone'].value.toString(),
      countryCode: this.codeCountry,
    };
    this.authenticationService
      .login(dataLogin)
      .pipe(
        switchMap((loginResponse) => {
          const unikaTerms$ = this.createUnikaWallet
            ? this.termsConditionsService.getAppsIds()
            : of(null);
          const unikaWallet$ = this.createUnikaWallet
            ? this.walletService.createWalletUnika({
                name: 'My Wallet',
                userId: loginResponse.userID!,
                countryCode: loginResponse.countryCode!,
                isNik: true,
              })
            : of(null);
          return forkJoin({
            unikaTerms: unikaTerms$,
            unikaWallet: unikaWallet$,
          }).pipe(
            map(() => {
              return { loginResponse };
            })
          );
        })
      )
      .subscribe({
        next: () => {
          this.walletService.loadDataWallets();
          this.router.navigateByUrl('/tabs', { replaceUrl: true });
        },
      });
  }

  async openModalCheckTerms() {
    const modal = await this.modalCtrl.create({
      component: CheckTermsConditionsComponent,
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();

    const data = await modal.onDidDismiss();

    if (data.data.acept) {
      this.phoneCheck = true;
      this.addPinValidators();
    }
  }

  changePin() {
    this.router.navigateByUrl('/change-pin', { replaceUrl: false });
  }

  async goToRegister(newUser: boolean) {
    this.navController.navigateRoot(['sing-up'], {
      queryParams: {
        phone: newUser ? null : this.formLogin.controls['phone'].value,
        phonePrefix: newUser
          ? null
          : this.formLogin.controls['phonePrefix'].value,
        codeCountry: newUser ? null : this.codeCountry,
      },
    });
  }
}
