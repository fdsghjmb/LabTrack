import { isoDate } from '../support/commands';

// Мережеві запити перехоплюються через cy.intercept: так перевіряються стани, які важко відтворити на живому сервері.
describe('Мережа: запити, помилки й стани завантаження', () => {
  it('додає токен до запитів і викликає /api/labs після входу', () => {
    cy.intercept('GET', '/api/labs').as('getLabs');
    cy.register();
    cy.wait('@getLabs')
      .its('request.headers.authorization')
      .should('match', /^Bearer .+/);
  });

  it('надсилає на сервер дані форми при створенні лабораторної', () => {
    cy.register();
    cy.intercept('POST', '/api/labs').as('createLab');
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({
      subject: 'Веб',
      number: 2,
      title: 'Мокапи',
      deadline: isoDate(6),
    });

    cy.wait('@createLab').then(({ request, response }) => {
      expect(request.body).to.include({
        subject: 'Веб',
        title: 'Мокапи',
        deadline: isoDate(6),
      });
      expect(response.statusCode).to.eq(201);
    });
  });

  it('зміна статусу надсилає PATCH лише з полем status', () => {
    cy.apiRegister().then(({ token }) => {
      cy.apiCreateLab(token, { title: 'Сортування' });
      cy.visitAs(token, '/labs');
    });
    cy.intercept('PATCH', '/api/labs/*').as('patchLab');
    cy.get('[data-cy=status-select]').select('Здано');
    cy.wait('@patchLab').its('request.body').should('deep.equal', { status: 'done' });
  });

  it('показує індикатор, поки список завантажується', () => {
    cy.apiRegister().then(({ token }) => {
      cy.intercept('GET', '/api/labs', { delay: 1200, body: [] }).as('slowLabs');
      cy.visitAs(token, '/labs');
    });
    cy.contains('Завантаження…').should('be.visible');
    cy.wait('@slowLabs');
    cy.get('[data-cy=empty]').should('be.visible');
  });

  it('показує помилку сервера замість списку', () => {
    cy.apiRegister().then(({ token }) => {
      cy.intercept('GET', '/api/labs', {
        statusCode: 500,
        body: { error: 'Помилка сервера' },
      });
      cy.visitAs(token, '/labs');
    });
    cy.get('[data-cy=load-error]', { timeout: 10000 }).should(
      'contain',
      'Помилка сервера',
    );
    cy.get('[data-cy=lab-row]').should('not.exist');
  });

  it('повідомляє, що сервер недоступний, при збої мережі', () => {
    cy.apiRegister().then(({ token }) => {
      cy.intercept('GET', '/api/labs', { forceNetworkError: true });
      cy.visitAs(token, '/labs');
    });
    cy.get('[data-cy=load-error]', { timeout: 10000 }).should(
      'contain',
      'Сервер недоступний',
    );
  });

  it('показує помилку сервера при невдалому збереженні форми', () => {
    cy.register();
    cy.intercept('POST', '/api/labs', {
      statusCode: 400,
      body: { error: 'Номер має бути цілим числом від 1' },
    });
    cy.get('[data-cy=add-lab]').click();
    cy.submitLabForm({ subject: 'Веб', title: 'Тема', deadline: isoDate(5) });
    cy.get('[data-cy=form-error]').should('contain', 'Номер має бути цілим числом від 1');
    cy.url().should('include', '/labs/new');
  });

  it('недійсний токен веде на вхід і видаляється зі сховища', () => {
    cy.visitAs('expired-token', '/labs');
    cy.url().should('include', '/login');
    cy.window().should((win) => {
      expect(win.localStorage.getItem('labtrack.token')).to.be.null;
    });
  });
});
