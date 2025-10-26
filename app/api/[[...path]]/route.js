import { NextResponse } from 'next/server'
import { supabase, initializeDatabase, seedSampleData } from '../../../lib/supabase.js'

// Initialize database on first request
let dbInitialized = false

async function ensureDatabase() {
  if (!dbInitialized) {
    await initializeDatabase()
    await seedSampleData()
    dbInitialized = true
  }
}

// GET handler
export async function GET(request) {
  await ensureDatabase()
  
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api', '')

  try {
    // Books endpoints
    if (path === '/books' || path === '/books/') {
      const url = new URL(request.url)
      const category = url.searchParams.get('category')
      const search = url.searchParams.get('search')
      
      let query = supabase.from('books').select('*').order('createdAt', { ascending: false })
      
      if (category && category !== 'all') {
        query = query.eq('category', category)
      }
      
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,tags.ilike.%${search}%`)
      }
      
      const { data, error } = await query
      
      if (error) {
        console.error('Error fetching books:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json(data || [])
    }

    // Single book
    if (path.startsWith('/books/')) {
      const bookId = path.split('/')[2]
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .single()
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 404 })
      }
      
      return NextResponse.json(data)
    }

    // Events endpoints
    if (path === '/events' || path === '/events/') {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('eventDate', { ascending: true })
      
      if (error) {
        console.error('Error fetching events:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json(data || [])
    }

    // Comments endpoints
    if (path.startsWith('/comments/')) {
      const bookId = path.split('/')[2]
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('bookId', bookId)
        .order('createdAt', { ascending: false })
      
      if (error) {
        console.error('Error fetching comments:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json(data || [])
    }

    // Categories endpoint
    if (path === '/categories' || path === '/categories/') {
      const { data, error } = await supabase
        .from('books')
        .select('category')
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      const categories = [...new Set(data.map(book => book.category).filter(Boolean))]
      return NextResponse.json(categories)
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST handler
export async function POST(request) {
  await ensureDatabase()
  
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api', '')

  try {
    const body = await request.json()

    // Admin login
    if (path === '/admin/login' || path === '/admin/login/') {
      const { password } = body
      const adminPassword = process.env.ADMIN_PASSWORD || 'bookclub2024'
      
      if (password === adminPassword) {
        return NextResponse.json({ success: true, token: 'admin_authenticated' })
      }
      
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }

    // Add book
    if (path === '/books' || path === '/books/') {
      const bookData = {
        id: `book_${Date.now()}`,
        ...body,
        createdAt: new Date().toISOString()
      }
      
      const { data, error } = await supabase
        .from('books')
        .insert([bookData])
        .select()
        .single()
      
      if (error) {
        console.error('Error adding book:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true, data })
    }

    // Add event
    if (path === '/events' || path === '/events/') {
      const eventData = {
        id: `event_${Date.now()}`,
        ...body,
        createdAt: new Date().toISOString()
      }
      
      const { data, error } = await supabase
        .from('events')
        .insert([eventData])
        .select()
        .single()
      
      if (error) {
        console.error('Error adding event:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true, data })
    }

    // Add comment
    if (path.startsWith('/comments/')) {
      const bookId = path.split('/')[2]
      const commentData = {
        id: `comment_${Date.now()}`,
        bookId,
        ...body,
        createdAt: new Date().toISOString()
      }
      
      const { data, error } = await supabase
        .from('comments')
        .insert([commentData])
        .select()
        .single()
      
      if (error) {
        console.error('Error adding comment:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true, data })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE handler
export async function DELETE(request) {
  await ensureDatabase()
  
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api', '')

  try {
    // Delete book
    if (path.startsWith('/books/')) {
      const bookId = path.split('/')[2]
      
      // Delete associated comments first
      await supabase.from('comments').delete().eq('bookId', bookId)
      
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', bookId)
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true })
    }

    // Delete event
    if (path.startsWith('/events/')) {
      const eventId = path.split('/')[2]
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId)
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT handler
export async function PUT(request) {
  await ensureDatabase()
  
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api', '')

  try {
    const body = await request.json()

    // Update book
    if (path.startsWith('/books/')) {
      const bookId = path.split('/')[2]
      const { error } = await supabase
        .from('books')
        .update(body)
        .eq('id', bookId)
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true })
    }

    // Update event
    if (path.startsWith('/events/')) {
      const eventId = path.split('/')[2]
      const { error } = await supabase
        .from('events')
        .update(body)
        .eq('id', eventId)
      
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}