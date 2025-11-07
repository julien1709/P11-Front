describe('Emergency form', () => {
    it('should show a fake hospital response', () => {
        // Mocks déclarés avant le visit
        cy.intercept('GET', '**/specialties', {
            statusCode: 200,
            body: ['CARDIOLOGY', 'NEUROLOGY', 'PEDIATRICS'],
        }).as('mockSpecialties');

        cy.intercept('GET', '**/suggestions*', {
            statusCode: 200,
            body: [
                {
                    properties: { name: '10 rue de Paris' },
                    geometry: { coordinates: [4.84, 45.76] },
                },
            ],
        }).as('mockSuggestions');

        cy.intercept('POST', '**/Medhead/emergencies/route', {
            statusCode: 200,
            body: {
                hospitalId: 1,
                hospitalName: 'Hopital Test',
                distanceKm: 3.14,
                reserved: true,
            },
        }).as('mockEmergency');

        cy.visit('http://localhost:4200');

        // Attendre les chargements
        cy.wait('@mockSpecialties');

        // Remplir le formulaire
        cy.get('input[name="firstName"]').type('Jean');
        cy.get('input[name="lastName"]').type('Dupont');
        cy.get('input[name="phoneNumber"]').type('0612345678');

        cy.get('input[name="address"]').type('10 rue de Paris');
        cy.get('input[name="address"]').click();
        cy.get('mat-option').first().click();

        cy.get('#specialty').click({ force: true });
        cy.get('body').find('mat-option').contains('CARDIOLOGY').click({ force: true });

        cy.get('button[type="submit"]').click();

        // Vérifier l'appel HTTP intercepté
        cy.wait('@mockEmergency').its('request.body').should((body) => {
            expect(body.firstName).to.eq('Jean');
            expect(body.lastName).to.eq('Dupont');
        });

        // Vérifier le rendu
        cy.get('.result.success', { timeout: 10000 })
           .should('contain', 'Hopital Test')
           .and('contain', '3.14')
           .and('contain', 'Oui');
    });
});
