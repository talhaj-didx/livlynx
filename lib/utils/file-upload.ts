import { createClient } from '@/lib/supabase/client'

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const supabase = createClient()
  const fileExt = file.name.split('.').pop()
  const fileName = `${productId}/${Date.now()}.${fileExt}`
  const filePath = `products/${fileName}`

  const { error: uploadError } = await supabase.storage.from('product-images').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath)
  return data.publicUrl
}

export async function deleteProductImage(imageUrl: string) {
  const supabase = createClient()
  const path = imageUrl.split('/').slice(-2).join('/')
  const { error } = await supabase.storage.from('product-images').remove([`products/${path}`])
  if (error) throw error
}
