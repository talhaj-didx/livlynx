-- Step 1: Check if profile exists for your user
SELECT * FROM profiles WHERE id = '6e44704e-723b-4732-b2a0-33dc82be4c37';

-- Step 2: If profile doesn't exist, create it with admin role
INSERT INTO profiles (id, role, full_name)
VALUES ('6e44704e-723b-4732-b2a0-33dc82be4c37', 'admin', 'Admin User')
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- Step 3: Verify the role is set correctly
SELECT id, role, full_name, created_at FROM profiles WHERE id = '6e44704e-723b-4732-b2a0-33dc82be4c37';
