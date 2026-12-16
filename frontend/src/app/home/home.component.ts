import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiService, EnquiryRequest } from '../api.service';

interface Course {
  icon: string;
  name: string;
  duration: string;
  fee: string;
  summary: string;
  topics: string[];
}

interface EnquiryForm {
  name: string;
  email: string;
  mobile: string;
  course: string;
  branch: string;
  message: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  menuOpen = false;
  admissionBusy = false;
  contactBusy = false;
  admissionMessage = '';
  contactMessage = '';

  admission: EnquiryForm = {
    name: '',
    email: '',
    mobile: '',
    course: '',
    branch: '',
    message: ''
  };

  contact: EnquiryForm = {
    name: '',
    email: '',
    mobile: '',
    course: '',
    branch: '',
    message: ''
  };

  readonly courses: Course[] = [
    {
      icon: '▣',
      name: 'Basic Computer Course',
      duration: '3 Months',
      fee: 'Call for fee',
      summary: 'Build confidence with computers and everyday digital tools.',
      topics: ['MS Office', 'Internet & Email', 'Typing']
    },
    {
      icon: '▤',
      name: 'DCA',
      duration: '6 Months',
      fee: '₹8,000',
      summary: 'A practical foundation in computer applications.',
      topics: ['Windows & MS Office', 'Tally', 'Internet']
    },
    {
      icon: '▦',
      name: 'ADCA',
      duration: '12 Months',
      fee: '₹15,000',
      summary: 'A broad diploma with programming and database skills.',
      topics: ['DCA modules', 'C & C++', 'Database']
    },
    {
      icon: '⌘',
      name: 'Web Development',
      duration: '6 Months',
      fee: '₹12,000',
      summary: 'Learn to create responsive websites and web experiences.',
      topics: ['HTML, CSS, JavaScript', 'Bootstrap', 'PHP & MySQL']
    },
    {
      icon: '⌁',
      name: 'Full Stack Development',
      duration: '12 Months',
      fee: '₹25,000',
      summary: 'Build full web applications from interface to backend.',
      topics: ['Frontend development', 'Backend & database', 'Live projects']
    },
    {
      icon: 'Py',
      name: 'Python Programming',
      duration: '6 Months',
      fee: '₹10,000',
      summary: 'Learn Python fundamentals and start building projects.',
      topics: ['Python basics & OOP', 'Django introduction', 'Projects']
    },
    {
      icon: '▥',
      name: 'Data Science',
      duration: '12 Months',
      fee: '₹30,000',
      summary: 'Explore data analysis, visualization and applied projects.',
      topics: ['Data analysis', 'Visualization', 'Practical projects']
    },
    {
      icon: '✦',
      name: 'AI & Machine Learning',
      duration: '12 Months',
      fee: '₹35,000',
      summary: 'An introduction to modern AI concepts and ML projects.',
      topics: ['Artificial intelligence', 'Machine learning', 'Deep learning']
    },
    {
      icon: '◈',
      name: 'PGDCA',
      duration: '12 Months',
      fee: '₹18,000',
      summary: 'Advanced computer applications with practical learning.',
      topics: ['Office applications', 'Programming', 'Project work']
    }
  ];

  readonly branches = ['Chiutaha', 'Prayagraj', 'Varanasi', 'Gorakhpur'];
  readonly feeRows = this.courses.filter(course => course.fee.startsWith('₹'));

  submitAdmission(form: NgForm): void {
    this.submit('ADMISSION', this.admission, form);
  }

  submitContact(form: NgForm): void {
    this.submit('CONTACT', this.contact, form);
  }

  navigateToSection(id: string, event: MouseEvent): void {
    event.preventDefault();
    this.menuOpen = false;

    const target = document.getElementById(id);
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - 86;
    window.history.pushState(null, '', `#${id}`);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  private submit(type: 'ADMISSION' | 'CONTACT', data: EnquiryForm, form: NgForm): void {
    if (form.invalid) {
      return;
    }

    const isAdmission = type === 'ADMISSION';

    if (isAdmission) {
      if (this.admissionBusy) return;
      this.admissionBusy = true;
      this.admissionMessage = '';
    } else {
      if (this.contactBusy) return;
      this.contactBusy = true;
      this.contactMessage = '';
    }

    const payload: EnquiryRequest = {
      type,
      name: data.name.trim(),
      email: data.email.trim() || undefined,
      mobile: data.mobile.trim(),
      course: data.course || undefined,
      branch: data.branch || undefined,
      message: data.message.trim() || undefined
    };

    this.api.submitEnquiry(payload)
        .pipe(
            finalize(() => {
              if (isAdmission) {
                this.admissionBusy = false;
              } else {
                this.contactBusy = false;
              }

              this.cdr.detectChanges();
            })
        )
        .subscribe({
          next: response => {
            if (isAdmission) {
              this.admissionMessage = response.message;
            } else {
              this.contactMessage = response.message;
            }
          },
          error: (error: HttpErrorResponse) => {
            const fields = error.error?.fields as Record<string, string> | undefined;
            const details = fields
                ? Object.entries(fields)
                    .map(([field, reason]) => `${field}: ${reason}`)
                    .join('; ')
                : error.error?.message;

            const message = details
                ? `Could not send your enquiry. ${details}`
                : 'Could not send your enquiry. Please check that the website service is running and try again.';

            if (isAdmission) {
              this.admissionMessage = message;
            } else {
              this.contactMessage = message;
            }
          }
        });
  }
}
