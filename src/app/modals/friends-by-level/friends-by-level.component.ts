import { Component, Input, OnInit } from '@angular/core';
import { HeaderComponent }          from 'src/app/components/header/header.component';
import { IonContent }               from '@ionic/angular/standalone';
import { SummaryCommunity }         from 'src/app/interfaces/community/summary-friends.interface';
import { User }                     from 'src/app/interfaces/roles/user';
import { Friend }                   from 'src/app/interfaces/friends/friend.interfaces';
import { WorldRewardPoints }        from 'src/app/interfaces/community/world-reward-points.interface';
import { CommunityService }         from 'src/app/services/community.service';
import { UserService }              from 'src/app/services/user.service';
import { FormattNumberPipe }        from 'src/app/pipes/formatt-number.pipe';
import { CommonModule }             from '@angular/common';

@Component({
  selector: 'app-friends-by-level',
  templateUrl: './friends-by-level.component.html',
  styleUrls: ['./friends-by-level.component.scss'],
  imports: [
    IonContent,
    HeaderComponent,
    FormattNumberPipe,
    CommonModule
  ]
})
export class FriendsByLevelComponent  implements OnInit {
  @Input() summaryCommunity: SummaryCommunity = {} as SummaryCommunity;
  @Input() worldRewardPoints: WorldRewardPoints = {} as WorldRewardPoints;
  users: User[] = [];
  userIds: string[] = [];
  friends: Friend[] = [];
  sumariesFriends: SummaryCommunity[] = [];

  constructor(
    private userService: UserService,
    private communityService: CommunityService
  ) {}

  ngOnInit() {
    this.sumariesFriends = this.summaryCommunity.myFriends.filter(
      (friend) =>
        friend.worldRewardPoints.level === this.worldRewardPoints.level
    );
    this.userIds = this.sumariesFriends.map((friend) => friend.userId!);
    if (this.userIds.length > 0) this.getUsers();
  }

  getUsers() {
    this.userService.getUsers(this.userIds).subscribe({
      next: (response) => {
        this.users = response;
        this.getFriends();
      },
    });
  }

  getSummaryCommunityByUserIds(userIds: string[], countryCode: string) {
    this.communityService
      .getSummaryCommunityByUserIds(userIds, countryCode, 0, 0)
      .subscribe({
        next: (response) => {
          this.sumariesFriends = response.filter(
            (sumary) =>
              sumary.worldRewardPoints?.level === this.worldRewardPoints.level
          );
          this.getFriends();
        },
      });
  }

  getFriends() {
    this.users.forEach((user) => {
      this.sumariesFriends.forEach((summary) => {
        if (summary.userId === user.userID) {
          this.friends.push({
            name: user.profile?.name + ' ' + user.profile?.lastName,
            date: this.formatDate(user.createdAt!),
            img: user.profile?.profilePictureUrlFile!,
            summary,
            user,
            earnings: 0,
          });
        }
      });
    });
    this.getEarnings();
  }

  formatDate(date: string) {
    if (!date) return '';
    const arrayDate1 = date.split('T');
    const arrayDate2 = arrayDate1[0].split('-');
    const dateFormat = `${arrayDate2[2]}/${arrayDate2[1]}/${arrayDate2[0]}`;
    return dateFormat;
  }

  getEarnings() {
    let i = 0;
    this.friends.forEach((friend) => {
      this.summaryCommunity.myFriends.forEach((myFriend) => {
        if (friend.summary.userId === myFriend.userId)
          this.friends[i].earnings = myFriend.earnings;
      });
      i++;
    });
  }
}
