import { isoDate } from '../support/commands';

// Дані створюються через API, щоб не витрачати час на заповнення форми в кожному тесті.
describe('Список: сортування, пошук, фільтри, терміновість', () => {
  beforeEach(() => {
    cy.apiRegister().then(({ token }) => {
      cy.apiCreateLab(token, {
        subject: 'Веб',
        title: 'Мокапи',
        deadline: isoDate(9),
        status: 'work',
      });
      cy.apiCreateLab(token, {
        subject: 'Алгоритми',
        title: 'Сортування',
        deadline: isoDate(-3),
        status: 'defended',
      });
      cy.apiCreateLab(token, {
        subject: 'Бази даних',
        title: 'Таблиці',
        deadline: isoDate(0),
        status: 'todo',
      });
      cy.visitAs(token, '/labs');
    });
    cy.get('[data-cy=lab-row]').should('have.length', 3);
  });

  const subjects = () => cy.get('[data-cy=lab-row] td:first-child');

  it('сортує за дедлайном: найближчі першими', () => {
    subjects().should(($cells) => {
      expect($cells.toArray().map((c) => c.textContent)).to.deep.equal([
        'Алгоритми',
        'Бази даних',
        'Веб',
      ]);
    });
  });

  it('показує прогрес семестру', () => {
    cy.get('[data-cy=progress-text]').should('contain', '1 з 3 захищено · 33%');
  });

  it('фільтрує за статусом і повертає всі роботи кнопкою «Усі»', () => {
    cy.get('[data-cy=filter-defended]').click();
    cy.get('[data-cy=lab-row]').should('have.length', 1).and('contain', 'Алгоритми');
    cy.get('[data-cy=filter-all]').click();
    cy.get('[data-cy=lab-row]').should('have.length', 3);
  });

  it('шукає за назвою без урахування регістру й показує порожній результат', () => {
    cy.get('[data-cy=search]').type('МОКАПИ');
    cy.get('[data-cy=lab-row]').should('have.length', 1).and('contain', 'Веб');
    cy.get('[data-cy=search]').clear();
    cy.get('[data-cy=search]').type('такої немає');
    cy.get('[data-cy=lab-row]').should('not.exist');
    cy.get('[data-cy=empty]').should('contain', 'не знайдено');
  });

  it('показує мітки терміновості, а для захищеної роботи не показує', () => {
    cy.contains('[data-cy=lab-row]', 'Бази даних').should('contain', 'Сьогодні');
    cy.contains('[data-cy=lab-row]', 'Веб').should('contain', 'Через 9 дн.');
    cy.contains('[data-cy=lab-row]', 'Алгоритми').should('not.contain', 'Прострочено');
  });

  it('показує найближчі роботи на головній сторінці', () => {
    cy.contains('a', 'Головна').click();
    cy.contains('h1', 'Вітаємо').should('be.visible');
    cy.contains('Таблиці').should('be.visible');
    cy.contains('Мокапи').should('be.visible');
    cy.contains('Сортування').should('not.exist');
  });
});
