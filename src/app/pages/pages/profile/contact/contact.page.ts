import { Component }                                                            from '@angular/core';
import { HeaderComponent }                                                      from 'src/app/components/header/header.component';
import {
  IonContent,
  IonCard,
  IonGrid,
  IonCol,
  IonRow,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonButton
} from '@ionic/angular/standalone';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule }                                                         from '@angular/common';
import { User }                                                                 from 'src/app/interfaces/roles/user';
import { Country }                                                              from 'src/app/interfaces/country/country';
import { CountryService }                                                       from 'src/app/services/country.service';
import { AuthenticationService }                                                from 'src/app/auth/service/authentication.service';
import { UserService }                                                          from 'src/app/services/user.service';
import { ToastrService }                                                        from 'ngx-toastr';
import { NavController }                                                        from '@ionic/angular';
import { Subscription }                                                         from 'rxjs';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    HeaderComponent,
    IonCard,
    IonGrid,
    IonCol,
    IonRow,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    ReactiveFormsModule,
    CommonModule
  ]
})
export class ContactPage {
  user: User = {} as User;
  countries: Country[] = [];
  formContact: FormGroup = {} as FormGroup;
  subscriptions: Subscription[] = [];

  constructor(
    private formBuild: FormBuilder,
    private countryService: CountryService,
    private authenticationService: AuthenticationService,
    private userService: UserService,
    private toastr: ToastrService,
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
    this.buildFormContact();
    this.getCountries();
    this.getUser();
  }

  ionViewDidEnter() {
    this.getUser();
  }

  buildFormContact() {
    this.formContact = this.formBuild.group({
      idCountry: new FormControl(
        this.user.country?.id ? this.user.country?.id : '',
        [Validators.required]
      ),
      phone: new FormControl(
        this.user.phoneNumber ? this.user.phoneNumber : '',
        [Validators.required]
      ),
      email: new FormControl(this.user.email ? this.user.email : '', [
        Validators.required,
        Validators.email,
      ]),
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

  getUser() {
    this.userService.getUserById(this.user.id!).subscribe({
      next: (response) => {
        this.user = response;
        this.buildFormContact();
      },
    });
  }

  updateEmail() {
    const email = this.formContact.controls['email'].value;
    const user: User = {
      id: this.user.id,
      email,
      phoneNumber: this.user.phoneNumber,
      countryID: this.user.country?.id,
    };
    this.userService.updateUser(user).subscribe({
      next: (response) => {
        this.user.email = response.email;
        this.authenticationService.setUser(this.user)
        localStorage.setItem('appUnika_user', JSON.stringify(this.user));
        this.authenticationService.setUser(this.user);
        this.toastr.success('Indirizzo mail aggiornato correttamente');
      },
    });
  }

  changePhone() {
    const phone = {
      idCountry: this.formContact.controls['idCountry'].value,
      phone: this.formContact.controls['phone'].value,
    };
    this.navController.navigateForward(['pages/profile/contact/change-phone'], {
      queryParams: { phone: JSON.stringify(phone) },
    });
  }
}
