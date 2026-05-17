import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewCoPage } from './new-co.page';

describe('NewCoPage', () => {
  let component: NewCoPage;
  let fixture: ComponentFixture<NewCoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NewCoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
