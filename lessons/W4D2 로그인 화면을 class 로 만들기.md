# W4D2: 로그인 화면을 class 로 만들기

> **손으로 짜는 Playwright** · W4 POM · 17/40회
> 형식: ❓ 답 5분 → 워밍업 5분 → 개념 15분 → 예측 퀴즈 → 손으로 치기 25분 → 설명하기 5분 → 기록 5분
> 오늘 새 문법은 `class` · `constructor` · `this` · `new` 네 개다. 모두 **한 묶음**으로 쓰인다. W4D1 의 `login` 함수를 class 로 옮기면서 배운다.

## W4D1 ❓ 답 (5분, 읽기만)

### 1. `login(page, user)` 에 `page` 를 넘겨야 하는 이유

`page` 는 `test` 가 테스트마다 새로 만들어 주는 **브라우저 리모컨**이다. 이 리모컨은 테스트 함수 안(`async ({ page }) => { ... }`)에만 있다.

```js
// shop.spec.js
test('...', async ({ page }) => {      // ① test 가 리모컨(page)을 만들어 준다
  await login(page, 'standard_user');  // ② 그 리모컨을 login 에 건넨다
});

// login.js  ← 다른 파일이라 ① 의 page 가 보이지 않는다
export async function login(page, user) {  // ③ 건네받은 리모컨
  await page.goto(...);                    // ④ 으로 같은 브라우저를 움직인다
}
```

건네지 않으면 `login` 안에는 리모컨이 없다. W4D1 채점 때 `page` 를 빼고 돌려 보니 175ms 만에 `ReferenceError: page is not defined` 로 실패했다.

그런데 함수로는 부를 때마다 `page` 를 건네야 한다. 로그인 화면에서 할 일이 `goto`, `login`, 에러 확인… 처럼 늘어나면 매번 `page` 를 넘기기 번거롭다. **오늘 배우는 class 는 리모컨을 처음 한 번만 건네받아 보관해 둔다.**

### 2. `export` 한 함수를 `import` 해 쓰는 게 익숙하지 않다

오늘도 같은 모양(`export class` → `import { LoginPage }`)을 쓴다. 쓰다 보면 익숙해진다.

### 3. 프로그램이 커지면 POM 을 어떻게 설계하나

W4 마지막 날에 saucedemo 화면(로그인 · 상품 · 장바구니 · 결제)을 나눠 보면서 다룬다.

## 워밍업 (5분, W4D1 복습)

**1.** W4D1 의 `login.js` 를 열지 말고 떠올린다. `await login(page, 'standard_user')` 에서 `login` 에 건네는 값 두 개는 각각 무엇인가?

- 첫 번째 `page`: 브라우저 페이지
- 두 번째 `'standard_user'`: ID

**2.** 다음 중 **메서드**는 어느 것인가? (W4D1 NOTES 다듬기에서 본 것)

- ① `login(page, 'standard_user')` 의 `login`
- ② `page.goto(...)` 의 `goto`
- 답: 아래 점(.) 으로 인해 goto 가 메서드다.
  
## 개념 (15분)

### 1. class 는 화면 하나의 설계도다

로그인 화면에는 **입력칸 두 개, 버튼 하나**가 있고, 할 수 있는 일은 **열기, 로그인하기**다. 이것을 한 묶음으로 적은 것이 class 다.

새 파일 `LoginPage.js`:

```js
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
```

한 줄씩 보면 이렇다.

| 줄 | 뜻 |
|---|---|
| `export class LoginPage {` | `LoginPage` 라는 설계도를 만들고 다른 파일에서 쓸 수 있게 내놓는다. class 이름은 대문자로 시작한다 |
| `constructor(page) {` | **처음 한 번** 실행되는 준비 칸이다. 여기서 `page`(리모컨)를 건네받는다 |
| `this.page = page;` | 건네받은 리모컨을 **이 물건 안에 보관**한다. `this` 는 "이 물건 자신"이다 |
| `this.username = page.getByPlaceholder('Username');` | Username 입력칸 **쪽지**를 만들어 보관한다 |
| `this.password = ...` · `this.loginButton = ...` | 비밀번호 칸 쪽지, 로그인 버튼 쪽지도 보관한다 |
| `async goto() {` | **메서드**(이 물건이 할 수 있는 일) 하나. 앞에 `function` 을 쓰지 않는다 |
| `await this.page.goto(...)` | 보관해 둔 리모컨(`this.page`)으로 사이트를 연다. `page` 를 다시 건네받지 않는다 |
| `async login(user, password) {` | 두 번째 메서드. 이번엔 비밀번호도 받는다. 틀린 비밀번호 테스트도 쓸 수 있다 |
| `await this.username.fill(user);` | 보관해 둔 쪽지로 입력한다. **`this.` 를 꼭 붙인다** |

W4D1 의 `login` 함수와 비교하면 이렇다.

| | W4D1 함수 | 오늘 class |
|---|---|---|
| `page` 받기 | 부를 때마다 `login(page, ...)` | 처음 한 번 `new LoginPage(page)` |
| 입력칸 찾기 | 함수 안 줄마다 `page.getByPlaceholder(...)` | `constructor` 에서 한 번, `this.username` 으로 보관 |
| 할 수 있는 일 | `login` 하나 | `goto` · `login` (늘리기 쉽다) |

### 2. 테스트에서 `new` 로 찍어 내 쓴다

```js
import { test, expect } from '@playwright/test';
import { LoginPage } from './LoginPage.js';

test('로그인 페이지 - 성공', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page.getByText('Products')).toBeVisible();
});
```

| 줄 | 뜻 |
|---|---|
| `import { LoginPage } from './LoginPage.js'` | 설계도를 가져온다. 끝에 `.js` 를 붙인다 |
| `const loginPage = new LoginPage(page);` | 설계도로 **물건 하나를 찍어 낸다.** 이때 `constructor(page)` 가 실행되어 리모컨과 쪽지들이 보관된다 |
| `await loginPage.goto();` | 그 물건의 `goto` 메서드를 부른다. `page` 를 건네지 않는다 |
| `await loginPage.login('standard_user', 'secret_sauce');` | `login` 메서드를 부른다 |
| `await expect(page.getByText('Products')).toBeVisible();` | 확인은 지금까지처럼 테스트에서 한다 |

이름 두 개를 헷갈리지 않는다: 대문자 `LoginPage` 는 **설계도**, 소문자 `loginPage` 는 **찍어 낸 물건**이다.

> 예전 For Ship 자동화에서 `({ loginPage })` 로 바꿨다가 에러가 났던 경험이 있었다. 그때 하고 싶던 "로그인 화면 물건"이 바로 이 `new LoginPage(page)` 다. `({ loginPage })` 처럼 `test` 가 직접 건네주게 만드는 법은 W5 에서 배운다.

## 예측 퀴즈 (예측만 적는다. 파일은 아직 고치지 않는다)

> 예측 칸은 실행 뒤에도 고치지 않는다. 틀렸으면 아래에 `실제:` 를 따로 적는다.
> 칸마다 하나를 고른다.

**Q1.** `constructor` 는 `goto` **전에** 실행된다. 그때 화면은 아직 빈 페이지라 Username 입력칸이 없다. 그래도 `로그인 페이지 - 성공` 은 통과할까? (확인은 **과제 2**)

- 결과(통과 / 실패 중): 통과
- 이유(한 줄, W3D4 ❓ 답의 "쪽지"를 떠올린다): 해당 위치에 뭘 '하라'는 코드가 아니라 어디인지를 지정하는 코드이기 때문에 통과한다.

**Q2.** 테스트에서 `new` 를 빼고 `const loginPage = LoginPage(page);` 로 쓰면? (확인은 **과제 3**)

- 결과(통과 / 실패 중): 실패
- 걸린 시간(1초 안 / 5초쯤 / 30초쯤 중): 1초 안
- 에러 종류(`TypeError` / `ReferenceError` / `Timeout` 중): new 가 무슨역할 하는지 잘 모르겠어요. ReferenceError
- 실제: TypeError

**Q3.** `LoginPage.js` 의 `login` 메서드에서 `this.` 를 빼고 `await username.fill(user);` 로 쓰면? (확인은 **과제 4**)

- 결과(통과 / 실패 중): 실패
- 걸린 시간(1초 안 / 5초쯤 / 30초쯤 중): 1초 안
- 에러 종류(`TypeError` / `ReferenceError` / `Timeout` 중): TypeError
- 실제: ReferenceError

## 손으로 치기 (25분)

`w4-pom` 폴더에서 한다. W4D1 의 `login.js` · `shop.spec.js` 는 그대로 둔다.

### 과제 1. 설계도 쓰기

`w4-pom/LoginPage.js` 에 개념 1 의 class 를 쓴다. 표를 보면서 한 줄씩 치고, 복사하지 않는다. 파일 이름도 대문자 `L` 로 시작한다.

### 과제 2. 테스트 두 개 (Q1 확인)

`w4-pom/login-page.spec.js` 를 만들고 맨 위에 `import` 두 줄을 쓴다 (개념 2). 테스트 두 개를 쓴다. 두 테스트 모두 `new LoginPage(page)` → `goto()` → `login(...)` 순서다.

| 테스트 이름 | `login` 에 넣을 값 | 마지막 확인 |
|---|---|---|
| `로그인 페이지 - 성공` | `'standard_user'`, `'secret_sauce'` | `await expect(page.getByText('Products')).toBeVisible();` |
| `로그인 페이지 - 비밀번호 틀림` | `'standard_user'`, `'wrong'` | `await expect(page.getByText('Username and password do not match')).toBeVisible();` |

`npx playwright test login-page`

- 결과(몇 passed): 2 passed

### 과제 3. `new` 빼기 (Q2 확인)

1. `로그인 페이지 - 성공` 의 `new LoginPage(page)` 에서 `new ` 를 지운다.
2. `npx playwright test login-page -g "성공"`
   - 실제 결과(통과/실패 · 걸린 시간): 실패, 167ms
   - `Error` 줄 (맨 처음 나오는 한 줄): TypeError: Class constructor LoginPage cannot be invoked without 'new'
3. `new ` 를 다시 넣는다.

### 과제 4. `this.` 빼기 (Q3 확인)

1. `LoginPage.js` 의 `login` 메서드 첫 줄을 `await username.fill(user);` 로 바꾼다.
2. `npx playwright test login-page`
   - 실제 결과(몇 passed · 몇 failed · 걸린 시간 하나): 2 filed, 482ms + 405ms
   - `Error` 줄 (맨 처음 나오는 한 줄): ReferenceError: username is not defined
3. `this.` 를 다시 붙이고, `npx playwright test` 로 **전체가 통과하는지** 확인한다. (`shop` · `login-page` 두 파일)
   - 결과(몇 passed): 5 passed

## 설명하기 (5분)

공식: ① 무엇인가 ② 왜 ③ 내가 본 증거. 물음표 없이 단정한다. **증거는 `실제 결과:` 칸의 숫자나 메시지를 그대로 옮긴다.**

1. `LoginPage` 와 `loginPage` 는 무엇이 다른가? `new` 는 무엇을 하나? (증거: 과제 3 의 `Error` 줄) -> LoginPage 는 로그인 화면의 '설계도'이고, loginPage는 그 설계도로 찍어 낸 물건이다. new 는 설계도로 물건을 하나 만들면서 constructor 를 실행해 리모컨(page)과 쪽지들을 물건 안에 넣어 둔다. new를 빼자 167ms 만에 TypeError: Class constructor LoginPage cannot be invoked without 'new' 로 실패했다.

2. `LoginPage.js` 안에서 `this.username` 처럼 `this.` 를 붙이는 이유는 무엇인가? (증거: 과제 4 의 `Error` 줄) -> this 는 '이 물건 자신' 이다. constructor 에서 쪽지를 this.username 으로 물건 안에 보관했기 때문에, 다른 메서드에서도 this.username 으로 꺼내 써야 한다. this. 를 배자 482ms 만에 ReferenceError: username is not defined 로 실패했다.

붕어빵으로 보면

| 단계 | 붕어빵 | 코드 |
|---|---|---|
| 틀 | 붕어빵 틀 | `class LoginPage { ... }` |
| 굽기 | 틀에 반죽 붓기 | `new LoginPage(page)` |
| 속 넣기 | 구울 때 팥을 넣는다 | `constructor(page) { ... }` |
| 먹기 | 다 구운 붕어빵을 먹는다 | `loginPage.login(...)` |

## 기록 (5분)

`w4-pom/NOTES.md` 에 W4D2 칸을 추가한다. (양식은 채점 때 이해도를 채워서 준다)

커밋 메시지: `W4D2: 로그인 화면을 class 로 만들기`

## 제출

파일을 저장(Ctrl+S)하고 "채점해주세요"로 부른다.
