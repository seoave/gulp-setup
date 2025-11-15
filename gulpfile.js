/**
 * https://gulpjs.com/docs/en/getting-started/creating-tasks
 * https://symfonycasts.com/screencast/gulp/first-gulp
 * https://css-tricks.com/gulp-for-beginners/
 */
const { src, dest, watch, series } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const cleanCSS = require('gulp-clean-css');
const rename = require('gulp-rename');
const { remove } = require('fs-extra');
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const terser = require('gulp-terser');

const paths = {
  scssAll: './assets/scss/**/*.scss',
  jsAll: './assets/js/**/*.js',
  cssDest: './build/css',
  jsDest: './build/js',
};

function clean () {
  // noinspection JSValidateTypes
  return remove('./build');
}

/**
 * Task: styles
 * Compiles SCSS files into CSS and outputs them.
 */
function styles (dev = false) {
  let pipeline = src(paths.scssAll);

  if (dev) pipeline = pipeline.pipe(sourcemaps.init());

  pipeline = pipeline
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(cleanCSS())
    .pipe(rename({ extname: '.min.css' }));

  if (dev) pipeline = pipeline.pipe(sourcemaps.write());

  return pipeline.pipe(dest(paths.cssDest));
}

/**
 * Task: dev styles
 * Compiles SCSS files into CSS and outputs them with sourcemaps.
 */
function stylesDev () {
  return styles(true);
}

/**
 * Task: prod styles
 * Compiles SCSS files into CSS and outputs them without sourcemaps.
 */
function stylesProd () {
  return styles(false);
}

/**
 *  Task: scripts
 *  Minifies js scripts
 */
function scripts (dev = false) {
  let pipeline = src(paths.jsAll);

  if (dev) pipeline = pipeline.pipe(sourcemaps.init());

  pipeline = pipeline
    .pipe(terser())
    .pipe(rename({ extname: '.min.js' }));

  if (dev) pipeline = pipeline.pipe(sourcemaps.write());

  return pipeline.pipe(dest(paths.jsDest));
}

function scriptsDev () {
  return scripts(true);
}

function scriptsProd () {
  return scripts(false);
}

/**
 * Task: watch
 * Monitors SCSS files and runs the 'styles' task upon changes.
 */
function watchAll () {
  stylesDev();
  scriptsDev();
  watch(paths.scssAll, stylesDev);
  watch(paths.jsAll, scriptsDev);
}

exports.build = series(clean, stylesProd, scriptsProd);
exports.default = series(clean, watchAll);
