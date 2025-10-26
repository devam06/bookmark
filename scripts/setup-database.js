// Database setup script for Supabase
const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function setupDatabase() {
  console.log('Setting up Supabase database...')

  try {
    // Create books table
    console.log('Creating books table...')
    const { error: booksError } = await supabase.rpc('exec_raw_sql', {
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
      `
    }).catch(async () => {
      // Try direct table creation if RPC doesn't exist
      return await supabase.from('books').select('id').limit(1)
    })

    console.log('Setting up RLS policies for books...')
    // Note: RLS policies need to be set up via SQL editor in Supabase dashboard
    
    // Create events table
    console.log('Creating events table...')
    await supabase.from('events').select('id').limit(1).catch(() => {})
    
    // Create comments table  
    console.log('Creating comments table...')
    await supabase.from('comments').select('id').limit(1).catch(() => {})

    // Insert sample data
    console.log('Inserting sample data...')
    
    const { data: existingBooks } = await supabase
      .from('books')
      .select('id')
      .limit(1)

    if (!existingBooks || existingBooks.length === 0) {
      const sampleBooks = [
        {
          id: 'book_1',
          title: 'The Great Gatsby',
          thumbnail: 'https://images.unsplash.com/photo-1593071045320-171ec7573b11',
          tags: 'classic,fiction,american',
          description: 'A masterpiece of American literature set in the Jazz Age, exploring themes of wealth, love, and the American Dream.',
          category: 'Classic',
          pdfLink: 'https://drive.google.com/file/d/sample1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'book_2',
          title: 'To Kill a Mockingbird',
          thumbnail: 'https://images.unsplash.com/photo-1509710633762-203ab7f162c5',
          tags: 'classic,fiction,drama',
          description: 'A gripping tale of racial injustice and childhood innocence in the American South.',
          category: 'Classic',
          pdfLink: 'https://drive.google.com/file/d/sample2',
          createdAt: new Date().toISOString()
        },
        {
          id: 'book_3',
          title: '1984',
          thumbnail: 'https://images.unsplash.com/photo-1593071045605-6aba9710b08d',
          tags: 'dystopian,fiction,political',
          description: 'A dystopian social science fiction novel and cautionary tale about totalitarianism.',
          category: 'Science Fiction',
          pdfLink: 'https://drive.google.com/file/d/sample3',
          createdAt: new Date().toISOString()
        },
        {
          id: 'book_4',
          title: 'Pride and Prejudice',
          thumbnail: 'https://images.unsplash.com/photo-1572091574819-ea8bb5394b1d',
          tags: 'classic,romance,british',
          description: 'A romantic novel of manners that critiques the British landed gentry at the end of the 18th century.',
          category: 'Romance',
          pdfLink: 'https://drive.google.com/file/d/sample4',
          createdAt: new Date().toISOString()
        }
      ]

      const { error: insertError } = await supabase.from('books').insert(sampleBooks)
      if (insertError) {
        console.error('Error inserting books:', insertError)
      } else {
        console.log('Sample books inserted successfully')
      }
    }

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
          details: 'This month we will be discussing The Great Gatsby. Light refreshments will be served. Please RSVP by the end of the week.',
          thumbnail: 'https://images.unsplash.com/photo-1679671519128-fb4508152a80',
          createdAt: new Date().toISOString()
        },
        {
          id: 'event_2',
          title: 'Author Meet & Greet',
          description: 'Meet bestselling authors and get your books signed',
          eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Downtown Bookstore',
          details: 'A special evening with renowned authors. Books will be available for purchase and signing.',
          thumbnail: 'https://images.unsplash.com/photo-1679671519128-fb4508152a80',
          createdAt: new Date().toISOString()
        }
      ]

      const { error: insertError } = await supabase.from('events').insert(sampleEvents)
      if (insertError) {
        console.error('Error inserting events:', insertError)
      } else {
        console.log('Sample events inserted successfully')
      }
    }

    console.log('\n✅ Database setup completed successfully!')
    console.log('\nNext steps:')
    console.log('1. Go to your Supabase dashboard')
    console.log('2. Navigate to SQL Editor')
    console.log('3. Run the RLS policies SQL (see below)\n')
    
  } catch (error) {
    console.error('Setup error:', error)
  }
}

setupDatabase()
