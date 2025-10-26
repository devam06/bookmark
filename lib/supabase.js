import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for table creation only
export const createAdminClient = () => {
  if (typeof window !== 'undefined') return null
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) return null
  return createClient(supabaseUrl, serviceRoleKey)
}

// Initialize database tables
export const initializeDatabase = async () => {
  const adminClient = createAdminClient()
  if (!adminClient) {
    console.log('No service role key, skipping table creation')
    return
  }

  try {
    // Create books table
    const { error: booksError } = await adminClient.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS books (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          thumbnail TEXT,
          tags TEXT,
          description TEXT,
          category TEXT,
          "pdfLink" TEXT NOT NULL,
          "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        ALTER TABLE books ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Allow public read books" ON books;
        CREATE POLICY "Allow public read books" ON books FOR SELECT USING (true);
        DROP POLICY IF EXISTS "Allow public insert books" ON books;
        CREATE POLICY "Allow public insert books" ON books FOR INSERT WITH CHECK (true);
        DROP POLICY IF EXISTS "Allow public update books" ON books;
        CREATE POLICY "Allow public update books" ON books FOR UPDATE USING (true);
        DROP POLICY IF EXISTS "Allow public delete books" ON books;
        CREATE POLICY "Allow public delete books" ON books FOR DELETE USING (true);
      `
    })

    // Create events table
    const { error: eventsError } = await adminClient.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS events (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          "eventDate" TIMESTAMP WITH TIME ZONE,
          location TEXT,
          details TEXT,
          thumbnail TEXT,
          "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        ALTER TABLE events ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Allow public read events" ON events;
        CREATE POLICY "Allow public read events" ON events FOR SELECT USING (true);
        DROP POLICY IF EXISTS "Allow public insert events" ON events;
        CREATE POLICY "Allow public insert events" ON events FOR INSERT WITH CHECK (true);
        DROP POLICY IF EXISTS "Allow public update events" ON events;
        CREATE POLICY "Allow public update events" ON events FOR UPDATE USING (true);
        DROP POLICY IF EXISTS "Allow public delete events" ON events;
        CREATE POLICY "Allow public delete events" ON events FOR DELETE USING (true);
      `
    })

    // Create comments table
    const { error: commentsError } = await adminClient.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS comments (
          id TEXT PRIMARY KEY,
          "bookId" TEXT NOT NULL,
          username TEXT NOT NULL,
          comment TEXT NOT NULL,
          "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Allow public read comments" ON comments;
        CREATE POLICY "Allow public read comments" ON comments FOR SELECT USING (true);
        DROP POLICY IF EXISTS "Allow public insert comments" ON comments;
        CREATE POLICY "Allow public insert comments" ON comments FOR INSERT WITH CHECK (true);
        DROP POLICY IF EXISTS "Allow public delete comments" ON comments;
        CREATE POLICY "Allow public delete comments" ON comments FOR DELETE USING (true);
      `
    })

    console.log('Database tables initialized successfully')
  } catch (error) {
    console.error('Error initializing database:', error)
  }
}

// Initialize with sample data
export const seedSampleData = async () => {
  try {
    // Check if books exist
    const { data: existingBooks } = await supabase
      .from('books')
      .select('id')
      .limit(1)

    if (!existingBooks || existingBooks.length === 0) {
      // Add sample books
      const sampleBooks = [
        {
          id: 'book_1',
          title: 'The Great Gatsby',
          thumbnail: 'https://images.unsplash.com/photo-1593071045320-171ec7573b11',
          tags: 'classic,fiction,american',
          description: 'A masterpiece of American literature set in the Jazz Age.',
          category: 'Classic',
          pdfLink: 'https://drive.google.com/file/d/sample1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'book_2',
          title: 'To Kill a Mockingbird',
          thumbnail: 'https://images.unsplash.com/photo-1509710633762-203ab7f162c5',
          tags: 'classic,fiction,drama',
          description: 'A gripping tale of racial injustice and childhood innocence.',
          category: 'Classic',
          pdfLink: 'https://drive.google.com/file/d/sample2',
          createdAt: new Date().toISOString()
        },
        {
          id: 'book_3',
          title: '1984',
          thumbnail: 'https://images.unsplash.com/photo-1593071045605-6aba9710b08d',
          tags: 'dystopian,fiction,political',
          description: 'A dystopian social science fiction novel and cautionary tale.',
          category: 'Science Fiction',
          pdfLink: 'https://drive.google.com/file/d/sample3',
          createdAt: new Date().toISOString()
        }
      ]

      await supabase.from('books').insert(sampleBooks)
    }

    // Check if events exist
    const { data: existingEvents } = await supabase
      .from('events')
      .select('id')
      .limit(1)

    if (!existingEvents || existingEvents.length === 0) {
      const sampleEvents = [
        {
          id: 'event_1',
          title: 'Monthly Book Club Meeting',
          description: 'Join us for our monthly discussion of classic literature',
          eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Community Library, Main Hall',
          details: 'This month we will be discussing The Great Gatsby. Light refreshments will be served.',
          thumbnail: 'https://images.unsplash.com/photo-1679671519128-fb4508152a80',
          createdAt: new Date().toISOString()
        }
      ]

      await supabase.from('events').insert(sampleEvents)
    }

    console.log('Sample data seeded successfully')
  } catch (error) {
    console.error('Error seeding data:', error)
  }
}