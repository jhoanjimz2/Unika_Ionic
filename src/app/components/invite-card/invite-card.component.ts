import { Component, Input, OnInit } from '@angular/core';
import { Share }                    from '@capacitor/share';
import { CryptoService }            from 'src/app/services/crypto.service';

import { environment }              from 'src/environments/environment';

@Component({
  selector: 'app-invite-card',
  templateUrl: './invite-card.component.html',
  styleUrls: ['./invite-card.component.scss'],
})
export class InviteCardComponent implements OnInit {
  @Input() image = 'assets/images/invite_2.png';

  constructor(
    private cryptoService: CryptoService
  ) {}

  ngOnInit() {}

  async shareApp() {
    const user = localStorage.getItem('appUnika_user');
    const userIdEncrypt = this.cryptoService.encrypt(JSON.parse(user!).userID);
    const url = userIdEncrypt
      ? `${environment.urlRegister}?promoCode=${userIdEncrypt}`
      : `${environment.urlRegister}`;

    const data = {
      title: 'Unika App',
      text: "Ciao, come va? Ti scrivo per invitarti nel gruppo di Unika. Sosteniamo l'economia reale utilizzando la finanza digitale. Se ti interessa investire in imprese etiche con eccellente redditivita e proteggere il tuo denato ora puoi farlo. Scopri Unika adesso.",
      url,
      dialogTitle: 'Unika App',
    };
    await Share.share(data);
  }
}
