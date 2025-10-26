'use client'

import { useState, useEffect } from 'react'
import { Book, Calendar, MessageCircle, Search, Plus, Trash2, Edit, Lock, LogOut, Home, BookOpen, CalendarDays, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

export default function BookmarkersClub() {
  const [currentPage, setCurrentPage] = useState('home')
  const [books, setBooks] = useState([])
  const [events, setEvents] = useState([])
  const [selectedBook, setSelectedBook] = useState(null)
  const [comments, setComments] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [categories, setCategories] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [loading, setLoading] = useState(true)

  // Form states
  const [newComment, setNewComment] = useState({ username: '', comment: '' })
  const [bookForm, setBookForm] = useState({
    title: '',
    thumbnail: '',
    tags: '',
    description: '',
    category: '',
    pdfLink: ''
  })
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    eventDate: '',
    location: '',
    details: '',
    thumbnail: ''
  })
  const [showBookDialog, setShowBookDialog] = useState(false)
  const [showEventDialog, setShowEventDialog] = useState(false)

  useEffect(() => {
    fetchBooks()
    fetchEvents()
    fetchCategories()
  }, [])

  const fetchBooks = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/books')
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events')
      const data = await response.json()
      setEvents(data)
    } catch (error) {
      console.error('Error fetching events:', error)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchComments = async (bookId) => {
    try {
      const response = await fetch(`/api/comments/${bookId}`)
      const data = await response.json()
      setComments(data)
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const handleAdminLogin = async () => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
      })
      const data = await response.json()
      
      if (data.success) {
        setIsAdmin(true)
        setShowAdminLogin(false)
        setAdminPassword('')
        setCurrentPage('admin')
      } else {
        alert('Invalid password')
      }
    } catch (error) {
      console.error('Error logging in:', error)
      alert('Login failed')
    }
  }

  const handleAddBook = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookForm)
      })
      const data = await response.json()
      
      if (data.success) {
        fetchBooks()
        fetchCategories()
        setBookForm({ title: '', thumbnail: '', tags: '', description: '', category: '', pdfLink: '' })
        setShowBookDialog(false)
        alert('Book added successfully!')
      }
    } catch (error) {
      console.error('Error adding book:', error)
      alert('Failed to add book')
    }
  }

  const handleDeleteBook = async (bookId) => {
    if (!confirm('Are you sure you want to delete this book?')) return
    
    try {
      const response = await fetch(`/api/books/${bookId}`, { method: 'DELETE' })
      const data = await response.json()
      
      if (data.success) {
        fetchBooks()
        alert('Book deleted successfully!')
      }
    } catch (error) {
      console.error('Error deleting book:', error)
      alert('Failed to delete book')
    }
  }

  const handleAddEvent = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventForm)
      })
      const data = await response.json()
      
      if (data.success) {
        fetchEvents()
        setEventForm({ title: '', description: '', eventDate: '', location: '', details: '', thumbnail: '' })
        setShowEventDialog(false)
        alert('Event added successfully!')
      }
    } catch (error) {
      console.error('Error adding event:', error)
      alert('Failed to add event')
    }
  }

  const handleDeleteEvent = async (eventId) => {
    if (!confirm('Are you sure you want to delete this event?')) return
    
    try {
      const response = await fetch(`/api/events/${eventId}`, { method: 'DELETE' })
      const data = await response.json()
      
      if (data.success) {
        fetchEvents()
        alert('Event deleted successfully!')
      }
    } catch (error) {
      console.error('Error deleting event:', error)
      alert('Failed to delete event')
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.username || !newComment.comment) {
      alert('Please fill in all fields')
      return
    }
    
    try {
      const response = await fetch(`/api/comments/${selectedBook.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComment)
      })
      const data = await response.json()
      
      if (data.success) {
        fetchComments(selectedBook.id)
        setNewComment({ username: '', comment: '' })
      }
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  const openBookDetails = (book) => {
    setSelectedBook(book)
    fetchComments(book.id)
    setCurrentPage('bookDetail')
  }

  const filteredBooks = books.filter(book => {
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory
    const matchesSearch = !searchQuery || 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.tags?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-black/40 backdrop-blur-md border-b border-amber-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BookOpen className="h-8 w-8 text-amber-400" />
              <div>
                <h1 className="text-2xl font-bold text-amber-400 font-serif">Bookmarkers Club</h1>
                <p className="text-xs text-amber-200/80">The Page Turners Community</p>
              </div>
            </div>
            
            <nav className="flex items-center space-x-2">
              <Button 
                variant={currentPage === 'home' ? 'default' : 'ghost'}
                onClick={() => setCurrentPage('home')}
                className="text-white hover:text-amber-400"
              >
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
              <Button 
                variant={currentPage === 'books' ? 'default' : 'ghost'}
                onClick={() => setCurrentPage('books')}
                className="text-white hover:text-amber-400"
              >
                <Book className="h-4 w-4 mr-2" />
                Books
              </Button>
              <Button 
                variant={currentPage === 'events' ? 'default' : 'ghost'}
                onClick={() => setCurrentPage('events')}
                className="text-white hover:text-amber-400"
              >
                <CalendarDays className="h-4 w-4 mr-2" />
                Events
              </Button>
              
              {isAdmin ? (
                <>
                  <Button 
                    variant={currentPage === 'admin' ? 'default' : 'ghost'}
                    onClick={() => setCurrentPage('admin')}
                    className="text-white hover:text-amber-400"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Admin
                  </Button>
                  <Button 
                    variant="ghost"
                    onClick={() => {
                      setIsAdmin(false)
                      setCurrentPage('home')
                    }}
                    className="text-white hover:text-amber-400"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <Button 
                  variant="ghost"
                  onClick={() => setShowAdminLogin(true)}
                  className="text-white hover:text-amber-400"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Admin Login Dialog */}
      <Dialog open={showAdminLogin} onOpenChange={setShowAdminLogin}>
        <DialogContent className="bg-slate-900 border-amber-500/30">
          <DialogHeader>
            <DialogTitle className="text-amber-400">Admin Login</DialogTitle>
            <DialogDescription className="text-slate-300">
              Enter admin password to access management features
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder="Enter admin password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
              className="bg-slate-800 border-amber-500/30 text-white"
            />
            <Button onClick={handleAdminLogin} className="w-full bg-amber-500 hover:bg-amber-600 text-black">
              Login
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {currentPage === 'home' && (
          <div className="space-y-12">
            {/* Hero Section */}
            <section className="relative h-96 rounded-2xl overflow-hidden">
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1509710633762-203ab7f162c5)' }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent" />
              </div>
              <div className="relative h-full flex flex-col justify-center px-12">
                <h2 className="text-5xl font-bold text-amber-400 mb-4 font-serif">Welcome to Bookmarkers Club</h2>
                <p className="text-xl text-white mb-6 max-w-2xl">
                  A sophisticated community for book lovers. Explore our curated collection, 
                  share your thoughts, and connect with fellow page turners.
                </p>
                <Button 
                  onClick={() => setCurrentPage('books')} 
                  className="bg-amber-500 hover:bg-amber-600 text-black font-semibold w-fit"
                  size="lg"
                >
                  Explore Books
                </Button>
              </div>
            </section>

            {/* Featured Books */}
            <section>
              <h3 className="text-3xl font-bold text-amber-400 mb-6 font-serif">Featured Books</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {books.slice(0, 3).map((book) => (
                  <Card 
                    key={book.id} 
                    className="bg-slate-800/50 border-amber-500/20 hover:border-amber-500/50 transition-all cursor-pointer overflow-hidden group"
                    onClick={() => openBookDetails(book)}
                  >
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={book.thumbnail || 'https://images.unsplash.com/photo-1593071045320-171ec7573b11'} 
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <CardHeader>
                      <CardTitle className="text-amber-400">{book.title}</CardTitle>
                      <CardDescription className="text-slate-300">
                        {book.description?.substring(0, 100)}...
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                          {book.category}
                        </Badge>
                        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black">
                          Read More
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Upcoming Events Preview */}
            {events.length > 0 && (
              <section className="relative rounded-2xl overflow-hidden p-8 bg-cover bg-center" 
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1679671519128-fb4508152a80)' }}
              >
                <div className="absolute inset-0 bg-black/70" />
                <div className="relative">
                  <h3 className="text-3xl font-bold text-amber-400 mb-6 font-serif">Upcoming Events</h3>
                  <div className="grid gap-4">
                    {events.slice(0, 2).map((event) => (
                      <Card key={event.id} className="bg-slate-900/80 border-amber-500/30">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-amber-400">{event.title}</CardTitle>
                              <CardDescription className="text-slate-300">
                                {new Date(event.eventDate).toLocaleDateString('en-US', { 
                                  weekday: 'long', 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </CardDescription>
                            </div>
                            <Calendar className="h-6 w-6 text-amber-400" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-slate-300">{event.description}</p>
                          <p className="text-amber-400 mt-2">📍 {event.location}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <Button 
                    onClick={() => setCurrentPage('events')} 
                    className="mt-6 bg-amber-500 hover:bg-amber-600 text-black"
                  >
                    View All Events
                  </Button>
                </div>
              </section>
            )}
          </div>
        )}

        {currentPage === 'books' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <h2 className="text-3xl font-bold text-amber-400 font-serif">Book Collection</h2>
              <div className="flex gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search books..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-slate-800 border-amber-500/30 text-white"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-800 border border-amber-500/30 text-white rounded-md px-4 py-2"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12 text-amber-400">Loading books...</div>
            ) : filteredBooks.length === 0 ? (
              <div className="text-center py-12 text-slate-400">No books found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <Card 
                    key={book.id} 
                    className="bg-slate-800/50 border-amber-500/20 hover:border-amber-500/50 transition-all cursor-pointer overflow-hidden group"
                    onClick={() => openBookDetails(book)}
                  >
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={book.thumbnail || 'https://images.unsplash.com/photo-1593071045320-171ec7573b11'} 
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <CardHeader>
                      <CardTitle className="text-amber-400 text-lg">{book.title}</CardTitle>
                      <CardDescription className="text-slate-300 text-sm line-clamp-2">
                        {book.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                          {book.category}
                        </Badge>
                        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black text-xs">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {currentPage === 'bookDetail' && selectedBook && (
          <div className="space-y-6">
            <Button 
              variant="ghost" 
              onClick={() => setCurrentPage('books')}
              className="text-amber-400 hover:text-amber-300"
            >
              ← Back to Books
            </Button>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <img 
                  src={selectedBook.thumbnail || 'https://images.unsplash.com/photo-1593071045320-171ec7573b11'} 
                  alt={selectedBook.title}
                  className="w-full rounded-xl shadow-2xl"
                />
                <Button 
                  className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                  size="lg"
                  onClick={() => window.open(selectedBook.pdfLink, '_blank')}
                >
                  <Book className="mr-2 h-5 w-5" />
                  Read Book
                </Button>
              </div>

              <div className="md:col-span-2 space-y-6">
                <div>
                  <h2 className="text-4xl font-bold text-amber-400 mb-2 font-serif">{selectedBook.title}</h2>
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                    {selectedBook.category}
                  </Badge>
                  <p className="text-slate-300 mt-4 text-lg leading-relaxed">{selectedBook.description}</p>
                  {selectedBook.tags && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {selectedBook.tags.split(',').map((tag, idx) => (
                        <Badge key={idx} variant="outline" className="text-amber-400 border-amber-500/30">
                          #{tag.trim()}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Comments Section */}
                <Card className="bg-slate-800/50 border-amber-500/20">
                  <CardHeader>
                    <CardTitle className="text-amber-400 flex items-center">
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Comments ({comments.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="space-y-3">
                      <Input
                        placeholder="Your name"
                        value={newComment.username}
                        onChange={(e) => setNewComment({...newComment, username: e.target.value})}
                        className="bg-slate-900 border-amber-500/30 text-white"
                      />
                      <Textarea
                        placeholder="Share your thoughts..."
                        value={newComment.comment}
                        onChange={(e) => setNewComment({...newComment, comment: e.target.value})}
                        className="bg-slate-900 border-amber-500/30 text-white"
                        rows={3}
                      />
                      <Button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black">
                        Post Comment
                      </Button>
                    </form>

                    {/* Comments List */}
                    <div className="space-y-3 mt-6">
                      {comments.length === 0 ? (
                        <p className="text-slate-400 text-center py-4">No comments yet. Be the first to share your thoughts!</p>
                      ) : (
                        comments.map((comment) => (
                          <div key={comment.id} className="bg-slate-900/50 p-4 rounded-lg border border-amber-500/10">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-amber-400 font-semibold">{comment.username}</span>
                              <span className="text-slate-500 text-xs">
                                {new Date(comment.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-slate-300">{comment.comment}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {currentPage === 'events' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-amber-400 font-serif">Upcoming Events</h2>
            
            {events.length === 0 ? (
              <div className="text-center py-12 text-slate-400">No events scheduled</div>
            ) : (
              <div className="grid gap-6">
                {events.map((event) => (
                  <Card key={event.id} className="bg-slate-800/50 border-amber-500/20 overflow-hidden">
                    <div className="md:flex">
                      {event.thumbnail && (
                        <div className="md:w-1/3 h-64 md:h-auto">
                          <img 
                            src={event.thumbnail} 
                            alt={event.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-2xl text-amber-400">{event.title}</CardTitle>
                              <CardDescription className="text-slate-300 text-lg mt-2">
                                {new Date(event.eventDate).toLocaleDateString('en-US', { 
                                  weekday: 'long', 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </CardDescription>
                            </div>
                            <Calendar className="h-8 w-8 text-amber-400" />
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-slate-300">{event.description}</p>
                          <p className="text-amber-400 flex items-center">
                            <span className="mr-2">📍</span> {event.location}
                          </p>
                          {event.details && (
                            <div className="bg-slate-900/50 p-4 rounded-lg">
                              <p className="text-slate-300">{event.details}</p>
                            </div>
                          )}
                        </CardContent>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {currentPage === 'admin' && isAdmin && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-amber-400 font-serif">Admin Dashboard</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Manage Books */}
              <Card className="bg-slate-800/50 border-amber-500/20">
                <CardHeader>
                  <CardTitle className="text-amber-400 flex items-center justify-between">
                    <span>Manage Books</span>
                    <Dialog open={showBookDialog} onOpenChange={setShowBookDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Book
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border-amber-500/30 max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="text-amber-400">Add New Book</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddBook} className="space-y-4">
                          <div>
                            <Label className="text-slate-300">Title</Label>
                            <Input
                              value={bookForm.title}
                              onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Thumbnail URL</Label>
                            <Input
                              value={bookForm.thumbnail}
                              onChange={(e) => setBookForm({...bookForm, thumbnail: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Category</Label>
                            <Input
                              value={bookForm.category}
                              onChange={(e) => setBookForm({...bookForm, category: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Tags (comma-separated)</Label>
                            <Input
                              value={bookForm.tags}
                              onChange={(e) => setBookForm({...bookForm, tags: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              placeholder="classic,fiction,drama"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Description</Label>
                            <Textarea
                              value={bookForm.description}
                              onChange={(e) => setBookForm({...bookForm, description: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              rows={4}
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">PDF Link (Google Drive)</Label>
                            <Input
                              value={bookForm.pdfLink}
                              onChange={(e) => setBookForm({...bookForm, pdfLink: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              placeholder="https://drive.google.com/file/d/..."
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-black">
                            Add Book
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {books.map((book) => (
                      <div key={book.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                        <span className="text-slate-300">{book.title}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteBook(book.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Manage Events */}
              <Card className="bg-slate-800/50 border-amber-500/20">
                <CardHeader>
                  <CardTitle className="text-amber-400 flex items-center justify-between">
                    <span>Manage Events</span>
                    <Dialog open={showEventDialog} onOpenChange={setShowEventDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Event
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border-amber-500/30 max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="text-amber-400">Add New Event</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddEvent} className="space-y-4">
                          <div>
                            <Label className="text-slate-300">Title</Label>
                            <Input
                              value={eventForm.title}
                              onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Event Date & Time</Label>
                            <Input
                              type="datetime-local"
                              value={eventForm.eventDate}
                              onChange={(e) => setEventForm({...eventForm, eventDate: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Location</Label>
                            <Input
                              value={eventForm.location}
                              onChange={(e) => setEventForm({...eventForm, location: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Thumbnail URL</Label>
                            <Input
                              value={eventForm.thumbnail}
                              onChange={(e) => setEventForm({...eventForm, thumbnail: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Description</Label>
                            <Textarea
                              value={eventForm.description}
                              onChange={(e) => setEventForm({...eventForm, description: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              rows={3}
                              required
                            />
                          </div>
                          <div>
                            <Label className="text-slate-300">Details</Label>
                            <Textarea
                              value={eventForm.details}
                              onChange={(e) => setEventForm({...eventForm, details: e.target.value})}
                              className="bg-slate-800 border-amber-500/30 text-white"
                              rows={3}
                            />
                          </div>
                          <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-black">
                            Add Event
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {events.map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                        <span className="text-slate-300">{event.title}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-black/40 border-t border-amber-500/20 mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-slate-400">
          <p>© 2024 Bookmarkers Club - The Page Turners Community</p>
          <p className="text-sm mt-2">A sophisticated space for book enthusiasts</p>
        </div>
      </footer>
    </div>
  )
}