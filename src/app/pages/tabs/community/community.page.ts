import { Component }                from '@angular/core';
import { CommonModule }             from '@angular/common';
import { FormsModule }              from '@angular/forms';
import { IonContent, IonIcon }      from '@ionic/angular/standalone';
import { HeaderComponent }          from 'src/app/components/header/header.component';
import { CommunityService }         from 'src/app/services/community.service';
import { SummaryCommunity }         from 'src/app/interfaces/community/summary-friends.interface';
import { CountryService }           from 'src/app/services/country.service';
import { Country }                  from 'src/app/interfaces/country/country';
import { FormattNumberPipe }        from 'src/app/pipes/formatt-number.pipe';
import { CommunityDetailComponent } from 'src/app/modals/community-detail/community-detail.component';
import { ModalController }          from '@ionic/angular';
import { InviteCardComponent }      from 'src/app/components/invite-card/invite-card.component';

interface CommunityCard {
  country: string;
  countryCode: string;
  totalMenbers: number;
  atm: number;
  showAtm: boolean;
}

@Component({
  selector: 'app-community',
  templateUrl: './community.page.html',
  styleUrls: ['./community.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    HeaderComponent,
    CommonModule,
    FormsModule,
    FormattNumberPipe,
    InviteCardComponent,
  ],
})
export class CommunityPage {
  countries: Country[] = [];
  communities: CommunityCard[] = [];
  summaryCommunity: SummaryCommunity[] = [];
  month = 0;
  year = 0;

  constructor(
    private communityService: CommunityService,
    private countryService: CountryService,
    private modalCtrl: ModalController
  ) {
    this.getCountries();
  }

  getCountries() {
    this.countryService.findAll().subscribe({
      next: (response) => {
        this.countries = response;
        this.getSummaryCommunityByCountry();
      },
    });
  }

  getSummaryCommunityByCountry() {
    const user = JSON.parse(localStorage.getItem('appUnika_user')!);
    this.communityService
      // .findSummaryCommunityByCountry('IT00000000000001', this.month, this.year)
      .findSummaryCommunityByCountry(user.userID!, this.month, this.year)
      .subscribe({
        next: (response) => {
          this.summaryCommunity = response;
          this.getDataCommunities();
        },
      });
  }
  getDataCommunities() {
    this.summaryCommunity.forEach((summary) => {
      this.communities.push({
        country: summary.country,
        countryCode: summary.countryCode,
        totalMenbers: summary.communityFriends,
        atm: summary.earnings ? summary.earnings : 0,
        showAtm: true,
      });
    });
    this.sortCommunities();
  }
  sortCommunities() {
    this.communities.sort((a, b) => b.totalMenbers - a.totalMenbers);
  }

  async modalDetail(countryCode: string) {
    const summaryCommunity = this.summaryCommunity.find(
      (summary) => summary.countryCode === countryCode
    );

    if (summaryCommunity?.friends === 0) return;

    const modal = await this.modalCtrl.create({
      component: CommunityDetailComponent,
      componentProps: { summaryCommunity },
    });
    await modal.present();
  }
}
