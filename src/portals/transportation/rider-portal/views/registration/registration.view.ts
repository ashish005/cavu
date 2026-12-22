import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {RiderService} from "../../services/rider.service";
import {Rider} from "../../domains/rider.serializer";

@Component({
  selector: 'app-rider-registration',
  templateUrl: './registration.view.html',
  standalone: false
})
export class RegistrationView implements OnInit {
  registrationForm: FormGroup;
  isLoading = false;
  errorMsg: string = '';
  successMsg: string = '';
  serviceLocations: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private riderService: RiderService,
    private activatedRoute: ActivatedRoute
  ) {
    this.registrationForm = this.fb.group({
      serviceLocationId: ['', Validators.required],
      name: ['', Validators.required],
      mobileNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      emailId: ['', [Validators.required, Validators.email]],
      city: [''],
      locationConsent: [true],
      contactsConsent: [true],
      referralCode: ['']
    });
  }

  ngOnInit(){
    this.riderService.getServiceLocations().subscribe({
      next: (resp: any) => {
        const raw = Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []);
        this.serviceLocations = raw.filter((l: any) => l.isActive !== false);
      },
      error: () => { this.serviceLocations = []; }
    });
  }

  onSubmit() {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.riderService.register(this.registrationForm.value).subscribe({
      next: (rider: Rider) => {
        this.successMsg = 'Registration successful! Redirecting to dashboard...';
        setTimeout(() => {
          this.router.navigate(['../dashboard'], {relativeTo: this.activatedRoute});
        }, 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err?.error?.message || err?.message || 'Registration failed. Please try again.';
      }
    });
  }
}