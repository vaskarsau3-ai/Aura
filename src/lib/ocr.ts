import Tesseract from 'tesseract.js';

export async function performOcr(imageSource: string | File): Promise<string> {
  try {
    const result = await Tesseract.recognize(
      imageSource,
      'eng',
      {
        logger: m => console.log(m)
      }
    );
    return result.data.text;
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  }
}
