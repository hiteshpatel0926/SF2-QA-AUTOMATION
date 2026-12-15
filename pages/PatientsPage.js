import { BasePage } from './BasePage.js';

export class PatientsPage extends BasePage {
  constructor(page) {
    super(page);
    this.expectedTitle = 'Alopex Health | Patients';
    this.urlPattern = /patients/;
    this.heading = page.getByRole('heading', { name: 'Patients' });
  }
}