import { Component, Input }               from '@angular/core';
import { IonContent, IonIcon, IonButton } from "@ionic/angular/standalone";
import { HeaderComponent }                from 'src/app/components/header/header.component';
import { SummaryCommunity }               from 'src/app/interfaces/community/summary-friends.interface';
import { WorldRewardPoints }              from 'src/app/interfaces/community/world-reward-points.interface';
import { User }                           from 'src/app/interfaces/roles/user';
import { ModalController }                from '@ionic/angular';
import { WalletService }                  from 'src/app/services/wallet.service';
import { CommonModule }                   from '@angular/common';
import { FormattNumberPipe }              from 'src/app/pipes/formatt-number.pipe';
import { InviteCardComponent }            from "src/app/components/invite-card/invite-card.component";
import { FriendsByLevelComponent }        from '../friends-by-level/friends-by-level.component';
import { FriendsComponent }               from '../friends/friends.component';

@Component({
  selector: 'app-community-detail',
  templateUrl: './community-detail.component.html',
  styleUrls: ['./community-detail.component.scss'],
  imports: [
    IonButton,
    IonIcon,
    IonContent,
    HeaderComponent,
    CommonModule,
    FormattNumberPipe,
    InviteCardComponent
]
})
export class CommunityDetailComponent {
  @Input() summaryCommunity: SummaryCommunity = {} as SummaryCommunity;
  showAtm = true;
  user: User = {} as User;
  worldRewardPoints: WorldRewardPoints[] = [];

  constructor(
    private modalCtrl: ModalController,
    private walletService: WalletService
  ) {}

  ngOnInit() {
    const user = localStorage.getItem('appUnika_user');
    this.user = user ? JSON.parse(user) : ({} as User);
    this.findWorldRewardPointsByCountry(this.summaryCommunity.countryCode);
  }

  isCurrentLevel(level: number): boolean {
    return this.summaryCommunity?.worldRewardPoints?.level === level;
  }

  findWorldRewardPointsByCountry(contryCode: string) {
    this.walletService.findWorldRewardPointsByCountry(contryCode).subscribe({
      next: (response) => {
        this.worldRewardPoints = response;
        this.getFriendsByLevel();
        this.getEarnings();
      },
    });
  }

  async modalFriends() {
    const modal = await this.modalCtrl.create({
      component: FriendsComponent,
      componentProps: { summaryCommunity: this.summaryCommunity },
    });
    await modal.present();
  }

  getFriendsByLevel() {
    let i = 0;
    this.worldRewardPoints.forEach((world) => {
      const friends = this.summaryCommunity.myFriends.filter(
        (friend) => friend.worldRewardPoints.level === world.level
      );
      this.summaryCommunity.myFriends;
      this.worldRewardPoints[i].friendsBylevel = friends;
      i++;
    });
  }

  getEarnings() {
    let i = 0;
    this.worldRewardPoints.forEach((world) => {
      const friends = this.summaryCommunity.myFriends.filter(
        (friend) => friend.worldRewardPoints.level === world.level
      );
      this.worldRewardPoints[i].earnings = friends.reduce(
        (a, b) => a + b.earnings,
        0
      );
      i++;
    });
  }

  async modalFriendsByLevel(worldRewardPoints: WorldRewardPoints) {
    if ( worldRewardPoints.level > this.summaryCommunity.worldRewardPoints?.level! ) return;

    const modal = await this.modalCtrl.create({
      component: FriendsByLevelComponent,
      componentProps: {
        summaryCommunity: this.summaryCommunity,
        worldRewardPoints,
      },
    });
    await modal.present();
  }


}
