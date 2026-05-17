import { Component, Input, OnInit }                                                       from '@angular/core';
import { NgxQrcodeStylingComponent, Options }                                             from 'ngx-qrcode-styling';
import { ToastrService }                                                                  from 'ngx-toastr';
import { Wallet }                                                                         from 'src/app/interfaces/wallet/wallet';
import { IonContent, IonCardHeader, IonCard, IonText, IonIcon, IonCardContent, IonLabel } from '@ionic/angular/standalone';
import { HeaderComponent }                                                                from 'src/app/components/header/header.component';
import { CommonModule }                                                                   from '@angular/common';

@Component({
  selector: 'app-qr-code',
  templateUrl: './qr-code.component.html',
  styleUrls: ['./qr-code.component.scss'],
  imports: [
    CommonModule,
    HeaderComponent,
    IonContent,
    IonCardHeader,
    IonCard,
    IonText,
    IonIcon,
    IonCardContent,
    IonLabel,
    NgxQrcodeStylingComponent
  ]
})
export class QrCodeComponent implements OnInit {
  @Input() data = '';
  @Input() wallet: Wallet = {} as Wallet;
  config: Options = {
    width: 250,
    height: 250,
    data: '',
    image: '/assets/images/u-wallet–2.png',
    margin: 5,
    dotsOptions: {
      color: '#000000',
    },
    backgroundOptions: {
      color: '#ffffff',
    },
    imageOptions: {
      // crossOrigin: 'anonymous',
      margin: 0,
      hideBackgroundDots: false,
      imageSize: 0.5,
      // crossOrigin?: string;
    },
  };

  constructor(
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.config = { ...this.config, data: this.data };
  }

  copyDataToClipboard(): void {
    try {
      navigator.clipboard.writeText(this.data);
      this.toastr.success('Informazioni copiate correttamente');
    } catch (err) {
      this.toastr.error('Non è stato possibile copiare le informazioni');
    }
  }
}
