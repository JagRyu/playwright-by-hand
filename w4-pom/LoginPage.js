export class LoginPage {
    constructor(page) {
        this.page = page;
        this.username = page.getByPlaceholder('Username');
        this.password = page.getByPlaceholder('Password');
        this.loginButton = page.getByRole('button', { name: 'Login' });
    }


    async goto() {
        await this.page.goto('https://www.saucedemo.com');
    }

    async login(user, password) {
        await this.username.fill(user);
        await this.password.fill(password);
        await this.loginButton.click();
    }
}