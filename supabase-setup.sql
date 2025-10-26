-- Supabase Database Setup for Bookmarkers Club
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- Create books table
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

-- Create events table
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

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  "bookId" TEXT NOT NULL,
  username TEXT NOT NULL,
  comment TEXT NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for books (allow all operations for MVP)
DROP POLICY IF EXISTS "Allow public read books" ON books;
CREATE POLICY "Allow public read books" ON books FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert books" ON books;
CREATE POLICY "Allow public insert books" ON books FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update books" ON books;
CREATE POLICY "Allow public update books" ON books FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete books" ON books;
CREATE POLICY "Allow public delete books" ON books FOR DELETE USING (true);

-- Create RLS policies for events
DROP POLICY IF EXISTS "Allow public read events" ON events;
CREATE POLICY "Allow public read events" ON events FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert events" ON events;
CREATE POLICY "Allow public insert events" ON events FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update events" ON events;
CREATE POLICY "Allow public update events" ON events FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete events" ON events;
CREATE POLICY "Allow public delete events" ON events FOR DELETE USING (true);

-- Create RLS policies for comments
DROP POLICY IF EXISTS "Allow public read comments" ON comments;
CREATE POLICY "Allow public read comments" ON comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert comments" ON comments;
CREATE POLICY "Allow public insert comments" ON comments FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete comments" ON comments;
CREATE POLICY "Allow public delete comments" ON comments FOR DELETE USING (true);

-- Insert sample books
INSERT INTO books (id, title, thumbnail, tags, description, category, "pdfLink", "createdAt") VALUES
('book_1', 'The Great Gatsby', 'https://images.unsplash.com/photo-1593071045320-171ec7573b11', 'classic,fiction,american', 'A masterpiece of American literature set in the Jazz Age, exploring themes of wealth, love, and the American Dream.', 'Classic', 'https://drive.google.com/file/d/sample1', NOW()),
('book_2', 'To Kill a Mockingbird', 'https://images.unsplash.com/photo-1509710633762-203ab7f162c5', 'classic,fiction,drama', 'A gripping tale of racial injustice and childhood innocence in the American South.', 'Classic', 'https://drive.google.com/file/d/sample2', NOW()),
('book_3', '1984', 'https://images.unsplash.com/photo-1593071045605-6aba9710b08d', 'dystopian,fiction,political', 'A dystopian social science fiction novel and cautionary tale about totalitarianism.', 'Science Fiction', 'https://drive.google.com/file/d/sample3', NOW()),
('book_4', 'Pride and Prejudice', 'https://images.unsplash.com/photo-1572091574819-ea8bb5394b1d', 'classic,romance,british', 'A romantic novel of manners that critiques the British landed gentry at the end of the 18th century.', 'Romance', 'https://drive.google.com/file/d/sample4', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert sample events
INSERT INTO events (id, title, description, "eventDate", location, details, thumbnail, "createdAt") VALUES
('event_1', 'Monthly Book Club Meeting', 'Join us for our monthly discussion of classic literature', NOW() + INTERVAL '7 days', 'Community Library, Main Hall', 'This month we will be discussing The Great Gatsby. Light refreshments will be served. Please RSVP by the end of the week.', 'https://images.unsplash.com/photo-1679671519128-fb4508152a80', NOW()),
('event_2', 'Author Meet & Greet', 'Meet bestselling authors and get your books signed', NOW() + INTERVAL '14 days', 'Downtown Bookstore', 'A special evening with renowned authors. Books will be available for purchase and signing.', 'https://images.unsplash.com/photo-1679671519128-fb4508152a80', NOW())
ON CONFLICT (id) DO NOTHING;

-- Success message
SELECT 'Database setup completed successfully!' as message;
