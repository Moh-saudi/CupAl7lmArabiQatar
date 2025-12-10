import { S3Client, PutObjectCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';

// Initialize R2 Client (server-side only)
const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT || 'https://14521cdfec73fa908fbf7e760fae362a.r2.cloudflarestorage.com',
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || '979d63a7dd50597c3e862a8449c228e5',
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || 'ba3be1a4f5451c3a69d138c5c7db7026f2ed44bb3ff257dd815d97cba9360ac8',
    },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'el7lmplatform';

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        const folder = formData.get('folder') || 'players';
        const userId = formData.get('userId');

        if (!file || !userId) {
            return NextResponse.json({ error: 'Missing file or userId' }, { status: 400 });
        }

        // Create unique filename
        const timestamp = Date.now();
        const fileName = `${folder}/${userId}/${timestamp}_${file.name}`;

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to R2
        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: fileName,
            Body: buffer,
            ContentType: file.type,
        });

        try {
            await r2Client.send(command);
        } catch (uploadError) {
            // If bucket doesn't exist, try to create it
            if (uploadError.name === 'NoSuchBucket') {
                console.log(`Bucket ${BUCKET_NAME} not found. Creating...`);
                await r2Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
                // Retry upload
                await r2Client.send(command);
            } else {
                throw uploadError;
            }
        }

        // Return public URL
        const publicUrl = `https://el7lm.com/${fileName}`;

        return NextResponse.json({ url: publicUrl }, { status: 200 });

    } catch (error) {
        console.error('Error uploading to R2:', error);
        return NextResponse.json({ error: 'Upload failed', details: error.message }, { status: 500 });
    }
}
