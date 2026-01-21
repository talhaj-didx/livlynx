# Create Supabase Storage Bucket for Product Images

## Steps to Create the Bucket

1. **Go to Supabase Dashboard**
   - Open your Supabase project
   - Navigate to **Storage** in the left sidebar

2. **Create New Bucket**
   - Click the **"New bucket"** button
   - Enter bucket name: `product-images`
   - **Important Settings:**
     - ✅ **Public bucket** - Check this box (so images can be accessed publicly)
     - Leave other settings as default
   - Click **"Create bucket"**

3. **Set Up Storage Policies** (if not already done)
   - After creating the bucket, go to **Storage** → **Policies**
   - Make sure the policies from `docs/RLS_POLICIES.md` are applied
   - Or run this SQL in the SQL Editor:

```sql
-- Allow anyone to view product images
CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated'
  );

-- Allow admins and staff to delete
CREATE POLICY "Admins and staff can delete product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );
```

4. **Verify Bucket is Created**
   - You should see `product-images` in your Storage buckets list
   - It should show as "Public"

## Troubleshooting

If you still get "bucket not found" error:
- Make sure the bucket name is exactly `product-images` (case-sensitive)
- Check that the bucket is created in the correct Supabase project
- Verify your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct in `.env.local`
