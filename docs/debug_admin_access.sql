-- Debug script to check admin access issues

-- 1. Verify the profile exists and role is correct
SELECT id, role, full_name, created_at 
FROM profiles 
WHERE id = '6e44704e-723b-4732-b2a0-33dc82be4c37';

-- 2. Check if RLS is enabled on profiles table
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'profiles';

-- 3. List all RLS policies on profiles table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'profiles';

-- 4. Test if the user can read their own profile (run this as the authenticated user)
-- This should return the profile if RLS policies are working
SELECT * FROM profiles WHERE id = auth.uid();

-- 5. If the above doesn't work, temporarily disable RLS to test (NOT FOR PRODUCTION)
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- 6. Re-enable RLS after testing
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
