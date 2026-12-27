import supabase from './supabaseConfig';

// Define bucket names
const PROFILE_BUCKET = 'profile-images';
const BANNER_BUCKET = 'banner-images';
const CV_BUCKET = 'cv-files';

export const uploadProfileImage = async (userId: string, file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}_${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;
    
    console.log(`Uploading profile image for user ${userId}, path: ${filePath}`);
    
    // Upload the file
    const { data, error: uploadError } = await supabase.storage
      .from(PROFILE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });
      
    if (uploadError) {
      console.error('Profile image upload error:', uploadError);
      
      // Provide more details about different error types
      if (uploadError.message?.includes('security policy')) {
        console.error('This is a permissions error. Check RLS policies in Supabase.');
      } else if (uploadError.message?.includes('does not exist')) {
        console.error(`The bucket ${PROFILE_BUCKET} doesn't exist. Create it in the Supabase dashboard.`);
      }
      
      throw uploadError;
    }
    
    console.log('Profile image uploaded successfully');
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(PROFILE_BUCKET)
      .getPublicUrl(filePath);
      
    console.log('Generated public URL:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading profile image:', error);
    return null;
  }
};

// Upload banner image
export const uploadBannerImage = async (userId: string, file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}_${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;
    
    console.log(`Uploading banner image for user ${userId}, path: ${filePath}`);
    
    // Upload the file
    const { data, error: uploadError } = await supabase.storage
      .from(BANNER_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });
      
    if (uploadError) {
      console.error('Banner image upload error:', uploadError);
      
      // Provide more details about different error types
      if (uploadError.message?.includes('security policy')) {
        console.error('This is a permissions error. Check RLS policies in Supabase.');
      } else if (uploadError.message?.includes('does not exist')) {
        console.error(`The bucket ${BANNER_BUCKET} doesn't exist. Create it in the Supabase dashboard.`);
      }
      
      throw uploadError;
    }
    
    console.log('Banner image uploaded successfully');
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BANNER_BUCKET)
      .getPublicUrl(filePath);
      
    console.log('Generated public URL:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading banner image:', error);
    return null;
  }
};

// Upload a CV. CVs are private: this returns the storage path (stored in
// profile_cvs.cv_file_url), not a public URL. Use getCVDownloadUrl / downloadCVFile.
export const uploadCVFile = async (userId: string, file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/${userId}_${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage
      .from(CV_BUCKET)
      .upload(filePath, file, { cacheControl: '3600', upsert: true, contentType: file.type || undefined });
    if (error) throw error;
    return filePath;
  } catch (error) {
    console.error('Error uploading CV file:', error);
    return null;
  }
};

// cv_file_url holds a storage path; older rows may hold a full public URL.
const cvStoragePath = (value: string): string => {
  const marker = `/${CV_BUCKET}/`;
  const i = value.indexOf(marker);
  return i >= 0 ? decodeURIComponent(value.slice(i + marker.length).split('?')[0]) : value;
};

// Short-lived link for the owner to open their CV.
export const getCVDownloadUrl = async (value: string): Promise<string | null> => {
  const { data, error } = await supabase.storage.from(CV_BUCKET).createSignedUrl(cvStoragePath(value), 300);
  if (error) {
    console.error('Error creating CV link:', error);
    return null;
  }
  return data.signedUrl;
};

export const downloadCVFile = async (value: string): Promise<Blob> => {
  const { data, error } = await supabase.storage.from(CV_BUCKET).download(cvStoragePath(value));
  if (error) throw error;
  return data;
};

/** Deletes the owner's CV files for good, except `keep` if given. Throws if any are left. */
export const deleteCVFiles = async (userId: string, keep?: string): Promise<void> => {
  const bucket = supabase.storage.from(CV_BUCKET);
  const others = async () => {
    const { data, error } = await bucket.list(userId, { limit: 1000 });
    if (error) throw error;
    return data.map((f) => `${userId}/${f.name}`).filter((path) => path !== keep);
  };
  const paths = await others();
  if (!paths.length) return;
  const { error } = await bucket.remove(paths);
  if (error) throw error;
  // A delete the server didn't allow comes back without an error, so look again.
  if ((await others()).length) throw new Error('The file is still there.');
};

// Convert a data URL to a File object
export const dataURLtoFile = async (dataUrl: string, filename: string): Promise<File> => {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const fileExt = dataUrl.split(';')[0].split('/')[1];
  return new File([blob], `${filename}.${fileExt}`, { type: blob.type });
};

// Delete user image from storage
export const deleteUserImage = async (bucket: 'profile-images' | 'banner-images', userId: string, fileName: string): Promise<boolean> => {
  try {
    const filePath = `${userId}/${fileName}`;
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);
      
    if (error) {
      throw error;
    }
    
    return true;
  } catch (error) {
    console.error(`Error deleting image from ${bucket}:`, error);
    return false;
  }
}; 