describe('Emergency form', () => {
    it('should show a fake hospital response', () => {
        cy.intercept('POST', 'http://localhost:8080/Medhead/emergencies/route', {
            statusCode: 200,
            body: {
                hospitalId: 1,
                hospitalName: 'Hopital Test',
                distanceKm: 3.14,
                reserved: true
            }
        }).as('mockEmergency');

        cy.visit('http://localhost:4200');

        // Remplir les champs obligatoires
        cy.get('input[name="firstName"]').type('Jean');
        cy.get('input[name="lastName"]').type('Dupont');
        cy.get('input[name="phoneNumber"]').type('0612345678');
        cy.get('input[name="address"]').type('10 rue de Paris');
        cy.get('input[name="address"]').click();
        cy.get('mat-option').first().click();

        // Sélectionner la spécialité
        cy.get('#specialty').click();
        cy.get('mat-option').contains('CARDIOLOGY').click();

        // Envoyer le formulaire
        cy.get('button[type="submit"]').click();

        // Vérifier le résultat
        cy.get('.result.success').should('contain', 'Hopital Test');
    });
});
