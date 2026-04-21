const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo').default; // المكتبة الجديدة المستقرة
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// 1. إعداد ملفات البيئة والاتصال بالداتا بيز
dotenv.config();
connectDB();

const app = express();

// 2. إعداد محرك القوالب EJS والمجلدات العامة
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// 3. إعداد قراءة البيانات (Middlewares)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('trust proxy', 1);

// 4. إعداد السيشن (Session) باستخدام connect-mongo
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: 'sessions',
    ttl: 24 * 60 * 60
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  }
}));

// 5. الكود السحري: جعل بيانات المستخدم متاحة لكل صفحات الـ EJS أوتوماتيكياً
app.use((req, res, next) => {
  res.locals.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.user = req.session.user || null;
  next();
});

// 6. ربط المسارات (بالترتيب الصحيح لمنع التعارض)

// مسارات الآدمن (تبدأ بـ /admin)
app.use('/admin', require('./routes/admin.routes'));

// مسارات السلة (تبدأ بـ /cart)
app.use('/cart', require('./routes/cart.routes'));

// مسارات المصادقة (بتبدأ بـ / مباشرة)
app.use('/', require('./routes/auth.routes'));

// مسار المحل (دايماً في الآخر)
app.use('/', require('./routes/shop.routes'));

// 7. بدء الخادم
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));