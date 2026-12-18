import { BasePage } from '../BasePage.js';
import { timeouts } from '../../config/timeouts.js';

// Profile menu in the top-right header, shown on every page after sign-in
export class ProfileMenu extends BasePage {
  constructor(page, displayName) {
    super(page);
    this.displayName   = displayName;
    this.profileButton = page.getByRole('button', { name: displayName });
    this.menu          = page.getByRole('menu');
    this.menuItems     = this.menu.getByRole('menuitem');
    this.logOutItem    = this.menu.getByRole('menuitem', { name: 'Log Out' });
  }

  menuItem(name) {
    return this.menu.getByRole('menuitem', { name });
  }

  async open() {
    await this.profileButton.click();
  }

  // Use when the menu is already open
  async clickLogOut() {
    await this.logOutItem.click();
  }

  // Opens the menu, then logs out
  async logOut() {
    await this.open();
    await this.clickLogOut();
  }

  // Cleanup only: logs out if still signed in, never throws.
  // Keeps tests from leaving open sessions on the shared QA account.
  async logOutIfSignedIn() {
    if (!this.displayName || this.page.isClosed()) return false;
    try {
      if (!(await this.profileButton.isVisible())) return false;
      await this.logOut();
      await this.profileButton.waitFor({ state: 'hidden', timeout: timeouts.serverResponse });
      return true;
    } catch {
      return false;
    }
  }
}
