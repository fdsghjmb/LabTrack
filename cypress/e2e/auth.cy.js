import { uniqueEmail } from '../support/commands';

describe('Авторизація', () => {
  it('перенаправляє неавторизованого користувача на сторінку входу', () => {
    cy.visit('/labs');
    cy.url().should('include', '/login');
    cy.get('[data-cy=auth-form]').should('be.visible');
  });

  it('вкладка «Реєстрація» додає поле імені', () => {
    cy.visit('/login');
    cy.get('[data-cy=name]').should('not.exist');
    cy.get('[data-cy=tab-register]').click();
    cy.get('[data-cy=name]').should('be.visible');
    cy.get('[data-cy=submit]').should('contain', 'Створити акаунт');
  });

  it('реєструє нового користувача й пускає до списку робіт', () => {
    cy.register('Олена');
    cy.get('[data-cy=user-name]').should('have.text', 'Олена');
    cy.contains('h1', 'Мої лабораторні').should('be.visible');
  });

  it('показує помилку при невірному паролі', () => {
    cy.visit('/login');
    cy.get('[data-cy=email]').type(uniqueEmail());
    cy.get('[data-cy=password]').type('wrong-pass');
    cy.get('[data-cy=submit]').click();
    cy.get('[data-cy=auth-error]').should('contain', 'Невірна пошта або пароль');
    cy.url().should('include', '/login');
  });

  it('не дає зареєструвати ту саму пошту двічі', () => {
    cy.register('Іван').then((email) => {
      cy.get('[data-cy=logout]').click();
      cy.get('[data-cy=tab-register]').click();
      cy.get('[data-cy=name]').type('Іван');
      cy.get('[data-cy=email]').type(email);
      cy.get('[data-cy=password]').type('secret123');
      cy.get('[data-cy=submit]').click();
      cy.get('[data-cy=auth-error]').should('contain', 'вже існує');
    });
  });

  it('входить повторно після виходу', () => {
    cy.register().then((email) => {
      cy.get('[data-cy=logout]').click();
      cy.url().should('include', '/login');
      cy.get('[data-cy=email]').type(email);
      cy.get('[data-cy=password]').type('secret123');
      cy.get('[data-cy=submit]').click();
      cy.url().should('include', '/labs');
    });
  });

  it('вхід не залежить від регістру пошти', () => {
    cy.register().then((email) => {
      cy.get('[data-cy=logout]').click();
      cy.get('[data-cy=email]').type(email.toUpperCase());
      cy.get('[data-cy=password]').type('secret123');
      cy.get('[data-cy=submit]').click();
      cy.url().should('include', '/labs');
    });
  });

  it('зберігає сесію після перезавантаження сторінки', () => {
    cy.register('Олена');
    cy.reload();
    cy.get('[data-cy=user-name]').should('have.text', 'Олена');
  });

  it('після виходу закриті сторінки знову недоступні', () => {
    cy.register();
    cy.get('[data-cy=logout]').click();
    cy.url().should('include', '/login');
    cy.visit('/labs/new');
    cy.url().should('include', '/login');
  });
});
