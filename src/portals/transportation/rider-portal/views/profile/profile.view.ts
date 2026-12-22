import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {RiderService} from "../../services/rider.service";
import {Rider} from "../../domains/rider.serializer";

@Component({
  selector: 'app-rider-profile',
  templateUrl: './profile.view.html',
  standalone: false
})
export class ProfileView implements OnInit {
  rider: Rider | null = null;
  isLoading = true;
  isEditing = false;
  errorMsg: string = '';
  successMsg: string = '';

  constructor(
    private riderService: RiderService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading = true;
    this.riderService.getMe().subscribe({
      next: (data: any) => {
        this.rider = data?.data || data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMsg = 'Failed to load profile';
        this.isLoading = false;
      }
    });
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
  }

  saveProfile() {
    if (!this.rider) return;
    this.isLoading = true;
    this.riderService.updateMe({
      name: this.rider.name,
      mobileNo: this.rider.mobileNo,
      emailId: this.rider.emailId,
      city: this.rider.city,
      locationLabel: this.rider.locationLabel,
      locationConsent: this.rider.locationConsent,
      contactsConsent: this.rider.contactsConsent
    }).subscribe({
      next: () => {
        this.successMsg = 'Profile updated successfully';
        this.isEditing = false;
        this.isLoading = false;
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.errorMsg = 'Failed to update profile';
        this.isLoading = false;
      }
    });
  }
}