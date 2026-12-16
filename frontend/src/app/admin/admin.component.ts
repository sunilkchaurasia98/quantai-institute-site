import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiService, SiteEnquiry } from '../api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  username = '';
  password = '';
  token = '';
  enquiries: SiteEnquiry[] = [];
  busy = false;
  loginBusy = false;
  error = '';
  info = '';
  searchText = '';
  typeFilter: 'ALL' | 'ADMISSION' | 'CONTACT' = 'ALL';
  statusFilter = 'ALL';

  ngOnInit(): void {
    this.token = sessionStorage.getItem('quantai-admin-token') ?? '';
    if (this.token) this.loadEnquiries();
  }

  login(): void {
    this.error = '';
    this.loginBusy = true;

    this.api.adminLogin(this.username, this.password)
        .pipe(
            finalize(() => {
              this.loginBusy = false;
              this.cdr.detectChanges();
            })
        )
        .subscribe({
          next: response => {
            this.token = response.accessToken;
            sessionStorage.setItem('quantai-admin-token', this.token);
            this.password = '';
            this.loadEnquiries();
          },
          error: (error: HttpErrorResponse) => {
            this.error = error.status === 401
                ? 'Email or password is incorrect.'
                : error.status === 0
                    ? 'Cannot reach the backend. Confirm Spring Boot is running on port 8080.'
                    : error.error?.message || 'Sign-in failed. Please try again.';
          }
        });
  }

  loadEnquiries(): void {
    this.error = '';
    this.busy = true;

    this.api.adminEnquiries(this.token)
        .pipe(
            finalize(() => {
              this.busy = false;
              this.cdr.detectChanges();
            })
        )
        .subscribe({
          next: rows => {
            this.enquiries = rows;
          },
          error: () => {
            this.logout();
            this.error = 'Your Admin session ended. Please sign in again.';
          }
        });
  }

  countNew(): number {
    return this.enquiries.filter(item => item.status === 'NEW').length;
  }

  countAdmissions(): number {
    return this.enquiries.filter(item => item.enquiryType === 'ADMISSION').length;
  }

  countContactMessages(): number {
    return this.enquiries.filter(item => item.enquiryType === 'CONTACT').length;
  }

  get visibleEnquiries(): SiteEnquiry[] {
    const query = this.searchText.trim().toLowerCase();

    return this.enquiries.filter(item => {
      const matchesType =
          this.typeFilter === 'ALL' || item.enquiryType === this.typeFilter;
      const matchesStatus =
          this.statusFilter === 'ALL' || item.status === this.statusFilter;

      const searchable = [
        item.fullName,
        item.email,
        item.mobile,
        item.courseName,
        item.branchName,
        item.message,
        item.enquiryType,
        item.status
      ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

      return matchesType && matchesStatus && (!query || searchable.includes(query));
    });
  }

  whatsAppLink(mobile: string): string {
    const digits = mobile.replace(/\D/g, '');
    const internationalNumber = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${internationalNumber}`;
  }

  changeStatus(enquiry: SiteEnquiry, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;

    this.api.updateStatus(enquiry.id, status, this.token)
        .pipe(finalize(() => this.cdr.detectChanges()))
        .subscribe({
          next: result => {
            enquiry.status = result.status;
            this.info = 'Enquiry status updated.';
          },
          error: () => {
            this.error = 'Could not update this enquiry. Please try again.';
          }
        });
  }

  logout(): void {
    sessionStorage.removeItem('quantai-admin-token');
    this.token = '';
    this.enquiries = [];
    this.password = '';
  }
}