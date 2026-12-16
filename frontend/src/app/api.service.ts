import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SiteEnquiry {
  id: number;
  enquiryType: 'ADMISSION' | 'CONTACT';
  fullName: string;
  email: string | null;
  mobile: string;
  courseName: string | null;
  branchName: string | null;
  message: string | null;
  status: string;
  submittedAt: string;
}

export interface EnquiryRequest {
  type: 'ADMISSION' | 'CONTACT';
  name: string;
  email?: string;
  mobile: string;
  course?: string;
  branch?: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1';

  submitEnquiry(request: EnquiryRequest): Observable<{ id: number; message: string }> {
    return this.http.post<{ id: number; message: string }>(`${this.base}/public/site-enquiries`, request);
  }

  adminLogin(username: string, password: string): Observable<{ accessToken: string; role: string; expiresInSeconds: number }> {
    return this.http.post<{ accessToken: string; role: string; expiresInSeconds: number }>(
      `${this.base}/admin/auth/login`, { username, password });
  }

  adminEnquiries(token: string): Observable<SiteEnquiry[]> {
    return this.http.get<SiteEnquiry[]>(`${this.base}/admin/site-enquiries`, { headers: this.auth(token) });
  }

  updateStatus(id: number, status: string, token: string): Observable<{ id: number; status: string }> {
    return this.http.patch<{ id: number; status: string }>(
      `${this.base}/admin/site-enquiries/${id}/status`, { status }, { headers: this.auth(token) });
  }

  private auth(token: string): HttpHeaders { return new HttpHeaders({ Authorization: `Bearer ${token}` }); }
}
