import supabase from './supabaseConfig';
import { uploadProfileImage, uploadBannerImage } from './storage';

// Test function to verify storage buckets and permissions
export const testStorageBuckets = async () => {
  try {
    console.log('Testing storage buckets...');
    
    // Check if we can list buckets
    console.log('Step 1: Checking if we can list buckets');
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('Error listing buckets:', listError);
      
      if (listError.message?.includes('security policy')) {
        console.error('This appears to be a Row Level Security (RLS) policy issue.');
        console.log('IMPORTANT: To fix this, go to Supabase Dashboard -> Storage, and make sure:');
        console.log('1. The buckets "profile-images" and "banner-images" exist');
        console.log('2. RLS is disabled for testing, or properly configured for authenticated users');
        console.log('3. The buckets are set to public access');
      }
      
      return {
        success: false,
        error: 'Cannot list buckets - RLS policy issue',
        canListBuckets: false,
        bucketNames: [],
        profileBucketWorks: false,
        bannerBucketWorks: false
      };
    }
    
    const bucketNames = buckets?.map(bucket => bucket.name) || [];
    console.log('Available buckets:', bucketNames);
    
    // Check if our specific buckets exist
    console.log('Step 2: Checking if our required buckets exist');
    const hasProfileBucket = bucketNames.includes('profile-images');
    const hasBannerBucket = bucketNames.includes('banner-images');
    
    if (!hasProfileBucket || !hasBannerBucket) {
      console.error(`Missing buckets: ${!hasProfileBucket ? 'profile-images' : ''} ${!hasBannerBucket ? 'banner-images' : ''}`);
      console.log('IMPORTANT: To fix this, go to Supabase Dashboard -> Storage, and create the missing buckets');
      
      return {
        success: false,
        error: 'Missing required buckets',
        canListBuckets: true,
        bucketNames,
        profileBucketExists: hasProfileBucket,
        bannerBucketExists: hasBannerBucket,
        profileBucketWorks: false,
        bannerBucketWorks: false
      };
    }
    
    console.log('Both buckets exist. Testing upload permissions...');
    
    // Test creating a temporary file in each bucket
    console.log('Step 3: Testing upload permissions');
    let profileUploadWorks = false;
    let bannerUploadWorks = false;
    
    try {
      const testFile = new File(['test'], 'test.txt', { type: 'text/plain' });
      const testUserId = 'test-user';
      
      // Test profile bucket
      console.log('Testing profile bucket uploads...');
      const profileUrl = await uploadProfileImage(testUserId, testFile);
      console.log('Profile test upload result:', profileUrl ? 'Success' : 'Failed');
      profileUploadWorks = !!profileUrl;
      
      // Test banner bucket
      console.log('Testing banner bucket uploads...');
      const bannerUrl = await uploadBannerImage(testUserId, testFile);
      console.log('Banner test upload result:', bannerUrl ? 'Success' : 'Failed');
      bannerUploadWorks = !!bannerUrl;
      
      if (profileUploadWorks && bannerUploadWorks) {
        console.log('Storage buckets are properly configured and working!');
        return {
          success: true,
          canListBuckets: true,
          bucketNames,
          profileBucketExists: true,
          bannerBucketExists: true,
          profileBucketWorks: true,
          bannerBucketWorks: true
        };
      } else {
        console.error('One or more test uploads failed');
        console.log('IMPORTANT: To fix this, go to Supabase Dashboard -> Storage -> Policies');
        console.log('You need to add a policy that allows authenticated users to upload files');
        
        return {
          success: false,
          error: 'Upload permissions issue',
          canListBuckets: true,
          bucketNames,
          profileBucketExists: true,
          bannerBucketExists: true,
          profileBucketWorks: profileUploadWorks,
          bannerBucketWorks: bannerUploadWorks
        };
      }
    } catch (uploadError) {
      console.error('Error testing uploads:', uploadError);
      
      return {
        success: false,
        error: 'Error during upload test',
        canListBuckets: true,
        bucketNames,
        profileBucketExists: true,
        bannerBucketExists: true,
        profileBucketWorks: false,
        bannerBucketWorks: false,
        uploadError
      };
    }
  } catch (error) {
    console.error('Error testing storage buckets:', error);
    return {
      success: false,
      error: 'Unexpected error during test',
      errorDetails: error
    };
  }
};

// Helper function to show helpful instructions based on test results
export const getStorageFixInstructions = (testResults: any) => {
  if (testResults.success) {
    return "Everything is working correctly!";
  }
  
  if (!testResults.canListBuckets) {
    return `
      - Go to Supabase Dashboard -> Storage
      - Create two buckets named "profile-images" and "banner-images"
      - Set both buckets to Public (toggle the switch)
      - Go to the "Policies" tab for each bucket
      - Add a policy that allows authenticated users to upload files:
        * Policy name: "Allow authenticated uploads"
        * Allowed operation: INSERT
        * Target roles: authenticated
        * Policy definition: (auth.uid() = auth.uid())
    `;
  }
  
  if (!testResults.profileBucketExists || !testResults.bannerBucketExists) {
    return `
      - Go to Supabase Dashboard -> Storage
      - Create the missing bucket(s):
        ${!testResults.profileBucketExists ? '* "profile-images"' : ''}
        ${!testResults.bannerBucketExists ? '* "banner-images"' : ''}
      - Set the bucket(s) to Public (toggle the switch)
    `;
  }
  
  if (!testResults.profileBucketWorks || !testResults.bannerBucketWorks) {
    return `
      - Go to Supabase Dashboard -> Storage
      - For each bucket, go to the "Policies" tab
      - Add these policies for authenticated users:
        * "Allow authenticated uploads":
          - Allowed operation: INSERT
          - Target roles: authenticated
          - Policy definition: (auth.uid() = auth.uid())
        
        * "Allow authenticated access":
          - Allowed operation: SELECT
          - Target roles: authenticated
          - Policy definition: (auth.uid() = auth.uid())
    `;
  }
  
  return "Something is wrong with storage buckets. Check console for details.";
};

// Run test automatically if this file is imported directly
if (typeof window !== 'undefined') {
  console.log('Storage test module loaded. Run testStorageBuckets() to test.');
} 