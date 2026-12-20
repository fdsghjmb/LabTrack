import { isoDate } from '../support/commands';

describe('Лабораторні роботи: CRUD', () => {
  beforeEach(() => {
    cy.register();
  });

  it('додає лабораторну до списку', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.contains('h1', 'Додати лабораторну').should('be.visible');
    cy.submitLabForm({
      subject: 'Веб-технології',
      title: 'Ідея та мокапи',
      deadline: isoDate(7),
    });

    cy.url().should('match', /\/labs$/);
    cy.get('[data-cy=lab-row]').should('have.length', 1).and('contain', 'Веб-технології');
  });

  it('не дозволяє зберегти предмет із самих пробілів', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.get('[data-cy=subject]').type('   ');
    cy.get('[data-cy=number]').type('1');
    cy.get('[data-cy=title]').type('Тема');
    cy.get('[data-cy=deadline]').type(isoDate(5));
    cy.get('[data-cy=save]').click();
    cy.get('[data-cy=form-error]').should('be.visible');
    cy.url().should('include', '/labs/new');
  });

  it('зберігає лабораторні на сервері після перезавантаження', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({ subject: 'Алгоритми', title: 'Сортування', deadline: isoDate(7) });
    cy.reload();
    cy.get('[data-cy=lab-row]').should('have.length', 1).and('contain', 'Сортування');
  });

  it('змінює статус і оновлює прогрес семестру', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({ subject: 'Алгоритми', title: 'Сортування', deadline: isoDate(7) });
    cy.get('[data-cy=progress-text]').should('contain', '0 з 1 захищено');

    cy.get('[data-cy=status-select]').select('Захищено');
    cy.get('[data-cy=progress-text]').should('contain', '1 з 1 захищено · 100%');
  });

  it('редагує лабораторну, а форма не порожніє після перезавантаження', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({ subject: 'Алгоритми', title: 'Сортування', deadline: isoDate(7) });

    cy.get('[data-cy=edit-lab]').click();
    cy.contains('h1', 'Редагувати лабораторну').should('be.visible');
    cy.reload();
    cy.get('[data-cy=subject]').should('have.value', 'Алгоритми');

    cy.get('[data-cy=title]').clear();
    cy.get('[data-cy=title]').type('Швидке сортування');
    cy.get('[data-cy=save]').click();
    cy.get('[data-cy=lab-row]').should('contain', 'Швидке сортування');
  });

  it('«Скасувати» повертає до списку без збереження', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.get('[data-cy=subject]').type('Щось');
    cy.contains('button', 'Скасувати').click();
    cy.url().should('match', /\/labs$/);
    cy.get('[data-cy=empty]').should('exist');
  });

  it('видаляє лабораторну', () => {
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({ subject: 'Алгоритми', title: 'Сортування', deadline: isoDate(7) });
    cy.get('[data-cy=remove-lab]').click();
    cy.get('[data-cy=lab-row]').should('not.exist');
    cy.get('[data-cy=empty]').should('exist');
  });
});
