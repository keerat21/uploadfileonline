import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { createServerClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
    const test = createServerClient();
    console.log("test", test);
    try {

        const formData = await request.formData();
        const file = formData.get('file') as File;
        const userId = formData.get('userId') as string | null;
        const project = formData.get('project') as string | null;

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        const supabase = createServerClient();
        console.log("supabase", supabase);
        const originalName = file.name;
        const timestamp = Date.now();
        const uniqueFilename = `${timestamp}-${originalName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

        let fileUrl: string;
        let storedFilename: string;

        // Try Supabase Storage first (if configured)
        if (supabase) {

            try {
                const bytes = await file.arrayBuffer();
                const buffer = Buffer.from(bytes);

                // Upload to Supabase Storage
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('files')
                    .upload(uniqueFilename, buffer, {
                        contentType: file.type || 'application/octet-stream',
                        upsert: false,
                    });

                if (uploadError) {
                    throw uploadError;
                    console.log("uploadError", uploadError);
                }

                // Get public URL
                const { data: urlData } = supabase.storage
                    .from('files')
                    .getPublicUrl(uniqueFilename);

                fileUrl = urlData.publicUrl;
                storedFilename = uniqueFilename;

                // Save metadata to Supabase database
                const { data: dbData, error: dbError } = await supabase
                    .from('files')
                    .insert({
                        filename: originalName,
                        stored_filename: uniqueFilename,
                        url: fileUrl,
                        size: file.size,
                        type: file.type,
                        user_id: userId,
                        project: project,
                    })
                    .select()
                    .single();

                if (dbError) {
                    console.error('Database error:', dbError);
                    // Continue even if DB insert fails
                }

                return NextResponse.json({
                    success: true,
                    message: 'File uploaded successfully to Supabase',
                    file: {
                        filename: originalName,
                        storedFilename: uniqueFilename,
                        url: fileUrl,
                        size: file.size,
                        type: file.type,
                        userId: userId || null,
                        project: project || null,
                        uploadedAt: new Date().toISOString(),
                    },
                });
            } catch (supabaseError) {
                console.error('Supabase upload error:', supabaseError);
                // Fall through to local storage
            }
        }

        // Fallback to local storage
        console.log("local storage");
        const uploadsDir = join(process.cwd(), 'uploads');
        if (!existsSync(uploadsDir)) {
            await mkdir(uploadsDir, { recursive: true });
        }

        const filePath = join(uploadsDir, uniqueFilename);
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filePath, buffer);

        fileUrl = `/uploads/${uniqueFilename}`;
        storedFilename = uniqueFilename;

        // File metadata
        const fileMetadata = {
            filename: originalName,
            storedFilename: storedFilename,
            url: fileUrl,
            size: file.size,
            type: file.type,
            userId: userId || null,
            project: project || null,
            uploadedAt: new Date().toISOString(),
        };

        return NextResponse.json({
            success: true,
            message: 'File uploaded successfully (local storage)',
            file: fileMetadata,
        });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { error: 'Failed to upload file', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

