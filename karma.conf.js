// karma.conf.js
const { join } = require('path');
const { constants } = require('karma');

module.exports = function (config) {
    config.set({
        basePath: '',
        frameworks: ['jasmine', '@angular-devkit/build-angular'],

        plugins: [
            require('karma-jasmine'),
            require('karma-chrome-launcher'),
            require('karma-jasmine-html-reporter'),
            require('karma-coverage'),
            require('@angular-devkit/build-angular/plugins/karma')
        ],

        client: {
            jasmine: {},
            clearContext: false // ne masque pas le reporter HTML
        },

        jasmineHtmlReporter: {
            suppressAll: true
        },

        coverageReporter: {
            dir: join(__dirname, './coverage'),
            reporters: [
                { type: 'html' },
                { type: 'text-summary' },
                { type: 'lcov' }
            ]
        },

        reporters: ['progress', 'kjhtml'],

        port: 9876,
        colors: true,
        logLevel: constants.LOG_INFO,
        autoWatch: true,

        browsers: ['Chrome', 'ChromeHeadless', 'ChromeHeadlessCI'],

        // ✅ Compatible CI/CD — indispensable
        customLaunchers: {
            ChromeHeadlessCI: {
                base: 'ChromeHeadless',
                flags: [
                    '--no-sandbox',
                    '--disable-gpu',
                    '--disable-dev-shm-usage',
                    '--disable-setuid-sandbox',
                    '--remote-debugging-port=9222',
                ]
            }
        },

        singleRun: false, // mettre à true dans le pipeline CI
        restartOnFileChange: true
    });
};
