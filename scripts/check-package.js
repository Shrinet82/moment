const fs = require('fs');
const { createRequire } = require('module');
const path = require('path');

const packageDir = path.resolve(process.argv[2] || '.');
const load = createRequire(path.join(packageDir, 'package.json'));
const moment = load(packageDir);

function loadUmdBundle(coreFile, localeFile) {
    const packageEntry = load.resolve(packageDir);
    const corePath = load.resolve(path.join(packageDir, coreFile));
    delete load.cache[corePath];
    const core = load(corePath);

    if (localeFile) {
        const localePath = load.resolve(path.join(packageDir, localeFile));
        const previousCore = load.cache[packageEntry].exports;
        load.cache[packageEntry].exports = core;
        delete load.cache[localePath];
        try {
            load(localePath);
        } finally {
            load.cache[packageEntry].exports = previousCore;
        }
    }
    return { moment: core };
}

load(path.join(packageDir, 'locale/fr'));
if (!moment.version || moment.locale() !== 'fr') {
    throw new Error('CommonJS entry point or locale loading failed');
}

const browser = loadUmdBundle('moment.js', 'locale/fr.js');
if (!browser.moment || browser.moment.locale() !== 'fr') {
    throw new Error('UMD entry point or locale loading failed');
}

const minified = loadUmdBundle('min/moment.min.js', 'min/locales.min.js');
if (!minified.moment || !minified.moment.locales().includes('fr')) {
    throw new Error('Minified core or locales bundle failed');
}

const withLocales = loadUmdBundle('min/moment-with-locales.min.js');
if (!withLocales.moment || !withLocales.moment.locales().includes('fr')) {
    throw new Error('Minified all-locales bundle failed');
}

const localeMetadata = /^\s*\/\/! locale :/gm;
const momentMetadata = fs
    .readFileSync(path.join(packageDir, 'src/moment.js'), 'utf8')
    .split('\n\n')[0];
for (const file of ['moment.js', 'min/moment-with-locales.js']) {
    if (
        !fs
            .readFileSync(path.join(packageDir, file), 'utf8')
            .startsWith(momentMetadata + '\n\n')
    ) {
        throw new Error(file + ' is missing Moment metadata');
    }
}
if (
    (
        fs
            .readFileSync(path.join(packageDir, 'locale/af.js'), 'utf8')
            .match(localeMetadata) || []
    ).length !== 1
) {
    throw new Error('Standalone locale metadata must appear exactly once');
}
for (const file of ['min/locales.js', 'min/moment-with-locales.js']) {
    if (
        localeMetadata.test(
            fs.readFileSync(path.join(packageDir, file), 'utf8')
        )
    ) {
        throw new Error('Aggregate bundle contains duplicated locale metadata');
    }
    localeMetadata.lastIndex = 0;
}

for (const file of [
    'dist/moment.js',
    'dojo.profile.js',
    'ender.js',
    'moment.d.ts',
    'src/moment.js',
    'ts3.1-typings/moment.d.ts',
]) {
    if (!fs.existsSync(path.join(packageDir, file))) {
        throw new Error('Published package is missing ' + file);
    }
}

console.log(packageDir);
