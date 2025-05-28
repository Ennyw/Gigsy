import supabase from './supabaseConfig';

// Define bucket names
const PROFILE_BUCKET = 'profile-images';
const BANNER_BUCKET = 'banner-images';
const CV_BUCKET = 'cv-files';

// Just log bucket info without attempting to create them
export const createBuckets = async () => {
  try {
    console.log(`Using existing storage buckets: ${PROFILE_BUCKET}, ${BANNER_BUCKET}, ${CV_BUCKET}`);
    console.log('Note: Bucket creation is skipped as they are already configured in Supabase dashboard');
    
    // Try to check storage access
    try {
      const { data: buckets, error: listError } = await supabase.storage.listBuckets();
      
      if (listError) {
        console.error('Error accessing storage buckets:', listError);
        console.log('This is likely due to RLS policies. Make sure the buckets are public in the Supabase dashboard.');
      } else {
        console.log('Successfully connected to storage:', buckets?.map(bucket => bucket.name) || []);
      }
    } catch (accessError) {
      console.error('Error checking storage access:', accessError);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
};

// Upload profile image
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

// Upload CV file
export const uploadCVFile = async (userId: string, file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}_${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;
    
    console.log(`Uploading CV file for user ${userId}, path: ${filePath}`);
    console.log('Original file details:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    });
    
    // Upload the file
    const { data, error: uploadError } = await supabase.storage
      .from(CV_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });
      
    if (uploadError) {
      console.error('CV file upload error:', uploadError);
      
      // Provide more details about different error types
      if (uploadError.message?.includes('security policy')) {
        console.error('This is a permissions error. Check RLS policies in Supabase.');
      } else if (uploadError.message?.includes('does not exist')) {
        console.error(`The bucket ${CV_BUCKET} doesn't exist. Create it in the Supabase dashboard.`);
      }
      
      throw uploadError;
    }
    
    console.log('CV file uploaded successfully:', data);
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(CV_BUCKET)
      .getPublicUrl(filePath);
      
    console.log('Generated public URL:', urlData.publicUrl);
    
    // Verify the uploaded file by fetching it
    try {
      const response = await fetch(urlData.publicUrl);
      const blob = await response.blob();
      console.log('Verification: uploaded file size is', blob.size, 'bytes');
      
      if (blob.size !== file.size) {
        console.warn(`File size mismatch! Original: ${file.size}, Uploaded: ${blob.size}`);
      }
    } catch (verifyError) {
      console.warn('Could not verify uploaded file:', verifyError);
    }
    
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading CV file:', error);
    return null;
  }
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