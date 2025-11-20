const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
//const path=require('path');
const Product = require('./models/product-model');  

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('✅ تم الاتصال بنجاح بقاعدة البيانات MongoDB');
    } catch (err) {
        console.error('Failed', err.message);
        process.exit(1);
    }
};

connectDB();
// A. إضافة منتج جديد (POST - Create)
app.post('/api/products', async (req, res) => {
    try {
        // 1. استلام البيانات: req.body يحتوي على JSON المرسل من العميل (مثل الاسم والسعر).
        const product = new Product(req.body); 
        
        // 2. الحفظ في DB: دالة save() من Mongoose تحفظ الكائن في MongoDB.
        await product.save(); 
        
        // 3. الاستجابة: إرسال المنتج الذي تم إنشاؤه مع حالة 201 (Created).
        res.status(201).json(product); 
    } catch (error) {
        // 4. معالجة الأخطاء: إذا فشل الحفظ (مثل عدم إدخال حقل required)، نُرسل 400 (Bad Request).
        res.status(400).json({ message: error.message });
    }
});
// B. عرض كل المنتجات (GET - Read All)
app.get('/api/products', async (req, res) => {
    try {
        // 1. البحث في DB: دالة find() من Mongoose تجلب كل الوثائق في المجموعة.
        const products = await Product.find(); 
        
        // 2. الاستجابة: إرسال مصفوفة المنتجات كـ JSON مع حالة 200 (OK).
        res.json(products); 
    } catch (error) {
        // 3. معالجة الأخطاء: إرسال 500 (Internal Server Error) في حالة وجود مشكلة في الخادم.
        res.status(500).json({ message: error.message });
    }
});
// C. تعديل بيانات منتج معين (PUT - Update)
app.put('/api/products/:id', async (req, res) => {
    try {
        // 1. استخراج الـ ID: req.params.id يجلب الـ ID الموجود في رابط URL.
        // 2. التحديث: findByIdAndUpdate تبحث، ثم تُحدّث البيانات (req.body).
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { 
            new: true,         // ترجع الوثيقة بعد التحديث.
            runValidators: true // للتأكد من تطبيق قواعد الـ Schema (مثل Required).
        });
        
        // 3. التحقق: إذا لم تجد المنتج بالـ ID، نُرسل 404 (Not Found).
        if (!product) {
            return res.status(404).json({ message: 'المنتج غير موجود' });
        }
        
        // 4. الاستجابة: إرجاع المنتج بعد تعديله بنجاح.
        res.json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// D. حذف منتج معين (DELETE)
app.delete('/api/products/:id', async (req, res) => {
    try {
        // 1. الحذف من DB: findByIdAndDelete تبحث وتحذف الوثيقة المطابقة للـ ID.
        const product = await Product.findByIdAndDelete(req.params.id);
        
        // 2. التحقق: إذا لم يتم العثور على المنتج، نُرسل 404.
        if (!product) {
            return res.status(404).json({ message: 'المنتج غير موجود' });
        }
        
        // 3. الاستجابة: إرسال رسالة تأكيد الحذف.
        res.json({ message: 'تم حذف المنتج بنجاح' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// تشغيل الخادم
app.listen(PORT, () => {
    console.log('Server running on port :http://localhost:${PORT}'); 
});

