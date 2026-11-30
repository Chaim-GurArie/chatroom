require('dotenv').config();
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

const session=require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);

const authRouter = require('./routes/auth');
const apiRouter = require('./routes/api');
const chatRouter = require('./routes/chat');
const pagesRouter = require('./routes/pages');



const sequelize = require('./models');

require('./models/User');
require('./models/Message');
const sessionStore=new SequelizeStore({db:sequelize});

sequelize.authenticate()
  .then(() => console.log('DB connected'))
  .then(() => sequelize.sync())
  .then(() => console.log('Tables synced'))
  .catch(err => console.error('DB error:', err.message));

const app = express();
app.set('trust proxy', 1);

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(session({
  secret: process.env.SESSION_SECRET,
  store:sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24,
    secure:process.env.NODE_ENV==='production'
  }
}));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', authRouter);
app.use('/', chatRouter);
app.use('/api', apiRouter);
app.use('/', pagesRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.locals.title='Error';
  res.locals.status=(err.status ||500);

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
