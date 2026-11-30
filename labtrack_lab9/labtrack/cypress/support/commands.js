const TOKEN_KEY = 'labtrack.token';

// Унікальна пошта на кожен виклик: тести не впливають один на одного на сервері.
export function uniqueEmail() {
  return `user${Date.now()}${Math.floor(Math.random() * 1e6)}@uzhnu.edu.ua`;
}

// Дата РРРР-ММ-ДД зі зсувом у днях від сьогодні.
export function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Реєстрація через форму: повертає пошту, щоб тест міг увійти знову.
Cypress.Commands.add('register', (name = 'Іван', email = uniqueEmail()) => {
  cy.visit('/login');
  cy.get('[data-cy=tab-register]').click();
  cy.get('[data-cy=name]').type(name);
  cy.get('[data-cy=email]').type(email);
  cy.get('[data-cy=password]').type('secret123');
  cy.get('[data-cy=submit]').click();
  cy.url().should('include', '/labs');
  return cy.wrap(email);
});

// Створює користувача напряму через API (без UI) і повертає { token, email }.
Cypress.Commands.add('apiRegister', (name = 'Іван', email = uniqueEmail()) => {
  return cy
    .request('POST', '/api/auth/register', { name, email, password: 'secret123' })
    .then(({ body }) => ({ token: body.token, email }));
});

// Створює лабораторну напряму через API від імені користувача з токеном.
Cypress.Commands.add('apiCreateLab', (token, lab) => {
  const body = {
    subject: 'Веб',
    number: 1,
    title: 'Тема',
    deadline: isoDate(10),
    status: 'todo',
    ...lab,
  };
  return cy.request({
    method: 'POST',
    url: '/api/labs',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
});

// Відкриває сторінку вже авторизованим: токен кладеться у localStorage до завантаження застосунку.
Cypress.Commands.add('visitAs', (token, path = '/labs') => {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    },
  });
});

// Заповнює й відправляє форму лабораторної.
Cypress.Commands.add('submitLabForm', ({ subject, number = 1, title, deadline }) => {
  cy.get('[data-cy=subject]').type(subject);
  cy.get('[data-cy=number]').clear();
  cy.get('[data-cy=number]').type(String(number));
  cy.get('[data-cy=title]').type(title);
  cy.get('[data-cy=deadline]').type(deadline);
  cy.get('[data-cy=save]').click();
});
