import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ProfileChangePhoneSuccessComponent } from './profile-change-phone-success.component';

describe('ProfileChangePhoneSuccessComponent', () => {
  let component: ProfileChangePhoneSuccessComponent;
  let fixture: ComponentFixture<ProfileChangePhoneSuccessComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ProfileChangePhoneSuccessComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileChangePhoneSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
