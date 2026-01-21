-- Fix: Add INSERT policy for profiles table to allow users to create their own profile
-- This is needed for new user signups
-- Run this in your Supabase SQL Editor

-- Drop the policy if it already exists (to avoid errors)
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Create the INSERT policy
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
