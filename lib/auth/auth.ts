import { createClient } from '@/lib/supabase/client'
import type { User, Profile } from '@/types'

export async function getCurrentUser(): Promise<User | null> {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return { id: user.id, email: user.email || '' }
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

export async function signUp(email: string, password: string, fullName: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/verify-email`,
    },
  })

  if (error) throw error

  // Profile is automatically created by database trigger (handle_new_user)
  // If trigger doesn't exist, try to create profile manually
  // The trigger approach is recommended as it bypasses RLS
  if (data.user) {
    // Wait a moment for trigger to execute
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Check if profile exists, if not create it (fallback if trigger is missing)
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', data.user.id)
      .single()

    if (!existingProfile) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        role: 'customer',
        full_name: fullName,
      })

      if (profileError) {
        // If insert fails, try updating (in case trigger created it without full_name)
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ full_name: fullName })
          .eq('id', data.user.id)
        
        if (updateError) {
          console.error('Profile creation/update error:', updateError)
          // Don't throw - profile might have been created by trigger
        }
      }
    } else {
      // Profile exists, update full_name if needed
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', data.user.id)
      
      if (updateError) {
        console.error('Profile update error:', updateError)
      }
    }
  }

  return data
}

export async function signIn(email: string, password: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  
  // The session should be automatically set in cookies by Supabase
  // Return the data which includes user and session info
  return data
}

export async function signOut() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function resetPassword(email: string) {
  const supabase = createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  })
  if (error) throw error
}
