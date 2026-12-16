CREATE TABLE site_enquiries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  enquiry_type VARCHAR(20) NOT NULL,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(254),
  mobile VARCHAR(30) NOT NULL,
  course_name VARCHAR(140),
  branch_name VARCHAR(140),
  message VARCHAR(2000),
  status VARCHAR(24) NOT NULL DEFAULT 'NEW',
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_site_enquiries_status_time(status, submitted_at)
);
