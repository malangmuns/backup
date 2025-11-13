# Database Sample Data for Server Backup Management System

## 📋 ไฟล์ CSV สำหรับ Import ข้อมูลตัวอย่าง

### 🗂️ ไฟล์ที่มี:
1. **servers.csv** - ข้อมูลเซิร์ฟเวอร์
2. **users.csv** - ข้อมูลผู้ใช้งาน
3. **backup_statuses.csv** - สถานะการ backup
4. **problems.csv** - ปัญหาที่เกิดขึ้น
5. **activity_logs.csv** - บันทึกการใช้งาน

### 🚀 วิธีการ Import:

#### 1. สร้างตารางใน Supabase ก่อน:
```sql
-- ตาราง servers
CREATE TABLE servers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    environment text DEFAULT 'Production',
    url text,
    daily_backup_enabled boolean DEFAULT true,
    monthly_backup_enabled boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- ตาราง users  
CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username text UNIQUE NOT NULL,
    password text NOT NULL,
    email text UNIQUE NOT NULL,
    full_name text NOT NULL,
    role text DEFAULT 'viewer',
    is_active boolean DEFAULT true,
    last_login timestamptz,
    created_at timestamptz DEFAULT now(),
    created_by text
);

-- ตาราง backup_statuses
CREATE TABLE backup_statuses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id uuid REFERENCES servers(id) ON DELETE CASCADE,
    date date NOT NULL,
    status text NOT NULL,
    type text NOT NULL,
    notes text,
    created_at timestamptz DEFAULT now()
);

-- ตาราง problems
CREATE TABLE problems (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id uuid REFERENCES servers(id) ON DELETE CASCADE,
    date date NOT NULL,
    description text NOT NULL,
    solution text,
    notes text,
    resolved_date date,
    status text DEFAULT 'open',
    created_at timestamptz DEFAULT now()
);

-- ตาราง activity_logs
CREATE TABLE activity_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id) ON DELETE CASCADE,
    action text NOT NULL,
    target text NOT NULL,
    details text,
    ip_address text,
    timestamp timestamptz DEFAULT now()
);
```

#### 2. Import ข้อมูลตามลำดับ:
1. **servers.csv** (ต้อง import ก่อน)
2. **users.csv** (ต้อง import ก่อน)
3. **backup_statuses.csv**
4. **problems.csv**
5. **activity_logs.csv**

#### 3. ขั้นตอนการ Import ใน Supabase:
1. ไปที่ Table Editor
2. เลือกตารางที่ต้องการ
3. คลิก "Insert" → "Import data from CSV"
4. อัพโหลดไฟล์ CSV
5. ตรวจสอบ column mapping
6. คลิก "Import"

### 📊 ข้อมูลตัวอย่างที่มี:

#### Servers (7 เซิร์ฟเวอร์):
- Web Server 01 (Production)
- Database Server (Production)
- File Server (Production)
- Mail Server (Production)
- Application Server (Production)
- Test Server (Staging)
- Dev Server (Development)

#### Users (5 ผู้ใช้):
- admin / admin (Administrator)
- editor1 / demo123 (Editor)
- viewer1 / demo123 (Viewer)
- john.doe / password123 (Editor)
- jane.smith / password123 (Viewer)

#### Backup Statuses:
- ข้อมูล backup ย้อนหลัง 1 เดือน
- มีทั้ง success, warning, failed
- มีทั้ง daily และ monthly backup

#### Problems:
- 4 ปัญหาตัวอย่าง
- 2 ปัญหาที่แก้ไขแล้ว
- 2 ปัญหาที่ยังไม่แก้ไข

#### Activity Logs:
- บันทึกการใช้งานต่างๆ
- Login, Create, Update, Resolve actions

### ⚠️ หมายเหตุ:
- UUID ทั้งหมดเป็นตัวอย่าง คุณสามารถใช้ gen_random_uuid() แทนได้
- Password ในตัวอย่างเป็น plain text ในการใช้งานจริงควร hash
- วันที่เป็นตัวอย่าง คุณสามารถปรับเปลี่ยนได้ตามต้องการ