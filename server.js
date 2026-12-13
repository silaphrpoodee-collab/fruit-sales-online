
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const app = express();
const PORT = 3000;

// ตั้งค่าการใช้งาน
app.use(cors());
app.use(express.json());
app.use(session({
    secret: 'fruit-shop-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));

// แสดงหน้าเว็บไซต์เดิม
app.use(express.static(__dirname));

// เชื่อมต่อฐานข้อมูล MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10
});

// ทดสอบการเชื่อมต่อฐานข้อมูล
app.get('/api/health', async (req, res) => {
    try {
        const connection = await db.getConnection();
        await connection.ping();
        connection.release();

        res.json({
            success: true,
            message: 'เชื่อมต่อฐานข้อมูล fruit_sales สำเร็จ'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้'
        });
    }
});

// ตรวจสอบสถานะการเข้าสู่ระบบ
app.get('/api/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'กรุณาเข้าสู่ระบบก่อน'
        });
    }

    res.json({
        success: true,
        user: req.session.user
    });
});
// ระบบสมัครสมาชิก
const bcrypt = require('bcryptjs');

app.post('/api/register', async (req, res) => {
    try {
        const { fullname, phone, email, password } = req.body;

        // ตรวจสอบข้อมูล
        if (!fullname || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
            });
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'
            });
        }

        // เข้ารหัสผ่าน
        const hashedPassword = await bcrypt.hash(password, 10);

       
        // บันทึกข้อมูลลงฐานข้อมูล
        const [insertResult] = await db.execute(
            `INSERT INTO users (fullname, phone, email, password, role)
             VALUES (?, ?, ?, ?, 'customer')`,
            [fullname, phone, email || null, hashedPassword]
        );

        // เข้าสู่ระบบอัตโนมัติหลังสมัครสมาชิก
        req.session.user = {
            user_id: insertResult.insertId,
            fullname: fullname,
            phone: phone,
            role: 'customer'
        };

        // บันทึก Session
        req.session.save((err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: 'ไม่สามารถเข้าสู่ระบบอัตโนมัติได้'
                });
            }

            res.json({
                success: true,
                message: 'สมัครสมาชิกและเข้าสู่ระบบสำเร็จ'
            });
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'เบอร์โทรศัพท์หรืออีเมลนี้ถูกใช้แล้ว'
            });
        }

        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก'
        });
    }
});


// ระบบเข้าสู่ระบบ
console.log('ลงทะเบียน API LOGIN แล้ว');

app.post('/api/login', async (req, res) => {
   
    console.log('มีการเรียก API เข้าสู่ระบบ');
    
    
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกเบอร์โทรศัพท์และรหัสผ่าน'
            });
        }

        const [users] = await db.execute(
            'SELECT user_id, fullname, phone, password, role FROM users WHERE phone = ?',
            [phone]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง'
            });
        }

        const user = users[0];
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง'
            });
        }

        req.session.user = {
            user_id: user.user_id,
            fullname: user.fullname,
            phone: user.phone,
            role: user.role
        };

        res.json({
            success: true,
            message: 'เข้าสู่ระบบสำเร็จ'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
        });
    }
});


// เปิดเซิร์ฟเวอร์

app.listen(PORT, "0.0.0.0", () => {
    console.log(`เว็บไซต์ทำงานที่ http://localhost:${PORT}`);
    console.log("รองรับการเชื่อมต่อจากอุปกรณ์อื่นแล้ว");
});

