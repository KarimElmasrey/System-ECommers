const multer = require('multer');
const path = require('path');
const fs = require('fs');

// تحديد المسار: مجلد uploads داخل مجلد public
const uploadDir = path.join(__dirname, '../public/uploads/');

// اللوجيك: التأكد من إنشاء المجلدات لو مش موجودة
// نستخدم recursive: true عشان ينشئ public وبعدين uploads لو الاثنين مش موجودين
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // نرسل الملف للمسار اللي حددناه
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // تسمية الملف بـ Timestamp عشان نضمن عدم تكرار الأسماء
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// فلتر للتأكد من أن الملف المرفوع هو صورة فقط
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('عفواً، يجب رفع ملفات صور فقط!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // حد أقصى 5 ميجا بايت للصورة
});

module.exports = upload;