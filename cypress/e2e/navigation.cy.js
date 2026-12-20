import { isoDate } from '../support/commands';

describe('Маршрутизація й навігація', () => {
  beforeEach(() => {
    cy.apiRegister('Олена').then(({ token }) => {
      cy.apiCreateLab(token, { title: 'Роутінг', deadline: isoDate(4) }).then(
        ({ body }) => {
          cy.wrap(body.id).as('labId');
        },
      );
      cy.visitAs(token, '/');
    });
  });

  it('відкриває головну сторінку з привітанням', () => {
    cy.contains('h1', 'Вітаємо, Олена!').should('be.visible');
  });

  it('переходить між сторінками через меню й підсвічує активний пункт', () => {
    cy.contains('a', 'Головна').should('have.class', 'active');
    cy.contains('a', 'Мої лабораторні').click();
    cy.url().should('match', /\/labs$/);
    cy.contains('a', 'Мої лабораторні').should('have.class', 'active');
    cy.contains('a', 'Головна').should('not.have.class', 'active');
  });

  it('пункт «Мої лабораторні» лишається активним на сторінці додавання', () => {
    cy.contains('a', '+ Додати лабораторну').click();
    cy.url().should('include', '/labs/new');
    cy.contains('a', 'Мої лабораторні').should('have.class', 'active');
  });

  it('невідомий шлях веде на головну', () => {
    cy.visit('/qwerty');
    cy.url().should('match', /\/$/);
    cy.contains('h1', 'Вітаємо').should('be.visible');
  });

  it('авторизованого користувача зі сторінки входу веде до списку', () => {
    cy.visit('/login');
    cy.url().should('include', '/labs');
  });

  it('адреса редагування містить id і відкривається напряму', () => {
    cy.get('@labId').then((id) => {
      cy.visit(`/labs/${id}/edit`);
      cy.get('[data-cy=title]').should('have.value', 'Роутінг');
    });
  });

  it('для неіснуючого id показує повідомлення, а не порожню форму', () => {
    cy.visit('/labs/nope/edit');
    cy.get('[data-cy=not-found]').should('be.visible');
    cy.get('[data-cy=lab-form]').should('not.exist');
  });

  it('кнопка «Назад» браузера повертає на попередню сторінку', () => {
    cy.contains('a', 'Мої лабораторні').click();
    cy.url().should('match', /\/labs$/);
    cy.go('back');
    cy.url().should('match', /\/$/);
  });
});
