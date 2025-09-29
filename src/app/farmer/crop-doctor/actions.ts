'use server';

import { getCropAdvisory } from '@/ai/flows/ai-crop-doctor-advisory';

export async function getCropAdvisoryAction(photoDataUri: string) {
  try {
    if (!photoDataUri) {
      throw new Error('Image data is missing.');
    }
    const result = await getCropAdvisory({ photoDataUri });
    return { advisory: result.advisory };
  } catch (error: any) {
    console.error('Error in getCropAdvisoryAction:', error);
    return { error: error.message || 'An unknown error occurred while analyzing the crop.' };
  }
}
