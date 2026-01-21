-- Fix the circular dependency in admin RLS policy
-- The current admin policy tries to query profiles table which creates a circular dependency

-- First, drop the existing admin policies if they exist
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

-- Create a better admin policy that doesn't have circular dependency
-- This uses a security definer function approach OR we can use a simpler check

-- Option 1: Use a function (more secure, recommended)
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Now create policies using the function
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  USING (is_admin(auth.uid()));

-- Option 2: Simpler approach - allow users to read their own profile first
-- The "Users can view own profile" policy should already handle this
-- Then we just need to make sure admins can read all

-- Verify the policies work
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles';
