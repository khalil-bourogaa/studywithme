/* ==========================================================================
   Supabase Cloud Auth, Workspace Sync & Private Photo Storage
   ========================================================================== */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

export const SUPABASE_URL = 'https://qzsmgcmlvyyfknrvohrt.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PiM8b7dO32JYDo0D_PlOOQ_3kdAGt4K';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export async function getCloudSessionUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}

export async function cloudSignUp({ email, password, name }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
  const redirectTo = window.location.origin.startsWith('http')
    ? `${window.location.origin}${window.location.pathname}`
    : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { display_name: cleanName },
      ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
    },
  });

  if (error) throw new Error(error.message);
  return {
    user: data.user,
    session: data.session,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  };
}

export async function cloudSignIn({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function cloudSignOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

/* ---------------- Workspace State Sync (public.study_workspaces) ---------------- */

export async function fetchCloudWorkspace(userId) {
  const { data, error } = await supabase
    .from('study_workspaces')
    .select('display_name, workspace_state, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function saveCloudWorkspace(userId, displayName, workspaceState) {
  const { error } = await supabase
    .from('study_workspaces')
    .upsert(
      {
        user_id: userId,
        display_name: displayName || 'Study Desk',
        workspace_state: workspaceState,
      },
      { onConflict: 'user_id' }
    );
  if (error) throw new Error(error.message);
  return true;
}

/* ---------------- Private Cloud Photos (study-photos bucket + table) ---------------- */

export async function fetchCloudPhotos(userId) {
  const { data, error } = await supabase
    .from('study_photos')
    .select('id, storage_path, caption, photo_date, frame_style, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) return [];

  const paths = data.map((row) => row.storage_path);
  const { data: signedList, error: signErr } = await supabase.storage
    .from('study-photos')
    .createSignedUrls(paths, 3600);

  if (signErr) throw new Error(signErr.message);

  const urlByPath = new Map((signedList || []).map((s) => [s.path, s.signedUrl]));

  return data
    .map((row) => ({
      id: row.id,
      ownerId: userId,
      storagePath: row.storage_path,
      caption: row.caption,
      date: row.photo_date,
      style: row.frame_style || 'polaroid',
      dataUrl: urlByPath.get(row.storage_path) || '',
      createdAt: new Date(row.created_at).getTime(),
      isCloud: true,
    }))
    .filter((p) => Boolean(p.dataUrl));
}

export async function uploadCloudPhoto(userId, file, { caption, date, style = 'polaroid' }) {
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const storagePath = `${userId}/${fileName}`;

  const { error: uploadErr } = await supabase.storage
    .from('study-photos')
    .upload(storagePath, file, {
      contentType: file.type || 'image/png',
      upsert: true,
    });
  if (uploadErr) throw new Error(uploadErr.message);

  const { data: inserted, error: dbErr } = await supabase
    .from('study_photos')
    .insert({
      user_id: userId,
      storage_path: storagePath,
      caption: caption || 'Study Photo',
      photo_date: date || '',
      frame_style: style === 'arch' ? 'arch' : 'polaroid',
    })
    .select('id, storage_path, caption, photo_date, frame_style, created_at')
    .single();

  if (dbErr) {
    await supabase.storage.from('study-photos').remove([storagePath]);
    throw new Error(dbErr.message);
  }

  const { data: signed } = await supabase.storage
    .from('study-photos')
    .createSignedUrl(storagePath, 3600);

  return {
    id: inserted.id,
    ownerId: userId,
    storagePath: inserted.storage_path,
    caption: inserted.caption,
    date: inserted.photo_date,
    style: inserted.frame_style,
    dataUrl: signed?.signedUrl || '',
    createdAt: new Date(inserted.created_at).getTime(),
    isCloud: true,
  };
}

export async function updateCloudPhotoStyle(photoId, style) {
  const { error } = await supabase
    .from('study_photos')
    .update({ frame_style: style === 'arch' ? 'arch' : 'polaroid' })
    .eq('id', photoId);
  if (error) throw new Error(error.message);
}

export async function deleteCloudPhoto(photo) {
  if (photo.storagePath) {
    await supabase.storage.from('study-photos').remove([photo.storagePath]);
  }
  const { error } = await supabase.from('study_photos').delete().eq('id', photo.id);
  if (error) throw new Error(error.message);
}
