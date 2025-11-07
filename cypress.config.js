const { defineConfig } = require("cypress");

module.exports = defineConfig({
    video: false,
    reporter: 'mochawesome',
    reporterOptions: {
        reportDir: "cypress/reports",
        overwrite: false,
        html: false,
        json: true,
    },
    e2e: {
        experimentalStudio: true,
        videosFolder: "cypress/videos",
        screenshotsFolder: "cypress/screenshots",
        supportFile: "cypress/support/e2e.js",
        specPattern: "cypress/e2e/**/*.cy.{js,ts}",
    },
    component: {
        devServer: {
            framework: "angular",
            bundler: "webpack",
        },
        specPattern: "cypress/component/**/*.cy.ts",
        supportFile: "cypress/support/component.js",
    }
});
