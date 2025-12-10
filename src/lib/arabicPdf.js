// Helper to render Arabic text as image for PDF
export const renderArabicText = async (text, fontSize = 20, color = '#000000') => {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Set canvas size
        canvas.width = 600;
        canvas.height = 100;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Set font with fallback
        ctx.font = `bold ${fontSize}px 'Cairo', 'Segoe UI', 'Tahoma', Arial, sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';

        // Draw text
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        // Convert to base64
        resolve(canvas.toDataURL('image/png'));
    });
};
