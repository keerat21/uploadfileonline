# File Upload App

A Next.js file upload application with Supabase integration for storage and database.

## Features

- 📤 File upload with progress indicator
- ☁️ Supabase Storage integration (with local fallback)
- 💾 File metadata stored in Supabase database
- 🎨 Modern UI with Tailwind CSS
- 📝 Optional user ID and project fields

## Getting Started

### 1. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Set Up Supabase (Optional)

The app works with or without Supabase. If Supabase is not configured, files will be saved locally to the `/uploads` folder.

#### Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project
2. Get your project URL and API keys from Settings > API

#### Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

#### Set Up Database

Run the SQL script in `supabase-setup.sql` in your Supabase SQL Editor to create the `files` table.

#### Set Up Storage Bucket

1. Go to Storage in your Supabase dashboard
2. Create a new bucket named `files`
3. Set it to public (or configure policies as needed)

### 3. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the app.

## Usage

1. Select a file using the file input
2. Optionally enter a User ID and Project name
3. Click "Upload" to upload the file
4. View the upload progress and success message

## Project Structure

- `src/app/page.tsx` - Main upload form component
- `src/app/api/upload/route.ts` - Upload API endpoint
- `src/lib/supabase.ts` - Supabase client configuration
- `supabase-setup.sql` - Database schema setup

## Storage Options

### Supabase Storage (Recommended)
- Files are stored in Supabase Storage
- Metadata is saved to Supabase database
- Public URLs are generated automatically

### Local Storage (Fallback)
- Files are saved to `/uploads` folder
- Works without Supabase configuration
- Good for development/testing

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Storage Guide](https://supabase.com/docs/guides/storage)
