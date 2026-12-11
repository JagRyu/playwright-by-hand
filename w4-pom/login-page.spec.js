import { expect, test } from "@playwright/test";
import { LoginPage } from "./LoginPage";

test('로그인 페이지 - 성공', async({page})=>{
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page.getByText('Products')).toBeVisible();
})

test('로그인 페이지 - 비밀번호 틀림', async({page})=>{
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'wrong');
    await expect(page.getByText('Username and password do not match')).toBeVisible();
})