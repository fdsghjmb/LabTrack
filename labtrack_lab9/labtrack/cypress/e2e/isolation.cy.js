import { isoDate } from '../support/commands';

describe('Ізоляція даних користувачів і адаптивність', () => {
  it('другий користувач не бачить лабораторних першого', () => {
    cy.apiRegister('Перший').then(({ token }) => {
      cy.apiCreateLab(token, { title: 'Секретна робота', deadline: isoDate(3) });
    });
    cy.apiRegister('Другий').then(({ token }) => {
      cy.visitAs(token, '/labs');
    });
    cy.get('[data-cy=user-name]').should('have.text', 'Другий');
    cy.get('[data-cy=empty]').should('be.visible');
    cy.contains('Секретна робота').should('not.exist');
  });

  it('API не віддає чужу лабораторну за прямим id', () => {
    cy.apiRegister('Власник').then(({ token }) => {
      cy.apiCreateLab(token, { title: 'Приватна' }).then(({ body }) => {
        cy.wrap(body.id).as('privateId');
      });
    });
    cy.apiRegister('Чужий').then(({ token }) => {
      cy.get('@privateId').then((id) => {
        cy.request({
          method: 'PATCH',
          url: `/api/labs/${id}`,
          headers: { Authorization: `Bearer ${token}` },
          body: { status: 'defended' },
          failOnStatusCode: false,
        })
          .its('status')
          .should('eq', 404);
      });
    });
  });

  it('на мобільному екрані можна зареєструватися й додати лабораторну', () => {
    cy.viewport('iphone-x');
    cy.register();
    cy.get('[data-cy=add-lab]').should('be.visible').click();
    cy.submitLabForm({ subject: 'Веб', title: 'Мобільна', deadline: isoDate(4) });
    cy.get('[data-cy=lab-row]').should('have.length', 1);
  });
});
