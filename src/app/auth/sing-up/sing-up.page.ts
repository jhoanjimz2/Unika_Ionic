import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { provideNgxMask } from 'ngx-mask';

import { ModalController, IonicModule } from '@ionic/angular';
import { HeaderComponent } from 'src/app/components/header/header.component';
import { User } from 'src/app/interfaces/roles/user';
import { CryptoService } from 'src/app/services/crypto.service';
import { UserService } from 'src/app/services/user.service';
import { CheckPhoneComponent } from './components/check-phone/check-phone.component';
import { CreatePinComponent } from './components/create-pin/create-pin.component';

@Component({
  selector: 'app-sing-up',
  templateUrl: './sing-up.page.html',
  styleUrls: ['./sing-up.page.scss'],
  standalone: true,
  imports: [
    HeaderComponent,
    CommonModule,
    IonicModule,
    CheckPhoneComponent,
    CreatePinComponent,
  ],
  providers: [provideNgxMask()],
})
export class SingUpPage implements OnInit {
  user: User = {} as User;
  phone = '';
  phonePrefix = '';
  codeCountry = '';
  promoCode = '';

  constructor(
    private route: ActivatedRoute,
    private cryptoService: CryptoService,
    private userSerice: UserService,
    private modalController: ModalController
  ) {}

  async ngOnInit() {
    console.log(this.user);
    // this.checkWelcomeStatus();
    // this.user.id = '5521e37e-51ff-487a-abaa-ba477da0ba76';
    // this.user.userID = 'ES00000000000001';
    // this.user.pinActive = true;

    this.route.queryParams.subscribe(async (params: any) => {
      const promoCode = params.promoCode;
      this.phone = params.phone;
      this.phonePrefix = params.phonePrefix;
      this.codeCountry = params.codeCountry;

      if (!promoCode) {
        return;
      }

      const promoCodeDecrypt = await this.cryptoService.decrypt(promoCode);
      if (!promoCodeDecrypt) return;
      this.checkPromoCode(promoCodeDecrypt);
    });
  }

  getUser(ev: User) {
    console.log(ev);
    this.user = ev;
  }

  checkPromoCode(promoCode: string) {
    this.userSerice.checkPromoCode(promoCode).subscribe({
      next: () => {
        console.log({ promoCode });
        this.user.promoCode = promoCode;
        this.promoCode = promoCode;
        console.log(this.user);
      },
    });
  }

  async checkWelcomeStatus() {
    // const welcome = localStorage.getItem('passaparola_welcome');
    // if (!welcome) {
    //   const modal = await this.modalController.create({
    //     component: ModalWelcomeComponent,
    //     cssClass: 'modal-full-screen',
    //     backdropDismiss: false,
    //   });
    //   await modal.present();
    //   localStorage.setItem('passaparola_welcome', 'true');
    // }
  }
}
